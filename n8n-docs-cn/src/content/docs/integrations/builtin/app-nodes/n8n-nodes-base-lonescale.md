---
title: "LoneScale"
---


了解如何在 n8n 中使用 LoneScale 节点。参考技术文档，把 LoneScale 节点集成到你的工作流中。

用 LoneScale 节点自动化 LoneScale 中的工作，并把 LoneScale 与其他应用集成。n8n 内置支持在 LoneScale 中管理列表（List）和条目（Item）。

本页列出 LoneScale 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

此节点的身份验证信息参见 [LoneScale 凭据文档](/integrations/builtin/credentials/lonescale/)。
:::

## 操作 <a id="operations"></a>

* List
  * Create
* Item
  * Create

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 LoneScale 节点的集成模板](https://n8n.io/integrations/lonescale)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [LoneScale 的文档](https://help-center.lonescale.com/en/articles/6454360-lonescale-public-api)。

n8n 为 LoneScale 提供了触发器节点。更多信息参见 [LoneScale Trigger 节点文档](/integrations/builtin/trigger-nodes/n8n-nodes-base-lonescaletrigger/)。

### 如果所需操作不受支持 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
