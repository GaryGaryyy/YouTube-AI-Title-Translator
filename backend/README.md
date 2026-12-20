# 标题翻译后台

进入[使用洞察](https://youtube-title-translator-insights.garyzhang345.workers.dev/dashboard)并粘贴管理员密钥。密钥只在页面内存中用于请求，离开时退出。密钥不应放入网址、聊天、截图、提交记录或扩展包。首次部署的密钥保存在当前机器的 `backend/.private/admin-key.txt`，文件权限为 600。建议转存到密码管理器。

## 看数据

- 首周先看反馈和问卷。用户主动提交即入库。可按待处理、处理中、已解决整理反馈。没有勾选诊断的反馈不含版本，选择“全部版本”才能看见。
- 统计从用户自愿开启时开始，满 7 天后在下一次使用时尝试发送。样本少时选 30 或 90 天。报告次数代表收到的批次，同一安装可以贡献多次。无法计算人数、留存率或逐人漏斗。
- 看本机和 AI 各自的成功率，再检查下载失败、配置验证、鉴权和限流。探测与下载计数来自欢迎页，用户同意前的探测不会补报。缓存展示与设置点击保留在本机。后台统计按接收日期汇总，折线图无法还原每天的实际使用量。
- 问卷只按日期和原因汇总，不受版本筛选影响。对照 Chrome 商店的卸载趋势，不要将问卷提交量当作卸载总数。CSV 只导出汇总表。

## 部署与维护

Node.js 24。Worker 配置在 wrangler.jsonc。以下命令在 backend 目录运行。独立部署时先换成自己的 Worker、D1 绑定和扩展 ID，并同步修改根目录 service-config.js。请勿将其他环境指向现有生产数据库。

```sh
npm ci
npm test
npm run dry-run
npx wrangler d1 migrations apply DB --local
npm run dev
```

正式环境更新前核对登录账号、数据库和待迁移 SQL。执行 `npx wrangler d1 migrations apply DB --remote` 应用新迁移，再执行 `npx wrangler deploy`。使用 `npx wrangler secret put DASHBOARD_SECRET` 从交互式输入设置或轮换强随机密钥。轮换后更新自己的本机备份。管理员接口在缺少密钥时拒绝请求。生产环境关闭 Worker 可观测性日志。定时任务每天 UTC 00:00 清除第 90 天之前的数据。需定期在 Cloudflare 检查定时任务与 D1 状态，平台备份按其独立策略处理。

## 验收与排障

运行 `npm run build` 前回到仓库根目录。若本机已安装 Playwright 及 Chromium 且 backend 已执行 npm ci，在根目录运行 `node scripts/acceptance.cjs`。需保证本机 8788 端口空闲。脚本在临时副本中使用本机服务、一次性 D1 和合成的 YouTube 页面，生成 output/playwright 截图。普通未打包扩展的 ID 与正式版不同，默认不开启生产统计和卸载页面，反馈回退到项目 Issues。

统计接口只接收版本和白名单计数。没有用于重试去重的设备 ID，发送失败会丢弃该批次，超过四周的队列或跨版本队列在下次处理时重置。服务限流与来源限制只能减少滥用，无法证明每份反馈都来自真实用户。后台接口均需 Bearer 密钥。不要在公开工单转贴用户反馈原文。
