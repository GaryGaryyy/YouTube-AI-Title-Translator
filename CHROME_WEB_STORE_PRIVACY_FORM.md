# v8.3.0 商店隐私申报清单

以下内容用于核对开发者后台，当前商店申报尚未修改。请结合实际界面逐项确认。参考 [Chrome 隐私字段说明](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy)、[用户数据 FAQ](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq)、[披露要求](https://developer.chrome.com/docs/webstore/program-policies/disclosure-requirements) 和 [Limited Use](https://developer.chrome.com/docs/webstore/program-policies/limited-use)。

[隐私政策](https://youtube-title-translator-insights.garyzhang345.workers.dev/privacy.txt)与[仓库版本](PRIVACY.md)内容相同。服务端接收自愿提交，必须移除旧版声明中“没有开发者服务器”和“完全不收集数据”的表述。

## 单一用途与权限说明

**Single purpose**

Translate YouTube video titles and show bilingual titles in place. Optional reliability reports and voluntary feedback help diagnose failures in this translation feature.

**Storage**

Save language, display and provider settings, API keys, translation cache, local diagnostic counters, review preferences and any pending opt-in totals. A session-only configuration digest helps limit repeated authentication failures.

**Host permissions**

Read and translate titles on https://www.youtube.com/* and https://m.youtube.com/*. Connect directly to the selected built-in provider for AI translation and tests, using OpenAI at api.openai.com, Claude at api.anthropic.com or DeepSeek at api.deepseek.com. The optional HTTPS and HTTP patterns permit a runtime request for a user-configured host. HTTP endpoints are limited to localhost and loopback. The reporting service uses ordinary HTTPS with CORS. No additional mandatory host permission is needed.

**Remote code**

No. The extension executes bundled scripts only. Translation API responses are treated as data. The dashboard and post-uninstall survey are separate web pages.

## 数据类型与用途

| 建议核对的类别 | 本版本用途 |
| --- | --- |
| Website content | 处理标题并缓存原文和译文。使用 AI 时直接发送到用户配置的服务商。 |
| Authentication information | 保存用户提供的 API 密钥，用于调用对应服务商。 |
| User activity | 本地记录有限的设置操作、展示和排障计数。仅经同意发送版本与翻译、探测、下载、验证、错误和恢复次数。 |
| Personal communications | 主动反馈可含用户自填文字。按当前表单对通信内容的定义核对并披露，用户可只提交类别。 |
| 其他数据 | 如果界面提供此类字段，补充偏好、可选诊断和卸载单选原因。核查 Cloudflare 的网络层元数据处理。 |

不读取浏览历史数据库，不将视频 URL、浏览轨迹、标题、密钥或持久标识放进统计。服务商和 Cloudflare 处理网络请求，不能承诺 IP 从不被处理。反馈文字由用户自行填写，界面明确提示勿填敏感内容。

## 提交前自查

- 商店、欢迎页、更多设置、反馈页和隐私政策的用途与接收方一致。自动分享默认关闭，无回溯，撤回清队列。用户拒绝后仍能正常翻译。
- 反馈默认不附诊断，预览与发送字段一致。卸载问卷可以跳过。后台 CSV 排除反馈原文和诊断。应用表保留最近 90 个 UTC 日期。
- 数据仅用于上述单一用途，不出售、不投放广告、不用于信贷判断。按实际运营情况核对开发者声明后再签署。
