/**
 * One-click account cookie capture over the Chrome DevTools Protocol.
 *
 * We spawn a dedicated Chrome window at the site's login page. The user signs
 * in once there; this module then reads that browser profile's cookies through
 * CDP (Network/Storage domains), which works even when the browser's on-disk
 * cookie database is encrypted and locked by another process.
 *
 * Nothing is sent anywhere: the cookie is returned to the Host, which persists
 * it into the plugin's own Config via the config editor.
 */

import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync, existsSync } from 'node:fs'
import { tmpdir, platform } from 'node:os'
import { join } from 'node:path'

const LOGIN_URL = 'https://oi-debug.mywwzh.top/login'
const COOKIE_DOMAIN = 'oi-debug.mywwzh.top'
const SITE_ORIGIN = 'https://oi-debug.mywwzh.top'

/** Candidate executables for each supported browser. */
const BROWSER_PATHS = {
  chrome: [
    `${process.env.PROGRAMFILES || 'C:\\Program Files'}\\Google\\Chrome\\Application\\chrome.exe`,
    `${process.env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)'}\\Google\\Chrome\\Application\\chrome.exe`,
    `${process.env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`,
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  ],
  edge: [
    `${process.env.PROGRAMFILES || 'C:\\Program Files'}\\Microsoft\\Edge\\Application\\msedge.exe`,
    `${process.env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)'}\\Microsoft\\Edge\\Application\\msedge.exe`,
    `${process.env.LOCALAPPDATA}\\Microsoft\\Edge\\Application\\msedge.exe`,
  ],
}

/** Resolve a browser by name ('chrome' | 'edge' | undefined = auto). */
function findBrowser(preferred) {
  if (process.env.OI_CHROME_PATH && existsSync(process.env.OI_CHROME_PATH)) {
    return process.env.OI_CHROME_PATH
  }
  const want = preferred === 'chrome' || preferred === 'edge' ? preferred : undefined
  const order = want !== undefined ? [want] : ['chrome', 'edge']
  for (const name of order) {
    const found = (BROWSER_PATHS[name] ?? []).find(p => p && existsSync(p))
    if (found !== undefined) return found
  }
  return undefined
}

const sleep = ms => new Promise(r => setTimeout(r, ms))

/** Pick a free-ish debugging port; CDP is local-only, so collisions are unlikely. */
function debugPort() {
  return 19000 + Math.floor(Math.random() * 900)
}

/** A minimal CDP client over the global WebSocket (Node 22+ / Electron). */
function cdpClient(url) {
  const ws = new WebSocket(url)
  const pending = new Map()
  let seq = 0
  const events = new Map()
  ws.onmessage = (ev) => {
    let msg
    try { msg = JSON.parse(ev.data) } catch { return }
    if (msg.id !== undefined && pending.has(msg.id)) {
      const { resolve, timer } = pending.get(msg.id)
      clearTimeout(timer)
      pending.delete(msg.id)
      resolve(msg)
    } else if (msg.method !== undefined && events.has(msg.method)) {
      for (const cb of events.get(msg.method)) {
        try { cb(msg.params) } catch { /* listener failed */ }
      }
    }
  }
  return {
    ready: new Promise((resolve, reject) => {
      ws.onopen = resolve
      ws.onerror = reject
    }),
    send(method, params = {}, timeoutMs = 8000) {
      return new Promise(resolve => {
        const id = ++seq
        const timer = setTimeout(() => { pending.delete(id); resolve({ error: 'timeout' }) }, timeoutMs)
        pending.set(id, { resolve, timer })
        try { ws.send(JSON.stringify({ id, method, params })) }
        catch (e) { clearTimeout(timer); pending.delete(id); resolve({ error: e.message }) }
      })
    },
    on(method, cb) {
      if (!events.has(method)) events.set(method, new Set())
      events.get(method).add(cb)
      return () => events.get(method)?.delete(cb)
    },
    close() { try { ws.close() } catch { /* already closed */ } },
  }
}

async function httpJson(url, timeoutMs = 3000) {
  const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) })
  return await res.json()
}

/**
 * Open a login window and wait until the user is signed in, then return the
 * site's cookie header. Resolves with { ok, cookie, error }.
 *
 * @param opts.onStatus - optional progress callback(statusText)
 * @param opts.timeoutMs - overall wait for the user to finish login
 */
export async function grabAccountCookie(opts = {}) {
  const browser = findBrowser(opts.browser)
  if (browser === undefined) {
    return { ok: false, error: 'NO_BROWSER', message: 'No Chrome or Edge installation found.' }
  }
  const port = debugPort()
  const profile = mkdtempSync(join(tmpdir(), 'oi-login-'))
  const args = [
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
  ]
  if (platform() === 'linux') args.push('--no-sandbox')
  args.push(LOGIN_URL)

  let proc
  try {
    proc = spawn(browser, args, { stdio: 'ignore' })
  } catch (e) {
    rmSync(profile, { recursive: true, force: true })
    return { ok: false, error: 'SPAWN_FAILED', message: e.message }
  }

  const finish = (result) => {
    try { proc.kill() } catch { /* already exited */ }
    // Give the browser a moment to release files before deleting the profile.
    setTimeout(() => { try { rmSync(profile, { recursive: true, force: true }) } catch { /* in use */ } }, 1500)
    return result
  }

  const status = text => { try { opts.onStatus?.(text) } catch { /* ignore */ } }

  try {
    // Wait for the CDP endpoint.
    let version
    for (let i = 0; i < 40; i++) {
      try { version = await httpJson(`http://127.0.0.1:${port}/json/version`); break }
      catch { await sleep(250) }
    }
    if (version === undefined) {
      return finish({ ok: false, error: 'CDP_UNAVAILABLE', message: 'Could not open the login browser.' })
    }
    status('浏览器已打开，请在窗口中登录 oi-debug.mywwzh.top')

    const client = cdpClient(version.webSocketDebuggerUrl)
    await client.ready
    await client.send('Storage.enable')

    const readCookies = async () => {
      const r = await client.send('Storage.getCookies', { filter: { domain: COOKIE_DOMAIN } })
      return (r.result?.cookies ?? []).filter(c => c.domain?.includes('oi-debug'))
    }

    const deadline = Date.now() + (opts.timeoutMs ?? 180_000)
    let chosen = []
    while (Date.now() < deadline) {
      chosen = await readCookies()
      // The site sets an auth session cookie after a successful sign-in.
      // Any cookie on the domain other than a bare tracking id means signed in.
      const meaningful = chosen.filter(c => !/^_?(ga|gid|fbp|hjid)$/i.test(c.name))
      if (meaningful.length > 0) {
        const cookie = meaningful.map(c => `${c.name}=${c.value}`).join('; ')
        status('登录成功，正在读取 Cookie…')
        await sleep(400)
        client.close()
        // Verify the cookie against the real quota endpoint before saving.
        try {
          const res = await fetch(`${SITE_ORIGIN}/api/quota`, {
            headers: { cookie, accept: 'application/json', 'user-agent': 'Mozilla/5.0' },
            redirect: 'manual',
            signal: AbortSignal.timeout(12000),
          })
          if (res.status === 302 || res.status === 401 || res.status === 403) {
            return finish({ ok: false, error: 'NOT_LOGGED_IN', message: 'Cookie captured but the account is not signed in.' })
          }
          const body = await res.json().catch(() => null)
          if (!body || body.code !== 200 || body.success === false) {
            return finish({ ok: false, error: 'QUOTA_REJECTED', message: body?.msg || 'The site rejected the captured cookie.' })
          }
        } catch (e) {
          return finish({ ok: false, error: 'VERIFY_FAILED', message: e.message })
        }
        return finish({ ok: true, cookie, message: 'Cookie captured and verified.' })
      }
      await sleep(1000)
    }
    client.close()
    return finish({ ok: false, error: 'TIMEOUT', message: 'Timed out waiting for login.' })
  } catch (e) {
    return finish({ ok: false, error: 'INTERNAL', message: e instanceof Error ? e.message : String(e) })
  }
}
