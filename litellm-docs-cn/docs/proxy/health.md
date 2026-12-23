---
keywords: [gateway health endpoints, health checks]
---

import Image from '@theme/IdealImage';

# 健康检查

代理（proxy）的健康状态有两类使用者。你的编排器（orchestrator，如 Kubernetes、负载均衡器、可用性监控）轮询轻量级探针端点，判断进程是否已启动、能否接收流量；而你作为运维者，则要确认每个已配置的 LLM 是否真能处理请求。本页对两者都会讲到。

## 探针端点

这些端点回答的是"网关进程是否已启动、能否处理流量"，全程不发起任何 LLM 调用。它们是代理在存活（liveness）与就绪（readiness）探测上的标准契约。

| 端点 | 认证 | 返回值 | 含义 |
|------|------|--------|------|
| `GET /health/liveliness` | none | `"I'm alive!"`（200）；优雅停机期间返回 `{"status": "shutting_down"}`（503） | 进程已启动，不检查任何依赖。`GET /health/liveness` 是 Kubernetes 拼法的别名；两个路由都真实存在 |
| `GET /health/readiness` | none | 就绪时返回 `{"status": "healthy", "db": ...}`（200）；配置的数据库不可达时返回 503，但配置了 `allow_requests_on_db_unavailable: true` 时除外 | 工作进程已就绪、可以接收流量。`db` 字段取值为 `"connected"`、`"disconnected"`，未配置数据库时为 `"Not connected"` |

借助 `db` 的取值，编排器可以区分健康的工作进程与已启动却连不上数据库的进程。数据库已配置但不可达时，readiness 会返回 503，pod 因此被移出轮换；配置了 `allow_requests_on_db_unavailable: true` 时除外。

默认的就绪响应刻意保持低细节，因此即使暴露给未经认证的探针也是安全的。要获取完整诊断信息（回调、缓存、版本），可以设置 `general_settings.allow_public_health_readiness_details: true` 来扩展 `/health/readiness` 本身，也可以调用需要认证的 `GET /health/readiness/details` 端点。

下面是跑在代理 4000 端口上的一组最小化 Kubernetes 探针：

```yaml
livenessProbe:
  httpGet:
    path: /health/liveliness
    port: 4000
readinessProbe:
  httpGet:
    path: /health/readiness
    port: 4000
```

完整的部署清单见[生产环境部署指南](./deploy.md)与[生产环境检查清单](./prod.md)。

## Admin UI 中的模型健康状态

要确认模型是否正常服务，首选入口是管理界面（Admin UI）。进入 Models + Endpoints 页面，打开 Health Status 标签页，点击 Run All Checks。每个模型会显示状态，失败时给出错误详情，以及最近一次检查与最近一次成功的时间。

<Image img={require('../../img/ui_health_status.png')} alt="Model Health Status tab showing a healthy model after Run All Checks" />

对应的 API 入口是 [`GET /health`](https://docs.litellm.ai/docs/proxy/health#model-health-from-the-api)。

## 通过 API 获取模型健康状态

`GET /health` 会把调用密钥可见的每一份部署标记为健康或不健康。除非开启了[后台健康检查](https://docs.litellm.ai/docs/proxy/health#background-health-checks)，每次调用都会向这些部署各发送一个真实的测试请求，因此每份部署都要消耗少量 token。对[自动路由](./auto_routing.md)部署发起的定向检查，还会向它路由到的每个模型各发一个测试请求。

```shell
curl 'http://0.0.0.0:4000/health' -H "Authorization: Bearer $LITELLM_API_KEY"
```

```json
{
    "healthy_endpoints": [
        {"model": "openai/{{openai_small}}", "model_id": "openai-small-1", "x-ratelimit-remaining-requests": "29999"}
    ],
    "unhealthy_endpoints": [
        {"model": "anthropic/{{anthropic}}", "model_id": "anthropic-1", "error": "litellm.AuthenticationError: ...", "exception_status": 401}
    ],
    "healthy_count": 1,
    "unhealthy_count": 1
}
```

该端点会把结果限定在调用密钥的可见范围内，对定向检查返回监控系统能直接处理的状态码，并且只返回一组固定的诊断字段。下文描述的是 v1.102.0 起的行为契约，以及 v1.109.0 起密钥可见的部署范围。

v1.84.0 至 v1.102.0 之间的版本已经会把结果限定在密钥的 `models` 列表内，并在定向调用没有健康部署时返回 503，但在几个方面仍有差异。密钥列表中的访问组不会被展开，因此只列了访问组的密钥会得到空列表；非管理员密钥还能看到其他团队的部署。超出密钥范围的 `?model_id=` 会被忽略，调用会以密钥自己的部署作答而不是返回 403。响应条目还会携带其他 `litellm_params` 取值（如 `max_tokens` 和 `cache`），而不是只有下文列出的字段。对非管理员密钥只移除 `api_base` 和 `api_version`，因此 `aws_bedrock_runtime_endpoint` 仍然可见，响应头为 `api_base and api_version are admin-only on this endpoint`。在 v1.84.0 上，密钥无法调用的 `?model=` 会返回 401 而非 403。

### 密钥能看到哪些部署

<SinceVersion v="1.109.0" />

代理管理员（即主密钥，或其用户具有 `proxy_admin` 或 `proxy_admin_viewer` 角色的密钥）能看到所有部署，除非管理员密钥自身带有 `models` 列表——此时以该列表为准。其他所有密钥只能看到没有被其他团队认领的部署，并且在这些部署里，只能看到用该密钥发起对话请求时真正够得着的那些。代理执行与对话请求相同的模型访问检查，因此密钥、其团队、其项目或其用户（无团队的密钥）身上的 `models` 限制都会收窄结果，且调用绝不会向密钥无法调用的部署发送测试请求。没有上述任何限制、或列表中含 `all-proxy-models` 的密钥，能看到所有未被其他团队认领的部署。开启后台健康检查时同样适用这一范围规则。

这些限制里的名称按对话请求的解读方式计算。访问组名称和 `all-team-models` 会展开为其中的模型；当某个模型名称下只有部分部署在密钥持有的访问组里时，密钥只能看到那部分部署。`openai/*` 这类通配条目覆盖密钥通过它可调用的所有部署，包括 `openai/*` 部署本身、名为 `openai/{{openai_small}}` 的部署，以及任何其他 `model_name` 的 `litellm_params.model` 匹配 `openai/*` 的部署。别名按其路由到的模型组计算，因此列表里只有某个 `model_group_alias` 名称的密钥，能看到该别名背后的部署。密钥所在组织上的 `models` 列表不会收窄结果，因为对话请求同样不检查它。

v1.109.0 之前的版本仅按密钥自身的 `models` 列表收窄结果。团队、用户、组织或项目层面的 `models` 限制既不影响非定向结果，也不影响那里的 `model_id` 检查，因此在没有后台健康检查时，这类密钥的非定向调用会向它无法调用的部署发送测试请求。在那些版本上，通配条目只匹配 `model_name` 字面上就是 `openai/*` 的部署；密钥的访问组只包含共享同一模型名称的两个部署之一时，密钥会同时看到两个。要在那些版本上限定密钥的可见范围，可以给它配置自己的 `models` 列表，团队密钥则可用 `all-team-models`。

### 检查单个模型

传入 `?model=<model_name>` 可检查该公开模型名称背后的所有部署。当没有部署使用该名称时，代理会改为将它与各部署的 `litellm_params.model` 匹配，因此管理员可以传入 `?model=openai/{{openai_small}}`。传入 `?model_id=<id>` 可检查具有该 `model_info.id` 的单个部署，这些 id 由 `GET /v1/model/info` 列出。两者同时传入时，以 `model_id` 选定部署，但 `model` 仍须通过密钥的模型访问检查。`model` 中传入别名（如 `model_group_alias` 名称）时，只要该密钥经由此别名发起的对话请求能够成功，就会检查其路由到的模型组的全部部署，即使密钥列表里只有目标名称也一样。对于只有通配路由才能服务的名称（如 `anthropic/*` 部署背后的 `anthropic/{{anthropic}}`），除"没有 `models` 列表的管理员密钥"之外的任何密钥都会检查该通配部署；这类管理员密钥匹配不到任何部署，会得到 503 和空列表，因此要改用 `?model_id=`，或直接用通配名称本身 `?model=anthropic/*` 来检查。v1.109.0 之前的版本对非管理员密钥会在两种情况下返回 403：别名只有目标在其列表中，以及名称只有通配路由能服务；在那些版本上请改查目标名称、`model_id` 或通配名称。

### 状态码

| 状态 | 触发条件 |
|------|----------|
| 200 | 任何非定向调用，即使所有部署都不健康 |
| 200 | 至少有一份部署健康的定向调用 |
| 503 | 没有健康部署的定向调用 |
| 403 | 目标超出密钥的范围 |
| 404 | 没有 `model_id` 对应的部署 |
| 401 | 密钥无效 |

503 响应携带正常的响应体，因此监控系统既能基于状态码告警，也仍能读取每条不健康条目。

403 与 404 的响应体有两种形态。密钥无法调用的 `model` 会被与对话请求相同的模型访问检查拒绝，此时响应体是标准错误对象 `{"error": {"type": "key_model_access_denied", ...}}`，或按拒绝它的限制给出对应类型，如 `team_model_access_denied`、`user_model_access_denied`、`project_model_access_denied`。超出密钥范围的 `model_id` 返回 `{"detail": {"error": "key not allowed to health-check model_id <id>"}}`；通过访问检查但在范围内匹配不到任何部署的 `model` 返回 `{"detail": {"error": "key not allowed to health-check model <name>"}}`。未知的 `model_id` 在任何范围检查之前就返回 404，响应体为 `{"detail": {"error": "Model with ID <id> not found"}}`。没有 `models` 列表的管理员密钥传入没有任何部署服务的 `model` 时，会得到 503 和空列表。

### 响应字段

每条条目都带有 `model_id`（部署的 `model_info.id`）和 `model`（探针调用的模型）。`model` 通常是部署的 `litellm_params.model`，但 `health_check_model` 或提供商路由（如模型字符串中的 Bedrock 区域）可能改变它，因此请用 `model_id` 把条目对应到部署。条目中的其他任何字段都来自下面这份清单，且只有当部署或其探针设置了它时才会出现：`custom_llm_provider`、`mode`、`base_model`、`aws_region_name`、`region_name`、`watsonx_region_name`、`vertex_project`、`vertex_location`、`tpm`、`rpm`、`error`、`raw_request_typed_dict`、`x-ratelimit-remaining-requests`、`x-ratelimit-remaining-tokens` 和 `x-ms-region`。不健康条目通常还带有 `exception_status`，即失败探针的 HTTP 状态码，错误本身没有状态码时为 500。条目永远不会包含 `api_key` 字段或 `litellm_params` 中的任何其他凭据字段；它能携带的其他 `litellm_params` 取值只有下述仅管理员可见的字段。后续版本可能向这份清单新增字段，因此客户端应忽略自己不认识的字段。

对非管理员密钥，`api_base`、`api_version` 和 `aws_bedrock_runtime_endpoint` 会从每条条目中移除。后续版本还会向这份清单加入服务端认证设置，例如 v1.106.0 起的 `anthropic_identity_source`，以及 v1.107.0 起的 `token_exchange_endpoint` 和 `github_copilot_host`。返回给非管理员密钥的每个 200 或 503 响应都带有 `Litellm-Health-Field-Notice` 响应头，列出全部仅管理员可见的字段——无论该响应中的条目是否真的带有这些字段：

```text
Litellm-Health-Field-Notice: api_base, api_version, aws_bedrock_runtime_endpoint, ... are admin-only on this endpoint
```

请读取这个响应头，而不是在客户端硬编码清单，因为仅管理员可见的字段集合可能继续增长。

在不健康条目上，`error` 保存失败探针的完整错误文本，`raw_request_typed_dict` 描述探针发送的请求，包括它调用的 URL——该 URL 以部署的 `api_base` 或 Bedrock runtime 端点开头。这两者会发给所有能看到该部署的密钥，因此移除仅管理员可见字段并不能对非管理员密钥隐藏部署地址。如果希望非管理员密钥只看到每个部署的状态，可设置 `health_check_details: false`。

设置 `general_settings.health_check_details: false` 后，每条条目只携带 `model`、`model_id`，以及不健康条目上的 `exception_status`，不再包含 `error`。唯一的例外是无法触达其路由下某个模型的[自动路由](./auto_routing.md)部署，它会保留一个指明该模型的 `error`。对代理管理员同样会省略仅管理员可见字段。

## 后台健康检查

默认情况下，`/health` 每次被调用都会探测全部模型。为避免查询过于频繁，可以让检查在后台运行，`/health` 直接返回最近一次的缓存结果。在 `general_settings` 中配置：

```yaml
general_settings:
  background_health_checks: true      # run checks in the background
  health_check_interval: 300          # seconds between runs (default 300)
  health_check_details: true          # false trims each entry to model, model_id, and status fields (default true)
```

当代理面向大范围受众暴露时，可设置 `health_check_details: false`，只返回[最小条目](https://docs.litellm.ai/docs/proxy/health#response-fields)。

缓存结果遵循与实时检查相同的规则。每个密钥只能看到自己的部署；定向调用在缓存中没有健康的目标部署时返回 503；非管理员密钥的响应会移除仅管理员可见字段。第一次后台运行完成之前缓存为空，因此非定向调用返回 200 和空列表（没有 `models` 列表的管理员密钥则得到 `{}`），所有定向调用都返回 503 和空列表。每个代理工作进程（以及每个 pod）各自运行自己的后台循环并维护自己的缓存。代理刚启动、或某个工作进程刚重启之后，第一次运行尚未完成的工作进程会以空缓存作答，而另一个工作进程已经有结果，因此同一个调用可能先得到 503、片刻之后又得到 200。被后台循环跳过的部署（通过下文的 `disable_background_health_check`、`background_health_check_model_groups` 或 `health_check_skip_blocked_background_models`）永远不会进入缓存，因此它从不出现，对它的定向检查始终返回 503 和空列表。

要把某个模型排除出后台检查循环，在其 `model_info` 中设置 `disable_background_health_check: true`。后台检查开启时，`/health` 只读缓存，因此该部署会如上所述从结果中消失。再设置 `general_settings.health_check_skip_disabled_background_models: true`，可让这些部署同时从按需检查（后台检查关闭时运行的检查）和共享健康检查中剔除。

```yaml
model_list:
  - model_name: openai/{{openai_large}}
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY
    model_info:
      disable_background_health_check: true
```

与其逐个排除模型，也可以把后台循环限定到特定模型组：把 `general_settings.background_health_check_model_groups` 设为要探测的模型组名称列表。只有列表中模型组下的部署会被检查，因此 `/health` 只报告这些组，[健康检查路由](./health_check_routing.md)也只对它们生效；未列出的组保持其配置的路由行为。之后新增的模型组不会被探测，直到你把它加入列表；配置值不是字符串列表时启动会直接报错。

```yaml
general_settings:
  background_health_checks: true
  background_health_check_model_groups: ["prod-openai"]
```

如果要在多个 pod 之间协调检查、避免昂贵的模型在每个 pod 各探测一次，见[共享健康检查状态](./shared_health_check.md)。

### 跳过已暂停的模型

<SinceVersion v="1.113.0" />

要在模型暂停期间停止探测它，可设置 `general_settings.health_check_skip_blocked_background_models: true`。此后后台循环会跳过每一个 `model_info.blocked: true` 的部署（由 `POST /model/block` 和 Models + Endpoints 页面上的 Pause 开关设置），以及只有已暂停通配路由才能服务的每个公开模型。该设置默认关闭；后台检查关闭时它不产生任何影响，此时按需发起的 `/health` 调用仍会探测已暂停的部署。

```yaml
general_settings:
  background_health_checks: true
  health_check_skip_blocked_background_models: true
```

已暂停的部署会像其他部署一样被跳过，因此它会从 `/health` 中消失，对它的定向检查返回 503 和空列表。在 Health Status 标签页上，它的行会一直保留暂停前的最后一次结果，直到有人重新检查；重新检查会因为那个 503 把它标记为不健康。每个工作进程在下次重新加载模型时才会感知暂停或恢复，因此你暂停后可能还会有一次后台运行探测到该部署，恢复后的下一次运行才会重新开始探测。开启[健康检查路由](health_check_routing)时，暂停时间超过 `health_check_staleness_threshold` 的模型在恢复后会像新加入的模型一样，在下一次运行探测到它之前被视为健康。Test Connection 仍会向已暂停的部署发送真实请求。

## 模型模式

健康检查会根据模型的 `model_info.mode` 选择要测试的操作。请设置该字段，让探测走正确的 API 通道；若不设置，LiteLLM 会根据模型能力自动判断，兜底走对话补全（chat completion）。

| `mode` | 健康检查调用 |
|--------|--------------|
| `chat`（默认） | `/chat/completions` |
| `completion` | `/completions` |
| `embedding` | `/embeddings` |
| `image_generation` | 图像生成 |
| `audio_transcription` | 语音转写 |
| `audio_speech` | 文本转语音（需要 `health_check_voice`） |
| `rerank` | 重排序 |
| `batch` | 批处理（仅 Azure） |
| `realtime` | 实时会话 |
| `ocr` | OCR |
| `video_generation` | 视频生成 |
| `image_edit` | 图像编辑 |
| `anthropic_messages` | `/v1/messages` |

Bedrock Mantle 上的 Claude 模型只能通过 Anthropic Messages API 服务，因此 `bedrock_mantle/anthropic.claude-*` 部署在未设置 `mode` 时，会改用 `anthropic_messages` 而非对话补全来探测。显式设置的 `mode` 仍然优先。

对于通配路由（`litellm_params.model` 中包含 `*`），请把 `health_check_model` 设为探测应调用的具体模型。通配路由未设置 `mode` 时，探测请求不会携带 `max_tokens`。

```yaml
model_list:
  - model_name: azure-embedding-model
    litellm_params:
      model: azure/azure-embedding-model
      api_base: os.environ/AZURE_API_BASE
      api_key: os.environ/AZURE_API_KEY
      api_version: "2023-07-01-preview"
    model_info:
      mode: embedding
```

### 带音频输出的对话模型

<SinceVersion v="1.109.0" />

会输出音频的 OpenAI 和 Azure 对话模型（如 `gpt-audio-1.5` 和 `gpt-audio-mini`）会拒绝输入或输出中不含音频的请求。对话探针会向这些模型请求文本加音频输出——使用 [`health_check_voice`](https://docs.litellm.ai/docs/proxy/health#health-check-tuning-reference) 语音的一段 `wav` 音频——因此无需 `model_info.health_check_params` 覆盖即可通过默认探测。你在 `health_check_params` 里设置的值仍然优先；若其中的 `modalities` 列表不含 `"audio"`，探针就只请求文本。

LiteLLM 依据 `base_model` 识别这些模型，先读 `model_info` 再读 `litellm_params`，否则按部署的模型名称判断。因此自定义命名的 Azure 部署只有在 `base_model` 指明其模型时才会走音频探针，与[成本追踪](./custom_pricing.md#%E8%AE%BE%E7%BD%AE-base_model-%E4%BB%A5%E8%BF%BD%E8%B8%AA%E6%88%90%E6%9C%AC%E4%BE%8B%E5%A6%82-azure-%E9%83%A8%E7%BD%B2)的做法相同。

```yaml
model_list:
  - model_name: gpt-audio
    litellm_params:
      model: azure/my-gpt-audio-deployment
      api_base: os.environ/AZURE_API_BASE
      api_key: os.environ/AZURE_API_KEY
    model_info:
      base_model: azure/gpt-audio-1.5
```

## 健康检查调优参考

除另有说明外，以下配置都放在模型的 `model_info` 下，用于控制探测请求的构造方式。

| 键 | 默认值 | 用途 |
|----|--------|------|
| `health_check_timeout` | 60s | 探测的按模型超时时间 |
| `health_check_max_tokens` | 16（通配路由不设置） | 探测请求上的 `max_tokens` |
| `health_check_max_tokens_reasoning` | unset | 未设置 `health_check_max_tokens` 时，推理模型使用的 `max_tokens` |
| `health_check_max_tokens_non_reasoning` | unset | 未设置 `health_check_max_tokens` 时，非推理模型使用的 `max_tokens` |
| `health_check_reasoning_effort` | unset | 探测请求上的 `reasoning_effort`（仅 chat、completion、batch、responses 模式） |
| `health_check_voice` | `alloy` | `audio_speech` 探测使用的语音，也用于[会输出音频的 OpenAI 和 Azure 模型](https://docs.litellm.ai/docs/proxy/health#audio-output-chat-models)的对话探针 <SinceVersion v="1.109.0" />。自 v1.107.0 起，Gemini TTS 部署会把 `alloy` 及其他 OpenAI 语音名映射为 Gemini 预置语音（`alloy` 对应 `Kore`，见[映射表](../providers/gemini#%E6%94%AF%E6%8C%81%E7%9A%84%E5%8F%82%E6%95%B0)），默认值因此可以直接用；要直接指定某个 Gemini 语音，可设为 `Kore` 之类的名称，早期版本需要这样做 |
| `health_check_model` | unset | 通配路由探测时调用的具体模型 |
| `disable_background_health_check` | false | 后台循环跳过该模型 |

推理模型的探测通常需要更大的 `max_tokens`，因为提供商会把推理 token 计入补全预算；独立的 reasoning 与 non-reasoning 键让你无需逐个列出模型即可调高该值。有三个环境变量提供全局默认：`DEFAULT_HEALTH_CHECK_PROMPT` 覆盖默认探测提示词（`"test from litellm"`）；`BACKGROUND_HEALTH_CHECK_MAX_TOKENS` 是全局 `max_tokens` 兜底值；对非通配的推理模型，`BACKGROUND_HEALTH_CHECK_MAX_TOKENS_REASONING` 优先级更高。

要把流量从健康检查失败的部署上切走，见[健康检查驱动的路由](./health_check_routing.md)。

## 其他健康端点

以下端点除特别说明外都需要有效密钥。

- `GET /health/services?service=<name>` 测试某个已配置的告警或日志服务（datadog、slack、langfuse 等）；接受任何有效密钥
- `GET /health/readiness/details` 返回需要认证的就绪诊断信息（数据库、缓存、回调、版本）
- `GET /health/history` 返回历史健康检查结果
- `GET /health/latest` 返回最近一次健康检查结果
- `GET /health/backlog` 返回工作进程上正在处理中的请求数
- `GET /health/drain` 为 Kubernetes `preStop` 钩子启动优雅排空（drain）；默认关闭（返回 404），需设置 `general_settings.enable_drain_endpoint: true` 才启用；设置了 `DRAIN_ENDPOINT_TOKEN` 时还需通过 `X-Drain-Token` 请求头校验
