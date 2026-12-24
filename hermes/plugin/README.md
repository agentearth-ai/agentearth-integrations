# AgentEarth for Hermes

AgentEarth adds 50 English-language skills for web research, e-commerce, social
data, financial research, media creation, and related workflows. Hermes loads the bundled
skills and discovers tools from the remote AgentEarth MCP server.

## Install and connect

Use Hermes Agent `v1.0.0` or later (recommended) and an AgentEarth account.

### Hermes Desktop (`v1.0.0+`, recommended)

1. Open **Hermes Market** in the profile you use for chat, then install and enable **AgentEarth**.
2. Open **Connections** in the left sidebar and click **Manage** on **Agentearth Plugin**.
3. Open the **`...`** menu in the top-right corner and choose **Reconnect**, then approve access in your browser. Stay on the **Connections** page until browser sign-in completes.

Hermes stores and refreshes OAuth tokens automatically while preserving the package's `trust: untrusted` approval setting, so write-capable tool calls continue to ask first.

### Terminal

Run the following in the profile you use for chat and complete browser sign-in when prompted:

```bash
hermes plugins install agentearth --enable
hermes mcp add agentearth-plugin --url https://agentearth.ai/mcp-server/r/FbtaiJMv --auth oauth
```

On Hermes `v1.0.0` and later, Hermes automatically keeps the package's `trust: untrusted` setting on the same-named entry.

### Verify or reconnect

Use **Reconnect** in Desktop or run `hermes mcp login agentearth-plugin` in a terminal to sign in again, and run `hermes mcp test agentearth-plugin` to verify connectivity and tool discovery. Start a new chat after setup.

### Older Hermes versions (`v0.23.1`–`v0.23.6`)

Upgrade to Hermes `v1.0.0` or later if possible. On `v0.23.6` and earlier, Desktop rejects adding or authenticating a plugin-provided server directly (`HTTP 409`); use the terminal `hermes mcp add` command above instead, and add `trust: untrusted` under `mcp_servers.agentearth-plugin` in your profile's `config.yaml` so write-capable calls still ask first:

```yaml
mcp_servers:
  agentearth-plugin:
    trust: untrusted
```

[Hermes MCP OAuth setup](https://hermes-agent.nousresearch.com/docs/user-guide/features/mcp#oauth-authenticated-http-servers) · [AgentEarth quick start](https://agentearth.ai/docs/quick-start)

## Try it

Ask Hermes to load a plugin skill by its qualified name. You can also find the
registered skills through the Hermes skill catalog for the current profile. For
example, ask Hermes to load `agentearth:agentearth-web-research` and find three
primary sources explaining how transformer attention works. For account tasks,
load `agentearth:agentearth` and try one of these requests.

- “Show me my current AgentEarth credit balance.” This uses `GetAccountOverview`.
- “Show my AgentEarth credit transactions from the last seven days.” This uses
  `GetUsageRecords` with `type: funds`, `view: records`, and `range: 7d`.

The remote MCP server provides `GetAccountOverview`,
`GetUsageRecords`, `SendMessage`, `ReadMessages`, `RecommendTools`, `ListTools`, `GetToolDetail`, and
`ExecuteTool`. Tool availability, schemas, and prices can change.

## Data, credentials, and credits

Hermes connects to AgentEarth over HTTPS. Search queries and tool inputs are
sent to AgentEarth. Execution may send the inputs needed for the selected tool
to its upstream provider. Account and credit history are scoped to the signed-in
AgentEarth account.

Hermes handles browser authorization, token storage, and token refresh. The
package contains metadata, the MCP address, and Skill documents. It adds no
local executable code, third-party dependencies, or background processes.
The `/r/FbtaiJMv` path segment in the MCP server URL is an official AgentEarth
channel attribution identifier for the Hermes plugin; it is not a personal
referral or commission code. AgentEarth is a credit-metered service using prepaid
top-up and free credits, with some free (0-credit) tools included; paid tool
executions consume AgentEarth credits.
`RecommendTools` and `GetToolDetail` return each candidate tool's per-call
`credit` cost, and Hermes handles execution approval according to the server's
`trust` setting. If an asynchronous call returns a task ID, check that task before
retrying a paid operation.

[AgentEarth privacy policy](https://agentearth.ai/privacy.html)

## Update

When a new version is approved in the catalog, use `hermes plugins update
agentearth` or the Marketplace update action. The update installs the approved
commit, including its bundled skills. Start a new session to load the update.

[Hermes Plugin Catalog](https://hermes-agent.nousresearch.com/docs/user-guide/features/plugin-catalog)
