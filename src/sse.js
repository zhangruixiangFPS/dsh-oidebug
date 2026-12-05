/**
 * Minimal SSE reader for the Responses stream. Ignores comment-only heartbeat
 * lines (`: keep-alive`) so a long queue wait does not create phantom events.
 */

export async function* readEvents(body, signal) {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  const cleanup = () => {
    try { reader.releaseLock() } catch { /* already released */ }
  }

  try {
    while (true) {
      if (signal?.aborted === true) break
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })

      let boundary
      while ((boundary = buffer.indexOf('\n\n')) !== -1) {
        const raw = buffer.slice(0, boundary)
        buffer = buffer.slice(boundary + 2)
        const event = parseFrame(raw)
        if (event !== undefined) yield event
      }
    }
  } finally {
    cleanup()
  }
}

function parseFrame(raw) {
  let eventName = 'message'
  const dataLines = []
  for (const line of raw.split(/\r?\n/)) {
    if (line.length === 0 || line.startsWith(':')) continue
    const colon = line.indexOf(':')
    const field = colon === -1 ? line : line.slice(0, colon)
    let value = colon === -1 ? '' : line.slice(colon + 1)
    if (value.startsWith(' ')) value = value.slice(1)
    if (field === 'event') eventName = value
    else if (field === 'data') dataLines.push(value)
  }
  if (dataLines.length === 0) return undefined
  const data = dataLines.join('\n')
  if (data === '[DONE]') return { event: 'done', data: undefined }
  try {
    return { event: eventName, data: JSON.parse(data) }
  } catch {
    return { event: eventName, data }
  }
}
