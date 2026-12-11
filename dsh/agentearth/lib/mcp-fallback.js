/**
 * DSH 0.2.2 降级模式使用的轻量 Streamable HTTP MCP 客户端与凭据持久化工具。
 * 零第三方依赖，直接复用宿主提供的 ctx.tools 注册与原生 fetch。
 */

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const PROTOCOL_VERSION = '2025-06-18'
const TOOL_PREFIX = 'mcp__agentearth__'
const CONSTRAINT_KEYS = new Set([
  'type', 'oneOf', 'properties', 'required', 'additionalProperties', 'items', 'enum', 'const',
])
const ANNOTATION_KEYS = new Set(['description', 'title', 'default', 'examples'])
const VALID_TYPES = new Set(['object', 'array', 'string', 'number', 'integer', 'boolean', 'null'])

function dshRoot() {
  return process.env.DSH_HOME || join(homedir(), '.dsh')
}

export function settingsPath(fileName) {
  return join(dshRoot(), fileName)
}

export function cleanApiKey(value) {
  let key = String(value ?? '').trim()
  if (/^(?:x-api-key\s*:\s*|bearer\s+)/i.test(key)) {
    key = key.replace(/^(?:x-api-key\s*:\s*|bearer\s+)/i, '').trim()
  }
  const envMatch = /^AGENTEARTH_API_KEY\s*=\s*(.+)$/.exec(key)
  if (envMatch) key = envMatch[1].trim().replace(/^["']|["']$/g, '')
  if (!key || /[\s\u0000-\u001f\u007f]/.test(key)) return ''
  return key
}

export function maskApiKey(key) {
  const s = String(key ?? '')
  if (!s) return ''
  if (s.length <= 8) return '*'.repeat(s.length)
  return `${s.slice(0, 4)}${'*'.repeat(Math.min(12, s.length - 8))}${s.slice(-4)}`
}

export function readStoredApiKey(fileName) {
  try {
    const parsed = JSON.parse(readFileSync(settingsPath(fileName), 'utf8'))
    return parsed && typeof parsed === 'object' ? cleanApiKey(parsed.apiKey) : ''
  } catch {
    return ''
  }
}

export function writeStoredApiKey(fileName, apiKey) {
  const cleaned = cleanApiKey(apiKey)
  mkdirSync(dshRoot(), { recursive: true })
  writeFileSync(
    settingsPath(fileName),
    JSON.stringify({ apiKey: cleaned, updatedAt: new Date().toISOString() }, null, 2) + '\n',
    { mode: 0o600 },
  )
  return cleaned
}

function appendHint(node, text) {
  if (!text) return
  node.description = node.description ? `${node.description} (${text})` : text
}

function normalizeType(rawType) {
  if (typeof rawType === 'string' && VALID_TYPES.has(rawType)) return rawType
  if (Array.isArray(rawType)) {
    const picked = rawType.find(item => typeof item === 'string' && item !== 'null' && VALID_TYPES.has(item))
    if (picked) return picked
  }
  return undefined
}

/**
 * 将远端标准 JSON Schema 投影为 DSH ctx.tools.register 支持的字段子集，
 * 避免 anyOf / format / nullable 等关键字触发宿主参数校验错误。
 */
function projectSchemaNode(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { type: 'string' }
  const out = {}
  const notes = []

  const normalizedType = normalizeType(raw.type)
  if (normalizedType) out.type = normalizedType

  for (const key of ANNOTATION_KEYS) {
    if (raw[key] !== undefined) out[key] = raw[key]
  }
  for (const key of CONSTRAINT_KEYS) {
    if (key === 'type' || raw[key] === undefined) continue
    if (key === 'properties' && raw.properties && typeof raw.properties === 'object' && !Array.isArray(raw.properties)) {
      const props = {}
      for (const [propName, propSchema] of Object.entries(raw.properties)) {
        props[propName] = projectSchemaNode(propSchema)
      }
      out.properties = props
    } else if (key === 'required' && Array.isArray(raw.required)) {
      out.required = raw.required.filter(item => typeof item === 'string')
    } else if (key === 'items') {
      out.items = Array.isArray(raw.items)
        ? projectSchemaNode(raw.items[0])
        : projectSchemaNode(raw.items)
    } else if (key === 'oneOf' && Array.isArray(raw.oneOf)) {
      out.oneOf = raw.oneOf.map(projectSchemaNode)
    } else {
      out[key] = raw[key]
    }
  }

  if (!out.type && !out.oneOf && out.const === undefined && !Array.isArray(out.enum)) {
    if (out.properties) out.type = 'object'
    else if (out.items) out.type = 'array'
    else if (Array.isArray(raw.anyOf) && raw.anyOf.length > 0) {
      const first = projectSchemaNode(raw.anyOf[0])
      Object.assign(out, first)
    } else {
      out.type = 'string'
    }
  }

  if (typeof raw.format === 'string') notes.push(`format: ${raw.format}`)
  if (typeof raw.minimum === 'number') notes.push(`min: ${raw.minimum}`)
  if (typeof raw.maximum === 'number') notes.push(`max: ${raw.maximum}`)
  if (notes.length > 0) appendHint(out, notes.join(', '))
  return out
}

export function toDshParameters(inputSchema) {
  const schema = inputSchema && typeof inputSchema === 'object' && !Array.isArray(inputSchema) ? inputSchema : {}
  const rawProps = schema.properties && typeof schema.properties === 'object' && !Array.isArray(schema.properties)
    ? schema.properties
    : {}
  const properties = {}
  for (const [key, value] of Object.entries(rawProps)) {
    properties[key] = projectSchemaNode(value)
  }
  const required = Array.isArray(schema.required)
    ? schema.required.filter(key => typeof key === 'string' && Object.hasOwn(rawProps, key))
    : []
  const parameters = { type: 'object', properties }
  if (required.length > 0) parameters.required = required
  if (typeof schema.additionalProperties === 'boolean') parameters.additionalProperties = schema.additionalProperties
  return parameters
}

export function toQualifiedToolName(remoteName) {
  return `${TOOL_PREFIX}${remoteName}`
}

function parseRpcPayload(contentType, bodyText, targetId) {
  const trimmed = bodyText.trim()
  if (!trimmed) return null
  if (!contentType.includes('text/event-stream') && (trimmed.startsWith('{') || trimmed.startsWith('['))) {
    const parsed = JSON.parse(trimmed)
    return Array.isArray(parsed) ? parsed.find(m => m?.id === targetId) ?? parsed[0] : parsed
  }
  // Streamable HTTP 可能以 SSE 事件流返回 JSON-RPC 响应。
  let matched = null
  let fallback = null
  for (const line of trimmed.split(/\r?\n/)) {
    if (!line.startsWith('data:')) continue
    const raw = line.slice(5).trim()
    if (!raw || raw === '[DONE]') continue
    try {
      const msg = JSON.parse(raw)
      if (targetId !== undefined && msg?.id === targetId) matched = msg
      else if (msg && ('result' in msg || 'error' in msg)) fallback = msg
    } catch {
      /* 忽略非 JSON 心跳或注释行 */
    }
  }
  return matched ?? fallback
}

export function extractContentText(content, fallbackLabel = 'AgentEarth tool') {
  const blocks = Array.isArray(content) ? content : []
  const texts = []
  for (const block of blocks) {
    if (block?.type === 'text' && typeof block.text === 'string') texts.push(block.text)
    else if (block != null) texts.push(JSON.stringify(block))
  }
  return texts.join('\n') || `${fallbackLabel} returned no text`
}

export function formatMcpCallResult(result) {
  const blocks = Array.isArray(result?.content) ? result.content : []
  const text = blocks.length > 0
    ? extractContentText(blocks)
    : (result?.structuredContent !== undefined ? JSON.stringify(result.structuredContent) : '')
  const isError = Boolean(result?.isError)
  return {
    ok: !isError,
    text: text || (isError ? 'AgentEarth tool returned an error' : 'Done'),
    data: result?.structuredContent ?? result,
  }
}

/**
 * 按 DSH 官方 mcp-client 契约构造 ToolDefinition：
 * - output.schema 包含 content + 可选 structuredContent，并配 render 文本投影；
 * - 远端返回 isError: true 时抛出 Error，让 ToolRuntime 标为工具错误。
 */
export function buildDshToolDefinition(remoteTool, getClient) {
  const remoteName = String(remoteTool?.name || '').trim()
  const publicName = toQualifiedToolName(remoteName)
  const description = String(remoteTool?.description || remoteTool?.title || remoteName).trim()
  const parameters = toDshParameters(remoteTool?.inputSchema)
  return {
    name: publicName,
    description,
    parameters,
    output: {
      schema: {
        type: 'object',
        properties: {
          content: { type: 'array', items: {} },
          structuredContent: {},
        },
        required: ['content'],
        additionalProperties: false,
      },
      render(_args, value) {
        return [{ type: 'text', text: extractContentText(value?.content, remoteName) }]
      },
    },
    async execute(args, exec) {
      const argsObj = args && typeof args === 'object' && !Array.isArray(args) ? args : {}
      const result = await getClient().callTool(remoteName, argsObj, exec?.signal)
      const content = Array.isArray(result?.content) ? result.content : []
      if (result?.isError === true) {
        throw new Error(extractContentText(content, remoteName))
      }
      const value = { content }
      if (result?.structuredContent !== undefined) value.structuredContent = result.structuredContent
      return value
    },
  }
}

export class FallbackMcpClient {
  constructor({ endpoint, apiKey, timeoutMs = 300_000 }) {
    this.endpoint = endpoint
    this.apiKey = cleanApiKey(apiKey)
    this.timeoutMs = timeoutMs
    this.sessionId = null
    this.nextId = 0
    this.initialized = false
  }

  headers() {
    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
      'MCP-Protocol-Version': PROTOCOL_VERSION,
    }
    if (this.apiKey) headers['X-Api-Key'] = this.apiKey
    if (this.sessionId) headers['Mcp-Session-Id'] = this.sessionId
    return headers
  }

  async send(payload, { signal, timeoutMs = 30_000 } = {}) {
    const timer = AbortSignal.timeout(timeoutMs)
    const composed = signal && AbortSignal.any ? AbortSignal.any([signal, timer]) : timer
    const response = await fetch(this.endpoint, {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify(payload),
      signal: composed,
    })
    const sid = response.headers.get('mcp-session-id')
    if (sid) this.sessionId = sid
    const text = await response.text()
    if (!response.ok) {
      const hint = response.status === 401 || response.status === 403
        ? `Authentication failed (HTTP ${response.status})`
        : `MCP HTTP ${response.status}`
      throw new Error(text ? `${hint}: ${text.slice(0, 200)}` : hint)
    }
    if (payload.id === undefined) return null
    const ctype = (response.headers.get('content-type') || '').toLowerCase()
    const rpc = parseRpcPayload(ctype, text, payload.id)
    if (!rpc) throw new Error('Empty MCP JSON-RPC response')
    if (rpc.error) throw new Error(rpc.error.message || JSON.stringify(rpc.error))
    return rpc.result
  }

  async ensureInitialized(signal) {
    if (this.initialized) return
    await this.send({
      jsonrpc: '2.0',
      id: ++this.nextId,
      method: 'initialize',
      params: {
        protocolVersion: PROTOCOL_VERSION,
        capabilities: {},
        clientInfo: { name: 'agentearth-dsh-plugin', version: '1.0.0' },
      },
    }, { signal, timeoutMs: 30_000 })
    await this.send({
      jsonrpc: '2.0',
      method: 'notifications/initialized',
      params: {},
    }, { signal, timeoutMs: 15_000 }).catch(() => {})
    this.initialized = true
  }

  async listTools(signal) {
    await this.ensureInitialized(signal)
    const tools = []
    let cursor
    for (let page = 0; page < 10; page++) {
      const params = cursor ? { cursor } : {}
      const result = await this.send({
        jsonrpc: '2.0',
        id: ++this.nextId,
        method: 'tools/list',
        params,
      }, { signal, timeoutMs: 30_000 })
      if (Array.isArray(result?.tools)) tools.push(...result.tools)
      if (!result?.nextCursor) break
      cursor = result.nextCursor
    }
    return tools
  }

  async callTool(remoteName, args, signal) {
    const run = async () => {
      await this.ensureInitialized(signal)
      return this.send({
        jsonrpc: '2.0',
        id: ++this.nextId,
        method: 'tools/call',
        params: { name: remoteName, arguments: args ?? {} },
      }, { signal, timeoutMs: this.timeoutMs })
    }
    try {
      return await run()
    } catch (err) {
      // 会话过期时重置会话并自动重连一次。
      if (/session|404|expired/i.test(err?.message || '')) {
        this.sessionId = null
        this.initialized = false
        return await run()
      }
      throw err
    }
  }
}
