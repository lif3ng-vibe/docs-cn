# B9 锚点映射——design-managed-launch-binding.md（B9 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
上游 docs/design-managed-launch-binding.md（114 行英文，段落硬换行）为新增页：H1 `Design: bind a managed session to its launch project (#2620)` 落进 frontmatter title「设计：把托管会话绑定到其启动项目（#2620）」，H1 不在正文重复。结构 = 状态粗体段 1 段 + 7 个 ## 节（问题 1 段 + 3 项；已经成立的行为：2 列 × 7 行表；绑定 2 段 + 7 项规则 + 1 段；来源不明的交接 1 段 + 3 项 + 2 段；否决备选 4 项；不变量 #16 1 段；遗留开放项 2 项），全部逐段完整翻译，无跳段、无删行。
本页自锚链接 0 处。站内出链 0 处（#2620、#1979、#2005、#2680、#2705、#959、#678、#564、#394 均为行文提及的 issue 号，无链接）；清单外目标 0 处，外链 0 处。
术语：托管启动（managed launch）、托管工作流（managed workstream → 工作流（workstream））、挂接（attach）、失败即拒绝（fail-closed / fail closed）、交接（handoff）、会话感知桥（session-aware bridge）、无会话桥（session-less bridge，译作「无会话桥」）不变量语境保留编号；`ai-memory run`、`memory_handoff_begin`、`_meta["x-codex-turn-metadata"].session_id`、`tools/call`、`[handoff] claim_on_session_start = false`、`[recall] default_global`、`[routing] mid_session = "sticky"`、`handoffs.scope_inferred`、`--project NAME`、`--project-id`、`/clear`、`AI_MEMORY_RUN_ID`、`state = 'open'`、`cwd`、V129、`release/3.8`、Codex 0.179.0、OpenCode 2 均不译。
粗体闭合红线核对：状态句按红线改写为「**状态：已在 `release/3.8` 实施**。还有两部分保持开放，列在文末」——句号移出粗体；正文其余粗体仅此 1 处，无 `**……。**后文` 违规。

## Problem | 问题 | 问题
## What already worked | 已经成立的行为 | 已经成立的行为
## Binding | 绑定 | 绑定
## Handoffs of uncertain origin | 来源不明的交接 | 来源不明的交接
## Alternatives rejected | 否决的备选方案 | 否决的备选方案
## Invariant #16 | 不变量 #16 | 不变量-16
## Left open | 遗留开放项 | 遗留开放项
