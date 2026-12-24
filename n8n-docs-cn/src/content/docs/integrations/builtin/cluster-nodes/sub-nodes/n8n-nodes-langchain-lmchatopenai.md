---
title: "OpenAI Chat Model"
---


了解如何在 n8n 中使用 OpenAI Chat Model 节点。参考技术文档，把 OpenAI Chat Model 节点集成到你的工作流中。

:::note
在 n8n Cloud 上，你可以使用[网关额度（Gateway credits）](/deploy/use-n8n-cloud/gateway-credits/)来运行 OpenAI Chat Model 节点，而不必使用自己的 OpenAI API 密钥。在节点的凭据字段中选择 **Use Gateway credits**，即可在没有 OpenAI 账户的情况下运行该节点。
:::

用 OpenAI Chat Model 节点，把 OpenAI 的聊天模型接入对话智能体[^1]。

本页列出 OpenAI Chat Model 节点的节点参数，并提供更多资源的链接。

:::note
**凭据**

本节点的身份验证信息参见 [OpenAI 凭据文档](/integrations/builtin/credentials/openai/)。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数 <a id="node-parameters"></a>

### Model <a id="model"></a>

选择用于生成补全内容的模型。

n8n 会从 OpenAI 动态加载模型，你只会看到自己账户可用的模型。

### Use Responses API <a id="use-responses-api"></a>

OpenAI 提供两个从模型生成输出的端点：

* **Chat Completions**：Chat Completions API 端点根据组成对话的消息列表生成模型响应。该 API 要求用户手动处理会话状态，例如添加一个 [Simple Memory](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memorybufferwindow/) 子节点。对于新项目，OpenAI 建议使用 Responses API。
* **Responses**：Responses API 是一个智能体循环，允许模型在一次 API 请求内调用多个内置工具。它还支持通过传入 `conversation_id` 来维持持久会话。

如果你想让模型使用 Responses API 生成输出，请切换到 **Use Responses API**。否则，OpenAI Chat Model 节点默认使用 Chat Completions API。

关于 [Chat Completions 与 Responses API 的对比](https://platform.openai.com/docs/guides/migrate-to-responses)，参见 OpenAI 文档。

### Built-in Tools <a id="built-in-tools"></a>

OpenAI Responses API 提供一系列[内置工具](https://platform.openai.com/docs/guides/tools)，用于丰富模型的响应。如果你想让模型访问以下内置工具，请切换到 **Use Responses API**：

* **Web Search**：允许模型在生成响应前搜索网络以获取最新信息。
* **File Search**：允许模型在生成响应前，从之前上传的文件中搜索知识库里的相关信息。更多信息参见 [OpenAI 文档](https://platform.openai.com/docs/guides/tools-file-search)。
* **Code Interpreter**：允许模型在沙箱环境中编写并运行 Python 代码。

:::note
**与 AI Agent 节点配合使用**

只有把 OpenAI Chat Model 节点与 AI Agent 节点结合使用时，才支持内置工具。例如，把 OpenAI Chat Model 节点与 Basic LLM Chain 节点结合使用时，内置工具不可用。
:::

## 节点选项 <a id="node-options"></a>

用这些选项进一步细化节点的行为。无论你是否使用 Responses API 生成模型输出，以下选项都可用。

### Frequency Penalty <a id="frequency-penalty"></a>

用此选项控制模型重复自己的几率。值越高，模型重复自己的可能性越小。

### Maximum Number of Tokens <a id="maximum-number-of-tokens"></a>

输入使用的最大 token 数，它决定补全内容的长度。

### Presence Penalty <a id="presence-penalty"></a>

用此选项控制模型谈论新话题的几率。值越高，模型谈论新话题的可能性越大。

### Sampling Temperature <a id="sampling-temperature"></a>

用此选项控制采样过程的随机性。温度越高，采样越多样，但产生幻觉的风险也越大。

### Timeout <a id="timeout"></a>

输入单个请求的最长时间，单位毫秒。

### Max Retries <a id="max-retries"></a>

输入请求的最大重试次数。

### Top P <a id="top-p"></a>

用此选项设置补全内容采用的概率。取较低值可忽略可能性较低的选项。

## 附加节点选项（仅限 Responses API） <a id="additional-node-options-responses-api-only"></a>

切换到 **Use Responses API** 后，以下附加选项可用。

### Conversation ID <a id="conversation-id"></a>

此响应所属的会话。本次响应完成后，来自此响应的输入条目和输出条目会自动添加到该会话中。

### Prompt Cache Key <a id="prompt-cache-key"></a>

用此键缓存相似的请求，以优化缓存命中率。

### Safety Identifier <a id="safety-identifier"></a>

应用一个标识符，用于追踪可能违反使用政策的用户。

### Service Tier <a id="service-tier"></a>

选择适合你需求的服务层级：Auto、Flex、Default 或 Priority。

### Metadata <a id="metadata"></a>

一组用于存储结构化信息的键值对。你可以为一个对象附加最多 16 对键值，适合添加自定义数据，供 API 或仪表盘搜索使用。

### Top Logprobs <a id="top-logprobs"></a>

定义一个 0 到 20 之间的整数，指定在每个 token 位置返回最可能的 token 数量，每个 token 都附带相应的对数概率。

### Output Format <a id="output-format"></a>

选择响应格式：Text、JSON Schema 或 JSON Object。如果你想接收 JSON 格式的数据，建议使用 JSON Schema。

### Prompt <a id="prompt"></a>

配置包含唯一 ID、其版本和可替换变量的提示词。提示词通过 OpenAI 仪表盘配置。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 n8n-nodes-langchain.lmchatopenai 集成模板](https://n8n.io/integrations/openai-chat-model)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [LangChain 的 OpenAI 文档](https://docs.langchain.com/oss/javascript/integrations/chat/openai)。

关于这些参数的更多信息，参见 [OpenAI 文档](https://platform.openai.com/docs/api-reference/responses/create)。

如果你要连接的是 OpenAI 兼容的网关或代理而不是 OpenAI 本身，请使用 [Custom Endpoint Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatcustomendpoint/) 节点，它支持此节点无法发送的登录方式。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 常见问题 <a id="common-issues"></a>

常见问题及建议的解决方法，参见[常见问题](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatopenai/common-issues/)。

[^1]: AI 智能体是能够响应请求、做出决策并为用户执行实际任务的人工智能系统。它们使用大语言模型（LLM）来理解用户输入，并根据自己掌握的信息和资源，决定如何最佳地处理请求。
