# Install AgentEarth in DeepSeek Harness

Install the native npm bundle `@agentearth.ai/dsh-plugin` in the current profile only. Reply in the user’s language. Use the built-in `plugin_manager` tool. No marketplace index or shell command is required.

1. Call `plugin_manager` with `{"action":"list_bundles"}`. Follow `nextOffset` until you find the exact package or exhaust the list. If installed and enabled, skip installation. If installed but disabled, request normal approval to enable it with `{"action":"set_bundle","target":"@agentearth.ai/dsh-plugin","enabled":true}`.
2. If absent, call `plugin_manager` with `{"action":"install_bundle","target":"@agentearth.ai/dsh-plugin"}`. Respect the host’s confirmation prompts. Stop on denial, incompatibility, unexpected package, or blocked builds. Do not grant exemptions, approve scripts automatically, or change permissions.
3. Check the result. If `application` indicates the change is applied, proceed. Otherwise follow `nextStep` and ask the user to restart the same app or profile only if required. Recheck `list_bundles` for the installed, enabled package and `list_plugins` for `agentearth`. Report any errors instead of claiming success.
4. Ask the user to open **Plugins → AgentEarth → Connect AgentEarth** (插件 → AgentEarth → 连接 AgentEarth) and complete OAuth in their own browser. If already connected, leave the account unchanged. If the native OAuth action is missing, stop and report that the user needs an OAuth-capable version. Never request an API key, configure standalone MCP, or substitute a skill-only setup.
5. Report installation and sign-in separately. Confirm sign-in only from a connected status or user confirmation. Do not send test requests or spend credits.

If `plugin_manager` is unavailable, guide the user through **Plugins → Add plugin → Install a third-party plugin** (插件 → 添加插件 → 安装第三方插件). Enter `@agentearth.ai/dsh-plugin` in the package field, confirm, then follow steps 3–5 using the Plugins UI. Do not target another profile.

Verify the plugin is enabled, check that the general `agentearth` skill and the specialist skills are visible, and check the server's connection status separately. If no server is visible, report it. Let the user complete OAuth in their browser. Never request keys, codes or callback URLs in chat. Do not spend credits to verify installation.

AgentEarth uses prepaid top-up and free credits. Some tools cost zero credits. Paid executions consume credits. AgentEarth receives queries and inputs. A selected provider may receive the inputs needed for its task.
