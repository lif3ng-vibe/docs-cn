---
title: "设计：第一方 Hermes 记忆提供方插件"
description: "Hermes 经其记忆提供方（memory provider）插件 API 以纯 HTTP 接入远程 ai-memory 服务器，容器化 Hermes 无需同机二进制或自定义镜像；插件是 Python companion，净室实现并致谢社区插件。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/design-hermes-memory-provider-plugin.md"
---

**状态：已接受，实施进行中**。由 #2183 追踪（#172 的后续）。

## 问题

Hermes 被列为受支持的智能体外壳（harness），但 ai-memory 生成的集成假定 `ai-memory` 二进制就在 Hermes 旁边：生成的钩子在每个生命周期事件都外调一次该二进制，生成的 MCP 条目则经 stdio 运行 `ai-memory mcp-bridge`。当 Hermes 运行在其官方 `nousresearch/hermes-agent` 容器里、而 ai-memory 作为自己的容器运行时，该二进制并不在 Hermes 镜像里。运维者于是不得不烘焙一个把二进制拷进去的自定义 Hermes 镜像（每次 Hermes 与 ai-memory 发版都要重新构建），或者把正确架构的二进制下载进数据卷并把每个钩子指向一个绝对路径。没有任何东西负责安装或更新该二进制；升级服务器要重复这一手工步骤；二进制与服务器之间的版本偏差（version skew）也没有任何成文的安全保证。每个钩子事件还要另起一个全新进程（六个条目，各 20 秒超时）。

Hermes 有一个只需要 HTTP 的记忆提供方（memory provider）插件 API：一个服务器 URL、一个 token 与一个 HTTP 客户端。@MrLuciano 的社区插件已经用上了它（`MrLuciano/ai-memory-hermes-plugin`）。本设计交付一个第一方插件，经 ai-memory 的公共 HTTP 与 MCP 面与远程 ai-memory 服务器对话，于是容器化的 Hermes 既不需要 ai-memory 二进制，也不需要自定义镜像。

## 边界：这是 companion，不是核心

按 [companion 清单](/companion-crates/)的口径，ai-memory 始终是记忆基底（substrate），companion 经公共 HTTP/MCP 面集成，而不是给核心打补丁。本插件是一个 companion：

- 它位于 `companions/ai-memory-hermes/`，不是 workspace 成员，也不向服务器二进制或其 Docker 镜像带入任何东西；
- 它用 Python 写，因为 Hermes 的插件生态是 Python（`agent.memory_provider.MemoryProvider`、`pyproject.toml` 依赖解析），符合「另一种语言只在其目标生态要求之处出现」的规则（TypeScript SDK 与 Swift 应用是先例）；
- 它用 `POST /hook` 做生命周期捕获，用只读的 `/api/v1` 端点做召回、简报与启动时的项目检查。它从不假定二进制与之同机。

Hermes 自己的开发者指南声明：随附的第一方提供方（Hermes `plugins/memory/` 之下的那些）已对新成员关闭，因此本插件从本仓库分发、以用户/包插件的形式装进 Hermes，而不上游进 Hermes。

## 许可：净室实现，并致谢

issue 建议直接采纳社区插件。我们不拷贝它：其作者尚未同意改换许可，其许可证也未经清理以便收录于此。第一方插件按净室实现（clean-room）写成，只面对两样我们可控或已公开成文的东西：Hermes 已发布的 `MemoryProvider` API 与 ai-memory 自己的公共 HTTP/MCP 契约。它在 README 里把社区插件作为先前技术（prior art）致谢。如果其作者（`MrLuciano`）日后想以本仓库的许可贡献他们的实现，那是一条独立的、受欢迎的路径，并将取代本路径。

## Hermes 提供方 API → ai-memory 表面

Hermes 调用这些 `MemoryProvider` 钩子（出自其开发者指南）。插件把每一个映射到公共 ai-memory 面：

| Hermes 钩子 | 时机 | ai-memory 面 |
|---|---|---|
| `is_available()` | 智能体初始化，无网络 | 仅本地配置检查（URL 存在） |
| `initialize(session_id, **kwargs)` | 启动时一次 | 像原生钩子那样从配置、标记文件、git 远端或 `cwd` 解析项目；报告存于更早项目名下的历史（`GET /api/v1/projects`、`GET .../sessions`） |
| `system_prompt_block()` | 系统提示词组装 | `GET /api/v1/workspaces/{ws}/projects/{p}/briefing` |
| `prefetch(query, *, session_id)` | 每回合前（召回） | `GET /api/v1/search`，长提示词用 `POST`（与 `memory_query` 同序）；以 Hermes 的溢出上限（spill ceiling）为界 |
| `queue_prefetch(query, ...)` | 回合后预热，跑在 Hermes 的后台 worker 上 | 同一搜索路径，尽力而为 |
| `sync_turn(user, assistant, *, session_id, messages)` | 每回合后，跑在 Hermes 的后台 worker 上 | 用户提示词非空时向 `POST /hook` 发 `event=user-prompt`，带该回合自己的 `session_id` |
| `on_session_switch(new_session_id, ...)` | Hermes 开始或恢复另一个会话 | 无；此后不带 `session_id` 的捕获改用新 id |
| `get_tool_schemas()` | 提供方注册 | 无；插件不加任何工具（`[]`） |
| `on_session_end(messages)` | 对话结束 | 向 `POST /hook` 发 `event=session-end` |
| `on_memory_write(action, target, content, metadata)` | 内建记忆写入 | 经 MCP `memory_write_page` 的可选镜像（Phase 4） |
| `shutdown()` | 进程退出 | 关闭 HTTP 客户端 |

该提供方经 `httpx` 读取 JSON。召回用 `/api/v1/search`；规则、最近页面与待处理交接及消息的计数用项目的 `briefing` 端点。在 `initialize` 时它还读取项目与会话清单，以便对存于更早项目名下的记忆发出警告。

`initialize` 向 `POST /hook` 发送 `event=session-start`。每次捕获用单独一个请求。`202 Accepted` 响应可能在观察落库之前就到达。插件记录并丢弃失败的请求。它不发送 `ingest_key`，因此在响应丢失后重放一次回调可能造成第二条观察。需要处理回执（acknowledgment）的生产者可用[外部生命周期契约](/external-lifecycle/#有序批次与恢复)。

Phase 4 提议把 Hermes 自己的内建记忆写入（`on_memory_write`）经 MCP 或 `/admin/write-page` 镜像过来。

Hermes 在其串行化的后台 worker 上分发 `sync_turn` 与 `queue_prefetch`。两个钩子都在那里完成 HTTP 调用，这样管理器能保持请求顺序、携带 profile 上下文，并在关闭时等待已入队的请求。服务器可以并发处理已受理的事件。

所有路径都从 `kwargs["hermes_home"]` 推导；`register()` 返回一个全新实例，没有任何模块/类级状态。

## 配置与安装

`get_config_schema()` 声明 `hermes memory setup` 会提示的字段：

- `server_url`（必填，`url`），例如 `http://ai-memory:49374`；
- `token`（`secret: true`，写入 `.env` 为 `AI_MEMORY_AUTH_TOKEN`）：服务器 bearer；对回环/匿名服务器可选；
- `workspace` / `project`（可选）：显式作用域覆盖；否则插件像任何其他客户端那样从 Hermes 的 `cwd` 解析作用域。它移植了标记文件遍历、主目录路由与远端命名（`ai_memory_hermes/scope.py`），并把与原生钩子相同的路由字段发给服务器。远端用 `git remote -v` 读取，限时两秒，不经 shell，也不继承 `GIT_*` 变量。

`save_config()` 写入非秘密字段；token 留在 Hermes 的 `.env` 里。Hermes 一侧不需要任何 ai-memory 二进制、配置文件或数据目录。

## 版本偏差安全性

插件不钉住任何服务器版本。若服务器缺少所需端点或拒绝某个请求，插件对失败的读取返回空上下文，对失败的捕获记录并丢弃。Hermes 可以继续该回合。

## 打包与安装

```
companions/ai-memory-hermes/
  ai_memory_hermes/  # MemoryProvider、HTTP 客户端、作用域解析、register(ctx)
  plugin.yaml        # name、version、description、hooks、python_dependencies
  pyproject.toml     # 入口点 hermes_agent.memory_providers、httpx 依赖
  README.md          # 用法、发布步骤、对社区插件的致谢
  tests/
```

发行物是 PyPI 上的 `ai-memory-hermes`，首个发行发布后即可用。把它装进运行 Hermes 的 Python 环境，然后运行 `hermes memory setup`：

```
python -m pip install ai-memory-hermes
```

在此之前，`python -m pip install ./companions/ai-memory-hermes` 从源码树安装它。Hermes 经 `hermes_agent.memory_providers` 入口点找到它。从 Hermes 容器到 ai-memory 容器只有 HTTP 出站。

插件独立地版本化与发布。`.github/workflows/hermes-publish.yml` 只由 `main` 手动触发运行。一个没有 OIDC token 的构建 job 做 lint、测试、构建并检查包；第二个 job 处于 `pypi` 环境要求的评审者之后，用其 OIDC token 换取短期 PyPI 凭据并上传该工件。步骤见 [README](https://github.com/akitaonrails/ai-memory/blob/main/companions/ai-memory-hermes/README.md#release-maintainers)。

## 测试

- 单元：对一个 stub HTTP 服务器验证每个钩子都映射到正确的请求（召回 → `GET /api/v1/search`，简报 → `GET .../briefing`，`sync_turn` → `POST /hook`），包括「失败即丢弃」契约。可用处复用 Hermes 的 `MemoryManager` 测试框架（`add_provider`/`initialize_all`/`sync_all`/`on_session_end`）。
- 集成：让插件对着一个真实的本地 ai-memory 服务器运行（如 TS SDK 的集成测试那样），断言一次捕获的回合变成一条观察，且后续的 `prefetch` 能召回它。
- 该 companion 独立于 Rust workspace 运行自己的门（`ruff`/`pytest` 等价物）；核心 workspace 里没有任何东西依赖它。

## 分阶段实施

1. 搭起 `companions/ai-memory-hermes/` 脚手架：提供方骨架、`plugin.yaml`、`pyproject.toml`、配置 schema、README（含致谢），以及一个包着 bearer token 的瘦 HTTP 客户端。
2. 召回 + 简报：`prefetch`/`queue_prefetch`/`system_prompt_block` 走 `GET /api/v1/search` 与 `GET .../briefing`，带上溢出上限与上下文线程处理。
3. 捕获用 `POST /hook`。原先关于带生产者出处与稳定重试 id 的 `POST /hook/batch` 的提案仍未实现。
4. 写入镜像（可选，默认关闭）：`on_memory_write` → 经 MCP 工具端点或 `/admin/write-page` 的 `memory_write_page`/删除。
5. 文档：cookbook 条目 + 支持矩阵里说明 Hermes-in-Docker 不再需要二进制的一句注记；为二进制同机部署的情形保留钩子/MCP 配方。

## 备选方案

- 让社区插件保持第三方（#172 的结果）：每个用户都要自己审查并跟踪一个外部仓库。
- 为二进制文档化一个自定义镜像/bind-mount 配方：可行，但始终是手工的，且每次升级都要重来。
- 向 Hermes 上游一个随附提供方：Hermes 核心对新随附提供方关闭。
