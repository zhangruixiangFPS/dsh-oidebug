/**
 * dsh-oidebug — Host plugin entry.
 * Registers the OpenAI Responses adapter as provider route "oi-responses"
 * and exposes a local quota endpoint backed by the OI Debug account cookie.
 */

import { OiResponsesAdapter } from './src/adapter.js'
import { PROVIDER } from './src/models.js'
import { QuotaState, fetchModelStatus, fetchResetCards, useResetCard } from './src/quota.js'
import { grabAccountCookie } from './src/cookie-grab.js'

export { Config } from './config.js'

export const inject = ['llm', 'credentials', 'webServer', 'attachments']
export const name = 'dsh-oidebug'

export function apply(ctx, config) {
  const settings = config ?? {}
  const quota = new QuotaState()
  let grabbing = null

  const adapter = new OiResponsesAdapter(ctx, settings, quota)
  const handle = ctx.llm.registerAdapter([PROVIDER], adapter)
  ctx.llm.registerConfigurableProviders([{
    provider: PROVIDER,
    displayName: 'OI Responses',
    settingsNs: ctx.fiber.entry?.options.id ?? name,
    settingsPath: [],
    defaultBaseURL: settings.baseURL ?? 'https://oi-debug.mywwzh.top/v1',
    baseURLEnv: [settings.apiKeyRef ?? 'OI_RESPONSES_API_KEY'],
  }])

  const read = field => {
    const value = settings?.[field]
    if (value === undefined || value === null) return undefined
    if (typeof value === 'object' && typeof value.get === 'function') return value.get()
    return value
  }

  // Local endpoint the Client settings/test button and status pill call.
  // The account cookie never leaves the Host and is never echoed back.
  const QUOTA_PATH = '/api/oi-responses/quota'
  const disposeRoute = ctx.webServer.register({
    kind: 'exact',
    path: QUOTA_PATH,
    async resource(request) {
      const json = (body, status = 200) => new Response(JSON.stringify(body), {
        status,
        headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
      })
      if (request.method === 'HEAD') return json({})
      if (request.method !== 'GET') return json({ ok: false, error: 'METHOD_NOT_ALLOWED' }, 405)

      const url = new URL(request.url)
      const force = url.searchParams.get('refresh') === '1'
      if (force) quota.invalidate()
      const cookie = read('quotaCookie') ?? ''
      const result = await quota.fetchQuota(cookie)
      if (result.ok) {
        return json({
          ok: true,
          value: result.value,
          cached: Boolean(result.cached),
          stream: {
            primaryUsedPercent: quota.state.primaryUsedPercent,
            windowMinutes: quota.state.windowMinutes,
            planType: quota.state.planType,
          },
        })
      }
      return json(result)
    },
  })

  // Snapshot endpoint for the always-on status pill: returns only cached data,
  // never performs a network request.
  const STATE_PATH = '/api/oi-responses/quota-state'
  const disposeStateRoute = ctx.webServer.register({
    kind: 'exact',
    path: STATE_PATH,
    async resource() {
      return new Response(JSON.stringify(quota.snapshot()), {
        status: 200,
        headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
      })
    },
  })

  // Rich account data from /account (subscription, token totals, daily chart).
  const ACCOUNT_PATH = '/api/oi-responses/account'
  const disposeAccountRoute = ctx.webServer.register({
    kind: 'exact',
    path: ACCOUNT_PATH,
    async resource() {
      const cookie = read('quotaCookie') ?? ''
      const result = await quota.fetchAccount(cookie)
      return json(result)
    },
  })

  // Reset cards: list (GET) and use (POST) via the two-step site flow.
  const RESET_PATH = '/api/oi-responses/reset-cards'
  const disposeResetRoute = ctx.webServer.register({
    kind: 'exact',
    path: RESET_PATH,
    async handler(req, res) {
      const cookie = read('quotaCookie') ?? ''
      if (req.method === 'GET' || req.method === 'HEAD') {
        return sendJson(res, await fetchResetCards(cookie))
      }
      if (req.method !== 'POST') return sendJson(res, { ok: false, error: 'METHOD_NOT_ALLOWED' }, 405)
      let body
      try { body = await readJsonBody(req) } catch { return sendJson(res, { ok: false, error: 'INVALID_JSON' }, 400) }
      const result = await useResetCard(cookie, body?.cardId)
      if (result.ok) { quota.invalidate(); quota.state.account = undefined }
      return sendJson(res, result)
    },
  })

  // Model availability board from the site's public /api/model-status.
  const MODEL_STATUS_PATH = '/api/oi-responses/model-status'
  const disposeStatusRoute = ctx.webServer.register({
    kind: 'exact',
    path: MODEL_STATUS_PATH,
    async resource() { return json(await fetchModelStatus()) },
  })

  // One-click cookie capture. Opening a login browser and waiting for sign-in
  // is a long operation, so it runs as a single in-flight job polled by the UI.
  const json = (body, status = 200) => new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  })

  // webServer `resource` routes only accept GET/HEAD; routes that must accept
  // POST use the `handler` form, which owns the full req/res exchange.
  const sendJson = (res, body, status = 200) => {
    res.writeHead(status, {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    })
    res.end(JSON.stringify(body))
  }
  const readJsonBody = (req) => new Promise((resolve, reject) => {
    let raw = ''
    req.setEncoding('utf8')
    req.on('data', chunk => { raw += chunk })
    req.on('end', () => {
      try { resolve(raw.length === 0 ? {} : JSON.parse(raw)) }
      catch { reject(new Error('INVALID_JSON')) }
    })
    req.on('error', reject)
  })

  const GRAB_PATH = '/api/oi-responses/grab-cookie'
  const disposeGrabRoute = ctx.webServer.register({
    kind: 'exact',
    path: GRAB_PATH,
    async handler(req, res) {
      if (req.method === 'GET' || req.method === 'HEAD') {
        if (grabbing === null) return sendJson(res, { ok: true, active: false })
        return sendJson(res, {
          ok: true, active: true, status: grabbing.status,
          done: grabbing.done, error: grabbing.error,
          result: grabbing.result,
        })
      }
      if (req.method === 'DELETE') {
        // Cancel a stuck/abandoned capture job left by a previous attempt.
        if (grabbing !== null) {
          grabbing.done = true
          grabbing.error = 'CANCELLED'
          grabbing.status = 'Cancelled'
        }
        grabbing = null
        return sendJson(res, { ok: true })
      }
      if (req.method !== 'POST') return sendJson(res, { ok: false, error: 'METHOD_NOT_ALLOWED' }, 405)
      let opts = {}
      try { opts = await readJsonBody(req) } catch { /* empty body is fine */ }
      const browser = opts.browser === 'chrome' || opts.browser === 'edge' ? opts.browser : undefined
      // Replace any previous job. A new explicit capture request always wins;
      // keeping a stale browser job alive only produces ALREADY_RUNNING loops.
      if (grabbing !== null && grabbing.done === false) {
        grabbing.done = true
        grabbing.error = 'SUPERSEDED'
        grabbing.status = 'Superseded by a new capture'
      }
      const job = { status: 'Starting browser…', done: false, result: null, error: null, startedAt: Date.now() }
      grabbing = job
      void grabAccountCookie({
        browser,
        onStatus: text => { job.status = text },
      }).then(result => {
        job.done = true
        job.result = result
        job.status = result.ok ? 'Cookie captured' : (result.message ?? 'Failed')
        if (!result.ok) job.error = result.error
      }).catch(error => {
        job.done = true
        job.error = 'INTERNAL'
        job.status = error instanceof Error ? error.message : String(error)
      })
      return sendJson(res, { ok: true, active: true })
    },
  })

  // The Client calls this with the captured cookie to persist it through the
  // config editor (never by rewriting cordis.patch.yml directly).
  const SAVE_PATH = '/api/oi-responses/save-cookie'
  const disposeSaveRoute = ctx.webServer.register({
    kind: 'exact',
    path: SAVE_PATH,
    async handler(req, res) {
      if (req.method !== 'POST') return sendJson(res, { ok: false, error: 'METHOD_NOT_ALLOWED' }, 405)
      let body
      try { body = await readJsonBody(req) }
      catch { return sendJson(res, { ok: false, error: 'INVALID_JSON' }, 400) }
      const cookie = typeof body?.cookie === 'string' ? body.cookie.trim() : ''
      if (cookie.length === 0) return sendJson(res, { ok: false, error: 'NO_COOKIE' }, 400)
      const entry = ctx.fiber?.entry
      const editor = ctx.get('configEditor')
      if (entry === undefined || editor === undefined) {
        return sendJson(res, { ok: false, error: 'NO_EDITOR', message: 'Configuration cannot be saved in this profile.' })
      }
      try {
        await editor.edit(entry, current => ({ ...current, quotaCookie: cookie }))
        quota.invalidate()
        return sendJson(res, { ok: true })
      } catch (error) {
        return sendJson(res, { ok: false, error: 'SAVE_FAILED', message: error instanceof Error ? error.message : String(error) })
      }
    },
  })

  ctx.effect(() => () => {
    disposeRoute()
    disposeStateRoute()
    disposeAccountRoute()
    disposeResetRoute()
    disposeStatusRoute()
    disposeGrabRoute()
    disposeSaveRoute()
    handle()
  })
}
