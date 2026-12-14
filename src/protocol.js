/**
 * Translate DSH's provider-neutral GenerateOptions into an OpenAI Responses
 * API request body. This site exposes ONLY POST /v1/responses; the body never
 * contains a `messages` field.
 */

const SYSTEM_ROLES = new Set(['system', 'developer'])

function inputText(text, role = 'user') {
  return { role, content: [{ type: 'input_text', text }] }
}

/** Convert DSH content blocks into Responses input items for one message. */
function messageToItems(message, images) {
  const role = message.role
  const content = Array.isArray(message.content) ? message.content : []
  const items = []

  if (SYSTEM_ROLES.has(role)) {
    // System prompts are carried in `instructions`; skip them here to avoid
    // sending the same prompt twice.
    return items
  }

  if (role === 'assistant') {
    const parts = []
    for (const block of content) {
      if (block.type === 'text') {
        parts.push({ type: 'output_text', text: block.text })
      } else if (block.type === 'tool-call') {
        // Responses API requires function_call as a TOP-LEVEL input item, never
        // nested inside an assistant message's content. Strict gateways reject
        // the nested form (and any output-only `status`/`id` fields) with
        // upstream_unavailable. Emit it as a sibling item after the text block.
        items.push({
          type: 'function_call',
          call_id: block.id,
          name: block.name,
          arguments: block.arguments,
        })
      } else if (block.type === 'reasoning') {
        // Reasoning is model-internal; do not echo it back as input.
        continue
      }
    }
    if (parts.length > 0) items.push({ role: 'assistant', content: parts })
    return items
  }

  if (role === 'tool') {
    // DSH tool results arrive as a tool-role message with text blocks. The
    // call id is carried on the message for correlation.
    const callId = message.toolCallId ?? message.id
    for (const block of content) {
      const output = block.type === 'text' ? block.text : JSON.stringify(block)
      items.push({
        type: 'function_call_output',
        call_id: callId,
        output,
      })
    }
    return items
  }

  // Default: user role (and any future role) becomes Responses input items.
  const parts = []
  for (const block of content) {
    if (block.type === 'text') {
      parts.push({ type: 'input_text', text: block.text })
    } else if (block.type === 'image') {
      // Send the actual image when the adapter resolved request bytes;
      // otherwise fall back to a deterministic placeholder.
      const key = block.attachment?.attachmentId
      const prepared = key !== undefined ? images?.get(key) : undefined
      if (prepared?.dataUrl) {
        parts.push({ type: 'input_image', detail: 'auto', image_url: prepared.dataUrl })
      } else if (typeof block.url === 'string') {
        parts.push({ type: 'input_image', detail: 'auto', image_url: block.url })
      } else if (typeof block.dataUrl === 'string') {
        parts.push({ type: 'input_image', detail: 'auto', image_url: block.dataUrl })
      } else {
        const name = block.attachment?.name ? ` (${block.attachment.name})` : ''
        parts.push({ type: 'input_text', text: `[image attachment${name}]` })
      }
    } else {
      parts.push({ type: 'input_text', text: JSON.stringify(block) })
    }
  }
  if (parts.length > 0) items.push({ role: role === 'user' ? 'user' : role, content: parts })
  return items
}

/** Collect the system prompt from the explicit field or leading system messages. */
function collectInstructions(options) {
  const instructions = []
  if (typeof options.system === 'string' && options.system.length > 0) {
    instructions.push(options.system)
  }
  for (const message of options.messages ?? []) {
    if (SYSTEM_ROLES.has(message.role)) {
      for (const block of message.content ?? []) {
        if (block.type === 'text') instructions.push(block.text)
      }
    }
  }
  return instructions.length > 0 ? instructions.join('\n\n') : undefined
}

export function buildRequest(options, config, images) {
  const messages = Array.isArray(options.messages) ? options.messages : []
  const input = []
  for (const message of messages) {
    input.push(...messageToItems(message, images))
  }
  if (input.length === 0 && typeof options.system === 'string') {
    input.push(inputText('Follow the instructions.', 'user'))
  }

  const body = {
    model: options.model,
    input,
    store: false,
    stream: true,
  }

  const instructions = collectInstructions(options)
  if (instructions !== undefined) body.instructions = instructions

  if (typeof options.reasoningEffort === 'string' && options.reasoningEffort.length > 0) {
    body.reasoning = { effort: options.reasoningEffort }
  }

  if (typeof options.maxTokens === 'number' && options.maxTokens > 0) {
    body.max_output_tokens = Math.min(Math.floor(options.maxTokens), 200000)
  }

  if (Array.isArray(options.tools) && options.tools.length > 0) {
    body.tools = options.tools.map(tool => ({
      type: 'function',
      name: tool.name,
      description: tool.description ?? '',
      parameters: tool.parameters ?? { type: 'object', properties: {} },
      strict: false,
    }))
  }

  return body
}

export function endpointOf(config) {
  let raw = config?.baseURL
  if (raw && typeof raw === 'object' && typeof raw.get === 'function') raw = raw.get()
  const base = typeof raw === 'string' && raw.length > 0
    ? raw
    : 'https://oi-debug.mywwzh.top/v1'
  return `${base.replace(/\/+$/, '')}/responses`
}
