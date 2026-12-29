---
title: "Moonshot Kimi Chat Model"
---


把 Moonshot Kimi Chat Model 集成到 n8n 工作流中，为 AI 链生成聊天响应。常见用途包括生成对话式回复、集成到 LangChain 风格的工作流等。

:::note
在 n8n Cloud 上，你可以使用[网关额度（Gateway credits）](/deploy/use-n8n-cloud/gateway-credits/)来运行 Moonshot Kimi Chat Model 节点，而不必使用自己的 Moonshot API 密钥。在节点的凭据字段中选择 **Use Gateway credits**，即可在没有 Moonshot 账户的情况下运行该节点。
:::

用 Moonshot Kimi Chat Model 节点向 Kimi 聊天 API 发送聊天请求并生成对话式响应。在工作流中需要 AI 聊天模型时使用它。例如，你可以用它驱动助手、构建多步骤 AI 链，或通过可调的采样和 token 设置生成模型驱动的内容。

:::note
**凭据**

本节点的身份验证信息参见 [Moonshot 凭据文档](/integrations/builtin/credentials/moonshot/)。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 操作 <a id="operations"></a>

### Generate chat response <a id="generate-chat-response"></a>

向所选的 Kimi 模型发送聊天请求，并返回模型的响应。

**参数**

* **Model**（type: options，field: `model`）：生成补全内容的模型。默认：`kimi-k2.5`。更多信息参见 [Moonshot Kimi Chat API docs](https://platform.kimi.ai/docs/api/chat)。

**选项**

* **Frequency Penalty**（type: number，field: `frequencyPenalty`）：正值根据新 token 已出现的频率对其进行惩罚，使模型更少重复。默认：`0`。
* **Maximum number of tokens**（type: number，field: `maxTokens`）：补全中最多生成的 token 数量。设为 -1 时使用模型默认值。token 上限取决于所选模型。默认：`-1`。
* **Response format**（type: options，field: `responseFormat`）：模型响应的格式。默认：`text`。
* **Presence penalty**（type: number，field: `presencePenalty`）：正值根据新 token 是否已出现在目前的文本中对其进行惩罚，提高模型谈论新话题的可能性。默认：`0`。
* **Sampling temperature**（type: number，field: `temperature`）：控制随机性。值越低，输出随机性越小；接近零时，模型更趋于确定。默认：`0.7`。
* **Timeout**（type: number，field: `timeout`）：单个请求允许的最长时间，单位毫秒。默认：360000（六分钟）。
* **Max retries**（type: number，field: `maxRetries`）：失败请求的最大重试次数。默认：2。
* **Top P**（type: number，field: `topP`）：核采样（nucleus sampling）参数，控制多样性。取 0.5 表示模型考虑一半按似然加权的选项。建议只调整 **Top P** 或 **Sampling Temperature** 之一，不要同时调整两者。默认：`1`。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Moonshot Kimi Chat Model 节点集成模板](https://n8n.io/integrations/moonshot-kimi-chat-model)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务及可用模型选项的信息，参见 [Moonshot Kimi Chat Model 的文档](https://platform.kimi.ai/docs/api/chat)。
