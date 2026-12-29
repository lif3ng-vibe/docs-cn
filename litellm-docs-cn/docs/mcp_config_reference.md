# MCP 配置参考

这是接入 LiteLLM MCP 网关的权威决策参考：用哪个端点、配哪种传输，以及两层认证如何配合。具体配置步骤与提供商要求见各链接指南

端点示例以 `http://localhost:4000` 作为代理地址，请替换成你自己的。把 `LITELLM_API_KEY` 设为一把能访问所选 MCP 服务器的密钥。按 URL 或请求头选择服务器是在收窄既有访问权限，并不会授予新权限；密钥与团队的授权见 [MCP 访问授权](./mcp_grant_access)

## 协议版本 {#protocol-version}

网关与上游 MCP 服务器在 `initialize` 阶段协商协议版本。LiteLLM v1.101.0（`18243cd7`）锁定 MCP SDK 1.28.1，该版本上的一次网关初始化协商到 `2025-11-25`；LiteLLM v1.103.0-rc.1（`ccf5e8c9`）锁定 SDK 2.2.0。仅凭 SDK 锁定版本或协商到的版本号，不能断言所有可选协议能力都受支持——请检查你所连端点返回的 `capabilities`

不存在按服务器配置 `spec_version` 的受支持字段。旧版委托认证（delegated-auth）发现探测发送 `2025-06-18`；该探测与客户端及上游 SDK 的协商是两回事

## 两层认证

网关认证与上游认证分开配置，凭据也请分开保管

1. **网关认证（客户端到 LiteLLM）。** 用你的 LiteLLM 虚拟密钥，放在 `x-litellm-api-key` 请求头里（`x-litellm-api-key: Bearer <key>`）。`Authorization: Bearer sk-...` 也能用，但 MCP 流量建议用 `x-litellm-api-key`，把 `Authorization` 头留给 OAuth 令牌与上游凭据。需要单独发送上游 bearer 令牌时务必用专用头
2. **上游认证（LiteLLM 到 MCP 服务器）。** 按服务器用 `auth_type` 配置（静态密钥、OAuth、SigV4 等），或由客户端按请求经 `x-mcp-{server_alias}-{header_name}` 请求头提供。见[上游认证矩阵](#upstream-auth-matrix)

如果你在调试头里看到上游 MCP 服务器收到的是你的 LiteLLM 密钥（显示 `SAME_AS_LITELLM_KEY`），说明你把 LiteLLM 密钥放进了 `Authorization`，而该服务器会把 `Authorization` 原样转发到上游。把它挪到 `x-litellm-api-key`。参见[调试 OAuth](./mcp_oauth#oauth-调试)

## 端点矩阵 {#endpoint-matrix}

| 端点 | 协议 | 适用场景 | 所需请求头 | 服务器范围 | 预期响应 |
|----------|----------|----------|------------------|--------------|-------------------|
| `/mcp` | MCP JSON-RPC（streamable HTTP） | 直接的 MCP 客户端（Claude Desktop/Code、Cursor、MCP Inspector、FastMCP）要看到密钥可访问的全部服务器 | `x-litellm-api-key: Bearer sk-...`；可选 `x-mcp-servers: <name1>,<group1>` 收窄范围 | 密钥/团队有权使用的全部服务器，可用 `x-mcp-servers` 收窄 | MCP `initialize` / `tools/list` / `tools/call` JSON-RPC 响应；工具名带服务器别名前缀（如 `github_mcp-search_issues`） |
| `/{server_name}/mcp` 或 `/mcp/{server_name}` | MCP JSON-RPC（streamable HTTP） | 直接的 MCP 客户端只看一个服务器（或逗号分隔列表 `/{name1,name2}/mcp`）。两种 URL 形式行为一致 | `x-litellm-api-key: Bearer sk-...` | 仅指定服务器、工具集或访问组 | 相同的 JSON-RPC 响应，限定在该服务器。对于单服务器场景，可以[从工具名中移除服务器名](#remove-the-server-name-from-tool-names) |
| `/toolset/{toolset_name}/mcp` | MCP JSON-RPC（streamable HTTP） | 直接的 MCP 客户端只看某个[工具集](./mcp_toolsets)里的工具 | `x-litellm-api-key: Bearer sk-...` | 指定工具集 | 相同的 JSON-RPC 响应，限定在该工具集 |
| `tools` 内的 `server_url: "litellm_proxy"` | LLM API（`/v1/responses` 或 `/v1/chat/completions`） | 让 LLM 在一次补全中发现并执行 MCP 工具。`litellm_proxy` 是字面哨兵值，不是 URL | LLM 请求带 `Authorization: Bearer sk-...`；按服务器上游凭据经 `x-mcp-...` 头或工具的 `headers` 对象提供 | 全部有权服务器，或用 `litellm_proxy/mcp/<server_alias>` 指定服务器或工具集 | Responses / Chat Completions 输出；`require_approval: "never"` 允许直接执行模型选中的工具 |
| `GET /v1/mcp/server` | REST | 列出已配置的服务器，取真实 `server_id` / `server_name` | `Authorization: Bearer sk-...` 或 `x-litellm-api-key: sk-...` | 密钥可见的全部服务器 | 服务器对象 JSON 数组 |
| `GET /mcp-rest/tools/list` | REST | 不经 LLM 或 MCP 客户端，走纯 HTTP 列出工具 | 同上 | 全部可访问服务器，或用 `?server_id=` 指定一个 | 含 `tools`、`error`、`message` 的 JSON 对象；见 [MCP REST API](./mcp_rest_api) |
| `POST /mcp-rest/tools/call` | REST | 走纯 HTTP 执行一个已知工具 | 同上，另加 `Content-Type: application/json` | 必填的 `server_id` 请求体字段指定的服务器 | JSON 工具结果；错误形态见 [MCP REST API](./mcp_rest_api) |

一句话选择规则：会说 MCP 的客户端连 `/mcp`（全部有权服务器）或 `/{server_name}/mcp`（单服务器）；在 `/v1/responses` 或 `/v1/chat/completions` 里由 LLM 驱动的工具使用，用字面量 `server_url: "litellm_proxy"`；没有 MCP 客户端的脚本化 HTTP 调用用 `/mcp-rest/*`

`litellm_proxy` 用在发给 LiteLLM LLM API 的请求里。聚合形式 `litellm_proxy/mcp` 用途相同，但新示例请统一用 `litellm_proxy`；指定服务器或工具集用 `litellm_proxy/mcp/<name>`。这些选择器不是网络 URL——直接调用托管 LLM API 时，要提供可访问的 `https://<proxy-host>/mcp` 地址

一个最小的直连客户端请求，可用作冒烟测试：

```bash
curl -s -X POST http://localhost:4000/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -H "x-litellm-api-key: Bearer $LITELLM_API_KEY" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
```

预期得到 JSON-RPC `result`，其 `tools` 数组包含密钥可访问服务器返回的带前缀工具名。某个上游没有返回工具时，可在 `result._meta` 里查看按服务器的结果。`401` 表示网关凭据错误；`/{server_name}/mcp` 返回 `404` 表示该服务器名、工具集或访问组不存在

## 从工具名中移除服务器名

<SinceVersion v="1.117.0" />

LiteLLM 会把服务器名放在每个工具名前面，因此名为 `deepwiki_mcp` 的服务器上的 `ask_wiki_question` 会显示为 `deepwiki_mcp-ask_wiki_question`。这样在客户端同时使用多台服务器时可以区分工具。如果你的客户端只连一台服务器、且需要工具的原始名称，请在 `config.yaml` 中开启 `mcp_remove_single_server_prefix`，然后重启代理：

```yaml title="config.yaml"
general_settings:
  mcp_remove_single_server_prefix: true
```

该设置默认关闭。它作用于网关上的所有 MCP 服务器，但仅在客户端连接到单服务器 URL 时生效。下表展示客户端看到的 `ask_wiki_question` 名称：

| 客户端连接到 | 设置关闭时 | 设置开启时 |
|--------------------|-------------|------------|
| `/mcp/deepwiki_mcp` 或 `/deepwiki_mcp/mcp` | `deepwiki_mcp-ask_wiki_question` | `ask_wiki_question` |
| `/mcp`（无论是否带 `x-mcp-servers`） | `deepwiki_mcp-ask_wiki_question` | `deepwiki_mcp-ask_wiki_question` |
| `/deepwiki_mcp,github_mcp/mcp` | `deepwiki_mcp-ask_wiki_question` | `deepwiki_mcp-ask_wiki_question` |

提示词（prompts）、资源（resources）与资源模板遵循同样的规则。工具集与访问组保留服务器名。

要检查客户端拿到的名称，在该服务器的 URL 上列出工具：

```bash
curl -s -X POST http://localhost:4000/mcp/deepwiki_mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -H "x-litellm-api-key: Bearer $LITELLM_API_KEY" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
```

`tools` 数组中会包含 `"name":"ask_wiki_question"`。

### 更新保存了旧名称的客户端

设置开启后，`deepwiki_mcp-ask_wiki_question` 在该服务器的 URL 上会失效，调用它将返回 `Unknown tool`。如果客户端在提示词或允许列表中保存了旧名称，请改为 `ask_wiki_question`。密钥或团队上的工具权限无需更改，因为 LiteLLM 仍按相同的名称进行校验。

### 工具保留服务器名的情形

当简称可能引起歧义时，LiteLLM 会保留服务器名：

- 简称与 LiteLLM 自带的工具重名（例如 `mcp_tool_search`），或与另一个工具的显示名相同。
- URL 中的名称同时也是另一台服务器的名称，或属于一个包含其他服务器的访问组。

[MCP 工具搜索](./mcp_tool_search)的结果同样保留服务器名。请用 `mcp_tool_call` 运行这些工具。

## 传输矩阵 {#transport-matrix}

`transport` 描述 LiteLLM 如何连接上游 MCP 服务器。客户端始终经 streamable HTTP 访问 LiteLLM，与上游传输方式无关

`config.yaml` 里省略 `transport` 时，加载器默认 `http`（streamable HTTP）；管理 API 的创建/更新请求模型默认 `sse`。两个入口都请显式设置 `transport`，避免依赖不同的默认值

```yaml title="config.yaml: the three transports side by side" showLineNumbers
mcp_servers:
  # Streamable HTTP（默认）：需要 url
  deepwiki_mcp:
    url: "https://mcp.deepwiki.com/mcp"
    transport: "http"

  # SSE：需要 url，transport 必须显式设置
  legacy_mcp:
    url: "https://your-sse-server.example.com/sse"
    transport: "sse"

  # stdio：需要 command，url 不使用；由 LiteLLM 启动进程
  everything_mcp:
    transport: "stdio"
    command: "npx"
    args: ["-y", "@modelcontextprotocol/server-everything@2026.8.31"]
```

| 传输 | 必填字段 | 适用场景 | 预期行为 |
|-----------|-----------------|-------------|-------------------|
| `http`（YAML 默认） | `url` | 任何现代远程 MCP 服务器；即 MCP streamable HTTP 传输 | LiteLLM 向 `url` POST JSON-RPC 并流式接收响应 |
| `sse` | `url`、`transport: "sse"` | 只暴露 SSE 端点的旧式服务器 | LiteLLM 到 `url` 打开 SSE 流 |
| `stdio` | `transport: "stdio"`、`command`；可选 `args`、`env` | 在代理宿主机上以子进程启动的本地 MCP 服务器 | LiteLLM 拉起 `command` 并经 stdin/stdout 说 MCP。按请求头可用 `${X-HEADER-NAME}` 语法映射进 `env`；见[请求头到环境变量转发](./mcp#将请求头传入-stdio-环境变量) |

SSE 示例请替换成一个在跑的旧式 SSE 服务器。stdio 示例要求代理宿主机装有 Node.js 与 `npx`，并拉起该锁定版本的演示服务器——它是一条连通性对照，生产环境请用你自己的服务器命令

在 UI（MCP Servers → Add New MCP Server）里，同样的三种传输显示为 Streamable HTTP、SSE 与 Standard Input/Output（stdio），stdio 配置以 JSON 粘贴

## 上游认证矩阵 {#upstream-auth-matrix}

`auth_type` 决定 LiteLLM 如何向上游 MCP 服务器认证。下面的 YAML 配置的是上游凭据；客户端仍需另行向网关认证。启动前请替换示例端点、注册所需的 OAuth 客户端，并在代理环境里设好各引用的密钥

```yaml title="config.yaml: upstream auth side by side" showLineNumbers
mcp_servers:
  # 1. none：服务器不需要凭据
  open_server:
    url: "https://mcp.example.com/mcp"
    transport: "http"
    auth_type: "none"

  # 2. 静态 API 密钥：以 X-API-Key 发送
  api_key_server:
    url: "https://mcp.example.com/mcp"
    transport: "http"
    auth_type: "api_key"
    auth_value: os.environ/MCP_API_KEY          # -> X-API-Key: <value>

  # 3. 静态 bearer 令牌：以 Authorization: Bearer 发送
  bearer_server:
    url: "https://mcp.example.com/mcp"
    transport: "http"
    auth_type: "bearer_token"
    auth_value: os.environ/MCP_BEARER_TOKEN     # -> Authorization: Bearer <value>

  # 4. 交互式 OAuth（PKCE）：每个用户经浏览器登录
  oauth_interactive_server:
    url: "https://mcp.example.com/mcp"
    transport: "http"
    auth_type: "oauth2"
    oauth2_flow: "authorization_code"
    client_id: os.environ/OAUTH_CLIENT_ID
    client_secret: os.environ/OAUTH_CLIENT_SECRET

  # 5. M2M OAuth（client_credentials）：LiteLLM 获取并刷新令牌
  oauth_m2m_server:
    url: "https://mcp.example.com/mcp"
    transport: "http"
    auth_type: "oauth2"
    oauth2_flow: "client_credentials"
    client_id: os.environ/M2M_CLIENT_ID
    client_secret: os.environ/M2M_CLIENT_SECRET
    token_url: "https://auth.example.com/oauth/token"
    scopes: ["tool.read", "tool.write"]

  # 6. OBO / 委托（RFC 8693 令牌交换）：每个请求交换用户令牌
  obo_server:
    url: "https://mcp.example.com/mcp"
    transport: "http"
    auth_type: "oauth2_token_exchange"
    token_exchange_endpoint: "https://auth.example.com/oauth/token"
    client_id: os.environ/OBO_CLIENT_ID
    client_secret: os.environ/OBO_CLIENT_SECRET
    audience: "https://mcp.example.com"
```

| `auth_type` | LiteLLM 发往上游的请求头 | 凭据来源 | 适用场景 | 配置指南 |
|-------------|-------------------------------|-------------------|----------|-----------|
| `none`（或省略） | 不因 `auth_type` 生成认证头 | 无 | 开放或靠网络防护的服务器 | |
| `api_key` | `X-API-Key: <auth_value>` | `auth_value` | 服务器要求密钥请求头 | |
| `bearer_token` | `Authorization: Bearer <auth_value>` | `auth_value` | 服务器要求静态 bearer 令牌 | |
| `basic` | `Authorization: Basic <base64(auth_value)>` | `auth_value` 为原始 `username:password` | 服务器使用 HTTP Basic | |
| `authorization` | `Authorization: <auth_value>` 原样 | `auth_value` | 服务器需要非标准 scheme | |
| `token` | `Authorization: token <auth_value>` | `auth_value` | GitHub 风格 token scheme | |
| `oauth2` + `oauth2_flow: authorization_code` | `Authorization: Bearer <per-user token>` | 每用户交互式 PKCE 登录 | 人类用户需逐个授权 | [MCP OAuth](./mcp_oauth#交互式-oauthpkce) |
| `oauth2` + `oauth2_flow: client_credentials` | `Authorization: Bearer <M2M token>` | LiteLLM 获取、缓存并刷新 | 后端服务，无人工参与 | [MCP OAuth M2M](./mcp_oauth#机器对机器m2m认证) |
| `oauth2_token_exchange` | `Authorization: Bearer <exchanged token>` | 用 RFC 8693 或 Entra OBO profile 交换调用方令牌 | 代表他人（on-behalf-of）/ 委托访问 | [MCP OBO Auth](./mcp_obo_auth) |
| `oauth2_id_jag` | `Authorization: Bearer <ID-JAG assertion-derived token>` | Okta ID-JAG 两步交换 | Okta AI 智能体令牌交换 | [MCP ID-JAG](./mcp_id_jag) |
| `true_passthrough` / `oauth_delegate` | 调用方自己的令牌，原样转发 | 客户端请求 | 上游必须看到未经改动的终端用户令牌 | [MCP OAuth Passthrough](./mcp_oauth_passthrough) |
| `aws_sigv4` | 每请求 SigV4 签名 | AWS 凭据或 boto3 链 | AWS Bedrock AgentCore 服务器 | [MCP AWS SigV4](./mcp_aws_sigv4) |

`auth_type: oauth2` 必须显式配 `oauth2_flow`；缺失或非法值会阻止 YAML 启动。按用户授权用 `authorization_code`，服务身份用 `client_credentials`。仅当上游支持动态客户端注册时才可省略交互式 client ID/secret；见[交互式配置与重定向](./mcp_oauth#交互式-oauthpkce)

令牌在其他请求头时，用 [`upstream_token_header`](./mcp_oauth#在其他请求头中携带令牌) 配合 `static_headers`。Microsoft Entra ID 参考[`token_exchange_profile: entra_obo` 指南](./mcp_obo_auth#microsoft-entra-idazure-ad)。网关准入、上游令牌交换与服务器访问授权是三项独立的要求

完整的静态凭据输入见[非 OAuth 认证](./mcp_authentication)。表中请求头一列描述的是托管 SSE/HTTP 传输路径；OpenAPI 工具路径在 `auth_type: api_key` 时发的是 `Authorization: ApiKey <value>` 而非 `X-API-Key`

还有两种不经过 `auth_type` 的上游凭据传递方式：

- **静态请求头**：服务器配置上的 `static_headers: {X-API-Key: "...", X-Custom: "..."}` 会给每个上游请求附加固定请求头
- **客户端按服务器提供的请求头**：客户端发 `x-mcp-{server_alias}-{header_name}`（如 `x-mcp-github_mcp-authorization: Bearer gho_...`），LiteLLM 只把 `{header_name}` 转发给那台服务器。这是受支持的客户端侧凭据机制

### 已废弃：`x-mcp-auth` {#deprecated-x-mcp-auth}

全局 `x-mcp-auth` 请求头（一份凭据广播给请求上的每台 MCP 服务器）已废弃。请改用按服务器的 `x-mcp-{server_alias}-{header_name}`，把每份凭据限定到一台服务器。`x-mcp-auth` 目前仍可用（头名可经 `general_settings` 的 `mcp_client_side_auth_header_name` 或环境变量 `LITELLM_MCP_CLIENT_SIDE_AUTH_HEADER_NAME` 改名），但新配置不应再使用

## 常见客户端配置 {#common-client-configs}

Cursor 用网络 URL，凭据请求头与已配置的 `github_mcp` 别名对应；请替换密钥与令牌占位符。Claude Code 见 [CLI 配置指南](./tutorials/claude_mcp)

```json title="Cursor mcpServers entry" showLineNumbers
{
  "mcpServers": {
    "github": {
      "url": "http://localhost:4000/github_mcp/mcp",
      "headers": {
        "x-litellm-api-key": "Bearer sk-<your-virtual-key>",
        "x-mcp-github_mcp-authorization": "Bearer gho_your_token"
      }
    }
  }
}
```

代理 Responses API 上由 LLM 驱动的工具使用（注意 `server_url` 是字面字符串 `litellm_proxy`）：

```bash title="Responses API with MCP tools" showLineNumbers
curl -s http://localhost:4000/v1/responses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "{{openai_large}}",
    "input": "Run available tools",
    "tools": [{
      "type": "mcp",
      "server_label": "litellm",
      "server_url": "litellm_proxy",
      "require_approval": "never",
      "headers": {"x-mcp-github_mcp-authorization": "Bearer gho_your_token"}
    }],
    "tool_choice": "required"
  }'
```

脚本化 REST 调用可复用上文 HTTP 示例里的 `deepwiki_mcp`：先发现服务器与工具，再调用。服务器名或别名不同就用返回的 `server_id`

```bash title="MCP REST API" showLineNumbers
curl -sS http://localhost:4000/v1/mcp/server \
  -H "Authorization: Bearer $LITELLM_API_KEY"

curl -sS 'http://localhost:4000/mcp-rest/tools/list?server_id=deepwiki_mcp' \
  -H "Authorization: Bearer $LITELLM_API_KEY"

curl -sS -X POST http://localhost:4000/mcp-rest/tools/call \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"server_id":"deepwiki_mcp","name":"read_wiki_structure","arguments":{"repoName":"BerriAI/litellm"}}'
```

预期得到包含该仓库 wiki 结构的工具结果。省略 `server_id` 会返回 `400 missing_parameter`，即使工具名带了前缀。无参数的工具用 `{}`，不要传 `null`

## 相关文档

- [MCP 概览](./mcp)：经 UI 或 config.yaml 添加服务器，完整字段参考
- [使用你的 MCP](./mcp_usage)：Responses API、Cursor 与 SDK 演练
- [MCP REST API](./mcp_rest_api)：`/mcp-rest/*` 请求/响应细节与错误形态
- [MCP 权限管理](./mcp_control)：`allowed_tools` / `disallowed_tools`、按密钥的工具权限，以及固定服务器的工具清单、描述与输入 schema（`pinned_tools`、`POST` / `DELETE /v1/mcp/server/{server_id}/pin`）
- [MCP 防护栏](./mcp_guardrail)：针对工具参数与发现阶段上游工具描述的 `pre_mcp_call` 防护栏
- [MCP OAuth](./mcp_oauth)、[MCP OBO Auth](./mcp_obo_auth)、[MCP OAuth Passthrough](./mcp_oauth_passthrough)、[MCP AWS SigV4](./mcp_aws_sigv4)
- [MCP 故障排查](./mcp_troubleshoot)：调试头与逐跳隔离
