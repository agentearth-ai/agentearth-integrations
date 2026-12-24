# AgentEarth for OpenClaw

The all-in-one toolkit. Access 2,800+ tools for AI image and video generation, e-commerce analytics, social media research, financial data, and web search. One sign-in, no API keys required.

Respond in the user's language. Check the current profile for an existing installation and MCP connection. Keep an enabled copy and any existing authorization. If a marketplace, server name or modified copy conflicts, stop and explain the conflict. Ask before changing an existing installation. Respect permission prompts.

For a fresh installation, clone [the official AgentEarth repository](https://github.com/agentearth-ai/agentearth-integrations) into a new persistent directory owned by the user. Review the plugin files and the HTTPS connection to `agentearth.ai`. Use only the requested client. Run commands from the repository root.

Check `openclaw plugins list` first. Review the manifest and the local JavaScript entry point. For a new installation run these commands from the checkout root.

```sh
openclaw plugins install -l ./openclaw/plugin
openclaw plugins list
openclaw skills list
```

Use an interactive terminal. Review the local source and the requested skills and remote MCP permissions before accepting. If a noninteractive installation stops for approval, ask the user to confirm in a terminal. Do not automatically accept capabilities or overwrite an existing plugin. The plugin is linked locally. Keep the checkout in place. Follow any restart instructions. With Gateway running, open **Settings → Plugins → Installed → AgentEarth → Sign in** or run `openclaw mcp login agentearth`. A configured model is required for chat. An existing operator-defined MCP server takes precedence over the plugin server.

Verify the plugin is enabled, check that the general `agentearth` skill and the specialist skills are visible, and check the server's connection status separately. If no server is visible, report it. Let the user complete OAuth in their browser. Never request keys, codes or callback URLs in chat. Do not spend credits to verify installation.

AgentEarth uses prepaid top-up and free credits. Some tools cost zero credits. Paid executions consume credits. AgentEarth receives queries and inputs. A selected provider may receive the inputs needed for its task.

## Try it after sign-in

- Use AE to show my current credit balance.
- Ask AgentEarth to compare the latest releases of two GitHub projects.
