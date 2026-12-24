---
title: "MCP Client Tool"
---


了解如何在 n8n 中使用 MCP Client Tool 节点。参考技术文档，把 MCP Client Tool 节点集成到你的工作流中。

MCP Client Tool 节点是一个 [Model Context Protocol (MCP)](https://modelcontextprotocol.io/introduction) 客户端，让你能够使用外部 MCP 服务器暴露的工具。你可以把 MCP Client Tool 节点连接到你的模型，用 n8n 智能体调用外部工具。

:::note
**已在注册表中？**

如果你想要的服务已在 n8n 的 [MCP 服务器](/build/integrate-ai/mcp-servers/)注册表中，可以直接在节点面板中连接，无需添加凭据。注册表中还没有的 MCP 服务器，请使用此节点。
:::

## 凭据

MCP Client Tool 节点支持 [Bearer](/integrations/builtin/credentials/httprequest/#using-bearer-auth)、通用 [header](/integrations/builtin/credentials/httprequest/#using-header-auth)、多请求头和 [OAuth2](/integrations/builtin/credentials/mcp/#using-oauth2) 身份验证方式。

## 节点参数 <a id="node-parameters"></a>

使用以下参数配置节点。

* **SSE Endpoint**：要连接的 MCP 服务器的 SSE 端点。
* **Authentication**：用于向 MCP 服务器验证身份的方式。MCP 工具支持 [bearer](/integrations/builtin/credentials/httprequest/#using-bearer-auth)、通用 [header](/integrations/builtin/credentials/httprequest/#using-header-auth)、多请求头和 [OAuth2](/integrations/builtin/credentials/mcp/#using-oauth2) 身份验证。选择 **None** 可尝试不进行身份验证直接连接。
  * **Multiple Headers Auth**：当你的 MCP 服务器需要多个请求头时使用，例如一个 API key 加一个用户名。在凭据中把每个请求头添加为一对 **Name** 和 **Value**。请求头的数量不限。
* **Tools to Include**：选择要暴露给 AI 智能体的工具：
  * **All**：暴露 MCP 服务器提供的全部工具。
  * **Selected**：启用 **Tools to Include** 参数，你可以从中选择要暴露给 AI 智能体的工具。
  * **All Except**：启用 **Tools to Exclude** 参数，你可以从中选择不想与 AI 智能体共享的工具。AI 智能体将能访问 MCP 服务器提供的所有未选中的工具。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 MCP Client Tool 节点文档集成模板](https://n8n.io/integrations/mcp-client-tool)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

n8n 还有一个 [MCP Server Trigger](/integrations/builtin/core-nodes/n8n-nodes-langchain-mcptrigger/) 节点，可用于把 n8n 工具暴露给外部 AI 智能体。

关于协议、服务器和客户端的更多细节，参见 [MCP 文档](https://modelcontextprotocol.io/introduction)和 [MCP 规范](https://modelcontextprotocol.io/specification/)。

更多关于 LangChain 中工具的信息，参见 [LangChain 的工具文档](https://langchain-ai.github.io/langgraphjs/how-tos/tool-calling/)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。
