---
title: "SerpApi (Google Search)"
---


了解如何在 n8n 中使用 SerpApi (Google Search) 节点。参考技术文档，把 SerpApi (Google Search) 节点集成到你的工作流中。

:::caution
**功能可用性**

SerpApi (Google Search) 节点自 n8n 2.35.0 起已弃用。请改用经过验证的 **SerpApi Official** 社区节点。更多信息参见[已弃用与版本化节点](/integrations/builtin/deprecated-nodes/)。
:::

SerpAPI 节点让工作流中的智能体（AI agent）[^1]能够调用 Google 的搜索 API。

本页列出 SerpAPI 节点的节点参数，并提供更多资源的链接。

:::note
**凭据**

此节点的身份验证信息参见 [Serp 凭据文档](/integrations/builtin/credentials/serp/)。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点选项 <a id="node-options"></a>

* **Country**：输入你要使用的国家代码。支持的国家和国家代码参见 [Google GL Parameter: Supported Google Countries](https://serpapi.com/google-countries)。
* **Device**：选择用于获取搜索结果的设备。
* **Explicit Array**：选择是否强制 SerpApi 抓取 Google 结果，即使已有缓存版本（开启为强制，关闭为不强制）。
* **Google Domain**：输入要使用的 Google Domain。支持的域名参见 [Supported Google Domains](https://serpapi.com/google-domains)。
* **Language**：输入你要使用的语言代码。支持的语言和语言代码参见 [Google HL Parameter: Supported Google Languages](https://serpapi.com/google-languages)。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 SerpApi (Google Search) 节点文档集成模板](https://n8n.io/integrations/serpapi)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Serp 的文档](https://serpapi.com/search-api)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

[^1]: AI 智能体是一种人工智能系统，能够响应请求、做出决策并为用户执行实际任务。它们使用大语言模型（LLM）来解读用户输入，并决定如何利用手头可得的信息和资源以最佳方式处理请求。
