---
title: "Microsoft Outlook"
---


了解如何在 n8n 中使用 Microsoft Outlook 节点。参考技术文档，把 Microsoft Outlook 节点集成到你的工作流中。

用 Microsoft Outlook 节点自动化 Microsoft Outlook 中的工作，并把 Microsoft Outlook 与其他应用集成。n8n 内置支持广泛的 Microsoft Outlook 功能，包括创建、更新、删除和获取文件夹、消息与草稿。

本页列出 Microsoft Outlook 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

此节点的 **Authentication** 下拉框提供三个选项：

* **Outlook OAuth2**：Microsoft Outlook 专用的 OAuth2 凭据（默认）。
* **Microsoft OAuth2 (Graph)**：通用的 Microsoft Graph 凭据，可在其他 Microsoft 节点之间复用。选择此选项时，请确保为凭据授予此节点所需的 scope（例如 `Mail.ReadWrite`、`Mail.Send`、`Calendars.ReadWrite` 和 `Contacts.ReadWrite`）。
* **Microsoft Entra Service Principal (App-Only)**：通过 Microsoft Entra 应用注册实现的应用级访问，无需已登录用户，自该节点版本 2 起可用。设置方式和所需应用权限参见 [Microsoft Entra Service Principal 凭据](/integrations/builtin/credentials/microsoftentraserviceprincipal/)。

身份验证的设置指引参见 [Microsoft 凭据](/integrations/builtin/credentials/microsoft/)。
:::

:::note
**政府云支持**

如果你使用的是政府云租户（US Government、US Government DOD 或 China），请务必在 Microsoft 凭据配置中选择合适的 **Microsoft Graph API Base URL**。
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

本页介绍**节点版本 2.2**，即新建 **Microsoft Outlook** 节点的默认版本。

| 节点版本                   | 状态        | 起始版本      | 变更类型                                            | 摘要                                                                                       |
| ------------------------ | --------- | -------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| [2.2](#node-version-2.2) | Default   | n8n 3.8.0      | Behavior changed, Default changed                 | 全天事件使用 **End** 日期。**Start** 和 **End** 不再有默认值。                |
| [2.1](#node-version-2.1) | Supported | n8n 3.7.0      | Breaking, Output changed, Added, Removed, Renamed | 自定义表单新增 **Custom Field Name**，并移除 **Multiple Choice** 下拉选项。 |
| 2                        | Supported | n8n 1.8.0      | 尚未记录                                              | 尚未记录                                                                          |
| 1                        | Supported | n8n 0.100.0    | 尚未记录                                              | 尚未记录                                                                          |

各状态的含义以及如何迁移到更新的节点版本，参见 [节点版本](/integrations/builtin/node-versions/)。

### 选择节点版本

* **新工作流**：使用节点版本 2.2。
* **节点版本 2.1 的现有工作流**：要使用节点版本 2.2，添加一个新的 **Microsoft Outlook** 节点并重新配置。没有 **Security** 或 **Breaking** 条目。如果你会创建或更新全天事件，请检查 **Behavior changed** 条目：该节点现在使用 **End** 日期。
* **节点版本 2 的现有工作流**：节点版本 2.1 包含 **Breaking** 变更。添加一个新的 **Microsoft Outlook** 节点并重新配置。在 **Send and Wait for Response** 操作的自定义表单中，**Dropdown** 元素的 **Multiple Choice** 选项已不存在，请改用 **Checkboxes** 元素。设置 **Custom Field Name** 会改变答案在输出中出现的位置。
* **节点版本 1 的现有工作流**：要使用节点版本 2.2，添加一个新的 **Microsoft Outlook** 节点并重新配置。本页没有记录到节点版本 2 为止的变更，请检查新节点的每一个参数。

## 操作 <a id="operations"></a>

* Calendar
  * Create
  * Delete
  * Get
  * Get Many
  * Update
* Contact
  * Create
  * Delete
  * Get
  * Get Many
  * Update
* Draft
  * Create
  * Delete
  * Get
  * Send
  * Update
* Event
  * Create
  * Delete
  * Get
  * Get Many
  * Update
* Folder
  * Create
  * Delete
  * Get
  * Get Many
  * Update
* Folder Message
  * Get Many
* Message
  * Delete
  * Get
  * Get Many
  * Move
  * Reply
  * Send
  * Send and Wait for Response
  * Update
* Message Attachment
  * Add
  * Download
  * Get
  * Get Many

### 等待响应 <a id="waiting-for-a-response"></a>

选择 **Send and Wait for a Response** 操作后，你可以发送消息并暂停工作流执行，直到有人确认操作或提供更多信息。

#### 响应类型 <a id="response-type"></a>

你可以从以下等待与审批操作类型中选择：

* **Approval**：用户可以直接在消息中批准或拒绝。
* **Free Text**：用户可以通过表单提交响应。
* **Custom Form**：用户可以通过自定义表单提交响应。

你可以根据选择的响应类型自定义等待与响应行为。以下选项在上述任意响应类型中都可配置：

* **Limit Wait Time**：工作流是否会在指定的时限后自动恢复执行。可以是时间间隔，也可以是某个具体时刻。
* **Append n8n Attribution**：是否在消息中注明该消息由 n8n 自动发送（开启为注明，关闭为不注明）。

#### 自定义 Approval 响应 <a id="approval-response-customization"></a>

使用 Approval 响应类型时，你可以选择只显示一个批准按钮，还是同时显示批准 *以及* 拒绝两个按钮。

你还可以自定义所包含按钮的标签。

#### 自定义 Free Text 响应 <a id="free-text-response-customization"></a>

使用 Free Text 响应类型时，你可以自定义消息按钮标签、表单标题与描述，以及响应按钮的标签。

#### 自定义 Custom Form 响应 <a id="custom-form-response-customization"></a>

使用 Custom Form 响应类型时，你可以用想要的字段和选项构建表单。

你可以按照 [n8n Form 触发器的表单元素](/integrations/builtin/core-nodes/n8n-nodes-base-formtrigger/#form-elements)中列出的设置来自定义每个表单元素。要添加更多字段，请选择 **Add Form Element** 按钮。

你还可以自定义消息按钮标签、表单标题与描述，以及响应按钮的标签。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Microsoft Outlook 节点的集成模板](https://n8n.io/integrations/microsoft-outlook)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Outlook 的 API 文档](https://learn.microsoft.com/en-us/outlook/rest/get-started)。

### 节点不支持你要用的操作时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果该节点不支持你要做的操作，可以用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见 [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/)。

## 版本历史

最新的节点版本排在最前。每个条目只列出相对上一个节点版本的变更。每条 **Upgrade from** 说明都列出[迁移到更新的节点版本](/integrations/builtin/node-versions/#迁移到更新的节点版本-)时需要在新节点中检查的内容。

更早的节点版本尚未记录。

### 节点版本 2.2 <a id="node-version-2.2"></a>

自 n8n 3.8.0 起可用。新节点的默认版本。

这些变更适用于 **Event** 资源的 **Create** 和 **Update** 操作。

* **Behavior changed**：开启 **Is All Day** 后，节点使用 **End** 日期。事件持续到 **End** 的前一天：例如一个 12 月 20 日到 23 日的事件，应把 **End** 设为 12 月 24 日。在更早的节点版本中，节点会忽略 **End**，事件持续一天。如果 **End** 在 **Start** 当天或之前，事件仍持续一天。
* **Behavior changed**：开启 **Is All Day** 后，**Start** 或 **End** 只给时间不给日期（例如 `10:30`）会报错。更早的节点版本会把它当作今天的时间。
* **Default changed**：在 **Create** 操作中，**Start** 和 **End** 不再有默认值。更早的节点版本默认取 n8n 的启动时间和 30 分钟后。

**Upgrade from node version 2.1**：对于全天事件，把 **End** 设为事件结束后的第一天。在 **Additional Fields** 中把 **Timezone** 设为你的日期所在的时区，避免带时区偏移的日期被挪到前一天。每个 **Create** 操作都要设置 **Start** 和 **End**。

### 节点版本 2.1 <a id="node-version-2.1"></a>

自 n8n 3.7.0 起可用。

这些变更适用于 **Response Type** 为 **Custom Form** 的 **Send and Wait for Response** 操作。

* **Breaking**：开启了 **Multiple Choice** 的 **Dropdown** 元素不会被保留。请改用 **Checkboxes** 元素重建。
* **Output changed**：当表单元素设置了 **Custom Field Name** 时，节点会在 `data` 中以该名称返回其答案，而不是以 **Label** 为键。
* **Added**：除 **Custom HTML** 外的每种表单元素类型都新增了 **Custom Field Name**。它设置字段的名称，用于 input 属性，并可被工作流引用。
* **Removed**：**Dropdown** 元素的 **Multiple Choice** 选项。要让用户选择多个选项，请使用 **Checkboxes** 元素。
* **Renamed**：**Field Name** 更名为 **Label**。对于 **Hidden Field** 元素，**Field Name** 更名为 **Custom Field Name**。
* **Renamed**：可选的表单元素设置移到了 **Add Attributes** 下。每个表单元素只显示其必填设置和你设置过的设置。

**Upgrade from node version 2**：在新节点中重新配置每个自定义表单元素。把开启了 **Multiple Choice** 的 **Dropdown** 元素替换为 **Checkboxes** 元素。如果你设置了 **Custom Field Name**，请更新后续节点中读取该答案的表达式。
