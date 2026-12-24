---
title: "Webhook"
---


了解如何在 n8n 中使用 Webhook 节点。参考技术文档，把 Webhook 节点集成到你的工作流中。

用 Webhook 节点创建 [webhook](https://en.wikipedia.org/wiki/Webhook)。webhook 可以在事件发生时接收来自应用和服务的数据。它是一种触发器节点，能够启动 n8n 工作流，让各种服务连接到 n8n 并运行工作流。

当你需要接收数据并基于数据运行工作流时，可以用 Webhook 节点作为工作流的触发器。Webhook 节点还支持在工作流结束时返回生成的数据，因此适合构建处理数据并返回结果的工作流，就像一个 API 端点。

webhook 让你能从没有专用应用触发器节点的服务触发工作流。

:::note
**凭据**

身份验证的设置指引参见 [Webhook 凭据](/integrations/builtin/credentials/webhook/)。
:::

## 节点版本

本页介绍**节点版本 2.3**，即新建 **Webhook** 节点的默认版本。

| 节点版本                 | 状态       | 起始版本     | 变更类型                             | 摘要                                                                                             |
| ------------------------ | --------- | -------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------ |
| [2.3](#node-version-2.3) | Default   | n8n 3.5.0      | Output changed                      | 输出中把用于身份验证的 header 显示为 `**hidden**`。                                               |
| [2.2](#node-version-2.2) | Supported | n8n 2.42.0     | Default changed                     | 使用 n8n User Auth (OAuth2) 时，没有令牌的浏览器会跳转到登录页。                                 |
| [2.1](#node-version-2.1) | Supported | n8n 1.102.0    | Added                               | 在 **Respond** 中新增 **Streaming response**。                                                   |
| [2](#node-version-2)     | Supported | n8n 1.36.0     | Breaking, Behavior changed, Renamed | **Response Code** 移入 **Options**。位置不当的 **Respond to Webhook** 节点会导致报错。           |
| [1.1](#node-version-1.1) | Supported | n8n 1.21.0     | Behavior changed, Removed, Renamed  | 无需 **Binary File** 选项即可接收二进制数据。                                                    |
| [1](#node-version-1)     | Supported | n8n 0.2.0      | Initial                             | 首个节点版本。                                                                                   |

各状态的含义以及如何迁移到更新的节点版本，参见 [节点版本](/integrations/builtin/node-versions/)。

### 选择节点版本

* **新建工作流**：使用节点版本 2.3。
* **节点版本 2 到 2.2 的现有工作流**：要使用节点版本 2.3，添加新的 **Webhook** 节点并重新配置。迁移路径上没有 **Security** 或 **Breaking** 条目。如果后续节点会读取用于身份验证的 header，请查看节点版本 2.3 的 **Output changed** 条目。如果你在节点版本 2 或 2.1 中使用 **n8n User Auth (OAuth2)**，请查看节点版本 2.2 的 **Default changed** 条目。
* **节点版本 1 或 1.1 的现有工作流**：节点版本 2 有一项 **Breaking** 变更。添加新的 **Webhook** 节点，在 **Options** 中重新设置 **Response Code**，并检查 **Respond** 是否与工作流中的 **Respond to Webhook** 节点匹配。如果你粘贴节点版本 2 的节点 JSON，n8n 会丢弃旧的 **Response Code** 值，而不是把它移入 **Options**。参见[节点版本 2 中的参数变更](#parameter-changes-in-node-version-2)。

## 工作流开发流程 <a id="workflow-development-process"></a>

n8n 为测试和生产提供不同的 **Webhook URL**。测试 URL 提供 **Listen for test event** 选项。关于构建、测试 Webhook 节点并将其转入生产的更多信息，参见[工作流开发](/integrations/builtin/core-nodes/n8n-nodes-base-webhook/workflow-development/)。

## 节点参数 <a id="node-parameters"></a>

这些参数适用于节点版本 2.3。某个参数或行为如果只在特定节点版本之后才存在，其说明中会注明。

### Webhook URLs <a id="webhook-urls"></a>

Webhook 节点有两个 **Webhook URL**：测试和生产。n8n 会在节点面板顶部显示这些 URL。

选择 **Test URL** 或 **Production URL** 切换 n8n 显示的 URL。

<figure><img src="/img/VybHMucG5n-webhook-urls.png" alt=""><figcaption><p>Webhook 节点 Parameters 标签页中的 webhook URL 示例</p></figcaption></figure>

* **Test**：如果工作流尚未激活，选择 **Listen for Test Event** 或 **Execute workflow** 时，n8n 会注册一个测试 webhook。调用该 webhook URL 时，n8n 会在工作流中显示数据。
* **Production**：发布工作流时，n8n 会注册一个生产 webhook。使用生产 URL 时，n8n 不会在工作流中显示数据。你仍可以查看生产执行的工作流数据：在工作流中选择 **Executions** 标签页，然后选择要查看的工作流执行。

### HTTP Method <a id="http-method"></a>

Webhook 节点支持标准的 [HTTP 请求方法](https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods)：

* DELETE
* GET
* HEAD
* PATCH
* POST
* PUT

:::note
**Webhook 最大负载**

webhook 的最大负载为 16MB。如果你自托管 n8n，可以使用 [endpoint 环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/endpoints/) `N8N_PAYLOAD_SIZE_MAX` 修改此限制。
:::

### Path <a id="path"></a>

默认情况下，此字段包含随机生成的 webhook URL 路径，以避免与其他 webhook 节点冲突。

你可以手动指定 URL 路径，包括添加路由参数。例如，用 n8n 原型化 API 并希望端点 URL 保持一致时，就可能需要这样做。

**Path** 字段支持以下格式：

* `/:variable`
* `/path/:variable`
* `/:variable/path`
* `/:variable1/path/:variable2`
* `/:variable1/:variable2`

### 支持的身份验证方法 <a id="supported-authentication-methods"></a>

你可以要求调用 webhook URL 的服务进行身份验证。可从以下身份验证方法中选择：

* Basic auth
* Header auth
* JWT auth
* **n8n User Auth (OAuth2)**
* None

Basic auth、Header auth 和 JWT auth 凭据类型的设置方法参见 [Webhook 凭据](/integrations/builtin/credentials/webhook/)。

从节点版本 2.3 起，节点输出会把用于身份验证的 header 的值显示为 `**hidden**`。header 名称保留在输出中，其他 header 不变。被隐藏的 header 取决于身份验证方法：

* **Basic Auth**：`authorization`。
* **Header Auth**：凭据中设置的 header 名称，转为小写。例如名为 `X-Api-Key` 的凭据对应 `x-api-key`。
* **JWT Auth**：`authorization`。已验证的 claims 仍在 `jwtPayload` 中。
* **n8n User Auth (OAuth2)**：`authorization`；当 n8n 让浏览器登录时为 `cookie`。

更早的节点版本会输出真实值。如果后续节点需要来自调用方的值，请让对方在单独的 header 中发送。

#### 使用 n8n User Auth (OAuth2)

只有登录到此 n8n 实例的用户才能调用 webhook。调用方必须发送此实例签发的 OAuth2 bearer token。n8n 会把 token 解析为调用用户，并以该用户的身份运行执行。在此模式下，[终端用户凭据](/administer/manage-credentials/end-user-credentials/)会解析为调用用户已连接的账号。

没有携带 bearer token 的请求按以下方式处理：

* 来自浏览器的 GET 请求会被重定向到 n8n 登录页。用户登录并同意授权后，n8n 会把浏览器重定向回 webhook URL 并运行工作流。
* 其他任何请求都会收到 401 响应。只有 GET 请求可以被重定向。

[节点选项](#node-options)中的 **OAuth2 Client** 选项控制此行为。从节点版本 2.2 起，浏览器请求默认会被重定向。更早的节点版本对每个不带 bearer token 的请求都返回 401 响应，除非你设置了 **OAuth2 Client**。

选择 **n8n User Auth (OAuth2)** 后，会出现 **Require Workflow Execute Permission** 开关，默认开启。开启时，调用用户还必须拥有在该工作流所属项目中执行此工作流的权限。已登录但缺少该工作流执行权限的用户无法触发它。这类用户携带 bearer token 的请求会收到 403 响应。

#### 调用使用 n8n User Auth (OAuth2) 的 webhook

n8n 是此 webhook 的 OAuth2 授权服务器。调用方如何获取 bearer token 取决于调用方的类型：

* **浏览器**：打开 webhook URL。n8n 会把你重定向到登录页和授权确认页，然后运行工作流。这只对 GET 请求有效，且仅在 **OAuth2 Client** 为 **Auto-Detect** 或 **Browser (Virtual Client)** 时有效。
* **支持 OAuth 2.1 发现机制的客户端**：把 **OAuth2 Client** 设为 **Bearer Token Only**，或在非浏览器请求下使用 **Auto-Detect**，然后不带 token 发送请求。401 响应会带有包含 `resource_metadata` URL 的 `WWW-Authenticate` header。支持受保护资源元数据、动态客户端注册和 PKCE 的客户端可以用该 URL 完成登录和授权，无需手动配置。
* **自己的脚本或服务**：针对 n8n 实例完成 OAuth2 授权码流程：
  1. 读取 `https://<your-n8n-url>/.well-known/oauth-authorization-server` 的授权服务器元数据，其中列出了注册、授权和 token 端点。
  2. 在注册端点 `https://<your-n8n-url>/mcp-oauth/register` 注册客户端，或复用之前注册的客户端。注册获得的 client secret 30 天后过期，之后需要重新注册客户端。
  3. 带 PKCE（`S256`）把用户引导到授权端点，并将 `resource` 参数设置为 webhook URL 加上 `?method=<HTTP method>`，例如 `https://<your-n8n-url>/webhook/my-path?method=POST`。用户登录并同意授权。
  4. 在 token 端点用授权码换取访问令牌（access token）和刷新令牌（refresh token）。
  5. 用 `Authorization: Bearer <access token>` header 调用 webhook。

token 与签发时针对的 webhook 触发器绑定。为其他触发器或实例的 MCP 服务器签发的 token 会收到 401 响应。

如果工作流使用的[终端用户凭据](/administer/manage-credentials/end-user-credentials/)尚未被调用用户连接，webhook 会返回 428 响应，并附带连接账号的链接。用户完成连接后，再次调用 webhook。

### Respond <a id="respond"></a>

* **Immediately**：Webhook 节点返回响应代码和 **Workflow got started** 消息。
* **When Last Node Finishes**：Webhook 节点返回响应代码，以及工作流中最后执行的节点输出的数据。
* **Using 'Respond to Webhook' Node**：Webhook 节点按 [Respond to Webhook](/integrations/builtin/core-nodes/n8n-nodes-base-respondtowebhook/) 节点中的定义响应。
* **Streaming response**：在工作流处理过程中把数据实时流式传回给用户。要求工作流中包含支持流式传输的节点（例如 [AI agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/) 节点）。自节点版本 2.1 起可用。

从节点版本 2 起，如果 **Respond** 与工作流不匹配，工作流会报错停止：

* **Respond** 为 **Using 'Respond to Webhook' Node**，但 **Webhook** 节点之后的工作流中没有 **Respond to Webhook** 节点：`No Respond to Webhook node found in the workflow`。
* **Webhook** 节点之后有 **Respond to Webhook** 节点，但 **Respond** 是其他值：`Unused Respond to Webhook node found in the workflow`。服务于后续 **Wait** 节点的 **Respond to Webhook** 节点不算在内。

### Response Code <a id="response-code"></a>

从节点版本 2 起，**Response Code** 位于[节点选项](#node-options)中。节点版本 1 和 1.1 将其显示为主参数。

### Response Data <a id="response-data"></a>

选择响应体中包含哪些数据：

* **All Entries**：Webhook 以数组形式返回最后一个节点的全部条目。
* **First Entry JSON**：Webhook 以 JSON 对象形式返回最后一个节点第一条条目的 JSON 数据。
* **First Entry Binary**：Webhook 以二进制文件形式返回最后一个节点第一条条目的二进制数据。
* **No Response Body**：Webhook 返回时不带响应体。

仅适用于 **Respond > When Last Node Finishes**。

## 节点选项 <a id="node-options"></a>

选择 **Add Option** 查看更多配置选项。可用选项取决于你的节点参数。选项的可用性参见下表。

* **Allowed Origins (CORS)**：设置允许的跨域域名。输入允许进行跨域非预检请求的 URL 列表，以逗号分隔。使用 `*`（默认）允许所有来源。
* **Field Name for Binary Data**：节点写入所收到文件的字段名。从节点版本 1.1 起，无需额外设置即可接收图片、音频文件等二进制数据。
* **Ignore Bots**：忽略来自链接预览器、网页爬虫等机器人的请求。
* **IP(s) Allowlist**：开启后可限制谁（或什么）可以调用 Webhook 触发器 URL。输入以逗号分隔的允许 IP 列表。白名单之外的 IP 访问会抛出 403 错误。留空则所有 IP 地址都可以调用该 webhook 触发器 URL。
* **No Response Body**：开启后阻止 n8n 在响应中发送响应体。
* **OAuth2 Client**：当 **Authentication** 为 **n8n User Auth (OAuth2)** 时，n8n 如何处理不带 bearer token 的请求。**Auto-Detect**（默认）把浏览器导航重定向到 n8n 登录页，其余请求一律要求 bearer token。**Bearer Token Only** 始终要求 bearer token，从不重定向。**Browser (Virtual Client)** 始终把不带 bearer token 的 GET 请求重定向到 n8n 登录页。只有 GET 请求可以被重定向。从节点版本 2.2 起，未设置此选项时采用 **Auto-Detect**。更早的节点版本在设置之前表现为 **Bearer Token Only**。
* **Only Run If**：针对传入请求求值的表达式。只有表达式返回 `true` 时工作流才运行。用 `$json` 访问请求，其形式为 `{ body, headers, params, query }`。例如 `{{ $json.body.campaign_id === 'user-research-invite' }}`。不匹配的请求会收到 200 响应，但不会创建执行。如果表达式求值失败，n8n 会记录警告并放行请求，而不是拦截它。此选项在 IP 白名单和身份验证检查之后运行，同时适用于测试和生产 webhook URL。
* **Raw Body**：指定 Webhook 节点以 JSON 或 XML 等原始格式接收数据。
* **Response Code**：自定义 **Webhook** 节点成功执行时返回的 [HTTP 响应代码](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status)。可从常见响应代码中选择，或创建自定义代码。自节点版本 2 起可用。更早的节点版本将 **Response Code** 显示为主参数。
* **Response Content-Type**：选择 webhook 响应体的格式。
* **Response Data**：随响应发送自定义数据。
* **Response Headers**：在 Webhook 响应中发送额外的 header。响应 header 的更多信息参见 [MDN Web Docs | Response header](https://developer.mozilla.org/en-US/docs/Glossary/Response_header)。
* **Property Name**：默认情况下，n8n 返回所有可用数据。你也可以选择返回特定的 JSON 键，让 n8n 只返回该键的值。

| 选项                       | 所需的节点配置                                                                        |
| -------------------------- | ------------------------------------------------------------------------------------- |
| Allowed Origins (CORS)     | Any                                                                                   |
| Field Name for Binary Data | Any                                                                                   |
| Ignore Bots                | Any                                                                                   |
| IP(s) Allowlist            | Any                                                                                   |
| Only Run If                | Any                                                                                   |
| Property Name              | <p>Both:<br>Respond > When Last Node Finishes<br>Response Data > First Entry JSON</p> |
| No Response Body           | Respond > Immediately                                                                 |
| OAuth2 Client              | Authentication > n8n User Auth (OAuth2)                                               |
| Raw Body                   | Any                                                                                   |
| Response Code              | Any except Respond > Using 'Respond to Webhook' Node                                  |
| Response Content-Type      | <p>Both:<br>Respond > When Last Node Finishes<br>Response Data > First Entry JSON</p> |
| Response Data              | Respond > Immediately                                                                 |
| Response Headers           | Any                                                                                   |

## n8n 如何保护 HTML 响应 <a id="how-n8n-secures-html-responses"></a>

:::note
**功能可用性**

n8n 1.103.0 引入了把发往 webhook 的 HTML 响应自动包裹进 `<iframe>` 标签的功能。
:::

从 n8n 1.103.0 起，n8n 会自动把发往 webhook 的 HTML 响应包裹进 `<iframe>` 标签。这是一种保护实例用户的安全机制。

这带来以下影响：

* HTML 在沙箱化的 iframe 中渲染，而不是直接在父文档中渲染。
* 尝试访问顶层窗口或本地存储的 JavaScript 代码会失败。
* 沙箱化 iframe 中无法使用身份验证 header（例如 basic auth）。你需要改用其他方式，例如在 HTML 中嵌入短期访问令牌。
* 相对 URL（例如 `<form action="/">`）无法使用，请改用绝对 URL。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 n8n-nodes-base.webhook 节点的集成模板](https://n8n.io/integrations/webhook)或[搜索全部模板](https://n8n.io/workflows/)。

## FAQ

### 如何从外部事件触发工作流？

把 Webhook 节点添加为触发器。它会创建一个 [webhook URL](#webhook-urls)，在事件发生时接收来自应用和服务的数据，并用这些数据启动你的工作流。对于没有专用应用触发器节点的服务，这非常有用。

### 测试和生产 webhook URL 有什么区别？

节点有两个 [webhook URL](#webhook-urls)。**测试** URL 在选择 **Listen for Test Event** 时生效，并在编辑器中显示传入的数据。**生产** URL 在发布工作流时注册，不会在编辑器中显示数据。生产运行可以在工作流的 **Executions** 标签页中查看。

### 如何保护 webhook 的安全？

在[支持的身份验证方法](#supported-authentication-methods)中要求身份验证。调用该 URL 的任何服务都可以使用 Basic auth、Header auth 或 JWT auth；也可以使用 n8n User Auth (OAuth2) 把调用方限制为此 n8n 实例的已登录用户。还可以用 **IP(s) Allowlist** 节点选项限制调用方。参见 [Webhook 凭据](/integrations/builtin/credentials/webhook/)。

## 常见问题 <a id="common-issues"></a>

常见疑问、问题及建议的解决方法，参见[常见问题](/integrations/builtin/core-nodes/n8n-nodes-base-webhook/common-issues/)。

## 版本历史

按节点版本从新到旧排列。每个条目只列出相对上一个节点版本的变化。每条 **Upgrade from** 说明指出[迁移到更新的节点版本](/integrations/builtin/node-versions/#move-to-a-newer-node-version)时需要在新节点中检查的内容。

### 节点版本 2.3 <a id="node-version-2.3"></a>

从 n8n 3.5.0 起可用。新建节点的默认版本。

* **Output changed**：当 **Authentication** 设为 **Basic Auth**、**Header Auth**、**JWT Auth** 或 **n8n User Auth (OAuth2)** 时，输出会把用于身份验证的 header 的值显示为 `**hidden**`。header 名称保留，其他 header 不变。更早的节点版本输出真实值。参见[支持的身份验证方法](#supported-authentication-methods)。

**从节点版本 2.2 升级**：检查读取用于身份验证的 header 的后续节点，例如 `{{ $json.headers.authorization }}`。它们现在会取到 `**hidden**`。请让调用方把该值放在单独的 header 中发送；如果使用 **JWT Auth**，可以从 `jwtPayload` 读取 claims。

### 节点版本 2.2 <a id="node-version-2.2"></a>

从 n8n 2.42.0 起可用。

* **Default changed**：当 **Authentication** 设为 **n8n User Auth (OAuth2)** 且未设置 **OAuth2 Client** 时，不带 bearer token 的浏览器 GET 请求会先到 n8n 登录页，再回到 webhook。更早的节点版本会返回 401 响应。

**从节点版本 2.1 升级**：如果你使用 **n8n User Auth (OAuth2)** 并希望保留 401 响应，请把 **OAuth2 Client** 设为 **Bearer Token Only**。

### 节点版本 2.1 <a id="node-version-2.1"></a>

从 n8n 1.102.0 起可用。自 n8n 1.105.0 起为新建节点的默认版本。

* **Added**：在 **Respond** 中新增 **Streaming response**，在工作流运行期间把数据流式传回给调用方。

### 节点版本 2 <a id="node-version-2"></a>

从 n8n 1.36.0 起可用。

* **Breaking**：**Response Code** 移入 **Options**，节点版本 1.1 中设置的代码不会沿用。
* **Behavior changed**：如果 **Respond** 与工作流中的 **Respond to Webhook** 节点不匹配，工作流会报错停止。更早的节点版本会忽略这种不匹配。
* **Renamed**：**Response Code** 现在位于 **Options** > **Response Code**，包含常见代码列表和自定义代码。

**从节点版本 1.1 升级**：如果不使用 200，请在 **Options** 中重新设置 **Response Code**。如果 **Webhook** 节点之后有 **Respond to Webhook** 节点，请把 **Respond** 设为 **Using 'Respond to Webhook' Node**，或者删除该节点。

#### 节点版本 2 中的参数变更 <a id="parameter-changes-in-node-version-2"></a>

| 节点版本 1.1      | 节点版本 2 及更高版本            |
| ----------------- | ------------------------------- |
| **Response Code** | **Options** > **Response Code** |

### 节点版本 1.1 <a id="node-version-1.1"></a>

从 n8n 1.21.0 起可用。

* **Behavior changed**：当 n8n 无法解析请求体（例如图片或 PDF）时，节点会把它存为二进制数据。节点版本 1 需要借助 **Binary File** 选项才能做到。
* **Behavior changed**：节点始终把 JSON 和文本请求体读取为数据。开启 **Binary File** 的节点版本 1 会把所有请求体（包括 JSON）都存为二进制数据。
* **Behavior changed**：对于 multipart 表单，节点会用 **Field Name for Binary Data** 加数字为文件命名，例如 `data0`。未开启 **Binary File** 的节点版本 1 使用表单字段名。
* **Removed**：移除了 **Binary File**。
* **Renamed**：**Put Output File in Field** 更名为 **Field Name for Binary Data**，且适用于所有 HTTP 方法。

### 节点版本 1 <a id="node-version-1"></a>

从 n8n 0.2.0 起可用。

* **Initial**：首个节点版本。

### 未发布新节点版本的变更

以下变更适用于所有节点版本：

* **Added**（自 n8n 2.42.0 起）：**OAuth2 Client** 选项。
* **Authentication changed**（自 n8n 2.34.0 起）：**Authentication** 中新增 **n8n User Auth (OAuth2)**。
* **Added**（自 n8n 2.28.0 起）：**Only Run If** 选项。
* **Added**（自 n8n 1.36.0 起）：**IP(s) Allowlist** 选项。
