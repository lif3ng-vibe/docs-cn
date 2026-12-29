---
title: "审批"
---


了解审批人如何通过 Slack 节点的 Send and Wait for Response 操作，直接在 Slack 中批准或拒绝 n8n 工作流操作。

使用 **Message** > **Send and Wait for Response** 操作，审批人可以直接在 Slack 中批准或拒绝。无需打开浏览器页面：只要有人响应，工作流就会继续执行，并且输出会记录响应者是谁。

## 与链接按钮的区别

| 什么                           | 链接按钮（默认）                                                                                                                    | Slack 内审批                                                                                                                                                                    |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 决策在哪里进行                 | 在浏览器中打开 n8n 页面                                                                                                             | 在 Slack 内一键完成                                                                                                                                                             |
| 谁可以响应                     | 任何能点击该链接的人                                                                                                                | 只有你列出的审批人（列表为空时，任何能看到消息的人都可以响应）。其他人会收到一条措辞可自定义的私密提示，工作流继续等待。                                                       |
| 输出                           | `approved` 和 `respondedAt`                                                                                                         | 额外记录响应者（ID、姓名、用户名和邮箱），以及频道和消息                                                                                                                        |
| 决策后的消息                   | 保持不变。按钮仍可点击，但后续点击会显示"无需操作"页面。以第一次决策为准。                                                          | 由你选择：显示结果并移除按钮（默认）、仅移除按钮，或保持消息不变                                                                                                                |
| 安全性                         | 签名链接：没人能篡改 URL 或其动作，但任何拿到链接的人都可以响应，n8n 也无法知道是谁点击的                                            | n8n 验证每个回调确实来自 Slack（使用 Slack 的请求签名），并根据你的审批人列表检查响应者                                                                                         |

## 前置要求

要在 Slack 内审批，你需要：

* 你的 n8n 实例必须能通过公网 HTTPS 被 Slack 访问。有人响应时 Slack 会回调你的实例，因此运行在 localhost 上的实例无法使用。
* 一个 Slack 凭据，使用 API 访问令牌（API access token）或 OAuth2。
* Slack 凭据的 **Signature Secret** 字段必须填入 Slack 应用的签名密钥（signing secret），可在 **Settings** > **Basic Information** 中找到。没有它，按钮能正常显示，但点击不会恢复工作流。
* **Response Type** 设置为 **Approval**。
* `users:read` 和 `users:read.email` 权限范围（scope）。响应者的 ID、姓名和用户名来自 Slack 的交互负载（payload），邮箱来自 Slack API，需要这些权限范围。缺少权限范围只会导致输出中不含邮箱。如果你使用的是此功能出现之前创建的 OAuth2 凭据，请重新连接它，以便获得 `users:read.email` 权限范围。

## 设置审批

### 1. 创建 Slack 应用与凭据

按照 [Using API access token](/integrations/builtin/credentials/slack/#using-api-access-token) 或 [Using OAuth2](/integrations/builtin/credentials/slack/#using-oauth2) 创建 Slack 应用并设置凭据。配置应用权限范围时，添加 `users:read` 和 `users:read.email`，让输出能包含响应者的邮箱。

### 2. 开启 Interactivity

1. 在 Slack 中前往 [Your Apps](https://api.slack.com/apps)，选择你要使用的应用。
2. 前往 **Features** > **Interactivity & Shortcuts**，开启 **Interactivity**。
3. 在 **Request URL** 中填入 `https://<your-n8n-instance>/webhook-waiting-slack`。实例上的所有工作流共用这一个 URL。如果你修改过 `N8N_ENDPOINT_WEBHOOK_WAIT` 环境变量，请相应调整路径。
4. 选择 **Save Changes**。

:::note
Slack 对每个应用只允许一个 **Request URL**，因此一个 Slack 应用对应一个 n8n 实例。
:::

### 3. 把签名密钥添加到凭据

1. 在 Slack 应用中，前往 **Settings** > **Basic Information**，从 **App Credentials** 部分复制 **Signing Secret**。
2. 在 n8n 中，把它粘贴到 Slack 凭据的 **Signature Secret** 字段。

n8n 使用签名密钥验证每个回调确实来自 Slack。验证不通过的回调会被 n8n 拒绝，工作流继续等待。

### 4. 配置节点

在 Slack 节点中，选择 **Message** 资源和 **Send and Wait for Response** 操作，并把 **Response Type** 设置为 **Approval**。以下设置会出现在 **Advanced Interactivity** 部分标题下。

* **Capture Who Responded**：开启后，审批按钮会切换为 Slack 交互按钮，并记录响应者。开启后才会显示其余设置。
* **Restrict Who Can Approve**：选择允许执行操作的用户。也可以用表达式指定用户 ID。不在列表中的人点击后会收到一条私密提示，工作流继续等待。
* **Unauthorized Reply**：向点击了按钮但不在审批人列表中的人显示的私密（ephemeral）消息。默认为 `You are not authorized to respond to this request.`
* **After Decision**：有人批准或拒绝后，原 Slack 消息的处理方式。
  * **Show Outcome and Remove Buttons**（默认）：移除按钮，并添加一行说明决策内容和响应者。
  * **Remove Buttons Only**：仅移除按钮，不添加结果说明。
  * **Keep Message Unchanged**：消息保持发送时的原样，包括按钮。后续点击不会改变已记录的决策——以第一次为准。

如果审批人列表留空，任何能看到消息的人都可以批准或拒绝。在频道中，即所有成员。该列表控制的是谁可以响应，而不是谁能看到请求，因此敏感的审批请发布到私密频道或私信中。

### 5. 测试

执行工作流，在 Slack 中选择 **Approve**，然后检查节点输出。

## 节点输出

当有人在 Slack 中响应时，节点会输出决策和响应者：

```json
{
	"data": {
		"approved": true,
		"respondedAt": "2025-07-13T12:34:56.000Z",
		"channel": "C0123ABC456",
		"messageId": "1752407696.123456",
		"responder": {
			"id": "U0123ABC456",
			"name": "Jo Doe",
			"username": "jo.doe",
			"email": "jo@example.com",
			"source": "slack"
		}
	}
}
```

使用链接按钮时，输出只包含 `approved` 和 `respondedAt`。

## 什么时候会改为返回链接按钮

在以下任一情况下，节点会像以前一样发送打开 n8n 确认页面的按钮：

* **Response Type** 为 **Free Text** 或 **Custom Form**。
* **Capture Who Responded** 处于关闭状态。

已有工作流保持原样，不受影响。

## 故障排查

* **按钮没有任何反应，或 Slack 显示警告**：**Request URL** 不正确、实例无法通过 HTTPS 公网访问，或 **Signature Secret** 缺失或不正确。对于被拒绝的回调和无法访问的 URL，Slack 会显示同样的警告。
* **有人收到"未授权"回复**：该用户不在 **Restrict Who Can Approve** 列表中。回复措辞来自 **Unauthorized Reply**。
* **有人响应了但工作流始终不恢复**：**Signature Secret** 缺失，或与应用的 **Signing Secret** 不匹配。n8n 会拒绝无法验证的回调，工作流继续等待。
