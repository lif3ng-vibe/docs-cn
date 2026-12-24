---
title: "Message 操作"
---


了解如何在 n8n 中使用 Gmail 节点的 Message 操作。参考技术文档，把 Message 操作集成到你的工作流中。

用 Message 操作在 Gmail 中发送消息、回复消息、删除消息、标记已读或未读、为消息添加或移除标签、获取单条消息或获取消息列表。Gmail 节点本身的更多信息参见 [Gmail 节点](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/)。

:::note
**AI 工具调用的人在回路**

此节点可用作 AI 智能体工具调用的人工审核环节。以此方式配置后，AI 智能体会暂停执行，并在执行需要监督的工具之前，通过该服务请求人工批准。更多信息参见 [AI 工具调用的人在回路](/build/integrate-ai/ai-examples/human-in-the-loop-for-tools/)。
:::

## 为消息添加标签 <a id="add-label-to-a-message"></a>

此操作用于为消息添加一个或多个标签。

输入以下参数：

* 选择 **Credential to connect with** 或创建新凭据。
* **Resource**：选择 **Message**。
* **Operation**：选择 **Add Label**。
* **Message ID**：输入要添加标签的消息的 ID。
* **Label Names or IDs**：选择要添加的标签名称，或输入表达式指定 ID。下拉列表会根据你选择的 **Credential** 自动填充。

更多信息参见 [Gmail API Method: users.messages.modify](https://developers.google.com/gmail/api/reference/rest/v1/users.messages/modify) 文档。

## 删除消息 <a id="delete-a-message"></a>

此操作用于立即并永久删除消息。

:::note
**永久删除**

此操作无法撤销。需要可恢复的删除时，请改用 [Thread Trash 操作](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/thread-operations/#trash-a-thread)。
:::

输入以下参数：

* 选择 **Credential to connect with** 或创建新凭据。
* **Resource**：选择 **Message**。
* **Operation**：选择 **Delete**。
* **Message ID**：输入要删除的消息的 ID。

更多信息参见 [Gmail API Method: users.messages.delete](https://developers.google.com/gmail/api/reference/rest/v1/users.messages/delete) 文档。

## 获取消息 <a id="get-a-message"></a>

此操作用于获取单条消息。

输入以下参数：

* 选择 **Credential to connect with** 或创建新凭据。
* **Resource**：选择 **Message**。
* **Operation**：选择 **Get**。
* **Message ID**：输入要检索的消息的 ID。
* **Simplify**：选择返回简化的响应（开启），还是原始数据（关闭）。默认开启。
  * 这等同于把 API 调用的 `format` 设为 `metadata`，会返回邮件消息 ID、标签和邮件头，包括 From、To、CC、BCC 和 Subject。

更多信息参见 [Gmail API Method: users.messages.get](https://developers.google.com/gmail/api/reference/rest/v1/users.messages/get) 文档。

## 获取多条消息 <a id="get-many-messages"></a>

此操作用于获取两条或更多消息。

输入以下参数：

* 选择 **Credential to connect with** 或创建新凭据。
* **Resource**：选择 **Message**。
* **Operation**：选择 **Get Many**。
* **Return All**：选择节点返回全部消息（开启），还是只返回到设定上限为止（关闭）。
* **Limit**：输入要返回的消息数上限。仅在关闭 **Return All** 时使用。
* **Simplify**：选择返回简化的响应（开启），还是原始数据（关闭）。默认开启。
  * 这等同于把 API 调用的 `format` 设为 `metadata`，会返回邮件消息 ID、标签和邮件头，包括 From、To、CC、BCC 和 Subject。

### 获取多条消息的过滤条件 <a id="get-many-messages-filters"></a>

使用这些过滤条件进一步细化节点行为：

* **Include Spam and Trash**：选择节点是否获取 Spam 和 Trash 文件夹中的消息（开启）或不获取（关闭）。
* **Label Names or IDs**：只返回带有所选标签的消息。选择要应用的标签名称，或输入表达式指定 ID。下拉列表会根据你选择的 **Credential** 自动填充。
* **Search**：输入 Gmail 搜索过滤符（如 `from:`）来过滤返回的消息。更多信息参见 [Refine searches in Gmail](https://support.google.com/mail/answer/7190?hl=en)。
* **Read Status**：选择接收 **Unread and read emails**、**Unread emails only**（默认）还是 **Read emails only**。
* **Received After**：只返回在指定日期和时间之后收到的邮件。使用日期选择器选择日期和时间，或输入表达式把日期设为 ISO 格式的字符串或毫秒时间戳。关于字符串格式的更多信息，参见 [ISO 8601](https://en.wikipedia.org/wiki/ISO_8601)。
* **Received Before**：只返回在指定日期和时间之前收到的邮件。使用日期选择器选择日期和时间，或输入表达式把日期设为 ISO 格式的字符串或毫秒时间戳。关于字符串格式的更多信息，参见 [ISO 8601](https://en.wikipedia.org/wiki/ISO_8601)。
* **Sender**：输入邮箱地址或发件人名称的一部分，只返回该发件人的消息。

更多信息参见 [Gmail API Method: users.messages.list](https://developers.google.com/gmail/api/reference/rest/v1/users.messages/list) 文档。

## 标记为已读 <a id="mark-as-read"></a>

此操作用于把消息标记为已读。

输入以下参数：

* 选择 **Credential to connect with** 或创建新凭据。
* **Resource**：选择 **Message**。
* **Operation**：选择 **Mark as Read**。
* **Message ID**：输入要标记为已读的消息的 ID。

更多信息参见 [Gmail API Method: users.messages.modify](https://developers.google.com/gmail/api/reference/rest/v1/users.messages/modify) 文档。

## 标记为未读 <a id="mark-as-unread"></a>

此操作用于把消息标记为未读。

输入以下参数：

* 选择 **Credential to connect with** 或创建新凭据。
* **Resource**：选择 **Message**。
* **Operation**：选择 **Mark as Unread**。
* **Message ID**：输入要标记为未读的消息的 ID。

更多信息参见 [Gmail API Method: users.messages.modify](https://developers.google.com/gmail/api/reference/rest/v1/users.messages/modify) 文档。

## 从消息中移除标签 <a id="remove-label-from-a-message"></a>

此操作用于从消息中移除一个或多个标签。

输入以下参数：

* 选择 **Credential to connect with** 或创建新凭据。
* **Resource**：选择 **Message**。
* **Operation**：选择 **Remove Label**。
* **Message ID**：输入要移除标签的消息的 ID。
* **Label Names or IDs**：选择要移除的标签名称，或输入表达式指定 ID。下拉列表会根据你选择的 **Credential** 自动填充。

更多信息参见 [Gmail API Method: users.messages.modify](https://developers.google.com/gmail/api/reference/rest/v1/users.messages/modify) 文档。

## 回复消息 <a id="reply-to-a-message"></a>

此操作用于把一条消息作为对现有消息的回复发送。

输入以下参数：

* 选择 **Credential to connect with** 或创建新凭据。
* **Resource**：选择 **Message**。
* **Operation**：选择 **Reply**。
* **Message ID**：输入要回复的消息的 ID。
* 选择 **Email Type**。从 **Text** 或 **HTML** 中选择。
* **Message**：输入邮件正文。

### 回复选项 <a id="reply-options"></a>

使用这些选项进一步细化节点行为：

* **Append n8n attribution**：默认情况下，节点会在邮件末尾附加语句 `This email was sent automatically with n8n`。要移除该语句，关闭此选项。
* **Attachments**：选择 **Add Attachment** 添加附件。输入 **Attachment Field Name (in Input)**，指明输入节点的哪个字段包含附件。
  * 如有多个属性，输入逗号分隔的列表。
* **BCC**：输入一个或多个密送收件人的邮箱地址。多个地址用逗号分隔，例如 `jay@gatsby.com, jon@smith.com`。
* **CC**：输入一个或多个抄送收件人的邮箱地址。多个地址用逗号分隔，例如 `jay@gatsby.com, jon@smith.com`。
* **Sender Name**：输入在收件人邮件中显示的发件人名称。
* **Reply to Sender Only**：选择全部回复（关闭），还是只回复发件人（开启）。

更多信息参见 [Gmail API Method: users.messages.send](https://developers.google.com/gmail/api/reference/rest/v1/users.messages/send) 文档。

## 发送消息 <a id="send-a-message"></a>

此操作用于发送消息。

输入以下参数：

* 选择 **Credential to connect with** 或创建新凭据。
* **Resource**：选择 **Message**。
* **Operation**：选择 **Send**。
* **To**：输入要接收邮件的邮箱地址。
* **Subject**：输入主题行。
* 选择 **Email Type**。从 **Text** 或 **HTML** 中选择。
* **Message**：输入邮件正文。

### 发送选项 <a id="send-options"></a>

使用这些选项进一步细化节点行为：

* **Append n8n attribution**：默认情况下，节点会在邮件末尾附加语句 `This email was sent automatically with n8n`。要移除该语句，关闭此选项。
* **Attachments**：选择 **Add Attachment** 添加附件。输入 **Attachment Field Name (in Input)**，指明输入节点的哪个字段包含附件。
  * 如有多个属性，输入逗号分隔的列表。
* **BCC**：输入一个或多个密送收件人的邮箱地址。多个地址用逗号分隔，例如 `jay@gatsby.com, jon@smith.com`。
* **CC**：输入一个或多个抄送收件人的邮箱地址。多个地址用逗号分隔，例如 `jay@gatsby.com, jon@smith.com`。
* **Sender Name**：输入在收件人邮件中显示的发件人名称。
* **Send Replies To**：输入一个邮箱地址作为回复地址。
* **Reply to Sender Only**：选择全部回复（关闭），还是只回复发件人（开启）。

更多信息参见 [Gmail API Method: users.messages.send](https://developers.google.com/gmail/api/reference/rest/v1/users.messages/send) 文档。

## 发送消息并等待批准 <a id="send-a-message-and-wait-for-approval"></a>

此操作用于发送一条消息，并等待收件人批准后再继续工作流的执行。

:::note
**复杂审批请使用 Wait**

**Send and Wait for Approval** 操作非常适合简单的审批流程。对于更复杂的审批，可以考虑使用 [Wait 节点](/integrations/builtin/core-nodes/n8n-nodes-base-wait/)。
:::

输入以下参数：

* 选择 **Credential to connect with** 或创建新凭据。
* **Resource**：选择 **Message**。
* **Operation**：选择 **Send and Wait for Approval**。
* **To**：输入要接收邮件的邮箱地址。
* **Subject**：输入主题行。
* **Message**：输入邮件正文。

### 发送并等待批准选项 <a id="send-and-wait-for-approval-options"></a>

使用这些选项进一步细化节点行为：

* **Type of Approval**：选择 **Approve Only**（默认），只包含一个批准按钮；或选择 **Approve and Disapprove**，同时包含不批准选项。
* **Approve Button Label**：批准按钮使用的文字（默认为 **Approve**）。
* **Approve Button Style**：批准按钮的样式是 **Primary**（默认）还是 **Secondary**。
* **Disapprove Button Label**：不批准按钮使用的文字（默认为 **Decline**）。仅当把 **Type of Approval** 设为 **Approve and Disapprove** 时可见。
* **Disapprove Button Style**：不批准按钮的样式是 **Primary** 还是 **Secondary**（默认）。仅当把 **Type of Approval** 设为 **Approve and Disapprove** 时可见。

更多信息参见 [Gmail API Method: users.messages.send](https://developers.google.com/gmail/api/reference/rest/v1/users.messages/send) 文档。

## 常见问题 <a id="common-issues"></a>

常见错误、问题与建议的解决步骤，参见[常见问题](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/common-issues/)。
