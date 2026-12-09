/**
 * Plugin Config surfaced as a Settings form.
 *
 * `apiKey` uses role('secret') so the Settings UI renders a masked input —
 * users can paste their sk-... key directly. `apiKeyEnv` is the fallback
 * credential-reference name. Both are volatile so edits apply without restart.
 */
import { loadShipped } from './src/runtime.js'

const loaded = loadShipped('@deepseek-ai/schemastery')
const z = loaded.default ?? loaded.z ?? loaded

export const Config = z.object({
  /** Paste the API key here; masked in the UI and redacted from reads. */
  apiKey: z.string().role('secret').volatile(),
  /** Credential reference fallback when apiKey is empty. */
  apiKeyEnv: z.string().role('credential-ref').default('OI_RESPONSES_API_KEY').volatile(),
  /** Upstream base URL. */
  baseURL: z.string().default('https://oi-debug.mywwzh.top/v1').volatile(),
  /** Per-request timeout in milliseconds. */
  timeoutMs: z.number().step(1).min(1000).default(180000).volatile(),
  /** Account cookie for oi-debug.mywwzh.top, used only for the quota endpoint. */
  quotaCookie: z.string().role('secret').default('').volatile(),
  /** Fill colour of the quota capsules (any CSS colour, e.g. #ffffff). */
  quotaBarColor: z.string().default('#ffffff').volatile(),
  /** Auto-refresh quota state every minute. */
  quotaAutoRefresh: z.boolean().default(true).volatile(),
  /**
   * Per-model reasoning effort override. Accepts JSON, e.g.
   * {"gpt-6.1-terra":"high","gpt-6-luna":"medium,xhigh"}, or semicolon form
   * "gpt-6.1-terra=high; gpt-6-luna=medium,xhigh".
   */
  reasoningEfforts: z.string().default('').volatile(),
})
