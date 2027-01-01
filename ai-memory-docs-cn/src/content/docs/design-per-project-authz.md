---
title: "设计提案：多用户服务器的按项目授权（#708）"
description: "以显式的、增量的按项目授权（grant）与项目 `access_mode` 为共享服务器补上授权维度：默认开放、声明受限才拒绝，收口点加 SQL 内过滤与裸 id 入口检查共同封闭缺口。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/design-per-project-authz.md"
---


**实现状态**。Slice 2 与 slice 3 已落地。Slice 2 是惰性的 V68 schema（`project_grants` + `projects.access_mode`，默认 `open`）与 `authorize_project` 收口点（choke point）（`ai-memory-store/src/project_authz.rs`），接进 `ScopeResolver` 的读/写解析与写入器行为者。Slice 3 让 `restricted` 端到端安全：

- **创建者。** V69 增加 `projects.created_by`，当数据库用户的调用创建项目时设置；`resolve_project_authz` 由它派生 `is_creator`。早于 V69 的项目没有它，一旦受限就只准入 root 与授权持有者。
- **每个表面都选择加入。** MCP 工具、`/api/v1`、web 页面、钩子路由与捕获为每个数据库用户附带 `ScopeResolver::with_project_authz`（或其自由函数形式 `authorize_scope_for`）。Root 与没有数据库用户的安装什么都不附带、行为如前。
- **读形状的变更需要 write。** 接收读形状参数但会变更的工具（delete、feedback、sweep、lint、auto-improve、handoff 接受与取消、message pop 与 cancel、一条消息的接收方）在 `ProjectAccess::Write` 解析。
- **无作用域读**（搜索、列表、图与 workspace 总览）在 SQL 里、`LIMIT` 之前用收口点同一规则过滤；全局偏好作用域保持人人可读。
- **裸 id 入口**（托管运行、工作流（workstream）、会话作用域整编）把 id 解析到其项目并对其授权。
- **管理表面**，仅 root：`ai-memory project access`、`ai-memory user grant|revoke|grants`、`ai-memory project grants`，以及对应的 `/admin` 路由；每次变更都记入 `audit_log`。访问模式转换用 `set_project_access` 携带旧模式、新模式、作用域与操作者，与变更在同一个事务里提交。重复当前模式不产生审计行。`[auth] new_projects_restricted` 让新项目以 `restricted` 起步。
- **捕获**进作者无权写入的项目会被丢弃并计数（`dropped_unauthorized`），绝不重试。

按项目管理员仍不在范围内：授予、撤销与限制是 root 独有的。以下各节是原始设计过程，保留作为规格。

**原始状态：待评审提案，未实现**。这是在任何代码落地之前、在 #708 上承诺的设计过程。它改变一条安全边界，因此刻意与实现分开。

## 问题

在多用户服务器上（存在 DB 用户，或配置了受信任身份代理，即 `deployment_distinguishes_operators()` 为真的情形），DB 用户 token 把写入归因到该用户，却**不**限定该用户可以读或写哪些项目。任何已认证的非 root 调用方都能解析任何 `(workspace, project)` 并读或写它。归因存在；授权不存在。`/admin/*` 已经仅 root，`OwnerFilter` 按操作者隔离*交接*，但页面/观察/搜索只按项目划界，从不按用户。

这对默认姿态（环回、单操作者）没问题，也是它没有咬到单用户安装的原因。对托管多个团队的共享服务器，它是真实的缺口。

## 现行模型（今天存在的）

- **认证阶梯**（auth ladder，`ai-memory-core::actor`）：`AuthLevel` = `Anonymous` / `User` / `Root`；`Capability` = `Admin` / `UserManagement` / `NormalRead` / `NormalWrite` / `SkipAdmissionChain`。`authorize(capability, distinguishes_operators)` 门控它们。`NormalRead`/`NormalWrite` 目前授予所有人（无项目维度）。
- **身份**：`IdentityKey`（存储键形式 `user:alice`、`oidc:…`）；`ActorContext` 携带解析出的用户。DB 用户住在 `users` 表里（token 哈希认证）。
- **作用域**：`ScopeResolver` 解析 `(workspace_id, project_id)`；读使用不创建查找，作用域缺失时失败即拒绝（fail-closed）。`OwnerFilter`（页面共享、接力棒自有）只作用于交接；不变量 #16 禁止它变成页面读过滤器。

## 提议模型

引入显式的、增量的**项目授权（grant）**，以 `(user, workspace, project, level)` 为键。只有当项目*声明*自己受访问控制时才默认拒绝，因此既有的开放部署不会在升级时被静默锁出。

### 授权级别

`read`（在该项目里查询/读页面/观察/状态/简报）与 `write`（以上全部 + write_page/整编/交接/消息/删除）。`admin` 保持今天的全局/root（项目管理员不在 v1 范围内）。

### Schema（新迁移，`release/2.5` 上下一个空闲 V）

```sql
CREATE TABLE project_grants (
    workspace_id BLOB NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    project_id   BLOB NOT NULL REFERENCES projects(id)   ON DELETE CASCADE,
    user_id      BLOB NOT NULL REFERENCES users(id)      ON DELETE CASCADE,
    level        TEXT NOT NULL CHECK (level IN ('read','write')),
    granted_by   BLOB REFERENCES users(id) ON DELETE SET NULL,
    granted_at   INTEGER NOT NULL,
    PRIMARY KEY (workspace_id, project_id, user_id)
) WITHOUT ROWID;
```

一个逐项目的旗标决定是否强制：项目行增加 `access_mode TEXT CHECK (access_mode IN ('open','restricted')) DEFAULT 'open'`。`open` = 今天的行为（任何已认证用户）。`restricted` = 只有 root、项目创建者与持有匹配授权的用户。

### 执行点（失败即拒绝）

单一收口点 `authorize_project(actor, ws, proj, need: read|write)`，被以下各方查询：
- `ScopeResolver` 的读/写解析（每条 MCP/API/web 路径已经汇流的唯一一处），以及
- 写入器行为者，作为破坏性操作的纵深防御。

`open` 项目 → 允许（现行行为）。`restricted` → 允许 root；写入需要 `write` 授权、读取需要 `read`/`write` 授权；否则 `AuthzError::Forbidden`。匿名在任何受限项目上被拒绝。这**不得**重新引入不变量 #16 的隐患：授权门是返回允许/拒绝的*授权*检查，不是页面行上的 `OwnerFilter`。持有授权的团队看到的仍是同一批共享页面：授权门挡的是进入项目的资格，不是项目内行的可见性。

### 收口点之外的执行缺口（强制执行前必须关闭）

作用域解析处单一的 `authorize_project` 收口点**必要但不充分**：两类读从不解析单一 `(workspace, project)` 作用域，因此完全绕过这道门。两者都必须处理，否则 `restricted` 项目泄漏。

1. **无作用域 / 跨项目读。** `memory_query(global=true)`、全局 `memory_recent` 与跨项目 web 搜索扇出到每个项目且从不调用作用域解析器，因此永远到不了 `authorize_project`。它们必须在 SQL 里、`LIMIT` **之前**按调用方可读项目过滤**结果集**，而不是之后。对物化页面做后置过滤仍会泄漏调用方不可读项目里命中的*存在与计数*（并可能在限额下饿死可见结果）。具体地：把候选行与 `project_grants`（+ `access_mode='open'` + 创建者 + root）join，并在同一条排序与限量的查询里应用谓词。无授权的调用方看到的恰好是开放项目，与今天一样。
2. **裸 id 入口。** 若干路径直接接收 `session_id` / `run_id` / `page_id` 并*从行里*解析其项目，按构造就绕过作用域解析：按会话 id 整编、托管运行路由、SessionStart 交接交付，以及 `ReaderPool::page_evidence_counts(page_ids)`。每个都必须把 id 解析 → 其 `(workspace, project)`，然后在返回内容之前调用 `authorize_project`；未授权的 id 是 `NotFound`/`Forbidden`，绝不是静默读取。对照这条规则审计每个接受裸 id 的入口；一个新的、悄悄跳过它的入口会在所有作用域测试仍然通过的情况下重新打开这个洞。

结构性执行（推荐）：把无守卫的查找设为 crate 私有，让编译器强制新的调用点走带守卫的解析器 + `authorize_project`，与 `ScopeResolver` 已经汇流作用域访问的方式相同。

### 以惰性方式交付，区分兼容性缺口与存储故障

该特性在操作者选择加入之前必须是空操作，且不得把解析缺口变成锁出（#678 的死路教训：未解析的指针意味着降级，不是拒绝）。具体地：空的 `project_grants` 表加 `access_mode DEFAULT 'open'` 意味着每个既有项目保持开放；对一个**零授权**的项目启用 `restricted` 仍准入 root 与项目创建者（绝不会「被锁在自己的数据外」）；未知的项目或访问模式 token 保持兼容、按 `open` 读取；单用户 / 环回（`distinguishes_operators()` 为假）完全跳过这道门。然而一旦存在受限项目，读取其行或授权时的 SQL/存储故障就会传播并拒绝请求，而不是打开项目。迁移在存储服务请求之前完成，因此缺失的授权表是存储故障，不是兼容状态。强制执行同时以「服务器区分操作者**与**特定项目为 `restricted`」为门。

### 管理表面（仅 root，`/admin/*`）

`ai-memory user grant --user alice --workspace w --project p --level write` 与 `… revoke …`，外加 `ai-memory project access --workspace w --project p --mode restricted|open`。`/admin/projects/*` 与 `/admin/users/*` 下的 REST，仿照既有 admin 路由。

### 迁移 / 推广

增量：每个既有项目默认 `access_mode='open'`，升级对现行部署毫无变化。操作者显式把一个项目选入 `restricted`，然后授予用户。单用户/环回不受影响（无 DB 用户 → `distinguishes_operators()` 为假 → 门是空操作）。

## 待评审的开放问题

1. **多用户服务器上新项目的默认**：保持 `open`（最小意外）还是对创建者 `restricted`（默认安全）？提案：`open`，配服务器配置 `[auth] new_projects_restricted = true` 来翻转，于是默认安全可用而不破坏常见情形。
2. **全局作用域（`_global`）**：对所有已认证用户读开放（它是共享偏好上下文），永不受限。写它需要 root 或对它的显式 `write` 授权（GHSA-7qj3-7wqw-m5w6）：那里的开放写入会抵达每个用户的读取，包括受限项目。
3. **与跨项目消息（V64）的交互**：`restricted` 的接收方邮箱应要求发送方持有接收方项目的 `write` 授权，否则消息被拒；否则授权可经邮箱绕过。这把 #708 与消息特性系在一起，也是它必须被设计而不是事后补上的原因。
4. **交接 `OwnerFilter`**：不变；授权与所有者接力棒正交。
## Workspace 授权（#2444）

一个在 workspace 的每个项目上都工作的团队，原本需要每个项目一份授权、且以后每新建一个项目都要再授一次。V115 增加 `workspace_grants`，每个 `(workspace, user)` 一行，同样的 `read`/`write` 级别：

```sql
CREATE TABLE workspace_grants (
    workspace_id BLOB NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    user_id      BLOB NOT NULL REFERENCES users(id)      ON DELETE CASCADE,
    level        TEXT NOT NULL CHECK (level IN ('read','write')),
    granted_by   BLOB REFERENCES users(id) ON DELETE SET NULL,
    granted_at   INTEGER NOT NULL,
    PRIMARY KEY (workspace_id, user_id)
) WITHOUT ROWID;
```

既有收口点把它作为第二个输入。`resolve` 为 `restricted` 项目读它，`ProjectAuthz::authorize` 取项目授权与 workspace 授权中较高的一个；`readable_repository_sql` 准入被授予 workspace 的项目，使搜索一致。四个决策：

- **按项目自己的 workspace join。** `read_workspace_grant` join `projects.workspace_id`，还要求调用方的 workspace id 匹配，因此被授予的 workspace id 配上外来项目 id 什么也准入不了。被挪到另一个 workspace 的项目归入那个 workspace 的授权。
- **绝不触及私有 `_profile.<user_id>` 作用域。** 每个操作者的私有跨项目画像（profile）住在 `default` 里的 `_profile.<user_id>`。`read_workspace_grant`、`readable_repository_sql` 与 `authors_without_grant` 都排除 `_profile.%`，且 `GET /admin/projects/grants` 不报告私有画像作用域上的 workspace 授权。
- **不写保留的共享作用域。** workspace 的 `_profile` 被并进该 workspace 里每个项目的读取。写它仍需要 root 或对该项目的 `write` 授权；workspace 授权只能读它。
- **按名索求。** CLI 上 `--all-projects`，REST 上 `"all_projects": true`。既不点名项目也不点名全部项目的请求被拒绝，因此一个被丢掉的字段无法放宽授权。

两类授权是独立的行。授予 workspace 不触碰项目授权，撤销它则精确归还此前持有的东西。

## 非目标（v1）

按项目 *admin* 委派、行级 ACL、限时授权、组/角色抽象。这些可以在日后叠加在 `project_grants` 表上。

## 验证计划（批准后）

表驱动的授权测试（root / 已授 read / 已授 write / 无授权 / 匿名 × open/restricted 项目）、一个多会话集成测试（证明未授权用户被受限项目拒绝而已授权的队友被准入——单元测试漏掉的不变量 #16 形状），以及一个迁移幂等性测试。另外，针对上面两类绕过：
- 一个**无作用域读泄漏测试**：无授权调用方的 `memory_query(global=true)` / 全局 `recent` / web 搜索只返回开放项目的命中，且绝不揭示 `restricted` 项目中命中的计数或存在（过滤器在 `LIMIT` 之前应用，用足够多的行验证——朴素的后续过滤会填不满可见窗口）；
- 每个裸 id 入口一个**裸 id 授权测试**（session/run/page id，以及 `page_evidence_counts`）：属于调用方无授权的 `restricted` 项目的 id 返回 `Forbidden`/`NotFound`，不是内容；
- 一个**惰性交付测试**：空授权表与零授权的 `restricted` 项目都仍准入 root 与创建者；`open` 项目上的调用方不受影响。

## 身份路由（slice 4，#925——已裁决：始终开启）

只有当恰好共享文件夹 basename 的两个无关检出（`~/work/api` 与 `~/clients/acme/api`）解析到**不同**的项目时，授权才是可靠的。否则一份授权悄悄覆盖两者。Slice 4 按**仓库身份**（规范化的 git 远端）路由捕获，而不是文件夹名：

- 新的 `V70` 迁移增加 `projects.identity` / `identity_source`（`NOT NULL DEFAULT ''`），带**部分**唯一索引 `(workspace_id, identity) WHERE identity <> ''` 且**无回填**（对 `lower(name)` 的回填会坑死一个同时持有 `API` 与 `api` 的 workspace）。
- 身份由 `git2::Repository::discover` 派生（只读配置），并按**词法**规范化（拆 scheme、剥凭据、整理 `.git`/斜杠），绝不 `fs::canonicalize`。远端 URL 中的凭据在客户端被剥离且从不发送；服务器重新校验任何传输（wire）`identity`（`accept_wire_identity`）。
- 解析顺序是**显式作用域 > 已声明的 `project` > git 远端身份 > 文件夹名**；非 git 目录回退到文件夹名行为（失败即拒绝，无新碰撞）。
- 同一规范化在全部四个捕获前门运行（原生 `ai-memory hook`、shell 包、PowerShell 包、生成的 TypeScript 集成），由共享夹具一致性测试核对，因此它们不能漂移。

**裁决（已解决）：** 这在 2.5.0 里**始终开启**，不以旗标门控。选择启用会为未启用者留下同 basename 的授权洞，废掉授权 slice。权衡是升级安装的捕获按仓库身份重新分桶（两个同名仓库分开；从两个文件夹打开的同一仓库合并）；CHANGELOG 写明。

## 路径键坐标（#1033——分阶段）

身份路由已经把一个仓库的 worktree 与克隆在**捕获**上合并进一个项目。剩两个缺口：项目的**名字**仍是首次见到的文件夹 basename，且 MCP 工具按该名解析 `(workspace, project)`，所以传入 worktree 文件夹的静态客户端会错过合并后的项目。#1033 把远端派生的键变成默认名，在 `release/2.6` 上分步落地：

1. **规范化器与选择启用的命名（先落地）。** `repository_identity::styled_key` 在 `IdentityStyle` 下拼出身份：`path` 去掉 git 远端的 host（`github.com/acme/api` → `acme/api`）；`host_path` 即 #708 身份原样。标记文件的显式风格被全部四个捕获客户端连同远端身份一起转发，随后 `resolve_project_by_identity` 把它**创建**的项目命名为 `path_style_name(identity)`（`acme-api`：`/` 写作 `-`，即今天的拆名字符规则）。捕获继续按完整身份路由**跨9356 forge 的碰撞被检测、绝不合并：** 只在 workspace 中没有项目占用该路径名时才用它，与身份匹配在同一个事务里核对，因此 `gitlab.com/acme/api` 在 `github.com/acme/api` 之后回退到它本会得到的名。既有项目无论已匹配、已认领或未认领都绝不改名。对照 `fixtures/remote_identity_cases.json` 的 `styled_key` 与 `identity_style` 节（core 加 shell、PowerShell 与 TypeScript 一致性）、存储对抗性测试，以及一个双操作者 `multi_session.rs` 案例核查。在 `doctor` 里报告回退是后续工作。
2. **默认命名链（最终落地）。** `upstream` → `origin` 为新项目提供完整带 host 的身份与规范的不带 host 路径名；只有没有有效网络远端的检出回退到文件夹。标记 `project`/`identity` 与操作者 home 路由仍高于这一推断。Phase-5 客户端显式发送 `path`；显式 `host_path` 作为兼容退出被转发。新服务器仍把省略当作 `host_path`，因为旧客户端省略了这个历史默认。旧服务器安全地接受或忽略既有风格字段；不需要新的传输字段。
3. **双键解析与就地名称提升（已落地）。** 静态调用方仍只传 `workspace` + `project`。在该 workspace 内，精确存储名、由存储的完整带 host git 身份派生的规范路径式名、以及 v2 仓库 basename，只在候选集唯一时解析到一个 UUID。读不创建、绝不改名。既有写路径解析、在 `ProjectAccess::Write` 授权，并在一个写入器事务里连同审计行只提升 `projects.name`；UUID 外键原地不动。目标名冲突、两个 forge 共享不带 host 的键、或多候选时失败即拒绝。提升后，旧 basename 经 v2 仍可读。没有加别名表。V76 存储 V70 的完整 `projects.identity` 派生的两个确定性键并为其建索引，使热读/写用三个有界相等探针而不是扫描一个 workspace；启动时在流量之前回填 pre-V76 的身份行。项目 `_meta.md` 存储可选的类型化 `identity` 与 `identity_source`，外加派生的 `canonical_name`/`legacy_name` 键。干净 reindex 校验该对、从身份派生被索引的键，并重建原始 UUID/名；无身份的 pre-V76 清单保持有效并重建一个无身份的项目。
4. **坐标诊断（已落地）。** `GET /admin/project-coordinate` 与 `ai-memory doctor` 把坐标分类为精确、规范兼容、旧版兼容、缺失与歧义。它们用只读的索引存储查询报告改名资格与碰撞原因；不写任何项目、认领、改名、审计条目或清单。admin 路由遵循既有的单用户兼容契约，并在部署区分操作者时变为仅 root。不返回存储的远端身份；CLI 解析一次类型化的本地标记检视，遵守 CLI 优先于标记的作用域次序，只提供其规范化、无凭据的身份，并渲染安全的标记/来源类别、source/style 与派生名。歧义的服务器作用域保持本地会话证据完好，并把已捕获计数标记为不可用而不是零。歧义结果可以携带首选的身份支撑候选 UUID 与当前名供操作者参考；它仍不代表唯一解析，且绝不具备改名资格。
5. **本地标记别名（已落地）。** `aliases = ["former-name"]` 是有界的、规范化的、去重的，并由原生、POSIX shell、PowerShell 与生成的 TypeScript 客户端在捕获与交接请求上同一地转发。标记的 `project` 保持规范。别名查找留在其选定 workspace 内，且要求检出的完整带 host git 远端身份与存储行匹配；读不改名，而捕获只能用 Phase 1 写授权的规范提升。别名清单是瞬态路由提示，不是持久化行，v3 之后继续受支持。
6. **操作者 home 路由（已落地）。** 精确的操作者 home `.ai-memory.toml` 接受有界的命名空间身份与路径表。精确规范化的带 host 身份赢得最长的组件安全词法路径；本地非 home 设置标记两者都赢。路由项目名是规范的，路由别名只在远端身份加标记出处（provenance）时复用 Phase 3 的传输，畸形或歧义的映射失败即拒绝，旧行解析器忽略刻意加了前缀的 `route_*` 子字段。原生调用方先用 `AI_MEMORY_HOME`；可移植客户端用 `HOME`/`USERPROFILE`，Docker 对比转发的宿主 cwd。
7. **默认翻转（最终落地）。** `Path` 现在是显式客户端默认；类型化的服务器/传输默认仍是旧版安全的 `HostPath`。携带显式 `path` 的已授权捕获能在同一个写入器事务里认领或提升兼容的 basename/host-path 行并保留其 UUID；交接/静态读保持不创建/不改名。被另一个带 host 身份持有的规范名失败即拒绝并使用既有回退。被索引的规范/旧版兼容键与标记别名经 v3 保持；最后这个 slice 不需要 schema 迁移。



路径全程保持词法规范化；没有任何东西做 canonical 化。
