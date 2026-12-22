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
| 6 | 终检收尾：docs.json 导航 3 条中文落位 + 残留扫描 + CJK 粗体闭合扫描 + `mintlify validate` + 带 base 构建演练 + progress 对齐 → done | — | — | ✅（2026-12-21 批 6：锚点校验修复 extensions.md 出链 27 处——17 处批 5 拼装 `((#…))` 双括号语法 + 5 处跨页 EN 锚 + 5 处页内方法锚，全部回修到 dist 实测中文 slug 后 CLEAN；models-configuration.md 删上游 HTML 注释消 MDX parse warning；残留扫描仅预期类别（兼容锚/UI 保留文案/代码示例）；粗体字面 CLEAN；带 base 构建演练 export 0 退出 44 页、45891 引用加前缀、llms.txt/sitemap 绝对 URL 正确；validate 仅剩 .translation-state 状态文件无害告警） |

排序逻辑：先小改后大改（extensions 留到倒数第二），额度中断时已落地批次价值最大；批次 1-4 旧译文增量复用 + 新增段翻译，批次 5 全新翻译。

## GLOSSARY 状态

沿用首轮 `pi-docs-cn/GLOSSARY.md`（不译名单 + 术语对照 + 终检补充批次表）。各批执行时增量段遵守既有术语；如出现新术语（subscriptions / models-configuration 相关）回写 GLOSSARY。

## 下一步

用户已 `/reply 按推荐执行`（2026-12-21）。翻译批次 1→6 全部完成：批次 1（commit 01bd3bd5）、批次 2（58be4237）、批次 3（0d4e7452，参考组 12 改 + models-configuration/subscriptions 两新页；docs.json 导航 3 条新页落位）、批次 4（131d3ea0）、批次 5（86c631c2，extensions.md 整页重写重译）、批次 6（终检收尾：extensions.md 出链 27 处断锚回修至 CLEAN + models-configuration MDX 注释清理 + 带 base 构建演练全绿，commit 号见本日「批次 6」提交）。中途曾于 08:00 额度耗尽暂停，用户 08:16 `/continue` 续跑完成批次 6。

**下一步（已收官，2026-12-22 三次续跑确认零增量）**：无待办。翻译批次 1-6 + 设计候选 + 主题切换器（A/B/G 下拉）+ providers.md Radius 段尾差补译（2026-12-22）全部完成并验证；STATUS=done，workflow 按 DEPLOY_MODE=auto 合并 translate/pi → master 并触发部署，随后自动做对照登记（E/F）。上线后如需迭代主题（换默认、增删方向、调整配色），在 issue #25 `/reply 修改：…` 即可，皮肤层改动只涉 `theme-src/` 与 `scripts/inject-theme.mjs`。**翻译部分（批次 1-6 + 本轮尾差）与已 commit 主题实现勿重做。**

## 追加阶段（用户 2026-12-21 /reply 指示）

批次 1-6 翻译全部完成后：**出 10 个设计候选**（impeccable 风格 mockup + Playwright 截图，checkpoint push 后 raw 内嵌回帖）→ needs-input 暂停等用户选择 → 用户选定后按选定方向做新 UI 开发，完成后才进入上线（STATUS=done → workflow auto 合并）。**本轮翻译完不直接 done。**
→ **终态（2026-12-21）**：候选已交付；用户 `/reply` 选定 A/B/G 并要求做成下拉切换器；切换器已实现、验证并 commit（`6ed39553`）。追加阶段 ✅ 全部闭环。

### 设计候选交付记录（2026-12-21，本 run）

- 10 方向 mockup 完成：`design-drafts/src/design-{a..j}.html`（12-20KB 单文件，两段式：快速上手文档页 + 首页 hero，全部用站内真实中文文案）+ 整页 Playwright 截图 `design-drafts/design-{a..j}.png`（1280 宽）
- 方向：A 暖纸书坊（官方同族精修）/ B 磷光终端 / C 工装手册 / D 工程蓝图 / E 瑞士网格 / F 午夜霓虹 / G 暖阳学院 / H 石墨信号 / I 琥珀 CRT / J 杂志编辑
- 渲染修复（CI 机器无本地中文字体踩坑）：①等宽/自定义属性字体栈批量补 `'Noto Sans SC'` 回落（fix-cjk-fallback 脚本口径：font-family 声明 + --font/--mono/--sans/--serif/--deco 自定义属性 + css2 链接兜底）②UA 对 `code` 的默认 monospace 压过继承 → 注入 `pre code{font-family:inherit}` ③c/d 的 `font:` 简写补回落
- 中途 G+H 代理曾 429 一次（重派成功）；本阶段后 STATUS=paused:needs-input，等用户 `/reply 选 X`
- **用户答复（2026-12-21）**：「是否可以实现几个主题可以下拉选择，试一下。选择A B G这三个」→ 按指令实现 A/B/G 三主题下拉切换器（见下节），无需再等选择

### 主题切换器实现记录（2026-12-21，本 run，✅ 完成）

用户指令：做可下拉切换的多主题，选 A/B/G 三方向。实现 = 皮肤注入层扩展（不 fork Mintlify 框架）：

- **`theme-src/themes.css`（新增）**：B 磷光终端（近黑绿底 #0b0e0c + 磷绿 #7fd962/琥珀 #e0af68 + 等宽标题辉光 + `//` 分组侧栏 + 全页扫描线）与 G 暖阳学院（奶油底 #faf6ee + 橙棕 #b4552d/苔绿 #8a9a5b + 衬线标题 + 白页深色代码卡）两套完整覆盖 + 切换器 UI + 搜索弹层随主题变体。全部规则以 `html[data-theme='b'|'g']` 为键（不依赖 dark 类，翻转边界不塌）
- **`scripts/inject-theme.mjs`（扩展）**：①`</head>` 前注入 themes.css 链接 + THEME_BOOT 早执行脚本（首帧前读 `localStorage('piDocsTheme')` 恢复选择，b 强锁 dark 类 / g 强锁 light 类 / a 交还 Mintlify 原生亮暗逻辑；DOMContentLoaded/load 各重申 + 3 秒 MutationObserver 守护窗，防 Mint 后置 isDarkMode 脚本翻类）②`</body>` 前注入右下角悬浮切换器（原生 select：暖纸书坊/磷光终端/暖阳学院，键盘读屏可用；点 Mint 自带亮暗菜单时自动回落主题 A）③CSS 落盘与页内 `url(fonts/…)` 一律定稿为带 DOCS_BASE 绝对路径（消既有 404 噪音）
- **关键实测发现（已绕过）**：Mintlify 导出把 `<link>` 样式表内容内联进 RSC payload，React 水合后作为内联 `<style>` 重插 head 队尾——同特异性「加载在后取胜」不可靠（theme.css 副本排到 themes.css 之后，现网既有行为）。解法：themes.css 竞争性声明全部 `!important`（皮肤层自有内容，无外争）
- **验证（Playwright 本地带 base 产物，6 场景 × 3 页 + 交互实测）**：21 项断言全 PASS——A 亮/暗（默认零回归，`data-theme` 缺省）、B（dark 锁定 + 页头 h1 磷绿）、G（light 锁定 + 页头 h1 墨色）、B+Mint 亮翻 / G+Mint 暗翻两个边界场景配色均不塌；切换器 selectOption 即时生效、localStorage 持久、刷新保持；搜索弹层 ⌘K 随主题；390px 移动端 pill 不遮正文；全站 0 个 404（含字体）、字体全 200；`verify-anchors-cn.mjs` 44 页锚点 CLEAN、`check-bold-literal.mjs` CLEAN、`mintlify validate` 仅剩 .translation-state 状态文件既有无害告警
- 带 base 构建演练按 hub workflow 配方原样执行：`mintlify export --disable-openapi` → unzip → `pagefind --site dist` → `inject-theme.mjs` → `prefix-dist.mjs`（44 页 / 45938 引用加前缀），CI 构建段零改动即可上线

## 二次增量续跑（2026-12-22，本 run，用户 /continue ×2 触发）

背景：上次 run STATUS=done 后 workflow 收尾阶段失败（issue 线程「翻译中断 ⛔」回帖），sites.json upstreamSha 未推进（仍 `42a3497d`）。检查脚本据此重出 sync-changes.json（`42a3497d` → 上游新 head `d9f5a45b395f596a66cda82b8e61e053978149e6`，OVER_THRESHOLD=1）。

- **范围复核（上游仓库树对比实测）**：本轮 sync-changes.json 站点口径（`packages/coding-agent/docs/`）= 3 added + 31 changed + docs.json，文件集与 2026-12-21 已确认并执行完的分批方案（批次 1–6）完全一致；分支实况（已推进到 `8c9aa787`）的真实剩余增量只有 `8c9aa787` → `d9f5a45b` 之间 **providers.md 一处 Radius 段改写（+3/-1）**，docs.json 两点间零变化
- **不重开暂停的依据（RESUME 纪律）**：分批方案已获用户 `/reply 按推荐执行` 确认、批次 1–6 已 commit——OVER_THRESHOLD 暂停协议不针对已确认已执行的方案重开；2 行尾差按批次 3（参考组）同口径直接补译
- **补译内容**：providers.md Radius 段按上游 `d9f5a45b` 新文重写——模型选择顺序（恢复会话 → 保存的 `/model` → Radius 账户推荐模型）、目录缓存口径（缓存列表而非推荐、刷新失败回落内置默认）、自定义网关目录隔离与凭据显式配置提示（否则可能继承环境 `RADIUS_API_KEY`）；旧段（认证/离线启动缓存 + `models.json` 自定义网关继承 `radius.pi.dev` 目录）随之替换
- **removed**：站点口径 0 篇，无删除清单、无引用清理
- **验证（带 base 构建演练全绿）**：npm ci → `mintlify export --disable-openapi`（44 页）→ pagefind → inject-theme → prefix-dist（45938 引用）→ `verify-anchors-cn.mjs dist`（DOCS_BASE=/docs-cn/pi）CLEAN（注意：该脚本 DOCS_BASE 缺省残留他站前缀，不带 env 会假报 119 处跨页未命中）+ `check-bold-literal.mjs` CLEAN + `mintlify validate` 仅剩 .translation-state 既有无害告警；产物内新译文已核、旧文案无残留

## 三次增量续跑（2026-12-22，本 run，用户 /continue 触发）

背景：二次续跑 STATUS=done 后 workflow 收尾「产物校验」步误报（progress.md 图例行 ⬜ 被整文件 grep 误判为未完成项，issue #27 F1），基线仍未推进（`42a3497d`）；修复 adc1c4368 已合 master，过期 `blocked` 已换 `awaiting-continue`，用户 `/continue` 触发本 run。检查脚本重出 sync-changes.json（`42a3497d` → 上游新 head `14d98e6e82607ed83574badc76bfd1f91b005351`，OVER_THRESHOLD=1）。

- **范围复核（上游仓库树对比实测）**：本轮 sync-changes.json 站点口径（`packages/coding-agent/docs/`）= 31 changed + 3 added（models-configuration / subscriptions / nvidia-rtx-llama-cpp）+ removed 0，与 2026-12-21 已确认并执行完的分批方案（批次 1–6）文件集**完全一致**；真实剩余增量 `d9f5a45b`（分支已译点）→ `14d98e6e`（新目标）之间 docs 目录 **零变化**——上游该区间 9 commit / 117 文件变更全部落在 apps/roam、CHANGELOG、src、test，`packages/coding-agent/docs/` 0 diff，docs.json 0 diff
- **OVER_THRESHOLD 不重开暂停的依据**：文件集与已确认已执行方案一致且真实增量为 0（同 2026-12-22 二次续跑先例，第三次同形）
- **分支实况核验**：`git diff e8796402..HEAD -- pi-docs-cn/` = 0 行——分支站点内容与上次全绿验证点（e8796402：44 页 export、锚点/粗体/前缀 CLEAN、全站 0 个 404、主题切换器 21 项断言 PASS）逐字节一致；其后两 commit 仅 push 权限预检临时文件 `.push-preflight.yml`（加了又删，净零，未触站点内容）。零内容变更，无需重跑构建演练，既有验证结论直接适用
- **removed**：站点口径 0 篇（删除清单为空，无引用清理）
- **本 run 零翻译动作**：按 RESUME 纪律不重做已 commit 批次，仅刷新本进度文件并收官；STATUS=done，workflow 按 auto 合并 translate/pi → master
