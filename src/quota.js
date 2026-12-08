/**
 * Quota state for the OI Debug account.
 *
 * Two data sources, both low-cost:
 *   1. `codex.rate_limits` SSE events that ride along on normal Responses
 *      calls (zero extra requests) — parsed by stream.js and recorded here.
 *   2. The account's `GET /api/quota` page, queried on demand from the
 *      Settings "test" button and cached for a short TTL. This is the only
 *      source that exposes the 5-hour and 30-day percentages.
 */

const CACHE_TTL_MS = 60_000
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
  + '(KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36 Edg/159.0.0.0'

/** Parse reset cards from the account page HTML. */
function parseResetCards(html) {
  const cards = []
  const re = /<article class="quota-reset-card" data-reset-card-id="(\d+)">\s*<div><strong>([^<]+)<\/strong>\s*<small>([^<]+)<\/small>/g
  for (const m of html.matchAll(re)) {
    cards.push({ id: m[1], title: m[2].trim(), expires: m[3].trim() })
  }
  return cards
}

/** Fetch available reset cards from /account. */
export async function fetchResetCards(cookie) {
  if (typeof cookie !== 'string' || cookie.trim().length === 0) {
    return { ok: false, error: 'NO_COOKIE', message: 'No account cookie configured.' }
  }
  try {
    const res = await fetch('https://oi-debug.mywwzh.top/account', {
      headers: { cookie: cookie.trim(), 'user-agent': UA, accept: 'text/html' },
      redirect: 'manual', signal: AbortSignal.timeout(15_000),
    })
    if (res.status === 302 || res.status === 401 || res.status === 403) {
      return { ok: false, error: 'NOT_LOGGED_IN', message: 'Account page requires login.' }
    }
    const html = await res.text()
    return { ok: true, cards: parseResetCards(html) }
  } catch (error) {
    return { ok: false, error: 'RESET_LIST_TRANSPORT', message: error instanceof Error ? error.message : String(error) }
  }
}

/** Use a reset card: prepare then confirm. Returns the upstream result. */
export async function useResetCard(cookie, cardId) {
  if (typeof cookie !== 'string' || cookie.trim().length === 0) {
    return { ok: false, error: 'NO_COOKIE', message: 'No account cookie configured.' }
  }
  const id = String(cardId ?? '')
  if (!/^\d+$/.test(id)) return { ok: false, error: 'INVALID_CARD', message: 'Invalid card id.' }
  const H = { cookie: cookie.trim(), 'user-agent': UA, 'content-type': 'application/json', accept: 'application/json' }
  try {
    const prep = await fetch(`https://oi-debug.mywwzh.top/api/quota-reset-cards/${id}/prepare`, {
      method: 'POST', headers: H, body: '{}', signal: AbortSignal.timeout(15_000),
    })
    const prepared = await prep.json()
    if (prepared.code !== 200) {
      return { ok: false, error: 'PREPARE_FAILED', message: prepared.msg || 'Prepare failed.' }
    }
    const used = await fetch(`https://oi-debug.mywwzh.top/api/quota-reset-cards/${id}/use`, {
      method: 'POST', headers: H,
      body: JSON.stringify({ confirmation_token: prepared.confirmation_token }),
      signal: AbortSignal.timeout(15_000),
    })
    const data = await used.json()
    if (data.code !== 200) return { ok: false, error: 'USE_FAILED', message: data.msg || 'Use failed.' }
    return { ok: true, message: data.msg || 'Reset card used.' }
  } catch (error) {
    return { ok: false, error: 'RESET_USE_TRANSPORT', message: error instanceof Error ? error.message : String(error) }
  }
}

/**
 * Fetch the model-status board from /api/model-status. The upstream returns a
 * public availability timeline per model (no cookie required). We pass through
 * the models array and generated_at, dropping the large raw `values` tail to
 * keep the payload small unless requested.
 */
export async function fetchModelStatus() {
  try {
    const res = await fetch('https://oi-debug.mywwzh.top/api/model-status?t=' + Date.now(), {
      headers: { 'user-agent': UA, accept: 'application/json' },
      signal: AbortSignal.timeout(15_000),
    })
    const json = await res.json()
    if (!res.ok || json?.code !== 200 || !Array.isArray(json.models)) {
      return { ok: false, error: 'STATUS_FETCH_FAILED', status: res.status }
    }
    return {
      ok: true,
      generatedAt: json.generated_at ?? null,
      models: json.models.map(m => ({
        id: m.model_name,
        name: m.display_name ?? m.model_name,
        effort: m.effort ?? null,
        current: m.current ?? null,
        uptime5h: typeof m.uptime_5h === 'number' ? m.uptime_5h : null,
        uptime24h: typeof m.uptime_24h === 'number' ? m.uptime_24h : null,
        uptime7d: typeof m.uptime_7d === 'number' ? m.uptime_7d : null,
        // Keep the timeline for the compact availability grid.
        values: Array.isArray(m.values) ? m.values.map(v => v === null ? null : Boolean(v)) : [],
      })),
    }
  } catch (error) {
    return { ok: false, error: 'STATUS_TRANSPORT', message: error instanceof Error ? error.message : String(error) }
  }
}

export class QuotaState {
  constructor() {
    this.state = {
      // SSE-derived (from normal model calls)
      primaryUsedPercent: null,
      windowMinutes: null,
      resetAt: null,
      planType: null,
      // Site /api/quota derived (from explicit check)
      fiveHourPercent: null,
      monthlyPercent: null,
      group: null,
      allowed: null,
      // metadata
      source: null,
      updatedAt: null,
      error: null,
    }
    this.listeners = new Set()
    this.cache = { at: 0, value: undefined }
  }

  subscribe(listener) {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  snapshot() {
    return { ...this.state }
  }

  #publish() {
    const snap = this.snapshot()
    for (const listener of this.listeners) {
      try { listener(snap) } catch { /* listener failed; keep going */ }
    }
  }

  /** Called by the stream mapper when a codex.rate_limits event arrives. */
  recordRateLimits(payload) {
    if (!payload || typeof payload !== 'object') return
    const limits = payload.rate_limits ?? {}
    const primary = limits.primary && typeof limits.primary === 'object' ? limits.primary : null
    const patch = { source: 'stream', updatedAt: Date.now(), error: null }
    if (typeof payload.plan_type === 'string') patch.planType = payload.plan_type
    if (primary) {
      if (typeof primary.used_percent === 'number') patch.primaryUsedPercent = primary.used_percent
      if (typeof primary.window_minutes === 'number') patch.windowMinutes = primary.window_minutes
      if (typeof primary.reset_at === 'number') patch.resetAt = primary.reset_at
    }
    Object.assign(this.state, patch)
    this.#publish()
  }

  /** Query the account quota page. Returns a normalized snapshot. */
  async fetchQuota(cookie) {
    if (typeof cookie !== 'string' || cookie.trim().length === 0) {
      const failure = { ok: false, error: 'NO_COOKIE', message: 'No account cookie configured.' }
      this.state.error = failure.message
      this.#publish()
      return failure
    }
    const now = Date.now()
    if (this.cache.value !== undefined && now - this.cache.at < CACHE_TTL_MS) {
      return { ok: true, value: this.cache.value, cached: true }
    }
    try {
      const res = await fetch('https://oi-debug.mywwzh.top/api/quota', {
        headers: { cookie: cookie.trim(), 'user-agent': UA, accept: 'application/json' },
        redirect: 'manual',
        signal: AbortSignal.timeout(15_000),
      })
      const text = await res.text()
      let json
      try { json = JSON.parse(text) } catch { json = undefined }
      if (!res.ok || !json || json.code !== 200 || json.success === false) {
        const failure = {
          ok: false,
          error: 'QUOTA_FETCH_FAILED',
          message: json?.msg || json?.message || `upstream returned HTTP ${res.status}`,
          status: res.status,
        }
        this.state.error = failure.message
        this.#publish()
        return failure
      }
      const value = {
        allowed: json.allowed,
        fiveHourPercent: typeof json.five_hour_percent === 'number' ? json.five_hour_percent : null,
        monthlyPercent: typeof json.monthly_percent === 'number' ? json.monthly_percent : null,
        group: typeof json.group === 'string' ? json.group : null,
      }
      this.cache = { at: Date.now(), value }
      Object.assign(this.state, value, {
        source: 'site', updatedAt: Date.now(), error: null,
      })
      this.#publish()
      return { ok: true, value, cached: false }
    } catch (error) {
      const failure = {
        ok: false,
        error: 'QUOTA_TRANSPORT',
        message: error instanceof Error ? error.message : String(error),
      }
      this.state.error = failure.message
      this.#publish()
      return failure
    }
  }

  /**
   * Fetch the /account page and parse the richer account data embedded there:
   * subscription expiry, token totals and the daily-token series used by the
   * site's own Chart.js graph. Returns { ok, value }.
   */
  async fetchAccount(cookie) {
    if (typeof cookie !== 'string' || cookie.trim().length === 0) {
      return { ok: false, error: 'NO_COOKIE', message: 'No account cookie configured.' }
    }
    try {
      const res = await fetch('https://oi-debug.mywwzh.top/account', {
        headers: { cookie: cookie.trim(), 'user-agent': UA, accept: 'text/html' },
        redirect: 'manual',
        signal: AbortSignal.timeout(15_000),
      })
      if (res.status === 302 || res.status === 401 || res.status === 403) {
        return { ok: false, error: 'NOT_LOGGED_IN', message: 'Account page requires login.' }
      }
      const html = await res.text()
      if (!res.ok) return { ok: false, error: 'ACCOUNT_FETCH_FAILED', status: res.status }

      const value = { expiry: null, tokens: null, daily: null, resetCards: parseResetCards(html) }
      const expiry = html.match(/订阅到期[：:]\s*([0-9]{4}-[0-9]{2}-[0-9]{2})/)
      if (expiry) value.expiry = expiry[1]
      const group = html.match(/class="group-pill"[^>]*>([^<]+)</)
      if (group) value.group = group[1].trim()

      // Token summary: three <div class="token-summary-item"><span>label</span><strong>value</strong>
      const tokens = {}
      const re = /<div class="token-summary-item">\s*<span>([^<]+)<\/span>\s*<strong>([^<]+)<\/strong>/g
      for (const m of html.matchAll(re)) {
        tokens[m[1].trim()] = m[2].trim()
      }
      if (Object.keys(tokens).length > 0) value.tokens = tokens

      // Daily series: window.accountDailyTokenUsage=[{"date":"11-09","tokens":220759},...]
      const dm = html.match(/accountDailyTokenUsage\s*=\s*(\[[\s\S]*?\])/)
      if (dm) {
        try {
          const parsed = JSON.parse(dm[1])
          if (Array.isArray(parsed)) {
            value.daily = parsed
              .map(item => ({ date: String(item.date ?? ''), tokens: Number(item.tokens) || 0 }))
              .filter(item => item.date !== '')
          }
        } catch { /* malformed series; leave null */ }
      }

      Object.assign(this.state, { account: value, accountUpdatedAt: Date.now() })
      this.#publish()
      return { ok: true, value }
    } catch (error) {
      return {
        ok: false,
        error: 'ACCOUNT_TRANSPORT',
        message: error instanceof Error ? error.message : String(error),
      }
    }
  }

  invalidate() {
    this.cache = { at: 0, value: undefined }
  }
}
