# AgentEarth

Use Grok Build Agent to research public GitHub issues, releases, and library APIs,
find and cite current web sources, run Lighthouse audits, and generate images
for a project. The plugin bundles AgentEarth workflow skills and a remote
OAuth connector.

## Install and connect

1. **GitHub Marketplace (recommended):** Open **Settings → Customize / Plugins → Browse Marketplace → Add Marketplace → Import from GitHub** and enter `https://github.com/agentearth-ai/agentearth-integrations` (the root `.cursor-plugin/marketplace.json` points to `grokbuild/plugin`). Install **AgentEarth** and turn on **Enable Auto Refresh**. You can also search for **AgentEarth** directly in the official Marketplace once listed.
2. **Local directory (fallback):** Copy `grokbuild/plugin/` (including the hidden `.cursor-plugin/` directory) into `~/.cursor/plugins/local/agentearth` and reload Grok Build (`Developer: Reload Window`).
3. In **Customize**, find the AgentEarth MCP server and complete AgentEarth OAuth sign-in in your browser.

## Try it

- “Use AgentEarth to check my credit balance.”
- “Find the current Next.js documentation for the Image component and cite the API examples.”
- “Check the release notes and public issues for this library before we upgrade.”
- “Run Lighthouse on this deployed page and summarize the accessibility findings.”

## Develop and verify

1. Copy the plugin files into `~/.cursor/plugins/local/agentearth` and
   reload Grok Build. Confirm the AgentEarth MCP server and bundled skills appear
   in **Customize**.
2. Sign in with a test account, confirm the OAuth callback completes and the
   tools appear, and ask AgentEarth to check the account balance.
3. In Agent chat, type `/` and select the GitHub research skill. Repeat the
   same task in a new chat using a plain-language request. Check which skill
   and tools Grok Build used. Review any tool's credit cost before running it.
4. Once the listing is available, search the Marketplace or **Customize** for
   **AgentEarth** and for a supported task such as library documentation.

The manifest is in `.cursor-plugin/plugin.json`, the remote connector is in
`mcp.json`, and each skill is in `skills/<name>/SKILL.md`. When publishing from a
repository with multiple plugin directories, point the repository's root
`.cursor-plugin/marketplace.json` to this plugin with a relative `source` path.

- [Grok Build plugin documentation](https://cursor.com/docs/plugins)
- [Grok Build MCP authentication](https://cursor.com/docs/mcp#authentication)
- [Grok Build Agent Skills](https://cursor.com/docs/skills)

## Data, credits, and support

Grok Build manages the OAuth session for your AgentEarth account. Tool requests
send the task and inputs to AgentEarth. Execution can forward the inputs needed
for the selected tool to its provider. Some tools consume AgentEarth credits.

- [Terms of Service](https://agentearth.ai/en/terms.html)
- [Privacy Policy](https://agentearth.ai/en/privacy.html)
- [Help and Support](https://agentearth.ai/en/support.html)
- [Plugin license](LICENSE)
