---
title: "Custom Endpoint Chat Model"
---


了解如何在 n8n 中使用 Custom Endpoint Chat Model 节点。参考技术文档，把 Custom Endpoint Chat Model 节点集成到你的工作流中。

用 **Custom Endpoint Chat Model** 节点，把任意一个讲 OpenAI API 的端点上的模型接给 **AI Agent**——例如 AI 网关、API 管理代理或自托管模型。典型例子有 LiteLLM、Portkey、Kong AI Gateway、Azure API Management、vLLM 和 NVIDIA NIM。

模型在两种 API 格式上都支持流式输出，因此基于它构建的智能体可以像其他聊天模型子节点一样流式给出答案。网关必须为你选定的格式提供流式服务。

:::note
**功能可用性**

**Custom Endpoint Chat Model** 节点从 n8n 2.50.0 和 n8n 3.4.0 起可用。
:::

本页列出 Custom Endpoint Chat Model 节点的节点参数，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Custom Model Endpoint 凭据](/integrations/builtin/credentials/custommodelendpoint/)文档。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

如果只是想在工作流中发送单个提示词，而不是给智能体挂载模型，请改用 [**Custom Model Endpoint**](/integrations/builtin/app-nodes/n8n-nodes-langchain-custommodelendpoint/) 节点。

## 节点参数

### Authentication

选择节点使用 **Custom Model Endpoint** 凭据还是已有的 **OpenAI** 凭据。OpenAI 凭据也能用，这样你可以直接迁移现有工作流而不必先重建凭据，但它只能发送一个 Bearer 令牌和一个自定义头。

### Model

要发送提示词的模型，按你的网关所用的名称填写。

默认是 **By ID**：直接输入模型名称。**From List** 用于从网关上报的模型中挑选，前提是网关提供兼容的 `GET /models`。并非所有网关都提供该路由，因此直接输入 ID 仍是默认方式。

模型名称因网关而异。同一个底层模型在一个网关上可能叫 `gpt-4o`，在另一个网关上叫 `openai/gpt-4o`，因此更换网关可能意味着也要改这个字段。

### API Format

调用网关的哪个 API。默认为 **Chat Completions**。**Responses** 改为调用网关的 Responses API，并非所有网关都提供该 API。

这个选择会影响哪些节点选项生效。对于 **AI Agent** 提供的工具，n8n 会按所选 API 需要的形状发送。你在 **Extra Body** 中自己写的工具会原样发给网关，因此请按你选定的 API 形状来写。OpenAI 内置工具在两种格式下都不可用。

### Headers

仅用于本次请求的头。值可以使用表达式。

这里的表达式会基于智能体的第一个输入条目解析，因此一次运行中每次调用发出的都是同一个值。要让每个条目有自己的头值，请使用 [**Custom Model Endpoint**](/integrations/builtin/app-nodes/n8n-nodes-langchain-custommodelendpoint/) 节点，它会为每个条目分别解析头。

网关每次调用都需要头应放到凭据上，即 **Gateway Headers**。n8n 会加密这些头，并在获取模型列表时也一并发送。它们不会随 OAuth2 令牌请求一起发送。

### Extra Body

合并进请求体的 JSON，用于网关或提供商接受而本节点没有对应字段的字段。

### Send n8n Context Headers

默认开启。发送三个头，让你的网关能够归因用量与成本：

* `x-n8n-workflow-id`
* `x-n8n-workflow-name`
* `x-n8n-execution-id`

头只有在其有值时才会发送。工作流名称包含非英文字符时，n8n 会做 URL 编码，因此不会破坏请求。

项目 ID 不会被发送，因为节点无法读取自己所属的项目。要发送项目名称，请把它加为凭据上的网关头，或在 **Headers** 中作为每次请求的头添加。

## 节点选项

用这些选项进一步细化节点的行为。其中一些只对某一种 **API Format** 生效，n8n 会隐藏不适用于你选择的那些选项。

### Frequency Penalty

用此选项控制模型重复自己的概率。值越高，模型重复自己的可能性越低。

仅限 **Chat Completions**。

### Max Output Tokens

输入生成 token 的上限。n8n 以 `max_output_tokens` 发送此项。

仅限 **Responses**。

### Maximum Number of Tokens

输入使用的最大 token 数，它决定补全内容的长度。n8n 对推理模型以 `max_completion_tokens` 发送，其他情况以 `max_tokens` 发送。要强制使用其他字段，请用 **Extra Body**。

仅限 **Chat Completions**。在 **Responses** 上请改用 **Max Output Tokens**。

### Max Retries

输入请求的最大重试次数，适用于超时、命中速率限制或在网关上失败（状态码 408、429 或 5xx）的请求。

### Presence Penalty

用此选项控制模型谈论新话题的概率。值越高，模型谈论新话题的可能性越大。

仅限 **Chat Completions**。

### Reasoning Summary

让推理模型总结自己的推理。可选 **Auto**、**Concise** 或 **Detailed**。并非每个模型或网关都提供此功能。

仅限 **Responses**。

### Sampling Temperature

用此选项控制采样过程的随机性。温度越高，采样越多样，但产生幻觉的风险也越大。

### Seed

让提供商进行确定性采样。并非每个提供商都会遵守。

仅限 **Chat Completions**。

### Stop Sequences

以逗号分隔的字符串，模型生成其中之一即结束回答。

仅限 **Chat Completions**。

### Store Response

开启后，网关会保留响应，后续调用可以引用它。默认关闭。

仅限 **Responses**。

### Timeout

输入请求的最长时间（毫秒）。

### Top P

用此选项设置补全内容采用的概率。取较低值可忽略可能性较低的选项。调整此项或温度，不要同时调整两者。

### Truncation

会话超出上下文窗口时的处理方式。**Auto** 会从中间丢弃条目。**Disabled** 会让请求失败。

仅限 **Responses**。

## 模板与示例

[搜索全部模板](https://n8n.io/workflows/)，找到可供你改造的工作流。

## 相关资源

这些端点遵循的请求与响应格式参见 OpenAI API 参考：默认格式见 [Chat Completions](https://platform.openai.com/docs/api-reference/chat)，把 **API Format** 设为 **Responses** 时见 [Responses](https://platform.openai.com/docs/api-reference/responses)。

要把现有工作流从带 Base URL 覆盖的 OpenAI Chat Model 子节点迁移过来，参见[从自定义 Base URL 的 OpenAI 节点迁移](/integrations/builtin/credentials/custommodelendpoint/#moving-from-the-openai-node-with-a-custom-base-url)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 常见问题

以下是 Custom Endpoint Chat Model 节点的一些常见错误与问题，以及解决或排查它们的步骤。

### `This gateway does not publish a model list`

网关没有提供兼容的 `GET /models`。并非所有网关都提供，所以这不一定意味着故障。如果你的网关确实提供模型列表，请检查 **Base URL** 是否与 API 路径匹配，包括网关要求时的版本段（例如 `/v1`）。否则，把 **Model** 切换到 **By ID**，输入你的网关所用的名称。

### `The credential has no usable Base URL`

凭据上的 **Base URL** 为空，或不是绝对的 `http` 或 `https` URL。

### 智能体带着网关的错误失败

先查看网关自身的响应。节点会把网关的错误文本原样呈现，而不是替换成笼统消息，因此被拒绝的密钥、被停用的部署和耗尽的额度各自呈现为不同的报错。

### 工具调用返回提供商的错误

并非网关背后的每个提供商都支持工具调用。提供商不支持时，你会拿到提供商自己的错误，而不是静默失败。
