/**
 * @local/deepseek-oi-responses — Host plugin entry.
 * Registers the OpenAI Responses adapter as provider route "oi-responses".
 */

import { OiResponsesAdapter } from './src/adapter.js'
import { PROVIDER } from './src/models.js'

export { Config } from './config.js'

export const inject = ['llm', 'credentials']
export const name = 'deepseek-oi-responses'

export function apply(ctx, config) {
  const settings = config ?? {}
  const adapter = new OiResponsesAdapter(ctx, settings)

  const handle = ctx.llm.registerAdapter([PROVIDER], adapter)
  ctx.llm.registerConfigurableProviders([{
    provider: PROVIDER,
    displayName: 'OI Responses',
    settingsNs: ctx.fiber.entry?.options.id ?? name,
    settingsPath: [],
    defaultBaseURL: settings.baseURL ?? 'https://oi-debug.mywwzh.top/v1',
    baseURLEnv: [settings.apiKeyRef ?? 'OI_RESPONSES_API_KEY'],
  }])

  ctx.effect(() => () => handle())
}
