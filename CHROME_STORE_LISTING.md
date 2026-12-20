# Chrome 网上应用店材料 · v8.3.0

正式条目为 [YouTube 标题翻译](https://chromewebstore.google.com/detail/bhajnflcikmidmdalnjhknillnkaojhk)。请使用 01-上传 目录内的 YouTube_AI_Title_Translator_v8.3.0.zip，共 54 个文件。请勿上传根目录的旧包或 QA 包。

SHA-256 `49ba3b271760a0d9a8da757de4b8e99b0318bd5246613ecfa9e1be74abca50af`

## 提交顺序

1. 确认开发者后台条目 ID 为 `bhajnflcikmidmdalnjhknillnkaojhk`。使用现有条目并保留用户升级路径。请勿选旧版迁移条目。
2. 在上传前阅读[隐私申报清单](CHROME_WEB_STORE_PRIVACY_FORM.md)。将隐私网址改为[线上中英文政策](https://youtube-title-translator-insights.garyzhang345.workers.dev/privacy.txt)，支持网址可用[直接反馈页](https://youtube-title-translator-insights.garyzhang345.workers.dev/feedback)。
3. 商店名称和简短说明见 [_locales](_locales)。在各语言详情中同步下方文案，删除旧版“零收集”承诺。核对现有截图是否仍有旧承诺，尤其是隐私相关图片。
4. 上传 ZIP 后检查权限差异、说明与隐私表单一致，再提交审核。正式版安装后再检查欢迎页、分享、评价和卸载，升级用户保留已有配置。后台的首批统计至少需要一周。

## 详细说明

[简体中文](store-listings/v8.3.0/zh_CN.txt) · [繁體中文](store-listings/v8.3.0/zh_TW.txt) · [English](store-listings/v8.3.0/en.txt) · [日本語](store-listings/v8.3.0/ja.txt) · [한국어](store-listings/v8.3.0/ko.txt) · [Deutsch](store-listings/v8.3.0/de.txt) · [Français](store-listings/v8.3.0/fr.txt) · [Español](store-listings/v8.3.0/es.txt) · [Português](store-listings/v8.3.0/pt_BR.txt) · [ไทย](store-listings/v8.3.0/th.txt) · [Bahasa Indonesia](store-listings/v8.3.0/id.txt) · [Tiếng Việt](store-listings/v8.3.0/vi.txt) · [Русский](store-listings/v8.3.0/ru.txt) · [العربية](store-listings/v8.3.0/ar.txt) · [हिन्दी](store-listings/v8.3.0/hi.txt)

## 审核测试说明

The welcome page opens on first install. Select a target language and try the on-device example on a supported Chrome installation. Open www.youtube.com or m.youtube.com to see bilingual video titles. On-device translation may require a language pack. No developer account is required.

AI mode is optional. OpenAI, Claude and DeepSeek connect directly to api.openai.com, api.anthropic.com and api.deepseek.com. A custom compatible endpoint requires a host grant. Switching to on-device mode takes effect immediately.

Reliability sharing is optional and off by default. The welcome page and More settings explain the aggregate counts and controls. Feedback is user-initiated and optional diagnostics can be inspected before sending. Chrome opens a skippable form after removal. No benefit is tied to leaving a review.
