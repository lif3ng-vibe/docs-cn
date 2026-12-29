---
title: "模型成本表字段参考"
description: "LiteLLM 从模型成本表条目或部署的 model_info 中读取的每个能力、上限与推理力度字段，包括其取值与作用。"
---

# 模型成本表字段参考

{/* keep-version-note */}

本页列出 LiteLLM 会从[模型成本表](./model_cost_map)条目以及部署的 `model_info` 中读取的字段，并说明每个字段的含义及其可能的取值。价格字段（`*_cost_per_*` 和 `*_token_cost*`）有专门的命名约定，已在[模型成本表](./model_cost_map#%E6%89%80%E6%9C%89%E4%BB%B7%E6%A0%BC%E5%9D%87%E4%B8%BA%E7%BE%8E%E5%85%83%E6%8C%89%E8%AE%A1%E8%B4%B9%E5%8D%95%E4%BD%8D%E8%AE%A1%E4%BB%B7)和[添加模型定价](../provider_registration/add_model_pricing)中介绍。本页覆盖其余所有字段。

## 字段可以在哪些地方设置

同一套字段名可以在三个地方生效。随发行版附带成本表（[`model_prices_and_context_window.json`](https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json)）为所有人描述一个模型。[自定义成本表](./keep_prices_up_to_date#%E8%87%AA%E6%89%98%E7%AE%A1%E4%BB%B7%E6%A0%BC%E8%A1%A8)会在你的安装中替换附带成本表。`litellm.register_model()` 会新增一个条目（或把它的字段合并进已有条目），因此它没有提供的字段会保留当前值。`config.yaml` 中某个部署上的 `model_info` 会为该部署覆盖成本表条目（下文的仅成本表字段除外）。LiteLLM 还会把 `model_info` 的大多数字段复制到该部署后端模型的共享条目上，使其对该模型的每个部署和模型组都生效。价格、`off_peak_pricing`、`scheduled_pricing`、`token_count_model`、各 `token_count_*framing` 字段、`reasoning_modes`、`reasoning_contexts`、`supports_pdf_input`、`supports_assistant_prefill`、`supports_continuation`、`deprecation_date`、`successor_model`、`supports_all_json_schema_keywords` 以及少数 Bedrock 和 Claude 标志则只属于那一个部署。只有当成本表没有为该模型设置 Token 上限时，Token 上限才会被复制过去。仅成本表字段只从成本表条目中读取（LiteLLM 按模型名称查找条目）。自定义成本表或 `register_model()` 可以修改它们，而部署的 `model_info` 不能——下文的表格行会明确指出这一点。

```yaml
model_list:
  - model_name: my-reasoner
    litellm_params:
      model: openai/my-reasoner
      api_base: https://my-endpoint.example.com/v1
    model_info:
      max_input_tokens: 200000
      supports_reasoning: true
      reasoning_effort_levels: ["low", "medium", "high"]
```

## 如何理解布尔标志

每个 `supports_*` 字段都是布尔值，其中大多数有三种状态：`true`、`false` 或缺省。缺省表示成本表对此不作声明。对大多数特性标志来说，`litellm.supports_*()` 会返回 `False`，`GET /model/info` 会返回 `null`。许多请求路径只有在显式 `false` 时才会修改请求，因此标志缺省本身并不会阻止 LiteLLM 发送某项特性。用于关闭默认行为的标志（例如 `supports_sampling_params`、`bedrock_converse_supports_strict_tools`）只在取值为 `false` 时才生效。"缺省时"一列说明字段缺省时 LiteLLM 会怎么做。当某个 ID 没有精确条目时，[回退泛化规则](https://docs.litellm.ai/docs/fallback_generalizations)可以从模型家族补充能力标志，其中一些规则也会补全精确条目遗漏的标志。在 Anthropic、Azure AI、Bedrock 和 Vertex AI 上，ID 形如"家族名 + 版本"的 Claude 条目（例如 `claude-sonnet-4-5`）即使省略了 `supports_vision`、`supports_pdf_input`、`supports_function_calling`、`supports_tool_choice`、`supports_parallel_function_calling`、`supports_response_schema`、`supports_system_messages`、`supports_prompt_caching`、`supports_reasoning` 和 `supports_assistant_prefill`，也会把它们报告为 `true`。其他形式的 ID（例如 `claude-3-5-haiku-20241022`、`claude-mythos-preview`）得不到补全，因此它们省略的标志会保持缺省。少数提供商有自己的默认值，所以在标志缺省时，xAI 上的 `litellm.supports_web_search()` 返回 `True`，Fireworks AI 上的 `litellm.supports_function_calling()` 返回 `True`。

## 标识、上限与生命周期

| 字段 | 取值 | 含义 |
|---|---|---|
| `litellm_provider` | A [provider](../providers) name such as `openai`, `bedrock`, `vertex_ai` | 该条目所属的提供商。每个条目都必须设置此字段。未设置时，LiteLLM 会使用请求中的提供商。 |
| `mode` | `chat`, `completion`, `responses`, `embedding`, `image_generation`, `image_edit`, `video_generation`, `audio_transcription`, `audio_speech`, `realtime`, `moderation`, `rerank`, `search`, `ocr`, `vector_store`, `guardrail`, `decisions`, `evaluation`, `extraction` | 模型所服务的端点类型。它决定了使用哪条请求路径以及哪些价格字段生效。没有 `mode` 的条目在 `/model/info` 上会显示 `mode: null`，健康检查和回退规则会把它当作 `chat`。 |
| `max_input_tokens` | integer | 模型接受的最大提示词长度，以 Token 计。 |
| `max_output_tokens` | integer | 模型返回的最大补全长度，以 Token 计。 |
| `max_tokens` | integer | 旧字段。`litellm.get_model_info()` 返回 `max_output_tokens`，缺失时返回 `max_input_tokens`。`/model/info` 同样如此，除非部署自己的 `model_info` 设置了 `max_tokens`（此时按写入值原样显示）。`litellm.get_max_tokens()` 只返回 `max_output_tokens`。没有任何请求路径会读取写入的值。 |
| `supported_endpoints` | list of routes, e.g. `["/v1/chat/completions", "/v1/responses"]` | 模型可以被调用的 OpenAI 风格路由。只有当部署同时设置了 [`enforce_supported_endpoints: true`](https://docs.litellm.ai/docs/proxy/model_cost_map_fields#deployment-only-fields) 时，路由器才会强制执行这份列表。在部署的 `model_info` 上，如果列表包含 `/v1/messages` 或 `/v1/responses`，而该提供商本身不支持这条路由，LiteLLM 会把这些请求不加转换地直接转发到部署的 `api_base`。成本表中的列表则两者都不会做，不过有些提供商会读取成本表列表来选择路由。例如 Bedrock、Bedrock Mantle 和 GitHub Copilot 只有在列表包含 `/v1/responses` 时才把 `/v1/responses` 调用发送到它们原生的 Responses API，否则会转换为对话补全。如果成本表列表非空且不含 `/v1/chat/completions`，OpenRouter 会把图像生成和图像编辑调用发送到它的 Images API 而不是对话补全。 <SinceVersion v="1.114.0" /> |
| `supported_modalities` | list of `text`, `image`, `audio`, `video` | 模型接受的输入类型。如果输入列表恰好是 `["audio"]` 且输出列表不含 `audio`，LiteLLM 会按音频时长为 Gemini Live `/v1/realtime` 模型计费。只从成本表条目读取，不从部署的 `model_info` 读取。 |
| `supported_output_modalities` | list of `text`, `image`, `audio`, `video`, `code` | 模型可以生成的输出类型。Gemini 用它来确定默认输出预算；`/v1/realtime` 上列表不含 `audio` 的 Gemini Live 模型会以文本响应。助手图像的 thought signature 由 `mode: image_generation` 决定，与这份列表无关。只从成本表条目读取，不从部署的 `model_info` 读取。 |
| `supported_regions` | list of region names (e.g. `["global", "us-central1"]`) | Vertex AI 模型可服务的区域列表。没有指定区域的请求会发送到第一个区域。请求的区域不在列表中时，也会发送到第一个区域（并记录一条警告）。只从成本表条目读取，不从部署的 `model_info` 读取。 |
| `output_vector_size` | integer | 嵌入维度（针对 `embedding` 模型）。只从成本表条目读取，不从某个部署的 `model_info` 读取。 |
| `tpm`, `rpm` | integer | 每分钟 Token 数和每分钟请求数。基于用量的路由会先读取部署 `litellm_params` 上的值，再读取 `model_info` 上的值，当所有部署都已用尽时返回 429。成本表会把这些值提供给 `/model_group/info` 的总计。 |
| `aliases` | list of model names | 解析到该条目的其他名称（例如带日期的版本）。不会从 `litellm.register_model()` 或部署的 `model_info` 读取。 |
| `alias_of` | a model key | 把该条目标记为给定条目（由后者提供字段）的别名。这一行不要放任何其他字段——LiteLLM 会忽略行上的其他字段并记录警告。在代理上，对别名的请求由一个指向给定条目（如果存在）的配置模型来服务，因此它会按该模型进行鉴权、限流、预算控制、计价和日志记录。存在多个这样的配置模型时，会使用按配置顺序中调用者有权调用的第一个。别名名称上设置的访问权限和限制随之失效，启动时代理会对仍然保留这些设置的每个配置条目、密钥和团队记录警告。 <SinceVersion v="1.114.0" /> |
| `deprecation_date` | `YYYY-MM-DD` | 提供商停用该模型的日期。 |
| `deprecation_source` | URL | 声明停用日期的提供商页面。只从成本表条目读取，不从部署的 `model_info` 读取。 |
| `successor_model` | model name | 提供商建议迁移到的模型。 |
| `source` | URL or text | 条目价格和上限的来源。 |
| `comment`, `metadata` | text, object | 给查看成本表的人看的备注。处理请求时不会读取。 |

## 推理字段

`supports_reasoning` 回答的是模型是否真的会进行推理。各档位标志和 `reasoning_effort_levels` 告诉你它会接受哪些 `reasoning_effort` 取值。正是它们驱动了下文的支持推理力度列表以及每条路由上的 `reasoning_effort` 检查（当然，真正强制执行这些标志的只有部分路由，每一行都会说明）。当 LiteLLM 把一个 `/v1/messages` 请求转换为对话补全或 Responses API 调用（针对没有原生 Messages 路由的提供商）时，如果模型的受支持列表省略了 `minimal`、`xhigh` 和 `max`，它会用列表中的档位代替这些取值。如果没有列表，`minimal` 变为 `low`，`xhigh` 和 `max` 变为 `high`。

| 字段 | 取值 | 缺省时 | 含义 |
|---|---|---|---|
| `supports_reasoning` | `true`, `false` | 在 `/model/info` 和下文列表中不算推理模型。在 Groq、xAI、Z.AI、Cerebras、Together AI、Fireworks AI、Mistral、Perplexity 以及其他大多数内置的 OpenAI 兼容提供商上，`reasoning_effort` 会得到 400 或在 `drop_params` 下被丢弃。OpenAI 依据模型名称而不是这个标志做决定，因此会把 `reasoning_effort` 发送给 o-series、GPT-5 以及任何它们不认识的模型，并对所有其他模型（例如 `gpt-4o`）以同样的方式拒绝。Hosted vLLM、OpenRouter 和 DeepSeek 仍会发送。回退规则可以为 Claude、OpenAI 和 Gemini 模型家族设置它 | 模型确实接受推理参数。`false` 会清空受支持列表。在 OpenAI `/v1/responses` 上，`false` 会让带 `reasoning` 的请求得到 400，或在 `drop_params` 下丢弃该参数。一些对话集成（例如 OpenAI GPT-5 和自适应 Claude 模型）依据模型本身做决定，完全不看这个标志。 |
| `reasoning_effort_levels` | list of `none`, `minimal`, `low`, `medium`, `high`, `xhigh`, `max` | 档位取自各档位标志 | 模型会接受的精确档位。设置它会覆盖各档位标志。要同时设置 `supports_reasoning: true`，因为 `/model_group/info` 列表会忽略既没有该标志也没有任何档位标志的条目上的这份列表。在部署的 `model_info` 上，它还会让代理[把请求舍入到已声明的档位](../reasoning_content#openai-responses-api-%E7%9A%84%E8%87%AA%E5%8A%A8%E6%91%98%E8%A6%81%E6%8E%A7%E5%88%B6)。成本表中的列表也会在 Mistral 和 Sarvam 上对请求做舍入（总是向上），在 Z.AI 上按配置的 `reasoning_effort_rounding` 方向舍入。Sarvam 会忽略通过 `register_model()` 添加的列表。 |
| `supports_none_reasoning_effort` | `true`, `false` | 接受（但有一个限制：Azure GPT-5 chat 部署要求为 `true` 才能接受 `none` 并在受支持列表中显示它）。对于没有成本表条目的 Claude 5 及以上 ID，有一条回退规则会设为 `false`（这只是把 `none` 从受支持列表中移除）。加载远程成本表的代理会在重启或成本表重新加载时应用这条规则；设置 `LITELLM_LOCAL_MODEL_COST_MAP=True` 的代理会在 1.114.0 中获得它。 | 接受 `reasoning_effort: "none"`。不为 `true` 时，`none` 不会在 GPT-5 模型上解锁 `temperature`、`top_p` 或 `logprobs`。在 `drop_params` 下，`/v1/messages` 会向没有 effort 列表的 OpenAI 模型发起请求，这会导致 `none` 被丢弃。Codex 路由也是如此，除非每个部署都设置了 `true`。 |
| `supports_minimal_reasoning_effort` | `true`, `false` | 接受（Gemini 3 及更新版本除外：除非标志为 `true` 或模型是 Flash 模型，否则 `minimal` 会作为 `low` 发送。自适应 Claude 模型总是发送 `low`） | 模型接受 `minimal`。`false` 会得到 400 或在 `drop_params` 下被丢弃，路由与 `low` 相同。在 Gemini 3 及更新版本上是 `low`（Flash 模型同样）。Claude、Gemini 2.5、Groq 和 OpenAI 兼容提供商都会忽略它。 |
| `supports_low_reasoning_effort` | `true`, `false` | 接受 | 模型接受 `low`。`false` 会导致 OpenAI、Azure 和 Azure AI GPT-5 chat、OpenAI o-series chat、Bedrock Converse 上的 OpenAI GPT 模型以及 OpenAI、Azure、Bedrock 和 Vertex AI 的 `/v1/responses` 路由以 400 拒绝 `low`，或直接在 `drop_params` 下丢弃。Claude、Gemini、Groq 和 OpenAI 兼容提供商仍会发送。 |
| `supports_medium_reasoning_effort` | `true`, `false` | 接受 | 模型接受 `medium`。`false` 会在 OpenAI GPT-5 和 o-series chat、Bedrock Converse 上的 OpenAI GPT 模型以及 OpenAI、Bedrock 和 Vertex AI 的 `/v1/responses` 路径上得到 400，或在 `drop_params` 下被丢弃。Azure、Azure AI 和 Vertex AI 只从按模型名称为键（不带提供商前缀，例如 `vertex_ai/meta/muse-wonder-1.0` 对应 `meta/muse-wonder-1.0`）的条目读取该标志，不从它们自己的条目读取。受支持列表中仍会包含 `medium`；在 Claude 上，`true` 表示支持 `output_config.effort`。只从成本表条目读取，不从部署的 `model_info` 读取。 |
| `supports_high_reasoning_effort` | `true`, `false` | 接受 | 模型接受 `high`。`false` 会在 OpenAI GPT-5 和 o-series chat、Bedrock Converse 上的 OpenAI GPT 模型以及 OpenAI、Bedrock 和 Vertex AI 的 `/v1/responses` 路径上得到 400，或在 `drop_params` 下被丢弃。Azure、Azure AI 和 Vertex AI 只从按模型名称为键（不带提供商前缀，例如 `vertex_ai/meta/muse-wonder-1.0` 对应 `meta/muse-wonder-1.0`）的条目读取该标志，而不是从它们自己的条目读取。受支持列表仍包含 `high`，且 `true` 在 Claude 上受支持（算作对 `output_config.effort` 的支持）。只从成本表条目读取，不从部署的 `model_info` 读取。 |
| `supports_xhigh_reasoning_effort` | `true`, `false` | 在 GPT-5 对话补全和 Gemini 上不接受。Claude 会把它作为 `output_config.effort` 拒绝（自适应模型用这种形式表达 `reasoning_effort`），但非自适应 Claude 模型会把 `reasoning_effort: "xhigh"` 作为思考预算发送。OpenAI o-series chat、Bedrock Converse 上的 OpenAI GPT 模型以及 OpenAI/Azure 的 `/v1/responses` 都会透传，只拒绝 `false`。对于没有成本表条目的 Claude 5 及以上 ID，有一条回退规则会设为 `true`，因此 LiteLLM 会为它们发送 `output_config.effort: "xhigh"`。已加载远程成本表的代理会在重启或成本表重新加载时应用这条规则，设置 `LITELLM_LOCAL_MODEL_COST_MAP=True` 的代理从 1.114.0 起具备该规则。 | 模型接受 `xhigh`。 |
| `supports_max_reasoning_effort` | `true`, `false` | 不纳入受支持列表。GPT-5 模型仍会透传 `max`，除非 `reasoning_effort_levels` 明确排除它。自适应 Claude 模型会接受它，其他 Claude 模型会把 `reasoning_effort: "max"` 作为思考预算传递。 | 模型会接受 `max`。非自适应 Claude 模型需要它才能执行 `output_config.effort: "max"`（否则 LiteLLM 会拒绝）。 |
| `default_reasoning_effort` | `none`, `minimal`, `low`, `medium`, `high`, `xhigh`, `max` | LiteLLM 假定推理是开启的 | 请求未指定时模型使用的力度。如果在 GPT-5 模型上设置了 `supports_none_reasoning_effort: true` 且 `none` 也在受支持列表中，那么不带 `reasoning_effort` 的请求将允许发送非默认的 `temperature`、`top_p` 和 `logprobs`（否则 LiteLLM 会丢弃或拒绝它们）。在发往非 Claude 模型的 `/v1/messages` 上，`none` 还会阻止 LiteLLM 把不带 thinking 的 `output_config.effort` 转换为 `reasoning_effort`。在那里，带自适应 thinking 但不带力度的请求会使用部署的 `litellm_params.reasoning_effort`，否则使用此值（如果它不是 `none`），否则使用 `high`。 <SinceVersion v="1.114.0" /> 第一个 1.114.0 RC 就带有该默认值；在 1.108 LTS 线上，v1.108.23 是第一个包含它的版本。 |
| `reasoning_effort_rounding` | `up`, `down` | [`reasoning_effort_rounding`](./config_settings#litellm_settings-%E5%8F%82%E8%80%83) 这个 `litellm_settings` 键，默认为 `up` | 仅限部署 `model_info`。当请求的档位不在部署自己的 `reasoning_effort_levels` 中时使用的舍入方向。`none` 永远不会被舍入。 |
| `reasoning_modes`, `reasoning_contexts` | lists (e.g. `["standard", "pro"]`, `["auto", "current_turn", "all_turns"]`) | 任何取值都会在 OpenAI 推理模型以及没有固定列表的提供商上透传。有些提供商有固定列表（例如 `chatgpt` 和 `github_copilot` 上只有 `standard`） | 模型会接受的 `reasoning.mode` 和 `reasoning.context` 取值。发往 OpenAI 的对话补全请求中，未列出的取值会得到 400，或在 `drop_params` 下被丢弃。当 LiteLLM 把对话补全或 `/v1/messages` 请求转换为 OpenAI Responses API 时，未列出的取值会在 `drop_params` 下被丢弃，否则原样发送。没有 `drop_params` 时，带未列出取值的转换对话补全请求会在 `fireworks_ai`、`github_copilot`、`perplexity` 和 `xai` 的 Responses 路由上得到 400。直接发送到 `/v1/responses` 的请求会不加检查地透传该值。 |
| `supports_adaptive_thinking` | `true`, `false` | 非自适应。有一条回退规则为 Anthropic、Azure AI、Bedrock 和 Vertex AI 上的 Claude 4.6 及更新版本，以及没有成本表条目的 Claude 4.6 及以上 ID 设置 `true` | 通过 `output_config.effort` 而非思考 Token 预算来接受力度的 Claude 模型。 |
| `supports_legacy_thinking` | `true`, `false` | LiteLLM 会把带 `budget_tokens` 的 `thinking.type: "enabled"` 改写为自适应 thinking，并根据预算映射出一个力度。有一条回退规则为 Anthropic、Azure AI、Bedrock 和 Vertex AI 上的 Claude 4.6，以及没有成本表条目的 Claude 4.6 ID 设置 `true` | 仍按原样接受带 `budget_tokens` 的 `thinking.type: "enabled"` 的自适应 Claude 模型。 |
| `thinking_always_on` | `true`, `false` | 可以关闭 thinking。有一条回退规则会为 Claude Fable 和 Mythos ID，以及在没有成本表条目时的 Claude Opus 和 Sonnet 5.5 及以上 ID 设置 `true`。 | 总是思考的模型（例如某些 Claude 和 GLM 模型）。在 Claude 上，LiteLLM 会省略 `thinking.type: "disabled"` 并记录警告。在 GLM 上，LiteLLM 会以 `low` 力度保持 thinking 开启。在设置了 `supports_between_tools_thinking: true` 的 Claude 模型上，LiteLLM 会发送 `thinking.type: "between_tools"` 代替 `thinking.type: "disabled"` 和 `reasoning_effort: "none"`。在所有其他 Claude 模型上，`reasoning_effort: "none"` 会得到 400，或在 `drop_params` 下被丢弃。 <SinceVersion v="1.114.0" /> 第一个 1.114.0 RC 就包含它；在 1.108 LTS 线上，v1.108.24 是第一个包含它的版本。 |
| `thinking_on_by_default` | `true`, `false` | 关闭，除非显式请求，或在 `thinking_always_on` 为 `true` 时开启。有一条回退规则为没有成本表条目的 Claude 5 及以上 ID 设置 `true`。 | 请求未说明时也会"思考"的 Claude 模型。在这些模型上，`reasoning_effort: "none"` 会发送 `thinking.type: "disabled"`，除非 `thinking_always_on` 也为 `true`。 |
| `supports_between_tools_thinking` | `true`, `false` | 不支持，因此总是思考的模型会遵循 `thinking_always_on` 行。有一条回退规则会在没有成本表条目时为 Claude Sonnet 5.5 及以上设置 `true`。 | 总是思考且接受 `thinking.type: "between_tools"` 的 Claude 模型。在每条把请求映射到 Anthropic thinking 设置的路由上，LiteLLM 都会发送 `between_tools` 代替 `reasoning_effort: "none"` 和 `thinking.type: "disabled"`；受支持列表会包含 `none`，除非 `supports_none_reasoning_effort` 为 `false`。没有成本表条目的 Sonnet 5.5 及以上 ID 会从 `supports_xhigh_reasoning_effort` 行中的回退规则得到该标志的 `false`，因此它们的列表不含 `none`，尽管 `none` 请求实际上可以工作。 <SinceVersion v="1.114.0" /> 第一个 1.114.0 RC 就包含它；在 1.108 LTS 线上，v1.108.24 是第一个包含它的版本。 |
| `supports_output_config` | `true`, `false` | 由各档位标志决定 | 接受 `output_config.effort` 的 Claude 模型。 |
| `supports_anthropic_thinking_payload` | `true`, `false` | `false` | 一种 Databricks 模型，LiteLLM 会把 `reasoning_effort` 转换为 Anthropic `thinking` 对象而不是简单透传。Databricks 的 Claude 模型因名称原因正是这种情况，所以该字段对其他模型（例如 Databricks Gemini）才有意义。请求中的 `thinking` 对象无论哪种情况都会透传。 |
| `bedrock_output_config_effort_ceiling` | `low`, `medium`, `high`, `xhigh`, `max` | 无上限 | Bedrock 为该模型提供的最大力度。LiteLLM 会把更高的力度截断到该上限。在此场景下 LiteLLM 把 `max` 排在 `xhigh` 之下，所以上限为 `xhigh` 时 `max` 可以通过，上限为 `max` 时 `xhigh` 会被降到 `max`。 |

### 受支持的推理力度列表

`GET /model_group/info` 为每个模型组返回 `supported_reasoning_efforts`，客户端据此只显示模型真正接受的档位。

```bash
curl http://localhost:4000/model_group/info -H "Authorization: Bearer $LITELLM_API_KEY"
```

```json keep-model-ids
{
  "data": [
    {
      "model_group": "gpt-6.2-sol",
      "supported_reasoning_efforts": ["low", "medium", "high", "xhigh", "max"]
    },
    {
      "model_group": "gemini-3.8-flash",
      "supported_reasoning_efforts": ["none", "low", "medium", "high"]
    }
  ]
}
```

LiteLLM 按以下顺序为每个部署构建该列表。`supports_reasoning: false` 给出空列表。既不设置 `supports_reasoning: true` 也不设置任何档位标志的条目，在成本表描述了该部署时给出空列表，未描述时给出 `null`。自己的 `model_info` 设置了 `mode` 的部署被视为成本表未描述，因此那里的非推理模型会返回 `null`，整个模型组会显示 `null`。否则，如果有 `reasoning_effort_levels` 列表，就按 `none` 到 `max` 排序返回并丢弃未知值。如果没有这样的列表，LiteLLM 从 `medium` 和 `high` 出发，除非对应标志为 `false`，否则加入 `none`、`minimal` 和 `low`，并且只在标志为 `true` 时加入 `xhigh` 和 `max`。在 Azure GPT-5 条目上，只有 `supports_none_reasoning_effort` 为 `true` 时才加入 `none`。在 Anthropic、Azure AI、Bedrock、Bedrock Mantle、Databricks 或 Vertex AI 上，设置了 `thinking_always_on: true` 且没有 `supports_between_tools_thinking: true` 的条目也是同样的处理（不过当该标志为 `true` 时，请求仍会拒绝 `none`）。`supports_medium_reasoning_effort` 和 `supports_high_reasoning_effort` 对列表没有影响。在上面的例子中，`gemini-3.8-flash` 设置了 `supports_minimal_reasoning_effort: false`，因此省略了 `minimal`。设置了 `supports_reasoning: true` 但没有档位标志也没有 `reasoning_effort_levels` 的条目会得到 `null`（LiteLLM 无从判断）。没有成本表条目的 Claude 5 及以上版本会从回退规则获得各档位标志（见 `xhigh` 和 `none` 行），因此会被包含。要为这类模型得到列表，请在条目或部署的 `model_info` 上设置 `reasoning_effort_levels`。包含多个部署的模型组只会列出每个部署都接受的档位。如果组内任何部署返回 `null`，整个组都会显示 `null`。

## 消息、工具与结构化输出

| 字段 | 缺省时 | 含义 |
|---|---|---|
| `supports_system_messages` | 报告为 `false`，Claude 条目则通过回退规则报告为 `true`。Gemini 和 Vertex AI Gemini 会把系统提示词合并进第一条用户消息。OpenAI 的 o-series 模型的系统消息会作为用户消息发送，其他模型不受影响。 | 接受 `system` 角色消息。 |
| `supports_mid_conversation_system` | 在 Anthropic 路由以及 LiteLLM 发往其他提供商的 `/v1/messages` 请求上不支持。一条回退规则会让 Claude 4.8 及以上版本使用 `true`。OpenAI 兼容和托管 vLLM 路由上的对话补全和 `/v1/responses` 请求会视为支持（唯一例外是 Fireworks AI 的 `/v1/responses`）。除非部署的 `model_info` 或 LiteLLM 自带的成本表设置了 `true`，否则它会把开头的系统消息以及后续的 developer 消息移入 `instructions`，仅靠自定义成本表或 `register_model()` 给出的 `true` 并不够。 | 接受位于开头系统块之后的 `system` 消息。如果模型不接受，LiteLLM 会在发送前改写后续的系统消息。 |
| `supports_assistant_prefill` | 报告为 `false`，Claude 条目则通过回退规则报告为 `true`。路由器的续写回退（continuation fallback）随后会把该模型视为不支持。Bedrock Converse 和 Responses 桥接只在 `false` 的情况下修改请求 | 可以从预填充的最终助手消息继续。 |
| `supports_function_calling` | 报告为 `false`，Fireworks AI 上报告为 `true`，Claude 条目则通过回退规则报告为 `true`。届时一些集成会拒绝 `tools` 或直接忽略它们（例如 OpenAI o-series 以及 Bedrock Converse 对它未列出的模型家族），而 together_ai 仍会发送 | 接受 `tools`。 |
| `supports_tool_choice` | 报告为 `false`，Claude 条目则通过回退规则报告为 `true`。Bedrock Converse、Cohere、Fireworks AI、Azure AI 和 OpenAI GPT-5 chat 都会对 `tool_choice` 返回 400，或在 `drop_params` 下丢弃。所有其他提供商仍会透传。 | 接受 `tool_choice`。 |
| `supports_parallel_function_calling` | `false`（Claude 条目则通过回退规则为 `true`） | 可以在单轮中返回多个工具调用。 |
| `supports_forced_tool_use` | 允许 | `false` 表示一个会拒绝强制工具的 `tool_choice` 的 Claude 模型。只从成本表条目读取，不从某个部署的 `model_info` 读取。 |
| `supports_tool_search` | `false`，但有一条回退规则会让 Anthropic、Azure AI、Bedrock 和 Vertex AI 上的 Claude 4.5 及以上版本使用 `true` | 支持提供商侧对延迟工具（deferred tools）的工具搜索。 |
| `supports_search_tool` | 由部署提供商决定 | 仅与部署 `model_info` 相关。Codex 模型目录中是否包含该模型对应的 Codex `tool_search`？ |
| `supports_computer_use` | `false` | 支持计算机使用工具。 |
| `supports_web_search` | 报告为 `false`（xAI 上的 `litellm.supports_web_search()` 除外，它返回 `True`）。Groq（其 compound 模型除外）和 Perplexity 都会以 400 拒绝 `web_search_options`，或直接在 `drop_params` 下丢弃。路由器仍会把带网页搜索工具的请求发送到部署。 | 支持提供商内置的网页搜索。对于 `tools` 中带网页搜索工具的请求，路由器会跳过自己 `model_info` 设为 `false` 的部署；如果因此没有部署可用，则返回 429。成本表中的 `false` 仅用于报告，从不影响路由。 |
| `supports_url_context` | `false` | 支持 Gemini 的 URL 上下文工具。 |
| `supports_search_tools_with_functions` | `false` | 在单个请求中同时接受内置搜索工具和函数工具的 Gemini 模型。只从成本表条目读取，不从部署的 `model_info` 读取。 |
| `supports_response_schema` | 报告为 `false`（Fireworks AI、Databricks、Predibase、LM Studio 和 Nebius 上总是 `true` 的情形除外），Claude 条目则通过回退规则报告为 `true`。Groq、Z.AI、Gemini 和 Vertex AI 都会通过工具调用或提示词传递 schema，而 together_ai 仍会传递 `response_format` | 接受 `response_format` 中的 JSON schema |
| `supports_native_structured_output` | 由提供商集成决定 | 提供商自行强制执行 schema，因此 LiteLLM 不会回退到工具调用。 |
| `supports_sampling_params` | 接受（但 LiteLLM 已知会拒绝采样参数的那几个 Claude 模型除外，它们仍会被拒绝） | `false` 表示一个会拒绝 `top_p`、`top_k` 和非默认 `temperature` 的模型。在 Gemini 上，包含 `temperature`、`top_p` 或 `top_k` 的请求会得到 400，或在 `drop_params` 下被丢弃。 |
| `supports_logprobs` | 接受 | `false` 表示一个会拒绝 `logprobs` 的模型。只从成本表条目读取，不从某个部署的 `model_info` 读取。 |
| `supports_logit_bias` | 接受 | `false` 表示一个会拒绝 `logit_bias` 的模型，因此 Bedrock 的 OpenAI 兼容对话补全路径会对它返回 400，或在 `drop_params` 下丢弃。没有该标志时，GPT-OSS 也按同样方式处理。没有其他路径会读取它。只从成本表条目读取，不从某个部署的 `model_info` 读取。 <SinceVersion v="1.114.0" /> |
| `supports_stop_sequences` | 会发送，但 Grok 以及 Bedrock 上的 GPT 5.6 及以上版本除外——LiteLLM 会不做报错地直接从请求中省略 `stop`。 | `false` 表示一个会拒绝停止序列的模型。这意味着 Bedrock Converse 和 Bedrock OpenAI 兼容对话补全路径会对 `stop` 返回 400，或在 `drop_params` 下丢弃。没有其他路径会读取它。只从成本表条目读取，不从某个部署的 `model_info` 读取。 <SinceVersion v="1.115.0" /> |
| `supports_native_streaming` | 原生流式（o3 以外的 Azure o-series chat 模型，以及 `/v1/responses` 上没有成本表条目的模型除外） | 只在 OpenAI 风格提供商的 `/v1/responses` 和 Azure o-series chat 上读取。为 `false` 时，LiteLLM 会以非流式方式调用，然后把响应以流的形式重新发送。为 `true` 时，会为 Azure o-series 重新启用原生流式。 |

## 输入与输出类型

| 字段 | 缺省时 | 含义 |
|---|---|---|
| `supports_vision` | 报告为 `false`，Claude 条目则通过回退规则报告为 `true`。图像仍会发送（DeepSeek 除外，它只发送文本） | 接受图像输入。对包含图像的请求，路由器可以跳过设为 `false` 的部署。 |
| `supports_pdf_input` | 报告为 `false`，Claude 条目则通过回退规则报告为 `true`。PDF 仍会发送（但注意：`azure_ai` 会在 `drop_params` 下丢弃它们，Ollama 会以 400 拒绝或在 `drop_params` 下丢弃，除非部署自己的 `model_info` 设为 `true`，无论成本表怎么说）。Fireworks AI chat 会以 400 拒绝每一个 `file` 内容块（即使在 `drop_params` 和 `true` 之下也是如此）。其他地方只有 `false` 会得到 400，或在 `drop_params` 下丢弃 PDF | 接受 PDF 输入。 |
| `supports_audio_input` | `false`。在 `drop_params` 下，LiteLLM 会把它发往 Responses API 的对话补全请求中的音频剔除。包含音频的 Decisions 请求会得到 400，或在 `drop_params` 下剔除音频 | 接受音频输入。 |
| `supports_video_input` | `false`。带视频的 Decisions 请求会得到 400，或在 `drop_params` 下丢失视频 | 接受视频输入。 |
| `supports_audio_output` | `false` | 可以返回音频。 |
| `supports_embedding_image_input` | `false` | 接受图像的嵌入模型。 |
| `supports_embedding_dimensions` | `false` | 接受 `dimensions`（LiteLLM 以 `output_dimension` 发送）的 Mistral 嵌入模型。没有 `true` 时，在 `mistral/` 路由上带 `dimensions` 的请求会得到 400，或参数直接在 `drop_params` 下被丢弃。 <SinceVersion v="1.115.0" /> |
| `supports_image_size` | `true`，Gemini 2.5 Flash 模型除外 | 接受图像尺寸的 Gemini 图像模型。 |
| `supports_part_media_resolution` | Gemini 3 及更新版本为 `true` | 会为每个内容块接受媒体分辨率的 Gemini 模型。 |
| `supports_media_in_tool_response` | Gemini 3 及更新版本为 `true` | 会接受图像或文件作为工具结果一部分的 Gemini 模型。 |
| `supported_audio_formats` | 不是 Lyria 模型时 | `mp3`、`wav` 的列表。输出格式即 Vertex AI Lyria 模型返回的格式。与 `vertex_ai_audio_api` 结合使用。不在列表中的 `response_format` 会得到 400，或在 `drop_params` 下被丢弃。 |
| `supports_speech_metadata` | Gemini TTS 模型接受它，LiteLLM 会在 `drop_params` 下为它们丢弃。其他模型得到 400，或在 `drop_params` 下丢弃元数据。 | 为每个文本块接受说话风格和说话人的 Gemini 或 Vertex AI TTS 模型。LiteLLM 会把对话文本块的 `speech_metadata` 和 `/v1/audio/speech` 请求的 `instructions` 作为 `speechMetadata` 发送。`false` 会得到 400，或在 `drop_params` 下丢弃元数据。 <SinceVersion v="1.114.0" /> |

一些已发布的条目仍保留旧的 `supports_image_input` 和 `supports_multimodal` 键，但 LiteLLM 不读取这两个键。

## 提示词缓存

[提示词缓存](../completion/prompt_caching)通过示例展示了 `supports_prompt_caching`、各断点标志以及 `supports_bedrock_converse_cache_point`。

| 字段 | 取值 | 含义 |
|---|---|---|
| `supports_prompt_caching` | `true`, `false` | 模型会缓存提示词前缀。 |
| `prompt_cache_min_tokens` | integer | 模型会缓存的最小前缀长度。未设置时，LiteLLM 默认为 1024。`MINIMUM_PROMPT_CACHE_TOKEN_COUNT` 是可以按模型覆盖它的环境变量。 |
| `supports_openai_prompt_cache_breakpoint` | `true`, `false` | 会接受 OpenAI 显式的 `prompt_cache_breakpoint` 标记。该字段不存在时，LiteLLM 会读取 `supports_prompt_cache_breakpoint`。 |
| `supports_prompt_cache_breakpoint` | `true`, `false` | `supports_openai_prompt_cache_breakpoint` 的旧名称，在该字段缺省时仍会被读取。 |
| `supports_bedrock_converse_cache_point` | `true`, `false` | Bedrock Converse 请求是否带有 `cachePoint` 块。LiteLLM 读取它的优先级高于 `supports_prompt_caching`。Bedrock 上的 OpenAI 模型永远不会得到这些块。没有成本表条目的模型会得到 Anthropic 风格的 `cache_control`；但对于 OpenAI 的 `prompt_cache_breakpoint` 标记，只有 Claude 和 Nova 模型会得到，除非条目明确设置 `true`。在 LiteLLM 为 Bedrock 转换的 `/v1/responses` 请求上，没有成本表条目的模型会在 `drop_params` 下丢失其缓存标记。 |
| `supports_bedrock_tool_cache_point` | `true`, `false` | Bedrock Converse 请求可能会在其工具之后放置一个 `cachePoint`。为 `false` 时，LiteLLM 会丢弃工具的 `cache_control` 以及任何带 `location: tool_config` 的 `cache_control_injection_points` 条目，而不是发送一个。标志缺省时，除 Amazon Nova 外所有模型的取值都是 `true`。部署的 `model_info` 会被优先读取。工具缓存点还要求模型本身接受缓存点（见 `supports_bedrock_converse_cache_point`）。 <SinceVersion v="1.114.0" /> |
| `supports_explicit_context_caching` | `true`, `false` | `false` 表示一个只做隐式缓存的 Gemini 或 Vertex AI 模型，因此 LiteLLM 不会为它创建 `cachedContents` 缓存。只从成本表条目读取，不从部署的 `model_info` 读取。 <SinceVersion v="1.113.0" /> 第一个 1.113.0 RC 就包含它；在 1.108 LTS 线上，v1.108.22 是第一个读取它的版本。 |
| `supports_thinking_cache_preservation` | `true`, `false` | 缓存前缀可以包含 thinking 块的 Claude 模型。 |

## 提供商专属字段

| 字段 | 取值 | 含义 |
|---|---|---|
| `bedrock_converse_supports_strict_tools` | `false` | Bedrock 会拒绝这个 Claude 模型上工具的 `strict`，因此 LiteLLM 直接省略它。 |
| `supports_tool_schema_defs` | `true`, `false` | 在工具 schema 中保留 `$defs` 的 Bedrock Converse 模型。Claude 默认为 `true`，其他模型默认为 `false`。为 `false` 时，LiteLLM 会内联每一个 `$ref`。只从成本表条目读取，不从部署的 `model_info` 读取。 |
| `supports_regex_lookaround` | `true`, `false` | 为 `false` 时，LiteLLM 会在 Bedrock Converse 上从工具 schema 模式中剥离前瞻和后顾断言。LiteLLM 不认识的模型按 `false` 处理。 |
| `supports_parallel_tool_use_config` | `true` | 使用并行工具使用设置的 Bedrock Converse 模型。只从成本表条目读取，不从某个部署的 `model_info` 读取。 |
| `supports_bedrock_converse_tool_result_images` | `false` | Bedrock 不接受嵌套在工具结果里的图像，因此 LiteLLM 会把图像与结果并排放置。只从成本表条目读取，不从部署的 `model_info` 读取。 |
| `supports_bedrock_native_structured_output` | `true`, `false` | `true` 为 `output_config.format` 以及 thinking 请求的 `response_format` 开启 Bedrock 原生结构化输出。`false` 关闭它（即使设置了 `supports_bedrock_native_structured_output_by_default`）。 |
| `supports_bedrock_native_structured_output_by_default` | `true` | 无需显式启用即可使用 Bedrock 的原生结构化输出。 |
| `bedrock_supports_native_structured_output_by_default_v2` | `true`, `false` | <SinceVersion v="1.117.0" /> 与 `supports_bedrock_native_structured_output_by_default` 含义相同，两者都设置时由该字段优先。LiteLLM 自带的成本表会设置它，更早的版本会忽略它。 |
| `supports_bedrock_runtime_chat_completions_response_format`, `supports_bedrock_runtime_chat_completions_tools_with_reasoning` | `true` | 在 Bedrock 的 OpenAI 兼容对话补全路径上，带 JSON schema `response_format` 的请求只有第一个标志为 `true` 时才留在该路径上。带工具的请求只有在第二个标志为 `true` 或 `reasoning_effort` 恰好为 `"none"` 时才留在该路径上（因此不带 `reasoning_effort` 的工具请求会回退到 Converse）。`json_object` 的 `response_format` 总是回退到 Converse。这些标志并不选择路径；`chat_completions/` 模型前缀才是选择依据，当 Grok 和 GPT 5.6 及以上条目的 `supported_endpoints` 含有 `/v1/chat/completions` 时也是如此。只从成本表条目读取，不从部署的 `model_info` 读取。 |
| `supports_bedrock_runtime_chat_completions_inline_reasoning` | `true` | 对话补全路由会在 `<reasoning>` 块中内联返回推理内容，LiteLLM 随后将其拆分出来。只从成本表条目读取，不从部署的 `model_info` 读取。 |
| `supports_bedrock_chat_completions_minimal_reasoning_effort` | `true` | 即使条目的 `supports_minimal_reasoning_effort` 为 `false`，Bedrock 的 OpenAI 兼容对话补全路径也会为该模型接受 `reasoning_effort: "minimal"`——不过仅这一点仍足以让 Converse 拒绝它。没有该标志时，会对 `minimal` 返回 400，或在 `drop_params` 下丢弃。LiteLLM 会在其他所有层级读取同名标志（例如 `supports_bedrock_chat_completions_none_reasoning_effort`）。只从成本表条目读取，不从某个部署的 `model_info` 读取。 <SinceVersion v="1.115.0" /> |
| `supports_bedrock_converse_reasoning_effort_block` | `true` | Bedrock Converse 以 `additionalModelRequestFields.reasoning.effort` 发送模型力度，而不是像 Anthropic 那样使用 `thinking`。如果请求中没有 `reasoning_effort`，LiteLLM 也会把 `thinking` 和 `output_config.effort` 映射到该字段。通过 `supports_<level>_reasoning_effort: false` 关闭的档位会得到 400，或在 `drop_params` 下被丢弃；`none` 到 `max` 之外的档位会得到一个列出模型所支持档位的 400。Bedrock 上的 OpenAI GPT 模型在没有该标志时也会以相同方式发送 `reasoning_effort`。只从成本表条目读取，不从部署的 `model_info` 读取。 <SinceVersion v="1.115.0" /> |
| `bedrock_invoke_takes_openai_chat_body` | `true`, `false` | 在 Bedrock Invoke 上：`true` 把请求作为 OpenAI 对话补全体发送，并按 OpenAI 分块读取流。`false` 保留提供商自己的 Invoke 体。缺省时，Qwen 和 Mistral 模型得到 OpenAI 体（较老的接受 prompt 的 Mistral 模型除外：Mistral 7B Instruct、Mixtral 8x7B、Mistral Small 2402、Mistral Large 2402 和 2407、Pixtral Large 2502）。Anthropic、Amazon、Cohere、AI21 和 TwelveLabs 模型总是使用自己的体。只从成本表条目读取，不从某个部署的 `model_info` 读取。 <SinceVersion v="1.114.0" /> |
| `supports_bedrock_invoke_messages`, `supports_bedrock_invoke_prompt` | `true`, `false` | 没有得到 OpenAI 体时，Bedrock Invoke Mistral 模型接受哪种体。LiteLLM 会发送 `messages` 体，除非第一个标志为 `false` 或注册了自定义提示词模板——那时它会发送 `prompt`。第二个标志为 `true` 的模型在对话以不带 `prefix: true` 的助手轮结束，或角色顺序会被 `messages` 体拒绝时，也会得到 `prompt`。当已加载的条目两个标志都没有时，LiteLLM 会从 LiteLLM 自带的成本表中同时读取两者。只从成本表条目读取，不从某个部署的 `model_info` 读取。 <SinceVersion v="1.114.0" /> |
| `supports_all_json_schema_keywords` | `true`, `false` | 接受所有 JSON schema 关键字的 Bedrock Mantle 模型。只有 Gemma 4 默认为 `false`。为 `false` 时，LiteLLM 会从 schema 中丢弃诸如 `propertyNames` 和 `if` 的关键字。 |
| `use_openai_responses_path` | `true` | 在 `openai/v1` 路径下提供服务的 Bedrock Mantle 模型。 |
| `supports_per_turn_control` | `true`, `false` | 接受逐轮控制 beta 的 Bedrock Invoke Claude 模型。在 `/v1/messages` 上，除非为 `true`，否则 LiteLLM 会丢弃该 beta。在 `/chat/completions` 上，客户端的 beta 头会直接透传。有一条回退规则会为 Bedrock 上的 Claude 4.5 及以上版本设置 `true`。 |
| `supports_thinking_token_count` | `true`, `false` | 接受 thinking token count beta（它会把 `estimated_tokens` 加入流式思考内容）的 Bedrock 上的 Claude 模型（Invoke 或 Bedrock Mantle `/v1/messages`）。除非为 `true`，否则 LiteLLM 会丢弃该 beta。部署 `model_info` 优先于成本表。有一条回退规则会为 Bedrock 上的 Claude 4.5 及以上版本设置 `true`。 <SinceVersion v="1.117.0" /> |
| `supports_per_turn_effort` | `true`, `false` | 该 Claude 模型会接受 `messages` 中 `role: system` 消息上的 `output_config`，Claude Code 正是这样为单轮设置力度的。在 `drop_params` 下，除非标志为 `true` 且某个活跃 beta 解锁了它，否则 LiteLLM 会移除该 `output_config`。它还会丢弃最终没有任何内容的系统消息。没有 `drop_params` 时，请求会按原样发出。部署 `model_info` 优先于成本表。有一条回退规则会为 Anthropic、Azure AI、Bedrock 和 Vertex AI 上的 Claude 5.1 及以上版本设置 `true`。 <SinceVersion v="1.114.0" /> |
| `supports_server_side_fallback` | `true`, `false` | Bedrock Invoke `/v1/messages` 或 Databricks 上接受服务端回退 beta 的 Claude 模型。不接受时，LiteLLM 会在 `drop_params` 下丢弃该 beta。有一条回退规则为 Bedrock、Bedrock Mantle 和 Databricks 上的 Claude 4.5 及以上版本设为 `true`。 |
| `supports_anthropic_compaction` | `true` | 支持 Anthropic 上下文压缩（context compaction）的 Claude 模型。只在路由器正在对 `anthropic` 或 `openai` 部署压缩上下文时读取（从同名模型的 `anthropic` 条目读取）。 |
| `supports_speed` | `true` | 使用 `speed` 参数的 `anthropic` 提供商上的 Claude 模型。只从成本表条目读取（不从部署的 `model_info`）。没有它时——以及在 Bedrock、Vertex AI 和 Azure 上总是如此——带 `speed` 的请求会得到 400，或参数在 `drop_params` 下被丢弃。 |
| `supports_fast_mode` | `true` | 显示在 `/model_group/info` 上，当组内每个部署都是设置了它的 `anthropic` 模型时为 `true`。没有请求路径会读取它。只从成本表条目读取（不从部署的 `model_info`）。 |
| `supports_continuation` | `true` | 支持长解码续写（long decode continuation）的 Gemini 模型。由 `litellm.supports_continuation()`、`/model/info` 和 `/model_group/info` 返回。没有请求路径会读取它。 |
| `uses_embed_content` | `true` | Vertex AI 路由通过 `embedContent` 调用的 Gemini 嵌入模型。`gemini/` 路由不读取它。 |
| `gemini_native_audio`, `gemini_audio_only_live` | `true` | 原生产出音频或只产出音频的 Gemini Live 模型。只从成本表条目读取（不从部署的 `model_info`）。 |
| `gemini_supports_function_call_id`, `gemini_supports_penalty_parameters`, `gemini_uses_thinking_level`, `gemini_supports_integer_enums`, `gemini_requires_thought_signature`, `gemini_uses_v1alpha_api`, `gemini_supports_response_json_schema` | `true`, `false` | <SinceVersion v="1.114.2" /> 按版本门控的 Gemini 请求行为标志，读取时先查成本表条目再回退到模型名称。`gemini_supports_function_call_id` 会在 `function_call` 和 `function_response` 部分转发 `id`，`gemini_supports_penalty_parameters` 启用 `frequency_penalty` 和 `presence_penalty`（对 Gemini 3 及更新版本默认为 `false`），`gemini_uses_thinking_level` 把推理映射为 `thinkingLevel` 而不是 `thinkingBudget`，`gemini_supports_integer_enums` 在工具和响应 schema 中发送整数枚举，`gemini_requires_thought_signature` 把 thought signature 附加到工具调用上，`gemini_uses_v1alpha_api` 选择 Google AI Studio 的 `v1alpha` 而不是 `v1beta`，`gemini_supports_response_json_schema` 发送 `responseJsonSchema` 而不是 OpenAPI 的 `responseSchema`（回退规则：`gemini_supports_response_json_schema` 按名称回退到 Gemini 2.0 及更新版本，其余六个回退到 Gemini 3 及更新版本）。只从成本表条目读取（先读带提供商前缀的行，再读裸行），不从部署的 `model_info` 读取。别名不会从其目标行继承这些标志，而从内置行播种出来的自定义 `register_model()` 行会带上该行的 `gemini_*` 标志。 |
| `vertex_ai_audio_api` | `lyria_predict`, `lyria_interactions` | Lyria 模型通过哪个 Vertex AI API 被调用。 |
| `audio_transcription_config` | `azure_speech` | 把转写模型路由到 Azure Speech。只从成本表条目读取，不从部署的 `model_info` 读取。 |
| `supports_continuous_language_detection` | `true` | 执行持续语言检测而非一次性检测的 Zoom Scribe 模型。未设置 `language` 和 `language_detection` 且未开启 `text_polishing` 的请求会让 Scribe 执行持续检测。只从成本表条目读取，不从部署的 `model_info` 读取。 <SinceVersion v="1.114.0" /> |
| `supports_box_questions` | `true` | 接受 box questions 的 Decisions 模型。 |
| `provider_specific_entry` | object | 每个提供商自己的取值，例如价格乘数或请求形状提示。共享成本代码会把区域键（例如 `us`）和 `fast` 读取为 Token 成本乘数。其他键属于某个提供商集成。 |

## Token 计数

| 字段 | 取值 | 含义 |
|---|---|---|
| `token_count_model` | `{"model": ..., "region": ..., "litellm_provider": "bedrock" or "bedrock_mantle"}` | 代理的 Token 计数端点通过 count API 调用的 Bedrock 模型。`/utils/token_counter` 只在与 `call_endpoint=true` 一起使用时才会用到它。 |
| `token_count_tokenizer` | `kimi_k3` | 用于计数的具名本地分词器。部署 `model_info` 上的取值会被复制到共享模型条目上，因此该模型的所有部署都会使用它。 |
| `token_count_tool_template` | `grok-4.1`, `grok-4.3` | LiteLLM 在本地统计请求中工具定义时使用的对话模板。它会替换 LiteLLM 本来根据模型名称选定的模板，适用于部分 DeepSeek、Qwen 3.5 和 Grok 4 模型。LiteLLM 会按模型名称以及 `xai/<model>` 查找它。只从成本表条目读取（不从部署的 `model_info`）。 <SinceVersion v="1.114.0" /> |
| `token_count_framing`, `token_count_tool_framing` | integer | 提供商加到对话补全提示词上的 Token 数（仅用于本地计数）。请求带工具时，`token_count_tool_framing` 取代 `token_count_framing`。部署 `model_info` 上的 framing 字段会替换成本表中该字段的值以及所有回退到它的字段，对 `token_count_framing` 而言就是替换全部字段。 |
| `token_count_responses_framing`, `token_count_responses_tool_framing` | integer | `/v1/responses` 上相同的开销。开销缺省时，带工具的请求先使用 `token_count_tool_framing`，再使用 `token_count_framing`；不带工具的请求使用 `token_count_framing`。 |

## 定价修饰字段

它们影响价格字段的应用方式。价格字段本身见[模型成本表](./model_cost_map)。

| 字段 | 取值 | 含义 |
|---|---|---|
| `tiered_pricing` | list of objects each with a token range, or `max_results_range` for search providers, and its own rates | 随提示词规模（对搜索提供商则是结果数量）变化的费率。 |
| `off_peak_pricing` | object with `hours_utc`, `windows` (each with `hours_utc` and optional `weekdays`), or both, plus optional `weekday_timezone` and rate fields | 指定 UTC 时间窗口内（可选仅限某些星期几）的折扣费率。它省略的费率会回退到标准费率。 |
| `scheduled_pricing` | list of objects each with `effective_at` (a date/time to the second ending in `Z` or a UTC offset such as `+02:00`; a bare date without a time is refused by the schema check and skipped at runtime), an optional `source` and the price fields which vary | 提前公布的调价。LiteLLM 每小时（UTC）会把每个 `effective_at` 已过期的条目的价格写入该条目。`effective_at` 较晚的条目获胜（与它在列表中的位置无关），`null` 会移除一个价格。LiteLLM 会跳过无法解析的 `effective_at`。由 `register_model()` 设置的价格会被保留，除非 `register_model()` 也设置了排期。在部署的 `model_info` 中，只有当部署自己也设置了价格时，排期才会改变花费（否则 LiteLLM 会按共享条目计费）。见[添加模型定价](../provider_registration/add_model_pricing#%E7%A4%BA%E4%BE%8B)。 <SinceVersion v="1.114.0" /> |
| `search_context_cost_per_query` | object with `search_context_size_low`, `search_context_size_medium`, `search_context_size_high` | 按上下文大小计算的每次查询网页搜索价格。OpenAI、Azure 和 Bedrock 按请求的大小计费（默认 medium）。Anthropic、Gemini 和 Vertex AI 总是按 medium 计费。Perplexity 只按 `search_context_size_low` 计费，Groq 只按 `search_context_size_medium` 计费，xAI 按第一个设置的费率（在 medium、low 和 high 中）。未设置费率时，xAI 使用内置价格，Gemini 和 Vertex AI Gemini 按每次 grounded 请求 $0.035 计费（设置 `web_search_billing_unit: per_query` 时按每次查询计），其他提供商按 `0` 计费。 |
| `web_search_billing_unit` | `per_query`, `per_prompt` | Gemini 搜索接地（search grounding）按每次查询还是每次提示词计费。 |
| `search_free_requests` | `{"count": int, "period": "day" or "month", "shared_group": name}` | 每个周期内免费的 Gemini 和 Vertex AI grounding 请求数，由同一组中同一提供商的模型共享（因此 Gemini 和 Vertex AI 模型的计数是分开的）。默认关闭，需要设置 `litellm.apply_search_free_tier`，且需要 Redis。 |
| `regional_processing_uplift_multiplier_eu`, `regional_processing_uplift_multiplier_us` | number e.g. `1.1` | OpenAI 欧盟或美国数据驻留场景下所有 Token 成本的乘数。 |
| `fedramp_uplift_multiplier` | number | OpenAI FedRAMP 端点所有 Token 成本的乘数。 |
| `regional_endpoint_uplift_multiplier` | number | Vertex AI 区域端点所有 Token 成本的乘数。 |

## 仅部署字段

这些字段只出现在 `config.yaml` 中某个部署的 `model_info` 里，LiteLLM 不会从成本表读取它们。`reasoning_effort_rounding` 和 `supports_search_tool` 也是仅部署字段，它们的表格行见上文。

| 字段 | 取值 | 含义 |
|---|---|---|
| `base_model` | a cost map key (e.g. `azure/gpt-4o`) | 为部署定价并提供其上限和标志的成本表条目，取代 `litellm_params.model` 条目。它也可以放在 `litellm_params` 中。成本计算优先查看 `litellm_params` 的值，模型信息查找优先查看 `model_info` 的值，因此应放在其中一个位置。未设置时，名称不是成本表键的 Azure 部署会按 Azure 在响应中返回的模型名称计价，只有当该名称完全没有费率时才会计为 `0`。见[自定义定价](./custom_pricing#%E8%AE%BE%E7%BD%AE-base_model-%E4%BB%A5%E8%BF%BD%E8%B8%AA%E6%88%90%E6%9C%AC%E4%BE%8B%E5%A6%82-azure-%E9%83%A8%E7%BD%B2)。 |
| `pricing_provider` | a provider name, e.g. `anthropic` | 按该提供商的成本表条目为部署定价，而不是按实际调用的提供商。 |
| `enforce_supported_endpoints` | `true`, `false` | 为 `true` 时，`supported_endpoints` 列表中不含任何对话式路由的部署会从对话补全、补全、`/v1/messages`、`/v1/responses`、Gemini 和 interactions 调用中省略。如果没有部署剩下，请求会得到一个指明受支持端点的 400。列表包含任意对话式路由时，所有对话式路由都会放行，其他路由（例如 embeddings）从不检查。见[模型管理](./model_management#%E6%8B%92%E7%BB%9D%E5%AF%B9%E9%9D%9E%E5%AF%B9%E8%AF%9D%E6%A8%A1%E5%9E%8B%E7%9A%84%E5%AF%B9%E8%AF%9D%E8%B0%83%E7%94%A8)。 |
| `access_windows` | list of objects with `start` and `end` local times, an IANA `timezone` and `team_ids` | 在每日时间窗口内把部署预留给列出的团队。来自其他团队或无团队密钥的请求会转到组内其他部署，若没有可用部署则得到 400。LiteLLM 不会加载无效的窗口。见[模型访问](./model_access#%E5%9C%A8%E6%97%B6%E9%97%B4%E7%AA%97%E5%8F%A3%E5%86%85%E4%B8%BA%E5%9B%A2%E9%98%9F%E9%A2%84%E7%95%99%E9%83%A8%E7%BD%B2)。 |
| `access_groups` | list of names | 该部署所属的[模型访问组](./model_access_groups)。只通过组授权的密钥只会被路由到该组的部署。 |
| `blocked` | `true`, `false` | `true` 会暂停该部署，路由器直接跳过它。所有部署都被暂停的组会返回 429。 |
| `supported_environments` | list of `development`, `staging`, `production` | 只有当 `LITELLM_ENVIRONMENT` 环境变量指定列表中的某个环境时，部署才会加载。该变量未设置时 LiteLLM 会抛出错误。 |
| `ptu_count`, `cost_per_ptu_per_hour`, `ptu_effective_from`, `ptu_effective_to`, `ptu_shares` | numbers, UTC timestamps and a map of team ID to PTUs | 把预置吞吐量按固定小时费率计费。带 `ptu_shares` 的部署只服务于列出的团队。见 [PTU 固定成本](./ptu_flat_cost)。 |
| `batch_enqueued_token_limit` | positive integer | 模型组的所有调用者可以从单个共享池中同时排队的批处理 Token 数。只有代理使用 Redis 时，worker 和 pod 才会共享该池。被 `disable_batch_input_file_rate_limiting` 或 `skip_batch_input_file_rate_limiting_for_providers` 跳过的批处理不计入。超出上限的批处理创建会得到 429。如果组内多个部署都设置了它，则取最小值。如果各团队在该组的 `model_batch_enqueued_token_limit` 值之和会超过池容量，LiteLLM 会返回 400，并对项目单独做同样的检查。 <SinceVersion v="1.114.0" /> |
| `allow_fail_open` | `true`, `false` | 如果 `!` 或 `&` 标签路由规则在组内没有部署，LiteLLM 会回退到默认标签的部署而不是报错。见[标签路由](./tag_routing#%E5%A4%B1%E8%B4%A5%E6%94%BE%E8%A1%8C%E5%9B%9E%E9%80%80allow_fail_open)。 |
| `enable_tag_filtering` | `true`, `false` | 为该模型组覆盖 `router_settings.enable_tag_filtering`。 |
| `max_embedding_batch_size` | positive integer | 对输入数超限的嵌入请求，路由器会跳过该部署；如果没有部署剩下，则返回 400。 |
| `encrypted_content_boundary` | text | 取值相同的部署可以互相重放对方的加密推理内容（例如同一个 OpenAI 组织的区域端点）。 |
| `internal_router_model` | `true` | 路由到该部署的调用，其花费日志行会带一个 `router_metadata` 块，包含请求的模型组和选定的模型。 |
| `custom_tokenizer` | object with `identifier`, `revision` and `auth_token` | 代理用于为该部署计数 Token 的 Hugging Face 分词器。三个键都是必需的，如果使用公开分词器，需要设置 `auth_token: null`。见[代理配置](./configs#%E8%AE%BE%E7%BD%AE%E8%87%AA%E5%AE%9A%E4%B9%89%E5%88%86%E8%AF%8D%E5%99%A8)。 |
| `litellm_routing_preferences` | object with `quality_tier` and optional `keywords` | 该部署为质量自动路由器服务的质量档位，以及会把消息直接路由到它的关键词。 |
| `disable_background_health_check`, `health_check_*` | 见[健康检查](./health#%E5%81%A5%E5%BA%B7%E6%A3%80%E6%9F%A5%E8%B0%83%E4%BC%98%E5%8F%82%E8%80%83) | 在后台健康检查中跳过该部署，或调整探测方式（例如超时、`max_tokens` 或语音）。 |

`display_name`、`discoverable`、`custom_tags` 和 `custom_metadata` 只影响模型的显示方式或在列表中的呈现。`tier` 实际上不会被读取。未设置 `id` 时 LiteLLM 会自动填充它，`db_model`、`created_at`、`created_by`、`updated_at`、`updated_by`、`team_id`、`team_public_model_name`、`access_via_team_ids` 和 `member_auto_router` 也由 LiteLLM 自动填充。

## 查看 LiteLLM 解析出的结果

`GET /model/info` 返回每个部署的 `model_info` 与 LiteLLM 为该模型查到的结果合并后的内容。`GET /model_group/info` 返回带 `supported_reasoning_efforts` 的模型组视图。在 SDK 中，`litellm.get_model_info(model="gpt-6.2-sol")` 返回单个模型的查找结果。

查找结果返回一组固定字段，因此本页的某些字段（例如 `supported_regions`、`supports_sampling_params`、`supports_logprobs` 和 `deprecation_date`）不会出现在其中。条目省略的标志显示为 `null`，并使 `litellm.supports_*()` 辅助函数返回 `False`，除非回退规则或提供商默认值填充了它（如[如何理解布尔标志](https://docs.litellm.ai/docs/proxy/model_cost_map_fields#how-to-read-a-boolean-flag)所述）。
