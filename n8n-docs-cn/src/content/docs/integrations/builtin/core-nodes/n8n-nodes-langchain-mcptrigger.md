---
title: "MCP Server Trigger"
---


了解如何在 n8n 中使用 MCP Server Trigger 节点。参考技术文档，把 MCP Server Trigger 节点集成到你的工作流中。

用 MCP Server Trigger 节点让 n8n 充当 [Model Context Protocol（MCP）](https://modelcontextprotocol.io/introduction)服务器，把 n8n 的工具和工作流提供给 MCP 客户端。

:::note
**凭据**

此节点的身份验证信息参见 [HTTP Request 凭据文档](/integrations/builtin/credentials/httprequest/)。
:::

## MCP Server Trigger 节点的工作原理 <a id="how-the-mcp-server-trigger-node-works"></a>

MCP Server Trigger 节点充当 MCP 客户端进入 n8n 的入口。它通过暴露一个 URL 工作，MCP 客户端与该 URL 交互即可访问 n8n 工具。

传统的[触发器节点](#user-content-fn-1)[^1]响应事件并把输出传给下一个[已连接节点](/build/understand-workflows/workflow-components/connect-nodes-together/)；与之不同，MCP Server Trigger 节点只连接并执行[工具](/build/integrate-ai/understand-ai-components/how-tools-work/)节点。客户端可以列出可用工具，并调用单个工具来执行任务。

可以用 [Custom n8n Workflow Tool](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolworkflow/) 节点把 n8n 工作流挂载上去，暴露给客户端。

:::note
**Server-Sent Events（SSE）与 streamable HTTP 支持**

MCP Server Trigger 节点同时支持 [Server-Sent Events（SSE）](https://modelcontextprotocol.io/docs/concepts/transports#server-sent-events-sse)（一种构建在 HTTP 之上的长连接传输方式）和 [streamable HTTP](https://modelcontextprotocol.io/specification/2025-03-26/basic/transports#streamable-http) 用于客户端与服务端之间的连接。目前不支持[标准输入/输出（stdio）](https://modelcontextprotocol.io/docs/concepts/transports#standard-input%2Foutput-stdio)传输方式。
:::

## 节点参数 <a id="node-parameters"></a>

用这些参数配置节点。

### MCP URL <a id="mcp-url"></a>

MCP Server Trigger 节点有两个 **MCP URL**：测试和生产。n8n 会在节点面板顶部显示这些 URL。

选择 **Test URL** 或 **Production URL** 切换 n8n 显示的 URL。

* **Test**：如果工作流尚未激活，选择 **Listen for Test Event** 或 **Execute workflow** 时，n8n 会注册一个测试 MCP URL。调用该 MCP URL 时，n8n 会在工作流中显示数据。
* **Production**：发布工作流时，n8n 会注册一个生产 MCP URL。使用生产 URL 时，n8n 不会在工作流中显示数据。你仍可以查看生产执行的工作流数据：在工作流中选择 **Executions** 标签页，然后选择要查看的工作流执行。

### Authentication <a id="authentication"></a>

你可以要求连接到 MCP URL 的客户端进行身份验证。可选：

* None
* **n8n User Auth (OAuth2)**：节点版本 2 及更高版本可用。调用方必须授权同意使用其 n8n 账号。
* Bearer auth
* Header auth

选择 **n8n User Auth (OAuth2)** 后会出现更多参数。可用参数取决于节点版本：

* **Require Workflow Execute Permission**：触发用户是否还必须拥有在该工作流所属项目中执行此工作流的权限。默认开启。
* **Trusted Source Name or ID**：其访问令牌可以调用此 MCP 服务器的身份提供方。
* **Include User in Output**：节点版本 2.1 及更高版本可用。是否在触发器输出以及已连接工具收到的请求中包含调用用户的 ID、邮箱和姓名。默认开启。

各凭据类型的设置方法参见 [HTTP request 凭据](/integrations/builtin/credentials/httprequest/)。

### Path <a id="path"></a>

默认情况下，此字段包含随机生成的 MCP URL 路径，以避免与其他 MCP Server Trigger 节点冲突。

你可以手动指定 URL 路径，包括添加路由参数。例如，用 n8n 原型化 API 并希望端点 URL 保持一致时，就可能需要这样做。

### Instructions

客户端连接时发送给它们的可选说明。支持服务器说明的客户端通常会把这些说明加入模型的系统提示词。用于跨多个工具的指引，例如工具选择规则或多步骤工作流。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 MCP Server Trigger 节点的集成模板](https://n8n.io/integrations/mcp-server-trigger)或[搜索全部模板](https://n8n.io/workflows/)

### 与 Claude Desktop 集成 <a id="integrating-with-claude-desktop"></a>

可以通过运行一个网关把 SSE 消息代理到基于 stdio 的服务器，从而从 [Claude Desktop](https://claude.ai/download) 连接到 MCP Server Trigger 节点。

为此，把以下内容添加到你的 Claude Desktop 配置中：

```json
{
  "mcpServers": {
    "n8n": {
      "command": "npx",
      "args": [
        "mcp-remote",
        "<MCP_URL>",
        "--header",
        "Authorization: Bearer ${AUTH_TOKEN}"
      ],
      "env": {
        "AUTH_TOKEN": "<MCP_BEARER_TOKEN>"
      }
    }
  }
}
```

务必把 `<MCP_URL>` 和 `<MCP_BEARER_TOKEN>` 占位符替换为 MCP Server Trigger 节点参数和凭据中的值。

## 限制 <a id="limitations"></a>

### 通过 webhook 副本配置 MCP Server Trigger 节点 <a id="configuring-the-mcp-server-trigger-node-with-webhook-replicas"></a>

MCP Server Trigger 节点依赖 Server-Sent Events（SSE）或 streamable HTTP，这要求由同一个服务器实例处理持久连接。在[队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)下运行 n8n 时，根据你的 [webhook 处理器](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/#webhook-processors)配置，这可能会引发问题：

* 如果你使用队列模式且只有**单个 webhook 副本**，MCP Server Trigger 节点会按预期工作。
* 如果你运行**多个 webhook 副本**，需要把所有 `/mcp*` 请求路由到单一专用 webhook 副本。为 MCP 请求创建一个只含一个 webhook 容器的独立副本集，然后更新 ingress 或负载均衡配置，把所有 `/mcp*` 流量导向该实例。

:::caution
**使用多个 webhook 副本运行时的注意事项**

如果在多个 webhook 副本下运行 MCP Server Trigger 节点，却没有把所有 `/mcp*` 请求路由到单一专用 webhook 副本，你的 SSE 和 streamable HTTP 连接会频繁中断，或无法可靠地投递事件。
:::

### claude.ai 在 Authentication 为 None 时仍要求用户登录 <a id="claudeai-asks-users-to-sign-in-when-authentication-is-none"></a>

即使把 **Authentication** 设为 **None**，claude.ai 的自定义连接器仍会要求你登录 n8n。目前已知的客户端中只有 claude.ai 会这样。

你的实例为其他触发器提供了 n8n 用户身份验证，claude.ai 会假定你域名下的每个 MCP 端点都启用了它。

## 相关资源 <a id="related-resources"></a>

n8n 还提供 [MCP Client Tool](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolmcp/) 节点，可以把 n8n AI 智能体连接到外部工具。

关于协议、服务器和客户端的更多细节，参见 [MCP 文档](https://modelcontextprotocol.io/introduction)和 [MCP 规范](https://modelcontextprotocol.io/specification/)。

## 常见问题 <a id="common-issues"></a>

以下是 MCP Server Trigger 节点的一些常见错误与问题，以及解决或排查的步骤。

### 通过反向代理运行 MCP Server Trigger 节点 <a id="running-the-mcp-server-trigger-node-with-a-reverse-proxy"></a>

在 nginx 等反向代理之后运行 n8n 时，如果 MCP 端点没有针对 SSE 或 streamable HTTP 做配置，可能会遇到问题。

具体来说，需要为该端点禁用代理缓冲。其他可能需要调整的项包括：禁用 gzip 压缩（n8n 自己处理压缩）、禁用 chunked 传输编码，以及把 `Connection` 设为空字符串以从转发的 header 中移除。在 MCP 端点中显式禁用这些项，可以确保它们不会从 nginx 配置的其他位置继承。

按这些设置服务 MCP 流量的 nginx location 块示例：

```
location /mcp/ {
    proxy_http_version          1.1;
    proxy_buffering             off;
    gzip                        off;
    chunked_transfer_encoding   off;

    proxy_set_header            Connection '';

    # The rest of your proxy headers and settings
    # . . .
}
```

[^1]: 触发器节点是一种特殊节点，负责在满足特定条件时执行工作流。所有生产工作流都至少需要一个触发器来决定工作流何时运行。
