---
title: 对话
description: 部署 LiteLLM 仪表板的对话功能：网关会话持久化、支持切换模型，并支持已注册的 A2A 智能体。
---

# 对话

<SinceVersion v="1.114.0" />

当你希望与网关模型或已注册的 A2A（Agent-to-Agent）智能体的会话在浏览器刷新或网关重启后仍然保留时，使用对话（Chat）。

该功能随 LiteLLM 仪表板一起提供。旧版聊天仍可通过 `/ui/chat` 使用，并继续把历史保存在浏览器本地。

## 部署并使用对话

运行 [LiteLLM 网关](./cloud/overview.md)，使用 PostgreSQL 并应用网关数据库迁移。配置一个用户可访问的模型，或[注册一个 A2A 智能体](../../a2a.md)。使用 A2A 时，要给非管理员用户授予该智能体的访问权限。如果密钥被限制到特定路由，要同时放行对话所需的路由和该智能体的 `/a2a/{agent_id}/message/stream` 路由。

`enable_chat_ui` 开启（默认值）时，在 `/ui` 登录，并在工作区选择器中选择 **Chat** 即可打开 `/ui/conversations`。

在发送第一条消息之前先选择模型或智能体。模型对话中可以在各轮之间切换模型。A2A 会话始终绑定最初的智能体，由它提供自己的工具和工具认证。如果智能体不可用或你的访问被撤销，你仍可以查看已有的对话记录，但不能继续发送消息。

## 工作原理

网关从配置的模型或 A2A 智能体流式获取回复并存入 PostgreSQL。`LiteLLM_ChatUIConversation` 存储归属、标题、后端绑定和轮次状态。`LiteLLM_ChatUIMessage` 按顺序存储消息，因此新一轮会追加行，而不是重写对话记录。列表页只读取会话元数据。浏览器刷新或网关重启都不会丢失历史。

对话不会从花费日志重建会话。花费日志可能省略或截断内容，会按保留策略过期，也不记录聊天标题或 A2A 上下文。模型轮次仍走网关的推理管线做授权、防护栏（guardrails）和花费追踪。会话 ID 通过 `session_id` 关联模型花费记录。

## 从你自己的客户端发送一轮对话

使用网关的 `/v1/litellm-chat/conversations` 端点管理会话并加载历史。要发送一轮对话，把会话 `id` 传给 `POST /v1/litellm-chat/vercel-ai/chat`。回复采用 [Vercel AI SDK UI 消息流](https://ai-sdk.dev/docs/ai-sdk-ui/stream-protocol)。

把 `LITELLM_BASE_URL` 设为不带末尾斜杠的网关 URL，`LITELLM_API_KEY` 设为你的网关密钥，`LITELLM_MODEL` 设为一个你可以调用的已部署模型。下面的示例用 `curl` 和 `jq` 创建一个模型会话并流式获取第一轮回复：

```bash
chat_url="$LITELLM_BASE_URL/v1/litellm-chat"
conversation=$(curl --fail-with-body --silent --show-error "$chat_url/conversations" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H 'Content-Type: application/json' \
  --data "$(jq -n --arg model "$LITELLM_MODEL" '{default_model: $model}')")
conversation_id=$(jq -er '.id' <<< "$conversation")

curl --fail-with-body --no-buffer --silent --show-error "$chat_url/vercel-ai/chat" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H 'Content-Type: application/json' \
  --data "$(jq -n --arg id "$conversation_id" --arg model "$LITELLM_MODEL" \
    '{id: $id, model: $model, message: {id: "turn-1", role: "user", parts: [{type: "text", text: "Hello"}]}}')"
```

成功时，第一个调用返回 HTTP 201 和会话 ID，第二个调用以流式返回 `data:` 事件，最后以 `data: [DONE]` 结束。

每个模型轮次都要带 `model`，即使你用的是会话保存的默认模型；省略时网关返回 HTTP 422。创建 A2A 会话时，发送 `a2a_agent_id` 而不是 `default_model`。轮次中省略 `model` 即使用绑定的智能体。

每轮发送一条新的文本用户消息，并使用唯一的消息 ID。网关使用自己存储的历史，而不是由客户端重放对话记录。重新生成请求会被 HTTP 422 拒绝。
