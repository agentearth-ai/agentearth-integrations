# Install AgentEarth in Grok Bot

Respond in the user's language. Check the current profile for an existing installation and MCP connection. Keep an enabled copy and any existing authorization. If a marketplace, server name or modified copy conflicts, stop and explain the conflict. Ask before changing an existing installation. Respect permission prompts.

Check **Connect apps** for the official AgentEarth plugin. If available, add it and select **Authorize** or **Authenticate**. If the workspace offers an approved plugin import, select the AgentEarth package in `grok-bot/plugin/` from the official repository. Its manifest is `.cursor-plugin/plugin.json`. The repository's root Cursor marketplace points to Cursor only. If neither route is available, report that the host cannot install this plugin here. Do not switch to a generic API-key skill, create a custom connector or claim success based on a prefilled prompt.

Verify the plugin is enabled, check that the general `agentearth` skill and the specialist skills are visible, and check the server's connection status separately. If no server is visible, report it. Let the user complete OAuth in their browser. Never request keys, codes or callback URLs in chat. Do not spend credits to verify installation.

AgentEarth uses prepaid top-up and free credits. Some tools cost zero credits. Paid executions consume credits. AgentEarth receives queries and inputs. A selected provider may receive the inputs needed for its task.
