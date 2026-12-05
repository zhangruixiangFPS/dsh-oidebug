/**
 * Map the upstream Responses error envelope to DSH's provider-neutral
 * LlmFailure codes. Consumers route on `code`, never on message text.
 */

const CODE_MAP = {
  invalid_api_key: 'AUTH',
  api_access_disabled: 'AUTH',
  account_banned: 'AUTH',
  invalid_request_error: 'INVALID_REQUEST',
  model_required: 'INVALID_REQUEST',
  unsupported_reasoning_effort: 'UNSUPPORTED_REASONING_EFFORT',
  model_not_found: 'MODEL_UNSUPPORTED',
  insufficient_quota: 'QUOTA',
  server_overloaded: 'RATE_LIMIT',
  maintenance: 'SERVER',
  // The oi-debug relay returns this when one of its pooled upstream accounts
  // is unavailable or saturated. Treat it as rate limiting so the retry policy
  // applies exponential backoff instead of a fast SERVER retry.
  upstream_unavailable: 'RATE_LIMIT',
  connection_error: 'TRANSPORT',
}

function codeFromStatus(status, upstreamCode) {
  if (status === 401 || status === 403) return 'AUTH'
  if (status === 400) return 'INVALID_REQUEST'
  if (status === 404) return 'MODEL_UNSUPPORTED'
  if (status === 429) return 'RATE_LIMIT'
  if (status === 503 || status === 502) return 'SERVER'
  if (typeof status === 'number' && status >= 400) return `HTTP_${status}`
  return 'SERVER'
}

/**
 * Build a serializable LlmFailure from an upstream JSON error body.
 * Never includes the API key; only the upstream code and message.
 */
export function failureFromResponse(status, body) {
  const error = body && typeof body === 'object' && body.error && typeof body.error === 'object'
    ? body.error
    : {}
  const upstreamCode = typeof error.code === 'string' ? error.code : undefined
  const message = typeof error.message === 'string' && error.message.length > 0
    ? error.message
    : `upstream returned HTTP ${status}`
  return {
    message: upstreamCode ? `${message} (${upstreamCode})` : message,
    code: (upstreamCode && CODE_MAP[upstreamCode]) || codeFromStatus(status, upstreamCode),
    status,
  }
}

/** Normalize thrown transport or adapter errors into a serializable failure. */
export function failureFromException(error) {
  if (error && typeof error === 'object' && typeof error.failure === 'object') {
    return error.failure
  }
  const code = error && typeof error.code === 'string' ? error.code : 'TRANSPORT'
  const message = error instanceof Error ? error.message : String(error)
  return { message, code }
}
