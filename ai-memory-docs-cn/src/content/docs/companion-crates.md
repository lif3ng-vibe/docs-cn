---
title: "可选伴随 crate 与项目"
description: "本页记录功能想法的边界：它们在 ai-memory 周边有用，但不应该成为核心 ai-memory 的表面积。PR #118 与 PR #123 是历史动因。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/companion-crates.md"
---


本页记录功能想法的边界：它们在 ai-memory 周边有用，但不应该成为核心 ai-memory 的表面积（surface area）。PR #118 与 PR #123 是历史动因：两者都是正当的产品想法，但都把太多导入、聊天、UI 与变更行为补进了核心服务器。更好的形态是可选的伴随软件，经公共 API 编排 ai-memory。

ai-memory 保持为记忆基底：

- 一个服务器二进制拥有钩子、MCP、markdown wiki、SQLite 索引、认证、准入 webhook 与内置只读浏览器；
- wiki 保持 markdown-in-git 的事实源地位；
- SQLite 保持派生索引；
- 写入经既有的 wiki 变更路径、admin 端点或 MCP 工具；
- 内置的 `/web` 与 `/api/v1` 面保持面向读取。

伴随 crate 可以是更重的产品。它们应经公共 HTTP/MCP 面集成，而不是把处理器、路由或命令面补进核心 workspace。

## 伴随项目的集成规则

拥有自己外壳生命周期的编排器可以用[外部捕获契约](/external-lifecycle/)逐执行抑制原生观察捕获，同时保留交接投递与 MCP 检索。生产者来源（provenance）与重试身份使用既有的钩子摄取字段。

伴随项目可以：

- 调用只读的 `/api/v1` 端点获取 workspaces、projects、pages、search、graph、最近页面与简报/总览快照；
- 以智能体/客户端身份运行时调用既有 MCP 工具，如 `memory_write_page`、`memory_delete_page`、`memory_read_page`、`memory_query`；
- 以操作者侧服务器进程身份运行并持有合适 bearer token 时，调用既有 admin 端点如 `/admin/write-page` 与 `/admin/delete-page`；
- 用 `--web-ui-dir` 让 ai-memory 托管一个替代静态 SPA——前提是 SPA 仍用公共 HTTP API、不需要进程内插件；
- 运行自己的 LLM 提示词、导入变换、队列、确认流、UI 状态与项目专属策略；
- 发布自己的 CLI 二进制、Web 服务器、Docker 镜像、测试、发布节奏与文档。

伴随项目不应该：

- 默认成为核心 ai-memory 的 Cargo workspace 成员；
- 增加核心 MCP 工具、admin 端点或 CLI 子命令——除非缺失的接缝（seam）对 ai-memory 自身独立有用；
- 直接写 wiki 文件或 SQLite 行；
- 绕过 `AuthLevel::authorize`、准入 webhook、行为者归因、作用域解析或单写入器存储边界；
- 要求 ai-memory 在进程内托管任意插件代码。

伴随功能是独立产品。它们可以比核心跑得快、有自己的 UX、承载来源专属或工作流专属的行为，而不拓宽 ai-memory 的默认安装。

伴随项目若暴露浏览器写入，必须实现自己的服务端变更代理（mutation broker）。浏览器对话伴随项目；伴随项目带操作者 token 对话 ai-memory。这样 CSRF、确认、审计、限流与 UI 专属策略都留在核心服务器之外。

只读伴随项目可以用 `serve --enable-api` 启动 ai-memory，从而在不带浏览器 UI 的情况下挂载 `/api/v1`。`--enable-web` 仍隐含同一 API。两种模式都走正常的机器 Bearer 或浏览器会话认证边界；写入继续经 MCP 或经认证的 admin 路由。

### 团队 wiki 同步（#986）

以仓库为支撑的团队 wiki 同步被接受为一种伴随形态，而不是核心服务器里的一种仓库本地存储模式。贡献应保留原型的三方比较与克隆本地状态，只同步显式允许的共享页面族，破坏性改动默认 dry-run，报告分歧编辑而不选边，并且每次导入都经公共 MCP 写入/删除工具执行。它绝不能直接打开 wiki 目录或 SQLite。核心读取接缝是 API-only 模式下的 `/api/v1`；受支持的 MCP 页面参数记录在[程序化记忆](/programmatic-memory/)里。

#986 的全部五个切片都已落地。切片 1（只读导出）最早，随 2.x 而来。切片 2（核心里的比较并写入接缝）、切片 3（经 MCP 写入工具的双向同步）、切片 4（条件写入与选择启用的删除）与切片 5（CI 检查与 post-merge 钩子）随 3.0 落地。伴随项目就是下面的 [`ai-memory-wikisync`](#ai-memory-wikisync团队-wiki-导出与同步)。

## `ai-memory-client`：共享私有捕获的隐私

[`ai-memory-client`](https://github.com/akitaonrails/ai-memory/tree/main/companions/ai-memory-client) 提供四个隐私函数，供中继（relay）与外部对话导入器共同消费。新正文在序列化、哈希与本地持久化之前先做净化；含凭据的原生身份直接拒绝，不会被改名。在这些检查之前入队、之后未通过检查的中继条目绝不发送：它带着 `dropped_policy` 回执被本地丢弃，其会话继续流转。该包有自己的 workspace 与聚焦的测试，不依赖服务器。服务器的授权与捕获排除仍是权威边界。

## `ai-memory-relay`：外部生命周期交付

[`ai-memory-relay`](https://github.com/akitaonrails/ai-memory/tree/main/companions/ai-memory-relay) 经 `/hook/batch` 交付外部编排器收集的事件。它自己的本地队列在发送之前记录事件，并保留未确认条目供以后冲刷。它不启动智能体、不认领交接，也不打开 ai-memory 的数据库或 wiki。

编排器仍要把自己的事件映射为原生外壳 payload，并在启动该外壳时设置 `AI_MEMORY_CAPTURE_OWNER`。中继使用原生会话身份，并从生产者稳定的事件 ID 派生重试键。每个会话只有第一条待处理事件进入一个批次；确认之后该会话才前进，即便其他会话被限流。

该包有自己的 workspace、测试与 CLI。其 README 定义队列上限、本地数据处理与恢复，并带一个对着真实 ai-memory 服务器的可执行测试。根 workspace 测试不运行伴随项目的单元测试。

## `ai-memory-importer`：迁移与摄取伴随项目

这是 PR #118 的伴随形态。第一个实现的伴随项目位于 [`companions/ai-memory-importer`](https://github.com/akitaonrails/ai-memory/tree/main/companions/ai-memory-importer)，是带自己 `[workspace]` 的独立 Cargo 包；它不是根 workspace 成员、不被根 `cargo test --workspace` 覆盖。

### 目标

导入或归一化既有记忆语料，而不让 ai-memory 核心包揽每种来源格式与迁移工作流。

初始来源支持刻意收窄：

- oh-my-claudecode / OMC 的扁平 markdown wiki 目录。
- 通用外部对话 JSON 信封（`project`、`source`、`session_id`，以及有界的 `role`/`content` 消息与可选的仅展示用 `author`），经公共的有序 hook 批量面重放。产品专属的导出适配器留在本仓库之外。
- agentmemory 导出：其 Obsidian vault（`agentmemory-vault`）与其 `ExportData` JSON 文件（`agentmemory-export`，需要一个项目映射文件）。两者都经 MCP `memory_write_page` 带显式作用域写入，每次写入都带条件（先 `create_only`，后续版本再带 `expected_page_id`），拒绝低于 3.0 的服务器，并落在 `imported/agentmemory/` 之下、所有保留页面族（reserved family）之外。每个页面版本都带一个稳定的 UUIDv5 摄取键；重跑只有在其完整正文与净化后的计划一致时才跳过已存在的版本。目标正文被编辑但键仍在时，会在另一个版本取代它之前停止续跑。观察一律丢弃，除非经 `/hook/batch` 重放为 `external-import` 会话；没有 ai-memory 对应物的记录计入清单（manifest）。细节见导入器 README。
- claude-mem 的本地 SQLite 数据库（`claude-mem`，需要项目或检出映射）。导入器经 SQLite 的 backup API 对常规来源文件做快照，只按实际列识别有文档的 schema 族，跳过敏感/安全告警行而不拷贝其正文，并经有界的原子 MCP 批次写入净化后的逐记录页面。稳定的 `project_id` 目标选择既有的目标项目而不创建同名项目。细节与限制见导入器 README。
- 一个显式选定的本地 text/Markdown、文本层 PDF、DOCX、PPTX、XLSX、VTT 或 SRT 文档（`document`，仅 Unix）。抽取有界且经过净化，页面携带来源摘要（digest）与抽取器出处（provenance），写入用 MCP `create_only`，因此重跑幂等、冲突绝不覆盖另一页。OCR、图像与原始音频/视频留在伴随项目之外。

未来来源可以包括：

- Claude Code 记忆图导出，如 `@modelcontextprotocol/server-memory` 的 `memory.jsonl`；
- Qdrant 支撑的记忆集合（用户提供集合 URL 与 schema 映射时）；
- 未来按伴随项目自己的发布节奏维护的一次性导入器。

### 验证

从仓库根显式运行伴随项目检查：

```bash
cargo fmt --check --manifest-path companions/ai-memory-importer/Cargo.toml
cargo test --manifest-path companions/ai-memory-importer/Cargo.toml
cargo clippy --manifest-path companions/ai-memory-importer/Cargo.toml --all-targets -- -D warnings
```

根卫生检查保持独立：

```bash
cargo fmt --check
git diff --check
```

### 产品形态

优先独立仓库加二进制 crate，例如：

```text
companions/ai-memory-importer/
├── Cargo.toml
├── src/main.rs
└── README.md
```

以后只有当共享的 Rust 库以稳定 API 发布且在 ai-memory 之外有用时才共享。它不需要成为本 workspace 的成员。

### 它怎么对话 ai-memory

读取与规划：

- 用 `/api/v1/workspaces`、`/api/v1/projects`、`/api/v1/pages`、`/api/v1/search`、`/api/v1/graph` 检视目标；
- 默认 dry-run，打印计划中的页面写入而不改动 ai-memory。

写入：

- 导入或归一化的页面经 `/admin/write-page` 或 MCP `memory_write_page` 写入；
- v1 不做删除；
- 用 `memory_query` / `memory_read_page` 或 `/api/v1/search` / 页面读取做重复检测与上下文检查；
- 可选地在导入后调 `memory_consolidate` 或 `memory_auto_improve` 做导入后精修，而不是把精修建进核心；
- 有界的批量导入用 `memory_write_pages_batch`：每一页都必须带条件，一页被拒或过期就回滚整批。普通写入仍走 `memory_write_page`。

按类别归位（re-home）：

- 在伴随项目里计算移动/链接重写计划；
- 移动实现为对新路径的正常写入加对旧路径的删除；
- 保留 ai-memory 页面读取返回的 frontmatter；
- 碰撞、缺页或源哈希变化时失败关闭。

### 安全要求

- 绝不直接打开 ai-memory 的 SQLite 数据库或 wiki 目录。
- 要求显式的目标 workspace/project。
- 只保留公共写入面支持的元数据（`title`、`kind`、`tier`、`tags`、`pinned`、正文，以及[日常使用](/usage/#编写页面元数据)里记录的有界 `entities`、`abstract` 与 `relations`）。当前导入器保留原 title/kind/tier/tags/pin 子集；更宽的元数据需要显式的导入器消费者。不要在伴随导入里声称任意 frontmatter 或作者保留。写入替换整页；省略的元数据被清空。
- 在伴随侧状态里携带幂等键或源指纹，让失败的导入可安全续跑。
- 在第一个 HTTP 请求之前校验并净化完整的外部对话信封；使用稳定的导入会话身份与逐事件幂等键，并发送专用的 `external-import` 传输名（wire name），而不是冒充一个正在运行的编码外壳。
- live 模式之前，所有破坏性动作在 dry-run 输出里可见。
- `/admin/write-page` 上的非覆盖检查按尽力而为对待：OMC 路由在每次写入前重查，但无法让该端点与那次读取原子。agentmemory 路由改用 3.0 落地的条件 MCP 写入接缝，因此服务器会拒绝期间出现或变化的页面。
- LLM 归一化保持可选；确定性导入应无 LLM 也能工作。
- 提供方专属的性能微调（如模型参数改动）不要放进导入器 PR。ai-memory 核心需要提供方修复或优化时，作为小的独立核心变更落地。

### 实施计划

1. 为一种来源格式构建只读规划器与快照夹具。
2. 加 dry-run 输出与碰撞检测。
3. 经既有 ai-memory 公共写入/删除面加 live 写入。
4. 加可选的 LLM 归一化作为伴随侧的一道工序。
5. 导入稳定后，把归位/链接重写做成单独子命令。
6. 语料导入复用有界的条件化 `memory_write_pages_batch` 接缝。只有在反复使用证明这个通用批次无法保住所需安全契约之后，才增加另一个公共变更面。

## `ai-memory-wikisync`：团队 wiki 导出与同步

已接受的[团队 wiki 同步](#团队-wiki-同步986)形态的切片 1、3、4 与 5，实现于 [`companions/ai-memory-wikisync`](https://github.com/akitaonrails/ai-memory/tree/main/companions/ai-memory-wikisync)，是带自己 `[workspace]` 的独立 Cargo 包（与导入器一致）：它不是根 workspace 成员、不被根 `cargo test --workspace` 覆盖。

### 目标

把一个团队的共享 ai-memory 页面镜像到项目仓库里，成为可评审的 markdown，让团队真正维护的那份 wiki 能随它所记录的代码一起走，并让经评审的仓库编辑回流。两个方向都以页面族为作用域，且默认 dry-run。

### 它怎么对话 ai-memory

- `plan`（总是 dry-run）与 `export`（除非 `--apply` 否则 dry-run）走有文档的只读 `/api/v1` 面：带游标分页（cursor paging）的增量 `recent` 列举（兼容旧数组）加带 `ETag` / `If-None-Match` 重验证的单页读取。不用 admin 路由。
- `sync`（除非 `--apply` 否则 dry-run）还写入服务器，且只通过带显式 `workspace` 与 `project` 的公共 `memory_write_page` 和 `memory_delete_page` MCP 工具，因此净化、准入与归因都生效。每次调用都携带分类得到的页面版本（`expected_page_id`，新页面用 `create_only`）。它绝不打开 wiki 目录或 SQLite，并拒绝写入低于 3.0 的服务器——那会忽略前置条件。
- `sync --check` 只读（不碰文件、不碰状态），同步时退出码 0，漂移时 3，冲突或被拒时 4；没有状态的克隆直接把仓库与服务器比较。`install-hook` 写入一段带标记的 git `post-merge` 块，运行 `sync`（除非 `--on-merge apply` 否则是 dry-run 报告；绝不用 `--prefer`），`uninstall-hook` 只移除该块。
- `--include FAMILY` 是显式、可重复的允许清单，列出顶层 wiki 目录或确切的顶层 Markdown 文件名（例如 `--include roadmap.md`）；至少要给一个，裸 `*` 被拒绝。
- 认证只接受经 `--token` 或 `AI_MEMORY_AUTH_TOKEN` 的 bearer token；token 绝不进日志、也不持久化。
- 每个文件都是服务器正文加一个固定 frontmatter，只含写入能往返的字段（`title`、`tags`、`pinned`，以及非默认时的 `tier`），绝不含服务器生成或归因键。所有本地簿记都放在目标目录下的一个状态文件里（`.ai-memory-wikisync/state.json`，0600，每次成功写入批次后原子替换）。该目录用一个 `*` 的 `.gitignore` 忽略自己，因此状态留在每个克隆内、绝不进提交。

### 已满足的安全要求

- 逐页三方分类（目标文件、上次导出状态、服务器正文）：上次导出之后本地编辑过的文件以 diff 摘要报告，不带 `--force` 时整批被拒。
- 状态文件记录导出它的服务器、workspace 与项目。把同一目标复用于另一个作用域时，在任何写入之前就被拒——否则那个项目的页面会被读成"服务器上已删除"，而 `--propagate-deletes --apply` 会把它们删掉——`--adopt-scope` 是丢弃基线、从头开始的显式方式（#1708）。字段存在之前写入的基线在首次运行时被采纳，并给出警告。
- `plan` 与 `export` 从不删除；`sync` 只在 `--propagate-deletes` 时删除。它从不运行 git、提交或推送；只打印操作者可以运行的命令（`git add`、`git rm`）。
- 目标路径安全：路径穿越、dotfile、Windows 保留名、不可移植字符、大小写折叠冲突、超大正文、符号链接的目标/组件/状态目录，以及未知页面 frontmatter 一律拒绝；文件原子替换（tmp + rename + fsync）。
- 页面正文是不可信数据，原样传输，从不执行或渲染。
- `sync` 只在另一侧自上次同步以来未变时才改动一侧；两侧都变过的页面被拒绝，直到给出 `--prefer repo` 或 `--prefer server`。删除只报告，除非传入 `--propagate-deletes`；那时自上次同步以来未变的一侧被删除，而对一次编辑的删除是冲突，由 `--prefer` 仲裁（`repo`：删除该页或用 `create_only` 重建；`server`：重新导出或删除文件）。超过 `--max-deletes`（默认 10）拒绝整个运行；pinned 的服务器页面只在 `--prefer repo` 时删除；文件的删除只能经写入路径检查（无符号链接、限于 `--dest`），且只在它仍持有分类过的字节时进行。未被传播的删除保留其状态条目。
- post-merge 钩子绝不存储 token（`--token` 被拒；钩子在 merge 时读 `AI_MEMORY_AUTH_TOKEN`），每个参数都单引号包裹并拒绝换行或 NUL，以 0755 权限原子写入，拒绝符号链接的钩子，只在 `--append` 且 shebang 是 POSIX shell 时才追加到外来钩子，并拒绝配置里设置了 `core.hooksPath` 的仓库（用 `--hooks-dir` 或 `--print`）。钩子目录靠读取 `.git` 找到（包括 worktree 的 `gitdir:` 与 `commondir`）；git 从不被运行。
- 导入要求文件带 frontmatter（一次写入会清空它省略的字段），服务器页面若带有写入带不了的元数据（`summary`、`sources`、`kind`……）则拒绝导入，并点名这些键。
- 每次导入与删除都以计划分类到的页面版本为条件。编辑过的仓库文件用一次完整页面读取同时获得其比较与写入前置条件；未变的文件仍用 ETag 重验证。服务器拒绝中途变化的版本。该页在运行中被报告为已变化并保留其状态；其余页面照常同步，运行以非零退出码结束。

### 验证

```bash
cargo fmt --check --manifest-path companions/ai-memory-wikisync/Cargo.toml
cargo test --manifest-path companions/ai-memory-wikisync/Cargo.toml
cargo clippy --manifest-path companions/ai-memory-wikisync/Cargo.toml --all-targets -- -D warnings
```

单元测试覆盖路径安全矩阵、允许清单规则、状态哈希/崩溃行为与本地编辑拒绝；集成测试针对一个夹具 axum 服务器跑完整的 plan/export 流（其 `/api/v1` 响应含 200/ETag/304/401/404 与游标分页），并针对同一夹具的 `POST /mcp` 与服务器的替换语义跑 sync 流：带元数据的导入、创建、冲突与 `--prefer`、元数据丢失拒绝、夹具强制执行的版本前置条件（过期版本被报告而其余页面照常应用）、旧服务器拒绝、删除通知与每种 `--prefer` 下的传播删除、删除上限、pinned 页面与符号链接拒绝、净化器重写，以及切片 1 导出的升级。二进制级测试检查 `--check` 退出码、目标目录未被触碰，以及无状态克隆中的漂移；钩子测试覆盖全新安装、重装、外来钩子与 `--append`、shebang、`core.hooksPath`、worktree、钩子运行时保持惰性的 `$(…)` workspace 名，以及环境里的 token 绝不进入钩子文件。

### 路线图（#986）

1. 只读导出到项目仓库（已落地）。
2. 核心里的条件变更接缝（3.0 落地：`memory_write_page` 支持 `expected_page_id` / `create_only`，`memory_delete_page` 支持 `expected_page_id`，`memory_read_page` 与 `/api/v1` 页面支持版本 id）。
3. 经公共写入工具的双向应用（以 `sync` 落地）。
4. 删除与冲突报告（已落地：`sync --propagate-deletes`、`--max-deletes`、条件写入与删除）。
5. post-merge 钩子 / CI 集成（已落地：`install-hook`、`uninstall-hook`、`sync --check`）。

## `ai-memory-macos`：菜单栏包装器

自包含的 macOS 附件应用，位于 [`companions/ai-memory-macos`](https://github.com/akitaonrails/ai-memory/tree/main/companions/ai-memory-macos)。它是一个**包装器**（menu bar wrapper），而不是数据接缝仪表盘：它把 `ai-memory` 二进制与 `hooks/` 树随附在一个 `.app` 内，管理既有的 LaunchAgent，并打开 `/web`、`ai-memory status`、`config.toml`、数据目录与日志。

它不是根 workspace 成员。单独构建与测试它：

```bash
./companions/ai-memory-macos/build.sh
swift test --package-path companions/ai-memory-macos
```

### 目标

给 macOS 一个不需要先有 tarball 的一等安装，同时不在 SwiftUI 里重新实现 status、检索、wiki 浏览或配置编辑。

### 它怎么对话 ai-memory

- 用 `GET /admin/status` 取菜单栏红绿灯与两行头条信息（版本、页面/会话计数、LLM 角色）。
- 经 `Process` 调用随附的 `ai-memory status` / `ai-memory init`（真实的 CLI）。
- 对 `com.github.akitaonrails.ai-memory` 用 `launchctl`，并使用 `packaging/launchd/` 里入库的 plist 模板。
- 用 `NSWorkspace` 打开 `/web`、`config.toml`、数据目录与日志。

它不打开 SQLite 或 wiki，不调用可写的 `/admin` 路由，也不新增 MCP 工具。

### 数据与捆绑包

持久状态留在 `~/Library/Application Support/ai-memory`（二进制既有的 macOS 默认位置），日志在 `~/Library/Logs/ai-memory` 之下。替换 `/Applications/AI Memory.app` 不会重写那棵树。可选的数据目录覆盖只写进渲染出来的 LaunchAgent plist（`AI_MEMORY_DATA_DIR`），绝不写进应用包（bundle）。

### 安全要求

- 首次启动时不要静默拉起 LaunchAgent；**Install & Start** 是一次显式点击。
- 不要把 `AI_MEMORY_AUTH_TOKEN` 写进 plist。菜单栏自己的 HTTP 客户端可以把 bearer 存在 Keychain 里。
- 不要以阻断 `launchctl` 或 LaunchAgent 的方式给应用上沙箱。

见 [`docs/macos.md`](/macos/)。

## `ai-memory-desktop`：桌面安装器

一个 [Tauri v2](https://v2.tauri.app) 应用，位于 [`companions/ai-memory-desktop`](https://github.com/akitaonrails/ai-memory/tree/main/companions/ai-memory-desktop)，面向不想打开终端的人（#1273，RFC #878 第 4 阶段）。它的窗口从一张纯 HTML 页面起步，然后展示 `ai-memory setup --web` 所服务的页面，因此整套 setup UI 与其安全规则都留在 CLI 里。没有 npm 或 JavaScript 工具链。

它不是根 workspace 成员。单独检查它：

```bash
cargo clippy --locked --manifest-path companions/ai-memory-desktop/Cargo.toml --all-targets -- -D warnings
cargo test --locked --manifest-path companions/ai-memory-desktop/Cargo.toml
```

### 它怎么对话 ai-memory

- 找到既有的 `ai-memory`（`install.sh`/`install.ps1` 的安装位置、`PATH`、包管理器目录）并原样使用。
- 找不到时，把它随附的二进制（一个 Tauri sidecar）与 `hooks/` 包复制到脚本所用的同一套每用户布局，在该名字空闲时链接 `~/.local/bin/ai-memory`，并在 Windows 上把该目录加入用户 `PATH`。
- 运行 `ai-memory setup --web --no-open --stop-on-stdin-eof`，并把窗口导航到该命令打印的地址，只接受精确的 `http://127.0.0.1:<port>/s/<secret>/` 形态。

它不打开 SQLite 或 wiki，不调用 `/admin` 路由，也不新增 MCP 工具。

### 安全要求

- 绝不替换既有安装或别人的 `~/.local/bin/ai-memory`。
- 绝不在应用包内部运行 `setup`：它注册的服务会点名它当初从哪个二进制运行，而 `.app` 路径、被替换过的安装目录或 AppImage 挂载点都会让服务器日后无法启动。
- 对 webview 而言 setup 页面是一个远程来源（remote origin），拿不到任何 Tauri capability。
- setup 页面不得比应用活得更久：应用握着子进程的 stdin，管道关闭时 `--stop-on-stdin-eof` 让它停止。

### 未完成：签名

CI 在手动触发（dispatch）时构建未签名安装器。它们是预览版，在项目拥有带公证（notarization）的 Apple Developer ID 与 Windows Authenticode 证书之前，不会附加到 release 上。这个决定及其成本属于维护者（RFC #878）。

## `ai-memory-ts`：TypeScript 客户端 SDK

一个类型化客户端，面向不是编码智能体外壳的程序（issue #1165）：自定义智能体与机器人、编辑器与应用扩展（RFC #1166）以及自动化脚本。它位于 [`companions/ai-memory-ts`](https://github.com/akitaonrails/ai-memory/tree/main/companions/ai-memory-ts)，没有运行时依赖，只通过 `/mcp` 的公共 MCP 工具、只读的 `/api/v1` 路由、`GET /identity`，以及从独立的 `ai-memory-ts/admin` 入口进入的仅 root `/admin/*` 生命周期路由与 ai-memory 对话。它不增加任何核心面。Python 是以后的一个独立决策。

它不属于服务器分发内容：release tarball、Homebrew、Docker 镜像、AUR、RPM 与 Nix 从不构建或携带它，并且当它们的某个构建文件开始引用它时，`scripts/check-native-packaging.sh` 会失败。在维护者选定 npm 名字与 owner 之前它不发布。单独构建与测试它：

```bash
cd companions/ai-memory-ts
npm ci --ignore-scripts
npm run check                                        # 类型检查、单元、schema、文档
AI_MEMORY_BIN=../../target/debug/ai-memory npm run test:integration
```

CI 在 `test` job 构建的服务器上运行它的集成测试、schema 漂移测试与示例，因此 MCP 工具 schema 一旦变化，在 SDK 的 `schema/tools.json` 更新之前就会失败。设计、测试计划与决策见 [design-client-sdk.md](/design-client-sdk/)；用法见包内 [README](https://github.com/akitaonrails/ai-memory/blob/main/companions/ai-memory-ts/README.md)。

## `ai-memory-hermes`：Hermes 记忆提供方插件

为 [Hermes](https://github.com/NousResearch/hermes-agent) 打造的第一方记忆提供方（memory provider）插件（issue #2183），位于 [`companions/ai-memory-hermes`](https://github.com/akitaonrails/ai-memory/tree/main/companions/ai-memory-hermes)。Hermes 运行插件；ai-memory 则可以跑在网络可达的任何地方，因此容器化的 Hermes 不需要同机部署的二进制。它是 Python 实现，只有一个依赖（`httpx`），只经公共面对话 ai-memory，也不增加任何核心面：召回与会话简报走只读 `/api/v1` API，回合与生命周期捕获走 `POST /hook`。MrLuciano 的社区插件率先演示了这个集成；这是一个独立的净室（clean-room）实现，针对有文档的 HTTP 契约写成。

它按原生钩子的方式命名会话的项目：先显式设置，然后 `.ai-memory.toml` 与主目录路由，然后 git 远端，最后是文件夹。移植逻辑在 `ai_memory_hermes/scope.py`。它的单元测试读取其他客户端共享的夹具（`crates/ai-memory-core/fixtures/`），其集成测试则把它与 `ai-memory hook --check-capture` 对比。

它不属于服务器分发内容，核心 workspace 里也没有任何东西依赖它。单独构建与测试它（`.github/workflows/hermes.yml` 在触及 `companions/ai-memory-hermes` 或那些夹具的 pull request 上运行 `ruff check .` 与单元 `pytest` 套件；`ci.yml` 的 `test` job 用它构建的服务器运行集成测试）：

```bash
cd companions/ai-memory-hermes
pip install -e '.[dev]'
ruff check . && pytest                                 # 单元（stub transport）
AI_MEMORY_BIN=../../target/debug/ai-memory pytest -m integration
```

它会以 `ai-memory-hermes` 之名登上 PyPI，带自己的版本号；首次上传之前先从源码树安装。`.github/workflows/hermes-publish.yml` 由 `main` 手动触发发布，采用受信任发布（trusted publishing）并要求一名评审者。一次性 setup 与发布步骤见 README 的 [Release 小节](https://github.com/akitaonrails/ai-memory/blob/main/companions/ai-memory-hermes/README.md#release-maintainers)。

设计、钩子到端点的映射与版本偏差（version skew）契约见 [design-hermes-memory-provider-plugin.md](/design-hermes-memory-provider-plugin/)；用法见包内 [README](https://github.com/akitaonrails/ai-memory/blob/main/companions/ai-memory-hermes/README.md)。

## `ai-memory-web-editor`：浏览器聊天/编辑器伴随项目

这是 PR #123 的伴随形态。

状态：**未定**。没有一次新的设计评审之前不要实现这个伴随项目。有用的可写版本比初看起来大：它需要安全的核心比较并写入接缝、伴随变更代理、浏览器认证/CSRF、确认状态、diff、冲突处理、审计与后续的 LLM 提案策略。不清楚这些复杂度是否给 ai-memory 的主目标带来足够收益。系统的意义在于经捕获、整编、评审、待写入与评审门自动改进自己的记忆；手工记忆编辑可能不如看起来有价值，还可能分散对自动循环的改进。

### 目标

提供更丰富的浏览器产品做聊天、编辑与策展，而不把内置 `/web` 浏览器变成可写的应用。

核心内置浏览器刻意保持小巧：项目列表、树视图、markdown 渲染、检索与其他面向读取的检视。独立的 Web 编辑器可以跑得更快、做更强的产品决策。

### 产品形态

优先独立仓库加后端与前端，例如：

```text
ai-memory-web-editor/
├── crates/server/        # 认证、CSRF、变更代理、LLM 编排
├── crates/client/        # UI 或生成的资产
├── src/                  # 初期保持单一二进制 crate 时
└── tests/e2e/
```

伴随项目可以部署在 ai-memory 旁边，经反向代理挂在独立路径或主机下（例如 `https://memory.example.com/editor`），而 ai-memory 保持在 `/api/v1`、`/mcp`、`/admin`、`/hook`、`/web`。

### 它怎么对话 ai-memory

读取：

- 用 `/api/v1` 获取项目列表、页面、最近页面、检索、图、简报与总览数据；
- 聊天编排需要超出裸页面/检索上下文的东西时，用伴随项目自己的 LLM 提供方。

写入：

- 浏览器请求发给伴随后端，不直接发给 ai-memory 的 admin 路由；
- 伴随后端做 CSRF 检查、用户/会话策略、限流与确认状态；
- 批准之后，它带服务端 token 调用 ai-memory 既有的写入/删除面。

变更流程：

1. LLM 把补丁、创建或删除提议为待处理动作。
2. UI 展示显式 diff 与目标 workspace/project/path。
3. 用户确认或拒绝待处理动作。
4. 伴随项目重读当前页面并校验预期的基础哈希。
5. 伴随项目经 ai-memory 公共变更路径应用写入/删除，并记录自己的审计轨迹。

### 安全要求

- 不自动应用来自 LLM 响应的浏览器写入。
- 删除永远要求显式确认。
- 编辑保留既有元数据，除非用户刻意更改。
- 文件夹或检索作用域是上下文限制，不是变更边界；后端必须在应用变更前独立授权目标页面。
- UI 若宣传文件夹作用域的编辑，伴随项目必须在服务端强制目标路径留在允许的文件夹或项目内。
- 伴随项目不得依赖 cookie/basic 认证从浏览器执行非 GET 的 ai-memory 变更。用服务端 token 加伴随项目的 CSRF/会话保护。
- 多用户模式下 `/admin/*` 仅 root。伴随项目要么带操作者 token 运行，要么用适合该行为者的 MCP/工具流；不得假设普通用户 token 能做 admin 写入。
- 公共写入面支持时传播行为者/作者上下文，让准入 webhook 与审计保持有意义。
- 保持 `/api/v1` 只读；不要要求核心 ai-memory 为这个产品暴露可写 CORS 浏览器端点。

### 实施计划

这个计划刻意停放着，直到收益更清楚。

1. 先对着 `/api/v1` 构建只读编辑器外壳。
2. 加选中页面/检索上下文之上的聊天，仍只读。
3. 加带 diff 预览的待处理编辑提案，但没有应用按钮。
4. 经伴随后端与 ai-memory 公共写入端点加确认写入。
5. 最后加确认删除。
6. 保持内置 `/web` UI 不变——除非核心 ai-memory 出于自身需要一次小的只读 API 增强。

### 附录：浏览器约束与前提条件（未批准）

这些笔记为一个可能的未来设计评审记录约束。它们不批准该编辑器、某个实施顺序或任何新的核心接口。上面的未定状态、停放的计划、对分散自动循环精力的担忧，以及对独立仓库的偏好都保持不变。

#### 浏览器约束

- 核心 `/web` 与 `/api/v1` 保持只读。浏览器请求将经伴随项目自己的后端，带它自己的登录、会话过期/吊销、CSRF 防护、限流、确认状态与审计。核心的人类认证 cookie 不建立伴随会话。
- 把每个通过认证的浏览器操作者绑定到该操作者自己的 DB 用户 API token，且只保存在后端。拒绝缺失、不匹配或已吊销的凭据；绝不回退到共享凭据。浏览器不拿到上游 bearer。安全的发放与存储仍需设计评审。
- 共享静态 root token、`/admin/*` 流程与行为者代理凭据都不在这个浏览器设计之列。DB 用户 token 不授予 admin 权限，即便该 DB 用户是 `role=root` 也不例外。不转发浏览器带来的 Authorization、行为者或跳过准入的头。这些是对上文更宽的操作者 token 表述的编辑器专属约束。
- 读取与任何未来写入一样，都必须保留操作者身份与当前项目权限。用显式的 workspace/project 对、逐请求重新授权，并按操作者、服务器与目标隔离草稿、缓存与确认。UI 过滤器不能授权页面；共享页面不得变成仅作者可读。保留显式的访问拒绝，而不是显示空结果。
- 安全渲染不可信的 Markdown、链接与 diff。任何未来的变更都需要绑定到操作者、确切目标、基础修订与所提议改动的确认。任何 LLM 响应都不得自动应用写入。

#### 需要单独评估的前提条件

- 能力契约或共享客户端需要来自已落地调用方的独立论证，如 PR #1058 所讨论。本附录既不要求某个特定 SDK，也不批准投机性的端点或传输字段。报告出来的能力不能取代授权。
- 条件编辑需要一个安全的核心比较并写入接缝，与正常 wiki 与写入路径协调。3.0 已带它：`memory_write_page` 与 `memory_delete_page` 接受 `expected_page_id`（写入还接受 `create_only`），过期版本什么都不写、什么也不删（[`programmatic-memory.md`](/programmatic-memory/)）。编辑器在其修订过期时仍需要展示新 diff 并再次询问。
- 任何保留版本或证据读取都需要当前访问检查与有界的留存语义；它们不得从 Git 恢复已过期或已清除的内容。3.0 在内置 web UI 中的只读页面历史遵循这些规则（它隐藏过期版本）；这里不批准任何图或流程接口。
- 变更必须保留净化、准入、归因与磁盘/SQL 恢复。直接准入遵循配置的失败策略；它不是自动循环那条独立的待写入审批流。投递结果不确定时必须先对账，再重试或报告成功。
- 未来的实现需要针对 XSS、CSRF、身份/作用域隔离、吊销访问、过期修订、准入失败与被打断写入的对抗性浏览器与集成测试，并配上合法控制。这些是前提条件，不是本文档供给的测试或行为。

## 两类伴随项目：数据接缝 vs. 独立钩子消费者

`ai-memory-importer` 与 `ai-memory-web-editor` 是*数据接缝*伴随项目：它们与 ai-memory 的公共 HTTP/MCP 面对话，并建立在它存储的数据之上。并非每个相邻工具都是这种形态。

**工作树协调在核心之外，而且是*独立钩子消费者*，而不是数据接缝伴随项目**（#620 已决定）。共享同一检出的多个智能体会话会在单一 git 索引上相撞：一个会话的 `git add .` 会扫进另一个会话已暂存的工作，或一次 `--fix` 运行重写一棵无人认领的树。把守卫建在 ai-memory 捕获的 `PreToolUse`/`PostToolUse` 信号上行不通，出于两个刻意的原因：

- **ai-memory 不能阻断工具动作**：`/hook` 路径只捕获、即发即忘（返回 `202`/`429`，从不 allow/deny/ask，并在响应之后处理）。等待 REST 往返的钩子可能让引擎死锁（agentmemory #221），所以设计上没有回到外壳的同步否决通道。
- **ai-memory 不保留文件路径**：对封闭工具的智能体，存储的观察被归约为一个 `tool_family` 标签加结果（以及 MCP 工具的已验证服务器与工具名）；原始参数、路径与其他工具名只在拒绝清单匹配时被瞬时抽取，然后丢弃（`CaptureDecision` "从不保留原始参数、路径或任意工具名"）。消费者能看到某个会话里*发生过*文件操作，永远看不到*是哪个文件*。

把两者反过来（持久化路径，或增加一个阻断式钩子）都要拿隐私/有界不变量或反死锁不变量去交换，所以两者都保留。

因此，一个工作树协调器会在 ai-memory 的钩子旁边安装**自己的** `PreToolUse` 钩子，读取原始 `tool_input`，并在自己的进程里用它自己的临时所有权状态（一个锁文件或小型存储，绝不是 wiki 或 SQLite）同步仲裁。它是*同一钩子事件上的兄弟*，而不是接缝消费者。它仍可以放在 `companions/` 之下以便被发现，但它依赖外壳的钩子机制，而不是 ai-memory 的面。把它限定在共享索引 / 文件所有权这一类；过期树构建与主机饱和属于构建/CI 编排，是另一个问题。

## 何时把接缝挪进核心

伴随项目可能揭示一个属于 ai-memory 的缺失原语。只把小的通用接缝挪进核心，且只在伴随项目证明需要之后。

好的核心候选：

- 多个客户端都需要的只读 API 字段；
- 等价于既有 MCP 工具的窄作用域变更端点；
- 防止安全逻辑重复的能力检查或作用域解析辅助。

差的核心候选：

- 来源专属的导入解析器；
- UI 工作流；
- 编辑用的 LLM 聊天提示词；
- 项目专属的打分、修剪或归一化策略；
- 伴随项目专属的 admin 命令。

这让 ai-memory 保持稳定，同时更丰富的工具在它周围生长。
