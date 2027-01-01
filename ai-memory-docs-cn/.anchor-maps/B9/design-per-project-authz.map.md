# B9 锚点映射——design-per-project-authz.md（B9 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 按成品页实测提取，标题内行内代码反引号被去除、`/` 前后空格各转一个 `-`）。
上游 docs/design-per-project-authz.md（365 行英文，段落硬换行）为新增页：H1 `Design proposal: per-project authorization for multi-user servers (#708)` 落进 frontmatter title「设计提案：多用户服务器的按项目授权（#708）」，H1 不在正文重复。结构 = 实现状态粗体段 + 7 项列表 + 1 段 + 原始状态粗体段 + 13 个 ## 节（提议模型含 7 个 ### 与 2 个 SQL 代码块；开放问题 4 项编号；Workspace 授权含 1 个 SQL 块 + 4 项粗体列表 + 1 段；路径键坐标 7 项编号列表——上游第 3/6/7 项内含多句长段——全部逐段完整翻译，无跳段、无删行；末尾孤立段「Paths stay lexically normalised…」保留为尾段）。
本页自锚链接 0 处。站内出链 0 处：GHSA-7qj3-7wqw-m5w6（安全公告 id）、#708/#678/#925/#1033/#2444、`docs/*` 无、上游无 markdown 站内链接，全部按原文保留。
术语：授权（grant）、收口点（choke point）、失败即拒绝（fail-closed）、认证阶梯（auth ladder）、画像（profile，跨项目语境）、交接（handoff）、交接接力棒（baton）、出处（provenance）、整编（consolidation）、智能体外壳无涉；`project_grants`/`workspace_grants`/`access_mode`/`projects.identity`/`identity_source`/`created_by`/`audit_log` 等表列、`authorize_project`/`resolve_project_authz`/`with_project_authz`/`authorize_scope_for`/`read_workspace_grant`/`readable_repository_sql`/`authors_without_grant`/`ProjectAuthz::authorize`/`set_project_access`/`resolve_project_by_identity`/`styled_key`/`path_style_name`/`accept_wire_identity`/`page_evidence_counts` 等符号、`AuthLevel`/`Capability` 各变体、`AuthzError::Forbidden`、`IdentityStyle` 各取值、`IdentityKey`/`ActorContext`/`OwnerFilter`/`ScopeResolver`、V68/V69/V70/V76/V115 迁移号、`repository_identity::styled_key` 等路径、`[auth] new_projects_restricted`/`AI_MEMORY_HOME`/`route_*`/`_profile.<user_id>`/`_profile.%`/`_meta.md`/`.ai-memory.toml` 等配置与键、`memory_query(global=true)`/`memory_recent`/`ai-memory project access`/`ai-memory user grant|revoke|grants`/`doctor`/`reindex`/`hook` 等 CLI/MCP 名、SessionStart、GHSA-7qj3-7wqw-m5w6、`WITHOUT ROWID`、git2/fs::canonicalize 不译；slice/Phase/forge/worktree/basename/oidc/stdio/loopback/DDL 无保留英文。
粗体闭合红线核对：「**实现状态。**」「**原始状态：待评审提案，未实现。**」改为「**实现状态**。」「**原始状态：待评审提案，未实现**。」（句号移出粗体）；「**实现状态**。Slice 2 与 slice 3 已落地。」句号在粗体闭合外；「**实现状态。**」原文句号在粗体内，中文按红线移出；实现状态列表粗体（「**创建者。**」「**每个表面都选择加入。」「**读形状的变更需要 write。」「**无作用域读**（……）」「**裸 id 入口**（……）」「**管理表面**，仅 root：」「**捕获**进……」）句读均在闭合 ** 之外；提议模型「**项目授权（grant）**」括注在粗体内收尾、后接逗号——已改写为「**项目授权（grant）**，以……」不触红线；Workspace 授权列表粗体（「**按项目自己的 workspace join。」「**绝不触及私有 `_profile.<user_id>` 作用域。」「**不写保留的共享作用域。」「**按名索求。**」）闭合后无紧跟正文或句读在外；裁决段「**裁决（已解决）：** 这在 2.5.0 里**始终开启**，不以旗标门控。」句读在闭合 ** 之外；无 `**……。**后文` 违规。

## Problem | 问题 | 问题
## Current model (what exists today) | 现行模型（今天存在的） | 现行模型今天存在的
## Proposed model | 提议模型 | 提议模型
### Grant levels | 授权级别 | 授权级别
### Schema (new migration, next free V on `release/2.5`) | Schema（新迁移，`release/2.5` 上下一个空闲 V） | schema新迁移release25-上下一个空闲-v
### Enforcement points (fail closed) | 执行点（失败即拒绝） | 执行点失败即拒绝
### Enforcement gaps beyond the choke point (must close before enforcing) | 收口点之外的执行缺口（强制执行前必须关闭） | 收口点之外的执行缺口强制执行前必须关闭
### Ship inert, distinguish compatibility gaps from store failures | 以惰性方式交付，区分兼容性缺口与存储故障 | 以惰性方式交付区分兼容性缺口与存储故障
### Management surface (root-only, `/admin/*`) | 管理表面（仅 root，`/admin/*`） | 管理表面仅-rootadmin
### Migration / rollout | 迁移 / 推广 | 迁移--推广
## Open questions for review | 待评审的开放问题 | 待评审的开放问题
## Workspace grants (#2444) | Workspace 授权（#2444） | workspace-授权2444
## Non-goals (v1) | 非目标（v1） | 非目标v1
## Verification plan (when approved) | 验证计划（批准后） | 验证计划批准后
## Identity routing (slice 4, #925 — resolved: always-on) | 身份路由（slice 4，#925——已裁决：始终开启） | 身份路由slice-4925已裁决始终开启
## Path-keyed coordinates (#1033 — staged) | 路径键坐标（#1033——分阶段） | 路径键坐标1033分阶段
