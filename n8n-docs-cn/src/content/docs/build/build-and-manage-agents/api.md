---
title: "通过 API 渠道将智能体连接到你的应用"
description: "通过 API 渠道把 n8n 智能体连接到你自己的应用或后端。涵盖渠道的工作方式、请求和响应格式、会话、审批以及限制。"
---


通过 API 渠道把 n8n 智能体连接到你自己的应用或后端。涵盖渠道的工作方式、请求和响应格式、会话、审批以及限制。

API 渠道让你自己的应用或后端通过 HTTP 向 n8n 智能体发送一条消息，并在同一个响应中得到智能体的回复。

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

连接 API 渠道只需选择一种认证方式并复制智能体的端点 URL。具体步骤参见[设置 API 渠道](/build/build-and-manage-agents/api/set-up-the-api-channel/)。

## API 渠道如何工作

API 渠道使用 [OpenAI Responses API 格式](https://platform.openai.com/docs/api-reference/responses)的一个子集。你的应用发送一条带文本消息的 `POST` 请求，n8n 在智能体完成后作出应答。

当你的应用发送一条消息时：

1. n8n 根据渠道的认证设置校验请求。
2. n8n 运行智能体的已发布版本。
3. 智能体走完它的推理循环：它可以调用工具、搜索知识库，或交接给子智能体。
4. n8n 在 HTTP 响应中返回智能体的最终答案和一个会话 ID。

由于该格式遵循 Responses API，你可以通过 OpenAI SDK 调用该渠道。把不带 `/responses` 的端点 URL 用作 SDK 的 base URL。参见[用 OpenAI SDK 调用智能体](#用-openai-sdk-调用智能体)。

:::note
**先发布智能体**

API 渠道运行的是智能体的已发布版本。在发布智能体之前，请求会得到 `404` 错误，错误码为 `agent_not_found`。
:::

## 谁可以调用智能体

渠道的**认证**（Authentication）设置决定谁可以发送消息：

| 认证方式  | 凭据  | 每个请求需要什么                                                                                     |
| --------------- | ----------- | ----------------------------------------------------------------------------------------------------------- |
| **无**（None）        | 无        | 什么都不需要。任何拿到端点 URL 的人都可以给智能体发消息。                                                |
| **Header Auth** | Header Auth | 一个请求头，其名称和取值来自凭据。                                                       |
| **JWT Auth**    | JWT Auth    | 一个 `Authorization: Bearer <token>` 请求头，携带用凭据的密钥（secret）或公钥签发的 JSON Web Token。 |

使用**无**时，任何拿到端点 URL 的人都可以给智能体发消息并使用它的工具。**无**只应用于测试，或用于工具对任何人都安全的智能体。

对于 **JWT Auth**，n8n 会用凭据的算法校验令牌签名。对于 **PEM Key** 凭据，n8n 只使用公钥。如果令牌带有过期时间（`exp`）或生效时间（`nbf`）声明，n8n 也会检查它们。

## 端点 URL

每个智能体有一个端点 URL：

```
https://<your-n8n-domain>/agent-webhook/<agent-id>/responses
```

请从渠道设置中复制确切的 URL。在自托管 n8n 上，域名和 `agent-webhook` 路径可能不同。参见[自托管配置](/build/build-and-manage-agents/api/manage-the-api-channel/#自托管配置)。

## 发送消息

发送一个 JSON body，消息放在 `input` 中：

**请求体**（Request body）


```json
{
	"input": "What's the status of order 1042?"
}
```


| 字段          | 类型                        | 必填 | 说明                                                                                                                                    |
| -------------- | --------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `input`        | String                      | 是      | 发给智能体的消息。不能为空。                                                                                                   |
| `conversation` | String，或带 `id` 的对象 | 否       | 已有会话的 ID，可以是 `"<conversation-id>"` 或 `{ "id": "<conversation-id>" }`。省略它即可开启新会话。 |
| `stream`       | Boolean                     | 否       | 必须为 `false` 或省略。不支持流式。                                                                                        |

n8n 会忽略其他字段，例如 `model` 或 `instructions`。智能体始终使用自己的模型和指令。

例如，使用 `curl` 和 Header Auth：

```bash
curl -X POST "https://<your-n8n-domain>/agent-webhook/<agent-id>/responses" \
	-H "Content-Type: application/json" \
	-H "<header-name>: <header-value>" \
	-d '{ "input": "What'\''s the status of order 1042?" }'
```

## 响应

成功的响应状态码为 `200`，结构如下：

**响应体**（Response body）


```json
{
	"id": "resp_2b7e1c94-5f0a-4d3e-9a61-8c2f4b7d1e03",
	"object": "response",
	"created_at": 1765720800,
	"status": "completed",
	"model": "n8n-agent",
	"conversation": {
		"id": "6f9c2d1a-3b4e-4f5a-8c7d-0e1f2a3b4c5d"
	},
	"output": [
		{
			"type": "message",
			"id": "msg_a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
			"status": "completed",
			"role": "assistant",
			"content": [
				{
					"type": "output_text",
					"text": "Order 1042 shipped yesterday and arrives on Thursday.",
					"annotations": []
				}
			]
		}
	]
}
```


* `output[0].content[0].text` 保存智能体的答案：它在最后一次工具调用之后写下的文本。智能体在调用工具之前写的文本不包含在内。
* `conversation.id` 标识这个会话。把它随下一条消息一起发送即可继续对话。
* `model` 恒为 `n8n-agent`。响应不会透露智能体实际使用的模型。
* 如果某个操作需要审批，`output` 还会为每个操作包含一个 `approval_request` 条目。参见[审批](#审批)。

## 会话（Conversations）

每个不带 `conversation` 的请求都会开启一个新会话。n8n 会创建会话 ID 并在 `conversation.id` 中返回它。要继续对话，请把该 ID 随下一条消息一起发送：

```json
{
	"input": "And when does order 1043 arrive?",
	"conversation": "6f9c2d1a-3b4e-4f5a-8c7d-0e1f2a3b4c5d"
}
```

智能体记得会话中更早的消息。你不能自选会话 ID：不是由 n8n 创建的 ID 会得到 `404` 错误，错误码为 `conversation_not_found`。

一个会话一次只处理一条消息。如果你在智能体还在同一会话中作答时又发了一条消息，你会得到 `409` 错误，错误码为 `conversation_busy`。不同会话可以并行运行。

API 会话会出现在智能体的**会话**（Sessions）标签页中，来源标记为 **API**。

## 审批

如果智能体调用了一个需要审批的工具，运行会暂停，响应会要求你的应用作出决定。要设置哪些工具需要审批，参见[批准工具调用](/build/build-and-manage-agents/#批准工具调用)。API 渠道自身没有审批设置。

### 响应中的审批请求

响应中包含一个 message 条目，然后是每个等待中操作对应的 `approval_request` 条目。message 文本可能为空，因为智能体一调用工具就会暂停：

**响应体（仅 output 部分）**


```json
{
	"output": [
		{
			"type": "message",
			"role": "assistant",
			"content": [
				{
					"type": "output_text",
					"text": "",
					"annotations": []
				}
			]
		},
		{
			"type": "approval_request",
			"id": "call_8f3a2b1c",
			"name": "send_email",
			"display_name": "Send email",
			"arguments": "{\"to\":\"ana@example.com\",\"subject\":\"Your order shipped\"}",
			"supports_session_approval": true,
			"url": "https://<your-n8n-domain>/agent-webhook/<agent-id>/approvals/<conversation-id>/<run-id>/<tool-call-id>"
		}
	]
}
```


| 字段                       | 说明                                                         |
| --------------------------- | ------------------------------------------------------------------- |
| `id`                        | 这次工具调用的 ID。                                            |
| `name`                      | 工具的名称。                                                    |
| `display_name`              | 工具的显示名称，如果没有则用其名称。                |
| `arguments`                 | 智能体想要使用的参数，以 JSON 字符串表示。             |
| `supports_session_approval` | 是否可以为本次对话的剩余部分批准这个工具。 |
| `url`                       | 发送你的决定的目标 URL。                                   |

### 发送决定

向审批请求的 `url` 发送一条 `POST` 请求，使用与消息相同的认证方式：

**批准一次**（Approve once）


```json
{
	"approved": true
}
```


| 字段      | 类型    | 必填 | 说明                                                                                                                                                                               |
| ---------- | ------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `approved` | Boolean | 是      | `true` 表示运行该操作，`false` 表示拒绝。                                                                                                                                             |
| `scope`    | String  | 否       | `once`（默认）或 `session`。设为 `session` 时，智能体可以在本次对话的剩余时间内使用该工具而不再询问。仅当 `supports_session_approval` 为 `true` 时允许。 |
| `reason`   | String  | 否       | 你拒绝该操作的原因。智能体会读取它，并可以在回复中解释这次拒绝。                                                                                                    |

**在本次对话剩余时间内批准该工具**


```json
{
	"approved": true,
	"scope": "session"
}
```


**拒绝该操作并告诉智能体原因**


```json
{
	"approved": false,
	"reason": "Don't email customers outside business hours."
}
```


对决定的响应与消息响应结构相同。它包含智能体的下一条回复，或下一个审批请求。如果第一个响应包含多个审批请求，请为每一个发送决定，直到 `output` 中不再有 `approval_request` 条目。

### 发送新消息代替决定

如果你向会话发送一条新消息而不是决定，等待中的操作不会运行。智能体会回答新消息。之后旧的审批 URL 会返回 `404` 错误，错误码为 `approval_not_found`。

## 用 OpenAI SDK 调用智能体

OpenAI SDK 可以调用 API 渠道。把 base URL 设为不带 `/responses` 的端点 URL。n8n 会忽略 `model` 取值，但某些 SDK 要求必须提供。

**Python**


```python
from openai import OpenAI

client = OpenAI(
	base_url="https://<your-n8n-domain>/agent-webhook/<agent-id>",
	# JWT Auth: the SDK sends the API key as a Bearer token, so pass the signed JWT here.
	# Header Auth: pass any value here and add the header with default_headers.
	api_key="<signed-jwt>",
)

first = client.responses.create(model="n8n-agent", input="What's the status of order 1042?")
print(first.output_text)

# Continue the same conversation
follow_up = client.responses.create(
	model="n8n-agent",
	input="And order 1043?",
	conversation=first.conversation.id,
)
print(follow_up.output_text)
```


**Node.js**


```javascript
import OpenAI from 'openai';

const client = new OpenAI({
	baseURL: 'https://<your-n8n-domain>/agent-webhook/<agent-id>',
	// Header Auth: send the credential's header with every request.
	apiKey: 'unused',
	defaultHeaders: { '<header-name>': '<header-value>' },
});

const first = await client.responses.create({ model: 'n8n-agent', input: "What's the status of order 1042?" });
console.log(first.output_text);

// Continue the same conversation
const followUp = await client.responses.create({
	model: 'n8n-agent',
	input: 'And order 1043?',
	conversation: first.conversation.id,
});
console.log(followUp.output_text);
```


审批请求不属于 OpenAI 的格式，OpenAI SDK 也没有针对审批 URL 的方法。要处理审批，请从 `output` 中读取 `approval_request` 条目，并用普通 HTTP 请求逐个发送决定。

## 错误

错误使用 OpenAI 的错误格式：

```json
{
	"error": {
		"message": "Unknown conversation",
		"type": "not_found_error",
		"code": "conversation_not_found",
		"param": "conversation"
	}
}
```

完整的错误码列表和修复方法请参见[错误码](/build/build-and-manage-agents/api/manage-the-api-channel/#错误码)。

## 限制

* 不支持流式。n8n 会在智能体完成后返回回复。
* 请求的 `input` 只接受文本。你不能发送文件或图片。
* 浏览器应用目前还不能调用该端点。请从后端或服务器端应用调用。
* 如果你的应用在智能体完成之前关闭了连接，n8n 会停止这次运行。
* 每个智能体只有一个 API 连接和一个端点 URL。
* 情景记忆不适用于 API 会话。智能体记得同一会话中更早的消息，但不记得来自其他会话的上下文。
* 智能体无法启动稍后汇报结果的后台任务，因为响应之后 n8n 没有办法再联系你的应用。
* 审批只支持批准或拒绝。要求其他输入的工具会以 `500` 错误终止运行，错误码为 `input_not_supported`。

## 本节内容

* [设置 API 渠道](/build/build-and-manage-agents/api/set-up-the-api-channel/)：选择认证方式、创建凭据，并发送第一个请求。
* [管理 API 渠道](/build/build-and-manage-agents/api/manage-the-api-channel/)：更改认证方式、移除渠道、配置自托管实例，以及修复错误。

## 相关资源

* [构建并管理智能体](/build/build-and-manage-agents/)
* [护栏与审批](/build/build-and-manage-agents/guardrails-and-approvals/)
* [将智能体连接到 Microsoft Teams](/build/build-and-manage-agents/microsoft-teams/)
* [将智能体连接到 WhatsApp](/build/build-and-manage-agents/whatsapp/)

