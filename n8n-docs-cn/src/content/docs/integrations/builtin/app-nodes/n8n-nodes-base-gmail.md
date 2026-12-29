---
title: "Gmail"
---


了解如何在 n8n 中使用 Gmail 节点。参考技术文档，把 Gmail 节点集成到你的工作流中。

用 Gmail 节点自动化 Gmail 中的工作，并把 Gmail 与其他应用集成。n8n 内置支持丰富的 Gmail 功能，包括创建、更新、删除和获取草稿（draft）、消息（message）、标签（label）和会话（thread）。

本页列出 Gmail 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Google 凭据](/integrations/builtin/credentials/google/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 节点版本

本页介绍**节点版本 2.3**，即新建 **Gmail** 节点的默认版本。

| 节点版本                   | 状态        | 起始版本      | 变更类型                                             | 摘要                                                                                       |
| ------------------------ | --------- | -------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| [2.3](#node-version-2.3) | Default   | n8n 3.7.0      | Breaking, Output changed, Added, Removed, Renamed | 自定义表单新增 **Custom Field Name**，并移除 **Multiple Choice** 下拉选项。 |
| 2.2                      | Supported | n8n 1.123.0    | 尚未记录                                | 尚未记录                                                                         |
| 2.1                      | Supported | n8n 1.10.0     | 尚未记录                                | 尚未记录                                                                         |
| 2                        | Supported | n8n 0.194.0    | 尚未记录                                | 尚未记录                                                                         |
| 1                        | Supported | n8n 0.78.0     | 尚未记录                                | 尚未记录                                                                         |

各状态的含义以及如何迁移到更新的节点版本，参见 [节点版本](/integrations/builtin/node-versions/)。

### 选择节点版本

* **新建工作流**：使用节点版本 2.3。
* **使用节点版本 2.2 的现有工作流**：节点版本 2.3 有 **Breaking** 变更。添加一个新的 **Gmail** 节点并重新设置。在 **Send and Wait for Response** 操作的自定义表单中，**Dropdown** 元素的 **Multiple Choice** 选项已不存在，请改用 **Checkboxes** 元素。**Custom Field Name** 会改变答案在输出中出现的位置。
* **使用节点版本 2.1、2 和 1 的现有工作流**：要使用节点版本 2.3，请添加一个新的 **Gmail** 节点并重新设置。本页没有列出直到节点版本 2.2 为止的变更，因此请检查新节点的每个参数。

## 操作 <a id="operations"></a>

* **Draft**
  * [**Create**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/draft-operations/#create-a-draft) a draft
  * [**Delete**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/draft-operations/#delete-a-draft) a draft
  * [**Get**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/draft-operations/#get-a-draft) a draft
  * [**Get Many**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/draft-operations/#get-many-drafts) drafts
* **Label**
  * [**Create**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/label-operations/#create-a-label) a label
  * [**Delete**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/label-operations/#delete-a-label) a label
  * [**Get**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/label-operations/#get-a-label) a label
  * [**Get Many**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/label-operations/#get-many-labels) labels
* **Message**
  * [**Add Label**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/message-operations/#add-label-to-a-message) to a message
  * [**Delete**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/message-operations/#delete-a-message) a message
  * [**Get**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/message-operations/#get-a-message) a message
  * [**Get Many**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/message-operations/#get-many-messages) messages
  * [**Mark as Read**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/message-operations/#mark-as-read)
  * [**Mark as Unread**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/message-operations/#mark-as-unread)
  * [**Remove Label**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/message-operations/#remove-label-from-a-message) from a message
  * [**Reply**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/message-operations/#reply-to-a-message) to a message
  * [**Send**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/message-operations/#send-a-message) a message
* **Thread**
  * [**Add Label**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/thread-operations/#add-label-to-a-thread) to a thread
  * [**Delete**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/thread-operations/#delete-a-thread) a thread
  * [**Get**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/thread-operations/#get-a-thread) a thread
  * [**Get Many**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/thread-operations/#get-many-threads) threads
  * [**Remove Label**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/thread-operations/#remove-label-from-a-thread) from thread
  * [**Reply**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/thread-operations/#reply-to-a-message) to a message
  * [**Trash**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/thread-operations/#trash-a-thread) a thread
  * [**Untrash**](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/thread-operations/#untrash-a-thread) a thread

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Gmail 集成模板](https://n8n.io/integrations/gmail)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

该节点接入的 API 的详细信息，参见 Google 的 [Gmail API 文档](https://developers.google.com/gmail/api)。

n8n 为 Gmail 提供了触发器节点。参见 [Gmail Trigger 节点文档](/integrations/builtin/trigger-nodes/n8n-nodes-base-gmailtrigger/)。

### 如果所需操作不受支持 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。

## 常见问题 <a id="common-issues"></a>

常见错误或问题及建议的处理步骤，参见 [常见问题](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/common-issues/)。

## 版本历史

最新的节点版本排在最前。每个条目只列出相对上一个节点版本的变更。每条 **Upgrade from** 说明都列出[迁移到更新的节点版本](/integrations/builtin/node-versions/#迁移到更新的节点版本-)时需要在新节点中检查的内容。

更早的节点版本尚未记录。

### 节点版本 2.3 <a id="node-version-2.3"></a>

从 n8n 3.7.0 起可用。新建节点的默认版本。

以下变更适用于 **Response Type** 设为 **Custom Form** 的 **Send and Wait for Response** 操作。

* **Breaking**：开启了 **Multiple Choice** 的 **Dropdown** 元素不会被保留。请重建为 **Checkboxes** 元素。
* **Output changed**：当表单元素设置了 **Custom Field Name** 时，节点会在 `data` 中以该名称返回其答案，而不是放在 **Label** 下。
* **Added**：为除 **Custom HTML** 外的每种表单元素类型新增 **Custom Field Name**。它设置字段的名称，用于 input 属性，并可供工作流引用。
* **Removed**：移除 **Dropdown** 元素的 **Multiple Choice** 选项。要让用户选择多个选项，请使用 **Checkboxes** 元素。
* **Renamed**：**Field Name** 改名为 **Label**。对 **Hidden Field** 元素，**Field Name** 改名为 **Custom Field Name**。
* **Renamed**：表单元素的可选设置移入 **Add Attributes** 之后。每个表单元素只显示其必填设置和你已设置的选项。

**从节点版本 2.2 升级**：在新节点中重新设置每个自定义表单元素。把开启了 **Multiple Choice** 的 **Dropdown** 元素替换为 **Checkboxes** 元素。如果设置了 **Custom Field Name**，请更新后续节点中读取该答案的表达式。
