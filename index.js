/**
 * dsh-oidebug — Host plugin entry.
 * Registers the OpenAI Responses adapter as provider route "oi-responses"
 * and exposes a local quota endpoint backed by the OI Debug account cookie.
 */

import { OiResponsesAdapter } from './src/adapter.js'
import { PROVIDER } from './src/models.js'
import { QuotaState } from './src/quota.js'

export { Config } from './config.js'

export const inject = ['llm', 'credentials', 'webServer']
export const name = 'dsh-oidebug'

export function apply(ctx, config) {
  const settings = config ?? {}
  const quota = new QuotaState()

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

  ctx.effect(() => () => {
    disposeRoute()
    disposeStateRoute()
    handle()
  })
}
