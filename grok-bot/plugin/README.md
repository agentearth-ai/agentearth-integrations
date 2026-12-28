# AgentEarth

The all-in-one toolkit. 2,800+ Tools, One-Stop Access: AI image & video,
e-commerce analytics, social listening, web search & stock/crypto data — one
sign-in unlocks all, no extra API keys. Create visuals, video & audio with
Midjourney, Nano Banana, FLUX, Veo, Kling, Seedance & ElevenLabs; research products on
Amazon, TikTok Shop, Shopee & Temu; monitor X, YouTube, Instagram & Reddit;
search web, news & papers via Perplexity & Exa; plus stocks, ETFs, crypto
(CoinGecko), PDFs, maps & weather.

The plugin bundles AgentEarth workflow skills and a remote OAuth connector.

## Install and connect

Once the listing is available, open **Connect apps**, search for **AgentEarth**,
and add it. When prompted, choose **Authorize** or **Authenticate**, then
complete AgentEarth sign-in in your browser. You can attach AgentEarth to a
chat from the `@` menu.

## Try it

- “Use AgentEarth to check my credit balance.”
- “Compare the features and prices of three USB-C hubs and link to the sources.”
- “Keep the product and its label intact, but replace the background in this photo with plain white.”
- “Turn this product photo into a short video with a slow pan across the product.”

## Develop and verify

The plugin manifest is in `.cursor-plugin/plugin.json`, the remote connector
is defined in `mcp.json`, and each workflow lives in `skills/<name>/SKILL.md`.

1. To test the MCP connection before marketplace installation, open
   **Connect apps → Add a custom connector → Remote HTTPS** and use the URL
   from `mcp.json`.
2. Sign in with a test account, confirm the OAuth callback completes and the
   tools appear, and ask AgentEarth to check the account balance.
3. With the packaged plugin installed in Grok Bot, verify that its skills are
   available. Try a workflow first by naming its skill and then with a natural
   request that omits both the skill name and AgentEarth. Check which skill and
   tools Grok Bot used. Review any tool's credit cost before running it.
4. Once the listing is available, search **Connect apps** for **AgentEarth**
   and for a supported task such as product research. In a session where the
   plugin is absent, ask to use AgentEarth and check for an app link or card.

- [Grok Bot connector documentation](https://docs.x.ai/grok-bot/computer-and-apps#connect-an-app)
- [Grok Bot skills documentation](https://docs.x.ai/grok-bot/skills-routines-and-automations)

## Data, credits, and support

The client manages the OAuth session for your AgentEarth account. Tool requests
send the task and inputs to AgentEarth. Execution can forward the inputs needed
for the selected tool to its provider. Some tools consume AgentEarth credits.

- [Terms of Service](https://agentearth.ai/en/terms.html)
- [Privacy Policy](https://agentearth.ai/en/privacy.html)
- [Help and Support](https://agentearth.ai/en/support.html)
- [Plugin license](LICENSE)
