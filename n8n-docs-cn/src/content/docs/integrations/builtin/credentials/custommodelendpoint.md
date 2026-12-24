---
title: "Custom Model Endpoint 凭据"
---


Custom Model Endpoint 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成任何 OpenAI 兼容 endpoint 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Custom Model Endpoint](/integrations/builtin/app-nodes/n8n-nodes-langchain-custommodelendpoint/)
* [Custom Endpoint Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatcustomendpoint/)

用这些凭据可以访问任何讲 OpenAI API 的 endpoint，例如 AI 网关、API 管理代理或自托管模型。典型例子包括 LiteLLM、Portkey、Kong AI Gateway、Azure API Management、vLLM 和 NVIDIA NIM。

:::note
**功能可用性**

**Custom Model Endpoint** 凭据从 n8n 2.47.0 和 n8n 3.1.0 起可用。
:::

网关的地址、它的登录方式以及每次调用所需的请求头都保存在凭据上，而不是节点上。当公司更换网关时，你只需编辑一个凭据，而不必改动每个节点。不过工作流本身可能仍需要修改：模型名称因网关而异，节点随每次请求发送的请求头也可能不同。

:::note
**按网关命名你的凭据**

节点显示的是凭据名称，而不是它访问的主机。把凭据命名为 `Portkey production` 或 `LiteLLM staging`，审阅者才能知道提示词发往何处。
:::

## 前置条件

* 一个接受 OpenAI 格式请求的 endpoint。
* 该 endpoint 对你做身份验证所需的任何东西：一个 key、一个用户名和密码，或一个 OAuth2 客户端。

## 支持的身份验证方式

把凭据的 **Authentication** 字段设为以下之一：

* **Bearer Token**
* **API Key in Header**
* **Basic Auth**
* **OAuth2 Client Credentials**
* **None**

## 相关资源

这些 endpoint 遵循的请求和响应格式参见 OpenAI API 参考：默认格式见 [Chat Completions](https://platform.openai.com/docs/api-reference/chat)，把节点的 **API Format** 设为 **Responses** 时见 [Responses](https://platform.openai.com/docs/api-reference/responses)。

## Base URL

每种方式都需要一个 **Base URL**。把它设为网关提供 OpenAI API 的根路径，包括版本段（如果有的话）：

```
https://gateway.example.com/v1
```

节点会在其后追加路由，因此 `/chat/completions`、`/responses` 和 `/models` 都挂在你在这里设置的路径之下。把节点的 **API Format** 设为 **Responses** 时，节点调用的是 `/responses` 而不是 `/chat/completions`。如果你的网关要求带版本段而你没带，请求会以网关返回的 404 失败，而不是 n8n 的报错。

## 使用 bearer token

把 **Authentication** 设为 **Bearer Token**，并把 **API Key** 设为你的 key。n8n 会以如下方式发送：

```
Authorization: Bearer <your-key>
```

当你的网关接受 OpenAI 风格的 key 时，使用这种方式。

## 在请求头中使用 API key

把 **Authentication** 设为 **API Key in Header**。当你的网关从自己的某个请求头读取 key 时使用这种方式，这在 API 管理产品中很常见。Azure API Management 的订阅密钥就是这样工作的，而且不能带 `Bearer` 前缀。

* **Header Name**：你的网关读取的请求头，例如 `Ocp-Apim-Subscription-Key`。
* **Header Value Prefix**：裸 key 请留空。只有当你的网关要求值带前缀时才设置，例如 `Token`。
* **API Key**：key 本身。

使用这种方式时，n8n 不会发送 `Authorization` 请求头。

## 使用 basic auth

把 **Authentication** 设为 **Basic Auth**，然后填写 **User Name** 和 **Password**。n8n 会以标准的 `Authorization: Basic` 请求头发送它们。

## 使用 OAuth2 client credentials

把 **Authentication** 设为 **OAuth2 Client Credentials**。当你的网关不使用静态 key、而是发放短期 token 时，使用这种方式。

:::note
**功能可用性**

OAuth2 client credentials 从 n8n 2.50.0 和 n8n 3.4.0 起可用。
:::

这种登录方式仅适用于 **Custom Model Endpoint** 和 **Custom Endpoint Chat Model** 节点，它们会自己完成 token 交换。其他节点不会替你完成。

* **Token URL**：你的登录服务器的 token endpoint。
* **Client ID** 和 **Client Secret**：你的服务应用的凭据。
* **Scope**：以空格分隔的待申请 scope。留空表示不申请。
* **Send Client Credentials In**：选择 **Authorization Header** 会以 Basic auth 方式发送 client ID 和 secret；选择 **Request Body** 则把它们作为请求体字段发送。登录服务器对两者接受程度不一。

节点运行时 n8n 会获取一个 token，并在该次运行期间保存在内存中。它会在 token 过期前重新获取；如果登录服务器没有说明有效期，则在一小时后重新获取。n8n 不会把 token 写回凭据。

:::note
**如果你限制了凭据的域名，也要放行登录服务器**

凭据默认可以访问任何主机，所以大多数场景无需额外操作。如果你把 **Allowed HTTP Request Domains** 设为 **Specific Domains**，n8n 会自动把你 **Base URL** 的主机加入白名单，但不会加入你登录服务器的主机。请把该主机也加入 **Allowed Domains**，否则 token 请求会以 `Domain not allowed: This credential is restricted from accessing <host>.` 终止。
:::

## 不做身份验证

对于无需登录的 endpoint（例如你自己网络上的自托管模型），把 **Authentication** 设为 **None**。

## 网关请求头

**Gateway Headers** 是随每次发往你网关的请求一起发送的名称和值对，包括模型列表请求。n8n 会把它们与凭据的其余部分一起加密。

它们不会随 OAuth2 token 请求一起发送，因为该请求只携带登录服务器所需的字段。要求自带请求头的登录服务器不受支持。

凡是你的网关在每次调用时都需要的信息，都可以放在这里，例如租户 ID、成本中心或路由提示：

| Name                 | Value       |
| -------------------- | ----------- |
| `x-portkey-provider` | `vertex-ai` |
| `x-cost-center`      | `research`  |

随请求变化的请求头应放在节点上，那里支持表达式。参见 [Custom Model Endpoint 节点](/integrations/builtin/app-nodes/n8n-nodes-langchain-custommodelendpoint/)文档。

## 发送项目名称

n8n 默认随每次请求发送三个上下文请求头，方便你的网关归因使用来源：

* `x-n8n-workflow-id`
* `x-n8n-workflow-name`
* `x-n8n-execution-id`

**其中不包括项目 ID**，因为节点无法读取自己所属的项目。要发送项目名称，需要你自己添加：如果使用该凭据的所有工作流都属于同一个项目，就在这个凭据上作为网关请求头添加；如果项目会变化，就在节点上作为每次请求的请求头添加。

要停止发送它们，请在节点上关闭 **Send n8n Context Headers**。

## 从带自定义 Base URL 的 OpenAI 节点迁移 <a id="moving-from-the-openai-node-with-a-custom-base-url"></a>

如果你目前是用 **OpenAI** 节点加 **Base URL** 覆盖来访问网关的，需要替换的是节点，而不是凭据。这两种节点都接受现有的 OpenAI 凭据，所以你可以先换节点，之后再创建 **Custom Model Endpoint** 凭据。

当 OpenAI 凭据无法表达你的需求时，再创建新凭据：

| 你需要                                                 | OpenAI 凭据为什么做不到                              |
| ---------------------------------------------------------- | --------------------------------------------------------------------- |
| 放在你指定请求头里的 key，且不带 `Authorization` 请求头 | 它总是发送 `Authorization: Bearer`，即使同时使用自定义请求头 |
| OAuth2 client credentials                                  | 它只能保存静态 key                                            |
| 多个网关请求头                               | 它只支持单个自定义请求头                                     |
| Basic auth，或完全不做身份验证                              | 两者都不支持                                                  |

迁移步骤：

1. 创建一个 **Custom Model Endpoint** 凭据。把 **Base URL** 设为与你 OpenAI 凭据上 **Base URL** 相同的 URL。
2. 把 **Authentication** 设为你的网关所期望的方式。它不必是 bearer token。
3. 如果 OpenAI 凭据里有 **Add Custom Header** 的值，把它移到 **Gateway Headers** 中。如果它有 **Organization ID**，把它作为 `OpenAI-Organization` 网关请求头添加。
4. 在你的工作流中，把 OpenAI 节点替换为 **Custom Model Endpoint** 节点，或把 OpenAI Chat Model 子节点替换为 **Custom Endpoint Chat Model**。
5. 选择新凭据并检查模型名称。参见[网关之间的模型名称可能不同](#model-names-differ-between-gateways)。

## 网关之间的模型名称可能不同 <a id="model-names-differ-between-gateways"></a>

由网关决定如何命名其背后的模型。同一个底层模型在一个网关上可能叫 `gpt-4o`，在另一个网关上叫 `openai/gpt-4o`，在第三个网关上则是你自己起的部署名称。

更换网关时这点很重要：凭据的更换只是一次编辑，但每个节点上的模型 ID 可能也需要修改。如果网关提供 `GET /models` 路由，用节点 **Model** 字段的 **From List** 查看它实际提供的模型。并非每个网关都提供该路由，所以手动输入 ID 仍是默认方式。

## 常见问题

以下是 Custom Model Endpoint 凭据的一些常见错误和问题，以及相应的解决或排查步骤。

### `The credential has no usable Base URL`

**Base URL** 为空，或不是绝对的 `http` 或 `https` URL。把它设为网关的根路径，例如 `https://gateway.example.com/v1`。

### `Node does not have any credentials set`

节点没有选择凭据。请选择一个 **Custom Model Endpoint** 凭据，或 OpenAI 凭据。

### 网关返回 404 Not Found

你的 **Base URL** 很可能缺少网关所期望的版本段。节点会追加 `/chat/completions`，所以基址为 `https://gateway.example.com` 时请求会发往 `https://gateway.example.com/chat/completions`，而不是 `https://gateway.example.com/v1/chat/completions`。当 **API Format** 设为 **Responses** 时，节点同样会追加 `/responses`。

如果 **Base URL** 正确、只有 **Responses** 出现 404，说明你的网关可能不提供 `/responses` 路由。把 **API Format** 改为 **Chat Completions**。

### 网关拒绝该 key

检查你选择的 **Authentication** 选项是否正确。从命名请求头读取 key 的网关会拒绝 Bearer token，反之亦然。**API Key in Header** 完全不发送 `Authorization` 请求头，这正是 API 管理产品所期望的。

### `Could not sign in to the gateway`

登录服务器拒绝了 OAuth2 token 请求。报错信息里带有登录服务器自己的原因。检查 **Token URL**、**Client ID**、**Client Secret** 和 **Scope**，然后换另一个 **Send Client Credentials In** 选项试试。登录服务器对 client ID 和 secret 放在请求头还是请求体中的接受程度不一。

### `The login server did not answer with JSON`

**Token URL** 很可能指向了 token endpoint 以外的地方，例如授权 endpoint 或登录页面。

### `Domain not allowed: This credential is restricted from accessing <host>.`

凭据把 **Allowed HTTP Request Domains** 设为 **Specific Domains**，而该主机不在列表中。n8n 会自动添加你的 **Base URL** 主机，所以这通常意味着 OAuth2 登录服务器在另一个主机上。把它加入 **Allowed Domains**。

### `The header "<name>" is not valid`

某个网关请求头的名称或值包含请求头无法携带的字符。检查该请求头的名称和值。

### `This gateway does not publish a model list`

网关不提供兼容的 `GET /models`。并非每个网关都提供，所以这不一定是故障。如果你的网关确实提供模型列表，检查 **Base URL** 是否与 API 路径匹配，包括网关要求时的版本段（例如 `/v1`）。否则，把节点的 **Model** 字段切换为 **By ID**，并输入你的网关所用的模型名称。

### `The gateway could not list its models`

网关对模型列表请求返回了错误。报错信息里带有网关自己的原因。

