---
title: "WhatsApp Business Cloud"
---


了解如何在 n8n 中使用 WhatsApp Business Cloud 节点。参考技术文档，把 WhatsApp Business Cloud 节点集成到你的工作流中。

用 WhatsApp Business Cloud 节点自动化 WhatsApp Business 中的工作，并把 WhatsApp Business 与其他应用集成。n8n 内置支持广泛的 WhatsApp Business 功能，包括发送消息，以及上传、下载和删除媒体。

本页列出 WhatsApp Business Cloud 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [WhatsApp Business Cloud 凭据](/integrations/builtin/credentials/whatsapp/)。
:::

:::note
**AI 工具调用的人工审核**

此节点可用作 AI 智能体工具调用的人工审核步骤。以这种方式配置后，AI 智能体会暂停执行，并通过该服务请求人工批准，然后才会执行需要监督的工具。更多信息参见 [AI 工具调用的人工审核](/build/integrate-ai/ai-examples/human-in-the-loop-for-tools/)。
:::

## 操作 <a id="operations"></a>

* Message
  * Send
  * Send and Wait for Response
  * Send Template
* Media
  * Upload
  * Download
  * Delete

### 等待响应 <a id="waiting-for-a-response"></a>

选择 **Send and Wait for a Response** 操作后，你可以发送一条消息并暂停工作流执行，直到有人确认该操作或提供更多信息。

#### 响应类型 <a id="response-type"></a>

你可以在以下等待与批准动作类型中选择：

* **Approval**：用户可以直接在消息中批准或不批准。
* **Free Text**：用户可以通过表单提交响应。
* **Custom Form**：用户可以通过自定义表单提交响应。

你可以根据所选的响应类型自定义等待与响应行为。以下选项在上述任何响应类型中都可以配置：

* **Limit Wait Time**：工作流是否会在指定的时限之后自动恢复执行。可以是一个时间间隔，也可以是一个具体的时刻。
* **Append n8n Attribution**：是否在消息中注明该消息由 n8n 自动发送（开启）或不注明（关闭）。

#### Approval 响应的自定义 <a id="approval-response-customization"></a>

使用 Approval 响应类型时，你可以选择只展示一个批准按钮，还是同时展示批准*和*不批准两个按钮。

你也可以自定义所含按钮的按钮文字。

#### Free Text 响应的自定义 <a id="free-text-response-customization"></a>

使用 Free Text 响应类型时，你可以自定义消息按钮文字、表单标题与描述，以及响应按钮文字。

#### Custom Form 响应的自定义 <a id="custom-form-response-customization"></a>

使用 Custom Form 响应类型时，你可以用想要的字段和选项搭建一个表单。

你可以按照 [n8n Form 触发器的表单元素](/integrations/builtin/core-nodes/n8n-nodes-base-formtrigger/#form-elements)中介绍的设置自定义每个表单元素。要添加更多字段，请选择 **Add Form Element** 按钮。

你还可以自定义消息按钮文字、表单标题与描述，以及响应按钮文字。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 WhatsApp Business Cloud 的集成模板](https://n8n.io/integrations/whatsapp-business-cloud)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

有关这些操作的详细信息，参见 [WhatsApp Business Platform 的 Cloud API 文档](https://developers.facebook.com/docs/whatsapp/cloud-api)。

## 常见问题 <a id="common-issues"></a>

常见错误或问题及建议的解决步骤，参见[常见问题](/integrations/builtin/app-nodes/n8n-nodes-base-whatsapp/common-issues/)。

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
