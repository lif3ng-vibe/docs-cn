# B9 锚点映射——design-hermes-memory-provider-plugin.md（B9 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
上游 docs/design-hermes-memory-provider-plugin.md（192 行英文，段落硬换行）为新增页：H1 `Design: first-party Hermes memory-provider plugin` 落进 frontmatter title「设计：第一方 Hermes 记忆提供方插件」，H1 不在正文重复。结构 = 状态粗体段 1 段 + 引言 2 段 + 10 个 ## 节（问题 2 段；边界 1 段 + 3 项列表 + 1 段；许可 1 段；API 映射表 3 列 × 12 行 + 4 段；配置 3 项列表 + 1 段；版本偏差 1 段；打包 2 个代码块 + 3 段；测试 3 项；分阶段 5 步；备选 3 项），全部逐段完整翻译，无跳段、无删行；目录树代码块的 `#` 注释按口径翻译。
本页自锚链接 0 处。站内出链 2 处：[companion-crates.md](companion-crates.md) → `/companion-crates/`（落地页）；[external-lifecycle.md#ordered-batches-and-recovery](external-lifecycle.md) → `/external-lifecycle/#有序批次与恢复`（锚为该页 ### 中文标题 slug）。清单外目标 1 处：`../companions/ai-memory-hermes/README.md#release-maintainers` → 上游 GitHub blob 绝对链接 `https://github.com/akitaonrails/ai-memory/blob/main/companions/ai-memory-hermes/README.md#release-maintainers`（与已落地 companion-crates.md 所用 URL 一致）；#2183/#172 为行文提及的 issue 号，MrLuciano 插件仓库名保留行内代码，均不做链接。
术语：智能体外壳（harness）、记忆提供方（memory provider）、净室实现（clean-room）、先前技术（prior art）、版本偏差（version skew）、标记文件（marker file）、瘦 HTTP 客户端（thin HTTP client，随 thin CLI 口径）、companion/Python/TypeScript SDK/Swift/PyPI/OIDC/bearer/stdio/HTTP/MCP 不译；`ai-memory-hermes`、`MrLuciano/ai-memory-hermes-plugin`、`nousresearch/hermes-agent`、`agent.memory_provider.MemoryProvider`、`pyproject.toml`、`plugin.yaml`、`ai_memory_hermes/scope.py`、`hermes_agent.memory_providers`、`kwargs["hermes_home"]`、`get_config_schema()`、`save_config()`、`server_url`/`token`/`workspace`/`project`、`AI_MEMORY_AUTH_TOKEN`、`GIT_*`、`POST /hook`、`POST /hook/batch`、`/api/v1/search`、`/api/v1/workspaces/{ws}/projects/{p}/briefing`、`GET /api/v1/projects`、`GET .../sessions`、`/admin/write-page`、`memory_write_page`、`memory_query`、`event=session-start`/`event=user-prompt`/`event=session-end`、`ingest_key`、`202 Accepted`、`httpx`、`git remote -v`、`.env`、`hermes memory setup`、`.github/workflows/hermes-publish.yml`、`pypi` environment、`ruff`/`pytest`、`add_provider`/`initialize_all`/`sync_all`/`on_session_end`、`is_available()`/`initialize(...)`/`system_prompt_block()`/`prefetch(...)`/`queue_prefetch(...)`/`sync_turn(...)`/`on_session_switch(...)`/`get_tool_schemas()`/`on_session_end(...)`/`on_memory_write(...)`/`shutdown()`、`plugins/memory/`、`companions/ai-memory-hermes/`、`memory setup` 等键/路径/命令名均不译。
粗体闭合红线核对：状态句按红线改写为「**状态：已接受，实施进行中**。由 #2183 追踪（#172 的后续）」——句号移出粗体；其余粗体仅 1 处且无句读收尾，无 `**……。**后文` 违规。

## Problem | 问题 | 问题
## Boundary: this is a companion, not core | 边界：这是 companion，不是核心 | 边界这是-companion不是核心
## Licensing: clean-room, with credit | 许可：净室实现，并致谢 | 许可净室实现并致谢
## Hermes provider API → ai-memory surface | Hermes 提供方 API → ai-memory 表面 | hermes-提供方-api--ai-memory-表面
## Configuration and setup | 配置与安装 | 配置与安装
## Version-skew safety | 版本偏差安全性 | 版本偏差安全性
## Packaging and install | 打包与安装 | 打包与安装
## Testing | 测试 | 测试
## Phased implementation | 分阶段实施 | 分阶段实施
## Alternatives considered | 备选方案 | 备选方案
