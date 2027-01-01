---
title: "开发"
description: "`AGENTS.md` 背后的参考细节：技术栈、伴随项目构建、平台设置、CI 工作流与文档地图。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/development.md"
---


[`AGENTS.md`](https://github.com/akitaonrails/ai-memory/blob/main/AGENTS.md) 背后的参考细节：技术栈、伴随项目构建、平台设置、CI 工作流与文档地图。`AGENTS.md` 保存适用于每一次变更的规则，并说明何时阅读这里的每一节。

## 项目概览

ai-memory 是一个自包含的 Rust 二进制，经 MCP 与生命周期钩子（lifecycle hook）给 AI 编码智能体长期、跨会话的记忆。任务中途退出 Claude Code，在同一目录打开 Codex，无需重新解释上下文即可继续。

核心设计：

- **markdown-in-git 是事实来源**（source of truth）。wiki 位于 `<data_dir>/wiki/`，可手工编辑，每一轮整编（consolidation）都会产生一个 git 提交（经 `git2`）。
- **SQLite 是派生索引**（`<data_dir>/db/memory.sqlite`，WAL 模式）：FTS5 检索、会话、观察（observation）、交接（handoff）、用户、审计日志、实体/页面链接、嵌入（embedding），以及可选的托管工作流（managed workstream）台账（ledger）。一个写入者 actor 拥有写入连接；读取走只读池。
- **捕获是自动的**：智能体生命周期钩子把净化后、有界的观察 POST 到服务器（`/hook`）。服务器把会话观察编译成持久的 wiki 页面（Karpathy 式的「编译，而非检索」）。
- **检索**是 FTS5 + 词法实体匹配 + 链接邻居 RRF，配置了嵌入提供方（embedding provider）时叠加可选的向量 RRF，还有一条经 `observations_fts` 给会话页面投票的观察证据流（默认开启，`[retrieval] observation_stream`）、默认 `[retrieval] tool_result_weight = 0.85` 的出处（provenance）降权、可选的融合后 `reranker`（`local` 的 `hs-rerank-1`、`llm` 或 `decisions-choice`），以及有界的原始观察回退。
- **LLM 是选择启用的**。零 LLM 模式仍能捕获、检索（FTS5）并写出基于规则的摘要。提供方（Anthropic、Anthropic OAuth、OpenAI、OpenAI/Codex OAuth、GitHub Copilot、Gemini、Vertex AI、Amazon Bedrock、OpenCode、OpenAI 兼容端点、Cursor Agent CLI）启用整编、lint 与自动改进（auto-improvement）循环。
- **按构造实现逐项目隔离**：每一行与每一页都按 `(workspace_id, project_id, path)` 键控，从调用者的 cwd、一个 `.ai-memory.toml` 标记文件（marker file）或显式作用域参数解析。

## 技术栈

- **Rust edition 2024、工具链 1.95**（钉在 `rust-toolchain.toml`），workspace resolver 3。权威的 workspace 版本是 `Cargo.toml` 里的 `workspace.package.version`。
- **异步运行时**：`tokio`（full features）。
- **MCP/HTTP**：`rmcp` 3.13（server SDK；MCP 2026-07-28 加 legacy initialize 握手）+ `axum` 0.8 承载 MCP HTTP、钩子、admin、`/api/v1` 与内置 `/web` UI；`tower` / `tower-http`。
- **存储**：`rusqlite`（捆绑 SQLite、backup API）、`refinery` 迁移、FTS5、`parking_lot`。
- **wiki**：原子 markdown 写入（tmp + rename + fsync）、事件驱动的 `notify` 监视器、带 vendored libgit2 检查点（checkpoint）的 `git2`。
- **LLM**：`ai-memory-llm` 里 `LlmProvider` / `Embedder` trait 之后的类型化提供方；提供方 HTTP 用 `reqwest`（rustls）。
- **配置**：`figment`（TOML + `AI_MEMORY_*` 环境变量）；CLI 经 `clap` 4 derive；shell 补全用 `clap_complete`。
- **认证/机密**：`secrecy`、`subtle`（常数时间比较）、`getrandom`、`base64`、`sha2`。
- **时间/ID**：`jiff`、`uuid`（v4/v5/v7）。
- 构建是自包含的（捆绑 SQLite、vendored libgit2）；只需要一个标准 C 工具链。

workspace lints（`Cargo.toml`）：`unsafe_code = "forbid"`、`missing_docs = "warn"`，全部默认 clippy lint 为 warn。Release profile：thin LTO、`codegen-units = 1`、剥离符号。

## 仓库布局

```text
crates/
├── ai-memory-core/        领域类型、错误、id。不做任何 IO。
├── ai-memory-store/       SQLite + 写入者 actor + 读取池 + 衰减数学。
├── ai-memory-wiki/        原子 markdown 写入、文件监视器、git。
├── ai-memory-mcp/         rmcp 传输 + 工具路由 + admin 路由。
├── ai-memory-hooks/       payload schema、净化器（sanitizer）、/hook 入口。
├── ai-memory-llm/         提供方认证边界 + LlmProvider / Embedder trait。
├── ai-memory-consolidate/ Karpathy 式摄取 / lint / 清扫 / 自动改进管线。
├── ai-memory-web/         只读 /web UI 与 /api/v1 JSON 路由。
├── ai-memory-workstream/  只读原生转录 + 启动适配器（`ai-memory run`）。
├── ai-memory-test-support/ 共享测试辅助（仅 dev-dependency，无测试二进制）。
└── ai-memory-cli/         `ai-memory` 二进制入口 + 瘦 HTTP 子命令。
evals/                     live A/B 框架（harness）；workspace 成员，不随附发布。
companions/ai-memory-importer/  独立的 OMC、外部对话、agentmemory、claude-mem 与本地文档导入器；不是根
                           workspace 成员——用
                           `--manifest-path companions/ai-memory-importer/Cargo.toml` 构建/测试。
companions/ai-memory-client/    中继 + 导入器共享的捕获隐私辅助；自己的 workspace。
companions/ai-memory-relay/     持久的外部生命周期事件中继（POST /hook/batch）；自己的 workspace。
companions/ai-memory-wikisync/  经公共 MCP 工具做团队 wiki 的 git 同步；自己的 workspace。
companions/ai-memory-macos/     Swift 菜单栏包装器；不是根 workspace 成员——
                           `swift test --package-path companions/ai-memory-macos`
                           与 `./companions/ai-memory-macos/build.sh`。
companions/ai-memory-ts/        可选的 TypeScript 客户端 SDK（npm、Node 22+）；不是 workspace
                           成员，也从不随服务器一起发布。
companions/ai-memory-desktop/   Tauri v2 桌面安装器（纯 HTML，无 npm），安装二进制并在窗口里运行
                           `setup --web`；自己的 workspace。
companions/ai-memory-hermes/    第一方 Hermes 记忆提供方插件（Python、httpx），经 `/api/v1` + `/hook`
                           与远程服务器对话；不是 workspace 成员——
                           在 `companions/ai-memory-hermes/` 下运行 `ruff check . && pytest`。
hooks/                     各智能体的生命周期钩子包（shell/原生）。
plugins/                   生成的 Claude Code + Codex 插件市场插件（清单在
                           `.claude-plugin/`、`.agents/plugins/`）；编辑
                           `crates/ai-memory-cli/templates/plugin/` 里的模板并重跑
                           `ai-memory render-plugins --out .`——出现漂移会有测试失败。
bin/                       宿主包装脚本（`ai-memory`、`deploy`、`release`）。
install.sh                 两命令原生安装的第一步（release 资产）。
INSTALL_FOR_AGENTS.md      AI 智能体如何为它的用户安装 ai-memory。
docker/                    Dockerfile、compose 文件、TLS 代理模板。
packaging/                 AUR/RPM/Scoop/systemd/launchd/sysusers/tmpfiles/env 原生打包资产。
nix/, flake.nix            Nix 包 + NixOS module。
scripts/                   打包检查、钩子安装器、验收脚本。
tests/                     e2e 冒烟（`e2e/handoff_smoke.sh`）、钩子 shell 测试、夹具。
docs/                      架构、设计决策、安装/部署/使用指南。
```

## 测试层级

`cargo t` 与 `cargo tf` 是 `.cargo/config.toml` 里的别名，分别对应 `.config/nextest.toml` 的 `default` 与 `full` profile 下的 `cargo nextest run`。从仓库根运行它们。`cargo t` 构建 workspace 的默认成员，即每一个随附发布的 crate；evals 框架（harness）是多出的两个测试二进制，只有 `cargo tf`、pre-push 钩子与 CI（`--workspace`）会构建它们。Linux 与 macOS CI 运行 `cargo nextest run --workspace --all-targets --profile ci`：与 `cargo tf` 相同的层级、不重试、10 分钟挂起即杀。没有 nextest 时，`cargo test --workspace --all-targets` 覆盖同样的测试，更慢，也没有层级。

每个测试二进制都是一次链接，并且在 macOS 与 Windows 上是一次首运行恶意软件扫描，因此每个 crate 至多一个（CLI 有两个：它的 lib 与 `tests/suite`，后者的测试运行构建出的可执行文件）。其他 crate 的集成测试编译进 lib 自己的 harness，不产生额外二进制。

Windows CI 运行 `cargo test --workspace --all-targets`。它和 nextest 都不运行 doctest，因此 CI 还为 doc-comment 代码块运行 `cargo test --workspace --doc`。

**pre-push 钩子**：`scripts/install-git-hooks.sh`（在 Windows 上从 Git Bash 运行）会安装一个钩子，在每次推送之前运行完整层级，并且只触碰 `.git/hooks/pre-push` 里它自己的标记块。进行中的工作要绕过它，用 `git push --no-verify`。

## 这些测试规则为何存在

`AGENTS.md` 里三条规则背后的事故：

- *设计升级路径*。从文件夹名到 git 远端项目名的切换把同一服务器上的五个项目拆开了，唯一的症状是 `409 managed run is not active`（#1993）。
- *改掉的默认值会波及每一个消费者*。3.0.0 的 token 文件默认值破坏了三个消费者，而没有任何测试带着该默认值跑过它们（#1283、#1284、#1288）。
- *第三方行为要从其文档建模*。只建了一个案例的导入规则模型随 #1297 发布，不得不在 #1298 里重做。

## 配置键

- **新配置键在同一次变更里记录在两个地方**。ai-memory 从 `config.toml` 接受的任何键（`Config` 字段或设置结构体，取决于哪个 crate 拥有它）落地时都要带：(1) `crates/ai-memory-cli/templates/config.default.toml` 里的一条注释条目，遵循该模板的语法（顶层键在第一张表之前，凭据或 Option 类型的键用缩进示例，`[auth]` 放最后；两个 `the_shipped_default_config*` 测试必须通过）；(2) `docs/config-properties.md` 里的一行：键、默认值、等价环境变量、一行用途。仅环境变量的设置两处都不进；由 `ai-memory init` 自己追加的 `[auth]` 键不进模板，而出现在 `docs/config-properties.md` 里并标注为 init-managed。跳过任一文件的配置变更都是不完整的。

## MCP 工具面

- **MCP 工具面的变更**要求更新 `MEMORY_INSTRUCTIONS`、`ai_memory_core::SNIPPET_BODY`、README/文档里的工具引用，以及断言每个工具都出现在两个提示面（prompt surface）的回归测试。同一次变更里还要更新 `companions/ai-memory-ts` 的 TypeScript SDK：schema 快照（`npm run schema:update`）、`companions/ai-memory-ts/src/coverage.ts` 里的包装器或其分类、类型、测试与文档。在它们更新之前，CI 里 SDK 的 schema 漂移测试会一直失败。SDK 所包装的 `/api/v1` 路由的变更遵循同一规则，由其集成测试强制执行。

## Web UI 资产

- **重新生成 web 样式表**。`TAILWIND_BUILD=1 cargo build -p ai-memory-web` 会下载钉住的 Tailwind CLI 并重写 `static/tailwind.css`；把结果提交进去。CI 在 Linux 上重新生成它，若提交的文件已过期则失败，因此没有别的环节需要这个下载。
- **管理控制台**（management console）。它的 askama 模板与普通 POST 表单适配器位于 `ai-memory-web`。功能启用检查遵循 [`docs/management-ui.md`](/management-ui/)。修改模板或样式时重新生成 vendored 的 Tailwind 样式表；不需要 JavaScript 工具链。

## 伴随项目

根 `--workspace` 命令不覆盖以下任何一项。

- 单独运行每个 Cargo 伴随项目（`ai-memory-client`、`ai-memory-importer`、`ai-memory-relay` 与 `ai-memory-wikisync`）：`cargo fmt --check`、`cargo clippy --locked --all-targets -- -D warnings` 与 `cargo test --locked`，每个都带 `--manifest-path companions/<name>/Cargo.toml`。CI 还会构建 relay 并对真实服务器运行 `uv run --no-project python tests/e2e/external_relay_smoke.py`。根 `--workspace` 命令不覆盖其中任何一个。
- 单独运行 macOS 菜单栏应用（menu bar app）伴随项目：`swift test --package-path companions/ai-memory-macos`（外加 `./companions/ai-memory-macos/build.sh` 来摆放 `AI Memory.app`）。根 `--workspace` 命令不覆盖它。
- 单独运行桌面安装器（Linux 需要 `webkit2gtk-4.1`、`gtk3`、`librsvg` 与 `libsoup3` 开发包）：`cargo fmt --check`、`cargo clippy --locked --all-targets -- -D warnings` 与 `cargo test --locked`，每个都带 `--manifest-path companions/ai-memory-desktop/Cargo.toml`。`.github/workflows/desktop.yml` 在触及它的 pull request 上运行这些检查，并在手动触发（dispatch）时构建未签名安装器。
- 单独运行 TypeScript SDK，在 `companions/ai-memory-ts` 下：`npm ci --ignore-scripts`、`npm run check`（类型检查、单元测试、schema 与生成文档检查、TypeDoc）以及 `AI_MEMORY_BIN=../../target/debug/ai-memory npm run test:integration`（真实服务器、schema 漂移测试、示例）。npm 工具与其 lockfile 留在该目录之内；核心 workspace 与服务器分发内容都不依赖 Node。
- 单独运行 Hermes 记忆提供方插件，在 `companions/ai-memory-hermes` 下：`ruff check .` 与 `pytest`（在 stub 的 `httpx` 传输上跑单元测试，无需二进制），外加对真实服务器运行 `AI_MEMORY_BIN=../../target/debug/ai-memory pytest -m integration`。它的 `scope.py` 移植了原生客户端的项目解析，因此标记文件遍历、主目录路由、远端归一化或命名的变化也会改变它；在它跟进之前，共享夹具与集成测试会失败。`.github/workflows/hermes.yml` 在触及它或 `crates/ai-memory-core/fixtures/` 的 pull request 上运行 `ruff check .` 与单元 `pytest` 套件，`ci.yml` 的 `test` job 运行集成测试，工具版本由提交的 `uv.lock` 钉住（`uv run --locked --extra dev ...`；用 `uv lock --upgrade` 刷新）。它是只有一个依赖（`httpx`）的 Python 项目；核心 workspace 与服务器分发内容都不依赖它。它有自己的版本号，单独发布到 PyPI，方式是从 `main` 手动触发 `.github/workflows/hermes-publish.yml`（步骤见插件的 README；发布需要用户的显式批准）。

## 平台注意

- **全平台**。`target/` 会无限增长：对共享 crate 的每一次编辑都会留下每个 100–180 MB 测试二进制的上一份拷贝（见过 157 GiB）。变大时在构建所用的检出里运行 `cargo clean`（一周一次足够；下一次构建要花几分钟）。对过期的 worktree 与额外的 `CARGO_TARGET_DIR`，先 `cargo install cargo-clean-all --locked` 一次，然后 `cargo clean-all --keep-days 7 <dir>` 会列出 `<dir>` 之下过去一周未构建的每个 target 目录，并在你确认后删除。它删除整个 target 目录，因此绝不会裁剪你正在构建的那一个。（本条以前推荐的 `cargo-sweep` 已无人维护。）给 rust-analyzer 自己的 target 目录（`rust-analyzer.cargo.targetDir = true`），让保存触发的检查绝不占住 `cargo t` 正在等待的锁。
- **macOS**。`SSL_CERT_FILE=/etc/ssl/cert.pem cargo t` 让 reqwest 不在每个测试进程里重读 Keychain（workspace 测试时间从 75s 降到 41s）；如果你的登录 Keychain 里有私有 CA，就保持不设置。`cargo clean` 之后，`touch target/.metadata_never_index` 让 Spotlight 不碰构建产物。
- **Windows、GNU 工具链**。两个每台机器一次的修复，每个都让这个循环快约 2 倍。mingw 的 `ld` 比工具链自带的 lld 慢约 3 倍；在 `~/.cargo/config.toml` 里：

  ```toml
  [target.x86_64-pc-windows-gnu]
  rustflags = ["-C", "link-arg=-fuse-ld=lld",
               "-C", "link-arg=-B<sysroot>/lib/rustlib/x86_64-pc-windows-gnu/bin/gcc-ld"]
  ```

  其中 `<sysroot>` 来自 `rustc --print sysroot`，用正斜杠。另外 Defender 会对每个新链接的二进制做首运行扫描（每个约 1.7s，nextest 要为全部 11 个串行付出这个代价，然后第一个测试才启动）；在提权的 PowerShell 里运行：`Add-MpPreference -ExclusionPath "$PWD\target", "$HOME\.cargo", "$HOME\.rustup"`。

## Shell 检查与 CI 工作流

- Shell 层面的检查：`tests/hooks/test_lib.sh`、`tests/hooks/test_plugin_launcher.sh`、`tests/install_sh.sh`、`tests/e2e/handoff_smoke.sh`、`tests/wrapper_upgrade.sh`、`tests/e2e/external_relay_smoke.py`、`scripts/check-native-packaging.sh`、`scripts/check-nix-packaging.sh`（Nix flake 输出）、`scripts/onboarding-acceptance.sh`（从干净主目录到第一条返回的记忆）、`scripts/check-changelog-sections.sh` 与 `scripts/check-changelog-frozen.sh origin/<base>`。
- `.github/workflows/macos-app.yml` 在 `macos` / `full-ci` PR 标签或手动触发时构建并测试 Swift 伴随项目。
- `.github/workflows/nix.yml`：路径过滤后的 PR 总是运行 `x86_64-linux`（package + NixOS module eval / sandbox-parity）。`aarch64-darwin` 与特权 NixOS 容器冒烟测试按计划、`workflow_dispatch` 或带 `nix` / `full-ci` 标签的 PR 运行。
- CI 另外在 Linux/macOS 上运行 `cargo build --release --bin ai-memory`、一个 Docker 镜像冒烟测试、`cargo audit`（忽略项列在 `ci.yml` 里）与差异式 gitleaks 扫描。`.github/workflows/secret-scan.yml` 运行独立的每周/手动全历史 gitleaks 扫描。
- **CodeQL** 由 `.github/workflows/codeql.yml` 运行（advanced setup，不是 GitHub 的 default setup）。上传之前，它对仅测试代码丢弃三个按名字命名的 Rust 查询（`cleartext-logging`、`cleartext-transmission`、`hard-coded-cryptographic-value`）：`tests/` 目录、test-support crate 与 `#[cfg(test)]` 模块。生产代码保留每一个查询；在那里打印的会话 id 或用户名会经过 `.github/codeql/extensions` 的日志屏障辅助函数。用 `python3 -I -m unittest discover -s .github/codeql` 运行过滤器自己的测试。
- **Windows 在自己的工作流里运行**（`.github/workflows/windows.yml`）：nightly、手动触发，以及任何触及它 `changes` 过滤器中平台敏感路径的 PR 自动触发（wiki、store 与 hooks crate、`install_hooks.rs`、`hooks/`、`tests/hooks/`、`bin/ai-memory.ps1` 以及运行它的打包夹具）。它是唯一运行 `#[cfg(windows)]` 测试的地方，而且比 Linux 上同样的测试慢约 4 倍——把它挡在 `ci.yml` 之外，正是让 PR 反馈时长维持在门禁 job 所需八分钟附近的原因**加12099上 `windows` 标签**，可以在 PR 不在那些路径内但仍触及路径处理、文件锁定或 git 管道（plumbing）时强制运行一次。`ci.yml` 的 `windows-cross` job 在每个 PR 上交叉构建每个目标（包括 `#[cfg(windows)]` 测试，但不运行它们）。Windows Rust 测试 job 坚持用普通 `cargo test`：nextest、跨 runner 分片与 Dev Drive 都在那里实测过，没有一个更快。

## 文档地图

- [`docs/ARCHITECTURE.md`](/architecture/)——运维地图：数据流、crate 划分、schema、不变量、配置参考。
- [`docs/config-properties.md`](/config-properties/)——每个 TOML 键及其默认值、等价环境变量与一行用途。
- [`docs/design-decisions.md`](/design-decisions/)——完整的 v1 规格与里程碑计划。
- [`docs/install.md`](/install/)——每个受支持智能体客户端的安装手册。
- [`docs/cookbook.md`](/cookbook/)——面向任务的速查表：「我想做 X」→ 怎么做（召回、持久规则与必读文档、导入知识库、保留策略、两个智能体协作、多个账号或经 `run --env` 的外部启动器、Mac 应用、CLI、故障排查）。
- [`docs/comparison.md`](/comparison/)——面向用户、公平的与其他记忆工具的对比（阵营、迁移注意、领域如何印证 file-first/pages-over-facts 路线）。其背后的分析：`research-2026-landscape.md`。
- [`docs/competitive-parity.md`](/competitive-parity/)——自我批判的内部审计：逐竞品的迁移价值（我们是否做好基础 + 增加了足以证明切换合理的东西？）、「我们是否抄了却没有改进？」的借鉴想法判定，以及成文的缺口填补建议。
- [`docs/security-boundaries.md`](/security-boundaries/)——每一条隔离/安全守卫（guard）的清单，以及它被移除时会咬合（bite）的测试。
- [`docs/external-lifecycle.md`](/external-lifecycle/)——中继（relay）与外部生命周期事件契约。
- [`docs/lifecycle-ops.md`](/lifecycle-ops/)——动 purge/rename/backup/restore/reset/reindex/restore-page 之前先读。
- [`docs/localization.md`](/localization/)——界面语言、翻译边界与 Fluent 目录规则；新增 CLI 或 Web 文本之前先读。
- [`docs/auto-improvement-loop.md`](/auto-improvement-loop/)——学习循环设计、批准门与策展边界。
- [`docs/users.md`](/users/)——多用户归因（attribution）与四级认证阶梯（auth ladder）。
- [`docs/managed-workstreams.md`](/managed-workstreams/)——`ai-memory run` 的跨外壳（cross-harness）连续性。
- [`docs/agent-messaging.md`](/agent-messaging/)——跨项目的智能体间收件箱/队列与启动时的热上下文提示。
- [`docs/cross-project-profile.md`](/cross-project-profile/)——以默认值形式交付、位于仓库规则之下的跨项目操作者画像（profile）。
- [`docs/local-embeddings.md`](/local-embeddings/)——进程内 Candle 嵌入模型（`all-MiniLM-L6-v2`、`multilingual-e5-small`、`bge-small-en-v1.5`）、SHA-256 钉住与离线预置。
- [`docs/okf.md`](/okf/)——Open Knowledge Format（OKF v0.3）的包（bundle）布局、字段映射与导出行为。
- [`docs/companion-crates.md`](/companion-crates/)——可选伴随项目（如导入器）的边界。
- [`docs/desktop/`](https://github.com/akitaonrails/ai-memory/tree/main/docs/desktop)——GUI/桌面应用支持（Claude Desktop、Codex desktop、Antigravity IDE、ChatGPT/Grok desktop、Zed）的研究笔记与分阶段计划：逐应用核实的机制、捕获/去重设计、安装器 + CLI 共存。与 RFC #878 对账；做任何桌面捕获或托盘/安装器工作之前先读。
