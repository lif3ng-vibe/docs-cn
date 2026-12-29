# Developer 角色

OpenAI 的 `developer` 角色承载的指令优先级高于用户消息。大多数提供商并没有这样的角色，因此 LiteLLM 会在请求离开网关之前按后端逐一转换它。本页说明当请求带有 `developer` 消息时，各后端实际收到什么——无论是在 `/v1/chat/completions` 还是在 `/v1/responses` 上。

## 各后端收到什么

| 后端 | `developer` 消息的处理方式 |
|---|---|
| OpenAI o 系列模型（o1、o3、o4-mini） | 原样透传 |
| OpenAI 其他所有模型 | 每条都转换为同一位置的 `system` 消息 |
| Azure OpenAI | 每条都转换为同一位置的 `system` 消息 |
| OpenAI 兼容后端 | 每条都转换为同一位置的 `system` 消息，除非模型声明了 `supports_mid_conversation_system: false` |
| 拥有自有消息格式的提供商（Anthropic、Bedrock Converse、Gemini、Vertex AI、Ollama） | 不做处理。它们自身的转换逻辑会处理 `developer` |

OpenAI 兼容后端包括带自定义 `api_base` 的 `openai/`、`custom_openai/`、`hosted_vllm/`、`fireworks_ai/`、`deepseek/`、`together_ai/`、`groq/`、`xai/`、`openrouter/`、`mistral/`、`databricks/`、`azure_ai/`、`litellm_proxy/`，以及其他一切构建在 OpenAI chat 格式之上的提供商。

## 聊天模板要求 system 消息必须置首的模型

许多开源权重聊天模板（Qwen3.5 和 Qwen3.8 都在其中）只接受位于对话最开头的 `system` 消息。Codex CLI 等智能体会在对话后段发送 `developer` 消息，例如权限更新，或上下文压缩之后追加的指令。若按原位置转换，这些消息会以对话中段 `system` 消息的形式到达模型，后端会报 `400 System message must be at the beginning`。

<SinceVersion v="1.109.0" />

在部署的 `model_info` 中声明 `supports_mid_conversation_system: false` 即可标记这类模型：

```yaml
model_list:
  - model_name: qwen3.5
    litellm_params:
      model: custom_openai/Qwen/Qwen3.5-27B
      api_base: http://my-vllm-server:8000/v1
    model_info:
      supports_mid_conversation_system: false
```

此后 LiteLLM 会把第一条对话消息之后的每条 `developer` 消息移到顶部，并与开头已有的 `system` 和 `developer` 消息合并为一条置首的 `system` 消息。下面这个请求

```json
{
  "messages": [
    {"role": "system", "content": "You are a terse assistant."},
    {"role": "user", "content": "Hi there"},
    {"role": "developer", "content": "Answer with exactly one word."},
    {"role": "user", "content": "What is the capital of France?"}
  ]
}
```

到达后端时会变成

```json
{
  "messages": [
    {"role": "system", "content": "You are a terse assistant.\n\nAnswer with exactly one word."},
    {"role": "user", "content": "Hi there"},
    {"role": "user", "content": "What is the capital of France?"}
  ]
}
```

纯字符串内容之间用一个空行拼接。当被合并的消息带有列表型内容时，例如带 `cache_control` 的块或 Anthropic 计费元数据，每个块都会保留为独立的文本块，让每个缓存断点都保持在原位，并且每条后置消息的第一个文本块会以空行开头（Anthropic 计费头除外）。当多条被合并的消息都带 `name` 时，合并后的消息保留最后一条的 `name`。

紧跟在 `assistant` 回合之后、并结束对话的 `developer` 消息会改为以 `user` 消息发送。若把它移到顶部，请求就会以 assistant 回合收尾，而同样的模板在那一位置放 `system` 消息也会失败。

客户端自己写的 `system` 消息永远不会被移动。位于对话中段的 `system` 消息会按原样转发，要求 system 置首的模板后端会像直连调用时一样拒绝它。

模型成本表（cost map）已经为部分托管模型声明了该标志，例如 `fireworks_ai/qwen3p8-max`，这些模型无需配置。部署 `model_info` 中的取值在两个方向上都优先于成本表。未声明的模型保持原位置转换，因此提供商缓存的提示词前缀（prompt prefix）对它们不会发生变化。

## 原生 Responses API 路由

部分后端自己实现了 Responses API，直接接收客户端的 `input` 条目。Fireworks（`fireworks_ai/`）会把请求的 `instructions`、置首的 `system` 和 `developer` 条目以及后续所有文本型 `developer` 条目折叠进顶层的 `instructions` 字段，除非部署自身的 `model_info` 声明了 `supports_mid_conversation_system: true`——此时每条 `developer` 条目都会按原位置作为 `system` 条目发送。同一模型的另一处部署上设置的 `true` 不会关闭这个折叠行为。未被折叠的 `developer` 条目，例如紧跟 `assistant` 回合并结束输入的那条，在声明了 `false` 的模型上会作为 `user` 条目发送，否则作为 `system` 条目发送。

原生提供 `/v1/responses` 的 `hosted_vllm/` 部署会按到达顺序转发 `developer` 条目，除非模型声明了 `supports_mid_conversation_system: false`。有该声明时，它们会以与 Fireworks 相同的方式把条目折叠进 `instructions`。

经由 chat completions 桥接（`use_chat_completions_api: true`）的请求遵循上文的 chat 规则。
