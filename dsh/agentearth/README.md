# AgentEarth·The all-in-one toolkit

2800+ Tools, One-Stop Access: AI image & video generation, e-commerce product selection analytics, social media content & sentiment, and financial data (including stocks) — one registration unlocks everything, at prices significantly discounted from official channels. Currently covered:

**Finance:** Access market quotes, stock prices, candlestick charts, trading volumes, corporate financial data, financial reports, and fundamentals for Chinese A-shares and U.S. stocks. Coverage also includes mutual funds, ETFs, foreign exchange, exchange rates, Bitcoin, and other cryptocurrencies, supporting equity and company research, investment analysis, and market monitoring. Integrated financial data providers include Tushare and CoinGecko.

**Content Generation:** Create AI-generated images, generate images from text or reference images, produce product visuals and posters, remove backgrounds, and render text in images. Capabilities also include image-to-video and text-to-video generation, digital avatar presenter videos, voiceovers, background music, and sound effects. The platform brings together image models Grok and Midjourney, video model Muse, and ByteDance’s Dreamina (Jimeng), Seedream, and Seedance, alongside Kling, Qwen, Wan, Tencent Hunyuan, MiniMax, Hailuo AI, Zhipu GLM, Gemini, Nano Banana, Veo, GPT Image, Whisper, FLUX, Ideogram, MagiHuman, ElevenLabs, Lyria, and other models and tools for image production, video creation, and audio processing.

**Information Retrieval:** Run keyword-based web searches, look up news, conduct industry research and in-depth investigations, and access SEO data, semantic search results, web content extraction, and scraping proxy services. Integrated providers include Perplexity, Tavily, Exa, Firecrawl, and Linkup. The platform also supports searches for research papers, academic literature, citation relationships, and patent information, as well as GitHub repositories, code, and developer documentation. Look up public content from Douyin, Xiaohongshu (REDNote), Kuaishou, Bilibili, Weibo, Zhihu, Baidu Tieba, WeChat Official Accounts and Channels, Toutiao, Pipixia, Xigua Video, and Youku. International platforms include X (Twitter), YouTube, TikTok, Instagram, Facebook, Reddit, LinkedIn, Threads, Telegram (public channels), Lemon8, and Quora. Available posts, videos, profiles, and comments vary by platform.

**E-commerce:** Access data related to Douyin, TikTok Shop, Taobao, Tmall, JD.com, Xiaohongshu (RED), Xianyu (Goofish), 1688, Amazon, Shopee, Temu, and other platforms. Use Chanmama and Kalodata to look up products, stores, creators, and livestream selling performance. Tencent HuXuan helps find WeChat Official Accounts and Channels creators for partnerships. Use these insights for domestic and cross-border sourcing, supplier discovery, market research, and competitor analysis.

**Other Services:** Access mapping and weather services such as Amap and QWeather, with support for place searches, geocoding, and global and local weather queries to assist with travel planning. Additional capabilities include optical character recognition (OCR), document parsing, content extraction from PDF, Word, Excel, and PowerPoint files, verification of company registration and basic company information through Qichacha and Tianyancha, and searches for film, television, jobs, legal information, and business tenders (AgentEarth).

## Examples

- Use ae and GPTimage2.6 to create a full set of Amazon listing images for this sofa (attach a photo).
- Use ae to check TikTok's best-selling knit hats over the past 30 days. Recommend a few products with links and explain the rationale, budget, opportunities, and risks.
- Use ae to find Douyin videos about down jacket cleaning wipes from accounts with few followers but many likes. Include links and break down each shot's visuals, narration, and selling points.
- Use ae to recap the latest China A-share trading session and identify the strongest sectors.
- Use ae to research the actual supply, demand, and Google search trends for men's automatic buckle belts.

## Installation and sign-in

Supports DeepSeek Harness 0.2.1 and newer (both 0.2.2 stable/desktop and 0.2.3+ native OAuth). Install from the marketplace or run:

```sh
dsh plugin --profile web add @agentearth.ai/dsh-plugin
```

Open **Plugins → AgentEarth**. The page adapts automatically to your DSH version:

- **DSH 0.2.3+ (Native OAuth)**: Click **Connect AgentEarth** and sign in through your browser. No API key is needed.
- **DSH 0.2.2**: Sign up or sign in at https://agentearth.ai/r/mIzbuXDk, open **API Keys** from the top-right avatar menu to create a key, then paste it into **AgentEarth Connection** on the plugin page and click **Save & Connect**.

In a new conversation, ask “Use AE to check my credit balance.” to confirm the connection.

The plugin provides 50 skills and eight MCP tools. Tool calls may cost AgentEarth credits. Signing out or clearing credentials removes the local authorization. Disabling the plugin removes the tools and skills.

## Uninstall

```sh
dsh plugin --profile web remove @agentearth.ai/dsh-plugin
```

Restart the instance to apply the change.
