---
title: "Chat Trigger"
---


了解如何在 n8n 中使用 Chat Trigger 节点。参考技术文档，把 Chat Trigger 节点集成到你的工作流中。

构建面向聊天机器人和其他聊天界面的 AI 工作流时，使用 Chat Trigger 节点。你可以配置用户访问聊天的入口，既可以用 n8n 提供的界面之一，也可以用你自己的界面，还可以添加身份验证。

必须连接一个智能体或链的[根节点](/integrations/builtin/cluster-nodes/root-nodes/)。

:::caution
**工作流执行用量**

发给 Chat Trigger 的每条消息都会执行你的工作流。也就是说，用户发送 10 条消息的一次会话会消耗 10 次执行额度。额度详情请查看你的套餐。
:::

:::note
**功能可用性**

Chat Trigger 节点自 n8n 1.24.0 起可用，取代了 Manual Chat Trigger 节点。
:::

## 节点参数 <a id="node-parameters"></a>

### Make Chat Publicly Available <a id="make-chat-publicly-available"></a>

设置聊天是公开可用（开关打开），还是只能通过手动聊天界面访问（开关关闭）。

构建工作流期间保持关闭。准备好发布工作流并允许用户访问聊天时再打开。

#### Mode <a id="mode"></a>

选择用户访问聊天的方式。可选：

* **Hosted Chat**：使用 n8n 托管的聊天界面。推荐大多数用户使用：可以用[节点选项](#node-options)配置界面，无需其他设置。
* **Embedded Chat**：此选项需要你自己创建聊天界面。可以使用 n8n 的[聊天组件](https://www.npmjs.com/package/@n8n/chat)，也可以自行构建。你的聊天界面必须调用节点中 **Chat URL** 显示的 webhook URL。

#### Authentication <a id="authentication"></a>

选择是否限制访问、以及如何限制聊天访问。可选：

* **None**：聊天不使用身份验证。任何人都可以使用。
* **Basic Auth**：聊天使用基本身份验证。
  * 选择或创建一个包含用户名和密码的 **Credential for Basic Auth**。所有用户都必须使用相同的用户名和密码。
* **n8n User Auth**：只有登录了 n8n 账号的用户才能使用聊天。

选择 **n8n User Auth** 后，会出现 **Require Workflow Execute Permission** 开关。开启后要求触发用户还必须拥有在该工作流所属项目中执行此工作流的权限。已登录但缺少该工作流执行权限的用户无法使用聊天。这在配合[终端用户凭据](/administer/manage-credentials/end-user-credentials/)使用时很有用——每个用户都用自己连接的账号运行工作流。

#### Initial Message(s) <a id="initial-messages"></a>

此参数仅在使用 **Hosted Chat** 时可用。用它配置用户进入页面时 n8n 聊天界面显示的消息。

### Make Available in n8n Chat <a id="make-available-in-n8n-chat"></a>

选择是否把该智能体提供给 Chat Hub。

#### Agent Name <a id="agent-name"></a>

智能体在 Chat Hub 上的名称。

#### Agent description <a id="agent-description"></a>

智能体在 Chat Hub 上的描述。

## 节点选项 <a id="node-options"></a>

可用选项取决于聊天模式。

### Hosted Chat 选项 <a id="hosted-chat-options"></a>

#### Allowed Origin (CORS) <a id="allowed-origin-cors"></a>

设置可以访问聊天 URL 的来源。输入允许进行跨域非预检请求的 URL 列表，以逗号分隔。

使用 `*`（默认）允许所有来源。

#### Input Placeholder, Title, and Subtitle <a id="input-placeholder-title-and-subtitle"></a>

输入聊天界面中这些元素显示的文字。

<details>

<summary>查看截图</summary>

![显示 Input Placeholder、Title 和 Subtitle 文本字段的聊天组件预览](/img/W50cy5wbmc-hosted-text-elements.png)

</details>

#### Load Previous Session <a id="load-previous-session"></a>

选择是否加载上一次聊天会话中的消息。

如果选择的不是 **Off**，必须把 Chat Trigger 和所用 Agent 连接到一个记忆子节点。把 **Load Previous Session** 设为 **From Memory** 后，Chat Trigger 上会出现记忆连接点。n8n 建议把 Chat Trigger 和 Agent 连接到同一个记忆子节点，这样两个节点就有统一的数据来源。

<details>

<summary>查看截图</summary>

![把节点连接到记忆](/img/W9yeS5wbmc-connect-memory.png)

</details>

#### Response Mode <a id="response-mode"></a>

当处理聊天的智能体或链之后还有其他步骤时使用此选项。可选：

* **When Last Node Finishes**：Chat Trigger 节点返回响应代码，以及工作流中最后执行的节点输出的数据。
* **Using Response Nodes**：Chat Trigger 节点按 [Chat](/integrations/builtin/core-nodes/n8n-nodes-langchain-chat/) 节点或 [Respond to Webhook](/integrations/builtin/core-nodes/n8n-nodes-base-respondtowebhook/) 节点中的定义响应。在此响应模式下，Chat Trigger 只显示这些节点中定义的消息，不会输出工作流中最后执行节点的数据。此模式取代了 Chat Trigger 节点版本 1.2 中的 'Using Respond to Webhook Node' 模式。
* **Streaming response**：在工作流处理过程中把数据实时流式传回给用户。要求工作流中包含支持流式传输的节点（例如 [AI agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/) 节点）。

#### Require Button Click to Start Chat <a id="require-button-click-to-start-chat"></a>

设置是否在聊天界面上显示 **New Conversation** 按钮（开关打开则显示，关闭则不显示）。

<details>

<summary>查看截图</summary>

![New Conversation 按钮](/img/HRvbi5wbmc-new-conversation-button.png)

</details>

### Embedded Chat 选项 <a id="embedded-chat-options"></a>

#### Allowed Origin (CORS) <a id="allowed-origin-cors"></a>

设置可以访问聊天 URL 的来源。输入允许进行跨域非预检请求的 URL 列表，以逗号分隔。

使用 `*`（默认）允许所有来源。

#### Load Previous Session <a id="load-previous-session"></a>

选择是否加载上一次聊天会话中的消息。

如果选择的不是 **Off**，必须把 Chat Trigger 和所用 Agent 连接到一个记忆子节点。把 **Load Previous Session** 设为 **From Memory** 后，Chat Trigger 上会出现记忆连接点。n8n 建议把 Chat Trigger 和 Agent 连接到同一个记忆子节点，这样两个节点就有统一的数据来源。

<details>

<summary>查看截图</summary>

![把节点连接到记忆](/img/W9yeS5wbmc-connect-memory.png)

</details>

#### Response Mode <a id="response-mode"></a>

当处理聊天的智能体或链之后还有其他步骤时使用此选项。可选：

* **When Last Node Finishes**：Chat Trigger 节点返回响应代码，以及工作流中最后执行的节点输出的数据。
* **Using Response Nodes**：Chat Trigger 节点按 [Chat](/integrations/builtin/core-nodes/n8n-nodes-langchain-chat/) 节点或 [Respond to Webhook](/integrations/builtin/core-nodes/n8n-nodes-base-respondtowebhook/) 节点中的定义响应。在此响应模式下，Chat Trigger 只显示这些节点中定义的消息，不会输出工作流中最后执行节点的数据。此模式取代了 Chat Trigger 节点版本 1.2 中的 'Using Respond to Webhook Node' 模式。
* **Streaming response**：在工作流处理过程中把数据实时流式传回给用户。要求工作流中的节点已启用流式传输支持。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Chat Trigger 节点的集成模板](https://n8n.io/integrations/chat-trigger)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 手动设置聊天回复 <a id="set-the-chat-response-manually"></a>

当你不想把智能体（Agent）或链（Chain）节点的输出直接发给用户时，需要手动设置聊天回复。也就是说，你要拿到智能体或链节点的输出，先修改它或做其他处理，再发回给用户。

在基本工作流中，智能体和链节点会输出名为 `output` 或 `text` 的参数，Chat Trigger 把这个参数的值作为聊天回复发送给用户。

如果需要手动创建发给用户的回复，必须创建名为 `text` 或 `output` 的参数。如果使用其他参数名，Chat Trigger 会把整个对象作为回复发送，而不是只发送该值。

:::note
**Chat 节点**

使用 [Chat](/integrations/builtin/core-nodes/n8n-nodes-langchain-chat/) 节点手动创建发给用户的回复时，必须把 Chat Trigger 的响应模式设为 'Using Response Nodes'。
:::

## FAQ

### 如何把聊天界面连接到 n8n 工作流？

把 Chat Trigger 节点添加为工作流的触发器，然后把智能体或链的根节点连接到它。用户发送的每条消息都会运行工作流，因此你的后端逻辑会处理每条消息。

### 如何把聊天设为公开或嵌入到我的网站？

开启 [Make Chat Publicly Available](#make-chat-publicly-available)，然后选择一种 **Mode**。**Hosted Chat** 使用 n8n 托管的界面，无需额外设置。**Embedded Chat** 让你使用 n8n 的[聊天组件](https://www.npmjs.com/package/@n8n/chat)或你自己的界面，该界面会调用节点中显示的 **Chat URL** webhook。

### 如何在工作流中设置聊天机器人的回复？

在基本工作流中，Chat Trigger 会把智能体或链节点的 `output` 或 `text` 值发送给用户。要自定义回复，请创建名为 `text` 或 `output` 的参数。参见[手动设置聊天回复](#set-the-chat-response-manually)。如果使用 Chat 节点，请把 **Response Mode** 设为 **Using Response Nodes**。

## 常见问题 <a id="common-issues"></a>

常见疑问、问题及建议的解决方法，参见[常见问题](/integrations/builtin/core-nodes/n8n-nodes-langchain-chattrigger/common-issues/)。
