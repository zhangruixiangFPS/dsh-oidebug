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

  invalidate() {
    this.cache = { at: 0, value: undefined }
  }
}
