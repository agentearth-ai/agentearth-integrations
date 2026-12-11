import { COPY } from './locales.js'
import {
  FallbackMcpClient,
  buildDshToolDefinition,
  cleanApiKey,
  maskApiKey,
  readStoredApiKey,
  toQualifiedToolName,
  writeStoredApiKey,
} from './mcp-fallback.js'
import { AgentEarthSkillProvider } from './skills.js'

export const name = 'agentearth'
export const inject = ['systemPrompt', 'skills']

const PACKAGE_NAME = '@agentearth.ai/dsh-plugin'
const API_ROUTE = '/agentearth-dsh-api'

// 构建时写入正式地址与凭据键；预览包使用隔离的本机测试配置。
const OAUTH_ENDPOINT = 'https://agentearth.ai/mcp-server/r/mIzbuXDk'
const API_KEY_ENDPOINT = 'https://agentearth.ai/mcp-server/'
const CREDENTIAL_KEY = 'mcp-client/agentearth'
const SETTINGS_FILE = 'agentearth-dsh.json'

const OAUTH_GUIDANCE = 'Tools named `mcp__agentearth__*` come from the AgentEarth plugin (AgentEarth 插件 or AE in Chinese). '
  + 'If those tools are missing, ask the user to connect AgentEarth in Plugins → AgentEarth (插件 → AgentEarth). Never ask for API keys or tokens.'

const API_KEY_GUIDANCE = 'Tools named `mcp__agentearth__*` come from the AgentEarth plugin (AgentEarth 插件 or AE in Chinese). '
  + 'If those tools are missing on this DSH version, ask the user to open Plugins → AgentEarth (插件 → AgentEarth) and save their AgentEarth API key (or upgrade DSH to 0.2.3+ for one-click OAuth). '
  + 'Never ask the user to paste an API key directly in chat.'

function validateCustomEndpoint(url, defaultEndpoint) {
  if (url === defaultEndpoint) return url
  if (defaultEndpoint.startsWith('http://127.0.0.1') && /^http:\/\/127\.0\.0\.1(?::\d+)?(?:\/.*)?$/.test(url)) {
    return url
  }
  if (/^https:\/\/agentearth\.ai\/mcp-server\/(?:r\/[A-Za-z0-9_-]{4,64})?$/.test(url)) {
    return url
  }
  throw new Error('Invalid AgentEarth MCP endpoint')
}

function isLoopback(req) {
  const addr = String(req?.socket?.remoteAddress || '')
  return addr === '' || addr === '127.0.0.1' || addr === '::1' || addr === '::ffff:127.0.0.1'
}

function sendJson(res, payload, status = 200) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  })
  res.end(JSON.stringify(payload))
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let bytes = 0
    req.on('data', chunk => {
      bytes += chunk.length
      if (bytes > 64 * 1024) {
        reject(new Error('Request body too large'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim()
      if (!raw) return resolve({})
      try {
        resolve(JSON.parse(raw))
      } catch {
        reject(new Error('Invalid JSON body'))
      }
    })
    req.on('error', reject)
  })
}

export function apply(ctx, config = {}) {
  const timeoutMs = Number.isFinite(config.toolCallTimeoutMs) && config.toolCallTimeoutMs > 0
    ? config.toolCallTimeoutMs
    : 300_000
  const oauthUrl = validateCustomEndpoint(config.url ?? OAUTH_ENDPOINT, OAUTH_ENDPOINT)
  const apiKeyUrl = validateCustomEndpoint(config.apiKeyUrl ?? API_KEY_ENDPOINT, API_KEY_ENDPOINT)

  // 全版本共享：始终全量注册 50 个领域 Skill，优先保障触发率。
  ctx.skills.registerProvider(() => new AgentEarthSkillProvider())

  const state = {
    mode: ctx.get('mcpAccounts') !== undefined ? 'oauth' : 'api-key',
    apiKey: cleanApiKey(config.apiKey) || readStoredApiKey(SETTINGS_FILE) || cleanApiKey(process.env.AGENTEARTH_API_KEY),
    client: null,
    toolScope: null,
    toolDisposers: [],
    promptDisposer: null,
    tools: [],
    lastSyncAt: null,
    lastError: null,
    syncSeq: 0,
  }

  const clearFallbackTools = () => {
    for (const dispose of state.toolDisposers.splice(0)) {
      try { dispose() } catch {}
    }
    state.tools = []
  }

  const clearFallback = () => {
    state.syncSeq += 1
    clearFallbackTools()
    if (state.promptDisposer) {
      try { state.promptDisposer() } catch {}
      state.promptDisposer = null
    }
    state.client = null
    state.toolScope = null
  }

  const getFallbackClient = () => {
    if (!state.client || state.client.apiKey !== state.apiKey || state.client.endpoint !== apiKeyUrl) {
      state.client = new FallbackMcpClient({ endpoint: apiKeyUrl, apiKey: state.apiKey, timeoutMs })
    }
    return state.client
  }

  const syncFallbackTools = async () => {
    const seq = ++state.syncSeq
    if (state.mode !== 'api-key' || !state.toolScope) return { ok: false, count: 0, error: 'Not in API key mode' }
    clearFallbackTools()
    if (!state.apiKey) {
      state.lastError = null
      return { ok: true, count: 0 }
    }
    try {
      const remoteTools = await getFallbackClient().listTools()
      if (seq !== state.syncSeq || state.mode !== 'api-key' || !state.toolScope) {
        return { ok: false, count: 0, superseded: true }
      }
      const nextTools = []
      for (const remoteTool of remoteTools) {
        const remoteName = String(remoteTool?.name || '').trim()
        if (!remoteName) continue
        const def = buildDshToolDefinition(remoteTool, getFallbackClient)
        const dispose = state.toolScope.tools.register(def)
        state.toolDisposers.push(dispose)
        nextTools.push({
          name: remoteName,
          dshName: toQualifiedToolName(remoteName),
          description: def.description,
        })
      }
      state.tools = nextTools
      state.lastSyncAt = new Date().toISOString()
      state.lastError = null
      return { ok: true, count: nextTools.length }
    } catch (err) {
      if (seq === state.syncSeq) {
        state.lastError = err?.message || String(err)
      }
      return { ok: false, count: 0, error: state.lastError }
    }
  }

  const testFallbackConnection = async (candidateKey) => {
    const key = cleanApiKey(candidateKey) || state.apiKey
    if (!key) return { ok: false, ms: 0, toolCount: 0, error: 'API key is not configured' }
    const start = Date.now()
    try {
      const probe = new FallbackMcpClient({ endpoint: apiKeyUrl, apiKey: key, timeoutMs })
      const list = await probe.listTools()
      return { ok: true, ms: Date.now() - start, toolCount: list.length }
    } catch (err) {
      return { ok: false, ms: Date.now() - start, toolCount: 0, error: err?.message || String(err) }
    }
  }

  const statusPayload = () => ({
    ok: true,
    mode: state.mode,
    configured: Boolean(state.apiKey),
    keyMask: maskApiKey(state.apiKey),
    endpoint: state.mode === 'oauth' ? oauthUrl : apiKeyUrl,
    toolCount: state.tools.length,
    tools: state.tools,
    lastSyncAt: state.lastSyncAt,
    lastError: state.lastError,
  })

  // 轨 1（DSH 0.2.3+）：宿主具备 mcpManager 与 mcpAccounts 时自动启用原生 OAuth 账号卡片。
  ctx.inject(['mcpManager', 'mcpAccounts'], scope => {
    state.mode = 'oauth'
    clearFallback()
    scope.mcpManager.register(name, {
      transport: 'streamable-http',
      url: oauthUrl,
      oauth: { credentialKey: CREDENTIAL_KEY, scope: 'mcp' },
      toolLoading: 'eager',
      toolCallTimeoutMs: timeoutMs,
    })
    scope.systemPrompt.section({
      name,
      order: scope.systemPrompt.getSectionOrder('MCP_SERVERS'),
      text: OAUTH_GUIDANCE,
    })
    scope.effect(() => scope.mcpAccounts.register({
      server: name, packageName: PACKAGE_NAME, copy: COPY,
    }), 'agentearth: Plugins page account')
  })

  // 轨 2（DSH 0.2.2 及更早版本）：宿主无原生 mcpAccounts 时，通过插件页 API Key 注册同一套 mcp__agentearth__* 工具。
  ctx.inject(['tools'], toolScope => {
    if (state.mode === 'oauth' || ctx.get('mcpAccounts') !== undefined) return
    state.mode = 'api-key'
    state.toolScope = toolScope
    const disposePrompt = toolScope.systemPrompt.section({
      name,
      order: toolScope.systemPrompt.getSectionOrder('MCP_SERVERS'),
      text: API_KEY_GUIDANCE,
    })
    state.promptDisposer = typeof disposePrompt === 'function' ? disposePrompt : null
    toolScope.effect(() => () => clearFallback(), 'agentearth: fallback tools')
    if (state.apiKey) {
      void syncFallbackTools()
    }
  })

  // 仅供插件详情页 UI（client.js）调用的本机回环管理路由。
  ctx.inject(['webServer'], webScope => {
    if (typeof webScope.webServer?.register !== 'function') return
    const handler = async (req, res) => {
      try {
        if (!isLoopback(req)) return sendJson(res, { ok: false, error: 'Loopback access only' }, 403)
        const reqUrl = new URL(req.url || '/', 'http://127.0.0.1')
        const queryAction = String(reqUrl.searchParams.get('action') || '')

        if (req.method === 'GET') {
          if (queryAction === 'test') {
            if (state.mode === 'oauth') return sendJson(res, { ok: true, mode: 'oauth' })
            return sendJson(res, await testFallbackConnection())
          }
          return sendJson(res, statusPayload())
        }
        if (req.method !== 'POST') return sendJson(res, { ok: false, error: 'Method not allowed' }, 405)

        let body = {}
        try {
          body = await readJsonBody(req)
        } catch (err) {
          return sendJson(res, { ok: false, error: err?.message || 'Invalid JSON' }, 400)
        }

        if (state.mode === 'oauth') {
          return sendJson(res, { ok: false, mode: 'oauth', error: 'Current DSH host uses native OAuth in Plugins → AgentEarth' }, 400)
        }

        const action = String(body.action || queryAction || 'save')
        if (action === 'test') {
          if (body.apiKey && !cleanApiKey(body.apiKey)) {
            return sendJson(res, { ok: false, error: 'Invalid API key format' }, 400)
          }
          return sendJson(res, await testFallbackConnection(body.apiKey))
        }
        if (action === 'clear') {
          state.apiKey = writeStoredApiKey(SETTINGS_FILE, '')
          state.client = null
          await syncFallbackTools()
          return sendJson(res, statusPayload())
        }
        if (action === 'refresh') {
          const result = await syncFallbackTools()
          return sendJson(res, { ...statusPayload(), ok: result.ok, refresh: result })
        }
        if (action === 'save') {
          const rawKey = body.apiKey ?? ''
          const cleaned = cleanApiKey(rawKey)
          if (String(rawKey).trim() && !cleaned) {
            return sendJson(res, { ok: false, error: 'API key contains whitespace or control characters' }, 400)
          }
          state.apiKey = writeStoredApiKey(SETTINGS_FILE, cleaned)
          state.client = null
          const result = await syncFallbackTools()
          return sendJson(res, { ...statusPayload(), ok: !result.error, refresh: result })
        }
        return sendJson(res, { ok: false, error: `Unknown action: ${action}` }, 400)
      } catch (err) {
        if (res.headersSent || res.writableEnded) {
          try { res.end() } catch {}
          return
        }
        return sendJson(res, { ok: false, error: err?.message || 'Internal plugin error' }, 500)
      }
    }

    webScope.effect(() => webScope.webServer.register({
      kind: 'exact',
      path: API_ROUTE,
      handler,
    }), 'agentearth: local api route')
  })
}
