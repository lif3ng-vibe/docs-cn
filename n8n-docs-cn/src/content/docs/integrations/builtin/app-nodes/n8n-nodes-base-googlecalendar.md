---
title: "Google Calendar"
---


了解如何在 n8n 中使用 Google Calendar 节点。参考技术文档，把 Google Calendar 节点集成到你的工作流中。

用 Google Calendar 节点自动化 Google Calendar 中的工作，并把 Google Calendar 与其他应用集成。n8n 内置支持丰富的 Google Calendar 功能，包括添加、检索、删除和更新日历活动（event）。

本页列出 Google Calendar 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Google Calendar 凭据](/integrations/builtin/credentials/google/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 操作 <a id="operations"></a>

* **Calendar**
  * [**Availability**](/integrations/builtin/app-nodes/n8n-nodes-base-googlecalendar/calendar-operations/#availability)：检查某个时间段在日历中是否可用
* **Event**
  * [**Create**](/integrations/builtin/app-nodes/n8n-nodes-base-googlecalendar/event-operations/#create)：向日历添加活动
  * [**Delete**](/integrations/builtin/app-nodes/n8n-nodes-base-googlecalendar/event-operations/#delete)：删除活动
  * [**Get**](/integrations/builtin/app-nodes/n8n-nodes-base-googlecalendar/event-operations/#get)：检索活动
  * [**Get Many**](/integrations/builtin/app-nodes/n8n-nodes-base-googlecalendar/event-operations/#get-many)：检索日历中的所有活动
  * [**Update**](/integrations/builtin/app-nodes/n8n-nodes-base-googlecalendar/event-operations/#update)：更新活动

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 n8n-nodes-base.googlecalendar 节点的集成模板](https://n8n.io/integrations/google-calendar)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

n8n 为 Google Calendar 提供了触发器节点。更多信息参见 [Google Calendar Trigger 节点文档](/integrations/builtin/trigger-nodes/n8n-nodes-base-googlecalendartrigger/)。

更多关于该服务的信息，参见 [Google Calendar 的文档](https://developers.google.com/calendar/api/v3/reference)。

在 n8n 官网查看[示例工作流与相关内容](https://n8n.io/integrations/google-calendar/)。
