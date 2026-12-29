---
keywords: [decisions api, decision api, decision models]
title: "/v1/decisions 与 /v1/systemone"
---

import Image from '@theme/IdealImage';
import GitHubSourceCard from '@site/src/components/GitHubSourceCard';

# /v1/decisions 与 /v1/systemone

决策模型（decision model）针对一个输入回答带类型的问题，返回概率而不是文本：一个 yes/no 概率、从固定列表中挑选一项、某一量级上的打分，或在支持的模型上，框出图像中某个目标的边界框。LiteLLM 在两条路由上提供这类模型，两条路由共享同一份提供商列表，因此 `model_list` 里的任何决策模型在两条路由上都能用

| 路由 | 别名 | 请求格式 | 适用场景 |
|-------|-------|----------------|-------------|
| [`POST /v1/decisions`](#v1decisions) | `/decisions` | OpenAI Decisions：`input` 加一组 `predicate`、`choice`、`score` 和 `box` 问题 | 你按 OpenAI 的格式编写调用 |
| [`POST /v1/systemone`](#v1systemone) | `/systemone` | [System One](https://docs.typesafe.ai/api)：`state` 加一张 `noul`、`choice`、`score` 和 `box` 问题映射表 | 你手上已有 TypeSafe Jev 请求体 |

[Python SDK](#sdk-用法)不经代理直接调用同一批模型；[TypeSafe 图像与 box 问题](#typesafe-图像box-问题与长上下文)介绍 TypeSafe 需要显式开启的请求头；[Admin UI](#在-admin-ui-中试用)支持添加决策模型并在演练场（playground）中测试；[基准测试](https://docs.litellm.ai/docs/decisions/benchmark)则对比各决策模型作为防护栏（guardrail）、Auto Router 分类器和 Lens 评审时的表现

像 Cloudflare Clairic 这类抽取模型（extraction model）填入的是日期、数字、列表等带类型的字段，而不是回答问题，它们由 [/v1/extraction](https://docs.litellm.ai/docs/extraction) 提供服务。

<GitHubSourceCard
  title="Decisions API 实现"
  path="litellm/decisions"
  description="在 LiteLLM 仓库中阅读 /v1/decisions 与 /v1/systemone 的转换层和提供商适配器。"
  href="https://github.com/BerriAI/litellm/tree/main/litellm/decisions"
/>

## 在 LiteLLM 代理中使用决策模型 {#proxy-setup}

1. 把决策模型加入 `config.yaml`

```yaml showLineNumbers keep-model-ids
model_list:
  - model_name: luna
    litellm_params:
      model: openai/gpt-6-luna
      api_key: os.environ/OPENAI_API_KEY
  - model_name: jev
    litellm_params:
      model: typesafe/jev-latest
      api_key: os.environ/TYPESAFE_API_KEY
```

2. 启动代理

```bash showLineNumbers
litellm --config config.yaml

# RUNNING on http://0.0.0.0:4000
```

## 可用性与支持的特性

决策路由自 <SinceVersion v="1.104.2" /> 起可用，但 `v1.105.0` 的 dev 构建、`v1.105.0-rc.1` 和 `v1.105.0-rc.2` 除外。部分提供商和特性需要更新的版本，见下表。dev 构建或候选版本也可能缺少其正式版本已有的提供商或特性，例如 `v1.105.0-rc.3` 和 `v1.106.0` dev 构建中的 vLLM、Microsoft Foundry，以及来自 `usage.cost` 的 OpenRouter 花费

| 提供商或特性 | 版本 |
|---------------------|---------|
| [Gemini Decision 1 与 Gemini Decision 2](./providers/gemini.md#decisions) | `v1.111.0-rc.1`，以及 1.108.x LTS 线上的 `v1.108.16` |
| vLLM、Microsoft Foundry、来自 `usage.cost` 的 OpenRouter 花费 | `v1.104.3` |
| Databricks serving 端点、Cloudflare Clef 上的图像输入、[Cloudflare Clef-omni 上的音频与视频输入](#音频与视频输入)、TypeSafe 图像与 box 问题 | `v1.106.0` |
| Databricks `ai_decide`、Fireworks AI、Laya 与 Bespoke Nimble（含 Add Model 表单）、配置与 SDK 中部署自己的 [`supports_box_questions`](#其他部署上的-box-问题) 取值 | `v1.107.0-rc.1` |
| [Nace Drex](./providers/nace.md) | `v1.109.0-rc.1` |
| 部署自己的 [`supports_audio_input` 与 `supports_video_input`](#其他部署上的音频与视频) 取值，以及把剪辑请求只发给组内接受剪辑的部署 | `v1.110.0` |
| [Nace 上的图像输入](./providers/nace.md#images)（`drex-v2.0` 之外的所有模型 id） | `v1.111.0-rc.1` |
| OpenAI 上的 [JSON 输入](#json-输入) | `v1.112.0-rc.1`，以及 1.108.x LTS 线上的 `v1.108.14` |
| [另一个 LiteLLM 代理](#通过-litellm-代理发送决策调用)作为提供商，配合 `litellm_proxy/` 模型 | `v1.112.0-rc.1`，以及 1.108.x LTS 线上的 `v1.108.15` |
| [Vertex AI 上的 Gemini Decision 2](#vertex-ai) | `v1.116.0-rc.1` |
| [Eevo](#eevo) | `v1.117.0-rc.1` |

| 特性 | 是否支持 | 说明 |
|---------|-----------|-------|
| 成本追踪（cost tracking） | 是 | 通过 `x-litellm-response-cost` 响应头返回，并写入花费日志。自托管 vLLM 模型没有价格，因此 vLLM 调用不带成本响应头。Databricks OpenJev 与 `ai_decide` 在成本映射表（cost map）中的价格为 0，因此调用按 $0 记录，尽管 Databricks 仍会就这些调用向你的工作区收费 |
| 日志 | 是 | 适用于所有集成 |
| 虚拟密钥、预算、速率限制 | 是 | 常规的代理密钥鉴权 |
| 负载均衡、回退机制 | 是 | 与 `/chat/completions` 一样经过路由器 |
| 图像输入 | OpenAI、Gemini、Vertex AI、Cloudflare Clef、Nace（`drex-v2.0` 之外的所有模型 id）、Eevo（PNG 与 JPEG）以及 TypeSafe | TypeSafe 需要 `TypeSafe-Danger-Zone-Images: true` 请求头。其他提供商返回 400，或在开启 `drop_params` 时丢弃图像 |
| JSON 输入 | OpenAI | `azure/` 部署会像 OpenAI 一样把这些部分继续转发。其他提供商（包括 Microsoft Foundry）返回 400 并指明 `input_json`，或在开启 `drop_params` 时丢弃这些部分 |
| 音频与视频输入 | Gemini Decision 1、Gemini Decision 2 和 Cloudflare Clef-omni | 其他模型返回 400，或在开启 `drop_params` 时丢弃剪辑，除非[部署级开关](#其他部署上的音频与视频)打开了剪辑。`openai/` 与 `azure/` 部署无论开关如何都拒绝剪辑 |
| 流式 | 否 | |

## 支持的提供商

| 提供商 | 示例模型 | 凭据 | LiteLLM 端点 | 图像 |
|----------|---------------|-------------|------------------|--------|
| [OpenAI](https://developers.openai.com/api/docs/guides/decisions) | `openai/gpt-6-luna` | `OPENAI_API_KEY`，可选 `OPENAI_BASE_URL` | `/v1/decisions` | 是 |
| [Gemini](./providers/gemini.md#decisions) | `gemini/gemini-decision-2` 或 `gemini/gemini-decision-1` | `GEMINI_API_KEY` | `/v1/decisions`、`/v1/systemone` | 是 |
| [Vertex AI](#vertex-ai) | `vertex_ai/gemini-decision-2` | `vertex_credentials`、`VERTEXAI_CREDENTIALS` 或 Google Application Default Credentials | `/v1/decisions`、`/v1/systemone` | 是 |
| [TypeSafe Jev](https://docs.typesafe.ai/api) | `typesafe/jev-latest` | `TYPESAFE_API_KEY`，可选 `TYPESAFE_API_BASE` | `/v1/systemone` | 配合[图像请求头](#typesafe-图像box-问题与长上下文) |
| [OpenRouter](./providers/openrouter.md#decisions-jev) | `openrouter/typesafe/jev-1.14` | `OPENROUTER_API_KEY`，可选 `OPENROUTER_API_BASE` | `/v1/systemone` | 否 |
| [Fireworks AI](https://docs.fireworks.ai)（私密预览） | `fireworks_ai/accounts/fireworks/routers/rune` | `FIREWORKS_AI_API_KEY` 或 `FIREWORKS_API_KEY`，可选 `FIREWORKS_API_BASE` | `/v1/systemone` | 否 |
| [Perplexity](https://docs.perplexity.ai/docs/decisions/quickstart) | `perplexity/pplx-decider-v1-27b` | `PERPLEXITYAI_API_KEY` 或 `PERPLEXITY_API_KEY`，可选 `PERPLEXITY_API_BASE` | `/v1/systemone` | 否 |
| [Cloudflare Clef](https://developers.cloudflare.com/workers-ai/models/clef/) | `cloudflare/clef`、`cloudflare/clef-flash` 或 `cloudflare/clef-omni` | `CLOUDFLARE_API_KEY` 和 `CLOUDFLARE_ACCOUNT_ID`，或 `api_base` | `/v1/systemone` | 是 |
| [Databricks](https://docs.databricks.com/aws/en/sql/language-manual/functions/ai_decide) | `databricks/databricks-openjev-qwen35-4b` | `DATABRICKS_API_KEY` 或 `DATABRICKS_TOKEN`，`DATABRICKS_API_BASE` 必填 | `/v1/systemone` | 否 |
| [Databricks `ai_decide`](./providers/databricks.md#decisions-ai_decide) | `databricks/ai_decide` | `DATABRICKS_API_KEY` 或 `DATABRICKS_TOKEN`，`DATABRICKS_API_BASE` 必填 | `/v1/systemone` | 否 |
| [Microsoft Foundry](https://ai.azure.com/catalog/models/Microsoft-Decision-1) | `azure_ai/<deployment>`，配合 `base_model: azure_ai/Microsoft-Decision-1` | `AZURE_AI_API_KEY`，`AZURE_AI_API_BASE` 必填 | `/v1/systemone` | 否 |
| [Nace Drex](./providers/nace.md) | `nace/drex-max-v1.2`、`nace/drex-latest` | `NACE_API_KEY`，可选 `NACE_API_BASE` | `/v1/systemone` | `drex-v2.0` 之外的所有模型 id；见[可用性与支持的特性](#可用性与支持的特性) |
| [Eevo](https://eevo.io/docs) | `eevo/eevo-1`（始终是最新版本）或 `eevo/eevo-1.4` | `EEVO_API_KEY`，可选 `EEVO_API_BASE` | `/v1/systemone` | 是（PNG 与 JPEG） |
| [Strands Decider](./providers/strands_decider.md)（自托管） | `strands_decider/strands-decider-2B-hobson-v19` | `STRANDS_DECIDER_API_BASE` 必填，`STRANDS_DECIDER_API_KEY` 可选 | `/v1/systemone` | 否 |
| [vLLM](https://docs.vllm.ai/en/latest/serving/online_serving/structured_decisions.html)（自托管） | `hosted_vllm/Qwen/Qwen3-0.6B` | `HOSTED_VLLM_API_BASE` 或 `api_base` 必填，`HOSTED_VLLM_API_KEY` 可选 | `/v1/systemone` | 否 |
| [Laya](https://github.com/NandhaKishorM/laya)（自托管） | `laya/english`、`laya/multilingual` 或 `laya/typed-decisions` | `api_base` 或 `LAYA_API_BASE` 必填，`LAYA_API_KEY` 可选 | `/v1/systemone` | 否 |
| [Bespoke Nimble](https://github.com/bespokelabsai/nimble)（自托管） | Ollama 上为 `bespoke/nimble`，其余为 `bespoke/nimble-latest` 或 `bespoke/bespokelabs/Bespoke-Nimble-9B` | `api_base` 或 `BESPOKE_API_BASE` 必填，`BESPOKE_API_KEY` 可选 | `/v1/systemone` | 否 |
| [LiteLLM 代理](#通过-litellm-代理发送决策调用) | `litellm_proxy/<该代理上的模型>` | `LITELLM_PROXY_API_BASE` 或 `api_base` 必填，`LITELLM_PROXY_API_KEY` 可选 | 你调用的路由 | 该代理上的模型支持时 |

其中一些提供商需要的 LiteLLM 版本比决策路由更新，见[可用性与支持的特性](#可用性与支持的特性)

模型之外，托管方也很关键。决策模型只能运行在 LiteLLM 提供 Decisions 集成的提供商上。GPT-6 Luna 在 `openai/gpt-6-luna` 上提供决策能力，在 Azure OpenAI 上则是 `azure/gpt-6-luna`。AWS Bedrock 不是 Decisions 提供商，因此 GPT-6 Luna 的 `bedrock/` 部署（含 `bedrock/converse/`）和 `bedrock_mantle/` 部署能回答对话请求，但在 `/v1/decisions` 上返回 `Unknown Decisions provider`，Auto Router 决策分类器和 Decision Model 防护栏也是如此。Amazon 在 Bedrock 上的 Decisions 端点尚不接受 GPT-6 Luna。要用托管在 Bedrock 上的 GPT-6 Luna 给 Auto Router 请求做分类，请使用 `classifier_type: llm` 的 [LLM 分类器](./proxy/auto_routing.md)，它通过对话接口调用模型

LiteLLM 负责两种格式之间的转换，因此调用哪条路由不会限制你能使用哪些提供商。OpenAI 收到 OpenAI 格式的请求体，Gemini 与 Vertex AI 收到 Google 原生的 Decisions 格式，其余提供商收到 System One 请求体。响应一律按你调用的路由的格式返回。OpenAI `input` 的文本部分会拼接成 System One 的 `state`，System One 的问题发给 OpenAI 时以其键名作为问题名。

Gemini Decision 1 与 Gemini Decision 2 能用文本、图像和内联音频/视频输入回答 yes/no、choice 和 rubric 打分问题。每个请求最多接受 20 MiB 解码后的图像数据（包括 LiteLLM 下载的远程图像），在 Gemini API 上最多 16 张图像。消息输入会保持文本与图像的顺序。box 问题返回 400。PDF 与远程音频/视频 URL 不在 LiteLLM 的 Decisions 输入 schema 映射范围内。按请求覆盖 `api_base` 或 `base_url` 时，同一请求里必须显式带上 `api_key`，否则即使部署已配置密钥也会返回 400。你可以为自定义部署 URL 配置各自的密钥。参见 [Gemini 配置](./providers/gemini.md#decisions)。

不带 `@cf/` 前缀的 Cloudflare 模型名会展开为 `@cf/cloudflare/<model>`，Cloudflare 返回的 `{"result": ...}` 外层包装会被解开，使响应与其他提供商结构一致。在 Databricks 上，模型名就是 serving 端点本身的名称，`DATABRICKS_API_BASE` 指向 `https://<workspace-host>/serving-endpoints`，请求发往该端点的 `/invocations` 路由。`databricks/ai_decide` 则调用同一工作区 `/api/2.0/ai-functions/ai-decide` 上的 `ai_decide` AI 函数，需要先开启 `ai_decide` 预览，且不回报 token 用量。在 Microsoft Foundry 上，模型名是你的部署名，`AZURE_AI_API_BASE` 是资源主机，即 `https://<resource>.services.ai.azure.com`。项目级别的基础地址（如 `https://<resource>.services.ai.azure.com/api/projects/<project>/openai/v1`）会被裁剪回主机部分。Azure 不允许把部署命名为 `Microsoft-Decision-1`，因此请用其他名称部署，并通过 `base_model` 指定，这样成本追踪才能找到价格

```yaml showLineNumbers
model_list:
  - model_name: decision-1
    litellm_params:
      model: azure_ai/decision-1
      api_base: https://<resource>.services.ai.azure.com
      api_key: os.environ/AZURE_AI_API_KEY
    model_info:
      base_model: azure_ai/Microsoft-Decision-1
```

[Strands Decider](./providers/strands_decider.md) 没有默认主机，请设置 `STRANDS_DECIDER_API_BASE` 或传入 `api_base`。vLLM 需要 v0.32.0 或更高版本（包含 [vllm-project/vllm#59299](https://github.com/vllm-project/vllm/pull/59299)），并按 vLLM [Structured Decisions](https://github.com/vllm-project/vllm/blob/v0.32.0/docs/serving/online_serving/structured_decisions.md) 文档的描述回答 `choice`、`noul` 和 `score` 问题。它伺服其 [`READ_STRATEGIES`](https://github.com/vllm-project/vllm/blob/v0.32.0/vllm/entrypoints/generate/structured_decisions/strategies.py#L812) 列出的模型架构，其中包括 Qwen3 与 Qwen3.5。要把 vLLM 用作 Auto Router 分类器，参见 [vLLM](./auto_router/decision_classifiers.md#vllm)

### Vertex AI {#vertex-ai}

Gemini Decision 2 也在 Vertex AI 上以 `vertex_ai/gemini-decision-2` 运行 <SinceVersion v="1.116.0" />，两条路由皆可，问题与内联音频/视频输入和在 Gemini API 上相同。LiteLLM 不会在 Vertex AI 上套用 Gemini API 的 16 张图像上限，但每个请求 20 MiB 解码图像数据的限制仍然有效。LiteLLM 与其他 `vertex_ai/` 模型一样用 Google Cloud OAuth 为每个请求签名。把 `vertex_credentials` 或环境变量 `VERTEXAI_CREDENTIALS` 设为服务账号密钥文件（文件本身）、该密钥的 JSON，或 Workload Identity Federation 配置；或者两者都不设，使用 Application Default Credentials。

Vertex AI 只在 `global`、`us` 和 `eu` 位置伺服该模型。位置的取值顺序是：部署上的 `vertex_location`，SDK 中的 `litellm.vertex_location`，环境变量 `VERTEXAI_LOCATION` 或 `VERTEX_LOCATION`，最后回退到 `global`。LiteLLM 会把任何 `us-` 区域归为 `us`，把任何 `europe-` 区域归为 `eu`，因此 `us-central1` 调用 `us`，`europe-west4` 调用 `eu`。这覆盖了 `europe-west2`（伦敦）和 `europe-west6`（苏黎世），但 Google 的 `eu` 位置[只覆盖欧盟成员国](https://docs.cloud.google.com/gemini/platform/resources/data-residency)，所以这些部署位于欧盟，而不是英国或瑞士。任何其他位置（如 `asia-northeast1`）会被移到 `global`，并在代理日志中给出警告。`us` 和 `eu` 的调用比 `global` 贵 10%，该加价已计入花费追踪。

项目取值顺序是：部署上的 `vertex_project`，SDK 中的 `litellm.vertex_project`，环境变量 `VERTEXAI_PROJECT`。以上都未设置且设置了 `vertex_credentials` 或 `VERTEXAI_CREDENTIALS` 时，取凭据的 `project_id` 或 `quota_project_id`，然后是 `GOOGLE_CLOUD_PROJECT`。`vertex_credentials` 与 `VERTEXAI_CREDENTIALS` 都未设置时，取 `GOOGLE_CLOUD_PROJECT`，然后是 `GOOGLE_APPLICATION_CREDENTIALS` 指向的密钥文件，最后是 Application Default Credentials 经 gcloud 或元数据服务器找到的项目。以上途径都得不到项目时请求返回 400。LiteLLM 会把同一项目放进 `x-goog-user-project` 请求头，使配额与计费都落在请求 URL 中的项目上。`extra_headers` 里的 `x-goog-user-project` 请求头会被它替换。

```yaml showLineNumbers
model_list:
  - model_name: gemini-decision-2
    litellm_params:
      model: vertex_ai/gemini-decision-2
      vertex_project: my-project
      vertex_location: us
      vertex_credentials: /path/to/service_account.json
```

部署上的 `api_base` 指向 Private Service Connect 端点或位于 Vertex AI 之前的网关，并使用该部署的凭据。除非 base 已以 `/v1` 或 `/v1beta1` 结尾，LiteLLM 会在其后追加 `/v1`，然后再追加 `/projects/<project>/locations/<location>/decisions`。请求自带 `api_base` 或 `base_url` 时，除非管理员[允许客户端凭据](./proxy/clientside_auth.md#pass-user-llm-api-keys--api-base)，代理会拒绝该请求。即使管理员允许，请求还必须自带 Google access token 作为 `api_key`，否则返回 400。同样，代理的 Google 凭据永远不会发给客户端指定的主机。管理员当然也可以[允许请求自带 `vertex_location` 或 `vertex_project`](./proxy/clientside_auth.md#pass-provider-specific-params-eg-region-project-id-etc)，可以全代理放开，也可以在模型组的每个部署上逐个列出。请求中的取值会替代部署上的取值，调用按最终落到的位置计价。

### Eevo

<SinceVersion v="1.117.0" />

Eevo 的全球 API base 是 `https://eevo.io/api`。要让请求留在欧盟区域，请在代理上设置 `EEVO_API_BASE=https://eu.eevo.io/api`，或在部署上设置 `api_base`。在 Admin UI 的 **Add Model** 表单中，把 **API Base** 留空即可使用代理的 `EEVO_API_BASE`。

```yaml showLineNumbers
model_list:
  - model_name: eevo-1-eu
    litellm_params:
      model: eevo/eevo-1
      api_base: https://eu.eevo.io/api
      api_key: os.environ/EEVO_API_KEY
```

`eevo/eevo-1` 以及固定版本 `eevo/eevo-1.1` 到 `eevo/eevo-1.4` 按 Eevo 的标价计价，只收输入 token 费用，输出免费。Eevo 对 `eevo-1.0` 返回 400。

Eevo 以具名资产（named asset）接收图像。LiteLLM 会把 `/v1/decisions` 上 `input_image` 部分中的图像和 `/v1/systemone` 上 `images` 列表中的图像，按位置命名为 `litellm_image_1`、`litellm_image_2` 等发送，并跳过任何与你通过 `assets` 发送的资产名称开头相同的名字。图像达到 10 张或以上、或跳过之后剩余的名字不够用时，所有编号等宽，从 `litellm_image_01` 到 `litellm_image_10`。重复发送的图像复用其首次出现时的名字且只发送一次，其后的图像保持各自位置的名字。被 `drop_params` 丢弃的图像会空出一个名字，其后的图像同样保持自己的名字。因此 box 问题可以指名要找哪张图像，例如 "the dent in litellm_image_2"。Eevo 会把问题里出现的名字当作对该图像的又一次使用，于是再次发送并再次计费。你通过 `assets` 发送的图像保留自己的名字。LiteLLM 发给 TypeSafe 的 `input_image` 部分也按同样方式命名。

Eevo 接受带填充的标准 base64 的 PNG 和 JPEG。发送前 LiteLLM 会补齐缺失的 `=` 填充，并把 URL-safe base64（`-` 与 `_`）转换为标准 base64。其他类型的图像，或含其他字符（如换行符）的 base64，会得到 400，或在开启 `drop_params` 时被丢弃。

box 答案携带 Eevo 的 `found`，即目标出现在图像中的总体可能性。Eevo 没找到时 `box` 为 null，`/v1/systemone` 与 Eevo 一样省略 `confidence`，而 `/v1/decisions` 会返回 null。

Eevo 预览版的多选 choice 问题可在 `/v1/systemone` 上使用。在 choice 问题中加上 `"multiple": true`：

```json
{"type": "choice", "instructions": "Which actions should the agent take?", "multiple": true,
 "criteria": {"refuse": "Refuse", "refund": "Refund the duplicate", "escalate": "Escalate to billing"}}
```

答案在 `choices` 中按问题顺序列出所有概率不低于 0.5 的选项，并给出每个选项自己的概率，各概率之和不要求为 1：

```json
{"type": "choice", "multiple": true, "choices": ["refund", "escalate"],
 "probabilities": {"refuse": 0.07, "refund": 0.81, "escalate": 0.64}}
```

`/v1/decisions` 的 choice 问题不接受 `multiple` 字段。

### 自托管 Laya 与 Nimble

[Laya](https://github.com/NandhaKishorM/laya) 与 [Bespoke Nimble](https://github.com/bespokelabsai/nimble) 是你自己托管的决策模型。从包含 [LiteLLM #45260](https://github.com/BerriAI/litellm/pull/45260) 的构建起，它们成为 `/v1/decisions` 与 `/v1/systemone` 的提供商，你可以在 Admin UI 的 Models + Endpoints、Add Model 中添加它们，并把 Mode 设为 `Decisions - /v1/decisions`。更早的构建只在它们自己的网关路由上伺服这两个模型

| 模型 | 网关路由 | 服务端设置 |
|-------|---------------|-----------------|
| Laya | `/laya/v1/systemone` | `LAYA_API_BASE`，可选 `LAYA_API_KEY` |
| Bespoke Nimble | `/bespoke/v1/systemone` | `BESPOKE_API_BASE`，可选 `BESPOKE_API_KEY` |

`laya/*` 或 `bespoke/*` 部署只接受上表提供商表格中的模型名，其他任何名字都会在请求离开代理之前返回 400。Ollama 以 `bespoke/nimble` 伺服 Nimble。API base 必须是不含凭据、查询串和片段的 HTTP 或 HTTPS URL。`LAYA_API_KEY` 与 `BESPOKE_API_KEY` 只会发给 `api_base` 与 `LAYA_API_BASE` 或 `BESPOKE_API_BASE` 一致（忽略结尾的 `/` 或 `/v1`）的部署，部署上设置的 `api_key` 始终优先。两者的定价都是 $0，因为硬件费用由你承担；要在部署上设置自定义定价（Custom Pricing）来追踪花费

Laya、Nimble 和 Jev 也可以为 Auto Router 挑选模型档位。请求示例与分类器配置见[调用原生决策 API](./auto_router/decision_classifiers.md#call-a-native-decision-api)

## 基准测试

[决策模型基准测试](https://docs.litellm.ai/docs/decisions/benchmark)对比 LiteLLM 支持的每一个决策模型作为防护栏、Auto Router 分类器和 Lens Signals 的 LLM 评审时的准确率、成本与延迟。

## /v1/decisions

用 OpenAI 格式每种类型各问一个问题

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/v1/decisions' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
  "model": "luna",
  "input": [
    {
      "type": "message",
      "role": "user",
      "content": [
        {"type": "input_text", "text": "Customer wrote: I was charged twice for my order #4411 and want one of the charges refunded today."}
      ]
    }
  ],
  "questions": [
    {"type": "predicate", "name": "is_refund_request", "instructions": "Is the customer asking for a refund?"},
    {
      "type": "choice",
      "name": "needs_human",
      "instructions": "Should a human agent take over?",
      "choices": [{"value": true, "description": "billing dispute that needs a person"}, {"value": false}]
    },
    {
      "type": "score",
      "name": "frustration",
      "instructions": "How frustrated is the customer?",
      "levels": [{"label": "calm"}, {"label": "mildly annoyed"}, {"label": "angry", "description": "uses hostile language"}]
    }
  ]
}'
```

响应

```json keep-model-ids
{
  "model": "gpt-6-luna",
  "answers": [
    {"type": "predicate", "name": "is_refund_request", "probability": 1.0},
    {
      "type": "choice",
      "name": "needs_human",
      "choice": true,
      "probabilities": [{"value": true, "probability": 0.99}, {"value": false, "probability": 0.01}],
      "confidence": 0.98
    },
    {
      "type": "score",
      "name": "frustration",
      "score": 0.74,
      "probabilities": [
        {"value": 0, "label": "calm", "probability": 0.26},
        {"value": 1, "label": "mildly annoyed", "probability": 0.74},
        {"value": 2, "label": "angry", "probability": 0.0}
      ],
      "confidence": 0.61
    }
  ],
  "usage": {
    "input_tokens": 401,
    "input_tokens_details": {"cached_tokens": 0, "cache_write_tokens": 0},
    "output_tokens": 0,
    "output_tokens_details": {"reasoning_tokens": 0},
    "total_tokens": 401
  }
}
```

把 `"model"` 改为 `"jev"` 会把同样的问题发给 TypeSafe，并返回相同的结构

| 字段 | 类型 | 说明 |
|-------|------|-------------|
| `model` | string | 代理模型名，SDK 中也可用 `<provider>/<model>` |
| `input` | string 或 array | 字符串，或形如 `{"type": "message", "role": "user", "content": ...}` 的消息。`content` 为字符串，或由 `input_text`、`input_image` 和 [`input_json`](#json-输入) 部分组成的列表 |
| `questions` | array | 1 到 128 个问题。答案按相同顺序返回 |
| `safety_identifier` | string，可选 | 终端用户的稳定 ID。发送给 OpenAI。其他提供商返回 400，或在开启 `drop_params` 时丢弃 |
| `audio` | array，可选 | 最多 4 段音频剪辑，规则见[音频与视频输入](#音频与视频输入) |
| `videos` | array，可选 | 最多 2 段视频剪辑，规则见[音频与视频输入](#音频与视频输入) |

每个问题都带 `instructions`，以及可选的 `name`，后者会原样出现在答案中

| `type` | 额外字段 | 答案字段 |
|--------|--------------|---------------|
| `predicate` | 无 | `probability`：答案为 yes 的概率 |
| `choice` | `choices`：2 到 255 个 `{"value": string or boolean, "description": optional}` 条目 | `choice`、每个 value 的 `probabilities`、`confidence` |
| `score` | `levels`：2 到 10 个 `{"label": ..., "description": optional}` 条目，从低到高 | `score`（按概率加权的档位下标）、每个 level 的 `probabilities`、`confidence` |
| `box` | 无。TypeSafe `jev-1.14.0` 与 `jev-preview` 配合[图像请求头](#typesafe-图像box-问题与长上下文)、Eevo，或设置了 [`supports_box_questions: true`](#其他部署上的-box-问题) 的部署（TypeSafe 上同样需要该请求头） | `box` 含 `top`、`bottom`、`left` 和 `right`，以及 `confidence`；[Eevo](#eevo) 上还有 `found` |

模型不回答的问题会以 `{"type": "refusal", "name": ...}` 返回

### 图像输入

OpenAI、Gemini、Vertex AI、Cloudflare Clef、Nace、Eevo 和 TypeSafe 都接受 `input_image` 部分。TypeSafe 只有配合[图像请求头](#typesafe-图像box-问题与长上下文)才接受。[Eevo](#eevo) 只接受 PNG 或 JPEG。[Nace](./providers/nace.md#images) 只接受 data URL，且仅限 `drex-v2.0` 之外的模型 id。`image_url` 是图像 URL 或 data URL。`detail` 可选，仅 OpenAI 使用。

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/v1/decisions' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
  "model": "luna",
  "input": [
    {
      "type": "message",
      "role": "user",
      "content": [
        {"type": "input_text", "text": "Here is the swatch the customer uploaded."},
        {"type": "input_image", "image_url": "data:image/png;base64,<BASE64_PNG>", "detail": "low"}
      ]
    }
  ],
  "questions": [
    {"type": "predicate", "name": "is_red", "instructions": "Is the swatch mostly red?"},
    {
      "type": "choice",
      "name": "color",
      "instructions": "Which color dominates the swatch?",
      "choices": [{"value": "red"}, {"value": "green"}, {"value": "blue"}]
    }
  ],
  "safety_identifier": "user-1234"
}'
```

纯红色方块图像的响应

```json keep-model-ids
{
  "model": "gpt-6-luna",
  "answers": [
    {"type": "predicate", "name": "is_red", "probability": 1.0},
    {
      "type": "choice",
      "name": "color",
      "choice": "red",
      "probabilities": [
        {"value": "red", "probability": 1.0},
        {"value": "green", "probability": 0.0},
        {"value": "blue", "probability": 0.0}
      ],
      "confidence": 1.0
    }
  ],
  "usage": {
    "input_tokens": 277,
    "input_tokens_details": {"cached_tokens": 0, "cache_write_tokens": 0},
    "output_tokens": 0,
    "output_tokens_details": {"reasoning_tokens": 0},
    "total_tokens": 277
  }
}
```

把 `"model"` 改为 `"clef"` 会把图像发给 Cloudflare。Cloudflare 不接受 `safety_identifier`，请移除该字段或开启 `drop_params`。同一色块此时返回

```json
{
  "model": "clef",
  "answers": [
    {"type": "predicate", "name": "is_red", "probability": 0.995},
    {
      "type": "choice",
      "name": "color",
      "choice": "red",
      "probabilities": [
        {"value": "red", "probability": 0.9908},
        {"value": "green", "probability": 0.0043},
        {"value": "blue", "probability": 0.0049}
      ],
      "confidence": 0.9727
    }
  ],
  "usage": {
    "input_tokens": 289,
    "input_tokens_details": {"cached_tokens": 0, "cache_write_tokens": 0},
    "output_tokens": 0,
    "output_tokens_details": {"reasoning_tokens": 0},
    "total_tokens": 289
  }
}
```

调用 Cloudflare 之前，LiteLLM 会把图像 URL 下载为 data URL，并检查 Clef 的限制：每个请求最多 4 张图像，每张为不超过 4 MiB 的 PNG、JPEG 或 WebP，总计不超过 8 MiB。超限的请求会在调用 Cloudflare 之前得到 400。开启 `drop_params` 后，其他类型的图像会被丢弃，4 张图像的上限只统计剩下的图像。Cloudflare 收到的是拼接成 `state` 的文本部分和单独成列表的图像，因此模型看不到哪段文本挨着哪张图像。

其他提供商不接受图像，TypeSafe 也只在带图像请求头时接受。因此带上 `"model": "jev"`、不含 `safety_identifier` 也没有图像请求头的同一请求，会在调用 TypeSafe 之前被拒绝。

```json
{
  "error": {
    "message": "litellm.UnsupportedParamsError: typesafe does not support parameters: ['input_image'], for model=typesafe/jev-latest. To drop these, set `litellm.drop_params=True` or for proxy:\n\n`litellm_settings:\n drop_params: true`\n\n\nLiteLLM: model group 'jev' failed with the error above. No fallback was attempted.",
    "type": "invalid_request_error",
    "param": null,
    "code": "400"
  }
}
```

在 `litellm_settings` 或部署上设置 `drop_params: true` 后，LiteLLM 会丢弃图像并只发送文本。丢弃之后一条输入都不剩的请求仍然返回 400。

### JSON 输入

OpenAI 模型接受用户消息中的 `input_json` 部分。`data` 是一个对象或对象数组，LiteLLM 会把它原样发给提供商，与消息的其他部分并列。developer 或 system 消息中的 `input_json` 部分会得到 400，即使开启 `drop_params` 也是如此。

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/v1/decisions' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
  "model": "luna",
  "input": [
    {
      "type": "message",
      "role": "user",
      "content": [
        {"type": "input_text", "text": "Evaluate the ticket using the order evidence."},
        {"type": "input_json", "data": {"ticket": {"body": "Please refund the duplicate charge."}, "order": {"charges": [49, 49]}}}
      ]
    }
  ],
  "questions": [
    {"type": "predicate", "name": "duplicate_charge", "instructions": "Does the ticket describe a duplicate charge supported by the order?"}
  ]
}'
```

答案的结构与纯文本请求的答案相同。[`hide-secrets`](./proxy/guardrails/secret_detection.md) 防护栏也会检查 `data` 内部的键和字符串值，把每个值与其键一起读取，并在请求发给提供商之前把发现的每个密钥替换为 `[REDACTED]`。被脱敏的键若与同一对象中的另一个键冲突，会加上编号，例如 `[REDACTED] (2)`，因此不会丢失任何值。[LLM Shield Proxy](./proxy/guardrails/llm_shield_proxy.md) 防护栏会把 `data` 中键、字符串值和数字里的个人数据替换为替身值，被替换的数字会以字符串形式发送。其他读取消息文本的防护栏（如违禁关键词、OpenAI 内容审核和 Azure Content Safety）会把 `data` 当作 JSON 文本读取。Cisco AI Defense 无法重写 `data`，因此当它要求脱敏一个带有 `input_json` 的请求时，网关会以 400 拦截该请求，monitor 模式下也是如此。

其他提供商会在被调用之前返回指明 `input_json` 的 400。开启 `drop_params` 后，LiteLLM 丢弃 `input_json` 部分并发送其余内容。丢弃之后没有任何输入的请求仍然返回 400。`data` 不是对象或对象数组时，即使开启 `drop_params` 也会得到 400。

在负载均衡的模型组中，带 `input_json` 部分的请求只会发给接受它们的部署，不带的请求仍会用到每个部署。开启 `drop_params` 后，不接受 JSON 的部署仍会留在候选里并丢弃 JSON 部分，只要丢弃后还剩一些输入。若某部署在丢弃 JSON 部分以及它不接受的所有图像、developer 与 system 消息之后将没有任何输入，则会被跳过。因此用户消息只含 `input_json` 部分的请求只会发给接受 JSON 的部署。当组内没有任何部署能接下该请求时，它会得到指明 `input_json` 的 400，然后运行模型组的[回退机制](./proxy/reliability.md)（如果配置了）。未开启 `drop_params` 时，当所有接受 JSON 的部署都在冷却中，请求会得到同样的 400；在 1.108.x LTS 线上则会得到路由器的 429 冷却错误。开启 `drop_params` 后，这时不接受 JSON 的部署可以用剩余输入来作答。要让 JSON 请求只落在读取 JSON 的部署上，请把这些部署放进单独的模型组，并把 JSON 请求发到那个组。

## /v1/systemone

同一种请求的 System One 格式版本

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/v1/systemone' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
  "model": "jev",
  "state": "Customer wrote: I was charged twice for my order #4411 and want one of the charges refunded today.",
  "questions": {
    "is_refund_request": {"type": "noul", "instructions": "Is the customer asking for a refund?"},
    "urgency": {
      "type": "choice",
      "instructions": "How urgent is this?",
      "criteria": {"low": "can wait a week", "high": "needs action today"}
    },
    "frustration": {
      "type": "score",
      "instructions": "How frustrated is the customer?",
      "criteria": ["calm", "mildly annoyed", "angry"]
    }
  }
}'
```

响应

```json
{
  "model": "jev-1.13.0",
  "answers": {
    "is_refund_request": {"type": "noul", "noul": 0.99},
    "urgency": {
      "type": "choice",
      "choice": "high",
      "confidence": 1.0,
      "probabilities": {"low": 0.0, "high": 1.0}
    },
    "frustration": {
      "type": "score",
      "score": 0.95,
      "confidence": 0.86,
      "legend": {"0": "calm", "1": "mildly annoyed", "2": "angry"},
      "probabilities": {"0": 0.07, "1": 0.91, "2": 0.02}
    }
  },
  "usage": {"input_tokens": 391, "output_tokens": 67}
}
```

把 `"model"` 改为 `"luna"` 则改为询问 OpenAI，返回的仍是按问题名为键的 System One 答案

| 字段 | 类型 | 说明 |
|-------|------|-------------|
| `model` | string | 代理模型名，SDK 中也可用 `<provider>/<model>` |
| `state` | string、object 或 array | 被评判的对象，例如一条工单、一份文档或一段对话记录 |
| `questions` | object | 1 到 128 个具名问题。每个键都会成为 `answers` 中的一个键 |
| `images` | array，可选 | 图像 URL 或 data URL，提供商支持情况与规则见[图像输入](#图像输入) |
| `assets` | object，可选 | 以你在 `state` 中使用的名字为键的图像，每项为 `{"type": "image", "format": "png", "jpg" or "jpeg", "data_base64": ...}`。适用于配合[图像请求头](#typesafe-图像box-问题与长上下文)的 TypeSafe 和 [Eevo](#eevo) |
| `audio` | array，可选 | 最多 4 段音频剪辑，规则见[音频与视频输入](#音频与视频输入) |
| `videos` | array，可选 | 最多 2 段视频剪辑，规则见[音频与视频输入](#音频与视频输入) |

每个问题都有 `type` 和可选的 `instructions` 字段。问题上的其他额外字段会原样转发给 System One 提供商

| `type` | `criteria` | 答案字段 |
|--------|------------|---------------|
| `noul` | 可选对象，含 `true` 与 `false` 的描述。noul 问题需要 `instructions` 或 `criteria` | `noul`：答案为 true 的概率 |
| `choice` | 必填对象，把 1 到 255 个标签映射到描述 | `choice`、`confidence`、每个标签的 `probabilities`；或 [Eevo](#eevo) 上 `"multiple": true` 时的 `multiple`、`choices` 与 `probabilities` |
| `score` | 必填数组，含 1 到 10 个档位，从低到高 | `score`（0 到 levels - 1）、`confidence`、`legend`、每个档位的 `probabilities` |
| `box` | 无。TypeSafe `jev-1.14.0` 与 `jev-preview` 配合[图像请求头](#typesafe-图像box-问题与长上下文)、Eevo，或设置了 [`supports_box_questions: true`](#其他部署上的-box-问题) 的部署（TypeSafe 上同样需要该请求头） | `box` 含 `top`、`bottom`、`left` 和 `right`，以及 `confidence`；[Eevo](#eevo) 上还有 `found` |

在两条路由上，违反这些规则的请求（例如完全没有问题、choice 的 value 重复，或 `score` 问题给了 11 个档位）都会在调用任何提供商之前被 LiteLLM 以 400 拒绝

## 音频与视频输入

Gemini Decision 1、Gemini Decision 2 和 Cloudflare Clef-omni 可以连同文本一起接收音频与视频剪辑。剪辑放在顶层 `audio` 和 `videos` 字段中（在 `/v1/systemone` 上与 `state` 并列，在 `/v1/decisions` 上与 `input` 并列）。一个请求最多 4 段音频剪辑和 2 段视频剪辑。每段剪辑是一个 base64 data URL（如 `data:audio/wav;base64,...` 或 `data:video/mp4;base64,...`），不带媒体类型参数（如 `;base64` 之前的 `;codecs=`），也可以是一个对象（如 `{"content_type": "audio/wav", "base64": "..."}`）。`null` 或空列表表示没有该类型的剪辑。任何其他形式的剪辑或超出数量上限的请求都会在调用提供商之前得到 400。LiteLLM 会校验剪辑数量、形式，以及音频剪辑的媒体类型是否以 `audio/` 开头、视频剪辑的是否以 `video/` 开头。剪辑长度、大小和确切格式的限制由提供商决定。

```yaml showLineNumbers
model_list:
  - model_name: clef-omni
    litellm_params:
      model: cloudflare/clef-omni
      api_key: os.environ/CLOUDFLARE_API_KEY
```

代理还需要 `CLOUDFLARE_ACCOUNT_ID`，或部署上的 `api_base`，与其他 Clef 模型相同。用 `jq` 构造请求，这样长剪辑不必塞进命令行

```bash showLineNumbers
base64 < call.wav | tr -d '\n' > call.b64

jq -n --rawfile clip call.b64 '{
  model: "clef-omni",
  state: "Listen to the attached call recording.",
  audio: [{content_type: "audio/wav", base64: $clip}],
  questions: {
    asks_for_refund: {type: "noul", instructions: "Does the caller ask for a refund?"}
  }
}' > request.json

curl -X POST 'http://0.0.0.0:4000/v1/systemone' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d @request.json
```

LiteLLM 会查看成本映射表来判断哪些模型能接收剪辑；此时成本映射表标记了 `gemini/gemini-decision-1`、`gemini/gemini-decision-2`、`vertex_ai/gemini-decision-2` 和 `cloudflare/clef-omni`，并对音频剪辑额外标记了 `bivia/dec-1` 和 `bivia/bivia`。`v1.116.0-rc.1` 之前版本内置的成本映射表没有 `gemini/gemini-decision-2`，使用那份表的代理需要[Gemini 页面上的部署开关](./providers/gemini.md#decisions)。剪辑发给其他模型时会在调用提供商之前得到 400，错误信息指明 `audio` 或 `videos`。开启 `drop_params` 后，LiteLLM 直接丢弃剪辑（无论其格式是否正确）并继续转发请求的其余部分。`openai/` 与 `azure/` 上的部署无论开关如何都会拒绝剪辑。

### 其他部署上的音频与视频

<SinceVersion v="1.110.0" />

要把剪辑发给成本映射表未标记的部署，请在该部署的 `model_info` 中设置 `supports_audio_input: true`、`supports_video_input: true` 或两者。要在一台成本映射表已标记的部署上停用某类剪辑，请把对应开关设为 `false`。下面这个部署在 `cloudflare/clef-omni` 上保留视频、关闭音频。

```yaml showLineNumbers
model_list:
  - model_name: clef-omni-video-only
    litellm_params:
      model: cloudflare/clef-omni
      api_key: os.environ/CLOUDFLARE_API_KEY
    model_info:
      supports_audio_input: false
```

每个开关只对它自己那一类剪辑生效，且优先于成本映射表。`true` 为该部署打开那一类，`false` 关闭它，即使在 `cloudflare/clef-omni` 上也是如此，因此发给它的剪辑会得到与发给不支持音频或视频的模型相同的 400，或开启 `drop_params` 时同样被丢弃。没有开关的部署对那一类使用成本映射表。这些开关只在决策模型上生效。部署设置了 `mode` 时，它必须是 `decisions` 或 `evaluation`；没有设置时，成本映射表中该模型的 mode 必须是其中之一，或成本映射表没有列出该模型。因此对话部署上描述对话输入的 `supports_audio_input` 不会打开剪辑。取值必须是布尔值，任何其他值（如字符串 `"true"`）都不会打开剪辑，并且可能在该部署及其未设开关的同类部署上关闭剪辑。[其他部署上的 box 问题](#其他部署上的-box-问题)中关于通配部署的说明同样适用于这些开关。没有开关的部署可能继承同提供商同模型另一部署上设置的值，因此一个 `false` 也可能把同类未设开关部署上的剪辑关掉，而且在该部署被移除后这个值还可能留存。多个部署设置了不同取值时，未设置的那个会拿到什么取决于它们在配置中的顺序，所以只要某个部署为该模型设置了开关，就请在该模型的每个部署上都设置。在 SDK 中传 `model_info={"supports_audio_input": True}`。

在负载均衡的模型组中，带剪辑的请求只会按部署自己的开关或成本映射表发给接受剪辑的部署，不带剪辑的请求仍会用到每个部署。开启 `drop_params` 的部署会留在候选里并丢弃它不接受的剪辑。组内没有任何部署接受剪辑时，请求会发给整个组并得到指明 `audio` 或 `videos` 的 400。在 `litellm_settings` 或 `router_settings.default_litellm_params` 中设置 `drop_params: true` 后，每个部署都视为接受剪辑，剪辑请求会发给整个组，不接受剪辑的部署丢弃剪辑并基于其余输入作答。要让剪辑请求只落在读取剪辑的部署上，请把这些部署放进单独的模型组，并把剪辑请求发到那个组。

这些开关只控制 LiteLLM 发送什么。在部署上设 `true` 之前，请先确认提供商真的会读取剪辑，因为无论提供商是否使用，LiteLLM 都会发送。例如截至 2026 年 10 月，OpenRouter 的 `cloudflare/clef-omni` 路由会接收剪辑但按没有剪辑来作答，因此请通过 `cloudflare/clef-omni` 把剪辑发给 Clef-omni。

在 `v1.110.0` 之前，LiteLLM 不按部署应用这些开关。SDK 会忽略它们。在代理上，一个开关可能影响同一模型的每个部署，也可能毫无作用，取决于模型名的写法。带剪辑的请求发到负载均衡的模型组时，也可能落到不接受剪辑的部署并得到指明 `audio` 或 `videos` 的 400。

## TypeSafe 图像、box 问题与长上下文

TypeSafe Jev 1.14 能读取图像并回答 `box` 问题，TypeSafe 把这两项能力放在需要显式开启的请求头之后。代理会把任何以 `TypeSafe-Danger-Zone-` 开头的客户端请求头转发给 TypeSafe 部署，且只转发给 TypeSafe 部署。

| 请求头 | 开启的能力 |
|--------|------------------|
| `TypeSafe-Danger-Zone-Images: true` | `/v1/systemone` 上 `assets` 中的图像、`/v1/decisions` 上的 `input_image` 部分，以及两者的 `box` 问题 |
| `TypeSafe-Danger-Zone-Long-Context: true` | 超过 TypeSafe 每请求 64k token、每问题 32k token 默认上限的请求 |

请为 `assets` 中的每张图像命名，并在 `state` 中使用该名字，因为 TypeSafe 会拒绝 state 从未提到的资产。下面这个请求询问照片中是否有红色方块以及它的位置

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/v1/systemone' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-H 'TypeSafe-Danger-Zone-Images: true' \
-d '{
  "model": "jev-1.14.0",
  "state": {"photo": "photo-7f3a9c"},
  "assets": {
    "photo-7f3a9c": {"type": "image", "format": "png", "data_base64": "<BASE64_PNG>"}
  },
  "questions": {
    "has_red_square": {"type": "noul", "instructions": "Is there a red square in `photo`?"},
    "red_square": {"type": "box", "instructions": "the red square in `photo`"}
  }
}'
```

box 的四条边是相对图像高宽的比例，从左上角量起

```json
{
  "model": "jev-1.14.0",
  "answers": {
    "has_red_square": {"type": "noul", "noul": 0.99},
    "red_square": {"type": "box", "box": {"top": 0.11, "bottom": 0.51, "left": 0.49, "right": 0.83}, "confidence": 0.94}
  },
  "usage": {"input_tokens": 756, "output_tokens": 39}
}
```

在 `/v1/decisions` 上，用 `input_image` 部分并带同一请求头发送图像。LiteLLM 会把每张 PNG 或 JPEG 按位置命名为 `litellm_image_1`、`litellm_image_2` 等资产，把该名字放在图像原本所在的文本位置，并先下载图像 URL。图像达到 10 张或以上时所有编号等宽，从 `litellm_image_01` 到 `litellm_image_10`；重复的图像复用首次的名字且只发送一次。TypeSafe 会把问题中出现的名字当作对该图像的又一次使用并再次计费。`box` 问题会以 `{"type": "box", "name": ..., "box": {...}, "confidence": ...}` 的形式出现在 `answers` 中它原本的位置上。

没有部署级开关时，`box` 只在 `jev-1.14.0` 和 `jev-preview` 上可用，且必须带图像请求头，即使请求不含图像。发给其他模型的 box 问题（包括 `jev-1.13.0` 和 `jev-latest`）或缺头的请求会在调用提供商之前得到 400；开启 `drop_params` 后 LiteLLM 丢弃该问题。部署的 [`supports_box_questions`](#其他部署上的-box-问题) 开关会改变哪些模型接受 box 问题，但 TypeSafe 部署仍需要请求头。被丢弃的问题在 `/v1/decisions` 上以 `{"type": "refusal"}` 返回，在 `/v1/systemone` 上则不出现在 `answers` 中。没有图像请求头时，TypeSafe 对 `assets` 和 `input_image` 部分的处理与不接受图像输入的提供商相同：同样的 400 或丢弃；开启 `drop_params` 后，LiteLLM 还会丢弃无法读取的 `assets` 条目并保留其余条目。

在 SDK 中，把请求头放进 `extra_headers`

```python showLineNumbers
import litellm

response = litellm.systemone(
    model="typesafe/jev-1.14.0",
    state={"photo": "photo-7f3a9c"},
    assets={"photo-7f3a9c": {"type": "image", "format": "png", "data_base64": "<BASE64_PNG>"}},
    questions={"red_square": {"type": "box", "instructions": "the red square in `photo`"}},
    extra_headers={"TypeSafe-Danger-Zone-Images": "true"},
)
print(response.answers["red_square"].box)
```

### 其他部署上的 box 问题

LiteLLM 读取成本映射表来判断哪些模型接受 `box` 问题。成本映射表标记了 [Eevo](#eevo) 模型和若干 TypeSafe 版本等，`/v1/model/info` 会在它标记的每个模型上显示 `supports_box_questions: true`。要把 box 问题发给成本映射表未标记的部署，请在该部署的 `model_info` 中设置 `supports_box_questions: true`。

```yaml showLineNumbers
model_list:
  - model_name: jev
    litellm_params:
      model: typesafe/jev-latest
      api_key: os.environ/TYPESAFE_API_KEY
    model_info:
      supports_box_questions: true
```

TypeSafe 的 box 问题仍需要[图像请求头](#typesafe-图像box-问题与长上下文)。如上所示随每个请求发送，或设置在部署的 `extra_headers` 中。其他路由上调用 TypeSafe API 的部署必须使用 `extra_headers`，因为代理只把客户端的 TypeSafe 请求头转发给 `typesafe/` 部署。

部署开关优先于成本映射表。`true` 为该部署打开 box 问题，`false` 关闭它，即使在 `jev-1.14.0` 和 `jev-preview` 上也是如此，因此发给它的 box 问题会得到与发给不支持 box 的模型相同的 400，或开启 `drop_params` 时同样被丢弃。没有开关的部署使用成本映射表。取值必须是布尔值，任何其他值（如字符串 `"true"`）都视为没有开关，该部署使用成本映射表，其他部署不受影响。在 `typesafe/*` 这类通配部署上，开关作用于该部署匹配的每个模型。在 SDK 中传 `model_info={"supports_box_questions": True}`。代理会忽略请求体顶层的 `model_info` 字段。

开关只控制 LiteLLM 发送什么，提供商仍需作答。开关打开时，即使 `drop_params` 已开启，LiteLLM 也会发送 box 问题，因此拒绝 box 问题的模型会让整个请求以提供商的错误失败。`typesafe/jev-latest` 是一个别名，TypeSafe 可以把它挪到别的模型上；只要它伺服的仍是 `jev-1.14.0`（每个响应都会在 `model` 字段中写明），它就能回答 box 问题。OpenAI 不回答 box 问题，因此带开关的 OpenAI 部署仍会以 OpenAI 对发往 `gpt-6-luna` 的 box 问题返回的 400 失败。在自托管服务器或托管 Jev 的路由（如 OpenRouter 或 Databricks）上设置开关之前，请先确认它真的会回答 box 问题。

未设置开关的部署可能继承同提供商同模型另一部署上设置的 `true`，因此一个 `true` 也会为同类未设开关的部署打开 box 问题。只有 `true` 会传播到其他部署：`false` 只影响设置它的部署，非布尔值不影响任何部署，部署在配置中的顺序也无关紧要。一旦该提供商和模型下不再有部署设置 `true`（例如你删掉最后一个或改掉它的开关），它的未设开关部署会在代理加载变更后立即恢复使用成本映射表。只要某个部署为该模型设置了开关，就请在该模型的每个部署上都设置。在 `v1.111.0-rc.1` 之前，任何取值都会传播到未设开关的同类部署：一个 `false` 或非布尔值也可能把它们上面的 box 问题关掉，该值在设置它的部署被移除后还可能留存，而且多个部署设置不同取值时，未设置的那个会拿到什么取决于它们在配置中的顺序。在 `v1.107.0-rc.1` 之前，部署自己的取值不能压过同提供商同模型的其他部署，因此同一个提供商和模型上无法混用 `true` 与 `false`。

## SDK 用法

SDK 为每种请求格式提供一个函数。`litellm.decisions` 接受 OpenAI Decisions 形状（`input`、`questions` 列表和可选的 `safety_identifier`），返回 OpenAI 响应，`answers` 是列表。`litellm.systemone` 接受 System One 形状（`state` 和以问题名为键的 `questions` 映射），返回 System One 响应，`answers` 以问题名为键。两者都适用于所有受支持的提供商，因此按你要写的请求形状选函数，而不是按你调用的提供商。

```python showLineNumbers title="OpenAI Decisions 格式" keep-model-ids
import os
import litellm

os.environ["OPENAI_API_KEY"] = ""

response = litellm.decisions(
    model="openai/gpt-6-luna",
    input="Customer wrote: I was charged twice for my order #4411 and want one of the charges refunded today.",
    questions=[
        {"type": "predicate", "name": "is_refund_request", "instructions": "Is the customer asking for a refund?"},
    ],
)
print(response.answers[0].probability)
print(response.usage)
```

```python showLineNumbers title="System One 格式"
import os
import litellm

os.environ["TYPESAFE_API_KEY"] = ""

response = litellm.systemone(
    model="typesafe/jev-latest",
    state="Customer wrote: I was charged twice for my order #4411 and want one of the charges refunded today.",
    questions={
        "is_refund_request": {"type": "noul", "instructions": "Is the customer asking for a refund?"},
    },
)
print(response.answers["is_refund_request"].noul)
```

异步版本是 `litellm.adecisions` 和 `litellm.asystemone`，参数相同。

```python showLineNumbers
import asyncio
import os
import litellm

os.environ["TYPESAFE_API_KEY"] = ""

async def main():
    response = await litellm.asystemone(
        model="typesafe/jev-latest",
        state="Customer wrote: I was charged twice for my order #4411 and want one of the charges refunded today.",
        questions={
            "is_refund_request": {"type": "noul", "instructions": "Is the customer asking for a refund?"},
        },
    )
    print(response.answers["is_refund_request"].noul)

asyncio.run(main())
```

这四个函数都接受 `safety_identifier`、`api_key`、`api_base`、`timeout`、`custom_llm_provider`、`extra_headers`、`model_info`，以及[音频与视频输入](#音频与视频输入)中描述的 `audio` 和 `videos` 剪辑。`litellm.systemone` 和 `litellm.asystemone` 还接受 `images`（图像 URL 或 data URL 的列表）和 `assets`（[TypeSafe 图像、box 问题与长上下文](#typesafe-图像box-问题与长上下文)中描述的 TypeSafe 图像映射）。把 `images` 传给 `litellm.decisions` 会抛出 `BadRequestError`，除非 `drop_params` 已开启，因为 OpenAI 格式以 `input_image` 部分携带图像。把 `input` 传给 `litellm.systemone` 会抛出指向 `litellm.decisions` 的 `BadRequestError`。把 `state` 传给 `litellm.decisions` 对既有调用方仍然有效：它按 System One 格式发送，并发出指向 `litellm.systemone` 的 `UserWarning`。前缀不属于受支持提供商的模型会以列出受支持提供商的 `BadRequestError` 失败。

经由 Router 时同样是这套划分：`router.decisions` 与 `router.adecisions` 接受 OpenAI 形状，`router.systemone` 与 `router.asystemone` 接受 System One 形状。在代理上，`/v1/systemone` 请求以调用类型 `asystemone` 记录日志，`/v1/decisions` 请求以 `adecisions` 记录。

:::info[从 v1.104.x 升级]
在 v1.104.2 到 v1.104.x 中，`litellm.decisions` 同时接受两种形状，并根据你传的是 `input` 还是 `state` 来选择格式。这些调用保持原样继续可用，只是带一条 `UserWarning`。方便时请把 `litellm.decisions(state=...)` 改名为 `litellm.systemone(state=...)`，参数保持不变。
:::

### 通过 LiteLLM 代理发送决策调用

给模型加上 `litellm_proxy/` 前缀即可把调用发到另一个 LiteLLM 代理。`litellm.decisions` 调用发往该代理的 `/v1/decisions`，`litellm.systemone` 调用发往它的 `/v1/systemone`，因此代理的虚拟密钥（virtual key）需要有你所调用路由的访问权限。答案包含直连该模型时返回的字段，调用的成本取该代理的 `x-litellm-response-cost` 响应头，否则取前缀之后模型在成本映射表中的价格。

```python showLineNumbers title="经 LiteLLM 代理的 SDK"
import os
import litellm

os.environ["LITELLM_PROXY_API_BASE"] = "https://litellm.example.com"
os.environ["LITELLM_PROXY_API_KEY"] = "sk-..."

response = litellm.systemone(
    model="litellm_proxy/jev",
    state="Customer wrote: I was charged twice for my order #4411 and want one of the charges refunded today.",
    questions={
        "is_refund_request": {"type": "noul", "instructions": "Is the customer asking for a refund?"},
    },
)
print(response.answers["is_refund_request"].noul)
```

在调用上加 `use_litellm_proxy=True`，或设置 `litellm.use_litellm_proxy = True`，即可把不带前缀的模型发往同一代理。你在调用上传的 `drop_params` 也会传给代理，而全局的 `litellm.drop_params` 只在本地生效。

在代理上，`litellm_proxy/` 部署把决策调用转发到其 `api_base` 指定的 LiteLLM 代理。部署自己的 `drop_params` 也会传给那个代理，而 `litellm_settings` 中的 `drop_params` 只在本地生效。

```yaml showLineNumbers
model_list:
  - model_name: jev
    litellm_params:
      model: litellm_proxy/jev
      api_base: https://litellm.example.com
      api_key: os.environ/UPSTREAM_LITELLM_KEY
    model_info:
      mode: decisions
```

## 限制

OpenAI 要求每个问题都有 `instructions`，且 choice 至少 2 个选项、score 至少 2 个档位。System One 问题没有 `instructions` 而发给 OpenAI 模型时，LiteLLM 会填入一条通用指令，例如 "Which choice best fits the input?"，并把 noul 问题的 `criteria` 折进 OpenAI 看到的指令里。只有一个标签的 choice 或只有一个档位的 score 在 OpenAI 上没有对应物，LiteLLM 会在调用 OpenAI 之前以 400 拒绝

choice 问题不能同时含有文本相同的布尔值和字符串，例如 `true` 与 `"true"`，因为 System One 提供商以文本作为 choice 的键。LiteLLM 会以 400 拒绝该请求

vLLM 每个请求最多 64 个问题、每个 `choice` 26 个选项、每个 `score` 10 个档位，见其 [Structured Decisions](https://github.com/vllm-project/vllm/blob/v0.32.0/docs/serving/online_serving/structured_decisions.md#limits) 文档的 Limits 一节

## 在 Admin UI 中试用

### 添加决策模型

进入 **Models + Endpoints**，打开 **Add Model** 标签页并选择提供商，例如 OpenAI。在 **LiteLLM Model Name(s)** 下选择决策模型，例如 `gpt-6-luna`，随后会出现 **Decision model** 提示确认选择，并附上 Decisions 演练场的链接。像其他模型一样填入提供商凭据，然后点击 **Add Model**。之后该模型就能以公开的模型名在 `/v1/decisions` 和 `/v1/systemone` 上作答。需要端点 URL 的提供商（如 Databricks 和 Microsoft Foundry）在 **API Base** 字段中填写，对应[代理配置](#proxy-setup)中的 `api_base`。可选的 **Mode** 下拉框自 `v1.107.0-rc.1` 起有 **Decisions - /v1/decisions** 选项（在 `v1.106.0` 中名为 **Evaluation - /v1/decisions**），用于通过 `/v1/decisions` 做健康检查。

<Image img={require('../img/decisions_add_model.png')} alt="选中 OpenAI 与 gpt-6-luna 的 Add Model 表单，显示 Decision model 提示" />

### Decisions 演练场

演练场的 **Decisions** 标签页（Beta）向两条路由都发送请求。在 `LITELLM_PROXY_BASE_URL/ui/?page=llm-playground&tab=system-one` 打开它，或进入 **Playground** 后选择 **Decisions**。**Endpoint** 选择器选择 `/v1/decisions`（OpenAI Decisions 格式）或 `/v1/systemone`（System One 格式）。**Model** 选择器列出 `model_list` 中的决策模型，例如[代理配置](#proxy-setup)中的 `jev`；没有任何决策模型的代理会显示 **Add a decision model** 链接。`luna` 这类 OpenAI 决策模型要等其 `model_info` 设置了 `mode: evaluation` 才会列出。

```yaml showLineNumbers keep-model-ids
model_list:
  - model_name: luna
    litellm_params:
      model: openai/gpt-6-luna
      api_key: os.environ/OPENAI_API_KEY
    model_info:
      mode: evaluation
```

**API key** 选择密钥。**Current UI Session** 使用你的仪表板登录身份，**Virtual Key** 把调用记到你粘贴的密钥名下。**Load example** 会填入四个示例请求之一：**Triage a bug report**、**Route a support ticket**、**Moderate a forum comment** 或 **Score a sales lead**。表单初始为空，橡皮擦按钮清空表单。在 **Input** 中输入模型要阅读的文本，然后为每个问题填写 **Name**、**Answer type** 和 **Instructions**。答案类型在 `/v1/systemone` 上是 **Choice**、**Yes / no** 和 **Score**，在 `/v1/decisions` 上是 **Predicate**、**Choice** 和 **Score**，后者还接受可选的 **Safety identifier**。**Add question** 添加一张卡片，垃圾桶按钮删除问题、选项和档位。**cURL** 标签页把同一请求显示为随你编辑而更新的 curl 命令，表单没有问题后 **Copy cURL** 可复制它。表单只接受文本，图像、音频和视频输入请用 curl 或 SDK 发送。

表单能捕捉到的问题（如 **Input** 为空）会列在 **Send** 上方，修好之前 **Send** 保持禁用。另一些问题在发送后由提供商返回，例如 `/v1/systemone` 上既无 instructions 也无 **Yes means** 或 **No means** 的 yes / no 问题。调用返回后，每个问题显示其答案与概率，**Response** 标题显示延迟、响应中的模型名和 token 用量。**Raw response** 打开 JSON 响应体。出错时（例如密钥错误返回 401）会显示 **Decisions request failed** 和错误信息，而不是答案。

<Image img={require('../img/decisions_playground_systemone.png')} alt="选择 /v1/systemone 与 jev 模型的 Decisions 演练场，Form 标签页中为 bug 报告分诊示例及其答案" />

<Image img={require('../img/decisions_playground_openai.png')} alt="选择 /v1/decisions 与 luna 模型的 Decisions 演练场，bug 报告分诊示例含 choice、predicate 和 score 问题及其答案" />

该标签页存在于 `v1.106.0` 及之后版本，`v1.104.2` 和 `v1.105.0` 中没有。`v1.106.0` 初始就填好第一个示例，用下拉框而不是 **Load example** 选择其他示例，并把橡皮擦标注为 **Clear**。

## 把决策模型用作防护栏

[Decision Model 防护栏](./proxy/guardrails/decision_model.md)就每个请求或响应向你编写的问题询问任何[受支持的决策模型](#支持的提供商)，当概率达到阈值时拦截或记录该调用

## 决策路由与透传路由

[OpenRouter 透传](./providers/openrouter.md#through-the-openrouter-pass-through)在 `/openrouter/alpha/decisions` 上只把原始请求转发给 OpenRouter。`/v1/decisions` 与 `/v1/systemone` 使用 `model_list` 中的模型，因此你可以更换提供商、做负载均衡并按部署设置密钥，而无需修改请求体

## 从 TypeSafe 透传迁移

TypeSafe 透传在 `v1.113.0` 中被移除。升级到该版本或更高版本后，`/typesafe/...` 会返回 404。Jev 可通过 `/v1/systemone` 和 `/v1/decisions` 使用。你需要配置一个模型部署，因为统一路由使用 `model_list`，而不是把任意旧路径直接转发给 TypeSafe。

在代理上设置 `TYPESAFE_API_KEY`，并把下面的部署加入其配置。客户端用 `LITELLM_API_KEY` 中的 LiteLLM 密钥做身份验证（不是 TypeSafe 密钥）。

```yaml showLineNumbers keep-model-ids
model_list:
  - model_name: jev
    litellm_params:
      model: typesafe/jev-1.14.0
      api_key: os.environ/TYPESAFE_API_KEY
```

对已有的 System One 请求，把路径从 `/typesafe/v1/systemone` 改为 `/v1/systemone`，并把 `model` 设为部署名 `jev`。`state` 与 `questions` 映射保持不变。图像请发送 JSON 而不是 multipart 上传。PNG 和 JPEG 图像在 `/v1/systemone` 上是 base64 `assets`，在 `/v1/decisions` 上是 `input_image` 部分。两者都要求 `TypeSafe-Danger-Zone-Images: true`。

把 `<BASE64_PNG>` 替换为 PNG 的 base64 字节（不带 data URL 前缀）。资产名必须出现在 `state` 中。

```bash showLineNumbers
curl -X POST 'http://localhost:4000/v1/systemone' \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H 'Content-Type: application/json' \
  -H 'TypeSafe-Danger-Zone-Images: true' \
  -d '{
    "model": "jev",
    "state": {"photo": "photo-red"},
    "assets": {
      "photo-red": {"type": "image", "format": "png", "data_base64": "<BASE64_PNG>"}
    },
    "questions": {
      "red": {"type": "noul", "instructions": "Is the image mostly red?"}
    }
  }'
```

OpenAI 形状的请求使用 `/v1/decisions`，带 `input` 和 questions 数组。此时 PNG 字节需要 `data:image/png;base64,` 前缀。JPEG 在 assets 中用 `format: "jpeg"`，或在图像 URL 中用 `data:image/jpeg;base64,` 前缀。

```bash showLineNumbers
curl -X POST 'http://localhost:4000/v1/decisions' \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H 'Content-Type: application/json' \
  -H 'TypeSafe-Danger-Zone-Images: true' \
  -d '{
    "model": "jev",
    "input": [{
      "type": "message",
      "role": "user",
      "content": [
        {"type": "input_text", "text": "Inspect this photo."},
        {"type": "input_image", "image_url": "data:image/png;base64,<BASE64_PNG>"}
      ]
    }],
    "questions": [
      {"name": "red", "type": "predicate", "instructions": "Is the image mostly red?"}
    ]
  }'
```

这些请求形状经由一个 512x512 PNG 在真实代理与 TypeSafe Jev 1.14.0 上测试过。移除后两条统一路由都返回 200，旧的透传路由返回 404。其他图像问题与选择开启的请求头见 [TypeSafe 图像、box 问题与长上下文](#typesafe-图像box-问题与长上下文)。欧盟 Jev、Laya、Bespoke 与 OpenRouter 透传是独立的集成，不受此变更影响。
