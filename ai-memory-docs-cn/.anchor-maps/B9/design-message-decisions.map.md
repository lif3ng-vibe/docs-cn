# B9 锚点映射——design-message-decisions.md（B9 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 按成品页实测提取，`3.1` 类小数点被去除为 `31`）。
上游 docs/design-message-decisions.md（416 行英文，段落硬换行）为新增页：H1 `Design proposal: decision requests and replies on cross-project messages (#1281)` 落进 frontmatter title「设计提案：跨项目消息上的决策请求与回复（#1281）」，H1 不在正文重复。结构 = 状态粗体段 1 段 + 引言 1 段 + 10 个 ## 节（现状 3 列 × 8 行长表；提案含 7 个 ###（3.1–3.7）：3.1 字段表 3 列 × 4 行 + SQL 块 + 段、3.2 列表 4 项 + 能力表 4 列 × 4 行 + 2 段、3.3 编号 5 步 + 2 段 + 状态表 3 列 × 5 行 + 1 段、3.4 id 表 3 列 × 4 行 + 5 项列表、3.5 工具表 2 列 × 4 行 + 2 段 + 拒绝表 4 列 × 8 行 + 上限段、3.6 编号 4 步 + 2 段、3.7 2 段 + sh 代码块；不变量 3 项粗体；信任与安全含 1 个 blockquote 通知 + 5 个粗体小节 + 清单表 2 列 × 5 行；兼容性 4 项；测试 11 项编号；PR 计划表 3 列 × 3 行；备选 6 项；维护者决策 Q1–Q8），全部逐段完整翻译，无跳段、无删行；SQL/sh 代码块与 SQL 注释原样保留。
本页自锚链接 0 处。站内出链 3 处：[managed-workstreams.md](managed-workstreams.md) → `/managed-workstreams/`（落地页）；[companion-crates.md](companion-crates.md) → `/companion-crates/`；[security-boundaries.md](security-boundaries.md) → `/security-boundaries/`；issue #1281 两条（issue 与 issuecomment）维持上游 GitHub 绝对链接，#708/#1008 为行内代码/裸写保留；`docs/security.md`、`docs/users.md`、`docs/admission-webhooks.md`、`docs/agent-messaging.md`、`docs/usage.md`、`docs/ARCHITECTURE.md` 上游均为行内代码/裸路径，按原文保留、不做链接。
术语：行为者（actor）、授权（grant）、归因（attribution）、评测门无涉、压缩（compaction）、准入（admission）、编排器（orchestrator，超出术语表新增）、守卫（guard）、失效安全（fail safe，超出术语表新增译名）、回合检查点无涉；`decision`/`reply_to`/`choice`/`work_id`/`answer_rule`/`may_answer_root`、`Capability::AnswerRootDecision`/`Capability::Admin`、`AuthLevel::Root`/`AuthLevel::authorize`、`ProjectAccess::Read/Write`、`OwnerFilter`、`ScopeResolver`、`WriteCmd::ReplyToMessage`、`MessagePop`/`MessageSend`、`StoreError::DataSchemaAhead`/`MemoryError::MalformedRecord`、`pending`/`claimed`/`cancelled`、`already_answered`/`question_cancelled`/`invalid_reply`/`invalid_decision`/`missing_recipient`/`not_found`/`answer_rule`/`inbox_full`、`security_notice`/`decision_notice`/`UNTRUSTED_DECISION_NOTICE`、`memory_message_send/list/pop/cancel`、`memory_write_page`/`memory_briefing`/`memory_restore_page`、`x-memory-actor-session-id`、`AI_MEMORY_WORKSTREAM_ID`/`AI_MEMORY_RUN_ID`、`MAX_PENDING_INBOX_MESSAGES`、`deny_unknown_fields`、V64/V69/V80/V81 迁移号、`agent_messages` 表与 `idx_agent_messages_*` 索引、`from_*`/`to_*`/`from_owner_user` 等符号不译；Root bearer、OIDC、stdio、CSRF、UUID v7、CRUD 无、CodeBuddy、tokio 不译；restricted/read/write 授权级别保留英文。
粗体闭合红线核对：状态句「**状态：开放的设计提案，未实现，未分配发行版。** issue ……」按红线改写为「**状态：开放的设计提案，未实现，未分配发行版**。issue ……」（句号移出粗体）；问题列表粗体（「**没有关联**。」「**没有结构化的问题**。」「**没有作答规则**。」「**没有安全的取回路径**。」）句号保留在粗体内、闭合后无紧跟正文，不触红线；不变量列表「**#2、#3、#4。**」等闭合后无紧跟正文；信任与安全粗体小节（「**围栏。**」「**出处规则。**」「**提示注入。**」「**Companion。**」「**安全清单**（……）：」）括注移出粗体；第 10 节推荐项（上游 `**Recommended: (c).** It binds…`）改写为「**推荐：(c)。** 它以……」——句号保留在粗体内，闭合 ** 后为半角空格而非正文，按 commonmark 右侧斜侧规则可渲染，不属 `**……。**后文` 红线形态；其余粗体句读均在闭合 ** 之外，无 `**……。**后文` 违规。

## 1. Problem | 1. 问题 | 1-问题
## 2. Current state | 2. 现状 | 2-现状
## 3. Proposal | 3. 提案 | 3-提案
### 3.1 Fields and schema | 3.1 字段与 schema | 31-字段与-schema
### 3.2 Who can ask and who can answer | 3.2 谁能问、谁能答 | 32-谁能问谁能答
### 3.3 The reply: one writer transaction | 3.3 回复：一个写入器事务 | 33-回复一个写入器事务
### 3.4 Work binding: the reply goes to the work that asked | 3.4 工作绑定：回复去往提问的那份工作 | 34-工作绑定回复去往提问的那份工作
### 3.5 Tool surface, errors and caps | 3.5 工具表面、错误与上限 | 35-工具表面错误与上限
### 3.6 Waiting for the answer: poll, do not block | 3.6 等待答案：轮询，不阻塞 | 36-等待答案轮询不阻塞
### 3.7 The decision project: grants, no operator mailbox | 3.7 决策项目：授权，不要操作者邮箱 | 37-决策项目授权不要操作者邮箱
## 4. Invariants | 4. 不变量 | 4-不变量
## 5. Trust and security | 5. 信任与安全 | 5-信任与安全
## 6. Compatibility | 6. 兼容性 | 6-兼容性
## 7. Tests | 7. 测试 | 7-测试
## 8. Pull request plan | 8. PR 计划 | 8-pr-计划
## 9. Alternatives | 9. 备选方案 | 9-备选方案
## 10. Decisions for the maintainer | 10. 留给维护者的决策 | 10-留给维护者的决策
