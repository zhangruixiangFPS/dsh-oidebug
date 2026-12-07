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

    // --- Subagent model badge -------------------------------------------------
    // Shown in the subagent catalog footer of the conversation header. It reads
    // the model-selection projection of the current session and every direct
    // child, so you can see which provider/model each agent is actually using.
    const MODEL_LABEL = {
      zh: { title: 'Agent 模型', none: '未记录', child: '子代理' },
      en: { title: 'Agent models', none: 'none', child: 'subagent' },
    }

    function modelText(sel, t) {
      if (!sel || !sel.provider || !sel.model) return t.none
      const effort = sel.reasoningEffort ? ` · ${sel.reasoningEffort}` : ''
      return `${sel.provider}/${sel.model}${effort}`
    }

    function AgentModelBadge({ sessionId, useProjection, useSessions, locale }) {
      const lang = useLang(locale)
      const t = MODEL_LABEL[lang] ?? MODEL_LABEL.en
      const own = useProjection('modelSelection')
      // Direct children from the parent session's subagent catalog projection.
      const children = useSessions(state => {
        const values = state.projectionsBySession?.[sessionId]?.values
        return values?.subagentCatalog ?? EMPTY_CATALOG
      })
      const childIds = (children || []).filter(e => e && e.id).map(e => e.id)
      return h('div', {
        style: {
          display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px 10px',
          fontSize: 11, lineHeight: '16px', color: T.secondary,
        },
        'data-oi-model-badge': '',
      },
        h('span', { style: { color: T.tertiary } }, `${t.title}:`),
        h('span', {
          style: {
            padding: '1px 7px', borderRadius: T.radiusSm,
            border: `0.5px solid ${T.border}`, background: T.layer1,
            color: T.primary, fontFamily: 'inherit',
          },
          title: `${t.title}: ${modelText(own?.lastUsed, t)}`,
        }, modelText(own?.lastUsed, t)),
        childIds.map(id => h(ChildModel, {
          key: id, id, useSessions, t,
        })),
      )
    }

    const EMPTY_CATALOG = []

    function ChildModel({ id, useSessions, t }) {
      const sel = useSessions(state => state.projectionsBySession?.[id]?.values?.modelSelection?.lastUsed)
      const label = useSessions(state => {
        const cat = state.projectionsBySession?.[id]?.values?.subagent
        return cat?.label ?? id.slice(0, 8)
      })
      return h('span', {
        style: {
          padding: '1px 7px', borderRadius: T.radiusSm,
          border: `0.5px solid ${T.border}`, background: 'transparent',
          fontFamily: 'inherit',
        },
        title: `${t.child} ${label}`,
      }, `${label}: ${modelText(sel, t)}`)
    }

    function Card({ scope, locale }) {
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

      React.useEffect(() => {
        setBaseURL(value.baseURL ?? 'https://oi-debug.mywwzh.top/v1')
        setTimeoutMs(String(value.timeoutMs ?? 180000))
      }, [value.baseURL, value.timeoutMs])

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

        h('div', {
          style: {
            marginTop: 16, padding: '10px 12px', borderRadius: T.radiusSm,
            background: T.layer1, border: `0.5px solid ${T.border}`,
            color: T.tertiary, fontSize: 11, lineHeight: '17px',
          },
        }, t.priority),
      )
    }

    return {
      inject: ['slots', 'configForms'],
      apply(ctx) {
        const scope = ctx.configForms.get(ENTRY)
        const inject = () => ({ scope, locale: ctx.reflect.get('locale') })
        const label = () => {
          const active = ctx.reflect.get('locale')?.getSnapshot?.().active
          return active === 'zh' || active === 'zh-CN' ? 'OI Responses 服务' : 'OI Responses'
        }
        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section', id: ENTRY, order: 40, label, inject,
        }, Card))

        // Show which model each agent is using, in the subagent catalog footer.
        // Only appears where the host declares the footer slot (root sessions).
        ctx.slots.inject('conversation.session.header.actions.subagent.footer', () =>
          ctx.slots.register({
            name: 'conversation.session.header.actions.subagent.footer',
            id: 'oi-agent-models',
            order: 60,
            inject: () => ({ locale: ctx.reflect.get('locale') }),
          }, AgentModelBadge))
      },
    }
  },
})
