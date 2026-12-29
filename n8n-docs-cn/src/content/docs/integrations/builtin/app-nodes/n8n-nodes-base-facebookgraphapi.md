---
title: "Facebook Graph API"
---


了解如何在 n8n 中使用 Facebook Graph API 节点。参考技术文档，把 Facebook Graph API 节点集成到你的工作流中。

用 Facebook Graph API 节点自动化 Facebook Graph API 中的工作，并把 Facebook Graph API 与其他应用集成。n8n 内置支持丰富的 Facebook Graph API 功能，包括使用 GET、POST、DELETE 查询，可设置主机 URL、请求方法等多种参数。

本页列出 Facebook Graph API 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Facebook Graph API 凭据](/integrations/builtin/credentials/facebookgraph/)。
:::

## 操作 <a id="operations"></a>

* **Default**
  * GET
  * POST
  * DELETE
* **Video Uploads**
  * GET
  * POST
  * DELETE

### 参数 <a id="parameters"></a>

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

* **Host URL**：请求的主机 URL。可用选项如下：
  * **Default**：请求发往 `graph.facebook.com` 主机 URL。用于大多数请求。
  * **Video**：请求发往 `graph-video.facebook.com` 主机 URL。仅用于视频上传请求。
* **HTTP Request Method**：本次请求使用的方法，可选：
  * **GET**
  * **POST**
  * **DELETE**
* **Graph API Version**：本次请求使用的 [Facebook Graph API](https://developers.facebook.com/docs/graph-api/changelog) 版本。
* **Node**：要操作的对象（node），例如 `/<page-id>/feed`。更多信息参见 [Facebook 开发者官方文档](https://developers.facebook.com/docs/graph-api/using-graph-api)。
* **Edge**：要操作的节点上的边（edge）。边表示附着在节点上的对象集合。
* **Ignore SSL Issues**：打开后，即使无法完成 SSL 证书校验，也照样下载响应。
* **Send Binary File**：可用于 `POST` 操作。启用后，二进制数据会作为请求体发送。需要设置以下内容：
  * **Input Binary Field**：包含要上传文件数据的二进制属性名称。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Facebook Graph API 节点的集成模板](https://n8n.io/integrations/facebook-graph-api)或[搜索全部模板](https://n8n.io/workflows/)
