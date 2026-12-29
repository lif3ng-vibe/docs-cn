---
title: "GraphQL"
---


本文档介绍 n8n（一个工作流自动化平台）中的 GraphQL 节点，包含使用指引与示例链接。

[GraphQL](https://graphql.org/) 是一种面向 API 的开源数据查询与操作语言，也是一个用现有数据完成查询的运行时。用 GraphQL 节点查询 GraphQL 端点。

## 节点参数 <a id="node-parameters"></a>

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

### Authentication <a id="authentication"></a>

选择要使用的身份验证类型。当你要连接的服务支持时，n8n 推荐使用 **Predefined Credential Type**。与手动配置通用凭据相比，这种方式更易于设置和管理凭据。

如果选择 **Predefined Credential Type**，会出现一个 **Credential Type** 参数。选择要使用的应用或服务，然后为它选择一个已有凭据，或新建一个凭据。更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。

如果选择 **None** 以外的任何其他身份验证方法，会出现一个 **Credential for** 参数，用于为该身份验证类型选择已有凭据或新建凭据。

### HTTP Request Method <a id="http-request-method"></a>

选择节点应使用的底层 HTTP Request 方法。可选：

* **GET**
* **POST**：如果选择此方法，还需要选择节点构造查询载荷所用的 **Request Format**。可选：
  * **GraphQL (Raw)**
  * **JSON**

### Endpoint <a id="endpoint"></a>

输入你要访问的 GraphQL 端点（Endpoint）。

### Ignore SSL Issues <a id="ignore-ssl-issues"></a>

开启此开关后，n8n 会忽略 SSL 证书验证失败。

### Query <a id="query"></a>

输入你要执行的 GraphQL 查询。

如何编写查询，参见[相关资源](#related-resources)。

### Response Format <a id="response-format"></a>

选择接收查询结果的格式。可选：

* **JSON**
* **String**：如果选择此格式，需要输入 **Response Data Property Name**，定义字符串写入的属性。

## Headers <a id="headers"></a>

以 **Name** / **Value** 键值对的形式，输入你要在查询中传递的 **Headers**。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 GraphQL 集成模板](https://n8n.io/integrations/graphql)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

要使用 GraphQL 节点，你需要了解 GraphQL 查询语言。GraphQL 官方提供了 [GraphQL 入门](https://graphql.org/learn/)教程。
