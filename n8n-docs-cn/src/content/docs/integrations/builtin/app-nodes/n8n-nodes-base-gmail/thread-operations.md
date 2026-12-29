---
title: "Thread 操作"
---


了解如何在 n8n 中使用 Gmail 节点的 Thread 操作。参考技术文档，把 Thread 操作集成到你的工作流中。

用 Thread 操作删除会话（thread）、回复会话、把会话移入或移出回收站、添加/移除标签、获取单个会话或列出会话。Gmail 节点本身的更多信息参见 [Gmail 节点](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/)。

## 为会话添加标签 <a id="add-label-to-a-thread"></a>

此操作用于创建新草稿。

输入以下参数：

* 选择 **Credential to connect with** 或创建新凭据。
* **Resource**：选择 **Thread**。
* **Operation**：选择 **Add Label**。
* **Thread ID**：输入要添加标签的会话的 ID。
* **Label Names or IDs**：选择要应用的标签名称，或输入表达式指定 ID。下拉列表会根据你选择的 **Credential** 自动填充。

更多信息参见 [Gmail API Method: users.threads.modify](https://developers.google.com/gmail/api/reference/rest/v1/users.threads/modify) 文档。

## 删除会话 <a id="delete-a-thread"></a>

此操作用于立即并永久删除会话及其所有消息。

:::note
**永久删除**

此操作无法撤销。需要可恢复的删除时，请改用 [Trash 操作](#trash-a-thread)。
:::

输入以下参数：

* 选择 **Credential to connect with** 或创建新凭据。
* **Resource**：选择 **Thread**。
* **Operation**：选择 **Delete**。
* **Thread ID**：输入要删除的会话的 ID。

更多信息参见 [Gmail API Method: users.threads.delete](https://developers.google.com/gmail/api/reference/rest/v1/users.threads/delete) 文档。

## 获取会话 <a id="get-a-thread"></a>

此操作用于获取单个会话。

输入以下参数：

* 选择 **Credential to connect with** 或创建新凭据。
* **Resource**：选择 **Thread**。
* **Operation**：选择 **Get**。
* **Thread ID**：输入要检索的会话的 ID。
* **Simplify**：选择返回简化的响应（开启），还是原始数据（关闭）。默认开启。
  * 这等同于把 API 调用的 `format` 设为 `metadata`，会返回邮件消息 ID、标签和邮件头，包括 From、To、CC、BCC 和 Subject。

### 获取会话选项 <a id="get-thread-options"></a>

使用这些选项进一步细化节点行为：

* **Return Only Messages**：选择是否只返回会话中的消息（开启）。

更多信息参见 [Gmail API Method: users.threads.get](https://developers.google.com/gmail/api/reference/rest/v1/users.threads/get) 文档。

## 获取多个会话 <a id="get-many-threads"></a>

此操作用于获取两个或更多会话。

输入以下参数：

* 选择 **Credential to connect with** 或创建新凭据。
* **Resource**：选择 **Thread**。
* **Operation**：选择 **Get Many**。
* **Return All**：选择节点返回全部会话（开启），还是只返回到设定上限为止（关闭）。
* **Limit**：输入要返回的会话数上限。仅在关闭 **Return All** 时使用。

### 获取多个会话的过滤条件 <a id="get-many-threads-filters"></a>

使用这些过滤条件进一步细化节点行为：

* **Include Spam and Trash**：选择节点是否获取 Spam 和 Trash 文件夹中的会话（开启）或不获取（关闭）。
* **Label Names or IDs**：只返回带有所选标签的会话。选择要应用的标签名称，或输入表达式指定 ID。下拉列表会根据你选择的 **Credential** 自动填充。
* **Search**：输入 Gmail 搜索过滤符（如 `from:`）来过滤返回的会话。更多信息参见 [Refine searches in Gmail](https://support.google.com/mail/answer/7190?hl=en)。
* **Read Status**：选择接收 **Unread and read emails**、**Unread emails only**（默认）还是 **Read emails only**。
* **Received After**：只返回在指定日期和时间之后收到的邮件。使用日期选择器选择日期和时间，或输入表达式把日期设为 ISO 格式的字符串或毫秒时间戳。关于字符串格式的更多信息，参见 [ISO 8601](https://en.wikipedia.org/wiki/ISO_8601)。
* **Received Before**：只返回在指定日期和时间之前收到的邮件。使用日期选择器选择日期和时间，或输入表达式把日期设为 ISO 格式的字符串或毫秒时间戳。关于字符串格式的更多信息，参见 [ISO 8601](https://en.wikipedia.org/wiki/ISO_8601)。

更多信息参见 [Gmail API Method: users.threads.list](https://developers.google.com/gmail/api/reference/rest/v1/users.threads/list) 文档。

## 从会话中移除标签 <a id="remove-label-from-a-thread"></a>

此操作用于从会话中移除标签。

输入以下参数：

* 选择 **Credential to connect with** 或创建新凭据。
* **Resource**：选择 **Thread**。
* **Operation**：选择 **Remove Label**。
* **Thread ID**：输入要移除标签的会话的 ID。
* **Label Names or IDs**：选择要移除的标签名称，或输入表达式指定其 ID。下拉列表会根据你选择的 **Credential** 自动填充。

更多信息参见 [Gmail API Method: users.threads.modify](https://developers.google.com/gmail/api/reference/rest/v1/users.threads/modify) 文档。

## 回复消息 <a id="reply-to-a-message"></a>

此操作用于回复消息。

输入以下参数：

* 选择 **Credential to connect with** 或创建新凭据。
* **Resource**：选择 **Thread**。
* **Operation**：选择 **Reply**。
* **Thread ID**：输入要回复的会话的 ID。
* **Message Snippet or ID**：选择要回复的消息，或输入表达式指定其 ID。下拉列表会根据你选择的 **Credential** 自动填充。
* 选择 **Email Type**。从 **Text** 或 **HTML** 中选择。
* **Message**：输入邮件正文。

### 回复选项 <a id="reply-options"></a>

使用这些选项进一步细化节点行为：

* **Attachments**：选择 **Add Attachment** 添加附件。输入 **Attachment Field Name (in Input)**，指明输入节点的哪个字段包含附件。
  * 如有多个属性，输入逗号分隔的列表。
* **BCC**：输入一个或多个密送收件人的邮箱地址。多个地址用逗号分隔，例如 `jay@gatsby.com, jon@smith.com`。
* **CC**：输入一个或多个抄送收件人的邮箱地址。多个地址用逗号分隔，例如 `jay@gatsby.com, jon@smith.com`。
* **Sender Name**：输入在收件人邮件中显示的发件人名称。
* **Reply to Sender Only**：选择全部回复（关闭），还是只回复发件人（开启）。

更多信息参见 [Gmail API Method: users.messages.send](https://developers.google.com/gmail/api/reference/rest/v1/users.messages/send) 文档。

## 把会话移入回收站 <a id="trash-a-thread"></a>

此操作用于把会话及其所有消息移入回收站。

输入以下参数：

* 选择 **Credential to connect with** 或创建新凭据。
* **Resource**：选择 **Thread**。
* **Operation**：选择 **Trash**。
* **Thread ID**：输入要移入回收站的会话的 ID。

更多信息参见 [Gmail API Method: users.threads.trash](https://developers.google.com/gmail/api/reference/rest/v1/users.threads/trash) 文档。

## 把会话移出回收站 <a id="untrash-a-thread"></a>

此操作用于从回收站恢复会话及其所有消息。

输入以下参数：

* 选择 **Credential to connect with** 或创建新凭据。
* **Resource**：选择 **Thread**。
* **Operation**：选择 **Untrash**。
* **Thread ID**：输入要移入回收站的会话的 ID。

更多信息参见 [Gmail API Method: users.threads.untrash](https://developers.google.com/gmail/api/reference/rest/v1/users.threads/untrash) 文档。

## 常见问题 <a id="common-issues"></a>

常见错误、问题与建议的解决步骤，参见[常见问题](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/common-issues/)。
