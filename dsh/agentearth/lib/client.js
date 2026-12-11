/* global window, document, navigator, fetch */
window.__ModuleLoader__.load({
  id: '@agentearth.ai/dsh-plugin',
  factory: (require) => {
    const module = { exports: {} }
    const exports = module.exports
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' })

    const React = require('react')
    const { useCallback, useEffect, useState } = React

    const PACKAGE_NAME = '@agentearth.ai/dsh-plugin'
    const API = '/agentearth-dsh-api'
    const STYLE_OWNER_ID = '@agentearth.ai/dsh-plugin'
    const API_KEY_SIGNUP_URL = 'https://agentearth.ai/r/mIzbuXDk'

    const CSS = [
      '.ae-dsh-card{display:flex;flex-direction:column;gap:12px;padding:16px;margin-top:16px;border:1px solid var(--dsw-alias-border-l1,rgba(128,128,128,.22));border-radius:12px;background:var(--dsw-alias-bg-layer-1,transparent);color:var(--dsw-alias-label-primary,inherit);font-size:13px}',
      '.ae-dsh-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}',
      '.ae-dsh-title{font-size:14px;font-weight:600}',
      '.ae-dsh-badge{display:inline-flex;align-items:center;gap:6px;padding:2px 9px;border-radius:999px;font-size:12px;font-weight:500}',
      '.ae-dsh-badge.on{color:#1a7f37;background:rgba(26,127,55,.12)}',
      '.ae-dsh-badge.off{color:var(--dsw-alias-label-secondary,#666);background:var(--dsw-alias-bg-layer-2,rgba(128,128,128,.12))}',
      '.ae-dsh-hint{font-size:12px;line-height:1.6;color:var(--dsw-alias-label-secondary,#666);margin:0}',
      '.ae-dsh-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}',
      '.ae-dsh-input{flex:1;min-width:220px;padding:7px 11px;border-radius:8px;border:1px solid var(--dsw-alias-border-l1,rgba(128,128,128,.28));background:var(--dsw-alias-bg-layer-2,transparent);color:var(--dsw-alias-label-primary,inherit);font-size:13px;outline:none}',
      '.ae-dsh-input:focus{border-color:var(--dsw-alias-brand-primary,#4d6bfe)}',
      '.ae-dsh-btn{padding:6px 13px;border-radius:8px;border:1px solid var(--dsw-alias-border-l1,rgba(128,128,128,.28));background:var(--dsw-alias-bg-layer-2,transparent);color:var(--dsw-alias-label-primary,inherit);font-size:13px;cursor:pointer;white-space:nowrap}',
      '.ae-dsh-btn:disabled{opacity:.5;cursor:default}',
      '.ae-dsh-btn.primary{background:var(--dsw-alias-brand-primary,#1f2329);border-color:var(--dsw-alias-brand-primary,#1f2329);color:#fff}',
      '.ae-dsh-btn.danger{color:#c4291f}',
      '.ae-dsh-msg{padding:8px 10px;border-radius:8px;font-size:12px;line-height:1.5;word-break:break-word}',
      '.ae-dsh-msg.ok{color:#1a7f37;background:rgba(26,127,55,.1)}',
      '.ae-dsh-msg.bad{color:#c4291f;background:rgba(196,41,31,.1)}',
      '.ae-dsh-link{color:var(--dsw-alias-brand-primary,#4d6bfe);text-decoration:underline}',
    ].join('\n')

    function isZhLocale() {
      const lang = (typeof document !== 'undefined' && document.documentElement?.lang)
        || (typeof navigator !== 'undefined' && navigator.language)
        || 'zh'
      return /^zh/i.test(lang)
    }

    const TEXT = {
      zh: {
        title: 'AgentEarth 连接设置',
        connected: (n) => `已连接 · ${n} 个工具`,
        disconnected: '未配置 API Key',
        descBefore: '前往 ',
        descAfter: ' 注册并登录，点击右上角头像菜单中的「API Keys」创建密钥，粘贴到下方保存即可连接。',
        savedMask: (mask) => `当前已保存凭据：${mask}`,
        placeholder: '粘贴你的 AgentEarth API Key',
        save: '保存并连接',
        test: '测试连接',
        clear: '清除',
        saving: '连接中…',
        testing: '测试中…',
        savedOk: (n) => `保存成功，已同步 ${n} 个 MCP 工具。`,
        testOk: (ms, n) => `连接正常（${ms} ms），检测到 ${n} 个可用工具。`,
        cleared: '已清除保存的 API Key。',
      },
      en: {
        title: 'AgentEarth Connection',
        connected: (n) => `Connected · ${n} tools`,
        disconnected: 'API key not set',
        descBefore: 'Sign up or sign in at ',
        descAfter: ', open "API Keys" from the top-right avatar menu to create a key, then paste and save it below.',
        savedMask: (mask) => `Saved credential: ${mask}`,
        placeholder: 'Paste your AgentEarth API key',
        save: 'Save & Connect',
        test: 'Test',
        clear: 'Clear',
        saving: 'Connecting…',
        testing: 'Testing…',
        savedOk: (n) => `Saved. Synced ${n} MCP tools.`,
        testOk: (ms, n) => `Connected (${ms} ms), detected ${n} tools.`,
        cleared: 'Saved API key cleared.',
      },
    }

    async function readJson(res) {
      const raw = await res.text()
      if (!raw.trim()) throw new Error(`HTTP ${res.status}`)
      const data = JSON.parse(raw)
      if (!res.ok && data?.error) throw new Error(data.error)
      return data
    }

    function AgentEarthConfigSection(props) {
      const subject = props && props.subject
      const isSelf = subject && subject.kind === 'bundle' && subject.pkg && subject.pkg.name === PACKAGE_NAME
      const [status, setStatus] = useState(null)
      const [inputKey, setInputKey] = useState('')
      const [busy, setBusy] = useState('')
      const [notice, setNotice] = useState(null)

      const t = isZhLocale() ? TEXT.zh : TEXT.en

      const refresh = useCallback(async () => {
        try {
          const data = await readJson(await fetch(API, { cache: 'no-store' }))
          setStatus(data)
        } catch (err) {
          setNotice({ ok: false, text: err?.message || String(err) })
        }
      }, [])

      useEffect(() => {
        if (!isSelf) return
        void refresh()
      }, [isSelf, refresh])

      if (!isSelf) return null
      if (!status || status.mode === 'oauth') return null

      const post = async (payload, kind) => {
        setBusy(kind)
        setNotice(null)
        try {
          const data = await readJson(await fetch(API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          }))
          if (kind !== 'test') setStatus(data)
          if (kind === 'save') {
            setInputKey('')
            setNotice(data.ok ? { ok: true, text: t.savedOk(data.toolCount || 0) } : { ok: false, text: data.lastError || 'Failed' })
          } else if (kind === 'test') {
            setNotice(data.ok ? { ok: true, text: t.testOk(data.ms || 0, data.toolCount || 0) } : { ok: false, text: data.error || 'Failed' })
          } else if (kind === 'clear') {
            setInputKey('')
            setNotice({ ok: true, text: t.cleared })
          }
        } catch (err) {
          setNotice({ ok: false, text: err?.message || String(err) })
        } finally {
          setBusy('')
        }
      }

      const configured = Boolean(status.configured)
      const badgeText = configured ? t.connected(status.toolCount || 0) : t.disconnected
      const errText = status.lastError && (!notice || notice.ok) ? status.lastError : null

      return React.createElement(
        'section',
        { className: 'ae-dsh-card', 'data-agentearth-config': 'api-key' },
        React.createElement(
          'div',
          { className: 'ae-dsh-head' },
          React.createElement('div', { className: 'ae-dsh-title' }, t.title),
          React.createElement('span', { className: `ae-dsh-badge ${configured ? 'on' : 'off'}` }, badgeText),
        ),
        React.createElement(
          'p',
          { className: 'ae-dsh-hint' },
          t.descBefore,
          React.createElement('a', {
            className: 'ae-dsh-link',
            href: API_KEY_SIGNUP_URL,
            target: '_blank',
            rel: 'noopener noreferrer',
          }, API_KEY_SIGNUP_URL),
          t.descAfter,
        ),
        configured && status.keyMask
          ? React.createElement('p', { className: 'ae-dsh-hint' }, t.savedMask(status.keyMask))
          : null,
        React.createElement(
          'div',
          { className: 'ae-dsh-row' },
          React.createElement('input', {
            type: 'password',
            className: 'ae-dsh-input',
            value: inputKey,
            placeholder: t.placeholder,
            disabled: Boolean(busy),
            onChange: (e) => setInputKey(e.target.value),
          }),
          React.createElement(
            'button',
            {
              type: 'button',
              className: 'ae-dsh-btn primary',
              disabled: Boolean(busy) || !inputKey.trim(),
              onClick: () => void post({ action: 'save', apiKey: inputKey }, 'save'),
            },
            busy === 'save' ? t.saving : t.save,
          ),
          React.createElement(
            'button',
            {
              type: 'button',
              className: 'ae-dsh-btn',
              disabled: Boolean(busy) || (!configured && !inputKey.trim()),
              onClick: () => void post({ action: 'test', ...(inputKey.trim() ? { apiKey: inputKey } : {}) }, 'test'),
            },
            busy === 'test' ? t.testing : t.test,
          ),
          configured
            ? React.createElement(
                'button',
                {
                  type: 'button',
                  className: 'ae-dsh-btn danger',
                  disabled: Boolean(busy),
                  onClick: () => void post({ action: 'clear' }, 'clear'),
                },
                t.clear,
              )
            : null,
        ),
        notice
          ? React.createElement('div', { className: `ae-dsh-msg ${notice.ok ? 'ok' : 'bad'}` }, notice.text)
          : null,
        errText
          ? React.createElement('div', { className: 'ae-dsh-msg bad' }, errText)
          : null,
      )
    }

    function apply(ctx) {
      if (typeof document !== 'undefined') {
        const styleEl = document.createElement('style')
        styleEl.setAttribute('data-plugin', STYLE_OWNER_ID)
        styleEl.textContent = CSS
        document.head.appendChild(styleEl)
        ctx.effect(() => () => styleEl.remove(), 'agentearth: client styles')
      }
      const slots = ctx.get('slots')
      if (!slots || typeof slots.inject !== 'function' || typeof slots.register !== 'function') return
      ctx.effect(() => slots.inject('plugins.detail.section', () => slots.register(
        { name: 'plugins.detail.section', id: 'agentearth-api-key' },
        (props) => React.createElement(AgentEarthConfigSection, props),
      )), 'agentearth: detail config section')
    }

    exports.apply = apply
    exports.inject = ['slots']
    exports.__test = { AgentEarthConfigSection, PACKAGE_NAME }
    return module.exports
  },
})
