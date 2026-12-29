import SinceVersion from '@site/src/components/SinceVersion';

# OpenAI 透传

用于直接访问 OpenAI API 的透传端点

## 概览

| 功能 | 支持情况 | 说明 | 
|-------|-------|-------|
| 成本追踪 | ✅ | 对话补全、嵌入、图像生成、图像编辑以及 Responses API。其他端点（包括 Agents API）会被记录日志但不计成本 |
| 日志 | ✅ | 适用于所有集成 |
| 流式 | ✅ | 完全支持 |

## 可用端点

### `/openai_passthrough` - 推荐
专用的透传端点，保证请求直达 OpenAI，不会产生冲突。

**适用场景：**
- OpenAI Responses API（`/v1/responses`）
- 任何需要确保透传的端点
- 当 `/openai` 路由与 LiteLLM 的原生实现发生冲突时

### `/openai` - 旧版
标准的透传端点，可能与 LiteLLM 的原生实现冲突。

**注意：** 像 `/openai/v1/responses` 这类端点会被路由到 LiteLLM 的原生实现，而不是 OpenAI。

## WebSocket 端点默认关闭

两个前缀都可以把 WebSocket 连接（例如 `/openai_passthrough/v1/realtime` 与 `/openai/v1/responses`）中继到 OpenAI。该中继会原样转发帧而不读取内容，因此它无法检查会话请求的是哪个模型，并且是以代理自己的 OpenAI 凭证来提供服务的。正因如此，除非代理管理员显式开启，否则该功能处于关闭状态：

```yaml
general_settings:
  enable_openai_websocket_passthrough: true
```

关闭时，WebSocket 客户端会收到一个指明该设置名称的 `error` 事件，连接随后以代码 `1008` 关闭。即便开启，只要某项模型限制适用于该请求，它也会以同样方式被拒绝——无论这条限制落在密钥、密钥所属团队、调用方的团队成员身份、内部用户还是项目上。该设置也可以随 `store_model_in_db: true` 存入数据库，通过 `POST /config/field/update` 写入，每个代理实例会在下一次配置重载时读到它；YAML 里设置的值优先于存储的值。如果你只是需要对 `model_list` 中的模型使用 Realtime API，请改用代理自带的 `/v1/realtime` 路由，它无需显式开启，并且会执行密钥的模型访问控制

## 什么时候使用？

- 对 90% 的使用场景来说，你都应该使用 [LiteLLM 原生 OpenAI 集成](https://docs.litellm.ai/docs/providers/openai)（`/chat/completions`、`/embeddings`、`/completions`、`/images`、`/batches` 等）
- 只有当要调用 LiteLLM 尚未完整支持的较冷门或较新的 OpenAI 端点（如 `/vector_stores`、`/responses` 以及 [Agents API](#agents-api)）时，才使用 `/openai_passthrough`
- OpenAI 已于 2026 年 8 月 26 日关闭 Assistants API，LiteLLM 也移除了自己的 `/assistants` 与 `/threads` 路由。本透传仍会转发这些路径，因此当 `OPENAI_API_BASE` 指向一个提供这些路径的 OpenAI 兼容服务器时，它们仍然可用

只需把 `https://api.openai.com` 替换为 `LITELLM_PROXY_BASE_URL/openai_passthrough`

## 用法示例

前置要求：
在你的环境变量中设置 `OPENAI_API_KEY`。

### 嵌入

透传嵌入调用产生的花费会被追踪并归到调用密钥名下，与原生 `/embeddings` 路由一样

```bash
curl http://0.0.0.0:4000/openai_passthrough/v1/embeddings \
  -H "Authorization: Bearer sk-anything" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "text-embedding-3-small",
    "input": "hello world"
  }'
```

### Agents API

[OpenAI Agents API](https://developers.openai.com/api/docs/guides/agents-api/overview) 可以通过 `/openai` 和 `/openai_passthrough` 两个前缀使用。把 OpenAI SDK 的地址指向 `<your-proxy-url>/openai/v1`，然后像对 OpenAI 一样调用 `client.beta.agents`，无需额外请求头。代理会用它自己的 `OPENAI_API_KEY` 调用 OpenAI，因此该密钥需要有 Agents API 的访问权限。<SinceVersion v="1.109.0" />

#### 创建一个会话

```python
import openai

client = openai.OpenAI(
    base_url="http://0.0.0.0:4000/openai/v1",  # <your-proxy-url>/openai/v1
    api_key="sk-anything",  # <your-proxy-api-key>
)

session = client.beta.agents.sessions.create(
    environment={"type": "none"},
    agent={"model": "{{openai_small}}"},
    input="Reply with the word hi",
)
print(session.id, session.status)
```

#### 流式进行后续回合

当前回合结束后，会话就可以接受新的输入。

```python
import time

while client.beta.agents.sessions.retrieve(session.id).status == "in_progress":
    time.sleep(2)

with client.beta.agents.sessions.stream(session.id, input="Now reply with the word bye") as stream:
    for event in stream:
        print(event.type)

items = client.beta.agents.sessions.items.list(session.id)
```

#### 支持的路由

`/v1/agents` 与 `/v1/vaults` 下的所有路径在两个前缀下都可用。这包括已保存的智能体（`/v1/agents`）、会话及其事件、条目、回合、产物（artifact）、子智能体与追踪记录（`/v1/agents/sessions/...`）、环境（`/v1/agents/environments/...`）、自动化任务（`/v1/agents/automations/...`），以及保险库及其凭据（`/v1/vaults/...`）。

#### `OpenAI-Beta` 请求头的处理方式

OpenAI 会拒绝没有携带 `OpenAI-Beta: agents=v1` 的 Agents API 调用。在 `/v1/agents/...` 与 `/v1/vaults/...` 路径上，客户端发来的 `x-pass-openai-beta` 请求头优先，代理会把它的值作为 `OpenAI-Beta` 发给 OpenAI。没有该请求头时，代理会转发客户端自己的 `OpenAI-Beta` 请求头——OpenAI SDK 在每次 Agents API 调用中都会把它设为 `agents=v1`。两者都没有时，代理会发送 `agents=v1`，因此纯 curl 也能工作：

```bash
curl http://0.0.0.0:4000/openai/v1/agents/sessions \
  -H "Authorization: Bearer sk-anything" \
  -H "Content-Type: application/json" \
  -d '{
    "environment": {"type": "none"},
    "agent": {"model": "{{openai_small}}"},
    "input": "Reply with the word hi"
  }'
```

在 `/v1/chatkit/...` 路径上，代理同样会转发客户端的 `OpenAI-Beta` 请求头，因此 `client.beta.chatkit` 调用可以配合 SDK 发送的 `chatkit_beta=v1` 值工作。在其余所有路径上，代理不会转发客户端的 `OpenAI-Beta` 请求头，并在 assistants 与 threads 路径上发送 `assistants=v2`。需要发送其他值时，请使用 `x-pass-openai-beta`。

#### 日志与花费

创建或读取会话、创建已保存的智能体，以及流式进行一个回合，都会以该智能体的模型出现在花费日志中。其余 Agents API 调用（例如发送回合输入、列出条目或保险库）则以模型 `unknown` 记录日志。目前所有 Agents API 调用的花费都是 0 美元，因为代理中转的响应不携带任何 token 用量。
