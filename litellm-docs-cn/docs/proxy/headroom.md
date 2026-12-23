import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 提示词压缩（Headroom）

Headroom 是面向 LLM 应用的上下文优化层。它在工具输出、数据库结果、文件读取和 RAG 负载到达模型之前对它们进行压缩，使请求只消耗一小部分 Token。它也可能从大型工具输出中略去部分条目，从而可能改变回答。

`/v1/chat/completions` 与 `/v1/messages`（Anthropic 格式）均支持此功能。

## 演示

<iframe width="840" height="500" src="https://www.loom.com/embed/6cb57484c5444c9aa0585db1a1b17bb5" frameBorder="0" allowFullScreen></iframe>

## 架构

Headroom 以 sidecar 服务的形式与 LiteLLM 并肩运行。客户端流量照常打到 LiteLLM 网关；LiteLLM 在 `pre_call` 步骤中进程内调用 Headroom 来改写消息，然后把压缩后的负载转发给上游 LLM。客户端与上游 LLM 提供商都不直接与 Headroom 通信。

![Client to LiteLLM to LLM, with Headroom attached to LiteLLM as a sidecar](/img/headroom_architecture.png)

## 前提条件

<SinceVersion v="1.92.0" />

你需要一个可达的 Headroom 代理。参见下文[部署 Headroom](https://docs.litellm.ai/docs/proxy/headroom#deploy-headroom)，其中提供了一个单文件 Dockerfile。

若想在稳定版发布前进行测试，请使用 [v1.92.0-dev.1](https://github.com/BerriAI/litellm/releases/tag/v1.92.0-dev.1) 开发版。

## 快速上手

### 1. 在配置中定义防护栏

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: {{anthropic}}
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY

guardrails:
  - guardrail_name: headroom-compression
    litellm_params:
      guardrail: headroom
      mode: pre_call
      api_base: https://your-headroom-service
      api_key: os.environ/HEADROOM_API_KEY  # the HEADROOM_PROXY_TOKEN Headroom was started with
      ccr_retrieval: false  # leave on only when LiteLLM reaches Headroom over loopback
#     default_on: true [OPTIONAL]
```

只有 `pre_call` 有意义；该防护栏对响应不做任何事。

如果希望经过代理的每个请求都被压缩，请添加 `default_on: true`。如果希望压缩需要主动启用（向部分用户或负载灰度上线时推荐这样做），则不要设置它。

### 2. 启动 LiteLLM 网关

```shell
litellm --config config.yaml
```

### 3. 发送请求

<Tabs>
<TabItem label="OpenAI 格式" value="openai">

```shell
curl -i http://0.0.0.0:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "{{anthropic}}",
    "messages": [
      {"role": "system", "content": "You are a helpful assistant."},
      {"role": "user", "content": "Summarize the prior conversation..."}
    ],
    "guardrails": ["headroom-compression"]
  }'
```

</TabItem>
<TabItem label="Anthropic 格式" value="anthropic">

```shell
curl -i http://0.0.0.0:4000/v1/messages \
  -H "Content-Type: application/json" \
  -H "anthropic-version: 2023-06-01" \
  -d '{
    "model": "{{anthropic}}",
    "max_tokens": 1024,
    "messages": [
      {"role": "user", "content": "Summarize the prior conversation..."}
    ],
    "litellm_metadata": {"guardrails": ["headroom-compression"]}
  }'
```

</TabItem>
</Tabs>

这些消息会以 JSON 请求体 `{"messages": [...], "model": "<model>"}` 发送到 `{api_base}/v1/compress` 的 headroom 服务。返回的 `messages` 列表会在 LLM 调用前替换请求负载。设置 [`gateway_turn: true`](https://docs.litellm.ai/docs/proxy/headroom#keep-the-prompt-cache-warm-gateway-turn) 后，防护栏改为把消息、系统提示词、工具与 tool choice 一次性发送，并应用 Headroom 返回的内容。

## 按密钥启用压缩

未设置 `default_on` 时，压缩只对主动启用的请求运行。管理员常见做法是把防护栏挂到虚拟密钥（virtual key）上，这样使用该密钥的开发者无需修改客户端代码即可自动获得压缩。

创建一个挂载了 Headroom 的密钥：

```shell
curl -X POST 'http://0.0.0.0:4000/key/generate' \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
        "guardrails": ["headroom-compression"]
      }'
```

使用返回密钥发出的每个请求都会在到达 LLM 之前经过 `headroom-compression`。要挂载到已有密钥，请使用 `/key/update` 并带上同样的 `guardrails` 字段。

## 按请求启用压缩

客户端可以在单次调用上自行启用，无需管理员参与。

<Tabs>
<TabItem label="OpenAI 格式" value="openai-perreq">

在请求体中传入 `guardrails` 数组：

```shell
curl -i http://0.0.0.0:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer sk-..." \
  -d '{
    "model": "{{anthropic}}",
    "messages": [...],
    "guardrails": ["headroom-compression"]
  }'
```

</TabItem>
<TabItem label="Anthropic 格式" value="anthropic-perreq">

`/v1/messages` 没有顶层的 `guardrails` 字段，因此通过 `litellm_metadata` 启用：

```shell
curl -i http://0.0.0.0:4000/v1/messages \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer sk-..." \
  -d '{
    "model": "{{anthropic}}",
    "max_tokens": 1024,
    "messages": [...],
    "litellm_metadata": {"guardrails": ["headroom-compression"]}
  }'
```

</TabItem>
</Tabs>

只要挂载了该防护栏，响应就会包含 `x-litellm-applied-guardrails: headroom-compression` 请求头，即使请求跳过了 Headroom 也如此，因此请检查花费日志行上的 `guardrail_information` 来确认压缩确实运行了。

### `x-headroom-bypass` 只能用来关闭压缩

在防护栏自身代码看到任何请求头之前，LiteLLM 就已经决定了某个请求是否运行 `headroom-compression`：这个决定来自 `config.yaml` 中的 `default_on`、该防护栏是否挂载在调用方的密钥或团队上，或是上文按请求的 `guardrails` / `litellm_metadata.guardrails` 启用方式。只有当这个决定是“运行”之后，防护栏才会检查 `x-headroom-bypass`，而它视为旁路的唯一取值是字面量字符串 `true`（不区分大小写）。任何其他取值——包括 `false`、空请求头或完全没有请求头——都不会生效，防护栏会按既定安排继续运行。

具体来说：当 `default_on: false` 且调用方的密钥未挂载 `headroom-compression` 时，发送 `x-headroom-bypass: false` 不会为该请求开启压缩，也不存在能做到这一点的按请求请求头。按请求跳过压缩是可行的（`x-headroom-bypass: true`，见上文 Claude Code 一节）；在不借助管理员的情况下按请求启用压缩，需要 `guardrails` / `litellm_metadata.guardrails` 字段，而不是请求头。

## 保持提示词缓存热态（gateway turn）

<SinceVersion v="1.116.0" />

若想在稳定版发布前进行测试，请使用 [v1.116.0-dev.1](https://github.com/BerriAI/litellm/releases/tag/v1.116.0-dev.1) 开发版。

默认情况下，防护栏只把可能需要压缩的消息发给 Headroom，Headroom 对每个请求独立压缩。在较长的 Agent 会话中，这样做的开销可能超过节省。提供商的提示词缓存要求请求从头开始逐字节匹配，因此当较早的轮次这次从 Headroom 返回的形态与上次不同时，已缓存的前缀就不再匹配，提供商会按完整输入价格重新计费。

`gateway_turn: true` 会把请求的消息、系统提示词、工具与 tool choice 一次性发给 Headroom，同时附带上 LiteLLM 从调用方会话推导出的会话 ID。Headroom 会记住自己在该会话每个较早轮次返回的内容，并原样返回那些轮次，只压缩新增部分，因此提供商上一轮缓存的前缀依然匹配。LiteLLM 随后转发 Headroom 返回的请求。它适用于通过 LiteLLM 发送的长且重工具的会话，例如 Claude Code 或 Codex。对一次性提示词和短对话，默认的逐消息压缩更合适。

```yaml showLineNumbers title="config.yaml"
guardrails:
  - guardrail_name: headroom-compression
    litellm_params:
      guardrail: headroom
      mode: pre_call
      api_base: http://headroom:8787
      api_key: os.environ/HEADROOM_API_KEY
      gateway_turn: true
      compression_mode: lossless   # or lossy_inline
      ccr_retrieval: false
```

gateway turn 需要 headroom-ai 0.44.0 或更高版本。早于本节顶部所述版本的 LiteLLM 会接受 `gateway_turn: true` 而不报错，并忽略它。`ccr_retrieval: false` 可以避免回退到逐消息压缩的请求得到模型无法解析的标记，原因见[部署 Headroom](https://docs.litellm.ai/docs/proxy/headroom#deploy-headroom) 的说明。当 Headroom 拒绝 gateway turn 时（旧版 Headroom 即如此），LiteLLM 会记录一条警告，指出 Headroom 返回的 HTTP 状态，并在接下来的 5 分钟内使用逐消息压缩，之后再重试 gateway turn。

发送一个带工具和会话请求头的请求：

```shell
curl -i http://0.0.0.0:4000/v1/chat/completions \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -H "x-litellm-session-id: incident-42" \
  -d '{
    "model": "{{openai_small}}",
    "reasoning_effort": "none",
    "guardrails": ["headroom-compression"],
    "messages": [{"role": "user", "content": "Did the api service log any errors? Use the tool."}],
    "tools": [{"type": "function", "function": {
      "name": "read_logs",
      "description": "Read the service logs.",
      "parameters": {"type": "object", "title": "ReadLogsArgs",
        "properties": {"service": {"type": "string", "title": "Service", "examples": ["api"]}},
        "required": ["service"]}}}]
  }'
```

响应带有 `x-litellm-applied-guardrails: headroom-compression`，提供商收到的 `read_logs` 不再包含 `title` 和 `examples` 字段。用同一个 `x-litellm-session-id` 发送下一轮，当会话的提示词长到足以让提供商缓存时，`usage.prompt_tokens_details.cached_tokens` 就会覆盖较早的轮次。

`compression_mode` 决定 Headroom 可以改动多少：

| `compression_mode` | Headroom 改动的内容 | 权衡 |
| ------------------ | --------------------- | --------- |
| `lossless`（默认） | 主要针对工具定义。它会移除示例、标题、弃用标记等注解，并压缩描述中的空白。工具输出保留同样的信息，但形式可能变化。Headroom 会去除终端颜色码，把长串重复的同一行替换为重复计数，把 grep 匹配按文件或目录标题分组，从 diff 中去掉 `index` 行，并把冗长的文件清单按目录分组。 | 除了 diff `index` 行中的哈希与文件模式，以及下文的 schema 问题之外，模型得到的信息相同，因此回答不应变化。它对对话节省很少，对 grep、diff 和重复性工具输出节省更多，而主要收益是提示词缓存得以继续生效。在 Headroom 容器上设置 `HEADROOM_LOSSLESS_COMPACTION=0` 可保持工具输出原样。 |
| `lossy_inline` | 还会就地缩短大型工具输出，例如以更紧凑的形式改写大型 JSON 数组或从中去掉条目，并丢弃它判定不那么重要的日志行。能节省多少取决于内容。 | 节省的 Token 多得多，但可能丢掉模型需要的细节，从而改变回答，而且在这条路径上模型无法取回原文。当 Token 成本比工具输出的精确性更重要时选用它。 |

headroom-ai 0.46.0 还会删除那些作为数据而非注解存在的 `title`、`example`、`deprecated` 等键，因为它会在除 `properties` 直接子级之外的所有位置删除它们。工具的 `enum`、`const` 和 `default` 值中的对象会失去这些键，因此遵循 schema 的模型可能发送被工具拒绝的值。`$defs`、`definitions`、`patternProperties`、`dependentSchemas`、`dependentRequired` 或 `dependencies` 下的同名条目也会被删掉，因此某个同名属性上的依赖规则会消失，每个 `$id` 也会消失，从而使指向它们的 `$ref` 失效（[headroom#5340](https://github.com/headroomlabs-ai/headroom/pull/5340) 在跟进修复）。如果你的工具使用了这类键和条目，请重命名它们。

无论哪种模式，当 Headroom 容器上设置了 `HEADROOM_TOOL_DESC_MAX_CHARS` 时，Headroom 还会缩短工具描述；安装在 Headroom 上的 turn hooks 也会作用于该请求。LiteLLM 只应用 Headroom 返回结果中的这些字段：`messages`（在 `/v1/responses` 上是 `input`）、`system`、`instructions`、`tools` 与 `tool_choice`，以及 Headroom 添加的任何 `anthropic-beta` 值。其余所有字段都按客户端原样发送给提供商。

LiteLLM 从客户端自己的会话请求头中读取会话 ID。Claude Code 与 Codex 本来就会发送；其他客户端可以发送 `x-litellm-session-id`。没有会话 ID 时 gateway turn 仍会运行，但 Headroom 没有可回放的会话，因此会对每个请求独立压缩。

启用前需要了解的几个行为：

- **会话的第一个请求可能错过缓存**。Headroom 会改写工具定义，因此第一个请求无法复用未经 gateway turn 的请求写入的提示词缓存。非常短的会话因此可能花费更多。
- **Headroom 变慢会拖延请求**。每个带工具或历史的请求都会先调用 Headroom，因此挂起的 Headroom 最多会把请求拖延 `timeout`（默认 60 秒）；如果 Headroom 先返回 503（例如会话繁忙）而 LiteLLM 再问一次，则会拖延两倍时间。发生超时、错误或 413 以外的 4xx 之后，该 LiteLLM worker 会在接下来 5 分钟内使用逐消息压缩，然后再重试 gateway turn。每个 worker、每条防护栏各自维护自己的暂停。这种暂停只对那些逐消息压缩不会发给 Headroom 的请求有帮助，例如带工具的单条用户消息。含较早轮次的请求在暂停期间仍会调用 Headroom，因此挂起的 Headroom 会继续把它们拖延至多 `timeout`，而在 `fail_closed` 下它们随后会以 502 失败。逐消息压缩可能以与 gateway turn 不同的形态返回较早轮次，因此该 worker 上的长会话会在暂停开始时和结束时各错过一次提示词缓存。
- **gateway turn 失败**。当调用失败或超时，如果请求包含逐消息压缩会发给 Headroom 的消息，则按 `unreachable_fallback` 处理，因此 `fail_closed` 会以 502 拒绝它；否则它不压缩直接发往提供商。当 Headroom 连续两次返回 `compression_timeout` 时，无论 `unreachable_fallback` 如何设置，请求都会不压缩继续。
- **多个 Headroom 副本**。无论哪种模式，只有服务过会话上一轮的副本保存着它对较早轮次的返回，因此另一个副本可能以不同方式压缩那些轮次并破坏缓存。把每个会话路由到同一个副本，或在每个副本上设置 `HEADROOM_COMPRESS_SESSION_STORE=redis://...`，让任何一个副本都能服务下一轮。只要调用带有会话 ID 且 LiteLLM 能把它关联到密钥、用户、团队、组织或 Agent，LiteLLM 就会在调用上发送 `x-headroom-affinity` 请求头。用你负载均衡器的 header 哈希或粘性会话设置按它路由。
- **LiteLLM 何时改用逐消息压缩**。LiteLLM 无法关联到密钥、用户、团队、组织或 Agent 的请求永远不会走 gateway turn。工具带有 `authorization` 或 `headers` 字段的请求，以及启用了 `skip_system_message_in_guardrail`、`skip_tool_message_in_guardrail` 或 `scan_only_tool_results` 的防护栏所处理的请求（包括通过 `litellm_settings` 设置的前两者默认值），也停留在逐消息压缩上，否则 Headroom 会看到防护栏被要求不触碰的数据。
- **原生 Gemini 与 Bedrock Converse 不压缩**。Gemini 原生 `generateContent` 格式的请求和通过 Bedrock Converse 透传发送的请求完全得不到 Headroom 压缩，无论是否使用 gateway turn，尽管响应的 `x-litellm-applied-guardrails` 仍会列出 `headroom-compression`。要压缩这类模型，请通过 `/v1/chat/completions` 调用同一个模型。
- **这条路径上没有检索**。gateway turn 不会添加 `headroom_retrieve` 工具，因此 `ccr_retrieval` 对它没有效果。

### 与提示词缓存配合

gateway turn 保持前缀稳定。OpenAI 会自行缓存长提示词，而 Claude 模型只有在请求用 `cache_control` 明确要求时才缓存。如果你的客户端已经用 `cache_control` 标记提示词，则无需其他操作。没有标记的客户端，LiteLLM 可以通过 [`cache_control_injection_points`](../tutorials/prompt_caching) 添加标记，对 Claude 模型则可用 `enable_anthropic_prompt_caching`。LiteLLM 在 Headroom 运行之后才添加标记，因此不会影响 Headroom 压缩的内容。

两者都是可选启用，gateway turn 不会打开它们。缓存写入比普通输入 Token 更贵（Anthropic 的 5 分钟缓存为 1.25 倍），因此一次性的、之后不再发送的提示词要支付写入溢价，却没有后续的缓存读取来弥补。请为服务长会话的部署启用它们——在那里每次写入都会在下一轮被读回。提供商按发送前缀的上游凭据来缓存，而不是按最终用户，因此启用后，该共享账号上每个调用方的提示词都可缓存，正如 [`enable_anthropic_prompt_caching`](./config_settings.md) 所述。

## 自动路由器背后的压缩

由[自动路由器](./auto_routing.md)服务的请求会发起两次调用：一次用于分类请求，一次调用它路由到的模型。默认情况下，两次调用看到相同的压缩文本。从 v1.101.0 起，路由器可以通过 `auto_router_routing_compression` 与 `auto_router_model_compression` 为每一跳指定压缩防护栏，或对任一跳设为 `none`。设置任一字段后，路由器将接管其自身请求的压缩，并抑制上述防护栏对它们的作用——无论这些防护栏挂载在密钥、团队还是请求体上。参见[压缩](./auto_routing.md#%E4%B8%8A%E4%B8%8B%E6%96%87%E7%AA%97%E5%8F%A3)。

## Claude Code 使用场景

这是最常见的上线方式：平台管理员希望为某个通过 Claude Code 产生大量流量的团队削减输入 Token 开销，而不要求每位开发者改动自己的配置。

整个流程分三步。

**管理员：在 `config.yaml` 中注册 Headroom**。按照快速上手所示定义 `headroom-compression`，并设置 `gateway_turn: true` <SinceVersion v="1.116.0" />，使提示词缓存在整个会话内保持热态；旧版 LiteLLM 会忽略该字段（参见[保持提示词缓存热态](https://docs.litellm.ai/docs/proxy/headroom#keep-the-prompt-cache-warm-gateway-turn)）。`default_on` 保持不设，这样只有主动启用的密钥才获得压缩。

```yaml showLineNumbers title="config.yaml"
guardrails:
  - guardrail_name: headroom-compression
    litellm_params:
      guardrail: headroom
      mode: pre_call
      api_base: http://headroom:8787
      api_key: os.environ/HEADROOM_API_KEY
      gateway_turn: true
      ccr_retrieval: false
```

**管理员：为每位开发者签发挂载 Headroom 的密钥**。每位开发者得到一个绑定了该防护栏的虚拟密钥。

```shell
curl -X POST 'http://0.0.0.0:4000/key/generate' \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
        "key_alias": "claude-code-alice",
        "guardrails": ["headroom-compression"],
        "models": ["{{anthropic}}"],
        "metadata": {"team": "claude-code-rollout"}
      }'
```

**开发者：把 Claude Code 指向代理**。无需改代码；Claude Code 从环境变量读取 `ANTHROPIC_BASE_URL` 与 `ANTHROPIC_AUTH_TOKEN`。

```shell
export ANTHROPIC_BASE_URL="https://your-litellm-proxy.example.com"
export ANTHROPIC_AUTH_TOKEN="sk-the-key-the-admin-issued"

claude --model {{anthropic}}
```

从这里开始，防护栏会在 Claude Code 的 `/v1/messages` 请求发往 Anthropic 之前运行。没有工具也没有较早轮次的请求（例如 Claude Code 的简短后台调用）会跳过 Headroom。开发者保留他们惯用的 Claude Code 配置，不过[保持提示词缓存热态](https://docs.litellm.ai/docs/proxy/headroom#keep-the-prompt-cache-warm-gateway-turn)一节列出的行为（例如 Headroom 变慢造成的延迟）同样适用于他们。要验证压缩是否运行，管理员可以查看对应花费日志行上的 `guardrail_information`。跳过 Headroom 的请求在其中没有 Headroom 条目。超时后不压缩继续的请求，在 LiteLLM 停止等待时显示 `guardrail_failed_to_respond`，或在 Headroom 报告自身压缩超时时显示 `success` 但没有 Token 计数。`x-litellm-applied-guardrails: headroom-compression` 响应头无法区分这些情况，因为 LiteLLM 对跳过的请求也会设置它。

要确认运行的是 gateway turn 而非逐消息压缩，请在 `general_settings` 下设置 `store_prompts_in_spend_logs: true`，因为没有它，花费日志只会保留 Headroom 返回结果中的 Token 计数。该设置会把每个请求的提示词和响应都存进花费日志，因此检查完毕后请重新关闭。设置了 `spend_logs_prompt_storage: latest_turn`，或在选择了退出提示词存储的密钥或团队上，花费日志仍只保留 Token 计数。设置之后，当 gateway turn 修剪了工具定义时，`guardrail_information` 中的 `transforms_applied` 会列出 `tool_schema_compaction`，这是逐消息压缩从不做的。从会话第二轮起出现较高的缓存读取 Token 说明缓存保持了热态，但逐消息压缩也可能出现这种情况，因此它们无法告诉你运行的是哪一种。

如果 LiteLLM 日志中出现 `answered the gateway turn with HTTP`，说明 gateway turn 没有运行。该行中的状态码说明了原因。200 或 400 通常意味着 Headroom 版本低于 0.44.0，请求仍会得到逐消息压缩。401 表示 `api_key` 与 `HEADROOM_PROXY_TOKEN` 不匹配；404 表示 Headroom 启动时未设置 `HEADROOM_COMPRESS_ALLOW_REMOTE=1`。在这两种情况下，逐消息压缩也会失败，因此在默认的 `unreachable_fallback: fail_closed` 下，含有待压缩较早轮次的请求会得到 502，直到修正设置为止。

如果开发者想跳过单个请求的压缩，可以在该调用上设置 `x-headroom-bypass: true` 请求头。


## 验证 Headroom 是否运行

在管理界面（Admin UI）的 **Logs** 中打开一个经过 Headroom 的请求，滚动到 **Guardrails & Policy Compliance** 面板，你会看到 `headroom-compression` 作为 `pre-call` 步骤连同其延迟列在 **Request Lifecycle** 下，并在 **Evaluation Details** 下有一个条目。

![Headroom guardrail in the LiteLLM Logs UI](/img/headroom_logs.png)

## 部署 Headroom

Headroom 是开源的（PyPI 上的 [headroom-ai](https://github.com/headroomlabs-ai/headroom)，采用 Apache-2.0 协议）。以下是部署 headroom 代理的 Dockerfile：

```Dockerfile
FROM python:{{python_version}}-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends build-essential \
    && pip install --no-cache-dir "headroom-ai[proxy]==0.46.0" \
    && apt-get purge -y build-essential \
    && apt-get autoremove -y \
    && rm -rf /var/lib/apt/lists/*

EXPOSE 8787
ENV HEADROOM_TELEMETRY=off
ENV HEADROOM_COMPRESS_ALLOW_REMOTE=1
CMD ["headroom", "proxy", "--host", "0.0.0.0", "--port", "8787"]
```

以入站令牌运行它，并把相同的值作为防护栏的 `api_key` 提供给 LiteLLM：

```shell
docker build -t headroom-proxy .
export HEADROOM_API_KEY="$(openssl rand -hex 32)"
docker network create litellm
docker run -d --name headroom --network litellm -p 127.0.0.1:8787:8787 -e HEADROOM_PROXY_TOKEN="$HEADROOM_API_KEY" headroom-proxy
```

在同一个 `litellm` 网络上运行 LiteLLM，这样 `http://headroom:8787` 才能解析。Docker 默认网络不解析容器名。`-p 127.0.0.1:8787:8787` 使你只能从宿主机本身访问 Headroom，因为 LiteLLM 是通过网络访问它的。

没有 `HEADROOM_PROXY_TOKEN` 时，Headroom 拒绝监听 `0.0.0.0`，此时所有非环回（loopback）调用方都必须以 bearer token 形式发送它，LiteLLM 正是从 `api_key` 这样做的。默认情况下，Headroom 的 `/v1/compress` 也只对本机调用方响应——即通过环回，或经由发布到宿主机 `localhost` 的端口——因此运行在另一个容器或另一台主机上的 LiteLLM 会得到 404，直到设置 `HEADROOM_COMPRESS_ALLOW_REMOTE=1`。gateway turn 需要 headroom-ai 0.44.0 或更高版本。

Headroom 的 `/v1/retrieve`（`ccr_retrieval` 用它取回原始内容）只对环回调用方开放。当 Headroom 作为独立容器或服务运行时，请设置 `ccr_retrieval: false`，以免逐消息压缩留下模型无法解析的标记。只有当 LiteLLM 通过环回访问 Headroom 时才保持开启，例如与它同处一个容器或 Pod 中作为 sidecar，或两者直接运行在同一台主机上。发布到宿主机 `localhost` 的容器端口不算数，因为 Headroom 不把那些调用视为环回。

### 为什么 `requests_compressed` 可能是 0

默认情况下，Headroom 保护两类消息；这些设置位于 Headroom 容器自身，而不是 LiteLLM 的 `config.yaml`：

- `user`/`system` 消息，除非设置了 `ENV HEADROOM_COMPRESS_USER_MESSAGES=1`。Claude Code 的大部分流量是 `user` 角色，因此默认部署不会压缩其中任何内容。
- 带 Anthropic `cache_control` 标记的消息，始终受保护。压缩它们会破坏提示词缓存的逐字节匹配。没有覆盖项。

在 `gateway_turn: true` 与 `compression_mode: lossless` 下，Headroom 主要修剪工具定义，并把部分工具输出改写为信息相同但更短的形式。因此 `tokens_saved` 通常很小，在无工具的请求上常为 0，并随 grep、diff、文件清单和重复性工具输出而增长。这是预期行为。该模式下的节省来自提供商账单上的缓存读取，压缩统计并不统计这部分。

## 配置参考

| 参数 | 类型 | 说明 |
| ------------ | ------ | ---------------------------------------------------------------------------------------------------- |
| `guardrail`  | str    | 必须为 `headroom`。 |
| `mode`       | str    | 使用 `pre_call`。该防护栏对响应不做任何事。 |
| `api_base`   | str    | headroom 服务的基础 URL。回退到环境变量 `HEADROOM_API_BASE`。必填。 |
| `api_key`    | str    | headroom 服务的 bearer token。回退到 `HEADROOM_API_KEY`。当 Headroom 以 `HEADROOM_PROXY_TOKEN` 启动时必填——它需要该令牌才能监听环回以外的地址。 |
| `model`      | str    | 转发给 `/v1/compress` 的模型名。默认为请求的 `model` 字段。 |
| `default_on` | bool   | 无需逐调用启用即可对所有请求运行该防护栏。默认 `false`。 |
| `unreachable_fallback` | str | `fail_closed`（默认）在 Headroom 不可达或出错时拒绝请求；`fail_open` 记录一条严重错误并转发未压缩的请求。 |
| `timeout` | float | <SinceVersion v="1.101.0" /> 等待一次 Headroom 调用的秒数。默认 `60`。 |
| `ccr_retrieval` | bool | <SinceVersion v="1.102.0" /> 仅逐消息压缩。添加 `headroom_retrieve` 工具，让模型可以取回被 Headroom 压缩的原始内容，由环回上的 `/v1/retrieve` 提供。默认 `true`。除非 LiteLLM 通过环回访问 Headroom，否则请设为 `false`。对 gateway turn 无效。 |
| `gateway_turn` | bool | <SinceVersion v="1.116.0" /> 把请求的消息、系统提示词、工具与 tool choice 一次性发送给 Headroom 并应用其返回结果，使提示词缓存在一个会话内保持热态。需要 headroom-ai 0.44.0 或更高版本。默认 `false`。参见[保持提示词缓存热态](https://docs.litellm.ai/docs/proxy/headroom#keep-the-prompt-cache-warm-gateway-turn)。 |
| `compression_mode` | str | <SinceVersion v="1.116.0" /> 仅 gateway turn。`lossless`（默认）修剪工具定义，并把部分工具输出改写为信息几乎相同但更短的形式。`lossy_inline` 还会就地缩短大型工具输出，且无法取回原文。 |

## 环境变量

| 变量             | 说明                                                          |
| -------------------- | -------------------------------------------------------------------- |
| `HEADROOM_API_BASE`  | 防护栏配置未设置 `api_base` 时的回退值。 |
| `HEADROOM_API_KEY`   | 防护栏配置未设置 `api_key` 时的回退值。 |

## 压缩节省如何计算

管理界面的 Cost Optimization 页面显示一个 **Compression savings** 卡片，包含金额与被压缩的 Token 数。两者都来自 Headroom 返回的逐请求统计。

每次压缩成功时，`/v1/compress` 响应都会报告 `tokens_before` 与 `tokens_after`，由 Headroom 自己的 tokenizer 对其收到的消息计数。LiteLLM 把这些统计存入花费日志中该请求的 `guardrail_information`，连同 `tokens_saved`——当 Headroom 服务未发送它时，其值为 `tokens_before - tokens_after`。当日志汇总进每日花费表时，`tokens_saved` 写为该请求的 `compression_saved_tokens`，`compression_savings_spend` 则是 `tokens_saved` 乘以请求所发送模型的 `input_cost_per_token`。当 `model_list` 配置了输入价格时使用该部署配置的价格，否则使用 LiteLLM 内置的模型价格。该卡片在所选日期范围内对两列求和。

金额是按普通输入价格估算被移除 Token 的成本，因此不应用提示词缓存折扣与服务分层。压缩失败或被跳过的请求不计入；没有已知价格的模型计入 Token 但金额为 0。

在 `gateway_turn: true` 下，只要 Headroom 修剪了工具定义，`tokens_before` 与 `tokens_after` 也会把工具定义计入，因此 `tokens_saved` 包含从工具定义中修剪掉的 Token。该卡片不统计 gateway turn 的主要效果——即在整个会话内保持热态的提示词缓存。要观察这一点，请对比开启前后花费日志中的缓存读取 Token。
