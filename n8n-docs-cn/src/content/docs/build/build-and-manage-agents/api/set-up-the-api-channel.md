---
title: "设置 API 渠道"
description: "为 n8n 智能体设置 API 渠道：选择谁可以调用智能体、创建 Header Auth 或 JWT Auth 凭据、复制端点 URL，并发送第一个请求。"
---


为 n8n 智能体设置 API 渠道：选择谁可以调用智能体、创建 Header Auth 或 JWT Auth 凭据、复制端点 URL，并发送第一个请求。

要通过 API 渠道把 n8n 智能体连接到你的应用，你需要选择调用方的认证方式、复制智能体的端点 URL，并向它发送 `POST` 请求。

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

渠道的工作方式和请求格式请参见[通过 API 渠道将智能体连接到你的应用](/build/build-and-manage-agents/api/)。

## 前提条件

开始之前，请确保你已具备：

* 一个你可以编辑的智能体。发送请求之前先发布它。渠道只运行已发布版本。
* 一个能发送 HTTP 请求的后端或服务器端应用。浏览器应用目前还不能调用该端点。
* 如果使用 **Header Auth** 或 **JWT Auth**：你需要有在该智能体所在项目中创建凭据的权限，或该项目中已有的凭据。对于团队项目中的智能体，n8n 不会提供你个人项目中的凭据。

## 连接 API 渠道的步骤

打开该智能体，进入**渠道**（Channels），选择**添加渠道**（Add channel）。在 **API** 旁选择**连接**（Connect），然后按以下步骤操作：

1. [选择认证方式](#选择认证方式)。
2. [复制端点 URL](#复制端点-url)。
3. [发送测试请求](#发送测试请求)。

### 选择认证方式

在**认证**（Authentication）中，选择谁可以向智能体发送消息：

* **无**（None）：任何拿到端点 URL 的人。n8n 会显示 **Anyone with the URL can send messages to the agent.**（任何拿到 URL 的人都可以向智能体发送消息。）请只用于测试，或用于工具对任何人都安全的智能体。
* **Header Auth**：调用方发送一个带有秘密值的请求头。
* **JWT Auth**：调用方发送一个由你签发的 JSON Web Token。

对于 **Header Auth** 或 **JWT Auth**，请挑选一个已有凭据，或选择**新建凭据**（New credential）来创建：

| 认证方式  | 凭据字段                                                                                                                                                                                                                                                                           |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Header Auth** | **名称**（Name）：请求头名称，例如 `X-API-Key`。**值**（Value）：你的应用在该请求头中发送的秘密值。请使用长且随机的值。                                                                                                                                                          |
| **JWT Auth**    | **密钥类型**（Key Type）：**Passphrase**（口令）或 **PEM Key**。选择 **Passphrase** 时输入 **Secret**。选择 **PEM Key** 时输入**公钥**（Public Key）；n8n 用它来校验令牌，因此私钥由你的应用保管。**算法**（Algorithm）：你的应用为令牌签名所用的算法，例如 `HS256` 或 `RS256`。 |

该凭据只用于校验调用方。n8n 不会用它调用其他服务。关于这些凭据的更多信息，请参见 [HTTP Request 凭据](/integrations/builtin/credentials/httprequest/)和 [JWT 凭据](/integrations/builtin/credentials/jwt/)。

### 复制端点 URL

在**调用 API**（Call the API）步骤中，n8n 会显示智能体的**端点 URL**（Endpoint URL）。选择它旁边的复制按钮。URL 的格式如下：

```
https://<your-n8n-domain>/agent-webhook/<agent-id>/responses
```

展开 **API 快速开始**（API quick start）可以查看发送消息、继续会话和批准操作的示例请求体。

选择**完成**（Done）即可连接该渠道。

### 发送测试请求

对于 JWT Auth，请先签发一个令牌。要为 **Passphrase** 凭据创建一个测试用令牌，你可以使用任何 JWT 库。例如在 Node.js 中使用 `jsonwebtoken` 包：

```javascript
import jwt from 'jsonwebtoken';

// Use the same secret and algorithm as the JWT Auth credential.
// An expiry is optional. If the token has one, n8n checks it.
const token = jwt.sign({ sub: 'my-backend' }, '<passphrase-secret>', {
	algorithm: 'HS256',
	expiresIn: '5m',
});
```

从终端发送一条消息。选择与你的认证方式匹配的示例：

**无**（None）


```bash
curl -X POST "https://<your-n8n-domain>/agent-webhook/<agent-id>/responses" \
	-H "Content-Type: application/json" \
	-d '{ "input": "Hello" }'
```


**Header Auth**


```bash
# Use the Name and Value from your Header Auth credential
curl -X POST "https://<your-n8n-domain>/agent-webhook/<agent-id>/responses" \
	-H "Content-Type: application/json" \
	-H "<header-name>: <header-value>" \
	-d '{ "input": "Hello" }'
```


**JWT Auth**


```bash
# Sign the token with the secret or private key that matches your JWT Auth credential
curl -X POST "https://<your-n8n-domain>/agent-webhook/<agent-id>/responses" \
	-H "Content-Type: application/json" \
	-H "Authorization: Bearer <signed-jwt>" \
	-d '{ "input": "Hello" }'
```


响应在 `output[0].content[0].text` 中包含智能体的回复，在 `conversation.id` 中包含一个会话 ID。如果收到错误，请参见[错误码](/build/build-and-manage-agents/api/manage-the-api-channel/#错误码)。

## 后续步骤

* 把每次响应中的 `conversation.id` 随下一条消息一起发送，以继续会话。参见[会话（Conversations）](/build/build-and-manage-agents/api/#会话conversations)。
* 如果智能体有需要审批的工具，请在你的应用中处理审批请求。参见[审批](/build/build-and-manage-agents/api/#审批)。
* 要更改认证方式或移除渠道，参见[管理 API 渠道](/build/build-and-manage-agents/api/manage-the-api-channel/)。

## 相关资源

* [通过 API 渠道将智能体连接到你的应用](/build/build-and-manage-agents/api/)
* [管理 API 渠道](/build/build-and-manage-agents/api/manage-the-api-channel/)

