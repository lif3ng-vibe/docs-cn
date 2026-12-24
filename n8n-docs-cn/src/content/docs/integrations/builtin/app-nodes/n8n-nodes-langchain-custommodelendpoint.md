---
title: "Custom Model Endpoint"
---


了解如何在 n8n 中使用 Custom Model Endpoint 节点。参考技术文档，把 Custom Model Endpoint 节点集成到你的工作流中。

用 **Custom Model Endpoint** 节点把提示词发送到任何说 OpenAI API 的端点，例如 AI 网关、API 管理代理或自托管模型。LiteLLM、Portkey、Kong AI Gateway、Azure API Management、vLLM 和 NVIDIA NIM 都是例子。

该节点只做一件事——向模型发消息，因此没有操作可供选择。

:::note
**功能可用性**

**Custom Model Endpoint** 节点自 n8n 3.5.0 起可用。n8n 2.x 的任何版本都不包含它。
:::

本页列出 Custom Model Endpoint 节点的节点参数，并提供更多资源的链接。

:::note
**凭据**

本节点的身份验证信息参见 [Custom Model Endpoint 凭据文档](/integrations/builtin/credentials/custommodelendpoint/)。
:::

如果你只想在工作流中做一次调用，就用这个节点。要给 AI 智能体提供同一端点上的模型，请改用 [Custom Endpoint Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatcustomendpoint/) 子节点。

## 节点参数

### Authentication

选择节点使用 **Custom Model Endpoint** 凭据还是已有的 **OpenAI** 凭据。使用 OpenAI 凭据也可以，这样你可以直接迁移现有工作流而无需先重建凭据，但它只能发送 Bearer token 和一个自定义标头。

### Model

提示词要发送到的模型，用你的网关所用的名称。

默认为 **By ID**：直接输入模型名称。**From List** 用于从网关报告的模型中挑选，只有当网关提供兼容的 `GET /models` 时才可用。并非每个网关都提供该路由，所以手动输入 ID 仍是默认方式。

不同网关的模型名称可能不同。同一个底层模型在一个网关上叫 `gpt-4o`，在另一个网关上可能叫 `openai/gpt-4o`，因此更换网关可能意味着也要改这个字段。

### API Format

:::note
**功能可用性**

**Custom Model Endpoint** 节点的 **API Format** 字段和 **Responses** 模式自 n8n 3.6.0 起可用。n8n 2.x 的任何版本都不包含它们。
:::

调用你网关的哪个 API：

* **Chat Completions**：默认值。节点把请求发送到 `/chat/completions`，并接受一组 **Messages**。
* **Responses**：节点把请求发送到 `/responses`，接受一个 **Instructions** 字段和一个 **Input** 字段。并非每个网关都提供 `/responses`，请先确认你的网关支持。

这一选择会决定哪些字段和节点选项生效，n8n 会隐藏不适用的那些。在 n8n 3.6.0 之前保存的节点使用 **Chat Completions**。

在 **Responses** 模式下：

* OpenAI 内置工具不可用。
* **Extra Body** 中的工具定义使用扁平的 Responses 结构。示例参见 [Extra Body](#extra-body)。

### Messages

要按顺序发送的对话。每条消息都有一个 **Role**（**System**、**User** 或 **Assistant**）及其 **Content**。

节点会丢弃内容为空的消息，也不会在没有任何可发送内容时调用网关。

仅在 **Chat Completions** 模式下可用。在 **Responses** 模式下，请改用 **Instructions** 和 **Input**。

### Instructions

模型应如何表现，以 `instructions` 随请求发送。可选。留空时 n8n 不会发送它。

仅在 **Responses** 模式下可用，自 n8n 3.6.0 起。

### Input

要发送的提示词，以 `input` 随请求发送。必填。**Input** 为空时节点不会调用网关。

**Instructions** 和 **Input** 接受文本。解析为对象的表达式会让该条目报错失败。

仅在 **Responses** 模式下可用，自 n8n 3.6.0 起。在 **Chat Completions** 模式下，请改用 **Messages**。

### Headers

仅用于本次请求的标头。值接受表达式，因此每个条目可以不同：

```
Name:  x-request-source
Value: {{ $json.department }}
```

你的网关在每次调用都需要的标头应放在凭据上，即 **Gateway Headers**。n8n 会加密这些标头，并在获取模型列表时也一并发送。它们不会随 OAuth2 token 请求一起发送。

### Extra Body

合并进请求体的 JSON，用于你的网关或提供商接受、而本节点没有对应字段的那些字段。工具定义就放在这里。请按你所选 **API Format** 的结构来写。

在 **Chat Completions** 模式下，函数细节位于嵌套的 `function` 对象中：

```json
{
	"tools": [
		{
			"type": "function",
			"function": { "name": "get_weather", "parameters": {} }
		}
	]
}
```

在 **Responses** 模式下，结构是扁平的。函数细节与 `type` 并列：

```json
{
	"tools": [
		{
			"type": "function",
			"name": "get_weather",
			"parameters": {}
		}
	]
}
```

### Send n8n Context Headers

默认开启。发送三个标头，让你的网关可以归因用量和成本：

* `x-n8n-workflow-id`
* `x-n8n-workflow-name`
* `x-n8n-execution-id`

只有有值的标头才会被发送。工作流名称包含非英文字符时，n8n 会对其进行 URL 编码，因此不会破坏请求。

项目 ID 不会发送，因为节点读不到自己所属的项目。要发送项目名称，可以把它作为网关标头加到凭据上，或作为每次请求的标头加到 **Headers** 中。

## 节点选项

用这些选项进一步调整节点的行为。有些选项只适用于某一种 **API Format**，n8n 会隐藏不适用的那些。**Responses** 相关选项自 n8n 3.6.0 起可用。

### Frequency Penalty

用这个选项控制模型重复自己的概率。值越高，模型重复自己的概率越低。

仅在 **Chat Completions** 模式下可用。

### Max Completion Tokens

生成 token 数的上限，以 `max_completion_tokens` 发送。

仅在 **Chat Completions** 模式下可用。在 **Responses** 模式下，请改用 **Max Output Tokens**。

### Max Output Tokens

生成 token 数的上限，以 `max_output_tokens` 发送。

仅在 **Responses** 模式下可用，自 n8n 3.6.0 起。

### Maximum Number of Tokens

生成 token 数的上限，以 `max_tokens` 发送。

之所以同时存在 **Max Completion Tokens** 和 **Maximum Number of Tokens**，是因为一个对接多家提供商的网关可能只接受其中之一，而与模型名称无关。设置你的网关所要求的那个；如果两者都不覆盖，就用 **Extra Body**。

仅在 **Chat Completions** 模式下可用。在 **Responses** 模式下，请改用 **Max Output Tokens**。

### Metadata

存储在响应上的键值对，供你之后自行过滤使用。输入一个 JSON 对象。每个值都必须是文本，因此数字以及 `true` 或 `false` 都要加引号：

```json
{
	"run": "nightly",
	"batch": "42"
}
```

仅在 **Responses** 模式下可用，自 n8n 3.6.0 起。

### Presence Penalty

用这个选项控制模型谈论新话题的概率。值越高，模型谈论新话题的概率越大。

仅在 **Chat Completions** 模式下可用。

### Previous Response ID

要接续的响应的 ID，让模型保持上下文。n8n 以 `previous_response_id` 发送它。只有当网关保留了那个响应时才生效。参见 [Store Response](#store-response)。

仅在 **Responses** 模式下可用，自 n8n 3.6.0 起。

### Reasoning Summary

让推理模型总结自己的推理过程。可选 **Auto**、**Concise** 或 **Detailed**。并非每个模型或网关都支持。

仅在 **Responses** 模式下可用，自 n8n 3.6.0 起。

### Sampling Temperature

用这个选项控制采样过程的随机性。温度越高，采样越多样，但产生幻觉的风险也会增加。

### Seed

要求提供商进行确定性采样。并非每个提供商都会遵守。

仅在 **Chat Completions** 模式下可用。

### Stop Sequences

以逗号分隔的字符串，模型生成到其中之一时就结束回答。

仅在 **Chat Completions** 模式下可用。

### Store Response

是否允许网关保留该响应，以便后续调用引用它。添加这个选项时，它默认是关闭的。

添加这个选项并开启时，n8n 发送 `store: true`。添加这个选项但保持关闭时，n8n 发送 `store: false`。不添加这个选项时，n8n 不发送 `store`，适用网关自身的默认行为。

只有当网关保留了那个响应时，后续调用才能用 **Previous Response ID** 接续它。对于你打算接续的响应，请开启这个选项；如果你的网关默认保留响应，也可以不加。

仅在 **Responses** 模式下可用，自 n8n 3.6.0 起。

### Timeout

单个请求最多可以花多长时间，单位为毫秒。

### Top P

用这个选项设置补全使用的概率。值越低，越会忽略概率较低的选项。这项和温度只改一个，不要两个都改。

### Truncation

当对话超出上下文窗口时怎么办。**Auto** 会从中间丢弃条目。**Disabled** 会让请求失败。

仅在 **Responses** 模式下可用，自 n8n 3.6.0 起。

## 输出

节点为每个输入条目输出一个条目：

| Field          | 描述                                                                                                                                                     |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `text`         | 回答内容；模型没有返回回答时为空字符串。在 **Responses** 模式下，n8n 会把回答的多个文本部分拼接成一个字符串                                                |
| `finishReason` | 仅在 **Chat Completions** 模式下有。模型停止的原因，按网关上报的原样返回                                                                                   |
| `status`       | 仅在 **Responses** 模式下有，代替 `finishReason`。响应的状态，按网关上报的原样返回，网关未发送时为 `null`                                                   |
| `refusal`      | 模型的拒答内容，两种 API 格式下都有。仅当模型拒答时才出现                                                                                                  |
| `toolCalls`    | 模型发起的工具调用。仅当发起过工具调用时才出现。在 **Responses** 模式下，即回答中的 `function_call` 和 `custom_tool_call` 条目                             |
| `response`     | 网关的完整响应，未做修改                                                                                                                                   |

`status` 和 `refusal` 字段自 n8n 3.6.0 起可用。

节点会把 token 用量写入执行元数据，与其他 AI 节点相同。

从 n8n 3.6.0 起，当网关用错误代替回答进行响应，或在 **Responses** 模式下返回 `failed` 状态时，节点会让该条目失败。网关给出原因时，错误信息会带上网关自己的原因。在 n8n 3.6.0 之前，节点会把这种回答当作普通条目继续传递。

把 **On Error** 设为 **Continue** 时，失败的条目会变成一个只含 `error` 字段的条目，其中保存错误信息。节点仍然为每个输入条目输出一个条目。

该节点不支持流式输出。它会读完整个回答再把条目传下去，所以 **Extra Body** 里的 `stream` 只会带来错误，而不是部分回答。要流式获取回答，请给 **AI Agent** 配上 [**Custom Endpoint Chat Model**](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatcustomendpoint/) 子节点。

## 模板与示例

[搜索全部模板](https://n8n.io/workflows/)，寻找可以改编的工作流。

## 相关资源

这些端点遵循的请求与响应格式参见 OpenAI API 参考：默认格式见 [Chat Completions](https://platform.openai.com/docs/api-reference/chat)，把 **API Format** 设为 **Responses** 时见 [Responses](https://platform.openai.com/docs/api-reference/responses)。

要把使用 Base URL 覆盖的现有工作流从 OpenAI 节点迁移过来，参见[从使用自定义 Base URL 的 OpenAI 节点迁移](/integrations/builtin/credentials/custommodelendpoint/#moving-from-the-openai-node-with-a-custom-base-url)。

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。

:::note
**HTTP Request 节点无法复用此凭据**

**Custom Model Endpoint** 节点和 **Custom Endpoint Chat Model** 子节点会自行签署请求，所以 **Custom Model Endpoint** 凭据被其他节点使用时不会发送任何身份验证信息。使用 **OAuth2 Client Credentials** 时，也没有其他节点会代为执行 token 交换。要调用网关上的其他路由，请为 **HTTP Request** 节点单独建一个凭据。
:::

## 常见问题

以下是 Custom Model Endpoint 节点的一些常见错误与问题，以及解决或排查步骤。

### `This gateway does not publish a model list`

网关没有提供兼容的 `GET /models`。并非每个网关都提供，所以这不一定是故障。如果你的网关确实提供模型列表，请检查 **Base URL** 是否与 API 路径匹配，包括网关要求的版本段（例如 `/v1`）。否则把 **Model** 切换为 **By ID**，并输入你的网关所用的名称。

### `This node has no message to send`

**Messages** 的每一行 **Content** 都是空的。节点会丢弃空行，也不会在没有任何可发送内容时调用网关。

### `This node has no input to send`

**API Format** 为 **Responses** 且 **Input** 为空，或只有空格。如果 **Input** 使用表达式，请检查它对每个条目都解析为文本。**Responses** 模式自 n8n 3.6.0 起可用。

### `The "Input" field needs text`

**Input** 中的表达式解析成了对象。当 **Instructions** 字段解析成对象时，同样的错误会点名 **Instructions**。请修改表达式，让它解析为文本，例如选取对象中的一个字段。**Responses** 模式自 n8n 3.6.0 起可用。

### `The "Metadata" field needs text for every value`

**Metadata** 选项中有值不是文本。错误详情会列出第一个值不是文本的键。`<key>` 会随你的输入变化：

```
"<key>" is not text. The endpoint stores metadata as strings.
```

给值加上引号，例如用 `"batch": "42"` 而不是 `"batch": 42`。**Responses** 模式自 n8n 3.6.0 起可用。

### `The gateway did not answer with a response`

**API Format** 为 **Responses**，而网关返回的不是 Responses 格式的回答，例如 HTML 页面、空响应体或列表。请检查凭据的 **Base URL** 是否提供 `/responses`。如果你的网关不提供，就把 **API Format** 设为 **Chat Completions**。**Responses** 模式自 n8n 3.6.0 起可用。

### `The gateway did not finish the answer`

网关用错误代替回答进行响应，或在 **Responses** 模式下返回 `failed` 状态。网关说明原因时，错误信息会显示那个原因而不是这条消息。请结合你的网关排查原因。这项检查自 n8n 3.6.0 起可用，两种 API 格式下都有效。

### `The credential has no usable Base URL`

凭据上的 **Base URL** 为空，或者不是绝对的 `http` 或 `https` URL。

### 网关不识别模型名称

不同网关对模型的命名不同。请对照你的网关自己的模型目录检查名称，而不是提供商的目录。

### 工具调用返回来自提供商的错误

把工具定义按你的提供商期望的结构放进 **Extra Body**。当网关背后的提供商不支持工具调用时，你会得到提供商自己的错误，而不是无声失败。

### 请求失败并报 404

检查凭据的 **Base URL** 是否包含你的网关所要求的版本段。节点会把 **API Format** 对应的路由追加到你设置的地址后面：**Chat Completions** 模式为 `/chat/completions`，**Responses** 模式为 `/responses`。

如果 **Base URL** 正确而只有 **Responses** 模式报 404，可能是你的网关不提供 `/responses`。把 **API Format** 设为 **Chat Completions**。**Responses** 模式自 n8n 3.6.0 起可用。
