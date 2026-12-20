# Privacy policy · 隐私政策

YouTube Title Translator – AI Bilingual · v8.3.0 · 2026-12-19

## 简体中文

本扩展为 YouTube 视频标题提供双语翻译。开发者只将数据用于提供、排查和改进这项功能，不出售数据，不投放定向广告，不建立跨站或个人画像。数据使用和转移遵守 Chrome 网上应用店用户数据政策及其 Limited Use 要求。

### 翻译与本机存储

- 扩展在 www.youtube.com 和 m.youtube.com 读取标题并显示译文。默认本机模式使用 Chrome 的设备端能力，首次使用可能下载语言包。本机翻译不会把标题交给 AI 服务商。
- 选择并保存 AI 模式后，浏览器会将待翻译标题、模型参数和调用所需的凭证直接发送至你选择的 OpenAI、Anthropic、DeepSeek 或自定义兼容端点。主动验证配置会发送示例标题和所需凭证，即使自动翻译已关闭。服务商按其条款和隐私政策处理请求。开发者的统计服务不代理翻译。切回本机立即停止新的自动 AI 请求，已经发出的请求可能完成。
- 浏览器扩展存储保存设置、端点、API 密钥、含标题和译文的本机缓存，以及排障与评价提示所需的计数。计数包括翻译结果、错误类别、展示次数、最近展示日期及累计天数、首次展示耗时区间、部分设置操作次数和提示状态。浏览器会话内可保存用于限制重复鉴权失败的配置摘要。以上本机数据不会整份上传。可在“更多设置”分别清除缓存、统计或密钥，重置设置会删除密钥并关闭分享。卸载会移除扩展本机数据。

### 可选分享、反馈和卸载

- 运行统计默认关闭。只有在欢迎页或更多设置主动允许后，扩展才开始另行累计扩展版本、本机与 AI 翻译成功和失败次数、语言模型可用性及下载结果、配置验证、预设错误类别和恢复次数。满七天后在后续使用时尝试发送，每周至多一次。不会补传开启前的计数。可随时关闭，关闭后停止发送并清除待发队列。清除统计也会清空待发数据。已汇总的数据无法按个人定位或撤回。
- 统计请求不含标题、译文、视频标识、网址、搜索词、频道、浏览记录、点击序列、API 密钥、端点、原始报错或用户与设备标识。设置点击和评价状态仅在本机计数。拒绝分享不影响翻译。
- 主动反馈会发送你选择的类别及自填内容。可在发送前预览并勾选附带诊断，默认不附带。诊断仅含版本、模式、成功次数、失败次数、缓存条目数及浏览器是否提供本机 API。复制诊断只写入本机剪贴板。请勿在反馈文字中填写个人资料、视频信息或密钥。
- 卸载后浏览器可打开开发者的问卷网页，地址不含个人参数。网页加载会产生网络请求。只有提交才会记录单选原因，跳过或关闭即可离开。评价链接会前往 Chrome 网上应用店，评价由 Google 处理。

### 接收方与保留期限

上述自愿提交由开发者通过 Cloudflare Workers 和 D1 接收。网络服务商会为传输、安全和运行处理 IP 地址及必要的网络元数据。应用未启用 Workers 调用日志，不把 IP 或浏览器标识写入业务数据库。统计按接收日和版本累计，卸载原因按日累计。开发者可在受密钥保护的后台查看汇总和逐条主动反馈。业务数据库按 UTC 日保留最近 90 天，每日安排清理。服务商的安全、备份和恢复机制另受其政策约束。

## English

This extension provides bilingual titles on YouTube. The developer uses data only to provide, troubleshoot and improve title translation. The developer does not sell data, use it for targeted advertising or build personal or cross-site profiles. The use and transfer of information comply with the Chrome Web Store User Data Policy, including its Limited Use requirements.

### Translation and local storage

- The extension reads titles on www.youtube.com and m.youtube.com and displays translations. Default on-device translation uses Chrome’s local APIs and may require language pack downloads. It sends no titles to AI services.
- When you select and save AI mode, your browser sends titles, model parameters and necessary credentials directly to your chosen OpenAI, Anthropic, DeepSeek or custom compatible endpoint. Testing a configuration sends a sample title and credentials even when automatic translation is off. The provider’s terms and privacy policy apply. The developer does not relay translation requests. Switching back to on-device mode immediately stops new automatic AI requests. Pending requests already sent may finish.
- Extension storage holds settings, endpoints, API keys, a cache of titles and translations, and local diagnostics and review preferences. These include outcomes, error categories, display counts, last display date, number of display days, first display latency range, selected control usage counts and prompt state. A configuration digest may be kept in browser session storage to limit failed authentication attempts. These local records are never uploaded as a whole. More settings lets you clear cache, counters or keys separately. Reset removes keys and turns off sharing. Uninstall removes local extension data.

### Optional sharing, feedback and removal

- Sharing is off by default. Only after you opt in on the welcome page or in More settings does a separate queue count local and AI successes and failures, model availability and downloads, configuration checks, fixed error categories and recoveries. The extension attempts to send these totals with the extension version on subsequent use after seven days, at most weekly. Earlier activity is excluded. Turn sharing off at any time to stop and discard pending counts. Clearing statistics also discards pending totals. Previously aggregated totals cannot be identified or withdrawn individually.
- Reports exclude titles, translations, video IDs, URLs, searches, channels, browsing history, click sequences, API keys, endpoints, raw errors and user or device IDs. Settings clicks and review state stay local. Declining sharing does not affect translation.
- Feedback sends your chosen category and optional text. You can preview and explicitly include diagnostics, off by default. These contain only version, mode, success and failure counts, cache size in entries and whether on-device APIs are present. Copy diagnostics writes only to your clipboard. Please leave personal details, video information and credentials out of free text.
- After removal, Chrome may open an optional web survey at a fixed address without personal parameters. Loading the page makes network requests. A single reason is recorded only if you submit it. You can skip or close the page. Store reviews are handled by Google.

### Recipients and retention

The developer receives voluntary submissions via Cloudflare Workers and D1. Network providers process IP addresses and necessary network metadata for delivery, operations and security. Workers invocation logs are disabled. The application does not write IP addresses or browser identifiers to its database. Metrics are aggregated by receipt day and version, survey reasons by day. The developer can view aggregates and individual voluntary feedback in a key-protected dashboard. The application database keeps the latest 90 UTC days with daily scheduled cleanup. Provider security, backup and recovery processes are subject to their own policies.

## 权限范围 · Permissions

页面脚本只在 www.youtube.com 和 m.youtube.com 运行。内置服务商为 OpenAI (api.openai.com)、Claude (api.anthropic.com) 和 DeepSeek (api.deepseek.com)。保存自定义端点时按需请求该主机权限。首次安装会打开欢迎页。

Page scripts run only on www.youtube.com and m.youtube.com. Built-in providers use api.openai.com, api.anthropic.com and api.deepseek.com. A custom endpoint requires optional host access when saved. First installation opens the welcome page.

## Contact · 联系

https://github.com/GaryGaryyy/YouTube-AI-Title-Translator/issues

Public issues are visible to others. Do not include secrets or personal information.
公开问题会被其他人看到，请勿附上密钥或个人信息。

https://developer.chrome.com/docs/webstore/program-policies/limited-use
https://www.cloudflare.com/privacypolicy/
