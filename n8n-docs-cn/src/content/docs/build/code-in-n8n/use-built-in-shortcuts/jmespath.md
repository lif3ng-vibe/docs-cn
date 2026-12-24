---
title: "JMESPath"
description: "在 n8n 中使用 JMESPath 库的方法。"
---


在 n8n 中使用 JMESPath 库的方法。

这是 n8n 提供的方法，用于处理 [JMESPath](/build/work-with-data/handle-special-data-types/query-json-data/) 库。

:::note
**仅限 JavaScript**

Python Code 节点不提供该方法。要在 Python 中查询 JSON，请使用标准 Python 语法。每个示例的 Python 版本请参阅[用 JMESPath 查询 JSON](/build/work-with-data/handle-special-data-types/query-json-data/)。
:::

| 方法          | 说明                                              | Code 节点中可用？       |
| ------------- | ------------------------------------------------- | :---------------------: |
| `$jmespath()` | 使用 JMESPath 对 JSON 对象执行搜索。 |            ✅            |

## 相关资源

* [使用内置捷径](/build/code-in-n8n/use-built-in-shortcuts/)
* [HTTP 节点](/build/code-in-n8n/use-built-in-shortcuts/http-node/)
* [LangChain Code 节点](/build/code-in-n8n/use-built-in-shortcuts/langchain-code-node/)
* [n8n 元数据](/build/code-in-n8n/use-built-in-shortcuts/n8n-metadata/)
