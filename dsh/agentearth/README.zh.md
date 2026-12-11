# AE互联·全网工具，一站搞定

2800+ 工具一站调用：AI 生图生视频、电商选品分析、社媒内容与舆情、股票金融数据，注册一次全打通，价格相对官方大幅折扣。目前已覆盖：

**金融：** 查询 A股、美股股票行情、股价、K线、成交量、公司财务、财报及基本面数据，覆盖基金、ETF、外汇、汇率、比特币和加密货币，辅助股票与公司研究、投资分析和市场跟踪。接入 Tushare、CoinGecko 等金融数据服务。

**内容生成：** 支持 AI 生图、文生图、图生图、商品图、海报、抠图、文字渲染、图生视频、文生视频、数字人口播、配音、背景音乐与音效生成。聚合 Grok、Midjourney 等生图模型、Muse 等生视频模型，以及字节跳动即梦相关模型 Dreamina 即梦、Seedream、Seedance，以及可灵 Kling、通义千问 Qwen、通义万相 Wan、腾讯混元 Hunyuan、MiniMax、海螺 AI、智谱 GLM、Gemini、Nano Banana、Veo、GPT Image、Whisper、FLUX、Ideogram、MagiHuman、ElevenLabs、Lyria 等模型与工具，满足图片制作、视频创作和音频处理需求。

**信息检索：** 按关键词开展联网搜索、新闻查询、行业调研和深度研究，获取 SEO 数据、语义搜索结果、网页内容提取与爬取代理服务。接入 Perplexity、Tavily、Exa、Firecrawl、Linkup 等；支持论文、学术文献、引用关系与专利信息检索，以及 GitHub 仓库、代码和开发文档查询。公开社媒内容可查抖音、小红书、快手、哔哩哔哩、微博、知乎、百度贴吧、微信公众号和视频号，以及今日头条、皮皮虾、西瓜视频和优酷。海外平台包括 X（推特）、YouTube、TikTok、Instagram、Facebook、Reddit、LinkedIn、Threads、Telegram（公开频道）、Lemon8 和 Quora。按平台查询可得的公开帖子、视频、账号资料和评论。

**电商：** 获取抖音、TikTok Shop、淘宝、天猫、京东、小红书、闲鱼、1688、亚马逊、Shopee、Temu 等平台相关数据，通过蝉妈妈、Kalodata 查询商品、店铺、达人和直播带货表现，也可用腾讯互选找公众号与视频号合作达人，辅助国内与跨境选品、找供应商、市场调研和竞品分析。

**其他：** 提供高德地图 Amap、和风天气 QWeather 等地图与天气服务，支持地点查询、地理编码、全球及本地天气查询，辅助出行规划；支持 OCR 图片文字识别、文档解析、PDF、Word、Excel、PPT 内容提取，可用企查查、天眼查核对工商登记及企业基本资料，并提供影视、招聘、法律、企业招投标等查询（AgentEarth）。

## 对话示例

- 用 ae 和 GPTimage2.6 给这张沙发生成一整套亚马逊电商图（需贴图）。
- 用 ae 查 TikTok 近 30 天针织帽热销榜，推荐几个选品附上链接，厘清原因、预算、机会和风险。
- 用 ae 找抖音羽绒服清洁湿巾低粉高赞视频，附上链接，并逐镜头拆解画面、口播和卖点。
- 用 ae 复盘最近一个交易日 A 股，梳理强势板块。
- 用 ae 查谷歌上男士自动扣皮带的真实供给情况、需求与搜索趋势。

## 安装与连接

支持 DeepSeek Harness 0.2.1 及以上版本（包括 0.2.2 桌面端/正式版与 0.2.3+）。在终端运行以下命令，或在插件市场点击「安装」，完成后重启对应实例：

```sh
dsh plugin --profile web add @agentearth.ai/dsh-plugin
```

打开「插件 → AgentEarth」按当前 DSH 版本自动呈现对应的连接方式：

- **DSH 0.2.3+（原生 OAuth）**：点击「连接 AgentEarth」，在浏览器完成登录后返回，无需粘贴 API Key。
- **DSH 0.2.2**：前往 https://agentearth.ai/r/mIzbuXDk 注册并登录，点击右上角头像菜单中的「API Keys」创建密钥，粘贴到详情页下方的「AgentEarth 连接设置」并点击「保存并连接」即可使用。

在新会话中输入「用 AE 查询我的积分余额」即可确认连接。

插件提供 50 个领域技能和 8 个 MCP 工具。工具调用可能消耗 AgentEarth 积分。退出登录或清除凭据可移除本机保存的授权，停用插件会撤下技能和工具。

## 卸载

```sh
dsh plugin --profile web remove @agentearth.ai/dsh-plugin
```

重启对应的实例使更改生效。
