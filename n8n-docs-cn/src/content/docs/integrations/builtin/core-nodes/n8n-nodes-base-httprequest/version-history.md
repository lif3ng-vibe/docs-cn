---
title: "版本历史"
---


本文档列出 [**HTTP Request**](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) 节点每个节点版本的变化，以及把工作流迁移到更新节点版本时需要检查的内容。

本页列出 [**HTTP Request**](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) 节点每个节点版本的变化，最新的节点版本排在最前。每个条目只列出相对上一个节点版本的变化。

每条 **Upgrade from** 注释说明[迁移到更新节点版本](/integrations/builtin/node-versions/#move-to-a-newer-node-version)时，需要在新的 **HTTP Request** 节点中检查什么。

## 节点版本 4.5

从 n8n 2.33.0 起可用。新节点的默认版本。

* **输出变更**：当 **On Error** 设为 **Continue** 或 **Continue (using error output)** 时，每条错误条目在 `error` 旁边都有一个 `details` 对象。其中包含错误消息、HTTP 状态码，以及失败请求的响应体。JSON 响应体会以对象形式出现。

**从节点版本 4.4 升级**：如果后面的节点会读取错误条目，检查新增的 `details` 字段是否会影响它，例如在把整个条目写入数据库时。

## 节点版本 4.4

从 n8n 2.5.0 起可用。

* **安全性**：当重定向到另一个域名时，节点不再把你的凭据（如 `Authorization` 头）发送到该域名。
* **默认值变更**：除非你手动开启，**Send Credentials on Cross-Origin Redirect** 默认关闭。节点版本 3 至 4.3 在未设置此选项时会把凭据发送到另一个域名。节点版本 1 和 2 总是发送。

**从节点版本 4.3 升级**：如果某个 API 重定向到另一个域名并且需要你在那边提供凭据，请添加 **Send Credentials on Cross-Origin Redirect** 选项并开启它。

## 节点版本 4.3

从 n8n 1.117.0 起可用。

* **行为变更**：如果你在 **Using Fields Below** 中多次输入同一个名称，节点会保留所有值。这适用于查询参数、header 以及 **Form URLencoded** 请求体字段。更早的节点版本只发送最后一个值。

**从节点版本 4.2 升级**：如果你是为了覆盖前面的值而故意重复名称，请移除多余的条目。

## 节点版本 4.2

从 n8n 1.37.0 起可用。

* **行为变更**：**Form-Data** 请求体会发送每个字段，即使两个字段同名。更早的节点版本只发送其中最后一个字段。

## 节点版本 4.1

从 n8n 0.228.0 起可用。

* **行为变更**：当你关闭 **Redirects** > **Follow Redirects** 时，不使用 GET 的请求（如 POST）不再跟随重定向。在节点版本 4 中，它们仍可能跟随重定向。

从 n8n 1.30.1 起，节点版本 3 和 4 也不再跟随这类重定向，因此节点版本 3、4 和 4.1 行为一致。在 n8n 1.30.0 及更早版本中，节点版本 3 和 4 会跟随。

## 节点版本 4 <a id="node-version-4"></a>

从 n8n 0.223.0 起可用。

* **默认值变更**：节点默认跟随重定向。在节点版本 3 中，你必须手动开启 **Redirects** > **Follow Redirects**。
* **行为变更**：在用 **Using Fields Below** 构建的 **JSON** 请求体中，带点号的字段名会创建嵌套对象。例如，`user.name` 会发送 `{"user": {"name": "..."}}`。节点版本 3 会发送一个字面名为 `user.name` 的字段。

**从节点版本 3 升级**：如果某个 API 返回你不希望跟随的重定向，请添加 **Redirects** 选项并关闭 **Follow Redirects**。如果 JSON 字段名必须保留点号，请用 **Using JSON** 而不是 **Using Fields Below**。

## 节点版本 3 <a id="node-version-3"></a>

从 n8n 0.196.0 起可用。

* **破坏性变更**：n8n 重新设计了节点的参数。节点版本 3 重命名了节点版本 2 的大多数参数，把它们移入 **Options**，或直接移除。如果你粘贴节点版本 3 的节点 JSON，n8n 会在不发出警告的情况下丢弃被重命名和被移动的设置。例如，一个设置了 **Request Method** 为 POST、带请求体参数和超时的节点，只保留 **URL** 和 **Timeout**，方法回退为 GET。变更后请检查节点的每一项设置。
* **新增**：**Import cURL**，用于从 curl 命令填入节点。
* **新增**：**Send Query Parameters**、**Send Headers** 和 **Send Body**，每个都可在字段和 JSON 之间选择。
* **新增**：**Batching**、**Array Format in Query Parameters**、**Redirects** 和 **Response** 选项。
* **移除**：**Split Into Items**。节点版本 3 总会把 JSON 数组响应拆成每个元素一条条目，与开启 **Split Into Items** 的节点版本 2 相同。

### 节点版本 3 中的参数变更 <a id="parameter-changes-in-node-version-3"></a>

| 节点版本 2                                                              | 节点版本 3 及更高版本                                                                                  |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| **Request Method**                                                      | **Method**                                                                                          |
| **Ignore SSL Issues (Insecure)**                                        | **Options** > **Ignore SSL Issues (Insecure)**                                                      |
| **JSON/RAW Parameters**                                                 | **Specify Query Parameters**、**Specify Headers** 和 **Specify Body**，各设为 **Using JSON** |
| **Query Parameters**                                                    | **Send Query Parameters**                                                                           |
| **Headers**                                                             | **Send Headers**                                                                                    |
| **Body Parameters**                                                     | **Send Body**                                                                                       |
| **Options** > **Body Content Type**                                     | **Send Body** > **Body Content Type**                                                               |
| **Options** > **MIME Type**                                             | **Body Content Type** 设为 **Raw**，然后是 **Content Type**                                         |
| **Send Binary File** 和 **Input Binary Field**                         | **Send Body** 且 **Body Content Type** 设为 **n8n Binary File**，以及 **Input Data Field Name**  |
| **Response Format**                                                     | **Options** > **Response** > **Response Format**                                                    |
| **Property Name** 或 **Put Output File in Field**                       | **Options** > **Response** > **Put Output in Field**                                                |
| **Options** > **Full Response**                                         | **Options** > **Response** > **Include Response Headers and Status**                                |
| **Options** > **Ignore Response Code**                                  | **Options** > **Response** > **Never Error**                                                        |
| **Options** > **Follow GET/HEAD Redirect** 和 **Follow All Redirects** | **Options** > **Redirects**                                                                         |
| **Options** > **Batch Size** 和 **Batch Interval**                     | **Options** > **Batching** > **Items per Batch** 和 **Batch Interval (ms)**                        |
| **Options** > **Split Into Items**                                      | 已移除。节点总是会把 JSON 数组响应拆成每个元素一条条目。                    |

**Proxy** 和 **Timeout** 保留在 **Options** 中，名称不变。

有两个设置名称不变，但结果不同：

* **Response Format**：节点版本 2 中的 **String** 会把 JSON 响应转成对象。节点版本 3 中的 **Text** 会把响应保留为字符串。
* **Send Binary File**：节点版本 2 需要 **Body Content Type** 设为 **RAW/Custom** 或 **Form-Data Multipart**，并且不把文件的 MIME 类型作为 `Content-Type` 头发送。节点版本 3 会发送文件的 MIME 类型。

## 节点版本 2 <a id="node-version-2"></a>

从 n8n 0.178.0 起可用。

* **破坏性变更**：节点版本 1 的 **Authentication** 值（如 **Basic Auth**）在节点版本 2 中不存在。请在新节点中重新选择身份验证方法。
* **身份验证变更**：选择 **Predefined Credential Type** 可复用来自其他 n8n 集成的凭据，或选择 **Generic Credential Type** 使用 Basic auth、Digest auth、Header auth、OAuth1、OAuth2 或 Query auth。节点版本 1 把每种身份验证方法单独列为一个选项。

## 节点版本 1 <a id="node-version-1"></a>

从 n8n 0.2.0 起可用。

* **初始**：第一个节点版本。

## 未随新节点版本发布的变更

这些变更适用于列出的节点版本，因为它们不需要新的节点版本：

* **新增**（自 n8n 2.50.0 和 n8n 3.4.0 起）：**Enable WebDAV Methods** 中的 SEARCH 方法。节点版本 3 至 4.5。
* **新增**（自 n8n 2.40.0 起）：**Enable WebDAV Methods**，它会把 COPY、MKCOL、MOVE、PROPFIND 和 REPORT 加入 **Method**。节点版本 3 至 4.5。
* **新增**（自 n8n 2.5.0 起）：**Send Credentials on Cross-Origin Redirect**。节点版本 3 至 4.5。在节点版本 3 至 4.3 中，除非你关闭此选项，凭据仍会发送到另一个域名。
* **新增**（自 n8n 1.90.0 起）：你可以把节点版本 3 至 4.5 作为工具挂到 **AI Agent** 节点上，并使用仅限工具的 **Optimize Response** 选项。这取代了独立的 **HTTP Request Tool** 节点。
* **新增**（自 n8n 1.53.0 起）：**Lowercase Headers**。节点版本 3 至 4.5。
* **新增**（自 n8n 1.40.0 起）：**SSL Certificates**。节点版本 3 至 4.5。
* **新增**（自 n8n 1.15.1 起）：**Pagination**。节点版本 3 至 4.5。
