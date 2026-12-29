---
title: "管理 API 渠道"
description: "管理 n8n 智能体的 API 渠道：更改认证方式或凭据、移除渠道、配置自托管实例，以及修复错误。"
---


管理 n8n 智能体的 API 渠道：更改认证方式或凭据、移除渠道、配置自托管实例，以及修复错误。

连接 API 渠道之后，你在渠道设置中修改它。打开该智能体，进入**渠道**（Channels），选择 **API**。

:::note
**功能可用性**

API 渠道在以下版本可用：

* **n8n Cloud**：自 n8n 2.49.0 起的所有套餐
* **自托管**：自 n8n 2.49.0 起的所有套餐
  :::

:::note
**预览状态**

智能体的 API 渠道目前处于预览（Preview）阶段，未来版本可能发生变化。请避免在生产环境中依赖它。
:::

渠道设置会显示：

* **认证**（Authentication）：谁可以向智能体发送消息，以及校验这些消息的凭据。
* **端点 URL**（Endpoint URL）：你的应用发送请求的 URL。
* **API 快速开始**（API quick start）：消息、会话和审批的示例请求体。

## 更改认证方式或凭据

1. 在**认证**中选择 **None**（无）、**Header Auth** 或 **JWT Auth**。
2. 对于 **Header Auth** 或 **JWT Auth**，请挑选一个凭据或选择**新建凭据**（New credential）。如果你更换认证方式，n8n 会清空另一种类型的凭据。
3. 选择**保存**（Save）。

更改会作用于下一个请求。如果你开启了认证或更换了凭据，请同时更新你的应用，否则请求会以 `401` 或 `403` 错误失败。

要轮换密钥（secret），请直接编辑凭据本身：修改请求头的**值**（Value），或 JWT 的 **Secret** 或 **Public Key**。使用该凭据的每个智能体都会应用这一变更。你可以把同一个凭据用于多个智能体的 API 渠道。

## 复制或导入带 API 渠道的智能体

当你复制一个智能体或从 JSON 导入它时，副本中的 API 渠道需要先完成设置才能工作。打开副本的渠道，完成 [API 渠道设置](/build/build-and-manage-agents/api/set-up-the-api-channel/#连接-api-渠道的步骤)，并更新你的应用以使用副本的端点 URL。每个智能体都有自己的端点 URL。

如果你把 JSON 导入一个已经连接了 API 渠道的智能体，n8n 会保留那个连接。

## 移除 API 渠道

要断开 API 渠道，请选择**断开连接**（Disconnect）。n8n 会询问 **Remove API?**（移除 API？）。用**是，移除**（Yes, remove）确认。

移除渠道后，向端点 URL 发送的请求会得到 `404` 错误，错误码为 `agent_not_found`。以后想重新连接，请重新设置渠道。端点 URL 保持不变，因为它取决于智能体本身。

## 自托管配置

API 渠道要求你的 n8n 实例能被你的应用访问到。在自托管 n8n 上，这些环境变量会改变渠道的行为：

| 变量                                | 默认值         | 说明                                                                                                                                                                                                              |
| --------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `N8N_AGENT_WEBHOOK_URL`                 | -               | 端点 URL 的 base URL。未设置时，n8n 先用编辑器 base URL，再用 webhook URL。只有 main 实例会提供该端点，因此当你的 webhook URL 指向 webhook 进程时请设置它。                |
| `N8N_ENDPOINT_AGENT_WEBHOOK`            | `agent-webhook` | 端点 URL 的路径段。                                                                                                                                                                                    |
| `N8N_AGENTS_WEBHOOK_CHANNEL_RATE_LIMIT` | `300`           | 一个 IP 地址在五分钟内向 API 渠道发送的请求数上限。每个 main 实例单独计算。设为 `0` 可关闭限制，例如当所有用户的请求都由同一个后端发出时。 |

其他智能体设置请参见[启用智能体](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/#启用智能体)。

## 错误码

错误使用 OpenAI 的错误格式，错误码位于 `error.code`：

```json
{
	"error": {
		"message": "This approval is no longer pending. It may have expired or already been decided.",
		"type": "not_found_error",
		"code": "approval_not_found",
		"param": null
	}
}
```

| 状态码 | 错误码                     | 原因                                                                                                                                                                             | 修复方法                                                                                                                                                                                                                                             |
| ------ | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `400`  | `invalid_request`        | `input` 缺失或为空、`conversation` 类型错误，或决定缺少 `approved`。对不支持会话级批准的操作发送 `"scope": "session"` 时也会返回此错误。 | 请对照[发送消息](/build/build-and-manage-agents/api/#发送消息)或[发送决定](/build/build-and-manage-agents/api/#发送决定)检查请求体。`error.param` 会指出有问题的字段。 |
| `400`  | `unsupported_parameter`  | 请求设置了 `"stream": true`。                                                                                                                                                | 移除 `stream`，或把它设为 `false`。                                                                                                                                                                                                          |
| `400`  | `invalid_json`           | 请求体不是有效的 JSON。                                                                                                                                                        | 发送有效 JSON，并带上 `Content-Type: application/json`。                                                                                                                                                                                          |
| `401`  | `missing_credentials`    | 请求缺少 Header Auth 凭据所要求的请求头。                                                                                                              | 添加该请求头。检查请求头名称与凭据的**名称**（Name）一致。                                                                                                                                                                        |
| `401`  | `missing_token`          | 请求缺少 `Authorization: Bearer <token>` 请求头。                                                                                                               | 添加该请求头，并携带已签名的 JWT。                                                                                                                                                                                                               |
| `403`  | `invalid_credentials`    | 请求头的值与凭据的**值**（Value）不匹配。                                                                                                                        | 发送与凭据中完全一致的值。                                                                                                                                                                                                       |
| `403`  | `invalid_token`          | JWT 校验失败：密钥或公钥错误、算法错误，或令牌已过期。                                                                                               | 用凭据的密钥或私钥以及**算法**（Algorithm）为令牌签名。检查 `exp` 和 `nbf` 声明。                                                                                                                                 |
| `404`  | `agent_not_found`        | 该 URL 上没有带 API 渠道的已发布智能体。                                                                                                                                | 发布该智能体，检查 API 渠道已连接，并检查**实例设置 > 智能体**中智能体功能已开启。                                                                                                                               |
| `404`  | `conversation_not_found` | n8n 不认识这个会话 ID。                                                                                                                                             | 发送早先响应中的 `conversation.id`，或省略 `conversation` 以开启新会话。                                                                                                                                     |
| `404`  | `approval_not_found`     | 该审批已不再等待。可能已有人作出决定、已过期，或被一条新消息取消。                                                                         | 发送下一条消息，或使用最近一次响应中的审批 URL。                                                                                                                                                                        |
| `404`  | `unknown_route`          | URL 或 HTTP 方法错误。                                                                                                                                                       | 向以 `/responses` 结尾的端点 URL 发送 `POST` 请求。                                                                                                                                                                          |
| `409`  | `conversation_busy`      | 智能体还在回答同一会话中更早的一条消息。                                                                                                         | 等待早先的响应，然后再发送下一条消息。                                                                                                                                                                                      |
| `409`  | `approval_pending`       | 会话中有一个操作仍在等待决定。                                                                                                                    | 先向审批 URL 发送一个决定。                                                                                                                                                                                                      |
| `429`  | -                        | 该 IP 地址发送了过多请求。响应体为 `{ "message": "Too many requests" }`，不是 OpenAI 错误格式。                                                             | 稍等后重试。在自托管 n8n 上，可用 `N8N_AGENTS_WEBHOOK_CHANNEL_RATE_LIMIT` 提高或关闭该限制。                                                                                                                               |
| `500`  | `credential_unavailable` | 渠道的凭据已被删除或信息不完整，或 JWT Auth 凭据使用了 `none` 算法。                                                                          | 在渠道设置中选择一个可用的凭据。对于 JWT Auth，请选择一个签名算法，不要用 `none`。                                                                                                                                        |
| `500`  | `agent_error`            | 智能体在回答过程中失败，例如模型提供商返回了错误。                                                                                       | 在智能体的**会话**（Sessions）标签页和 n8n 日志中检查该会话。                                                                                                                                                                             |
| `500`  | `input_not_supported`    | 某个工具要求批准或拒绝之外的输入，而 API 渠道无法提供。n8n 会取消该操作。                                                                      | 改用只需要批准的工具，或通过其他渠道访问智能体。                                                                                                                                                                |

## 故障排查

### 智能体不回答

检查以下各项：

* 你已发布该智能体。向未发布的智能体发送请求会得到 `404`，错误码为 `agent_not_found`。
* 请求发往完整的端点 URL，以 `/responses` 结尾。
* 你的 HTTP 客户端的超时时间足够智能体完成回答。如果客户端关闭了连接，n8n 会停止这次运行。

### 来自浏览器的请求失败

浏览器应用目前还不能调用该端点。请改为从你的后端发送请求。这也能把凭据挡在浏览器之外。

### OpenAI SDK 返回 404

把 SDK 的 base URL 设为不带 `/responses` 的端点 URL。SDK 会自己追加 `/responses`。

### 智能体忘记更早的消息

每条新消息都带上前一次响应中的 `conversation.id`。不带它时，每条消息都会开启一个新会话。

## 相关资源

* [通过 API 渠道将智能体连接到你的应用](/build/build-and-manage-agents/api/)
* [设置 API 渠道](/build/build-and-manage-agents/api/set-up-the-api-channel/)

