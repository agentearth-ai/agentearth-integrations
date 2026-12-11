import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const directory = fileURLToPath(new URL('../skills/', import.meta.url))
// 与 DSH 的内置技能优先级一致，避免引入宿主包的第二份实例。
const BUNDLED_SKILL_RANK = 600

export class AgentEarthSkillProvider {
  name = 'agentearth'
  #definitions = new Map()

  constructor() {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue
      const file = join(directory, entry.name, 'SKILL.md')
      const raw = readFileSync(file, 'utf8').replaceAll('\r\n', '\n')
      // 共用生成器固定输出两行 JSON 字符串，可直接解析并保留引号、换行等转义。
      const header = /^---\nname: (.+)\ndescription: (.+)\n(?:[^\n]*\n)*?---\n/.exec(raw)
      if (!header) throw new Error(`Invalid skill header: ${file}`)
      const name = JSON.parse(header[1])
      const description = JSON.parse(header[2])
      if (name !== entry.name || typeof description !== 'string' || !description.trim()) {
        throw new Error(`Invalid skill metadata: ${file}`)
      }
      this.#definitions.set(name, {
        name, description, provider: this.name, source: 'bundled',
        invocation: { modelInvocable: true, userInvocable: true },
        content: raw.slice(header[0].length).trim(),
      })
    }
  }

  async list() {
    return Array.from(this.#definitions.values(), ({ content, ...summary }) => ({
      ...summary, rank: BUNDLED_SKILL_RANK, locator: summary.name,
    }))
  }

  async get(candidate) {
    return this.#definitions.get(candidate.locator)
  }
}
