/**
 * LlmAdapter for the OpenAI Responses-only upstream at oi-debug.mywwzh.top.
 * Every DSH model call is translated to POST /v1/responses and streamed back
 * as SSE, then mapped into DSH's StreamChunk vocabulary.
 */

import { attributionHeaders } from './runtime.js'
import { PROVIDER, listModels, resolveModel, findModel, parseEffortOverrides, assertEffort } from './models.js'
import { buildRequest, endpointOf } from './protocol.js'
import { readEvents } from './sse.js'
import { toChunks } from './stream.js'
import { failureFromException, failureFromResponse } from './errors.js'

export class OiResponsesAdapter {
  constructor(ctx, config, quota) {
    this.ctx = ctx
    this.config = config ?? {}
    this.quota = quota
  }

  providerInfo(provider) {
    return { id: provider, name: 'OI Responses' }
  }

  providerRetryPolicy() {
    // The oi-debug relay intermittently returns upstream_unavailable when a
    // pooled account is saturated. Retry transient codes several times with a
    // generous backoff instead of giving up on the first rejection.
    return {
      mode: 'normal',
      maxRetries: 6,
      retryableCodes: ['RATE_LIMIT', 'SERVER', 'TIMEOUT', 'TRANSPORT', 'EMPTY_RESPONSE'],
      initialDelayMs: 1000,
      maxDelayMs: 15000,
      jitterRatio: 0.15,
    }
  }

  imageRequestPricing() {
    return undefined
  }

  imageRequestTarget(_provider, _model, image) {
    return image
  }

  async listModels() {
    return listModels()
  }

  /** Effective per-model effort overrides from Config (volatile). */
  #effortOverrides() {
    return parseEffortOverrides(this.#read('reasoningEfforts', ''))
  }

  async resolveModel(provider, model, signal) {
    if (signal?.aborted === true) throw new DOMException('Aborted', 'AbortError')
    return resolveModel(provider, model, this.#effortOverrides())
  }

  async prepareCall(provider, model, signal) {
    const info = await this.resolveModel(provider, model, signal)
    return {
      model: info,
      stream: options => this.stream(options),
    }
  }

  /** Read a volatile config value: Config fields may be `{ get() }`. */
  #read(field, fallback) {
    const value = this.config?.[field]
    if (value === undefined || value === null) return fallback
    if (typeof value === 'object' && typeof value.get === 'function') {
      const got = value.get()
      return got === undefined || got === null || got === '' ? fallback : got
    }
    return value === '' ? fallback : value
  }

  async resolveApiKey() {
    // 1. Literal key pasted into the Settings form (highest priority).
    const literal = this.#read('apiKey', undefined)
    if (typeof literal === 'string' && literal.trim().length > 0) {
      return literal.trim()
    }
    // 2. Credential reference (from Settings or patch).
    const refName = this.#read('apiKeyEnv', this.#read('apiKeyRef', 'OI_RESPONSES_API_KEY'))
    const hit = this.ctx.credentials
      ? await this.ctx.credentials.resolve(refName)
      : undefined
    const key = hit?.value
    if (typeof key !== 'string' || key.trim().length === 0) {
      const error = new Error(
        `oi-responses: no API key configured; paste your key in Settings → OI Responses → API Key, `
        + `or store "${refName}" in the credential store / export it in the launching environment`,
      )
      error.code = 'MISSING_CREDENTIAL'
      throw error
    }
    return key.trim()
  }

  /** Collect image attachment refs from the request messages. */
  #imageRefs(messages) {
    const refs = new Map()
    for (const message of Array.isArray(messages) ? messages : []) {
      for (const block of Array.isArray(message?.content) ? message.content : []) {
        if (block?.type === 'image' && block.offloaded !== true && block.attachment?.attachmentId !== undefined) {
          refs.set(block.attachment.attachmentId, block.attachment)
        }
      }
    }
    return [...refs.values()]
  }

  /**
   * Resolve request image bytes into base64 data URLs using the Host
   * attachment service. Returns a Map<attachmentId, { dataUrl }>.
   */
  async #prepareImages(messages, signal) {
    const refs = this.#imageRefs(messages)
    const out = new Map()
    if (refs.length === 0) return out
    const attachments = typeof this.ctx?.get === 'function'
      ? this.ctx.get('attachments')
      : this.ctx?.attachments
    if (attachments === undefined) return out
    await Promise.all(refs.map(async ref => {
      try {
        const version = typeof attachments.readImageRequest === 'function'
          ? await attachments.readImageRequest(ref, {
              width: ref.width,
              height: ref.height,
              maxBytes: 4 * 1024 * 1024,
            }, signal)
          : await attachments.readImage(ref, signal)
        if (version?.data instanceof Uint8Array) {
          // Portable base64 without relying on Buffer (browser/edge runtimes).
          let binary = ''
          const bytes = version.data
          const CHUNK = 0x8000
          for (let i = 0; i < bytes.length; i += CHUNK) {
            binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK))
          }
          const b64 = typeof btoa === 'function' ? btoa(binary) : Buffer.from(bytes).toString('base64')
          const media = version.mediaType ?? ref.mediaType ?? 'image/png'
          out.set(ref.attachmentId, { dataUrl: `data:${media};base64,${b64}` })
        }
      } catch { /* leave a placeholder for this image */ }
    }))
    return out
  }

  stream(options) {
    return this.#stream(options)
  }

  async *#tappingRateLimits(events) {
    for await (const event of events) {
      if (this.quota && event?.event === 'codex.rate_limits' && event?.data) {
        try { this.quota.recordRateLimits(event.data) } catch { /* ignore */ }
      }
      yield event
    }
  }

  async *#stream(options) {
    let controller
    let timer
    let onAbort
    try {
      const spec = findModel(options.model)
      if (spec === undefined) {
        const error = new Error(`unknown model "${options.model}" for provider "${options.provider}"`)
        error.code = 'MODEL_UNSUPPORTED'
        throw error
      }
      // Validate against the effective (possibly user-configured) efforts.
      assertEffort(options.model, options.reasoningEffort, this.#effortOverrides())

      const apiKey = await this.resolveApiKey()
      const images = await this.#prepareImages(options.messages, options.signal)
      const body = buildRequest(options, this.config, images)
      controller = new AbortController()
      onAbort = () => controller.abort()
      options.signal?.addEventListener('abort', onAbort, { once: true })
      const timeoutMs = Number(this.#read('timeoutMs', 180000)) || 180000
      timer = setTimeout(() => controller.abort(), timeoutMs)

      const response = await fetch(endpointOf(this.config), {
        method: 'POST',
        headers: {
          ...attributionHeaders(),
          'content-type': 'application/json',
          authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      })

      if (!response.ok) {
        let parsed
        try { parsed = await response.json() } catch { parsed = undefined }
        const failure = failureFromResponse(response.status, parsed)
        const error = new Error(failure.message)
        error.code = failure.code
        error.failure = failure
        throw error
      }
      if (!response.body) {
        const error = new Error('upstream returned no response body')
        error.code = 'SERVER'
        throw error
      }

      const rawEvents = readEvents(response.body, controller.signal)
      // Piggyback on normal model calls: record rate-limit snapshots without
      // issuing any extra request to the upstream.
      const events = this.#tappingRateLimits(rawEvents)
      yield* toChunks(events, { signal: controller.signal })
    } catch (error) {
      yield { type: 'finish', reason: { kind: 'error', failure: failureFromException(error) } }
    } finally {
      if (timer !== undefined) clearTimeout(timer)
      if (onAbort !== undefined) options.signal?.removeEventListener('abort', onAbort)
    }
  }
}
