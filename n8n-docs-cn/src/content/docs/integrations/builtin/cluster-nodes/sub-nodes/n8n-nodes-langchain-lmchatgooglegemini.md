---
title: "Google Gemini Chat Model"
---


了解如何在 n8n 中使用 Google Gemini Chat Model 节点。参考技术文档，把 Google Gemini Chat Model 节点集成到你的工作流中。

:::note
在 n8n Cloud 上，你可以使用[网关额度（Gateway credits）](/deploy/use-n8n-cloud/gateway-credits/)来运行 Google Gemini Chat Model 节点，而不必使用自己的 Google API 密钥。在节点的凭据字段中选择 **Use Gateway credits**，即可在没有 Google 账户的情况下运行该节点。
:::

用 Google Gemini Chat Model 节点，把 Google 的 Gemini 聊天模型接入对话智能体。

本页列出 Google Gemini Chat Model 节点的节点参数，并提供更多资源的链接。

:::note
**凭据**

本节点的身份验证信息参见 [Google Gemini(PaLM) 凭据文档](/integrations/builtin/credentials/googleai/)。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数 <a id="node-parameters"></a>

* **Model**：选择生成补全内容的模型。

n8n 会从 Google Gemini API 动态加载模型，你只会看到自己账户可用的模型。

## 节点选项 <a id="node-options"></a>

* **Maximum Number of Tokens**：输入使用的最大 token 数，它决定补全内容的长度。
* **Sampling Temperature**：用此选项控制采样过程的随机性。温度越高，采样越多样，但产生幻觉的风险也越大。
* **Top K**：输入模型生成下一个 token 时考虑的候选 token 数量。
* **Top P**：用此选项设置补全内容采用的概率。取较低值可忽略可能性较低的选项。
* **Safety Settings**：Gemini 支持可调整的安全设置。可用的过滤器及级别参见 Google 的 [Gemini API safety settings](https://ai.google.dev/docs/safety_setting_gemini)。

## 限制 <a id="limitations"></a>

### 不支持代理 <a id="no-proxy-support"></a>

Google Gemini Chat Model 节点使用 Google 的 SDK，不支持代理配置。

如果你需要通过代理连接，可以变通处理：为 Gemini 请求设置一个专用反向代理，并把 [Google Gemini 凭据](/integrations/builtin/credentials/googleai/)中的 **Host** 参数改为指向你的代理地址：

![Google Gemini credentials proxy configuration](/img/mZpZy5wbmc-google-gemini-proxy-config.png)

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Google Gemini Chat Model 节点文档集成模板](https://n8n.io/integrations/google-gemini-chat-model)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [LangChain 的 Google Gemini 文档](https://docs.langchain.com/oss/javascript/integrations/chat/google_generative_ai)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。
