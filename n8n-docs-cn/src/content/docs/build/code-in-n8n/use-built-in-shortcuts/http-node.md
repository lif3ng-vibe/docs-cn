---
title: "HTTP 节点"
description: "n8n 提供这些方法，让表达式中的常见任务更容易完成。"
---


n8n 提供这些方法，让表达式中的常见任务更容易完成。

这些变量用于在分页时处理 HTTP 节点的请求与响应。

关于 HTTP 节点的使用（包括配置分页），请参阅 [HTTP Request](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)。

分页配置示例请参阅 [HTTP Request 节点 Cookbook | 分页](/build/code-in-n8n/cookbook/http-request-node/pagination/)。

:::note
**仅限 HTTP 节点**

这些变量只能在 HTTP 节点的表达式中使用，不能用于其他节点。
:::

| 变量         | 说明                                                                                                                                                    |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `$pageCount` | 分页计数。记录该节点已经获取了多少页。                                                                                                                            |
| `$request`   | HTTP 节点发送的请求对象。                                                                                                                                                    |
| `$response`  | HTTP 调用返回的响应对象。包括 `$response.body`、`$response.headers` 和 `$response.statusCode`。`body` 和 `headers` 的内容取决于该 API 发送的数据。 |

## 相关资源

* [使用内置捷径](/build/code-in-n8n/use-built-in-shortcuts/)
* [JMESPath](/build/code-in-n8n/use-built-in-shortcuts/jmespath/)
* [LangChain Code 节点](/build/code-in-n8n/use-built-in-shortcuts/langchain-code-node/)
* [n8n 元数据](/build/code-in-n8n/use-built-in-shortcuts/n8n-metadata/)
