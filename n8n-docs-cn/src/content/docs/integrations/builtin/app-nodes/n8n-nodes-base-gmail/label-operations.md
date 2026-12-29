---
title: "Label 操作"
---


了解如何在 n8n 中使用 Gmail 节点的 Label 操作。参考技术文档，把 Label 操作集成到你的工作流中。

用 Label 操作在 Gmail 中创建、删除或获取标签（label），或列出标签。Gmail 节点本身的更多信息参见 [Gmail 节点](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/)。

## 创建标签 <a id="create-a-label"></a>

此操作用于创建新标签。

输入以下参数：

* 选择 **Credential to connect with** 或创建新凭据。
* **Resource**：选择 **Label**。
* **Operation**：选择 **Create**。
* **Name**：输入标签的显示名称。

### 创建标签选项 <a id="create-label-options"></a>

使用这些选项进一步细化节点行为：

* **Label List Visibility**：设置该标签在 Gmail 网页版界面标签列表中的可见性。可选：
  * **Hide**：不在标签列表中显示该标签。
  * **Show**（默认）：在标签列表中显示该标签。
  * **Show if Unread**：当存在带有该标签的未读消息时显示该标签。
* **Message List Visibility**：设置带有该标签的消息在 Gmail 网页版界面消息列表中的可见性。选择 **Show** 或 **Hide** 带有该标签的消息。

更多信息参见 [Gmail API Method: users.labels.create](https://developers.google.com/gmail/api/reference/rest/v1/users.labels/create) 文档。

## 删除标签 <a id="delete-a-label"></a>

此操作用于删除已有的标签。

输入以下参数：

* 选择 **Credential to connect with** 或创建新凭据。
* **Resource**：选择 **Label**。
* **Operation**：选择 **Delete**。
* **Label ID**：输入要删除的标签的 ID。

更多信息参见 [Gmail API Method: users.labels.delete](https://developers.google.com/gmail/api/reference/rest/v1/users.labels/delete) 文档。

## 获取标签 <a id="get-a-label"></a>

此操作用于获取已有的标签。

输入以下参数：

* 选择 **Credential to connect with** 或创建新凭据。
* **Resource**：选择 **Label**。
* **Operation**：选择 **Get**。
* **Label ID**：输入要获取的标签的 ID。

更多信息参见 [Gmail API Method: users.labels.get](https://developers.google.com/gmail/api/reference/rest/v1/users.labels/get) 文档。

## 获取多个标签 <a id="get-many-labels"></a>

此操作用于获取两个或更多标签。

输入以下参数：

* 选择 **Credential to connect with** 或创建新凭据。
* **Resource**：选择 **Label**。
* **Operation**：选择 **Get Many**。
* **Return All**：选择节点返回全部标签（开启），还是只返回到设定上限为止（关闭）。
* **Limit**：输入要返回的标签数上限。仅在关闭 **Return All** 时使用。

更多信息参见 [Gmail API Method: users.labels.list](https://developers.google.com/gmail/api/reference/rest/v1/users.labels/list) 文档。

## 常见问题 <a id="common-issues"></a>

常见错误、问题与建议的解决步骤，参见[常见问题](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/common-issues/)。
