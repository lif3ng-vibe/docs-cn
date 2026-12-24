---
title: "SearXNG Tool"
---


了解如何在 n8n 中使用 SearXNG Tool 节点。参考技术文档，把 SearXNG Tool 节点集成到你的工作流中。

SearXNG Tool 节点让你能用 SearXNG 为工作流集成搜索能力。SearXNG 会聚合多个搜索引擎的结果，且不会跟踪你。

本页列出 SearXNG Tool 节点的节点选项，并提供更多资源的链接。

:::note
**凭据**

此节点的身份验证信息参见 [SearXNG 凭据文档](/integrations/builtin/credentials/searxng/)。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点选项 <a id="node-options"></a>

* **Number of Results**：要获取的结果数量。默认为 10。
* **Page Number**：要获取的搜索结果页码。默认为 1。
* **Language**：用于按语言过滤搜索结果的两字母[语言代码](https://en.wikipedia.org/wiki/List_of_ISO_639_language_codes)。例如：`en` 表示英语，`fr` 表示法语。默认为 `en`。
* **Safe Search**：开启或关闭搜索结果中显式内容的过滤。可选 None、Moderate 或 Strict。默认为 None。

## 运行 SearXNG 实例 <a id="running-a-searxng-instance"></a>

此节点要求 SearXNG 服务与你的 n8n 实例运行在同一网络中。请确保你的 n8n 实例能够通过网络访问 SearXNG 服务。

此节点要求返回 JSON 格式的结果，而 SearXNG 默认配置未启用该格式。要启用 JSON 输出，请在 SearXNG 实例的 `settings.yml` 文件的 `search.formats` 部分中添加 `json`：

```yaml
search:
  # options available for formats: [html, csv, json, rss]
  formats:
    - html
    - json
```

如果没有 `formats` 部分，请自行添加。`settings.yml` 文件的确切位置取决于你安装 SearXNG 的方式。更多信息参见 [SearXNG 配置文档](https://docs.searxng.org/admin/installation-searxng.html#configuration)。

搜索结果的质量和可用性取决于你所用的 SearXNG 实例的配置和健康状况。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 SearXNG Tool 节点文档集成模板](https://n8n.io/integrations/searxng)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [SearXNG 的文档](https://docs.searxng.org/)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。
