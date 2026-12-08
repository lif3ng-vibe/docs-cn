# 模型与凭据

提供商注册为一个连接及其 API 格式指定名称。智能体会选择一个提供商加模型 ID 作为默认值；创建会话时可以覆盖该选择。会话会保存它解析出的模型。不可用的模型会显式报错失败。

| 服务 | API | 典型配置 |
|---|---|---|
| OpenAI | Responses | `name: "OpenAI", api: "responses"` |
| Anthropic | Native Messages | `name: "Anthropic", api: "anthropic"` |
| Google Gemini | Google OpenAI-compatible Chat Completions | Google 的 `/v1beta/openai` base URL 和一个 Gemini API 密钥 |
| Sarvam AI | Chat Completions | `https://api.sarvam.ai/v2` base URL 和一个 Sarvam API 密钥 |
| OpenRouter 或兼容代理 | Chat Completions | 自定义 `baseUrl` 和凭据 |
| Ollama / vLLM | Chat Completions | 本地 base URL 和一个已安装的模型 ID |

不要让凭据出现在智能体指令、工具参数或协作者（coworker）打包内容中。在启动时注册提供商，或在你的设置 UI 拿到密钥之后再注册。服务器部署请使用环境变量引用；桌面端 UI 输入则传入 `credentials: { apiKey, storage: "memory" }`，并用你应用自己的密钥存储做持久化。只有在受支持的平台上才选择 SDK 安全持久化。

## 凭据从哪里读取

| 接口 | 由谁解析环境变量密钥引用？ |
| --- | --- |
| TypeScript `setModelProvider` / `modelProviders` | Node 进程读取 `apiKeyEnv`，并通过私有 stdio 把值传给 Rust 子进程。 |
| Embedded Rust `Credentials::from_env` | Rust 应用进程读取自身环境。 |

对 TypeScript 提供商便捷 API 而言，`inheritEnv` 并非必需。只把它用于必须由 Rust 或其他子进程自行解析的变量；不要传入整个环境。两个 SDK 都不会自动加载 env 文件。仅内存（memory-only）凭据必须在应用启动时提供。提供商安全存储使用 macOS Keychain 或 Windows DPAPI；在 Linux 上请选择仅内存凭据或服务器端供给。回调函数同样需要在应用启动时注册。

自定义代理可以通过提供商认证回调接口提供短效 bearer token 并主动轮换。认证刷新不会创建另一个会话，也不会静默更改所选模型。

参见 [Desktop 示例](desktop.md)、[TypeScript SDK](../../../harness/typescript-sdk/README.md)和[护栏指南](guardrails.md)。端点兼容并不保证工具或图像行为等价；请对你的应用实际使用的具体模型/配置加以验证。

提供商推理展示、显式 Anthropic thinking 设置与结构化失败诊断，参见[流式与重试](streaming.md)。

## 注册云端或本地连接

从下面的连接中选一个，然后把它的名称填入智能体的 `defaultModel`。该端点必须已提供此模型 ID。

```typescript
// Anthropic: keep the key in your trusted process environment.
await harness.setModelProvider({
  name: 'Anthropic', api: 'anthropic',
  credentials: { apiKeyEnv: 'ANTHROPIC_API_KEY', storage: 'memory' },
});

// Ollama: choose a model already installed on this machine.
await harness.setModelProvider({
  name: 'Ollama', api: 'chat-completions',
  baseUrl: 'http://127.0.0.1:11434/v1',
});
```

**Sarvam AI**：Sarvam 通过 OpenAI 兼容的 Chat Completions API 提供 `sarvam-105b`。请使用 `/v2` base URL：它接受以 bearer token 形式传入的密钥，并支持流式用量选项。在 [indus.sarvam.ai](https://indus.sarvam.ai/key-management) 创建密钥。

<!-- sdk-tabs -->
### TypeScript

```typescript
await harness.setModelProvider({
  name: 'Sarvam', api: 'chat-completions',
  baseUrl: 'https://api.sarvam.ai/v2',
  credentials: { apiKeyEnv: 'SARVAM_API_KEY', storage: 'memory' },
});
// Then use { provider: 'Sarvam', name: 'sarvam-105b' } as the agent's defaultModel.
```

### Rust

```rust,ignore
harness.set_model_provider(
    ModelProvider::chat_completions("Sarvam")
        .base_url("https://api.sarvam.ai/v2")
        .credentials(Credentials::from_env("SARVAM_API_KEY").memory_only()),
).await?;
// Then use Model::new("Sarvam", "sarvam-105b") as the agent's default model.
```
<!-- /sdk-tabs -->

OpenAI Responses 请使用 [Desktop 示例](desktop.md#连接模型)。对于需要认证的 OpenAI 兼容代理，使用 `api: 'chat-completions'`、其 `baseUrl` 以及由应用持有的凭据。提供商注册不会让纯文本模型理解图像或 PDF；参见[附件](attachments.md)。

## 流式 token 用量

Chat Completions 提供商默认会请求 `stream_options: { include_usage: true }`。当服务器报告用量时，harness 会随 `model_usage` 发出该提供商的 token 计数。部分兼容服务器不支持这一请求选项；请在该提供商上显式禁用：

<!-- sdk-tabs -->
### TypeScript

```typescript
await harness.setModelProvider({
  name: "Local",
  api: "chat-completions",
  baseUrl: "http://127.0.0.1:11434/v1",
  streamUsage: false, // Only if this server rejects stream_options.
});
```

### Rust

```rust,ignore
harness.set_model_provider(
    ModelProvider::chat_completions("Local")
        .base_url("http://127.0.0.1:11434/v1")
        .stream_usage(false),
).await?;
```
<!-- /sdk-tabs -->

该设置在重启与凭据轮换后保持不变。重新注册提供商时若不带此设置，会保留既有选择；把它设为 `true` 即可重新启用用量请求。该选项只对 Chat Completions 有效。harness 绝不会仅为移除这一选项而自动重试请求。

缺失的用量是未知值，而不是零。服务器可能省略它，被中断的流也可能永远送不出最终的统计帧。仅凭 token 计数也无法得出美元成本；请套用所选提供商与模型的定价。[OpenAI 流式契约](https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create)描述了这个可选的最终用量分块。

## Anthropic 提示词缓存

Anthropic Messages 请求默认启用自动提示词缓存，使用 `cache_control: { type: "ephemeral" }`。提供商会随着对话增长移动缓存断点，覆盖可复用的工具定义、系统指令与历史。默认生命周期为五分钟。低于提供商最小可缓存长度的请求仍可能报告零缓存读取。

如果代理拒绝这一字段，或你的应用不想要缓存，请将其禁用：

```typescript
await harness.setModelProvider({
  name: "Anthropic", api: "anthropic",
  credentials: { apiKeyEnv: "ANTHROPIC_API_KEY", storage: "memory" },
  promptCaching: false,
});
```

```rust,ignore
harness.set_model_provider(
    ModelProvider::anthropic("Anthropic")
        .credentials(Credentials::from_env("ANTHROPIC_API_KEY").memory_only())
        .prompt_caching(false),
).await?;
```

该选择在凭据轮换与重启后保持不变。省略该选项会保留既有选择；`true` 会重新启用缓存。该选项只对 Anthropic Messages 有效。不存在静默回退，也没有自动请求重放。`model_usage` 会分别报告缓存读取与写入；总输入 token 两者都计入。实际命中率与成本取决于模型、前缀稳定性、最小提示词长度与提供商定价。参见 [Anthropic 提示词缓存指南](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)。

## Gemini 工具对话

注册 Google 的兼容端点，并选择你的 Google 账号可用的模型。SDK 会管理流式工具调用及其后续请求：

```typescript
await harness.setModelProvider({
  name: "Gemini",
  api: "chat-completions",
  baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
  credentials: { apiKeyEnv: "GEMINI_API_KEY", storage: "memory" },
});
const agent = harness.createAgent({
  name: "assistant",
  instructions: "Use the application's lookup tool to answer the user.",
  tools: ["app.lookup"], // Register this application tool first.
  defaultModel: { provider: "Gemini", name: "gemini-3.8-flash" },
});
```

```rust,ignore
harness.set_model_provider(
    ModelProvider::chat_completions("Gemini")
        .base_url("https://generativelanguage.googleapis.com/v1beta/openai")
        .credentials(Credentials::from_env("GEMINI_API_KEY").memory_only()),
).await?;
```

Google 不透明的 thought signature 会保存在持久的提供商私有历史中，并在对应的工具调用或 assistant 消息上原样重放。它们能在宿主重启与凭据轮换后存续。它们不会出现在应用工具参数、展示历史、推理文本或遥测内容中——即使启用了全量内容遥测也一样。

私有重放状态绑定到连接身份、API、端点与模型。把它发给另一个连接/模型会被拒绝；harness 既不会凭空编造 signature，也不会绕过 Google 的签名校验。更换提供商时请使用全新会话。提供商侧代理必须保留 Google 的 `extra_content.google.thought_signature` 字段，这条流程才能工作。

如果护栏在带签名的工具调用批次中拦截或修改了参数，harness 会在任何工具运行之前丢弃该候选，并让模型给出全新的合规响应。这会沿用既有的 `blockedOutputOptions.maxRetries` 限制；用尽后本轮即停止。它绝不会把修改后的参数与旧 signature 配对，也不会把被拒绝的参数留在对话历史里。

兼容适配器既接受 Google 不带 `index` 的完整工具调用，也接受带索引的参数片段。它绝不猜测如何拼合部分未带索引的调用，而且不完整的流无法授权工具执行。参见 [Google 兼容性指南](https://ai.google.dev/gemini-api/docs/openai)和 [thought signature 要求](https://ai.google.dev/gemini-api/docs/generate-content/thought-signatures)。

## 推理请求选项

提供商注册可以提供非机密的 header、URL 查询参数与额外的 JSON body 字段。TypeScript 中使用 `inferenceOptions`。Rust 接受 `ModelProvider::inference_options(InferenceOptions { .. })`。运行时会把这些设置与提供商一起存储，并应用到该端点的推理请求上。凭据请单独配置。凭据轮换时省略这些选项会保留它们。传入空的选项对象即可清除。

```typescript
await harness.setModelProvider({
  name: "local-router", api: "chat-completions", baseUrl,
  credentials: { apiKeyEnv: "ROUTER_KEY", storage: "memory" },
  inferenceOptions: {
    headers: { "x-routing-group": "desktop" },
    query: { "api-version": "2" },
    body: { sampling_hint: "interactive" },
    timeouts: { requestMs: 300_000, generationMs: 360_000 },
  },
});
```


`requestMs` 限制单个 HTTP 请求，包括其流式响应。`generationMs` 限制一次模型调用的全部尝试，包括重试延迟。默认值为每次请求 180 秒、每次模型调用 240 秒。如果只设置 `requestMs`，总预算至少还会多出一分钟。

这些是 harness 侧的限制；不会被追加到推理 JSON body 里。`requestMs` 接受 1–3,600,000 ms。`generationMs` 必须覆盖一次请求，且不能超过 7,200,000 ms。无效设置会让注册失败。同样的选项也适用于通过 `registerModelProvider` 或 `owcluster model-provider register` 管理的集群侧提供商。提供商定义是固定的：更改其配置时请使用新的提供商名称；轮换凭据则保留原定义。

## 原生提供商集成

编译好的 Rust 集成会在推理准备阶段收到 `Endpoint::agent_context`，在生命周期投递阶段收到 `integrations::Event::agent_context`：

```rust
pub struct AgentContext {
    pub agent_id: String,
    pub parent_agent_id: Option<String>,
    pub root_agent_id: String,
}
```

这些是来自会话与持久化团队名册的稳定实例 ID，不是开发者定义的智能体名称或类型。根没有父级，其根 ID 就是自身 ID。子级的父级是它的直接创建者，并共享根 ID。它们在轮次变更与恢复之后保持不变。其中不包含对话继承标志或子级数量标志。无效的祖先关系会直接失败，而不是变成一个新的根。

运行时会把这一上下文提供给已安装的集成；如何转换为其提供商的请求字段由集成自己负责。普通提供商不会自动收到额外的身份字段。没有会话的探测，以及不带上下文的手动投递事件，其值可以为 `None`；真正的运行时生命周期投递会解析出持久化上下文。身份元数据中不会加入应用提供的名称或系统提示词。
