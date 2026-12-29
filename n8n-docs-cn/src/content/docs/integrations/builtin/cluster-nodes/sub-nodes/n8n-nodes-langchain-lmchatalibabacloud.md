---
title: "Qwen Cloud Chat Model"
---


Qwen Cloud Chat Model 节点把提示词发送到 Qwen Cloud 上可用的对话模型（用于高级 AI 链）。本页介绍如何在 n8n 工作流中配置该节点，并涵盖常见

:::note
在 n8n Cloud 上，你可以使用[网关额度（Gateway credits）](/deploy/use-n8n-cloud/gateway-credits/)来运行 Qwen Cloud Chat Model 节点，而不必使用自己的 Qwen Cloud API 密钥。在节点的凭据字段中选择 **Use Gateway credits**，即可在没有 Qwen Cloud 账户的情况下运行该节点。
:::

Qwen Cloud Chat Model 节点把聊天提示词发送到 Qwen Cloud 上可用的对话模型，适用于高级 AI 链和 LangChain 集成。你可以用它生成对话式回复、把模型输出集成到工作流中，或以自定义采样、重试和超时设置运行提示词。

:::note
**凭据**

身份验证的设置指引参见 [Qwen Cloud 凭据](/integrations/builtin/credentials/alibaba/)文档。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 操作 <a id="operations"></a>

### Generate chat response <a id="generate-chat-response"></a>

用所选的 Qwen Cloud 模型生成对话式回复。

**参数**

* **Model** (type: *options*, field: `model`)：生成补全内容的模型。Qwen Cloud 上可用模型的更多信息：[Choose models](https://docs.qwencloud.com/developer-guides/getting-started/model-selection)。

**选项**

* **Frequency Penalty** (type: *number*, field: `frequencyPenalty`)：正值会根据新 token 目前出现的频率对其进行惩罚，降低模型原样重复同一句话的可能性。默认：`0`。
* **Maximum Number of Tokens** (type: *number*, field: `maxTokens`)：补全内容中可生成的最大 token 数。上限取决于所选模型。取值 -1 表示使用模型的默认上限。默认：`-1`。
* **Response Format** (type: *options*, field: `responseFormat`)：节点返回的输出格式，例如纯文本或结构化格式。默认：text。
* **Presence Penalty** (type: *number*, field: `presencePenalty`)：正值会根据新 token 是否已出现在文本中进行惩罚，提高模型谈论新话题的可能性。默认：`0`。
* **Sampling Temperature** (type: *number*, field: `temperature`)：控制随机性。值越低输出越不随机，接近 0 时是确定性的。默认：`0.7`。
* **Timeout** (type: *number*, field: `timeout`)：请求被中止前允许占用的最长时间（毫秒）。默认：`360000`。
* **Max Retries** (type: *number*, field: `maxRetries`)：失败请求的最大重试次数。默认：`2`。
* **Top P** (type: *number*, field: `topP`)：控制多样性的核采样（nucleus sampling）参数。0.5 表示考虑一半的概率质量。调整 **Top P** 或 **Sampling Temperature** 时不要同时调整两者。默认：`1`。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Qwen Cloud Chat Model 节点文档集成模板](https://n8n.io/integrations/alibaba-cloud-chat-model)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

可用模型及其能力的更多信息，参见 [Choose models](https://docs.qwencloud.com/developer-guides/getting-started/model-selection)。
