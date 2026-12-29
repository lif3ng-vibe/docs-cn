---
title: "Draft 操作"
---


了解如何在 n8n 中使用 Gmail 节点的 Draft 操作。参考技术文档，把 Draft 操作集成到你的工作流中。

用 Draft 操作在 Gmail 中创建、删除或获取草稿，或列出草稿。Gmail 节点本身的更多信息参见 [Gmail 节点](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/)。

## 创建草稿 <a id="create-a-draft"></a>

此操作用于创建新草稿。

输入以下参数：

* 选择 **Credential to connect with** 或创建新凭据。
* **Resource**：选择 **Draft**。
* **Operation**：选择 **Create**。
* **Subject**：输入主题行。
* 选择 **Email Type**。从 **Text** 或 **HTML** 中选择。
* **Message**：输入邮件正文。

### 创建草稿选项 <a id="create-draft-options"></a>

使用这些选项进一步细化节点行为：

* **Attachments**：选择 **Add Attachment** 添加附件。输入 **Attachment Field Name (in Input)**，指明输入节点的哪个字段包含附件。
  * 如有多个属性，输入逗号分隔的列表。
* **BCC**：输入一个或多个密送收件人的邮箱地址。多个地址用逗号分隔，例如 `jay@gatsby.com, jon@smith.com`。
* **CC**：输入一个或多个抄送收件人的邮箱地址。多个地址用逗号分隔，例如 `jay@gatsby.com, jon@smith.com`。
* **From Alias Name or ID**：选择用于发送草稿的别名。此字段会根据你在参数中选择的凭据自动填充。
* **Send Replies To**：输入一个邮箱地址作为回复地址。
* **Thread ID**：如果要把此草稿挂到某个会话（thread）上，输入该会话的 ID。
* **To Email**：输入一个或多个收件人的邮箱地址。多个地址用逗号分隔，例如 `jay@gatsby.com, jon@smith.com`。

更多信息参见 [Gmail API Method: users.drafts.create](https://developers.google.com/gmail/api/reference/rest/v1/users.drafts/create) 文档。

## 删除草稿 <a id="delete-a-draft"></a>

此操作用于删除草稿。

输入以下参数：

* 选择 **Credential to connect with** 或创建新凭据。
* **Resource**：选择 **Draft**。
* **Operation**：选择 **Delete**。
* **Draft ID**：输入要删除的草稿的 ID。

更多信息参见 [Gmail API Method: users.drafts.delete](https://developers.google.com/gmail/api/reference/rest/v1/users.drafts/delete) 文档。

## 获取草稿 <a id="get-a-draft"></a>

此操作用于获取单个草稿。

输入以下参数：

* 选择 **Credential to connect with** 或创建新凭据。
* **Resource**：选择 **Draft**。
* **Operation**：选择 **Get**。
* **Draft ID**：输入要获取信息的草稿的 ID。

### 获取草稿选项 <a id="get-draft-options"></a>

使用这些选项进一步细化节点行为：

* **Attachment Prefix**：输入节点存放附件的二进制属性名称的前缀。n8n 会给前缀加上从 `0` 开始的索引。例如，如果你输入 \`attachment\_' 作为前缀，第一个附件会保存到 'attachment\_0'。
* **Download Attachments**：选择节点是否下载草稿的附件（开启）或不下载（关闭）。

更多信息参见 [Gmail API Method: users.drafts.get](https://developers.google.com/gmail/api/reference/rest/v1/users.drafts/get) 文档。

## 获取多个草稿 <a id="get-many-drafts"></a>

此操作用于获取两个或更多草稿。

输入以下参数：

* 选择 **Credential to connect with** 或创建新凭据。
* **Resource**：选择 **Draft**。
* **Operation**：选择 **Get Many**。
* **Return All**：选择节点返回全部草稿（开启），还是只返回到设定上限为止（关闭）。
* **Limit**：输入要返回的草稿数上限。仅在关闭 **Return All** 时使用。

### 获取多个草稿选项 <a id="get-many-drafts-options"></a>

使用这些选项进一步细化节点行为：

* **Attachment Prefix**：输入节点存放附件的二进制属性名称的前缀。n8n 会给前缀加上从 `0` 开始的索引。例如，如果你输入 \`attachment\_' 作为前缀，第一个附件会保存到 'attachment\_0'。
* **Download Attachments**：选择节点是否下载草稿的附件（开启）或不下载（关闭）。
* **Include Spam and Trash**：选择节点是否获取 Spam 和 Trash 文件夹中的草稿（开启）或不获取（关闭）。

更多信息参见 [Gmail API Method: users.drafts.list](https://developers.google.com/gmail/api/reference/rest/v1/users.drafts/list) 文档。

## 常见问题 <a id="common-issues"></a>

常见错误、问题与建议的解决步骤，参见[常见问题](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/common-issues/)。
