# v8.3.0 发布说明

本版合并原定的 v8.2.1 修复和 v8.3.0 改进。保留原有总开关及快捷键，不增加定时暂停。已有配置和有效缓存继续使用，无需卸载旧版。

## 使用体验

- 欢迎页可展开查看本机和 AI 译文对比，可直接验证并保存预设或自定义服务。打开 YouTube 时沿用当前标签页。
- 部分设备能翻译但暂时无法使用 Chrome 的语言检测器。欢迎页可直接试译已知语种的示例，YouTube 页面会尝试用浏览器的本地语言识别能力和文字特征判断语种。语言包创建等待超过两分钟可重试。

- 欢迎页区分设备不支持、语言对不可用、需要下载、可试译和失败可重试。只有实际得到译文才标记试译成功。改变目标语言后忽略过期结果。
- 从 AI 切回本机立即生效，保留已有密钥。切到 AI 后需明确保存，界面标出当前生效的配置。已发送的请求可能完成。
- 屏幕外的 AI 标题推迟请求，变更自定义端点后隔离缓存。连续两次鉴权失败后停止自动请求。遇到持续限流，同一卡片在等待后自动重试一次。
- “更多设置”可分别清理缓存、本机统计和全部 API 密钥。重置设置会删除密钥并关闭分享。错误信息去除服务商原始响应。

## 反馈与统计

- 工具栏底部常驻评价和反馈入口。实际显示至少 50 条译文且跨 3 个展示日后，设置面板会展示一次中立邀请。缓存命中可计，未显示的结果和失败不计。清除统计仍保留不再邀请的决定。
- 正式版反馈无需登录。诊断默认不勾选，用户可以预览版本、模式、成功和失败次数、缓存条目数及本机 API 是否存在。卸载完成后可选填一个原因，也可以直接离开。
- 分享默认关闭。开启后每周至多发送一次固定的可靠性汇总。设置点击、展示次数和评价状态保留在本机。统计不包含标题、密钥、视频链接或用户标识。可关闭并清除待发队列。
- [后台使用说明](backend/README.md)包含样本解释、筛选、处理状态和导出说明。主动提交和统计的业务数据按最近 90 个 UTC 日期保留。

## 手动安装

下载下方扩展 ZIP 并解压，在 Chrome 的扩展管理页开启开发者模式，选择“加载已解压的扩展程序”。商店安装的用户可等待自动更新。手动加载的副本不启用正式版的自动汇总上报或卸载问卷。

## English

This release combines the planned maintenance and feature updates. Try an actual on-device translation during setup, switch back to local execution immediately and keep separate caches when changing custom endpoints. Automatic AI calls are limited after authentication or rate-limit errors.

The toolbar includes feedback and review links. One optional review invitation can appear after 50 displayed translations over at least three days. Reliability reports are off by default. Opting in starts a new weekly aggregate without prior history. Feedback diagnostics require a separate choice. The post-uninstall survey can be skipped.

[Privacy policy](PRIVACY.md)
