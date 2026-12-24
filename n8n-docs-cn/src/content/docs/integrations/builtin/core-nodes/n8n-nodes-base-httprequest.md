---
title: "HTTP Request"
---


了解如何在 n8n 中使用 HTTP Request 节点。参考技术文档，把 HTTP Request 节点集成到你的工作流中。

**HTTP Request** 节点可以调用任何 REST API，因此你可以从没有专用 n8n 节点的应用或服务中查询数据。

你可以把 **HTTP Request** 节点当作普通节点使用，也可以把它附加到 [**AI Agent**](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/tools-agent/) 节点上，作为[工具](/build/integrate-ai/understand-ai-components/how-tools-work/)使用。使用此节点时，你实际上是在发起一次 REST API 调用，因此需要对基本的 API 术语和概念有一定了解。

创建 HTTP 请求有两种方式：配置[节点参数](#node-parameters)，或[导入 curl 命令](#import-curl-command)。

:::note
**凭据**

身份验证的设置指引参见 [HTTP Request 凭据](/integrations/builtin/credentials/httprequest/)。
:::

## 节点版本

本页描述**节点版本 4.5**，即新建 **HTTP Request** 节点的默认版本。

| 节点版本                                                                                                              | 状态      | 起始版本     | 变更类型                           | 摘要                                                                               |
| --------------------------------------------------------------------------------------------------------------------- | --------- | -------------- | --------------------------------- | ---------------------------------------------------------------------------------- |
| [4.5](https://docs.n8n.io/pages/UqeHYDcZfYoUZD4qn1EU#node-version-4.5)                                                | Default   | n8n 2.33.0     | Output changed                    | **On Error** 设为继续时，错误条目会包含响应体。                                     |
| [4.4](https://docs.n8n.io/pages/UqeHYDcZfYoUZD4qn1EU#node-version-4.4)                                                | Supported | n8n 2.5.0      | Security, Default changed         | 重定向到另一个域名时不发送凭据。                                                   |
| [4.3](https://docs.n8n.io/pages/UqeHYDcZfYoUZD4qn1EU#node-version-4.3)                                                | Supported | n8n 1.117.0    | Behavior changed                  | 重复的查询参数、header 或表单字段名会保留所有值。                                   |
| [4.2](https://docs.n8n.io/pages/UqeHYDcZfYoUZD4qn1EU#node-version-4.2)                                                | Supported | n8n 1.37.0     | Behavior changed                  | Form-Data 请求体会保留同名字段。                                                   |
| [4.1](https://docs.n8n.io/pages/UqeHYDcZfYoUZD4qn1EU#node-version-4.1)                                                | Supported | n8n 0.228.0    | Behavior changed                  | 关闭重定向后，非 GET 请求不跟随重定向。                                             |
| [4](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/version-history/#node-version-4) | Supported | n8n 0.223.0    | Default changed, Behavior changed | 节点默认跟随重定向。JSON 请求体字段名支持点号表示法。                               |
| [3](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/version-history/#node-version-3) | Supported | n8n 0.196.0    | Breaking, Added                   | 重新设计的参数。新增 cURL 导入。                                                   |
| [2](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/version-history/#node-version-2) | Supported | n8n 0.178.0    | Breaking, Authentication changed  | 复用来自其他 n8n 集成的凭据。                                                      |
| [1](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/version-history/#node-version-1) | Supported | n8n 0.2.0      | Initial                           | 第一个节点版本。                                                                   |

各状态的含义以及如何迁移到更新的节点版本，参见 [Node versions](/integrations/builtin/node-versions/)。

### 选择节点版本

* **新工作流**：使用节点版本 4.5。
* **位于节点版本 3 至 4.4 的现有工作流**：要使用节点版本 4.5，添加一个新的 **HTTP Request** 节点并重新设置。节点版本 4.4 有 **Security** 变更：当重定向指向另一个域名时，节点不再发送凭据。还要检查你的节点版本与 4.5 之间的 **Behavior changed** 条目，因为它们可能改变节点发送的请求。
* **位于节点版本 1 或 2 的现有工作流**：节点版本 3 有 **Breaking** 变更。它重命名、移动或移除了大多数参数，因此请添加一个新的 **HTTP Request** 节点并重新设置。如果你粘贴节点版本 3 的节点 JSON，n8n 会在不发出警告的情况下丢弃被重命名和被移动的设置。**Method** 会回退为 GET。变更后请检查每一项设置。参见[节点版本 3 中的参数变更](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/version-history/#parameter-changes-in-node-version-3)。

## 节点参数 <a id="node-parameters"></a>

这些参数适用于节点版本 4.5。某个参数或行为只在特定节点版本之后才存在时，说明中会注明。

### Method <a id="method"></a>

选择请求使用的方法：

* DELETE
* GET
* HEAD
* OPTIONS
* PATCH
* POST
* PUT

要使用 WebDAV 方法，选择 **Add Option**，然后开启[**Enable WebDAV Methods**](#启用-webdav-方法)。它会把这些方法加入 **Method**：

* COPY
* MKCOL
* MOVE
* PROPFIND
* REPORT
* SEARCH

:::note
**功能可用性**

SEARCH 方法从 n8n 2.50.0 和 n8n 3.4.0 起可用。
:::

节点版本 2 及更早版本把此参数称为 **Request Method**。

### URL <a id="url"></a>

输入你要使用的端点。

### Authentication <a id="authentication"></a>

当服务支持时，n8n 推荐使用 **Predefined Credential Type** 选项。与配置通用凭据相比，这种方式更易于设置和管理凭据。

从节点版本 2 起，**Authentication** 提供 **Predefined Credential Type** 和 **Generic Credential Type**。节点版本 1 把每种身份验证方法单独列为一个选项。

#### Predefined credentials <a id="predefined-credentials"></a>

n8n 所支持集成的凭据，包括内置节点和社区节点。用 **Predefined Credential Type** 无需额外设置即可执行自定义操作。更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。

#### Generic credentials <a id="generic-credentials"></a>

n8n 不支持的集成的凭据。你需要手动配置身份验证过程，包括指定所需的 API 端点、必要的参数以及身份验证方法。

可以选择以下方法之一：

* Basic auth
* Custom auth
* Digest auth
* Header auth
* OAuth1 API
* OAuth2 API
* Query auth
* Simplified Custom Auth

每种凭据类型的设置详情参见 [HTTP request 凭据](/integrations/builtin/credentials/httprequest/)。

### SSL Certificates

要在请求中发送客户端 SSL 证书，请在节点 **Settings** 中开启 **SSL Certificates**。然后在 **Parameters** 标签页中，在 **Credential for SSL Certificates** 中选择或创建一个 SSL Certificates 凭据。

### Send Query Parameters <a id="send-query-parameters"></a>

查询参数充当 HTTP 请求上的过滤器。如果你要交互的 API 支持查询参数，而且你发起的请求需要过滤条件，请开启此选项。

用以下可用选项之一**指定查询参数**：

* **Using Fields Below**：输入 **Query Parameters** 的 **Name**/**Value** 键值对。要输入更多查询参数键值对，选择 **Add Parameter**。名称是你过滤所用字段的名称，值是过滤值。
* **Using JSON**：输入 **JSON** 来定义查询参数。

从节点版本 4.3 起，如果你在 **Using Fields Below** 中多次输入同一个名称，节点会把所有值作为数组发送。用 [**Array Format in Query Parameters**](#array-format-in-query-parameters) 选项可以选择节点把数组写入 URL 的方式。

详细指引请查阅你所用服务的 API 文档。

### Send Headers <a id="send-headers"></a>

用此参数在请求中发送 header。header 包含关于请求的元数据或上下文信息。

用以下可用选项之一**指定 header**：

* **Using Fields Below**：输入 **Header Parameters** 的 **Name**/**Value** 键值对。要输入更多 header 参数键值对，选择 **Add Parameter**。名称是你想设置的 header，值是你想为该 header 传入的值。
* **Using JSON**：输入 **JSON** 来定义 header 参数。

从节点版本 4.3 起，如果你在 **Using Fields Below** 中多次输入同一个 header 名，节点会保留所有值。

详细指引请查阅你所用服务的 API 文档。

### Send Body <a id="send-body"></a>

如果需要在 API 请求中发送请求体，请开启此选项。

然后选择与你要发送的请求体内容格式最匹配的 **Body Content Type**。

#### Form URLencoded <a id="form-urlencoded"></a>

用此选项以 `application/x-www-form-urlencoded` 格式发送请求体。

用以下可用选项之一**指定请求体**：

* **Using Fields Below**：输入 **Body Parameters** 的 **Name**/**Value** 键值对。要输入更多请求体参数键值对，选择 **Add Parameter**。名称应为表单字段名，值是你想为该字段设置的值。
* **Using Single Field**：在一个 **Body** 参数中以 `fieldname1=value1&fieldname2=value2` 的格式输入你的键值对。

从节点版本 4.3 起，如果你在 **Using Fields Below** 中多次输入同一个字段名，节点会发送所有值。

详细指引请查阅你所用服务的 API 文档。

#### Form-Data <a id="form-data"></a>

用此选项以 `multipart/form-data` 格式发送请求体。

通过选择 **Parameter Type** 来配置 **Body Parameters**：

* 选择 **Form Data** 输入 **Name**/**Value** 键值对。
* 选择 **n8n Binary File** 从节点可访问的文件中取出请求体。
  * **Name**：输入要设置的字段 ID。
  * **Input Data Field Name**：输入包含你要处理的二进制文件数据的传入字段名称。

选择 **Add Parameter** 输入更多参数。

从节点版本 4.2 起，节点会发送每个字段，即使两个字段同名。

详细指引请查阅你所用服务的 API 文档。

#### JSON <a id="json"></a>

用此选项以 JSON 格式发送请求体。

用以下可用选项之一**指定请求体**：

* **Using Fields Below**：输入 **Body Parameters** 的 **Name**/**Value** 键值对。要输入更多请求体参数键值对，选择 **Add Parameter**。
* **Using JSON**：输入 **JSON** 来定义请求体。

从节点版本 4 起，**Using Fields Below** 中带点号的字段名会创建嵌套对象。例如，名称 `user.name` 与值 `Ana` 会发送 `{"user": {"name": "Ana"}}`。

详细指引请查阅你所用服务的 API 文档。

#### n8n Binary File <a id="n8n-binary-file"></a>

用此选项把存储在 n8n 中的文件内容作为请求体发送。

在 **Input Data Field Name** 中输入包含该文件的传入字段名称。

文件格式化方式的详细指引请查阅你所用服务的 API 文档。

#### Raw <a id="raw"></a>

用此选项在请求体中发送原始数据。

* **Content Type**：输入用于原始请求体内容的 `Content-Type` 头。完整的 MIME 内容类型列表参见 IANA [Media types](https://www.iana.org/assignments/media-types/media-types.xhtml) 文档。
* **Body**：输入要发送的原始请求体内容。

详细指引请查阅你所用服务的 API 文档。

## 节点选项 <a id="node-options"></a>

选择 **Add Option** 查看并选择这些选项。除非另有说明，这些选项对所有参数可用。

### Array Format in Query Parameters <a id="array-format-in-query-parameters"></a>

:::note
**选项可用性**

只有开启 **Send Query Parameters** 后，此选项才可用。
:::

用此选项控制查询参数中数组的格式。可选：

* **No Brackets**：数组会格式化为数组中每个条目一个 name=value，例如：`foo=bar&foo=qux`。
* **Brackets Only**：节点会在每个数组名后面加方括号，例如：`foo[]=bar&foo[]=qux`。
* **Brackets with Indices**：节点会在每个数组名后面加带索引值的方括号，例如：`foo[0]=bar&foo[1]=qux`。

该用哪个选项，请查阅你所用服务的 API 文档。

### Batching <a id="batching"></a>

控制如何分批处理大量输入条目：

* **Items per Batch**：输入每批包含的输入条目数。
* **Batch Interval**：输入每批请求之间等待的时间（毫秒）。输入 0 表示无批次间隔。

### 启用 WebDAV 方法

用 **Enable WebDAV Methods** 选项把 WebDAV 请求方法加入 **Method**。此选项默认关闭。

开启此选项即可把 WebDAV 方法加入 **Method**。

### Ignore SSL Issues <a id="ignore-ssl-issues"></a>

默认情况下，只有 SSL 证书验证成功时 n8n 才会下载响应。如果你希望即使 SSL 证书验证失败也下载响应，请开启此选项。

### Lowercase Headers <a id="lowercase-headers"></a>

选择是否把 header 名转为小写（开启，默认）或保持原样（关闭）。

### Redirects <a id="redirects"></a>

选择是否跟随重定向。开启后，在 **Max Redirects** 中输入请求应跟随的最大重定向次数。

从节点版本 4 起，节点默认跟随重定向。从节点版本 4.1 起，关闭此选项时，不使用 GET 的请求不会跟随重定向。

### Send Credentials on Cross-Origin Redirect

选择当重定向指向另一个域名时，是否发送凭据（如 `Authorization` 头）。

从节点版本 4.4 起，除非你开启此选项，节点不会把凭据发送到另一个域名。

### Response <a id="response"></a>

用此选项设置关于预期 API 响应的一些细节，包括：

* **Include Response Headers and Status**：默认情况下，节点只返回响应体。开启此选项可同时返回完整响应（header 和响应状态码）与响应体。
* **Never Error**：默认情况下，只有响应返回 2xx 状态码时节点才返回成功。开启此选项后，无论返回什么状态码都返回成功。
* **Response Format**：选择数据返回的格式。可选：
  * **Autodetect**（默认）：节点根据返回的数据检测并格式化响应。
  * **File**：选择此选项可把响应放入文件。在 **Put Output in Field** 中输入你希望返回文件的字段名。
  * **JSON**：选择此选项可把响应格式化为 JSON。
  * **Text**：选择此选项可把响应格式化为纯文本。在 **Put Output in Field** 中输入你希望返回文件的字段名。

### Pagination <a id="pagination"></a>

用此选项对结果分页，适合处理结果太多、API 无法一次返回的情况。

:::note
**先查看 API 数据**

分页的某些选项需要了解你所用 API 返回的数据。设置分页之前，请先查看 API 文档，或做一次不带分页的 API 调用，看看它返回什么数据。
:::

<details>

<summary>理解分页</summary>

分页指把一个大数据集拆分成多页。每页的数据量取决于你设置的限制。

例如，你调用一个名为 `/users` 的端点。API 想要返回 300 个用户的信息，但这些数据太多，无法在一次响应中发送。

如果 API 支持分页，你可以增量获取数据。为此，你调用 `/users` 时带上分页限制，以及页码或 URL，告诉 API 要发送哪一页。在这个例子中，假设限制为 10，从第 0 页开始。API 在响应中发送前 10 个用户。然后你再次调用 API，把页码加 1，获取下 10 条结果。

</details>

配置分页设置：

* **Pagination Mode**：
  * **Off**：关闭分页。
  * **Update a Parameter in Each Request**：当你需要为每个请求动态设置参数时使用。
  * **Response Contains Next URL**：当 API 响应包含下一页 URL 时使用。用表达式设置 **Next URL**。

示例配置参见 [HTTP Request node cookbook | Pagination](/build/code-in-n8n/cookbook/http-request-node/pagination/)。

n8n 为使用分页时的 HTTP 节点请求和响应提供了内置变量：

| 变量         | 说明                                                                                                                                                                                         |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `$pageCount` | 分页计数。跟踪节点已获取的页数。                                                                                                                                                             |
| `$request`   | HTTP 节点发送的请求对象。                                                                                                                                                                    |
| `$response`  | 来自 HTTP 调用的响应对象。包含 `$response.body`、`$response.headers` 和 `$response.statusCode`。`body` 和 `headers` 的内容取决于 API 发送的数据。                                            |

:::note
**API 差异**

不同 API 实现分页的方式不同。详情请查阅你所用 API 的文档。你需要弄清楚：

* API 是否提供下一页的 URL？
* 页大小或页码是否有 API 特定的限制？
* API 返回数据的结构。
  :::

### Proxy <a id="proxy"></a>

如果需要指定 HTTP 代理，请使用此选项。

输入请求应使用的 **Proxy**。它的优先级高于用 [`HTTP_PROXY`、`HTTPS_PROXY` 或 `ALL_PROXY` 环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/deployment/)定义的全局设置。

### Timeout <a id="timeout"></a>

用此选项设置节点应等待服务器发送响应头（并开始响应体）的时长。对于初始响应超过此值的请求，节点会中止。

输入等待的 **Timeout** 时长（毫秒）。

## 错误输出

当节点 **Settings** 中的 **On Error** 设为 **Continue** 或 **Continue (using error output)** 时，节点会为每个失败的请求返回一条条目，而不是让工作流停止。该条目有一个 `error` 字段。

从节点版本 4.5 起，该条目还有一个 `details` 对象，其中包含错误 `message`、`httpCode` 和响应 `body`。如果响应体是 JSON，`body` 就是一个对象，你可以在后续节点中读取它的字段。

## 仅限工具的选项 <a id="tool-only-options"></a>

以下选项只在把节点作为[工具](/build/integrate-ai/understand-ai-components/how-tools-work/)附加到 [**AI Agent**](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/tools-agent/) 节点时可用。节点版本 3 至 4.5 可作为工具使用。

### Optimize Response <a id="optimize-response"></a>

是否优化工具响应，以减少传给 LLM 的数据量。优化响应可以降低成本，还能帮助 LLM 忽略不重要的细节，通常能得到更好的结果。

优化响应时，你要选择一种预期的响应类型，它决定了你还能配置哪些选项。支持的响应类型有：

#### JSON 响应

当预期响应为 **JSON** 时，你可以通过以下选择配置用 JSON 数据的哪些部分作为响应：

* **Field Containing Data**：此字段标识 JSON 对象中包含相关数据的特定部分。留空则使用整个响应。
* **Include Fields**：用于选择响应对象中要包含哪些字段。有三种选择：
  * **All**：包含响应对象中的所有字段。
  * **Selected**：只包含下面指定的字段。
    * **Fields**：用逗号分隔的、要包含在响应中的字段列表。可以用点号表示法指定嵌套字段。你可以从 Input 面板拖动字段，把它们加入字段列表。
  * **Exclude**：包含所有字段，*除了*下面指定的字段。
    * **Fields**：用逗号分隔的、要从响应中排除的字段列表。可以用点号表示法指定嵌套字段。你可以从 Input 面板拖动字段，把它们加入字段列表。

#### HTML 响应 <a id="html"></a>

当预期响应为 **HTML** 时，你可以找出 HTML 文档中与 LLM 相关的部分，并用以下选项优化响应：

* **Selector (CSS)**：要包含在响应 HTML 中的特定元素或元素类型。默认使用 `body` 元素。
* **Return Only Content**：是否从响应中剥离 HTML 标签和属性，只保留实际内容。这会消耗更少的 token，模型也更容易理解。
  * **Elements To Omit**：提取内容时要排除的 CSS 选择器列表（逗号分隔）。
* **Truncate Response**：是否限制响应大小以节省 token。
  * **Max Response Characters**：HTML 响应中包含的最大字符数。默认值为 1000。

#### 文本响应 <a id="text"></a>

当预期响应为通用 **Text** 时，你可以用以下选项优化结果：

* **Truncate Response**：是否限制响应大小以节省 token。
  * **Max Response Characters**：HTML 响应中包含的最大字符数。默认值为 1000。

## 导入 curl 命令 <a id="import-curl-command"></a>

[curl](https://curl.se/) 是一个用于通过 URL 传输数据的命令行工具和库。

你可以用 curl 调用 REST API。如果你想使用的服务的 API 文档提供了 curl 示例，可以把它们从文档中复制出来，粘贴到 n8n 中来配置 HTTP Request 节点。

从节点版本 3 起，你可以导入 curl 命令：

:::note
**导入格式**

此选项总是把所有参数值导入为字符串。要保留数字和布尔值的原始类型，把 **Using Fields Below** 切换为 **Using JSON**，并粘贴包含参数的 JSON 对象。
:::

1. 在 HTTP Request 节点的 **Parameters** 标签页中，选择 **Import cURL**。会打开 **Import cURL command** 弹窗。
2. 把你的 curl 命令粘贴到文本框中。
3. 选择 **Import**。n8n 会把请求配置加载到节点字段中。这会覆盖任何已有配置。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 HTTP Request 集成模板](https://n8n.io/integrations/http-request)或[搜索全部模板](https://n8n.io/workflows/)。

## 常见问题（FAQ）

### 不写代码如何调用 API？

用 HTTP Request 节点从任何有 REST API 的应用或服务查询数据。设置[节点参数](#node-parameters)（方法、URL、查询参数、header 和请求体），或从服务的 API 文档[导入 curl 命令](#import-curl-command)，n8n 会帮你填好这些字段。

### 如何对 API 请求进行身份验证？

在 [Authentication](#authentication) 区段设置。当 n8n 支持该服务时，使用 **Predefined Credential Type**，因为它最易设置。对于其他 API，使用通用凭据，它支持 Basic auth、Header auth、OAuth1、OAuth2 等。参见 [HTTP Request 凭据](/integrations/builtin/credentials/httprequest/)。

### 如何处理跨多页返回结果的 API？

开启 [Pagination](#pagination) 选项。把 **Pagination Mode** 设为在每次请求中更新一个参数，或跟随响应中的下一页 URL，让 n8n 获取每一页而不是只获取第一页。

## 常见问题 <a id="common-issues"></a>

常见问题与建议的解决方案参见 [常见问题](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/common-issues/)。

## 版本历史

每个节点版本的变更历史在独立页面：[HTTP Request 节点版本历史](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/version-history/)。
