# B9 锚点映射——design-rules-promotion.md（B9 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 按成品页实测提取，标题内行内代码反引号被去除）。
上游 docs/design-rules-promotion.md（206 行英文，段落硬换行）为新增页：H1 `Design: Promoting Memory into Governed AGENTS.md Rules` 落进 frontmatter title「设计：把记忆提升为受治理的 AGENTS.md 规则」，H1 不在正文重复。结构 = 页首斜体 2 段（跨项目指引 + 状态）+ 9 个 ## 节（§1 2 段；§2 引言 + 4 项列表 + 结论段；§3 6 行两层级表 + 默认段；§4 引言 + 4 项编号 + 收束段；§5 4 项列表；§6 2 段 + 命令表面 5 项列表 + 保证 4 项列表 + 收束段；§7 引言 + 5 项列表；§8 两组粗体引导列表（2.1 六项／以后三项）；§9 4 项编号 + 维护者解决斜体段）+ `---` 分节横线 + ### 来源 5 条链接，全部逐段完整翻译，无跳段、无删行；无代码块、无 mermaid 图。
本页自锚链接 0 处（§N 为行文编号引用）。站内出链 3 处：`docs/design-cross-project-profile.md` → `/design-cross-project-profile/`、`docs/research-ecc.md` ×2 → `/research-ecc/`（均为既有落地 slug，沿用现网 design-memory-aging.md 的「[`文件名`](/slug/)」行内代码链接样式）；### 来源 4 条外部链接保留绝对 URL（code.claude.com / alexdunlop.com / betterclaw.io / agentlint.app）。
术语：提升（promotion）／降级（demote）、受治理（governed）、减法式（subtractive）、预算（budget）／槽位（slot）、检索知识（retrieval knowledge）、祈使（imperative）、可证伪（falsifiable）、宽泛适用（broad applicability）、紧凑（compact）、逐出（evict）／接纳（admit）、准入控制（admission-controlled）、硬预算、衰减（decay）、显著度（salience）、坑点（gotcha）、护栏（guardrail）、出处（provenance）／尾注（trailer）、轻推（nudge）、待写入（pending-writes）、评测门控（eval-gated）、暂存（staged）、命令面（command surface，对齐现网 architecture.md「CLI 子命令面」）、写入面、候选信号、上下文腐烂（context rot）／迷失在中部（lost in the middle）、遵循度（adherence）、画像（profile）、原语（primitive）；`rule_suggestion`/`memory_query`/`rules recommend`/`rules approve`/`rules edit`/`rules remove`/`rules list`/`ai-memory rules …`/`--all`/`routing_snippet`/`ai_memory_core::routing_snippet`/`<!-- ai-memory:start -->`/`<!-- ai-memory:end -->`/`<!-- ai-memory: promoted rules (managed) -->`/`[rules_promotion] enabled`/`max_promoted`/`min_confidence`/`recommend_hint`/`auto_apply`/`kind: rule`/`contradicts`/`_rules/`/`@path`/`CLAUDE.md`/`AGENTS.md`/`<id>`/`<最低分>`（译文内占位）等符号、命令与配置键不译；#（无 issue 号引用）、2.0/2.1/2.2、2026、glob、Cursor、SQLite、Caddy/nginx（示例专名）、ECC、MCP、CLI、top-N、`confidence × breadth × recency-of-use` 公式不译；「tmp+rename」保留。
粗体闭合红线核对：§1 「**「记忆是未经评审的上下文，不是可执行策略。把被接受的知识提升进受治理的项目文档。」**」整句在粗体内、闭合 ** 后接空格再接 ai-memory（合法）；§3 表头「**受治理规则**（AGENTS.md）」「**检索知识**（默认）」闭合后接全角括号（合法）；「**默认是检索。** 一条记忆可以是……」闭合后接半角空格（合法）；§4 「**宽泛适用。**」「**祈使且可证伪。**」「**持久且高置信。**」「**紧凑。**」闭合后接半角空格（合法）；§5 「**硬预算。**」「**逐出以接纳，但由用户选择。**」「**衰减只降排名，绝不移除。**」「**绝不在热路径上写。**」闭合后接半角空格（合法）；§6 「这个特性**不**自己编辑」闭合前后均为汉字（合法）、「**命令面**（CLI，……）：」闭合后接全角括号（合法）、「**`ai-memory rules recommend`**：只读。」等命令粗体闭合后接全角冒号（合法）、「**保证：**」闭合后接全角冒号（合法）、「**一个托管的、定界的块。** 该块复用……」闭合后接半角空格（合法）、「**绝不**被触碰」闭合前后均为汉字（合法）、「**逐条规则的出处（provenance）。**」「**推荐由用户拉取。**」「**完全可逆。**」闭合后接空格（合法）；§8 「**2.1（本特性）：**」「**以后（明确不在 2.1 内）：**」闭合后接全角冒号（合法）、「**只**由 `approve`/`edit`/`remove` 写入」闭合前为汉字（合法）；无 `**……。**后文` 违规。

## 1. The idea, and the trap | 1. 想法与陷阱 | 1-想法与陷阱
## 2. Why the budget is real (not a preference) | 2. 为什么预算是真实的（不是偏好） | 2-为什么预算是真实的不是偏好
## 3. Two tiers, one clear boundary | 3. 两个层级，一条清晰边界 | 3-两个层级一条清晰边界
## 4. What clears the bar for promotion | 4. 什么能越过提升的门槛 | 4-什么能越过提升的门槛
## 5. Anti-bloat by mechanism, not discipline | 5. 用机制防膨胀，而不是靠纪律 | 5-用机制防膨胀而不是靠纪律
## 6. Command-driven, never auto-editing (maintainer's call, and the right one) | 6. 命令驱动，绝不自动编辑（维护者的判断，而且是正确的） | 6-命令驱动绝不自动编辑维护者的判断而且是正确的
## 7. Reusing what already exists | 7. 复用已有的东西 | 7-复用已有的东西
## 8. Proposed 2.1 scope vs later | 8. 拟议 2.1 范围与更晚 | 8-拟议-21-范围与更晚
## 9. Open questions (for maintainer input before coding) | 9. 开放问题（写代码之前请维护者定夺） | 9-开放问题写代码之前请维护者定夺
### Sources | 来源 | 来源
