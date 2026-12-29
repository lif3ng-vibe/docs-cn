---
title: "TheHive"
---


了解如何在 n8n 中使用 TheHive 节点。参考技术文档，把 TheHive 节点集成到你的工作流中。

用 TheHive 节点自动化 TheHive 中的工作，并把 TheHive 与其他应用集成。n8n 内置支持丰富的 TheHive 功能，包括创建告警（alert），统计任务日志（task log）、案件（case）和可观察项（observable）。

本页列出 TheHive 节点支持的操作，并提供更多资源的链接。

:::note
**TheHive 与 TheHive 5**

n8n 为 TheHive 提供了两个节点。如果要使用 TheHive 的 3 或 4 版 API，请使用本节点（TheHive）；如果要使用版本 5，请使用 [TheHive 5](/integrations/builtin/app-nodes/n8n-nodes-base-thehive5/)。
:::

:::note
**凭据**

身份验证的设置指引参见 [TheHive 凭据](/integrations/builtin/credentials/thehive/)。
:::

## 操作 <a id="operations"></a>

可用操作取决于你的 API 版本。要查看操作列表，请先创建凭据（其中包括选择 API 版本）。然后回到节点，选择要使用的资源，n8n 就会显示你的 API 版本可用的操作。

* Alert
* Case
* Log
* Observable
* Task

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 TheHive 节点的集成模板](https://n8n.io/integrations/thehive)或[搜索全部模板](https://n8n.io/workflows/)

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。

## 相关资源 <a id="related-resources"></a>

n8n 为 TheHive 提供了触发器节点。更多信息参见 [TheHive Trigger 节点文档](/integrations/builtin/trigger-nodes/n8n-nodes-base-thehivetrigger/)。

更多关于该服务的信息，参见 TheHive 的文档：

* TheHive 3 和 4 的 API 文档已下线。当前 API 参见 [TheHive 5 API 文档](https://docs.strangebee.com/thehive/api-docs/)。
* [Cortex API 指南](https://docs.strangebee.com/cortex/api/api-guide/)：面向 Cortex——与 TheHive 配合使用的分析引擎。
