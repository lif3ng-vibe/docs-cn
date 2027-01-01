# B7 锚点映射——development.md（B7 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
上游 docs/development.md（363 行英文）为新增页：H1 `Developing ai-memory` 落进 frontmatter title「开发」，H1 不在正文重复。结构 = 引言 1 段 + 12 个 ## 节：项目概览（核心设计 6 项粗体列表）、技术栈（10 项列表 + 2 段）、仓库布局（1 个 text 目录树代码块，树内说明注释按 companion-crates.md 先例翻译、路径/命令保留）、测试层级（4 段 + 1 个粗体引导段）、这些测试规则为何存在（3 项斜体列表）、配置键 / MCP 工具面 / Web UI 资产 / 伴随项目（各 1–5 项长列表）、平台注意（3 项列表，Windows 项内嵌缩进 toml 块 + 续段）、Shell 检查与 CI 工作流（6 项列表）、文档地图（20 项列表），全部逐段翻译，无跳段。
本页自锚链接 0 处。站内出链（均为上游已链接目标）：`management-ui.md` → `/management-ui/`、`ARCHITECTURE.md` → `/architecture/`、`config-properties.md` → `/config-properties/`、`design-decisions.md` → `/design-decisions/`、`install.md` → `/install/`、`cookbook.md` → `/cookbook/`、`comparison.md` → `/comparison/`、`competitive-parity.md` → `/competitive-parity/`、`security-boundaries.md` → `/security-boundaries/`、`external-lifecycle.md` → `/external-lifecycle/`、`lifecycle-ops.md` → `/lifecycle-ops/`、`localization.md` → `/localization/`（本批自身页）、`auto-improvement-loop.md` → `/auto-improvement-loop/`、`users.md` → `/users/`、`managed-workstreams.md` → `/managed-workstreams/`、`agent-messaging.md` → `/agent-messaging/`、`cross-project-profile.md` → `/cross-project-profile/`、`local-embeddings.md` → `/local-embeddings/`（本批自身页）、`okf.md` → `/okf/`、`companion-crates.md` → `/companion-crates/`。上游未链接的行内代码 `research-2026-landscape.md`（comparison 行）按原文保留为行内代码，不做链接。清单外目标一律上游绝对链接：`../AGENTS.md` → blob/main/AGENTS.md、`docs/desktop/`（目录）→ tree/main/docs/desktop。
术语：整编（consolidation）、观察（observation）、交接（handoff）、嵌入（embedding）、嵌入提供方（embedding provider）、托管工作流（managed workstream）、台账（ledger）、事实来源（source of truth）、出处（provenance）、重排器（reranker）、自动改进（auto-improvement）、生命周期钩子（lifecycle hook）、标记文件（marker file）、检查点（checkpoint，git/libgit2 语境）、菜单栏应用（menu bar app）、管理控制台（management console）、跨外壳（cross-harness）、归因（attribution）、认证阶梯（auth ladder）、画像（profile）、包（bundle）、守卫（guard）、咬合（bite）、中继（relay）、evals 框架（harness）、提示面（prompt surface）；crate 名、cargo/npm/swift/uv 命令、环境变量、`.github/workflows/*`、CodeQL 查询名、MCP 2026-07-28 等版本号、测试名（`the_shipped_default_config*`、`every_cli_diagnostic_has_a_catalog_entry` 类）、报错原文（`409 managed run is not active`）不译。
粗体闭合红线核对：所有中文粗体（「**markdown-in-git 是事实来源（source of truth）**。」「**LLM 是选择启用的**。」「**pre-push 钩子**：」等）句读均在闭合 ** 之外，无违规。

## Project overview | 项目概览 | 项目概览
## Technology stack | 技术栈 | 技术栈
## Repository layout | 仓库布局 | 仓库布局
## Test tiers | 测试层级 | 测试层级
## Why the testing rules exist | 这些测试规则为何存在 | 这些测试规则为何存在
## Config keys | 配置键 | 配置键
## MCP tool surface | MCP 工具面 | mcp-工具面
## Web UI assets | Web UI 资产 | web-ui-资产
## Companions | 伴随项目 | 伴随项目
## Platform notes | 平台注意 | 平台注意
## Shell checks and CI workflows | Shell 检查与 CI 工作流 | shell-检查与-ci-工作流
## Documentation map | 文档地图 | 文档地图
