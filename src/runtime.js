/**
 * Local copies of shipped helpers so this linked bundle does not need to
 * resolve packages from its own (linked) directory at runtime.
 */

import { createRequire } from 'node:module'

/** Resolve a shipped package from the profile or DSH installation anchor. */
export function loadShipped(name) {
  const candidates = [
    process.env.DSH_PROFILE_DIR,
    process.env.DSH_INSTALL_DIR,
    'C:/Users/Administrator/.dsh/profiles/web',
    'C:/Users/Administrator/AppData/Roaming/npm/node_modules/@deepseek-ai/dsh',
    process.cwd(),
  ].filter(Boolean)
  for (const dir of candidates) {
    try {
      const req = createRequire(`${dir}/package.json`)
      return req(name)
    } catch { /* try next anchor */ }
  }
  try { return createRequire(import.meta.url)(name) } catch { /* fall through */ }
  throw new Error(`cannot resolve shipped package "${name}" from profile or installation`)
}

const PRODUCT = /^[!#$%&'*+.^_`|~0-9A-Za-z-]+(?:\/[!#$%&'*+.^_`|~0-9A-Za-z-]+)?$/

/** Mirror of dsh-llm's attributionHeaders() default identity. */
export function attributionHeaders() {
  const base = 'deepseek-harness/0.2.2-rc.5 (+https://github.com/deepseek-ai/deepseek-harness)'
  const suffix = process.env.DSH_USER_AGENT_SUFFIX
  if (suffix === undefined || suffix === '') return { 'user-agent': base }
  if (!PRODUCT.test(suffix)) {
    throw new Error(`DSH_USER_AGENT_SUFFIX must be an RFC 9110 product token; got ${JSON.stringify(suffix)}`)
  }
  return { 'user-agent': `${base} ${suffix}` }
}
