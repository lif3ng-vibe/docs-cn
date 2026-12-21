# 合并后部署验证失败的 `/continue` 续跑——设计

日期：2026-12-17 ｜ 关联：lif3ng-vibe/docs-cn issue #19（`[sync] nimbus`）

## 问题

auto 模式在 STATUS=done 后自动合并 master、等部署验证。验证失败（hub deploy 红或镜像站非 200）时回帖叫用户评论 `/continue`，但该路径走不通，被三道门同时挡住：

1. **路由门**：自动合并步会 `--remove-label sync`（translate/design 同理），而 `/continue` 的模式判定靠 issue 当前标签 → 落进翻译表单解析器报「缺少文档站 URL」。
2. **关单门**：即使标签还在，parse 步会重跑 `check-upstream`，而基线已在收尾步推进 → `verdict=clean` → 直接关单「上游无变更」，部署根本没验证。
3. **合并标志门**：`MERGED=true` 是 run 内临时变量，新 run 里为空 → 「等部署上线」步被跳过。

## 方案

显式状态标签 + 标题路由 + 复用既有 compare-only 快车道（`mode=compare` 走的「跳过翻译、直入部署验证」路径）。

### 1. 新脚本 `scripts/ci-route-issue.mjs`

纯函数 `route({ event, label, comment, mode, title, issueLabels })` → `{ skip, syncMode, designMode, compareOnly }`，另带 CLI 入口按 GITHUB_ENV 格式打印。

- `issues`：label ∈ {translate, sync, design} 才不跳过；模式由 label 决定（不变）。
- `issue_comment`：评论去首尾空白后匹配 `/continue`、`/reply*`（容忍 MSYS 前缀 `C:/Program Files/Git/continue|reply`），否则跳过；模式由**标题前缀** `[sync]` / `[design]` 判定，`sync` / `design` 标签仅作后备。
- `workflow_dispatch`：模式 = mode（sync/design）‖ 标题前缀 ‖ 标签。
- `compareOnly` = mode==compare ‖ issueLabels 含 `awaiting-deploy`。

标题在开单时由表单/检查 CI 写死、不会被收尾步摘掉，是比标签更稳的路由依据。

### 2. 门禁步改造

`/continue|/reply` 与 `workflow_dispatch`：`gh issue view --json title,labels` 一次取回，喂脚本，输出追加 GITHUB_ENV。probe 前置、权限校验、ISSUE_NUMBER 空检查不动。

### 3. parse 步 sync 分支

slug 解析 + sites.json 校验后，`COMPARE_ONLY=true` 则跳过 `check-upstream` 直接退出（绕开关单门）。

### 4. 「等部署上线」步

- 成功收标签清单加 `awaiting-deploy`。
- 两条失败路径：`blocked` → `awaiting-deploy`（`blocked` 的语义是「死局，需改需求重开」，与「只差一次重新部署」不符）；前置幂等 `gh label create awaiting-deploy --force … || true`，防标签不存在时静默丢状态。
- 回帖改为真实可用指引：修好部署并 `gh workflow run deploy-pages.yml` 重新部署，确认 200 后评论 `/continue`——只重验证部署并打标签，不重跑翻译。sync 模式去掉不实的「对照登记已中止」（sync 无登记步）。

### 5. 头部状态契约注释

补 `awaiting-deploy`：已合并 master、部署验证未过，`/continue` 只重验证上线。

## 数据流

`/continue` → 门禁识别 `awaiting-deploy` → `COMPARE_ONLY=true` → checkout master → parse 只校验 slug → 跳过翻译各步（既有 compare-only 条件）→ compare-only 哨兵置 CLAUDE_CODE=0/STATUS=done → 等部署上线（跳过 deploy 轮询，直接验 URL，≤5 分钟）→ 200 → 收 `awaiting-deploy` 等标签、打 `synced`/`deployed` → translate 站继续对照登记。

## 错误处理

URL 仍非 200 → 再打 `awaiting-deploy` + 回帖（既有 `DEPLOY_WAIT_REPORTED` 防兜底重复回帖）→ job 红，与现状一致。`gh issue view` 失败 → 门禁 `set -e` 退出转红。

## 测试

`scripts/ci-route-issue.test.mjs`（`node --test`，`npm test` 已覆盖 `scripts/**/*.test.mjs`），先红后绿：

- issues：translate / sync / design / 其他标签跳过
- `/continue` + `[sync]` 标题 + 仅 `blocked`（#19 实况）→ sync 路由而非翻译解析器
- `/continue` + `awaiting-deploy` → compareOnly
- `/reply 按推荐` + `[design]` 标题 → design
- MSYS 前缀容忍；非命令评论跳过
- dispatch：compare / sync / design / run；mode=run + `awaiting-deploy` → compareOnly
- 后备：无标题前缀但 `sync` 标签 → sync

## 范围外

- nimbus 切真静态构建（issue #19 404 的构建侧原因）另行处理。
- issue #19 真机验证 = nimbus 部署成功 → 给 #19 打 `awaiting-deploy`（摘 `blocked`）→ `/continue` → `synced`。
