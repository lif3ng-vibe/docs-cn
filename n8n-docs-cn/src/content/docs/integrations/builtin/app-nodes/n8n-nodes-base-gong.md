---
title: "Gong"
---


了解如何在 n8n 中使用 Gong 节点。参考技术文档，把 Gong 节点集成到你的工作流中。

用 Gong 节点自动化 Gong 中的工作，并把 Gong 与其他应用集成。n8n 内置支持丰富的 Gong 功能，包括获取一个或多个通话（call）与用户（user）。

本页列出 Gong 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

此节点的身份验证信息参见 [Gong 凭据文档](/integrations/builtin/credentials/gong/)。
:::

## 操作 <a id="operations"></a>

* Call
  * Get
  * Get Many
* User
  * Get
  * Get Many

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Gong 节点的集成模板](https://n8n.io/integrations/gong)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Gong 的文档](https://gong.app.gong.io/settings/api/documentation)。

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
