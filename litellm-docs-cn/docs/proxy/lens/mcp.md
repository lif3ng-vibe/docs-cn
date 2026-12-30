---
title: "Lens MCP 服务器"
description: "把 MCP 客户端连接到 Lens，查看 Agent 追踪记录；拥有管理员权限时，还可以读取发现、追踪信号和报告。"
slug: "/proxy/lens/mcp"
---

# Lens MCP 服务器

{/* keep-version-note: The MCP endpoint ships with the Lens server, independent of a LiteLLM release. */}

Lens 内置了只读的 [Lens MCP 服务器](https://modelcontextprotocol.io)（Model Context Protocol）。可以用它检查 Agent 的运行、步骤、错误和已记录的花费。使用管理员凭据时，代理管理员和只读管理员查看者还可以检查发现、追踪信号和报告。

## 标准 MCP 设置

打开 **Connectors > Set up Lens MCP**。选择你的客户端或 **Other**，为连接命名，并选择一个过期时间。创建之后，从 **Standard MCP setup** 复制 URL，然后用 Streamable HTTP 和 `Authorization: Bearer <credential>` 请求头配置客户端。

| 部署方式 | URL | 凭据 |
| --- | --- | --- |
| 通过 LiteLLM 使用 Lens | `https://gateway.example.com/lens/mcp/<connection-id>` | 使用你的 LiteLLM 密钥，或为同一用户创建一个具备 Lens 读取权限的密钥。 |
| 独立 Lens | `https://lens.example.com/lens/mcp/<connection-id>` | 使用创建时仅显示一次的专用 Lens MCP 令牌，并把它保存到密钥存储中。 |

请使用 Setup 中显示的原始 URL。追踪密钥可以发送追踪记录，但不能读取它们。Viewer 角色无法自行创建命名连接。

## 特定客户端的设置

展开 **Client-specific setup**，可以查看 Codex、Claude Code 或 Cursor 的配置说明。在启动客户端之前，先按 Setup 中的说明设置好凭据环境变量，然后复制生成的配置。例如，在 Codex 中配置网关连接使用：

```sh
codex mcp add lens --url 'https://gateway.example.com/lens/mcp/<connection-id>' \
  --bearer-token-env-var LITELLM_API_KEY
```

在 Setup 中试用入门提示词。当 Lens 在所选时间窗口内记录到一次成功的工具调用后，会出现 **Connected**。如果调用成功却没有找到追踪记录，可以发送一条追踪记录或放宽过滤条件。关闭 **Demo data** 即可创建真实连接。

## 查看访问权限与用量

**Access** 列出连接的拥有者、作用域、过期时间和吊销状态。**Usage** 记录工具名称、错误和最近使用时间，不会存储参数、结果、提示词或凭据。

专用的独立 MCP 令牌可以通过其命名端点读取工作区的全部追踪记录，但不会授予对发现、信号、报告或其他 Lens API 的访问权限。网关连接会强制执行调用者当前的 LiteLLM 用户、团队和角色权限。属于其他用户的密钥无法使用命名连接。吊销连接并不会吊销 LiteLLM 密钥或其其他权限。

直接的 `/lens/mcp` 端点也接受通过已连接网关传入的 LiteLLM 密钥，以及 Lens 本身的独立 Lens 管理员凭据。如果不需要命名连接，可以直接使用该端点。在独立部署上，请妥善保管管理员凭据；它在 MCP 之外同样授予管理员权限。参见 [Lens 访问参考](./api.md#access)。

## 通过 LiteLLM MCP 网关使用 Lens

在内置了 Lens MCP 集成的 LiteLLM 版本上，已连接的 Lens 实例会以 `lens` 服务器的形式出现，无需手动注册。把 MCP 客户端的 Streamable HTTP URL 设为 `https://gateway.example.com/mcp`，并使用你自己的 LiteLLM 密钥作为 Bearer 凭据。密钥和团队需要拥有与其他服务器相同的 MCP 服务器授权。对于普通用户，即使服务器授权由团队提供，也要用 `user_id` 把密钥分配给该用户。LiteLLM 会以经过认证的调用者身份把请求转发给 Lens，Lens 则应用该调用者的追踪范围和管理员角色。不需要共享的 MCP 凭据，也不需要命名的 Lens 连接。

如果你已经注册过名为 `lens` 的服务器，LiteLLM 会保留该注册。要使用内置服务器，请重命名现有条目并重启网关。

在更旧的 LiteLLM 版本上，你可以使用直接的 `/lens/mcp` 端点，或手动注册一个[远程 Streamable HTTP 服务器](/docs/mcp)。手动注册时，上游请求需要携带该 URL 处 Lens 接受的凭据。你可以为每个用户注册一个单独的命名 Lens URL，并使用该用户的凭据。不要为这些条目配置共享的管理员凭据；Lens 会评估它实际收到的凭据。

## 工具

使用 `tools/list` 查看你的 Lens 版本和凭据支持哪些工具。如果你的 Lens 版本只提供五个追踪工具，它们仍然可以通过内置网关使用。升级 Lens 即可为管理员添加分析工具。

| 工具 | 返回内容 | 所需权限 |
| --- | --- | --- |
| `list_agents` | 已发送追踪记录的 Agent，以及运行数和失败数。 | Trace read |
| `list_traces` | 最近的追踪记录，包含状态、模型、Token 数、成本和输入预览。可按 `agent` 或 `hours` 过滤（默认 24），用 `cursor` 翻页。 | Trace read |
| `get_trace` | 一次运行的摘要、Agent 和 span。用 `cursor` 和 `page_size` 翻页。 | Trace read |
| `get_trace_conversation` | 一次运行会话中更早的用户和 Agent 轮次，按时间从早到晚。 | Trace read |
| `get_span` | 给定 `trace_id` 和 `span_id`，返回该 span 的完整输入、输出和属性。 | Trace read |
| `list_findings` | 发现的摘要，包含 ID、标题、优先级和状态。可按 `investigation_id` 过滤。 | Admin read |
| `get_finding` | 给定 `investigation_id` 和 `finding_id`，返回带证据的发现。 | Admin read |
| `get_trace_signals` | 给定 `trace_id` 的已存储信号标记和分类状态。如果存在，传入 `list_traces` 返回的 `trace_ref` 即可读取该运行的分类结果。此工具不会执行信号评估。 | Admin read |
| `list_reports` | 已保存的 Lens 报告摘要，按时间从新到旧。 | Admin read |
| `get_report` | 给定 `report_id`，返回已保存的报告及其可用的结果和引用。 | Admin read |

**Trace read**（追踪读取）的作用范围是该凭据可以读取的追踪记录。只要追踪列表提供了 `trace_ref`，就请把它传入，这样后续工具读取的才是同一次运行。当 LiteLLM 网关为调用计价时，`spend` 字段以美元计。

**Admin read**（管理员读取）需要代理管理员、只读管理员查看者，或使用直接端点的独立 Lens 管理员。仅有追踪读取权限并不能访问发现、信号或报告，即使它们引用了可读的追踪记录。Lens 只会向符合条件的凭据公开分析工具，并拒绝未授权的调用。

该端点接受 JSON-RPC POST 请求，包括最多 16 个请求的批量调用。它不保留 MCP 会话，也不提供 OAuth 或服务器事件流。对 MCP URL 发送 GET 会返回 HTTP 405。这些工具不能修改发现、触发评估或生成报告。
