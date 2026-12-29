---
title: "ClickUp Trigger"
---


了解如何在 n8n 中使用 ClickUp Trigger 节点。参考技术文档，把 ClickUp Trigger 节点集成到你的工作流中。

[ClickUp](https://clickup.com/) 是一款基于云的协作与项目管理工具，适用于各种规模和行业的业务。其功能包括沟通与协作工具、任务分配与状态、提醒以及任务工具栏。

:::note
**凭据**

本节点的身份验证信息参见 [ClickUp 凭据文档](/integrations/builtin/credentials/clickup/)。
:::

:::note
**示例与模板**

帮助你上手的用法示例和模板，参见 n8n 的 [ClickUp Trigger 集成](https://n8n.io/integrations/clickup-trigger/) 页面。
:::

## 事件 <a id="events"></a>

* Key result
  * Created
  * Deleted
  * Updated
* List
  * Created
  * Deleted
  * Updated
* Space
  * Created
  * Deleted
  * Updated
* Task
  * Assignee updated
  * Comment
    * Posted
    * Updated
  * Created
  * Deleted
  * Due date updated
  * Moved
  * Status updated
  * Tag updated
  * Time estimate updated
  * Time tracked updated
  * Updated

## 相关资源 <a id="related-resources"></a>

n8n 为 ClickUp 提供了应用节点。更多信息参见 [ClickUp 节点文档](/integrations/builtin/app-nodes/n8n-nodes-base-clickup/)。

在 n8n 网站上查看[示例工作流和相关内容](https://n8n.io/integrations/clickup-trigger/)。

ClickUp API 的详细信息参见 [ClickUp 的文档](https://developer.clickup.com/docs/authentication)。
