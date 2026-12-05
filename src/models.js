/**
 * Model catalog for the OI Responses route.
 *
 * The upstream publishes a fixed set of models, each accepting exactly one
 * preset reasoning effort. A non-preset effort is rejected locally so no
 * network request is made with an invalid `reasoning.effort`.
 */

export const PROVIDER = 'oi-responses'

/**
 * Combined request+response context capacity for each route. DSH uses this to
 * decide compaction capacity when a session switches models, and compaction-basic
 * triggers pressure at min(window * 0.8, window - headroom 65536 - reserved 65536).
 * With 200000 the threshold is ~68928 tokens, so the harness compacts long
 * histories before they grow into the ~94k requests the upstream rejects.
 */
const DEFAULT_CONTEXT_WINDOW = 200_000

export const MODELS = Object.freeze([
  Object.freeze({ id: 'gpt-6-luna', name: 'GPT-6 Luna', efforts: ['xhigh'], contextWindow: DEFAULT_CONTEXT_WINDOW }),
  Object.freeze({ id: 'gpt-6.1-terra', name: 'GPT-6.1 Terra', efforts: ['medium'], contextWindow: DEFAULT_CONTEXT_WINDOW }),
  Object.freeze({ id: 'gpt-6.2-sol', name: 'GPT-6.2 Sol', efforts: ['high'], contextWindow: DEFAULT_CONTEXT_WINDOW }),
  Object.freeze({ id: 'gpt-6.2-astra', name: 'GPT-6.2 Astra', efforts: ['xhigh'], contextWindow: DEFAULT_CONTEXT_WINDOW }),
  Object.freeze({ id: 'claude-haiku-5-5', name: 'Claude Haiku 5.5', efforts: ['high'], contextWindow: DEFAULT_CONTEXT_WINDOW }),
  Object.freeze({ id: 'claude-sonnet-5-5', name: 'Claude Sonnet 5.5', efforts: ['xhigh'], contextWindow: DEFAULT_CONTEXT_WINDOW }),
])

const BY_ID = new Map(MODELS.map(model => [model.id, model]))

export function findModel(id) {
  return BY_ID.get(id)
}

export function listModels() {
  return MODELS.map(model => ({
    provider: PROVIDER,
    id: model.id,
    name: model.name,
    inputModalities: ['text'],
  }))
}

export function resolveModel(provider, model) {
  const found = BY_ID.get(model)
  if (found === undefined) {
    const known = MODELS.map(entry => entry.id).join(', ')
    const error = new Error(`unknown model "${model}" for provider "${provider}"; known models: ${known}`)
    error.code = 'MODEL_UNSUPPORTED'
    throw error
  }
  return {
    provider,
    id: found.id,
    name: found.name,
    inputModalities: ['text'],
    context: { contextWindow: found.contextWindow ?? DEFAULT_CONTEXT_WINDOW },
    reasoning: {
      efforts: found.efforts.map(id => ({ id, name: id })),
      defaultEffort: found.efforts[0],
    },
  }
}
