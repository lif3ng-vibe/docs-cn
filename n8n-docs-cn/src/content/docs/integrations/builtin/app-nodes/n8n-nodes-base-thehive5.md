---
title: "TheHive 5"
---


了解如何在 n8n 中使用 TheHive 5 节点。参考技术文档，把 TheHive 5 节点集成到你的工作流中。

用 TheHive 5 节点自动化 TheHive 中的工作，并把 TheHive 与其他应用集成。n8n 内置支持丰富的 TheHive 功能，包括创建告警（alert），统计任务日志（task log）、案件（case）和可观察项（observable）。

本页列出 TheHive 节点支持的操作，并提供更多资源的链接。

:::note
**TheHive 与 TheHive 5**

n8n 为 TheHive 提供了两个节点。如果要使用 TheHive 的 5 版 API，请使用本节点（TheHive 5）；如果要使用 3 或 4 版，请使用 [TheHive](/integrations/builtin/app-nodes/n8n-nodes-base-thehive/)。
:::

:::note
**凭据**

身份验证的设置指引参见 [TheHive 凭据](/integrations/builtin/credentials/thehive5/)。
:::

## 操作 <a id="operations"></a>

* Alert
  * Create
  * Delete
  * Execute Responder
  * Get
  * Merge Into Case
  * Promote to Case
  * Search
  * Update
  * Update Status
* Case
  * Add Attachment
  * Create
  * Delete Attachment
  * Delete Case
  * Execute Responder
  * Get
  * Get Attachment
  * Get Timeline
  * Search
  * Update
* Comment
  * Create
  * Delete
  * Search
  * Update
* Observable
  * Create
  * Delete
  * Execute Analyzer
  * Execute Responder
  * Get
  * Search
  * Update
* Page
  * Create
  * Delete
  * Search
  * Update
* Query
  * Execute Query
* Task
  * Create
  * Delete
  * Execute Responder
  * Get
  * Search
  * Update
* Task Log
  * Add Attachment
  * Create
  * Delete
  * Delete Attachment
  * Execute Responder
  * Get
  * Search

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 TheHive 5 节点的集成模板](https://n8n.io/integrations/thehive-5)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

n8n 为 TheHive 提供了触发器节点。更多信息参见 [TheHive 5 Trigger 节点文档](/integrations/builtin/trigger-nodes/n8n-nodes-base-thehive5trigger/)。

更多关于该服务的信息，参见 TheHive 的[文档](https://docs.strangebee.com/)。
