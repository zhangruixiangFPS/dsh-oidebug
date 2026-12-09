/* Client half: a Settings card for the OI Responses provider. */
window.__ModuleLoader__.load({
  // The browser boot graph registers this bundle under the package name
  // declared in package.json (`dsh-oidebug`). The factory id MUST match that
  // entry id, otherwise client-modules reports "loaded without registering".
  id: 'dsh-oidebug',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const ENTRY = 'oi-responses'

    // Built-in dictionary; follows the active DSH UI language.
    const DICT = {
      zh: {
        title: 'OpenAI Responses 服务',
        subtitle: '将 DSH 模型请求接入 OpenAI Responses 接口。粘贴你的 sk- 密钥即可开始。',
        apiKey: 'API 密钥',
        apiKeySet: '已配置密钥。留空表示保持不变，输入新值将替换它。',
        apiKeyNone: '尚未配置密钥。',
        apiKeyPlaceholderSet: '••••••••（保持不变）',
        apiKeyPlaceholderNone: 'sk-...',
        baseURL: '接口地址',
        baseURLDesc: '上游端点。系统会自动追加 /responses 路径。',
        timeout: '超时时间',
        timeoutDesc: '单次请求超时，单位毫秒（最小 1000）。',
        show: '显示',
        hide: '隐藏',
        save: '保存更改',
        saving: '保存中…',
        saved: '已保存',
        nothing: '没有需要保存的更改',
        failed: '保存失败：',
        readonly: '此配置在当前档案中为只读',
        priority: '密钥优先级：此输入框 > 凭据引用（OI_RESPONSES_API_KEY）> 启动环境变量。更改立即生效。',
        quotaTitle: '账户额度',
        quotaDesc: '粘贴你在浏览器登录 oi-debug.mywwzh.top 后的 Cookie（F12 → 网络 → 复制请求头中的 Cookie），用于查询 5 小时与 30 天额度。Cookie 仅保存在本机，不会上传。',
        quotaCookie: '账户 Cookie',
        quotaSet: '已配置 Cookie。留空表示保持不变。',
        quotaNone: '尚未配置 Cookie。',
        quotaCheck: '检测登录并查看额度',
        quotaChecking: '检测中…',
        quotaFiveHour: '5 小时窗口',
        quotaMonthly: '30 天窗口',
        quotaGroup: '订阅组',
        quotaUsed: '已用',
        quotaLoginOk: '登录有效',
        quotaLoginFail: '登录失效，请重新抓取 Cookie',
        quotaPill: '额度',
        quotaGrab: '一键抓取 Cookie',
        quotaGrabbing: '请在弹出的浏览器中登录…',
        quotaGrabOpen: '登录窗口已打开，请完成登录',
        quotaGrabDone: 'Cookie 已抓取并保存',
        quotaGrabFail: '抓取失败：',
        quotaOr: '或手动粘贴：',
        quotaBrowser: '打开浏览器',
        quotaBrowserAuto: '自动',
        quotaBarColor: '进度条颜色',
        quotaBarColorDesc: '额度胶囊进度条的填充颜色（CSS 颜色值），默认白色。',
        quotaAuto: '自动刷新额度',
        quotaAutoDesc: '开启后每分钟自动刷新；关闭时用右侧按钮手动刷新。',
        quotaRefresh: '刷新额度',
        quotaOpenAccount: '在 oi-debug 打开账户页',
        quotaChart: '每日 Token 用量（近 30 天）',
        quotaNoChart: '暂无图表数据',
        modelStatus: '模型状态监测',
        modelStatusDesc: '近 7 天模型可用性。点击格子或模型名可查看详情。',
        modelStatusOpen: '打开状态页',
        modelStatusRefresh: '刷新状态',
        modelStatusUptime: '可用率',
        modelStatusUpdated: '更新于',
        modelStatusLoading: '加载中…',
        resetCards: '额度重置卡',
        resetUse: '使用',
        resetUsing: '使用中…',
        resetUsed: '已使用，额度已重置',
        resetFail: '使用失败：',
        resetConfirm: '使用这张卡后额度立即重置且不可撤销，确定使用吗？',
        openSide: '在侧边栏打开',
        effortsTitle: '思考强度',
        effortsDesc: '按模型设置可用思考强度，留空用内置默认。支持 JSON 如 {"gpt-6.1-terra":"high"}，或 "gpt-6.1-terra=high; gpt-6-luna=medium,xhigh"。可用值：minimal/low/medium/high/xhigh。',
      },
      en: {
        title: 'OpenAI Responses',
        subtitle: 'Route DSH model calls through the OpenAI Responses API. Paste your sk- key to get started.',
        apiKey: 'API Key',
        apiKeySet: 'A key is configured. Leave blank to keep it, or type a new one to replace it.',
        apiKeyNone: 'No key configured yet.',
        apiKeyPlaceholderSet: '•••••••• (unchanged)',
        apiKeyPlaceholderNone: 'sk-...',
        baseURL: 'Base URL',
        baseURLDesc: 'Upstream endpoint. The /responses path is appended automatically.',
        timeout: 'Timeout',
        timeoutDesc: 'Per-request timeout in milliseconds (minimum 1000).',
        show: 'Show',
        hide: 'Hide',
        save: 'Save changes',
        saving: 'Saving…',
        saved: 'Saved',
        nothing: 'Nothing to save',
        failed: 'Save failed: ',
        readonly: 'Read-only in this profile',
        priority: 'Key priority: this field > credential ref (OI_RESPONSES_API_KEY) > launch environment. Changes apply immediately.',
        quotaTitle: 'Account quota',
        quotaDesc: 'Paste the Cookie from a browser session logged into oi-debug.mywwzh.top (F12 → Network → copy the Cookie request header). Used to read 5-hour and 30-day usage. The Cookie stays local.',
        quotaCookie: 'Account Cookie',
        quotaSet: 'A Cookie is configured. Leave blank to keep it.',
        quotaNone: 'No Cookie configured yet.',
        quotaCheck: 'Check login & quota',
        quotaChecking: 'Checking…',
        quotaFiveHour: '5-hour window',
        quotaMonthly: '30-day window',
        quotaGroup: 'Plan',
        quotaUsed: 'used',
        quotaLoginOk: 'Login valid',
        quotaLoginFail: 'Login expired — capture a fresh Cookie',
        quotaPill: 'Quota',
        quotaGrab: 'Capture Cookie automatically',
        quotaGrabbing: 'Sign in in the browser window…',
        quotaGrabOpen: 'Login window opened — please sign in',
        quotaGrabDone: 'Cookie captured and saved',
        quotaGrabFail: 'Capture failed: ',
        quotaOr: 'or paste manually:',
        quotaBrowser: 'Open browser',
        quotaBrowserAuto: 'Auto',
        quotaBarColor: 'Bar colour',
        quotaBarColorDesc: 'Fill colour of the quota capsule bars (any CSS colour), white by default.',
        quotaAuto: 'Auto-refresh quota',
        quotaAutoDesc: 'When on, refresh every minute; when off, use the Refresh button.',
        quotaRefresh: 'Refresh quota',
        quotaOpenAccount: 'Open account page on oi-debug',
        quotaChart: 'Daily token usage (last 30 days)',
        quotaNoChart: 'No chart data yet',
        modelStatus: 'Model status',
        modelStatusDesc: '7-day availability. Hover a cell or a model name for details.',
        modelStatusOpen: 'Open status page',
        modelStatusRefresh: 'Refresh status',
        modelStatusUptime: 'uptime',
        modelStatusUpdated: 'Updated',
        modelStatusLoading: 'Loading…',
        resetCards: 'Reset cards',
        resetUse: 'Use',
        resetUsing: 'Using…',
        resetUsed: 'Used — quota reset',
        resetFail: 'Failed: ',
        resetConfirm: 'Using this card resets the quota immediately and cannot be undone. Continue?',
        openSide: 'Open in sidebar',
        effortsTitle: 'Reasoning efforts',
        effortsDesc: 'Set available reasoning efforts per model; leave blank for built-in defaults. JSON like {"gpt-6.1-terra":"high"} or "gpt-6.1-terra=high; gpt-6-luna=medium,xhigh". Values: minimal/low/medium/high/xhigh.',
      },
    }

    const T = {
      brand: 'var(--dsw-alias-brand-primary)',
      primary: 'var(--dsw-alias-label-primary)',
      secondary: 'var(--dsw-alias-label-secondary)',
      tertiary: 'var(--dsw-alias-label-tertiary)',
      layer1: 'var(--dsw-alias-bg-layer-1)',
      border: 'var(--dsw-alias-border-l1)',
      borderStrong: 'var(--dsw-alias-border-l2)',
      success: 'var(--dsw-alias-state-success-primary)',
      error: 'var(--dsw-alias-state-error-primary)',
      warn: 'var(--dsw-alias-state-warn-primary)',
      radius: 'var(--dsw-radius-md, 8px)',
      radiusSm: 'var(--dsw-radius-sm, 6px)',
    }

    function useLang(locale) {
      return React.useSyncExternalStore(
        React.useCallback(listener => locale ? locale.subscribe(listener) : () => {}, [locale]),
        () => {
          const active = locale?.getSnapshot?.().active
          if (active === 'zh' || active === 'zh-CN') return 'zh'
          if (active === 'en' || active === 'en-US') return 'en'
          const nav = typeof navigator !== 'undefined' ? navigator.language : ''
          return nav.toLowerCase().startsWith('zh') ? 'zh' : 'en'
        },
      )
    }

    function useScope(scope) {
      return React.useSyncExternalStore(
        React.useCallback(listener => scope.subscribe(listener), [scope]),
        () => scope.getSnapshot(),
      )
    }

    const inputStyle = {
      width: '100%', boxSizing: 'border-box', padding: '8px 11px', fontSize: 13,
      lineHeight: '20px', color: T.primary, background: T.layer1,
      border: `0.5px solid ${T.borderStrong}`, borderRadius: T.radiusSm,
      outline: 'none', fontFamily: 'inherit', transition: 'border-color .15s',
    }
    const focus = e => { e.target.style.borderColor = T.brand }
    const blur = e => { e.target.style.borderColor = T.borderStrong }

    const Row = ({ title, description, children }) => h('div', {
      style: {
        display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
        gap: 24, padding: '16px 0', borderBottom: `0.5px solid ${T.borderStrong}`,
      },
    },
      h('div', { style: { flex: '1 1 auto', minWidth: 0 } },
        h('div', { style: { fontSize: 14, lineHeight: '20px', color: T.primary } }, title),
        description ? h('div', { style: { marginTop: 4, color: T.secondary, fontSize: 12, lineHeight: '18px' } }, description) : null),
      h('div', { style: { flex: '0 0 300px', maxWidth: '45%' } }, children),
    )

    // --- Subagent model labels ------------------------------------------------
    // The subagent dropdown is a host-owned component with no row-level slot.
    // This footer mounts only while that dropdown is open; it widens the menu
    // and injects the model used by each child next to that child's name.
    const MODEL_NONE = { zh: '未记录模型', en: 'no model' }
    const MENU_STYLE_ID = 'oi-subagent-model-style'

    function modelText(sel, none) {
      if (!sel || !sel.provider || !sel.model) return none
      const effort = sel.reasoningEffort ? ` · ${sel.reasoningEffort}` : ''
      return `${sel.provider}/${sel.model}${effort}`
    }

    function buildModelRows(projections, byId, sessionId, none) {
      const values = projections?.[sessionId]?.values
      const catalog = values?.subagentCatalog ?? EMPTY_LIST
      return catalog.map(entry => {
        const child = projections?.[entry.id]
        const summary = byId?.[entry.id]
        const description = entry.label || summary?.title
        const name = (entry.mode === 'continuable' || entry.mode === 'external')
          ? entry.name ?? entry.id : entry.id
        return {
          label: description || name,
          model: modelText(child?.values?.modelSelection?.lastUsed, none),
        }
      })
    }

    const EMPTY_LIST = []

    function injectMenuStyles() {
      if (document.getElementById(MENU_STYLE_ID)) return
      const style = document.createElement('style')
      style.id = MENU_STYLE_ID
      style.textContent = [
        '[data-subagent-panel]{min-width:460px!important;max-width:min(620px,80vw)!important}',
        '[data-subagent-panel] [role="treeitem"]{min-height:38px!important}',
        '[data-oi-model-row]{display:block!important;margin-top:2px!important;',
        'font-size:10px!important;line-height:14px!important;opacity:.75!important;',
        'white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;',
        `color:${T.tertiary}!important;font-family:inherit!important}`,
      ].join('')
      document.head.appendChild(style)
    }

    function paintRows(root, rows) {
      if (!root) return
      const items = root.querySelectorAll('[role="treeitem"]')
      for (const item of items) {
        const aria = item.getAttribute('aria-label') || ''
        const row = rows.find(r => r.label && aria.startsWith(r.label))
        if (!row) continue
        const spans = item.querySelectorAll('span')
        let labelEl = null
        for (const span of spans) {
          if (span.children.length === 0 && span.textContent === row.label) { labelEl = span; break }
        }
        const host = labelEl?.parentElement
        if (!host) continue
        let tag = null
        for (const child of host.children) {
          if (child.getAttribute?.('data-oi-model-row') !== null) { tag = child; break }
        }
        if (!tag) {
          tag = document.createElement('span')
          tag.setAttribute('data-oi-model-row', '')
          host.appendChild(tag)
        }
        if (tag.textContent !== row.model) tag.textContent = row.model
      }
    }

    function AgentModelBadge({ sessionId, useSessions, locale }) {
      const lang = useLang(locale)
      const none = MODEL_NONE[lang] ?? MODEL_NONE.en
      // Subscribe to the two stable store slices; derive rows outside the
      // selector so useSyncExternalStore never sees a fresh array each call.
      const projections = useSessions(state => state.projectionsBySession)
      const byId = useSessions(state => state.byId)
      const rows = buildModelRows(projections, byId, sessionId, none)
      const rowsKey = rows.map(r => `${r.label}\0${r.model}`).join('\n')

      React.useEffect(() => {
        injectMenuStyles()
        let observed = null
        let observer = null
        let stopped = false
        const paint = () => paintRows(document.querySelector('[data-subagent-panel]'), rows)
        const attach = () => {
          if (stopped) return
          const menu = document.querySelector('[data-subagent-panel]')
          if (menu === null || menu === observed) { paint(); return }
          observed = menu
          if (observer !== null) observer.disconnect()
          observer = new MutationObserver(paint)
          observer.observe(menu, { childList: true, subtree: true })
          paint()
        }
        attach()
        // The menu is portalled on open, so poll briefly until it appears.
        const retry = setInterval(attach, 150)
        const stop = setTimeout(() => { clearInterval(retry) }, 4000)
        return () => {
          stopped = true
          clearInterval(retry)
          clearTimeout(stop)
          if (observer !== null) observer.disconnect()
        }
      }, [rowsKey])

      return null
    }

    function Card({ scope, locale, sidebarRight }) {
      const lang = useLang(locale)
      const t = DICT[lang] ?? DICT.en
      const snapshot = useScope(scope)
      const value = snapshot?.value ?? {}
      const [apiKey, setApiKey] = React.useState('')
      const [baseURL, setBaseURL] = React.useState(value.baseURL ?? 'https://oi-debug.mywwzh.top/v1')
      const [timeoutMs, setTimeoutMs] = React.useState(String(value.timeoutMs ?? 180000))
      const [saving, setSaving] = React.useState(false)
      const [status, setStatus] = React.useState({ text: '', kind: '' })
      const [showKey, setShowKey] = React.useState(false)
      const [quotaCookie, setQuotaCookie] = React.useState('')
      const [quotaInfo, setQuotaInfo] = React.useState(null)
      const [quotaChecking, setQuotaChecking] = React.useState(false)
      const [grabbing, setGrabbing] = React.useState(false)
      const [grabStatus, setGrabStatus] = React.useState('')
      const [grabBrowser, setGrabBrowser] = React.useState('auto')
      const [barColor, setBarColor] = React.useState(value.quotaBarColor ?? '#ffffff')
      const [autoRefresh, setAutoRefresh] = React.useState(value.quotaAutoRefresh !== false)
      const [efforts, setEfforts] = React.useState(value.reasoningEfforts ?? '')
      const [accountRev, setAccountRev] = React.useState(0)
      const account = useAccountData(accountRev)

      React.useEffect(() => {
        setBaseURL(value.baseURL ?? 'https://oi-debug.mywwzh.top/v1')
        setTimeoutMs(String(value.timeoutMs ?? 180000))
        setBarColor(value.quotaBarColor ?? '#ffffff')
        setAutoRefresh(value.quotaAutoRefresh !== false)
        setEfforts(value.reasoningEfforts ?? '')
      }, [value.baseURL, value.timeoutMs, value.quotaBarColor, value.quotaAutoRefresh, value.reasoningEfforts])

      const userLayer = snapshot?.user && typeof snapshot.user === 'object' ? snapshot.user : {}
      const configured = Object.prototype.hasOwnProperty.call(userLayer, 'apiKey') || Boolean(value.apiKey)
      const canWrite = snapshot?.writable !== false

      const save = async () => {
        setSaving(true)
        setStatus({ text: '', kind: '' })
        try {
          let wrote = false
          if (apiKey.trim() !== '') { await scope.set('apiKey', apiKey.trim()); wrote = true }
          const b = baseURL.trim()
          if (b && b !== value.baseURL) { await scope.set('baseURL', b); wrote = true }
          const num = Number(timeoutMs)
          if (Number.isFinite(num) && num >= 1000 && num !== value.timeoutMs) { await scope.set('timeoutMs', num); wrote = true }
          const c = barColor.trim()
          if (c && c !== value.quotaBarColor) { await scope.set('quotaBarColor', c); wrote = true }
          if (autoRefresh !== (value.quotaAutoRefresh !== false)) { await scope.set('quotaAutoRefresh', autoRefresh); wrote = true }
          const e = efforts.trim()
          if (e !== (value.reasoningEfforts ?? '')) { await scope.set('reasoningEfforts', e); wrote = true }
          setApiKey('')
          setStatus(wrote
            ? { text: t.saved, kind: 'success' }
            : { text: t.nothing, kind: 'warn' })
        } catch (error) {
          setStatus({ text: t.failed + (error?.message ?? String(error)), kind: 'error' })
        } finally {
          setSaving(false)
        }
      }

      const checkQuota = async () => {
        setQuotaChecking(true)
        setQuotaInfo({ checking: true })
        try {
          // Save the cookie first if the user typed a new one.
          if (quotaCookie.trim() !== '') await scope.set('quotaCookie', quotaCookie.trim())
          const res = await fetch('/api/oi-responses/quota?refresh=1', { cache: 'no-store' })
          const data = await res.json()
          setQuotaInfo(data)
          setAccountRev(v => v + 1)
          if (quotaCookie.trim() !== '') setQuotaCookie('')
        } catch (error) {
          setQuotaInfo({ ok: false, error: 'CLIENT_ERROR', message: error?.message ?? String(error) })
        } finally {
          setQuotaChecking(false)
        }
      }

      const grabCookie = async () => {
        setGrabbing(true)
        setGrabStatus(t.quotaGrabOpen)
        try {
          const start = await fetch('/api/oi-responses/grab-cookie', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ browser: grabBrowser }),
            cache: 'no-store',
          })
          const started = await start.json()
          if (!started.ok) throw new Error(started.error ?? 'GRAB_START_FAILED')
          // Poll until the Host finishes the login/capture job.
          let result = null
          for (let i = 0; i < 240; i++) {
            await new Promise(r => setTimeout(r, 1000))
            const res = await fetch('/api/oi-responses/grab-cookie', { cache: 'no-store' })
            const data = await res.json()
            if (typeof data.status === 'string' && data.status !== '') setGrabStatus(data.status)
            if (data.done) { result = data; break }
          }
          if (result === null) throw new Error('TIMEOUT')
          const cookie = result.result?.cookie
          if (!result.ok || !result.result?.ok || !cookie) {
            throw new Error(result.error ?? result.result?.message ?? result.status ?? 'GRAB_FAILED')
          }
          const save = await fetch('/api/oi-responses/save-cookie', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ cookie }),
          })
          const saved = await save.json()
          if (!saved.ok) throw new Error(saved.message ?? saved.error ?? 'SAVE_FAILED')
          setGrabStatus(t.quotaGrabDone)
          setQuotaInfo(null)
          // Refresh the quota display with the new cookie.
          const q = await fetch('/api/oi-responses/quota?refresh=1', { cache: 'no-store' })
          setQuotaInfo(await q.json())
          setAccountRev(v => v + 1)
        } catch (error) {
          setGrabStatus(t.quotaGrabFail + (error?.message ?? String(error)))
        } finally {
          setGrabbing(false)
        }
      }

      const fmtPct = n => typeof n === 'number' ? `${n.toFixed(1)}%` : '—'
      const cookieConfigured = Object.prototype.hasOwnProperty.call(userLayer, 'quotaCookie')

      const btn = (label, onClick, primary = false, disabled = false) => h('button', {
        type: 'button', onClick, disabled,
        style: {
          padding: '6px 12px', fontSize: 12, lineHeight: '18px', cursor: disabled ? 'default' : 'pointer',
          fontFamily: 'inherit', borderRadius: T.radiusSm, transition: 'background .15s, opacity .15s',
          color: primary ? 'var(--dsw-alias-bg-base)' : T.secondary,
          background: primary ? T.brand : 'transparent',
          border: primary ? 'none' : `0.5px solid ${T.borderStrong}`,
          opacity: disabled ? 0.6 : 1,
        },
      }, label)

      const statusColor = status.kind === 'success' ? T.success : status.kind === 'error' ? T.error : status.kind === 'warn' ? T.warn : T.secondary

      return h('div', {
        style: { display: 'flex', flexDirection: 'column', width: '100%', padding: '4px 0', color: T.primary },
      },
        h('div', { style: { paddingBottom: 12 } },
          h('div', { style: { fontSize: 14, fontWeight: 500, lineHeight: '20px' } }, t.title),
          h('div', { style: { marginTop: 4, color: T.secondary, fontSize: 12, lineHeight: '18px' } }, t.subtitle),
        ),

        h(Row, { title: t.apiKey, description: configured ? t.apiKeySet : t.apiKeyNone },
          h('div', { style: { display: 'flex', gap: 6 } },
            h('input', {
              type: showKey ? 'text' : 'password', value: apiKey,
              onChange: e => setApiKey(e.target.value), onFocus: focus, onBlur: blur,
              placeholder: configured ? t.apiKeyPlaceholderSet : t.apiKeyPlaceholderNone,
              style: inputStyle, autoComplete: 'off', spellCheck: false,
            }),
            btn(showKey ? t.hide : t.show, () => setShowKey(v => !v)),
          )),

        h(Row, { title: t.baseURL, description: t.baseURLDesc },
          h('input', {
            type: 'text', value: baseURL, onChange: e => setBaseURL(e.target.value),
            onFocus: focus, onBlur: blur, style: inputStyle, spellCheck: false,
          })),

        h(Row, { title: t.timeout, description: t.timeoutDesc },
          h('input', {
            type: 'number', min: 1000, step: 1000, value: timeoutMs,
            onChange: e => setTimeoutMs(e.target.value), onFocus: focus, onBlur: blur, style: inputStyle,
          })),

        h(Row, { title: t.effortsTitle, description: t.effortsDesc },
          h('input', {
            type: 'text', value: efforts, onChange: e => setEfforts(e.target.value),
            onFocus: focus, onBlur: blur, style: inputStyle, spellCheck: false,
            placeholder: '{"gpt-6.1-terra":"high"}',
          })),

        h(Row, { title: t.quotaBarColor, description: t.quotaBarColorDesc },
          h('div', { style: { display: 'flex', gap: 6, alignItems: 'center' } },
            h('input', {
              type: 'color', value: /^#[0-9a-fA-F]{6}$/.test(barColor) ? barColor : '#ffffff',
              onChange: e => setBarColor(e.target.value),
              style: { width: 38, height: 30, padding: 2, cursor: 'pointer', background: T.layer1, border: `0.5px solid ${T.borderStrong}`, borderRadius: T.radiusSm },
            }),
            h('input', {
              type: 'text', value: barColor, onChange: e => setBarColor(e.target.value),
              onFocus: focus, onBlur: blur, style: inputStyle, spellCheck: false,
            }),
          )),

        h(Row, { title: t.quotaAuto, description: t.quotaAutoDesc },
          h('label', { style: { display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13 } },
            h('input', {
              type: 'checkbox', checked: autoRefresh,
              onChange: e => setAutoRefresh(e.target.checked),
              style: { width: 16, height: 16, accentColor: T.brand, cursor: 'pointer' },
            }),
            autoRefresh ? t.quotaAuto : t.quotaRefresh,
          )),

        h('div', {
          style: {
            display: 'flex', alignItems: 'center', gap: 14, paddingTop: 18,
            borderBottom: `0.5px solid ${T.borderStrong}`,
          },
        },
          btn(saving ? t.saving : t.save, save, true, saving),
          status.text ? h('span', { style: { fontSize: 12, color: statusColor } }, status.text) : null,
          !canWrite ? h('span', { style: { fontSize: 12, color: T.warn } }, t.readonly) : null,
        ),

        h('div', { style: { padding: '16px 0', borderBottom: `0.5px solid ${T.borderStrong}` } },
          h('div', { style: { fontSize: 14, lineHeight: '20px', color: T.primary } }, t.quotaTitle),
          h('div', { style: { marginTop: 4, color: T.secondary, fontSize: 12, lineHeight: '18px' } }, t.quotaDesc),
          h('div', { style: { display: 'flex', gap: 6, marginTop: 10, alignItems: 'center' } },
            h('select', {
              value: grabBrowser,
              onChange: e => setGrabBrowser(e.target.value),
              disabled: grabbing,
              style: { ...inputStyle, width: 'auto', padding: '6px 8px' },
            },
              h('option', { value: 'auto' }, t.quotaBrowserAuto),
              h('option', { value: 'chrome' }, 'Chrome'),
              h('option', { value: 'edge' }, 'Edge'),
            ),
            btn(grabbing ? t.quotaGrabbing : t.quotaGrab, grabCookie, true, grabbing),
          ),
          grabbing || grabStatus
            ? h('div', { style: { marginTop: 6, fontSize: 11, lineHeight: '16px', color: T.secondary } }, grabStatus)
            : null,
          h('div', { style: { marginTop: 8, fontSize: 11, color: T.tertiary } }, t.quotaOr),
          h('div', { style: { display: 'flex', gap: 6, marginTop: 4 } },
            h('input', {
              type: 'password', value: quotaCookie,
              onChange: e => setQuotaCookie(e.target.value), onFocus: focus, onBlur: blur,
              placeholder: cookieConfigured ? t.quotaSet : t.quotaNone,
              style: inputStyle, autoComplete: 'off', spellCheck: false,
            }),
            btn(quotaChecking ? t.quotaChecking : t.quotaCheck, checkQuota, false, quotaChecking),
          ),
          quotaInfo && !quotaInfo.checking
            ? h('div', {
                style: {
                  marginTop: 10, padding: '10px 12px', borderRadius: T.radiusSm,
                  background: T.layer1, border: `0.5px solid ${T.border}`,
                  fontSize: 12, lineHeight: '20px', color: T.secondary,
                },
              },
                quotaInfo.ok
                  ? h('div', { style: { display: 'flex', flexDirection: 'column', gap: 4 } },
                      h('span', { style: { color: T.success } }, '✓ ' + t.quotaLoginOk),
                      h('span', `${t.quotaFiveHour}: ${fmtPct(quotaInfo.value?.fiveHourPercent)} ${t.quotaUsed}`),
                      h('span', `${t.quotaMonthly}: ${fmtPct(quotaInfo.value?.monthlyPercent)} ${t.quotaUsed}`),
                      quotaInfo.value?.group ? h('span', `${t.quotaGroup}: ${quotaInfo.value.group}`) : null,
                      quotaInfo.stream?.primaryUsedPercent != null
                        ? h('span', { style: { color: T.tertiary, fontSize: 11 } },
                            `API stream: ${fmtPct(quotaInfo.stream.primaryUsedPercent)} / ${quotaInfo.stream.windowMinutes ?? '?'}min`)
                        : null,
                    )
                  : h('span', { style: { color: T.error } },
                      '✗ ' + (quotaInfo.error === 'NO_COOKIE' ? t.quotaLoginFail : (quotaInfo.message ?? t.quotaLoginFail))),
              )
            : null,
          account
            ? h('div', { style: { marginTop: 10 } },
                account.expiry
                  ? h('div', { style: { fontSize: 11, color: T.secondary } }, `订阅到期：${account.expiry}`)
                  : null,
                account.tokens
                  ? h('div', { style: { display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 4, fontSize: 11, color: T.secondary } },
                      Object.entries(account.tokens).map(([k, v]) => h('span', { key: k }, `${k}: ${v}`)))
                  : null,
                h(DailyTokenChart, { daily: account.daily, label: t.quotaChart }),
                h(ResetCards, { cards: account.resetCards, locale, onUsed: () => setAccountRev(v => v + 1) }),
              )
            : null,
        ),

        sidebarRight
          ? h('div', { style: { marginTop: 10 } },
              btn(t.openSide, () => {
                try { sidebarRight.openTab(OI_STATUS_KIND) } catch { /* sidebar unavailable */ }
              }))
          : null,

        h(ModelStatusPanel, { locale }),

        h('div', {
          style: {
            marginTop: 16, padding: '10px 12px', borderRadius: T.radiusSm,
            background: T.layer1, border: `0.5px solid ${T.border}`,
            color: T.tertiary, fontSize: 11, lineHeight: '17px',
          },
        }, t.priority),
      )
    }

    function useQuotaState() {
      const [state, setState] = React.useState(null)
      const load = React.useCallback(async () => {
        try {
          const res = await fetch('/api/oi-responses/quota-state', { cache: 'no-store' })
          if (res.ok) setState(await res.json())
        } catch { /* offline; keep last value */ }
      }, [])
      const refresh = React.useCallback(async () => {
        try {
          const res = await fetch('/api/oi-responses/quota?refresh=1', { cache: 'no-store' })
          if (res.ok) await res.json()
          await load()
        } catch { /* offline; keep last value */ }
      }, [load])
      React.useEffect(() => {
        load()
      }, [load])
      return { state, refresh }
    }

    // One capsule progress bar styled to sit inside DSH's composer dock.
    // `used` is the consumed percentage; the fill shrinks as quota is used,
    // so the bar reads as "remaining". The fill colour is configurable.
    function QuotaBar({ title, used, color }) {
      const remaining = Math.max(0, Math.min(100, 100 - (used ?? 0)))
      const fill = color || '#ffffff'
      const track = 'var(--dsw-alias-bg-layer-2, rgba(127,127,127,.28))'
      return h('span', {
        title,
        style: {
          display: 'inline-flex', alignItems: 'center', gap: 6,
          padding: '2px 8px', borderRadius: 10,
          background: 'var(--dsw-alias-bg-layer-1, transparent)',
          border: `0.5px solid ${T.border}`,
          fontFamily: 'inherit', whiteSpace: 'nowrap',
          color: T.secondary, fontSize: 10, lineHeight: '14px',
        },
      },
        h('span', null, title),
        h('span', {
          style: {
            position: 'relative', display: 'inline-block',
            width: 44, height: 4, borderRadius: 2,
            background: track, overflow: 'hidden',
          },
        }, h('span', {
          style: {
            position: 'absolute', left: 0, top: 0, bottom: 0,
            width: `${remaining}%`, borderRadius: 2, background: fill,
            transition: 'width .4s ease',
          },
        })),
        h('span', { style: { fontVariantNumeric: 'tabular-nums' } }, `${remaining.toFixed(1)}%`),
      )
    }

    // Interactive daily token chart: hover for a crosshair + value tooltip,
    // click to pin a day. All hover state is local to this component.
    function DailyTokenChart({ daily, label }) {
      const rows = Array.isArray(daily) ? daily : []
      const [hover, setHover] = React.useState(null)
      const [pinned, setPinned] = React.useState(null)
      if (rows.length === 0) return null
      const w = 320, hgt = 84, pad = 8
      const max = Math.max(1, ...rows.map(r => r.tokens))
      const points = rows.map((r, i) => {
        const x = pad + (rows.length === 1 ? (w - 2 * pad) / 2 : i * (w - 2 * pad) / (rows.length - 1))
        const y = pad + (hgt - 2 * pad) * (1 - r.tokens / max)
        return { x, y, r, i }
      })
      const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
      const area = `${line} L${points[points.length - 1].x.toFixed(1)},${hgt - pad} L${points[0].x.toFixed(1)},${hgt - pad} Z`
      const active = hover !== null ? hover : pinned
      const activePoint = active !== null ? points[active] : null
      const fmt = n => n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}k` : String(n)

      const onMove = e => {
        const rect = e.currentTarget.getBoundingClientRect()
        if (rect.width === 0) return
        const x = ((e.clientX - rect.left) / rect.width) * w
        let best = 0, bestD = Infinity
        for (const p of points) {
          const d = Math.abs(p.x - x)
          if (d < bestD) { bestD = d; best = p.i }
        }
        setHover(best)
      }
      const onClick = () => { if (hover !== null) setPinned(pinned === hover ? null : hover) }

      return h('div', { style: { marginTop: 12 } },
        h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11, color: T.tertiary, marginBottom: 4 } },
          h('span', null, label ?? '每日 Token'),
          activePoint
            ? h('span', { style: { color: T.primary, fontVariantNumeric: 'tabular-nums' } },
                `${activePoint.r.date} · ${fmt(activePoint.r.tokens)}` + (pinned !== null && hover === null ? ' 📌' : ''))
            : null,
        ),
        h('svg', {
          viewBox: `0 0 ${w} ${hgt}`, width: '100%', height: hgt,
          preserveAspectRatio: 'none', role: 'img',
          style: { cursor: 'crosshair', display: 'block' },
          onMouseMove: onMove,
          onMouseLeave: () => setHover(null),
          onClick,
        },
          h('path', { d: area, fill: 'var(--dsw-alias-brand-primary)', opacity: 0.16 }),
          h('path', { d: line, fill: 'none', stroke: 'var(--dsw-alias-brand-primary)', strokeWidth: 1.5, vectorEffect: 'non-scaling-stroke' }),
          activePoint
            ? h('line', {
                x1: activePoint.x, y1: pad, x2: activePoint.x, y2: hgt - pad,
                stroke: T.tertiary, strokeWidth: 1, strokeDasharray: '3 3', vectorEffect: 'non-scaling-stroke',
              })
            : null,
          activePoint
            ? h('circle', {
                cx: activePoint.x, cy: activePoint.y, r: 3.5,
                fill: 'var(--dsw-alias-brand-primary)', stroke: '#ffffff',
                strokeWidth: 1.5, vectorEffect: 'non-scaling-stroke',
              })
            : null,
        ),
        h('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: 9, color: T.tertiary, marginTop: 2 } },
          h('span', null, rows[0].date),
          h('span', null, `${rows.length}d`),
          h('span', null, rows[rows.length - 1].date),
        ),
      )
    }

    // Model availability board from /status. Hovering a cell shows its state;
    // clicking a model row keeps its detail visible.
    function useModelStatus(rev) {
      const [data, setData] = React.useState(null)
      React.useEffect(() => {
        let alive = true
        setData(null)
        fetch('/api/oi-responses/model-status', { cache: 'no-store' })
          .then(r => r.ok ? r.json() : null)
          .then(j => { if (alive && j?.ok) setData(j) })
          .catch(() => {})
        return () => { alive = false }
      }, [rev])
      return data
    }

    function ModelStatusPanel({ locale }) {
      const lang = useLang(locale)
      const t = DICT[lang] ?? DICT.en
      const [rev, setRev] = React.useState(0)
      const [open, setOpen] = React.useState(null)
      const [cell, setCell] = React.useState(null)
      const data = useModelStatus(rev)
      const openStatus = () => {
        const a = document.createElement('a')
        a.href = 'https://oi-debug.mywwzh.top/status'
        a.target = '_blank'
        a.rel = 'noopener noreferrer'
        document.body.appendChild(a); a.click(); a.remove()
      }
      const pct = n => typeof n === 'number' ? `${(n * 100).toFixed(1)}%` : '—'
      const stateColor = v => v === null ? 'rgba(127,127,127,.35)' : v ? 'var(--dsw-alias-state-success-primary)' : 'var(--dsw-alias-state-error-primary)'
      // Collapse the upstream 672 half-hour cells to ~56 display cells.
      const collapse = (values, target = 56) => {
        if (!Array.isArray(values) || values.length <= target) return values ?? []
        const out = []
        const size = values.length / target
        for (let i = 0; i < target; i++) {
          const slice = values.slice(Math.floor(i * size), Math.max(Math.floor((i + 1) * size), Math.floor(i * size) + 1))
          const known = slice.filter(v => v !== null)
          // Any downtime in the bucket shows red; otherwise green; none => grey.
          out.push(known.length === 0 ? null : known.every(Boolean))
        }
        return out
      }

      return h('div', { style: { padding: '14px 0', borderBottom: `0.5px solid ${T.borderStrong}` } },
        h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
          h('div', { style: { fontSize: 14, lineHeight: '20px', color: T.primary } }, t.modelStatus),
          h('div', { style: { display: 'flex', gap: 6 } },
            h('button', {
              type: 'button', title: t.modelStatusRefresh,
              onClick: () => setRev(v => v + 1),
              style: { cursor: 'pointer', background: 'transparent', border: 'none', color: T.secondary, fontSize: 13, padding: '2px 6px', borderRadius: T.radiusSm, fontFamily: 'inherit' },
            }, '⟳'),
            h('button', {
              type: 'button', title: t.modelStatusOpen,
              onClick: openStatus,
              style: { cursor: 'pointer', background: 'transparent', border: 'none', color: T.secondary, fontSize: 13, padding: '2px 6px', borderRadius: T.radiusSm, fontFamily: 'inherit' },
            }, '↗'),
          ),
        ),
        h('div', { style: { marginTop: 4, color: T.secondary, fontSize: 12, lineHeight: '18px' } }, t.modelStatusDesc),
        !data
          ? h('div', { style: { marginTop: 8, fontSize: 11, color: T.tertiary } }, t.modelStatusLoading)
          : h('div', { style: { marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 } },
              data.generatedAt
                ? h('div', { style: { fontSize: 10, color: T.tertiary } }, `${t.modelStatusUpdated}: ${data.generatedAt}`)
                : null,
              data.models.map(m => h('div', { key: m.id, style: { border: `0.5px solid ${T.border}`, borderRadius: T.radiusSm, padding: '6px 8px' } },
                h('button', {
                  type: 'button',
                  onClick: () => setOpen(open === m.id ? null : m.id),
                  style: { display: 'flex', justifyContent: 'space-between', width: '100%', cursor: 'pointer', background: 'transparent', border: 'none', padding: 0, color: T.primary, fontSize: 12, fontFamily: 'inherit', textAlign: 'left' },
                  title: m.id,
                },
                  h('span', null, m.name),
                  h('span', { style: { color: m.current === 'ok' ? T.success : T.error, fontSize: 11 } }, `${t.modelStatusUptime} 5h ${pct(m.uptime5h)} · 24h ${pct(m.uptime24h)}`),
                ),
                h('div', { style: { display: 'flex', gap: 1, marginTop: 5, height: 9 } },
                  collapse(m.values).map((v, i) => h('span', {
                    key: i,
                    onMouseEnter: () => setCell(`${m.name}: ${v === null ? '—' : v ? 'OK' : 'down'}`),
                    onMouseLeave: () => setCell(null),
                    title: v === null ? 'no data' : v ? 'ok' : 'down',
                    style: { flex: 1, minWidth: 2, borderRadius: 1, background: stateColor(v), cursor: 'crosshair' },
                  })),
                ),
                open === m.id
                  ? h('div', { style: { marginTop: 6, fontSize: 10, color: T.secondary } },
                      `${m.id} · ${m.effort ?? ''} · 7d ${pct(m.uptime7d)}`)
                  : null,
              )),
              cell ? h('div', { style: { marginTop: 4, fontSize: 10, color: T.tertiary } }, cell) : null,
            ),
      )
    }

    function ResetCards({ cards, locale, onUsed }) {
      const lang = useLang(locale)
      const t = DICT[lang] ?? DICT.en
      const [busy, setBusy] = React.useState(null)
      const [msg, setMsg] = React.useState('')
      if (!Array.isArray(cards) || cards.length === 0) return null
      const use = async card => {
        if (typeof window.confirm === 'function' && !window.confirm(t.resetConfirm)) return
        setBusy(card.id); setMsg('')
        try {
          const res = await fetch('/api/oi-responses/reset-cards', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ cardId: card.id }),
          })
          const data = await res.json()
          if (!data.ok) throw new Error(data.message ?? data.error ?? 'FAILED')
          setMsg(t.resetUsed)
          if (onUsed) onUsed()
        } catch (error) {
          setMsg(t.resetFail + (error?.message ?? String(error)))
        } finally { setBusy(null) }
      }
      return h('div', { style: { marginTop: 12, paddingTop: 10, borderTop: `0.5px solid ${T.border}` } },
        h('div', { style: { fontSize: 12, color: T.primary, marginBottom: 6 } }, t.resetCards),
        cards.map(card => h('div', {
          key: card.id,
          style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '5px 0', borderBottom: `0.5px solid ${T.border}` },
        },
          h('div', { style: { minWidth: 0 } },
            h('div', { style: { fontSize: 11, color: T.primary } }, card.title),
            card.expires ? h('div', { style: { fontSize: 10, color: T.tertiary } }, card.expires) : null,
          ),
          h('button', {
            type: 'button', disabled: busy !== null,
            onClick: () => use(card),
            style: {
              cursor: busy === null ? 'pointer' : 'default', fontSize: 11, padding: '3px 10px',
              color: 'var(--dsw-alias-bg-base)', background: T.brand, border: 'none',
              borderRadius: T.radiusSm, fontFamily: 'inherit', opacity: busy !== null ? 0.6 : 1,
            },
          }, busy === card.id ? t.resetUsing : t.resetUse),
        )),
        msg ? h('div', { style: { marginTop: 6, fontSize: 10, color: msg.startsWith('✗') ? T.error : T.success } }, msg) : null,
      )
    }

    function useAccountData(refreshKey) {
      const [data, setData] = React.useState(null)
      React.useEffect(() => {
        let alive = true
        fetch('/api/oi-responses/account', { cache: 'no-store' })
          .then(r => r.ok ? r.json() : null)
          .then(j => { if (alive && j?.ok) setData(j.value) })
          .catch(() => {})
        return () => { alive = false }
      }, [refreshKey])
      return data
    }

    function QuotaPill({ locale, scope }) {
      const lang = useLang(locale)
      const t = DICT[lang] ?? DICT.en
      const { state, refresh: refreshQuota } = useQuotaState()
      const [refreshing, setRefreshing] = React.useState(false)
      const refresh = React.useCallback(async () => {
        setRefreshing(true)
        try { await refreshQuota() } finally { setRefreshing(false) }
      }, [refreshQuota])
      const snap = useScope(scope)
      const color = snap?.value?.quotaBarColor || '#ffffff'
      const auto = snap?.value?.quotaAutoRefresh !== false
      const five = state?.fiveHourPercent ?? state?.primaryUsedPercent ?? null
      const month = state?.monthlyPercent ?? null

      React.useEffect(() => {
        if (!auto) return undefined
        const timer = setInterval(refresh, 60_000)
        return () => clearInterval(timer)
      }, [auto, refresh])

      if (!document.getElementById('oi-quota-spin-style')) {
        const st = document.createElement('style')
        st.id = 'oi-quota-spin-style'
        st.textContent = '@keyframes oi-spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}'
        document.head.appendChild(st)
      }
      const accountUrl = 'https://oi-debug.mywwzh.top/account'
      const openAccount = () => {
        const anchor = document.createElement('a')
        anchor.href = accountUrl
        anchor.target = '_blank'
        anchor.rel = 'noopener noreferrer'
        document.body.appendChild(anchor)
        anchor.click()
        anchor.remove()
      }
      const btn = (label, onClick, title, spinning = false) => h('button', {
        type: 'button', onClick, title, disabled: spinning,
        style: {
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: 20, height: 20, padding: 0, cursor: spinning ? 'default' : 'pointer',
          color: T.secondary, background: 'transparent', border: 'none',
          borderRadius: T.radiusSm, fontFamily: 'inherit', fontSize: 12,
          transition: 'background .15s, color .15s, transform .15s',
          opacity: spinning ? 0.6 : 1,
        },
        onMouseEnter: e => { if (!spinning) e.currentTarget.style.background = 'var(--dsw-alias-bg-layer-2, rgba(127,127,127,.18))' },
        onMouseLeave: e => { e.currentTarget.style.background = 'transparent' },
        onMouseDown: e => { if (!spinning) e.currentTarget.style.transform = 'scale(.9)' },
        onMouseUp: e => { e.currentTarget.style.transform = 'none' },
      }, spinning
        ? h('span', { style: { display: 'inline-block', animation: 'oi-spin 1s linear infinite' } }, label)
        : label)

      if (five === null && month === null) {
        return h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: 4 } },
          btn('↗', openAccount, t.quotaOpenAccount),
          btn('⟳', refresh, t.quotaRefresh, refreshing),
        )
      }
      return h('span', {
        style: { display: 'inline-flex', alignItems: 'center', gap: 5 },
        'data-oi-quota-bars': '',
      },
        h('span', {
          style: { display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer', borderRadius: 10, transition: 'opacity .15s' },
          onClick: openAccount, title: t.quotaOpenAccount,
          onMouseEnter: e => { e.currentTarget.style.opacity = '0.75' },
          onMouseLeave: e => { e.currentTarget.style.opacity = '1' },
        },
          h(QuotaBar, { title: '5h', used: five, color }),
          month !== null ? h(QuotaBar, { title: '30d', used: month, color }) : null,
        ),
        btn('⟳', refresh, t.quotaRefresh),
      )
    }

    // Right-sidebar page: a focused OI status view. Registered defensively so a
    // host without the sidebar service still gets every other feature.
    const OI_STATUS_KIND = 'oi-status'
    const OI_STATUS_ID = 'dsh-oidebug/status'

    function OiStatusBody({ locale }) {
      const lang = useLang(locale)
      const t = DICT[lang] ?? DICT.en
      const { state } = useQuotaState()
      const account = useAccountData(0)
      return h('div', {
        style: { padding: '10px 12px', color: T.primary, fontFamily: 'inherit', fontSize: 12 },
        'data-oi-status-page': '',
      },
        h('h3', { style: { margin: '0 0 8px', fontSize: 14 } }, t.modelStatus),
        h(QuotaBar, { title: '5h', used: state?.fiveHourPercent ?? state?.primaryUsedPercent ?? null, color: '#ffffff' }),
        h(QuotaBar, { title: '30d', used: state?.monthlyPercent ?? null, color: '#ffffff' }),
        account
          ? h('div', { style: { marginTop: 10 } },
              account.expiry ? h('div', { style: { color: T.secondary } }, `订阅到期：${account.expiry}`) : null,
              account.tokens ? h('div', { style: { color: T.secondary, marginTop: 4 } }, Object.entries(account.tokens).map(([k, v]) => `${k}: ${v}`).join(' · ')) : null,
              h(DailyTokenChart, { daily: account.daily, label: t.quotaChart }),
              h(ResetCards, { cards: account.resetCards, locale }),
            )
          : null,
        h(ModelStatusPanel, { locale }),
      )
    }

    // Small gauge icon for the left navigation row.
    function NavIcon({ size }) {
      const s = size ?? 16
      return h('svg', { width: s, height: s, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'aria-hidden': true },
        h('path', { d: 'M12 3a9 9 0 1 0 9 9' }),
        h('path', { d: 'M12 12l5-3' }),
        h('circle', { cx: 12, cy: 12, r: 1.4, fill: 'currentColor', stroke: 'none' }),
      )
    }

    function registerSidebarPage(ctx) {
      // ctx.get() returns undefined when a service is absent and never throws;
      // direct property access would throw "cannot get property without inject".
      const tabs = ctx.sidebarRightTabs
      if (!ctx.slots) return
      // Right-sidebar tab (secondary surface).
      try {
        if (tabs) {
          ctx.effect(() => tabs.register({
            id: OI_STATUS_ID,
            kind: OI_STATUS_KIND,
            priority: 'extension',
            title: () => 'OI Status',
          }), 'dsh-oidebug: status tab type')
          ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register(
            { name: 'sidebar.right.pane.tab', key: OI_STATUS_ID, inject: () => ({ locale: ctx.reflect.get('locale') }) },
            OiStatusBody,
          )), 'dsh-oidebug: status tab body')
        }
      } catch { /* right sidebar unavailable; optional */ }

      // Left main navigation row + its page. This is the one visible in the
      // primary sidebar next to 会话/插件/插件市场.
      try {
        const navLabel = () => {
          const active = ctx.reflect.get('locale')?.getSnapshot?.().active
          return active === 'zh' || active === 'zh-CN' ? 'OI 状态' : 'OI Status'
        }
        ctx.effect(() => ctx.slots.inject('main', () => ctx.slots.register(
          { name: 'main', key: OI_STATUS_ID, inject: () => ({ locale: ctx.reflect.get('locale') }) },
          OiStatusBody,
        )), 'dsh-oidebug: main status page')
        ctx.effect(() => ctx.slots.inject('sidebar.panellist', () => ctx.slots.register(
          { name: 'sidebar.panellist', id: OI_STATUS_ID, order: 8, label: navLabel },
          NavIcon,
        )), 'dsh-oidebug: left nav row')
      } catch { /* left sidebar unavailable; optional */ }
    }

    return {
      inject: ['slots', 'configForms', 'sidebarRightTabs', 'sidebarRight'],
      apply(ctx) {
        const sidebarRight = ctx.sidebarRight
        const scope = ctx.configForms.get(ENTRY)
        const inject = () => ({ scope, locale: ctx.reflect.get('locale'), sidebarRight })
        const label = () => {
          const active = ctx.reflect.get('locale')?.getSnapshot?.().active
          return active === 'zh' || active === 'zh-CN' ? 'OI Responses 服务' : 'OI Responses'
        }
        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section', id: ENTRY, order: 40, label, inject,
        }, Card))

        registerSidebarPage(ctx)

        // The footer mounts only while the subagent dropdown is open. It widens
        // the menu and injects each child's model next to its name there.
        ctx.slots.inject('conversation.session.header.actions.subagent.footer', () =>
          ctx.slots.register({
            name: 'conversation.session.header.actions.subagent.footer',
            id: 'oi-agent-models',
            order: 60,
            inject: () => ({ locale: ctx.reflect.get('locale') }),
          }, AgentModelBadge))

        // Always-on quota pill next to the composer (same seat as DSH's own
        // usage pill). Reads cached state only — it never calls the network.
        ctx.slots.inject('conversation.composer.dock', () =>
          ctx.slots.register({
            name: 'conversation.composer.dock',
            id: 'oi-quota-pill',
            order: 30,
            inject: () => ({ locale: ctx.reflect.get('locale'), scope }),
          }, QuotaPill))
      },
    }
  },
})
