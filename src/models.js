/**
 * Model catalog for the OI Responses route.
 *
 * The upstream publishes a fixed set of models, each accepting one or more
 * reasoning efforts. The set can change over time (e.g. Terra moved from
 * `medium` to `high`), so efforts are not hard-coded into the request path:
 * defaults live here and can be overridden per model from plugin Config.
 */

export const PROVIDER = 'oi-responses'

/**
 * Combined request+response context capacity for each route. DSH uses this to
 * decide compaction capacity when a session switches models, and compaction-basic
 * triggers pressure at min(window * 0.8, window - headroom 65536 - reserved 65536).
 */
const DEFAULT_CONTEXT_WINDOW = 200_000

/** All reasoning efforts DSH knows about; the selector uses these as names. */
const EFFORT_NAMES = {
  minimal: 'Minimal',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  xhigh: 'Extra high',
}

/**
 * Default efforts per model. `efforts` is the ordered list advertised to the
 * model selector (first entry is the default). Keep this in sync with the
 * upstream; users can override any entry through Config.reasoningEfforts.
 */
export const MODELS = Object.freeze([
  Object.freeze({ id: 'gpt-6-luna', name: 'GPT-6 Luna', efforts: ['xhigh'], contextWindow: DEFAULT_CONTEXT_WINDOW }),
  Object.freeze({ id: 'gpt-6.1-terra', name: 'GPT-6.1 Terra', efforts: ['high'], contextWindow: DEFAULT_CONTEXT_WINDOW }),
  Object.freeze({ id: 'gpt-6.2-sol', name: 'GPT-6.2 Sol', efforts: ['high'], contextWindow: DEFAULT_CONTEXT_WINDOW }),
  Object.freeze({ id: 'gpt-6.2-astra', name: 'GPT-6.2 Astra', efforts: ['xhigh'], contextWindow: DEFAULT_CONTEXT_WINDOW }),
  Object.freeze({ id: 'claude-haiku-5-5', name: 'Claude Haiku 5.5', efforts: ['high'], contextWindow: DEFAULT_CONTEXT_WINDOW }),
  Object.freeze({ id: 'claude-sonnet-5-5', name: 'Claude Sonnet 5.5', efforts: ['xhigh'], contextWindow: DEFAULT_CONTEXT_WINDOW }),
])

const BY_ID = new Map(MODELS.map(model => [model.id, model]))

/**
 * Parse a Config override for reasoning efforts.
 * Accepted forms:
 *   - an object: { "gpt-6.1-terra": "high", "gpt-6-luna": "medium,xhigh" }
 *   - a JSON string with the same shape
 *   - a semicolon list: "gpt-6.1-terra=high; gpt-6-luna=medium,xhigh"
 * Returns a Map<modelId, string[]> of validated effort ids.
 */
export function parseEffortOverrides(raw) {
  const out = new Map()
  if (raw === undefined || raw === null || raw === '') return out
  let source = raw
  if (typeof source === 'string') {
    if (source.trim().startsWith('{')) {
      try { source = JSON.parse(source) } catch { source = undefined }
    } else {
      const parsed = {}
      for (const part of source.split(';')) {
        const idx = part.indexOf('=')
        if (idx < 0) continue
        const key = part.slice(0, idx).trim()
        const value = part.slice(idx + 1).trim()
        if (key !== '') parsed[key] = value
      }
      source = parsed
    }
  }
  if (source === null || typeof source !== 'object' || Array.isArray(source)) return out
  for (const [modelId, value] of Object.entries(source)) {
    if (!BY_ID.has(modelId)) continue
    const parts = (typeof value === 'string' ? value : Array.isArray(value) ? value.join(',') : '')
      .split(',').map(s => String(s).trim().toLowerCase()).filter(Boolean)
    const valid = parts.filter(id => Object.hasOwn(EFFORT_NAMES, id))
    if (valid.length > 0) out.set(modelId, [...new Set(valid)])
  }
  return out
}

/** Effective efforts for one model after applying config overrides. */
export function effortsFor(modelId, overrides) {
  const fallback = BY_ID.get(modelId)?.efforts ?? []
  if (overrides instanceof Map && overrides.has(modelId)) return overrides.get(modelId)
  return fallback
}

/** Validate a concrete effort against the effective set for a model. */
export function assertEffort(modelId, effort, overrides) {
  const allowed = effortsFor(modelId, overrides)
  if (effort === undefined || effort === null || effort === '') return allowed[0]
  if (!allowed.includes(effort)) {
    const error = new Error(
      `unsupported reasoning effort "${effort}" for model "${modelId}"; allowed: ${allowed.join(', ')}`,
    )
    error.code = 'UNSUPPORTED_REASONING_EFFORT'
    throw error
  }
  return effort
}

export function findModel(id) {
  return BY_ID.get(id)
}

export function listModels() {
  return MODELS.map(model => ({
    provider: PROVIDER,
    id: model.id,
    name: model.name,
    // The upstream accepts images through the Responses `input_image` item.
    inputModalities: ['text', 'image'],
  }))
}

export function resolveModel(provider, model, overrides) {
  const found = BY_ID.get(model)
  if (found === undefined) {
    const known = MODELS.map(entry => entry.id).join(', ')
    const error = new Error(`unknown model "${model}" for provider "${provider}"; known models: ${known}`)
    error.code = 'MODEL_UNSUPPORTED'
    throw error
  }
  const efforts = effortsFor(found.id, overrides)
  return {
    provider,
    id: found.id,
    name: found.name,
    inputModalities: ['text', 'image'],
    context: { contextWindow: found.contextWindow ?? DEFAULT_CONTEXT_WINDOW },
    reasoning: {
      efforts: efforts.map(id => ({ id, name: EFFORT_NAMES[id] ?? id })),
      defaultEffort: efforts[0],
    },
  }
}
