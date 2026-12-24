---
title: "Send Email"
---


这里是 n8n（工作流自动化平台）Send Email 节点的文档，包含使用指引和示例链接。

Send Email 节点使用 SMTP 邮件服务器发送邮件。

:::note
**凭据**

此节点的身份验证信息参见 [Send Email 凭据文档](/integrations/builtin/credentials/send-email/)。
:::

## 节点版本

本页描述的是**节点版本 2.2**，它是新建 **Send Email** 节点的默认版本。

| 节点版本                 | 状态      | 可用版本起  | 变更类型                                          | 摘要                                                                                       |
| ------------------------ | --------- | ----------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| [2.2](#node-version-2.2) | Default   | n8n 3.7.0   | Breaking, Output changed, Added, Removed, Renamed | 自定义表单新增 **Custom Field Name**，并移除 **Multiple Choice** 下拉选项。                 |
| 2.1                      | Supported | n8n 1.10.0  | 暂无文档                                          | 暂无文档                                                                                   |
| 2                        | Supported | n8n 0.213.0 | 暂无文档                                          | 暂无文档                                                                                   |
| 1                        | Supported | n8n 0.2.0   | 暂无文档                                          | 暂无文档                                                                                   |

各状态的含义以及如何升级到更新的节点版本，参见[节点版本](/integrations/builtin/node-versions/)。

### 选择节点版本

* **新工作流**：使用节点版本 2.2。
* **使用节点版本 2.1 的现有工作流**：节点版本 2.2 有一处 **Breaking** 变更。请添加一个新的 **Send Email** 节点并重新配置。在 **Send and Wait for Response** 操作的自定义表单中，**Dropdown** 元素的 **Multiple Choice** 选项已不存在，请改用 **Checkboxes** 元素。**Custom Field Name** 会改变答案在输出中出现的位置。
* **使用节点版本 2 和 1 的现有工作流**：要使用节点版本 2.2，请添加一个新的 **Send Email** 节点并重新配置。本页未列出直到节点版本 2.1 的变更，因此请逐一检查新节点的每个参数。

## 节点参数 <a id="node-parameters"></a>

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

使用以下参数配置此节点。

### Credential to connect with <a id="credential-to-connect-with"></a>

选择或创建一个 [SMTP 账号凭据](/integrations/builtin/credentials/send-email/)供节点使用。

### Operation <a id="operation"></a>

Send Email 节点支持以下操作：

* **Send**：发送邮件。
* **Send and Wait for Response**：发送邮件并等待接收者响应。此操作会暂停工作流执行，直到用户提交响应。

选择 **Send and Wait for Response** 会启用 [等待响应](#waiting-for-a-response)中讨论的参数和选项。

### From Email <a id="from-email"></a>

输入发件人的邮件地址。也可以使用以下格式附带名称：`Name Name <email@sample.com>`，例如：`Nathan Doe <nate@n8n.io>`。

### To Email <a id="to-email"></a>

输入收件人的邮件地址。也可以使用以下格式附带名称：`Name Name <email@sample.com>`，例如：`Nathan Doe <nate@n8n.io>`。多个邮件地址用逗号分隔：`first@sample.com, "Name" <second@sample.com>`。

:::note
**邮件格式**

此邮件格式同样适用于 CC 和 BCC 字段。
:::

### Subject <a id="subject"></a>

输入邮件的主题行。

### Email Format <a id="email-format"></a>

选择发送邮件使用的格式。此参数在使用 **Send** 操作时可用。可选：

* **Text**：以纯文本格式发送邮件。
* **HTML**：以 HTML 格式发送邮件。
* **Both**：以两种格式同时发送。选择此选项时，由收件人的邮件客户端决定显示哪种格式。

## 节点选项 <a id="node-options"></a>

使用这些 **Options** 进一步细化节点行为。

### Append n8n Attribution <a id="append-n8n-attribution"></a>

设置是否在邮件末尾附上 `This email was sent automatically with n8n` 这句话（开启为附上，关闭为不附上）。

### Attachments <a id="attachments"></a>

输入包含附件数据的二进制属性名称。使用此选项的一些提示：

* 使用 [Read/Write Files from Disk](/integrations/builtin/core-nodes/n8n-nodes-base-readwritefile/) 节点或 [HTTP Request](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) 节点把文件上传到你的工作流。
* 输入以逗号分隔的二进制属性列表即可添加多个附件。
* 在邮件正文中引用内嵌图片或其他内容，例如 `<img src="cid:image_1">`。

### CC Email <a id="cc-email"></a>

输入 `cc:` 字段的邮件地址。

### BCC Email <a id="bcc-email"></a>

输入 `bcc:` 字段的邮件地址。

### Ignore SSL Issues <a id="ignore-ssl-issues"></a>

设置 n8n 是否忽略 TLS/SSL 证书验证失败（开启为忽略，关闭为强制验证）。

### Reply To <a id="reply-to"></a>

输入 Reply To 字段的邮件地址。

## 等待响应 <a id="waiting-for-a-response"></a>

选择 **Send and Wait for a Response** 操作后，你可以发送邮件并暂停工作流执行，直到有人确认操作或提供更多信息。

### Response Type <a id="response-type"></a>

你可以从以下等待与审批操作类型中选择：

* **Approval**：用户可以直接在邮件中批准或拒绝。
* **Free Text**：用户可以通过表单提交响应。
* **Custom Form**：用户可以通过自定义表单提交响应。

不同类型可用选项不同。

### Approval 参数与选项 <a id="approval-parameters-and-options"></a>

使用 Approval 响应类型时，可以使用以下选项：

* **Type of Approval**：是只显示批准按钮，还是同时显示批准和拒绝按钮。
* **Button Label**：批准或拒绝按钮的标签。批准和拒绝操作分别默认为 `Approve` 和 `Decline`。
* **Button Style**：按钮的样式（primary 或 secondary）。

此模式还提供以下选项：

* **Limit Wait Time**：工作流是否会在指定的时限后自动恢复执行。可以是时间间隔，也可以是某个具体时刻。
* **Append n8n Attribution**：设置是否在邮件末尾附上 `This email was sent automatically with n8n` 这句话（开启为附上，关闭为不附上）。

### Free Text 参数与选项 <a id="free-text-parameters-and-options"></a>

使用 Free Text 响应类型时，可以使用以下选项：

* **Message Button Label**：消息按钮使用的标签。默认为 `Respond`。
* **Response Form Title**：用户提交响应的表单标题。
* **Response Form Description**：用户提交响应的表单描述。
* **Response Form Button Label**：表单上提交响应按钮的标签。默认为 `Submit`。
* **Limit Wait Time**：工作流是否会在指定的时限后自动恢复执行。可以是时间间隔，也可以是某个具体时刻。
* **Append n8n Attribution**：设置是否在邮件末尾附上 `This email was sent automatically with n8n` 这句话（开启为附上，关闭为不附上）。

### Custom Form 参数与选项 <a id="custom-form-parameters-and-options"></a>

使用 Custom Form 响应类型时，你可以用想要的字段和选项构建表单。

你可以按照 [n8n Form 触发器的表单元素](/integrations/builtin/core-nodes/n8n-nodes-base-formtrigger/#form-elements)中列出的设置来自定义每个表单元素。要添加更多字段，请选择 **Add Form Element** 按钮。

还可以使用以下选项：

* **Message Button Label**：消息按钮使用的标签。默认为 `Respond`。
* **Response Form Title**：用户提交响应的表单标题。
* **Response Form Description**：用户提交响应的表单描述。
* **Response Form Button Label**：表单上提交响应按钮的标签。默认为 `Submit`。
* **Limit Wait Time**：工作流是否会在指定的时限后自动恢复执行。可以是时间间隔，也可以是某个具体时刻。
* **Append n8n Attribution**：设置是否在邮件末尾附上 `This email was sent automatically with n8n` 这句话（开启为附上，关闭为不附上）。

## 限制 <a id="limitations"></a>

Send Email（SMTP）节点不支持设置 `In-Reply-To` 和 `References` 等邮件会话串联所需的头部。因此，每封邮件都会被视为新会话，而不会出现在同一会话串中。

* **变通方法**：使用 Gmail 节点的 **Reply to a message** 操作，或支持自定义头部的自定义节点。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Send Email 的集成模板](https://n8n.io/integrations/send-email)或[搜索全部模板](https://n8n.io/workflows/)

## 版本历史

最新的节点版本在前。每个条目只列出与上一个节点版本相比的变更。每条 **Upgrade from** 说明列出了[升级到更新的节点版本](/integrations/builtin/node-versions/#move-to-a-newer-node-version)时需要在新节点中检查的内容。

更早的节点版本暂无文档。

### 节点版本 2.2 <a id="node-version-2.2"></a>

自 n8n 3.7.0 起可用。为新建节点的默认版本。

这些变更适用于 **Response Type** 设置为 **Custom Form** 的 **Send and Wait for Response** 操作。

* **Breaking**：开启了 **Multiple Choice** 的 **Dropdown** 元素无法迁移。请把它重建为 **Checkboxes** 元素。
* **Output changed**：当表单元素设置了 **Custom Field Name** 时，节点会在 `data` 中以该名称返回其答案，而不是以 **Label** 为键。
* **Added**：除 **Custom HTML** 外的每种表单元素类型都新增 **Custom Field Name**。它设置字段的名称，用于输入属性并被工作流引用。
* **Removed**：**Dropdown** 元素的 **Multiple Choice** 选项。要让用户选择多个选项，请使用 **Checkboxes** 元素。
* **Renamed**：**Field Name** 更名为 **Label**。对于 **Hidden Field** 元素，**Field Name** 更名为 **Custom Field Name**。
* **Renamed**：可选的表单元素设置移入 **Add Attributes** 之下。每个表单元素只显示其必填设置和你已设置的设置项。

**Upgrade from node version 2.1**：在新节点中重新配置每个自定义表单元素。把开启了 **Multiple Choice** 的 **Dropdown** 元素替换为 **Checkboxes** 元素。如果你设置了 **Custom Field Name**，请更新后续节点中读取该答案的表达式。
