# pi-docs-cn 增量同步进度（issue #25）

> 权威状态：git 已提交内容为准。本文件随每批 commit 更新；⬜ = 未做，✅ = 已完成（带 commit 号）。

## 基线

- 站点：Pi（Mintlify，`pi-docs-cn/`，分支 `translate/pi`）
- 上游：<https://github.com/earendil-works/pi>，文档 = `packages/coding-agent/docs/`（40 篇 md + docs.json）
- 基线：`42a3497d03ad17e308a2299fa824727894f2c0ec`（sites.json upstreamSha；首轮实际译点 `6fb2e781`，是其祖先）→ 目标 `8c9aa787aa4c4f57491f692a10b56f9bd355732b`
- 检查结论（sync-changes.json）：上游文件级变更 added 8633 / changed 953 / removed 269；md 页级 348（252 增 / 65 改 / 31 删）→ 超单轮阈值（OVER_THRESHOLD=1），本轮（2026-12-21）暂停确认分批

## 范围过滤结论（分析存档）

- **站点内（翻译范围）共 34 页 + docs.json 导航 3 条新增**：
  - changed 31 篇（`packages/coding-agent/docs/*.md`，即站点全部 40 页中的 31 页）
  - added 3 篇：`models-configuration.md`（+324 行，参考组）、`subscriptions.md`（+118 行，参考组）、`nvidia-rtx-llama-cpp.md`（+96 行，运行组）
  - removed **0 篇**（docs 树内无删除，无引用清理工作）
  - docs.json 仅 +12 行（3 条导航插入，无结构重组）；docs/ 下图片零变更
- **站点外（不译，同 nimbus #19 Q2=A 先例）**：其余 314 个 md（packages/** README/CHANGELOG、AGENTS.md、CONTRIBUTING.md、.pi/skills、apps/p2|p4 docs 等）首轮即未译、非站上内容
- **非 md 变更（9507 个）与本站无关**：pi-docs-cn 是纯 docs 内容镜像项目（非整仓快照），无 lockfile/workspace 依赖，无需快照推进；构建链（mintlify export + prefix-dist + inject-theme）不受影响
- 最大单项：`extensions.md` 上游整页重写——6 节 ~300 行 → 17 节 3410 行（+3291/-155），旧中文译文仅 276 行，不可增量复用，须整页重译

## 分批方案（等 /reply 确认后执行）

| 批次 | 内容 | 页数 | 规模 | 状态 |
|---|---|---|---|---|
| 1 | 改+增「运行 Pi」：models +94/-18、llama-cpp +69/-39、terminal-setup +58/-1、windows +44/-2、sessions +20/-4、tmux +6、usage 2/2、shell-aliases 1/1；新增 nvidia-rtx-llama-cpp（96 行） | 9 | ~+390/-66 | ✅（2026-12-21 批 1，commit 号见 git log 同日「批次 1」提交） |
| 2 | 改「自定义 Pi」+「快速开始」：quickstart +7/-3、mcp +41/-12、packages +24、prompt-templates 1/1、skills 1/1、themes 2/2 | 6 | ~+77/-21 | ✅（2026-12-21 批 2，commit 号见 git log 同日「批次 2」提交） |
| 3 | 改+增「参考」：cli +41/-16、codemode +37/-11、providers +28/-4、settings +18/-11、environment-variables 9/5、compaction 5/5、keybindings 5/4、slash-commands 3/2、rpc 4/2、rpc-commands 2/2、message-types 2/1、session-format 1/1；新增 models-configuration（324 行）、subscriptions（118 行） | 14 | ~+178/-51 +442 新 | ✅（2026-12-21 批 3，commit 号见 git log 同日「批次 3」提交） |
| 4 | 改「基于 Pi 构建」（除 extensions）：tui +74、custom-provider +60/-2、sdk 2/2、cli-integration 1/1 | 4 | ~+137/-5 | ✅（2026-12-21 批 4，commit 号见 git log 同日「批次 4」提交） |
| 5 | 重写 `extensions.md`：上游 6 节 300 行 → 17 节 3410 行，整页重译（单回复装不下，分节子代理拼接）+ 锚点回修 | 1 | ~3410 行重译 | ✅（2026-12-21 批 5，commit 号见 git log 同日「批次 5」提交） |
| 6 | 终检收尾：docs.json 导航 3 条中文落位 + 残留扫描 + CJK 粗体闭合扫描 + `mintlify validate` + 带 base 构建演练 + progress 对齐 → done | — | — | ⬜ |

排序逻辑：先小改后大改（extensions 留到倒数第二），额度中断时已落地批次价值最大；批次 1-4 旧译文增量复用 + 新增段翻译，批次 5 全新翻译。

## GLOSSARY 状态

沿用首轮 `pi-docs-cn/GLOSSARY.md`（不译名单 + 术语对照 + 终检补充批次表）。各批执行时增量段遵守既有术语；如出现新术语（subscriptions / models-configuration 相关）回写 GLOSSARY。

## 下一步

用户已 `/reply 按推荐执行`（2026-12-21）。RESUME=1 按批次 1→6 执行中：批次 1（commit 01bd3bd5）、批次 2（commit 58be4237）、批次 3 已完成（参考组 12 改 + models-configuration/subscriptions 两新页；docs.json 导航 3 条新页落位已提前在本批完成：nvidia-rtx-llama-cpp 入「运行 Pi」、models-configuration/subscriptions 入「参考」，JSON 校验通过；settings「更新、遥测与警告」节改名「更新与警告」无入链；GLOSSARY 补 plan/套餐、session affinity、guardrails、worker、multiplexer 等）。备忘：mcp.md 查找工具锚已回补 `codemode.md#%E6%9F%A5%E6%89%BE%E5%B7%A5%E5%85%B7`。批次 4 已完成（tui 新增最小自定义屏幕节、custom-provider 新增重定向/兼容端点/混合操作模型三节与设备码登录、sdk 模型运行时释放与空闲排队语义、cli-integration length 停止原因；GLOSSARY 补 loader/blocked）。批次 5 已完成：extensions.md 按 12 分节子代理并行重译后脚本拼装（139 标题与 EN 一一对齐、242 代码围栏配平、20 个 `<a id>` 兼容锚保留、页内锚全解析、站内 4 处入链锚全部保活：工具暴露/MCP 服务器/ui-与模式/interact-with-the-user；ToC 按中文锚重生成）。下一步：批次 6（终检收尾：validate + 带 base 构建演练 + progress 对齐），随后进入设计候选阶段。

## 追加阶段（用户 2026-12-21 /reply 指示）

批次 1-6 翻译全部完成后：**出 10 个设计候选**（impeccable 风格 mockup + Playwright 截图，checkpoint push 后 raw 内嵌回帖）→ needs-input 暂停等用户选择 → 用户选定后新 run 按选定方向做新 UI 开发，完成后才进入上线（STATUS=done → workflow auto 合并）。**本轮翻译完不直接 done。**
