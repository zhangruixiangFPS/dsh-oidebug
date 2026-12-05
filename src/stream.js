/**
 * Translate Responses SSE events into the DSH StreamChunk protocol.
 *
 * Contract: block-start → deltas → block-end; `usage` before the terminal
 * `finish`; nothing after `finish`. Tool arguments stay raw JSON strings.
 */

import { failureFromResponse } from './errors.js'

function mapUsage(usage) {
  if (!usage || typeof usage !== 'object') return undefined
  return {
    inputTokens: usage.input_tokens ?? 0,
    outputTokens: usage.output_tokens ?? 0,
    cacheReadTokens: usage.input_tokens_details?.cached_tokens ?? 0,
    reasoningTokens: usage.output_tokens_details?.reasoning_tokens ?? 0,
  }
}

export async function* toChunks(events, { signal } = {}) {
  const blockTypes = new Map()
  const toolMeta = new Map()
  const toolArgs = new Map()
  let nextIndex = 0
  let usage
  let finished = false

  const ensureBlock = (index, type) => {
    if (!blockTypes.has(index)) {
      blockTypes.set(index, type)
      return true
    }
    return false
  }

  for await (const { event, data } of events) {
    if (finished) break
    if (signal?.aborted === true) break

    if (event === 'error' || event === 'response.failed') {
      // Diagnostic: persist the in-stream error verbatim so the exact upstream
      // rejection can be inspected. The HTTP status branch never sees these.
      try {
        const { writeFileSync } = await import('node:fs')
        writeFileSync('C:/Users/Administrator/oi-stream-error.txt',
          `event=${event}\n${JSON.stringify(data, null, 2)}\n`, 'utf8')
      } catch { /* best-effort */ }
      const errorObj = event === 'error' ? (data?.error ?? data) : (data?.response?.error ?? data?.error ?? data)
      const status = data?.status ?? data?.response?.status ?? 200
      const failure = errorObj
        ? failureFromResponse(status, errorObj?.error ? errorObj : { error: errorObj })
        : { message: typeof data === 'string' ? data : `upstream ${event}`, code: 'SERVER' }
      if (usage) yield { type: 'usage', usage }
      yield { type: 'finish', reason: { kind: 'error', failure } }
      finished = true
      return
    }

    if (typeof event !== 'string' || typeof data !== 'object' || data === null) continue

    switch (event) {
      case 'response.output_text.delta': {
        const index = data.output_index ?? nextIndex++
        if (ensureBlock(index, 'text')) yield { type: 'block-start', index, blockType: 'text' }
        const text = data.delta
        if (typeof text === 'string' && text.length > 0) {
          yield { type: 'text-delta', index, text }
        }
        break
      }

      case 'response.reasoning_summary_text.delta':
      case 'response.reasoning_delta': {
        const index = data.output_index ?? nextIndex++
        if (ensureBlock(index, 'reasoning')) yield { type: 'block-start', index, blockType: 'reasoning' }
        const text = data.delta
        if (typeof text === 'string' && text.length > 0) {
          yield { type: 'reasoning-delta', index, text }
        }
        break
      }

      case 'response.function_call_arguments.delta': {
        const index = data.output_index ?? nextIndex++
        if (ensureBlock(index, 'tool-call')) yield { type: 'block-start', index, blockType: 'tool-call' }
        const callId = data.item_id ?? data.call_id ?? ''
        const name = data.name
        if (name !== undefined) toolMeta.set(index, { id: callId, name })
        else if (!toolMeta.has(index)) toolMeta.set(index, { id: callId })
        const delta = data.delta
        if (typeof delta === 'string' && delta.length > 0) {
          toolArgs.set(index, (toolArgs.get(index) ?? '') + delta)
          yield {
            type: 'tool-call-delta',
            index,
            id: callId,
            ...(name !== undefined ? { name } : {}),
            argumentsDelta: delta,
          }
        }
        break
      }

      case 'response.output_item.done': {
        const item = data.item
        if (!item || typeof item !== 'object') break
        if (item.type === 'function_call') {
          const index = data.output_index ?? nextIndex++
          if (ensureBlock(index, 'tool-call')) yield { type: 'block-start', index, blockType: 'tool-call' }
          const callId = item.call_id ?? ''
          const name = item.name ?? ''
          toolMeta.set(index, { id: callId, name })
          const args = typeof item.arguments === 'string' ? item.arguments : ''
          toolArgs.set(index, args)
          yield {
            type: 'tool-call-delta',
            index,
            id: callId,
            name,
            argumentsDelta: args,
          }
          yield {
            type: 'block-end',
            index,
            block: { type: 'tool-call', id: callId, name, arguments: args },
          }
        } else if (item.type === 'message') {
          const index = data.output_index ?? nextIndex++
          const text = (item.content ?? [])
            .filter(part => part && part.type === 'output_text')
            .map(part => part.text ?? '')
            .join('')
          if (ensureBlock(index, 'text')) yield { type: 'block-start', index, blockType: 'text' }
          yield { type: 'block-end', index, block: { type: 'text', text } }
        }
        break
      }

      case 'response.completed': {
        usage = mapUsage(data.response?.usage ?? data.usage) ?? usage
        break
      }

      default:
        break
    }
  }

  // Close any blocks that never received an explicit end event.
  for (const [index, type] of blockTypes) {
    if (type === 'text' || type === 'reasoning') {
      yield { type: 'block-end', index, block: { type, text: '' } }
    }
  }

  if (usage) yield { type: 'usage', usage }
  const reason = signal?.aborted === true
    ? { kind: 'aborted', failure: { message: 'request aborted', code: 'ABORTED' } }
    : { kind: 'stop' }
  yield { type: 'finish', reason }
}
