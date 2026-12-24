---
title: "MCP Client"
---


了解如何在 n8n 中使用 MCP Client 节点。参考技术文档，把 MCP Client 节点集成到你的工作流中。

MCP Client 节点是一个 [Model Context Protocol（MCP）](https://modelcontextprotocol.io/introduction)客户端，让你可以使用外部 MCP 服务器暴露的工具。

可以用 MCP Client 节点把 MCP 工具当作工作流中的普通步骤来使用。

如果把 MCP 工具用作 AI 智能体的工具，请改用 [MCP Client Tool 节点](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolmcp/)。

:::note
**凭据**

MCP Client 节点支持 [Bearer](/integrations/builtin/credentials/httprequest/#using-bearer-auth)、通用 [header](/integrations/builtin/credentials/httprequest/#using-header-auth)、多 header 和 [OAuth2](/integrations/builtin/credentials/mcp/#using-oauth2) 身份验证方法。
:::

## 节点参数 <a id="node-parameters"></a>

使用以下参数配置节点。

* **Server Transport**：要连接的 MCP Server 端点使用的传输协议。
* **MCP Endpoint URL**：外部 MCP Server 的 URL。例如 `https://mcp.notion.com/mcp`。
* **Authentication**：连接 MCP 服务器的身份验证方法。MCP Client 节点支持 [bearer](/integrations/builtin/credentials/httprequest/#using-bearer-auth)、通用 [header](/integrations/builtin/credentials/httprequest/#using-header-auth)、多 header 和 [OAuth2](/integrations/builtin/credentials/mcp/#using-oauth2) 身份验证。选择 **None** 则尝试不进行身份验证直接连接。
  * **Multiple Headers Auth**：当 MCP 服务器需要多个 header（例如一个 API key 和一个用户名）时使用。在凭据中把每个 header 添加为一对 **Name** 和 **Value**。可以按需添加任意数量的 header。
* **Tool**：选择节点中要使用的工具。工具列表会自动从外部 MCP 服务器获取。
* **Input Mode**：
  * **Manual**：手动指定每个工具参数。
  * **JSON**：把工具参数指定为 JSON 对象。参数嵌套的工具使用此模式。

## 选项 <a id="options"></a>

* **Convert to Binary**：是否把图片和音频转换为二进制数据。为 false 时，图片和音频以 base64 编码的字符串返回。
* **Timeout**：等待工具调用完成的毫秒数。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 MCP Client 节点的集成模板](https://n8n.io/integrations/mcp-client)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

要把 MCP 工具与 AI 智能体搭配使用，n8n 提供 [MCP Client Tool 节点](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolmcp/)。

n8n 还提供 [MCP Server Trigger](/integrations/builtin/core-nodes/n8n-nodes-langchain-mcptrigger/) 节点，可以把 n8n 工具暴露给外部 AI 智能体。

关于协议、服务器和客户端的更多细节，参见 [MCP 文档](https://modelcontextprotocol.io/introduction)和 [MCP 规范](https://modelcontextprotocol.io/specification/)。

更多关于 LangChain 中工具的信息，参见 [LangChain 的工具文档](https://langchain-ai.github.io/langgraphjs/how-tos/tool-calling/)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。
