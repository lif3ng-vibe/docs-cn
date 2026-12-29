---
title: "Moonshot Kimi"
---


Moonshot Kimi 节点让你可以在 n8n 中与 Moonshot Kimi AI 模型交互。本文档说明如何使用该节点的操作向模型发送消息、附加图像，以及分析图像

:::note
在 n8n Cloud 上，你可以使用[网关额度](/deploy/use-n8n-cloud/gateway-credits/)来运行 Moonshot Kimi 节点，而不必使用自己的 Moonshot API key。在节点的凭据字段中选择 **Use Gateway credits**，即可在没有 Moonshot 账户的情况下运行该节点。
:::

Moonshot Kimi 节点把 n8n 工作流连接到 Moonshot Kimi AI 模型。用它发送提示词并接收模型响应、给消息附加图像，或用图像分析模型分析图像。

:::note
**凭据**

本节点的身份验证信息参见 [Moonshot 凭据文档](/integrations/builtin/credentials/moonshot/)。
:::

## 资源与操作 <a id="resources-and-operations"></a>

* **Analyze image**：分析图像并回答与图像相关的问题。
* **Message a model**：向 Moonshot Kimi 模型发送文本消息并接收响应（支持附件、系统消息，以及思考模式、联网搜索等高级选项）。

### 分析图像 <a id="analyze-image"></a>

分析图像并回答与图像相关的问题。

**参数**

* **Model**（type: resourceLocator, field: `modelId`）：选择用于分析的 Moonshot Kimi 模型。
* **Text Input**（type: string, field: `text`）：随图像一起发送的提示词或问题。默认：`What's in this image?`
* **Input Data Field Name(s)**（type: string, field: `binaryPropertyName`）：包含图像的二进制字段名。提供多个字段时用逗号分隔。默认：`data`
* **Simplify Output**（type: boolean, field: `simplify`）：开启时，节点返回简化版的响应，而不是完整的原始 API 响应。默认：`true`

**选项**

* **Maximum Number of Tokens**（type: number, field: `maxTokens`）：token 数越少，图像描述越短、越不详细。默认：`1024`

### 与模型对话 <a id="message-a-model"></a>

向 Moonshot Kimi 模型发送一条或多条消息，并接收其响应。支持基于角色的消息（user/assistant）、附件、系统消息，以及高级生成选项。

**参数**

* **Model**（type: resourceLocator, field: `modelId`）：选择要对话的 Moonshot Kimi 模型。
* **Messages**（type: fixedCollection, field: `messages`）：构成对话提示词的一条或多条消息。
  * content（type: string）：消息的文本内容。（显示名：Prompt）
  * role（type: options）：消息的角色，例如 `user` 或 `assistant`，用于引导模型如何响应。
* **Add Attachments**（type: boolean, field: `addAttachments`）：是否给消息附加图像。默认：`false`
* **Attachment Input Data Field Name(s)**（type: string, field: `binaryPropertyName`）：包含要附加图像的二进制字段名。多个字段用逗号分隔。默认：`data`
* **Simplify Output**（type: boolean, field: `simplify`）：开启时，节点返回简化版的响应，而不是原始 API 输出。默认：`true`

**选项**

* **Frequency Penalty**（type: number, field: `frequencyPenalty`）：正值会惩罚文本中已出现过的 token，减少重复。默认：`0`
* **Include Merged Response**（type: boolean, field: `includeMergedResponse`）：包含一个把模型响应所有文本部分合并起来的输出字符串。默认：`false`
* **Maximum Number of Tokens**（type: number, field: `maxTokens`）：补全生成的最大 token 数。默认：`1024`
* **Max Tool Calls Iterations**（type: number, field: `maxToolsIterations`）：LLM 停止前运行的工具迭代轮数上限。一轮迭代可以包含多次工具调用。设为 `0` 表示不限制。默认：`15`
* **Output Randomness (Temperature)**（type: number, field: `temperature`）：控制输出的随机性。值越低，输出越确定。默认：`0.7`
* **Output Randomness (Top P)**（type: number, field: `topP`）：采样时考虑的 token 的最大累计概率。默认：`1`
* **Presence Penalty**（type: number, field: `presencePenalty`）：正值会根据 token 在当前文本中是否已出现进行惩罚，鼓励引入新话题。默认：`0`
* **Response Format**（type: options, field: `responseFormat`）：返回响应的格式，例如 `text`。
* **System Message**（type: string, field: `system`）：引导模型整体行为和语气的系统级指令。
* **Thinking Mode**（type: boolean, field: `thinkingMode`）：开启时，模型会以思维链的方式包含推理步骤。不能与 **Web Search** 同时使用。默认：`false`
* **Web Search**（type: boolean, field: `webSearch`）：开启时，模型会执行内置联网搜索以获取最新信息。不能与 **Thinking Mode** 同时使用。默认：`false`

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Moonshot Kimi 节点的集成模板](https://n8n.io/integrations/moonshot-kimi)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Moonshot Kimi 文档](https://platform.kimi.ai/docs/overview)。
