# B9 锚点映射——design-cross-project-profile.md（B9 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 按成品页实测提取，`5.1` 类小数点被去除为 `51`）。
上游 docs/design-cross-project-profile.md（349 行英文，段落硬换行）为新增页：H1 `Design: the cross-project profile` 落进 frontmatter title「设计：跨项目画像（profile）」，H1 不在正文重复。结构 = 状态斜体段 1 段 + 11 个 ## 节（第 5 节含 4 个 ### 5.1–5.4：采收 3 项编号列表、收敛 2 组条件列表、存储 1 个路径代码块 + 4 段、交付 4 项粗体列表；第 3 节借来的 7 项粗体列表；第 7 节 2 个 TOML 代码块；第 9 节 7 项列表；第 11 节 3 项编号 + 2 段），全部逐段完整翻译，无跳段、无删行；TOML 注释保留英文原文、路径代码块与 ASCII 对齐保留。
本页自锚链接 0 处。站内出链 1 处：[`cross-project-profile.md`](cross-project-profile.md) → `/cross-project-profile/`（落地页）；`docs/design-rules-promotion.md`（两处，含 §2）与 `docs/design-per-project-authz.md` 上游均为行内代码指名，按原文保留为行内代码、不做链接；gist.github.com URL（OptChat/UniiChat）保持原样；RFC #1000、#1148 为行内代码/裸写保留。
术语：画像（profile）、智能体外壳（harness）、交接（handoff）、取代（supersession）、采收（harvest）、归因（attribution）、净化器（sanitizer）、捕获排除（capture exclusion）、整编（consolidation）、压缩无涉；`_global`/`_profile`/`_profile.<user id>`/`default/_global`、`[profile]` 各键（`enabled`/`share`/`min_projects`/`inject_on_session_start`/`digest_max_bytes`/`baseline_max_bytes`/`apply_max_lines`/`llm`/`contribute`/`consume`）、`profile_candidates`/`profile_entry_ledger`/`generated_by: profile-harvest`/`generated_sha`/`applies_to`/`enforced_by`/`kind: preference` 等 frontmatter 键、`memory_query`/`memory_read_page`/`memory_write_page`/`memory_delete_page`/`global_scope_hits`、`ai-memory profile status|list|show|forget|review|rebuild|apply`、`--dry-run`/`--remove`/`--target`、`GET /admin/profile/apply`/`/admin/read-page`/`/admin/delete-page`、`AI_MEMORY_PROFILE__<KEY>`、`distinguishes_operators`、`place()`、`Wiki::write_page`、`AGENTS.md`/`CLAUDE.md`/`.ai-memory.toml`/`config.toml`、`profile/<category>/<slug>.md`、`Cargo.toml`/`package.json`/`pyproject.toml`/`go.mod` 等路径与键不译；OptChat/UniiChat/Victor Taelin/zoom、UTF-8、sha256、JSON schema、SessionStart/`session:<id>`/`page:<path>`、curated（保留英文）、NDA、baseline 不译；「user-authored」译为「出自用户的」。
粗体闭合红线核对：借来的列表粗体（「**用户自己的话排第一。**」「**最新的裁定获胜。**」「**固定字节预算、稳定渲染。**」「**已成定局的行不折腾。**」「**Zoom。**」「**给摘要者的上下文，它绝不服从。**」「**行动前先 Zoom。**」）句号保留在粗体内、闭合后无紧跟正文，不触红线；交付列表粗体（「**SessionStart 摘要。**」「**新项目基线。**」「**查询并集。**」「**`ai-memory profile apply`。**」）同样闭合后无紧跟正文；修订列表粗体（「**摘要位置。**」「**佐证引发的折腾。**」「**平方级分组。**」）同上；第 1 节「The **profile** fills that gap」按红线改写为「**画像**（profile）填补这个缺口」（括注移出粗体，避免闭合 ** 前全角右括号、后紧跟文字的非法形态）；全页无 `**……。**后文` 违规。

## 1. The problem | 1. 问题 | 1-问题
## 2. Doctrine: memory as the fallback, rules as the override | 2. 原则：记忆兜底，规则覆盖 | 2-原则记忆兜底规则覆盖
## 3. What we borrowed from OptChat, and what we did not | 3. 从 OptChat 借了什么、没借什么 | 3-从-optchat-借了什么没借什么
## 4. Where the profile lives | 4. 画像住在哪里 | 4-画像住在哪里
## 5. Pipeline | 5. 管线 | 5-管线
### 5.1 Harvest (per project, zero-LLM) | 5.1 采收（逐项目，零 LLM） | 51-采收逐项目零-llm
### 5.2 Converge | 5.2 收敛 | 52-收敛
### 5.3 Store | 5.3 存储 | 53-存储
### 5.4 Deliver | 5.4 交付 | 54-交付
## 6. Using an LLM when one is configured | 6. 配置了 LLM 时如何使用 | 6-配置了-llm-时如何使用
## 7. Configuration | 7. 配置 | 7-配置
## 8. Commands | 8. 命令 | 8-命令
## 9. Security boundaries | 9. 安全边界 | 9-安全边界
## 10. Out of scope | 10. 范围之外 | 10-范围之外
## 11. Revision 2026-10-08: UniiChat lessons | 11. 2026-10-08 修订：UniiChat 的教训 | 11-2026-10-08-修订uniichat-的教训
