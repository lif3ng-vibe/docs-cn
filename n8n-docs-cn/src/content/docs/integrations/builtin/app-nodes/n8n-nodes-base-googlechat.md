---
title: "Google Chat"
---


了解如何在 n8n 中使用 Google Chat 节点。参考技术文档，把 Google Chat 节点集成到你的工作流中。

用 Google Chat 节点自动化 Google Chat 中的工作，并把 Google Chat 与其他应用集成。n8n 内置支持丰富的 Google Chat 功能，包括获取成员（membership）与空间（space），以及创建和删除消息。

本页列出 Google Chat 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Google 凭据](/integrations/builtin/credentials/google/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

:::note
**AI 工具调用的人在回路**

此节点可用作 AI 智能体工具调用的人工审核环节。以此方式配置后，AI 智能体会暂停执行，并在执行需要监督的工具之前，通过该服务请求人工批准。更多信息参见 [AI 工具调用的人在回路](/build/integrate-ai/ai-examples/human-in-the-loop-for-tools/)。
:::

## 节点版本

本页描述**节点版本 1.1**，即新建 **Google Chat** 节点的默认版本。

| 节点版本                 | 状态       | 起始版本       | 变更类型                                           | 摘要                                                                                       |
| ------------------------ | --------- | -------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| [1.1](#node-version-1.1) | Default   | n8n 3.7.0      | Breaking, Output changed, Added, Removed, Renamed | 自定义表单新增 **Custom Field Name**，并移除了 **Multiple Choice** 下拉选项。               |
| 1                        | Supported | n8n 0.164.0    | Not documented yet                                | 暂无文档                                                                                     |

有关每个状态的含义以及如何迁移到更新的节点版本，参见 [Node versions](/integrations/builtin/node-versions/)。

### 选择节点版本

* **新工作流**：使用节点版本 1.1。
* **使用节点版本 1 的现有工作流**：节点版本 1.1 包含 **Breaking** 变更。添加一个新的 **Google Chat** 节点并重新配置。在 **Send and Wait for Response** 操作的自定义表单中，**Dropdown** 元素的 **Multiple Choice** 选项已不存在，请改用 **Checkboxes** 元素。**Custom Field Name** 会改变答案在输出中出现的位置。

## 操作 <a id="operations"></a>

* Member
  * Get a membership
  * Get all memberships in a space
* Message
  * Create a message
  * Delete a message
  * Get a message
  * Send and Wait for Response
  * Update a message
* Space
  * Get a space
  * Get all spaces the caller is a member of

### 等待响应 <a id="waiting-for-a-response"></a>

选择 **Send and Wait for a Response** 操作后，你可以发送一条消息并暂停工作流的执行，直到有人确认操作或提供更多信息。

#### 响应类型 <a id="response-type"></a>

你可以在以下等待与审批动作类型中选择：

* **Approval**：用户可以直接在消息中批准或不批准。
* **Free Text**：用户可以通过表单提交回复。
* **Custom Form**：用户可以通过自定义表单提交回复。

你可以根据所选的响应类型自定义等待与响应行为。以下选项在上述任意响应类型中都可配置：

* **Limit Wait Time**：工作流是否在达到指定时限后自动恢复执行。时限可以是一段时间间隔，也可以是具体的时刻。
* **Append n8n Attribution**：是否在消息中注明该消息由 n8n 自动发送（开启）或不注明（关闭）。

#### 审批响应的自定义 <a id="approval-response-customization"></a>

使用 Approval 响应类型时，你可以选择只显示一个批准按钮，还是同时显示批准*与*不批准两个按钮。

你还可以自定义所含按钮的按钮文字。

#### Free Text 响应的自定义 <a id="free-text-response-customization"></a>

使用 Free Text 响应类型时，你可以自定义消息按钮文字、表单标题与描述，以及响应按钮文字。

#### Custom Form 响应的自定义 <a id="custom-form-response-customization"></a>

使用 Custom Form 响应类型时，你可以用想要的字段与选项搭建一个表单。

你可以按照 [n8n Form trigger 的表单元素](/integrations/builtin/core-nodes/n8n-nodes-base-formtrigger/#form-elements)中列出的设置自定义每个表单元素。要添加更多字段，选择 **Add Form Element** 按钮。

你还可以自定义消息按钮文字、表单标题与描述，以及响应按钮文字。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Google Chat 节点的集成模板](https://n8n.io/integrations/google-chat)或[搜索全部模板](https://n8n.io/workflows/)

## 版本历史

按节点版本从新到旧排列。每个条目只列出相对上一个节点版本的变化。每条 **Upgrade from** 说明指出[迁移到更新的节点版本](/integrations/builtin/node-versions/#迁移到更新的节点版本-)时需要在新节点中检查的内容。

早期的节点版本暂无文档。

### 节点版本 1.1 <a id="node-version-1.1"></a>

自 n8n 3.7.0 起可用。新节点的默认版本。

这些变更适用于 **Response Type** 设置为 **Custom Form** 的 **Send and Wait for Response** 操作。

* **Breaking**：开启了 **Multiple Choice** 的 **Dropdown** 元素无法沿用。请重建为 **Checkboxes** 元素。
* **Output changed**：当表单元素设置了 **Custom Field Name** 时，节点会在 `data` 中以该名称返回答案，而不是放在 **Label** 下。
* **Added**：为除 **Custom HTML** 之外的每种表单元素类型新增 **Custom Field Name**。它设置字段的名称，用于输入属性，并可在工作流中引用。
* **Removed**：**Dropdown** 元素的 **Multiple Choice** 选项。要让用户选择多个选项，请使用 **Checkboxes** 元素。
* **Renamed**：**Field Name** 更名为 **Label**。对于 **Hidden Field** 元素，**Field Name** 更名为 **Custom Field Name**。
* **Renamed**：可选的表单元素设置移到 **Add Attributes** 之后。每个表单元素只显示其必填设置以及你已设置的设置项。

**从节点版本 1 升级**：在新节点中重新设置每个自定义表单元素。把开启了 **Multiple Choice** 的 **Dropdown** 元素替换为 **Checkboxes** 元素。如果你设置了 **Custom Field Name**，请更新后续节点中读取该答案的表达式。
