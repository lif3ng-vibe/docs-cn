---
title: "Discord"
---


了解如何在 n8n 中使用 Discord 节点。参考技术文档，把 Discord 节点集成到你的工作流中。

用 Discord 节点自动化 Discord 中的工作，并把 Discord 与其他应用集成。n8n 内置支持丰富的 Discord 功能，包括在 Discord 频道中发送消息和管理频道。

本页列出 Discord 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Discord 凭据](/integrations/builtin/credentials/discord/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

:::note
**AI 工具调用中的人在回路**（human-in-the-loop）

此节点可用作 AI 智能体工具调用的人工审核步骤。以这种方式配置时，AI 智能体会在执行需要监督的工具前暂停，并通过该服务请求人工批准。更多信息参见 [AI 工具调用中的人在回路](/build/integrate-ai/ai-examples/human-in-the-loop-for-tools/)。
:::

## 节点版本

本页介绍**节点版本 2.1**，即新建 **Discord** 节点的默认版本。

| 节点版本                   | 状态        | 起始版本      | 变更类型                                             | 摘要                                                                                       |
| ------------------------ | --------- | -------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| [2.1](#node-version-2.1) | Default   | n8n 3.7.0      | Breaking, Output changed, Added, Removed, Renamed | 自定义表单新增 **Custom Field Name**，并移除 **Multiple Choice** 下拉选项。 |
| 2                        | Supported | n8n 1.17.0     | 尚未记录                                | 尚未记录                                                                         |
| 1                        | Supported | n8n 0.31.0     | 尚未记录                                | 尚未记录                                                                         |

各状态的含义以及如何迁移到更新的节点版本，参见 [节点版本](/integrations/builtin/node-versions/)。

### 选择节点版本

* **新建工作流**：使用节点版本 2.1。
* **使用节点版本 2 的现有工作流**：节点版本 2.1 有 **Breaking** 变更。添加一个新的 **Discord** 节点并重新设置。在 **Send and Wait for Response** 操作的自定义表单中，**Dropdown** 元素的 **Multiple Choice** 选项已不存在，请改用 **Checkboxes** 元素。**Custom Field Name** 会改变答案在输出中出现的位置。
* **使用节点版本 1 的现有工作流**：要使用节点版本 2.1，请添加一个新的 **Discord** 节点并重新设置。本页没有列出直到节点版本 2 为止的变更，因此请检查新节点的每个参数。

## 操作 <a id="operations"></a>

* Channel
  * Create
  * Delete
  * Get
  * Get Many
  * Update
* Message
  * Delete
  * Get
  * Get Many
  * React with Emoji
  * Send
  * Send and Wait for Response
* Member
  * Ban
  * Get Many
  * Kick
  * Role Add
  * Role Remove
  * Timeout
  * Unban

### 等待响应 <a id="waiting-for-a-response"></a>

选择 **Send and Wait for a Response** 操作，你可以在发送消息后暂停工作流执行，直到有人确认操作或提供更多信息。

#### 响应类型 <a id="response-type"></a>

你可以在以下等待与批准方式之间选择：

* **Approval**：用户直接在消息中批准或不批准。
* **Free Text**：用户通过表单提交回复。
* **Custom Form**：用户通过自定义表单提交回复。

你可以根据所选的响应类型自定义等待与响应行为。以下选项在上述任何响应类型中都可以配置：

* **Limit Wait Time**：工作流是否在指定的时限后自动恢复执行。可以是一段时间间隔，也可以是具体的时刻。
* **Append n8n Attribution**：是否在消息中注明它是 n8n 自动发送的（开启为注明，关闭为不注明）。

#### Approval 响应的自定义 <a id="approval-response-customization"></a>

使用 Approval 响应类型时，你可以选择只显示一个批准按钮，还是同时显示批准*和*不批准按钮。

你也可以自定义所包含按钮的按钮文字。

#### Free Text 响应的自定义 <a id="free-text-response-customization"></a>

使用 Free Text 响应类型时，你可以自定义消息按钮文字、表单标题与描述，以及响应按钮文字。

#### Custom Form 响应的自定义 <a id="custom-form-response-customization"></a>

使用 Custom Form 响应类型时，你可以用想要的字段和选项搭建一个表单。

你可以按照 [n8n Form 触发器的表单元素](/integrations/builtin/core-nodes/n8n-nodes-base-formtrigger/#form-elements)中列出的设置自定义每个表单元素。要添加更多字段，选择 **Add Form Element** 按钮。

你还可以自定义消息按钮文字、表单标题与描述，以及响应按钮文字。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 n8n-nodes-base.discord 集成模板](https://n8n.io/integrations/discord)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Discord 文档](https://discord.com/developers/docs/intro)。

### 如果所需操作不受支持 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。

## 常见问题 <a id="common-issues"></a>

常见错误或问题及建议的处理步骤，参见 [常见问题](/integrations/builtin/app-nodes/n8n-nodes-base-discord/common-issues/)。

## 版本历史

最新的节点版本排在最前。每个条目只列出相对上一个节点版本的变更。每条 **Upgrade from** 说明都列出[迁移到更新的节点版本](/integrations/builtin/node-versions/#迁移到更新的节点版本-)时需要在新节点中检查的内容。

更早的节点版本尚未记录。

### 节点版本 2.1 <a id="node-version-2.1"></a>

从 n8n 3.7.0 起可用。新建节点的默认版本。

以下变更适用于 **Response Type** 设为 **Custom Form** 的 **Send and Wait for Response** 操作。

* **Breaking**：开启了 **Multiple Choice** 的 **Dropdown** 元素不会被保留。请重建为 **Checkboxes** 元素。
* **Output changed**：当表单元素设置了 **Custom Field Name** 时，节点会在 `data` 中以该名称返回其答案，而不是放在 **Label** 下。
* **Added**：为除 **Custom HTML** 外的每种表单元素类型新增 **Custom Field Name**。它设置字段的名称，用于 input 属性，并可供工作流引用。
* **Removed**：移除 **Dropdown** 元素的 **Multiple Choice** 选项。要让用户选择多个选项，请使用 **Checkboxes** 元素。
* **Renamed**：**Field Name** 改名为 **Label**。对 **Hidden Field** 元素，**Field Name** 改名为 **Custom Field Name**。
* **Renamed**：表单元素的可选设置移入 **Add Attributes** 之后。每个表单元素只显示其必填设置和你已设置的选项。

**从节点版本 2 升级**：在新节点中重新设置每个自定义表单元素。把开启了 **Multiple Choice** 的 **Dropdown** 元素替换为 **Checkboxes** 元素。如果设置了 **Custom Field Name**，请更新后续节点中读取该答案的表达式。
