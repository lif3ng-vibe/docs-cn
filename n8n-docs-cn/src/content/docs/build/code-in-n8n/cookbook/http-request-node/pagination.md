---
title: "分页"
description: "HTTP Request 节点的分页示例。"
---


HTTP Request 节点的分页示例。

HTTP Request 节点支持分页。本页提供一些示例配置，包括如何使用 [HTTP 节点变量](/build/code-in-n8n/use-built-in-shortcuts/http-node/)。

关于该节点的更多信息，请参阅 [HTTP Request](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)。

:::note
**API 差异**

不同的 API 实现分页的方式各不相同。请查阅你所用 API 的文档了解细节。你需要弄清楚这些问题：

* 该 API 是否会在响应中提供下一页的 URL？
* 页大小或页码是否有 API 特有的限制？
* 该 API 返回的数据结构是什么样的。
  :::

## 启用分页 <a id="enable-pagination"></a>

在 HTTP Request 节点中，选择 **Add Option**（添加选项）> **Pagination**（分页）。

## 用 `$response` 从响应中取出下一页的 URL <a id="use-a-url-from-the-response-to-get-the-next-page-using-dollarresponse"></a>

如果 API 会在响应中返回下一页的 URL：

1. 将 **Pagination Mode**（分页模式）设为 **Response Contains Next URL**（响应包含下一页 URL）。n8n 会显示该选项对应的参数。
2. 在 **Next URL**（下一页 URL）中，使用表达式[^1]设置 URL。具体表达式取决于你的 API 返回的数据。例如，如果 API 在响应体中包含一个名为 `next-page` 的参数：

   ```javascript
   {{ $response.body["next-page"] }}
   ```

## 用 `$pageCount` 按页码获取下一页 <a id="get-the-next-page-by-number-using-dollarpagecount"></a>

如果你使用的 API 支持按页码定位某一页：

1. 将 **Pagination Mode** 设为 **Update a Parameter in Each Request**（每次请求更新一个参数）。
2. 将 **Type**（类型）设为 **Query**（查询）。
3. 输入查询参数的 **Name**（名称）。这取决于你的 API，通常会在其文档中说明。例如，有些 API 用名为 `page` 的查询参数设置页码，那么 **Name** 就填 `page`。
4. 将鼠标悬停在 **Value**（值）上，打开 **Expression**（表达式）开关。
5. 输入 `{{ $pageCount + 1 }}`

`$pageCount` 是 HTTP Request 节点已获取的页数，从零开始计数。而大多数 API 的分页从 1 开始（第一页就是第 1 页）。这意味着给 `$pageCount` 加上 `+1` 后，节点第一次循环会获取第 1 页，第二次获取第 2 页，依此类推。

## 通过 body 参数进行分页 <a id="navigate-pagination-through-body-parameters"></a>

如果你使用的 API 允许通过 body 参数分页：

1. 将 HTTP 请求方法设为 **POST**
2. 将 **Pagination Mode** 设为 **Update a Parameter in Each Request**。
3. 在 **Type** 参数中选择 **Body**（请求体）。
4. 输入 body 参数的 **Name**。这取决于你使用的 API。`page` 是常见的键名。
5. 将鼠标悬停在 **Value** 上，打开 **Expression** 开关。
6. 输入 `{{ $pageCount + 1 }}`

## 在查询中设置页大小 <a id="set-the-page-size-in-the-query"></a>

如果你使用的 API 支持在查询中指定页大小：

1. 在主节点参数中选择 **Send Query Parameters**（发送查询参数）（这是你第一次打开节点时看到的参数，不是 options 里的设置）。
2. 输入查询参数的 **Name**。这取决于你的 API。例如，很多 API 用名为 `limit` 的查询参数设置页大小，那么 **Name** 就填 `limit`。
3. 在 **Value** 中输入你的页大小。

## 相关资源

* [HTTP Request 节点](/build/code-in-n8n/cookbook/http-request-node/)

[^1]: 在 n8n 中，表达式让你通过执行 JavaScript 代码来动态填充节点参数。你可以不提供静态值，而是使用 n8n 表达式语法，基于来自上一个节点、其他工作流或 n8n 环境的数据来定义该值。
