---
keywords: [configure model prices, custom model pricing, custom pricing]
---

import Image from '@theme/IdealImage';

# 自定义 LLM 定价

## 概述

LiteLLM 为所有 LLM 提供商提供灵活的成本追踪（cost tracking）与定价自定义能力：

- **自定义定价**：覆盖默认模型成本，或为自定义模型设置价格
- **按 Token 计费**：基于输入/输出 Token 追踪成本（最常用）
- **按秒计费**：基于运行时长追踪成本（例如 Sagemaker）
- **零成本模型**：将成本设为 0，让免费/自托管（on-premises）模型跳过预算检查
- **[提供商折扣](./provider_discounts.md)**：为特定提供商按百分比打折
- **[提供商加价](./provider_margins.md)**：在 LLM 成本上附加费用/加价，用于内部计费
- **基础模型映射**：确保 Azure 部署的成本追踪准确无误

默认情况下，请求成功后（同步与异步皆可），可以在日志对象中通过 `kwargs["response_cost"]` 拿到响应成本。[**了解更多**](../observability/custom_callback.md)

:::info

LiteLLM 的[模型成本表](https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json)中已经收录了 100 多个模型的价格。

:::

## 哪个价格最终生效

一次请求可能同时从多个地方拿到价格：请求体、提供商返回的成本、部署配置，以及模型成本表（model cost map）。本节描述当这些来源互相冲突时，LiteLLM 目前的实际行为。以下每条结论都在真实运行的代理上验证过（对话补全、非流式、上游为 OpenAI 与 OpenRouter、数据库为 Postgres）；标注"来自代码"的条目除外，它们是从源码中读出的，并未实际运行。

### 价格来源的优先顺序

LiteLLM 会使用下表中第一个适用于该请求的来源。

| 顺序 | 来源 | 生效条件 |
|---|---|---|
| 1 | 缓存命中 | 响应来自 LiteLLM 缓存，成本为 0。（来自代码） |
| 2 | 请求体中的价格 | 调用者发送了 `input_cost_per_token` 或 `output_cost_per_token`，且代理放行了这些字段。见[请求中携带的价格](https://docs.litellm.ai/docs/proxy/custom_pricing#prices-sent-in-the-request)。 |
| 3 | 提供商返回的成本 | 上游给出了本次调用的成本，且不存在第 2 行的价格。 |
| 4 | 部署上的价格 | 部署在 `litellm_params` 或 `model_info` 中配置了价格，包括价格为 0 的情况。若设置 `custom_pricing_overrides_provider_returned_cost: true`，本行会排在第 3 行之前。 |
| 5 | 模型成本表 | 该模型对应的行；若设置了 `base_model` 与 `pricing_provider`，则为它们对应的行。 |

在成本表行内部，阶梯费率（上下文窗口档位、服务层级）会取代统一费率，然后对结果应用[提供商折扣](./provider_discounts.md)与[提供商加价](./provider_margins.md)（来自代码）。

默认情况下，提供商返回的成本优先于部署上设置的价格。一个配置了 `input_cost_per_token: 0.001` 和 `output_cost_per_token: 0.002` 的 OpenRouter 部署，对 13 个输入 Token、5 个输出 Token 的请求按 OpenRouter 报告的 $0.00000495 计费；价格设为 0 的部署同样按 OpenRouter 报告的金额计费。`model_info` 中的价格，以及以 LiteLLM 代理作为上游的情况，结果相同。

提供商返回的成本同样优先于 `base_model` 和 `pricing_provider`。同一个配置了 `base_model: gpt-4o` 的 OpenRouter 模型，无论是否设置 `pricing_provider: openai`、无论是否开启下文的开关，都按 OpenRouter 报告的金额计费。`base_model` 并不是一个价格。

### 让部署价格优先于提供商返回的成本

设置 `custom_pricing_overrides_provider_returned_cost`，可以让部署上的价格压过提供商返回的成本。该开关默认关闭。

```yaml
litellm_settings:
  custom_pricing_overrides_provider_returned_cost: true
```

在 SDK 中则设置 `litellm.custom_pricing_overrides_provider_returned_cost = True`。

开启该开关后，上文那个 OpenRouter 部署按 $0.023 计费（13 个 Token 按 0.001、5 个按 0.002），价格设为 0 的部署按 $0 计费，[单侧价格](https://docs.litellm.ai/docs/proxy/custom_pricing#one-sided-prices)也开始生效。该开关不影响其他行：无论开关与否，请求中的价格都压过提供商返回的成本；只有 `base_model` 或 `pricing_provider` 的部署也依然按提供商返回的成本计费。图像与视频请求遵循自己的规则——无论开关与否，部署价格都压过提供商报告的成本，这一项未实际运行（来自代码）。

在 SDK 中，如果一次调用没有由任何 Router 部署承接，那么传给 `litellm.completion` 的价格会被视为请求中的价格。`litellm.completion(model="openrouter/openai/gpt-4o-mini", input_cost_per_token=0.001, output_cost_per_token=0.002)` 无论开关与否都按该费率计费；不带这两个参数的同一调用则按 OpenRouter 报告的金额计费。

如果请求价格与部署自身的价格完全相同，就会被当作没有发送过处理。向上文那个部署（两个费率与请求一致）发送 `input_cost_per_token: 0.001` 和 `output_cost_per_token: 0.002` 时，开关关闭按 OpenRouter 报告的 $0.00000495 计费，开关开启则按 $0.023 计费。若请求发送的是不同费率，则无论开关与否都按它发送的费率计费。

:::info 升级注意

在该开关出现之前，部署上的价格总是压过提供商返回的成本。升级之后，既配置了价格、提供商又会返回成本的部署（OpenRouter、作为上游的 LiteLLM 代理，以及据源码可知的 Fireworks AI、xAI 和 Perplexity）会按提供商返回的成本计费。若要保持按自己的价格计费，请开启该开关。这一点对价格设为 0 的部署影响最大——它们会开始按提供商的金额计费。

:::

### 提供商返回的成本

实测观察到两类上游成本。OpenRouter 在响应体中返回 `usage.cost`，对于成本表中没有对应行的模型，LiteLLM 恰好按该金额计费。以 LiteLLM 代理作为上游时，它会在响应头中返回 `x-litellm-response-cost`，下游代理按该金额计费。两种情况下，返回给客户端的响应都会在 `x-litellm-response-cost` 中带上 LiteLLM 的计费金额；而 `usage.cost` 始终保留上游的数值，即使 LiteLLM 按部署价格或请求价格算出了不同的金额。

其他会报告成本的提供商，以及把报告的总成本拆分为输入/输出成本以用于花费明细的逻辑，均未实际运行（来自代码）。

### 部署上的价格

部署价格可以配置在 `litellm_params` 或 `model_info` 中。两者按字段合并，同一字段两边都设置时以 `litellm_params` 为准。

| `config.yaml` 中价格配置的位置 | 计费方式 |
|---|---|
| 仅 `litellm_params` | 按 `litellm_params` |
| 仅 `model_info` | 按 `model_info` |
| 两处都有且取值不同 | 按 `litellm_params` |
| 输入价格在 `litellm_params`、输出价格在 `model_info` | 输入按 `litellm_params` 的费率，输出按 `model_info` 的费率 |

模型管理端点会把所有价格都存到 `litellm_params` 上。`POST /model/new`、`PATCH /model/{id}/update` 和 `POST /model/update` 在两个对象中都接受价格：写在 `model_info` 里的价格会被写入 `litellm_params`，并从那里参与计费。同样的按字段合并规则也适用：只有两边都设置的字段才由 `litellm_params` 胜出。

:::note

模型管理端点存在一个已知缺口：只要请求在 `litellm_params` 中带了任何价格，其 `model_info` 中的价格就一个都不会存储。因此，输入价格写在 `litellm_params`、输出价格写在 `model_info` 的请求，最终只会存下输入价格，输出按 $0 计费。修复正在进行中。在你使用的版本包含修复之前，请把一次请求的所有价格都放在同一个对象里发送。

:::

| 端点请求 | 存储到 `litellm_params` 的内容 | 计费方式 |
|---|---|---|
| 仅 `model_info` 中有价格 | `model_info` 中的价格 | 按 `model_info` 中的价格 |
| 两处都有且取值不同 | `litellm_params` 中的价格 | 按 `litellm_params` |
| 仅 `model_info` 中有输入价格 | 仅存储输入价格 | 输入按该价格，输出按 $0 |
| `model_info` 价格与成本表费率相同 | 不存储 | 按成本表 |
| `model_info` 带 `key` 字段且有价格（`/model/info` 响应的副本） | 不存储 | 按成本表 |
| 对已带 `litellm_params` 价格的行执行 `PATCH` 并带 `model_info` 价格 | 所发送字段更新为新价格，其余字段不变 | 按存储的价格 |
| 执行 `PATCH` 并把 `litellm_params` 价格设为 `null` | 价格被移除 | 按成本表 |

`POST /model/update` 要求请求体中带 `litellm_params`，否则返回 400。

数据库中已有的行会保留原有内容，因此旧版本写入的行与新版本写入的行可能采用不同的计费方式。

| 已存储的行 | 计费方式 |
|---|---|
| 仅 `model_info` 有价格，且 `model_info` 无 `key` 字段 | 按 `model_info` |
| 两处都有价格，无 `key` 字段 | 按 `litellm_params` |
| `model_info` 带 `key` 字段且有价格（`/model/info` 响应的副本） | 按成本表；加载时会忽略 `model_info` 中的价格 |
| 同样的行另外还带 `litellm_params` 价格 | 按 `litellm_params` |

之后若 `PATCH` 只改动了无关的 `model_info` 字段，无 `key` 行上的价格会保持不变，而带 `key` 行上存储的价格会被删除。这些行是直接编辑数据库得到的，并非由旧版 LiteLLM 写入。

### 单侧价格

只设置 `input_cost_per_token` 与 `output_cost_per_token` 其中之一的部署，另一侧按 $0 计费，而不会回退到成本表中该侧的费率。这条规则对 `litellm_params`、`model_info`，以及通过模型管理端点写入任一对象的价格都成立。在上游会返回成本时，默认按提供商的成本计费，单侧价格不生效；而设置 `custom_pricing_overrides_provider_returned_cost: true` 后，只配置输入价格的 OpenRouter 部署按该价格计输入费、按 $0 计输出费。

| 部署上设置的价格 | 结果 |
|---|---|
| 仅输入 | 输出 Token（含推理 Token）按 $0 计费。缓存输入 Token 按成本表的缓存读取费率计费。 |
| 仅输出 | 输入 Token 与缓存输入 Token 按 $0 计费。推理 Token 按输出价格计费。 |

设置其中一侧时，请把两侧都设置上。

### base_model 与 pricing_provider

`base_model` 和 `pricing_provider` 用于选择用成本表的哪一行来给部署计价，两者可以组合使用：`pricing_provider: kyma` 搭配 `base_model: gpt-5.6-terra` 会按 `kyma/gpt-5.6-terra` 这一行计费。两者既可以从 `config.yaml` 保存，也可以通过全部三个模型管理端点保存，存放位置在 `model_info`（`base_model` 还会存到 `litellm_params`）。部署上任一对象中的价格都压过这两者；如上文所述，提供商返回的成本同样压过这两者。

### 请求中携带的价格

调用者可以在请求体中发送 `input_cost_per_token` 和 `output_cost_per_token`。只有两个条件同时满足时，它们才会参与计费。

| 部署在 `configurable_clientside_auth_params` 中列出了这些字段 | 密钥或团队的 metadata 中含 `allow_client_pricing_override: true` | 结果 |
|---|---|---|
| 否 | 任意 | 请求被拒绝，返回 401 并指明字段名 |
| 是 | 否 | 这些字段被移除，请求按未发送它们的情况计费 |
| 是 | 是 | 请求价格参与计费 |

主密钥（master key）没有豁免：缺少该 metadata 标记时，它的价格字段也会像其他密钥一样被移除。全局性的 `general_settings.allow_client_side_credentials` 也会在 401 中被提及，作为通过第一道检查的另一种方式；这一项未实际运行（来自代码）。

```yaml
model_list:
  - model_name: gpt-4o-mini
    litellm_params:
      model: openai/gpt-4o-mini
      api_key: os.environ/OPENAI_API_KEY
      configurable_clientside_auth_params: ["input_cost_per_token", "output_cost_per_token"]
```

```bash
curl -X POST http://localhost:4000/key/generate \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{"metadata": {"allow_client_pricing_override": true}}'
```

两个条件都满足后，请求价格会压过部署价格和提供商返回的成本。两侧都为 0 的请求价格按 $0 计费。

请求只发送一侧时，行为与单侧部署价格不同。未发送的一侧：部署有价格就按部署价格计费，否则按成本表费率计费，只有当模型两者皆无时才按 $0 计费。

请求体中的 `base_model` 只需要 metadata 标记。没有标记时它会被移除；有标记时，请求按该模型在成本表中的行计费，除非部署配置了价格——那种情况下部署价格仍然胜出。实测中通过请求的 `metadata.model_info` 发送的价格没有任何效果，无论是否带标记。

## 按秒计费（例如 Sagemaker）

对于 chat、completion、embedding 和 responses 模型，设置 `cost_per_second`。LiteLLM 会把它乘以请求的完整时长（流式请求一直算到最后一个分片），并且在配置了按 Token 计价时会忽略该值。

对于 chat、completion、embedding 和 responses，`input_cost_per_second` 和 `output_cost_per_second` 仍作为旧版别名被接受。优先级为：`cost_per_second` 最高，其次是 `input_cost_per_second`，再次是 `output_cost_per_second`；解析出的费率只计一次，不会叠加。转写、语音和视频继续使用 `input_cost_per_second` 和 `output_cost_per_second`。

`cost_per_second` 自 <SinceVersion v="1.105.0" /> 起可用。更早的版本请使用 `input_cost_per_second`。

#### 在 LiteLLM 代理服务器中使用

**步骤 1：把价格写进 config.yaml**
```yaml
model_list:
  - model_name: sagemaker-completion-model
    litellm_params:
      model: sagemaker/berri-benchmarking-Llama-2-70b-chat-hf-4
    model_info:
      cost_per_second: 0.000420
  - model_name: sagemaker-embedding-model
    litellm_params:
      model: sagemaker/berri-benchmarking-gpt-j-6b-fp16
    model_info:
      cost_per_second: 0.000420
```

**步骤 2：启动代理**

```bash
litellm --config /path/to/config.yaml
```

**步骤 3：查看花费日志**

<Image img={require('../../img/spend_logs_table.png')} />

## 按 Token 计费（例如 Azure）

#### 在 LiteLLM 代理服务器中使用

```yaml
model_list:
  - model_name: azure-model
    litellm_params:
      model: azure/<your_deployment_name>
      api_key: os.environ/AZURE_API_KEY
      api_base: os.environ/AZURE_API_BASE
      api_version: os.environ/AZURE_API_VERSION
    model_info:
      input_cost_per_token: 0.000421 # ONLY to track cost per token
      output_cost_per_token: 0.000520 # ONLY to track cost per token
```

## 覆盖模型成本表

对于已收录的模型，你可以用自己的自定义定价覆盖[我们的模型成本表](https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json)。

只需在配置中为你的模型加一个 `model_info` 键，并覆盖你需要的键即可。

示例：为 `prod/{{anthropic}}` 模型覆盖 Anthropic 的模型成本表。

```yaml
model_list:
  - model_name: "prod/{{anthropic}}"
    litellm_params:
      model: "anthropic/{{anthropic}}"
      api_key: os.environ/ANTHROPIC_PROD_API_KEY
    model_info:
      input_cost_per_token: 0.000006
      output_cost_per_token: 0.00003
      cache_creation_input_token_cost: 0.0000075
      cache_read_input_token_cost: 0.0000006
```

### 其他成本键

还有其他一些键，可用于指定不同场景和模态的成本：

- `input_cost_per_token_above_200k_tokens` - 上下文超过 200k Token 时的输入 Token 成本
- `output_cost_per_token_above_200k_tokens` - 上下文超过 200k Token 时的输出 Token 成本
- `cache_creation_input_token_cost_above_200k_tokens` - 大上下文的缓存创建成本
- `cache_read_input_token_cost_above_200k_tokens` - 大上下文的缓存读取成本
- `cache_creation_input_token_cost_above_1hr` - 1 小时提示词缓存写入的成本。当本键与成本映射表都未设置时，1 小时写入按 `input_cost_per_token` 的两倍与 `cache_creation_input_token_cost` 的 1.6 倍中较高者计费，`cache_creation_input_token_cost` 为 0 时按 0 计
- `input_cost_per_image` - 多模态请求中每张图片的成本
- `output_cost_per_reasoning_token` - 推理 Token 的成本（例如 OpenAI o1 系列模型）
- `input_cost_per_audio_token` - 音频输入 Token 的成本
- `output_cost_per_audio_token` - 音频输出 Token 的成本
- `input_cost_per_video_per_second` - 视频输入每秒的成本
- `input_cost_per_video_per_second_above_128k_tokens` - 大上下文的视频成本
- `input_cost_per_character` - 部分提供商按字符计价
- `input_cost_per_token_priority` / `output_cost_per_token_priority` - 优先级/PayGo 定价（Vertex AI Gemini、Bedrock）
- `input_cost_per_token_flex` / `output_cost_per_token_flex` - 批处理/flex 定价
- `ocr_cost_per_page` / `annotation_cost_per_page` - `/v1/ocr` 调用的按页定价（Mistral OCR）
- `ocr_cost_per_page_batches` / `annotation_cost_per_page_batches` - 通过 `/v1/batches` 处理的 OCR 页面的按页定价；未设置时回退到同步的按页键。见 [Batch OCR 成本追踪](../providers/mistral_batches#batch-ocr-%E6%88%90%E6%9C%AC%E8%BF%BD%E8%B8%AA)

这些键会随着新模型对多模态的处理方式不断演进。最新版本见 [https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json](https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json)。

### 服务层级 / PayGo 定价（Vertex AI、Bedrock）

对于支持多档定价的提供商（例如 Vertex AI PayGo、Bedrock 服务层级），LiteLLM 会根据响应自动套用正确的成本：

- **Vertex AI Gemini**：使用 `usageMetadata.trafficType`（`ON_DEMAND_PRIORITY` → priority，`FLEX`/`BATCH` → flex）。见 [Vertex AI - PayGo / 优先级成本追踪](../providers/vertex.md#%E7%94%A8%E6%B3%95)。
- **Bedrock**：使用响应中的 `serviceTier`。见 [Bedrock - 用量 - 服务层级](../providers/bedrock.md#%E5%85%BC%E5%AE%B9-openai-%E7%9A%84-service_tier-%E5%8F%82%E6%95%B0)。

## 零成本模型（跳过预算检查）

**使用场景**：你有一些自托管或免费的模型，希望用户超出预算上限后仍能访问。

**解决方案** ✅：把 `input_cost_per_token` 和 `output_cost_per_token` 都显式设为 `0`，即可跳过该模型的所有预算检查。

:::info

当模型配置为零成本时，LiteLLM 会自动跳过对该模型请求的所有预算检查（用户、团队、团队成员、终端用户、组织，以及代理全局预算）。

**重要**：两项成本都必须**显式设为 0**。如果成本为 `null` 或未定义，该模型会被视为有成本，预算检查照常生效。

:::

### 配置示例

```yaml
model_list:
  # On-premises model - free to use
  - model_name: on-prem-llama
    litellm_params:
      model: ollama/llama3
      api_base: http://localhost:11434
    model_info:
      input_cost_per_token: 0   # Explicitly set to 0
      output_cost_per_token: 0  # Explicitly set to 0
  
  # Paid cloud model - budget checks apply
  - model_name: {{openai_large}}
    litellm_params:
      model: {{openai_large}}
      api_key: os.environ/OPENAI_API_KEY
    # No model_info - uses default pricing from cost map
```

### 行为

使用上面的配置后：

- **用户超预算** → 仍可使用 `on-prem-llama` ✅，但无法使用 `{{openai_large}}` ❌
- **团队超预算** → 仍可使用 `on-prem-llama` ✅，但无法使用 `{{openai_large}}` ❌
- **终端用户超预算** → 仍可使用 `on-prem-llama` ✅，但无法使用 `{{openai_large}}` ❌

这能确保免费/自托管模型不受预算限制影响、始终可用，同时付费模型仍受到正常管控。

## 设置 base_model 以追踪成本（例如 Azure 部署）

**问题**：使用 `azure/gpt-4-1106-preview` 时，Azure 在响应中返回的是 `gpt-4`，这会导致成本追踪不准确。

**解决方案** ✅：在配置中设置 `base_model`，让 LiteLLM 用正确的模型来计算 Azure 成本。

基础模型名称可从[这里](https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json)获取。

带 `base_model` 的配置示例
```yaml
model_list:
  - model_name: azure-gpt-3.5
    litellm_params:
      model: azure/chatgpt-v-2
      api_base: os.environ/AZURE_API_BASE
      api_key: os.environ/AZURE_API_KEY
      api_version: "2023-07-01-preview"
    model_info:
      base_model: azure/{{openai_large}}
```

### 带日期版本的 OpenAI 模型

OpenAI 会在响应中返回带日期的模型名，例如 `gpt-5.5` 对应 `gpt-5.5-2026-04-23`。部署上配置的自定义价格对这些响应依然有效，因为 LiteLLM 对配置了自定义定价的部署是按其自身 `model_info` 计价的，而不是按响应中的模型名。这种场景不需要设置 `base_model`。

```yaml
model_list:
  - model_name: my-gpt-5.5
    litellm_params:
      model: openai/gpt-5.5
      api_key: os.environ/OPENAI_API_KEY
    model_info:
      input_cost_per_token: 0.0000006
      output_cost_per_token: 0.0000024
```


## 路由提供商与计价提供商不同时，设置 pricing_provider

**问题**：你通过 OpenAI 兼容端点（`custom_llm_provider: openai` 加自定义 `api_base`）路由到第三方托管平台，但该模型在 LiteLLM 成本表中归在该平台自己的提供商名下。成本查询按路由提供商进行，在那里找不到对应行，请求便按 $0 计费。`model_info.id` 等于该提供商某个成本表键的部署也会遇到同样的 $0。

**解决方案** ✅：在 `model_info` 下设置 `pricing_provider`，指向应当为该部署提供成本表行的提供商。未设置时使用路由提供商（`custom_llm_provider`），也就是以往的行为。

```yaml
model_list:
  - model_name: glm-5.2
    litellm_params:
      model: zai-org/GLM-5.2
      api_base: https://inference.baseten.co/v1
      api_key: os.environ/BASETEN_API_KEY
      custom_llm_provider: openai
    model_info:
      pricing_provider: baseten            # price from the baseten/zai-org/GLM-5.2 cost-map row
      input_cost_per_token: 0.00000096     # optional, overrides that row's rate
      output_cost_per_token: 0.00000302
```

部署上显式设置的费率优先。未设置的费率（例如 `cache_read_input_token_cost`）会取自计价提供商对应模型行，而不是默认为 0。完全未设置任何费率时，请求按该行的费率计费。


## 调试

如果自定义定价没有生效，或者你看到了报错，请按以下步骤排查：

1. 以 `LITELLM_LOG="DEBUG"` 运行代理，或加上 `--detailed_debug` 命令行参数

```bash
litellm --config /path/to/config.yaml --detailed_debug
```

2. 在日志中查找这一行：

```
LiteLLM:DEBUG: utils.py:263 - litellm.acompletion
```

3. 检查 `input_cost_per_token` 和 `output_cost_per_token` 是否是 acompletion 函数的顶层键。

```bash
acompletion(
  ...,
  input_cost_per_token: my-custom-price, 
  output_cost_per_token: my-custom-price,
)
```

如果这些键不存在，LiteLLM 就不会使用你的自定义定价。

如果问题仍然存在，请在 [GitHub](https://github.com/BerriAI/litellm/issues) 上提 issue。
