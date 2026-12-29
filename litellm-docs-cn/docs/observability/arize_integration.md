---
title: "LiteLLM AI 网关的 Arize AX 追踪"
sidebar_label: "Arize AX"
description: "将 LiteLLM 追踪数据从 Python SDK 或 AI 网关发送到 Arize AX，支持按团队与按密钥的凭据、追踪采样以及第二后端。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Arize AX

如果你需要功能完备的 [Arize AI](https://arize.com/?utm_source=litellm-docs&utm_medium=partner&utm_campaign=partner-docs&utm_content=arize-ax-integration) 平台来做生产级 LLM 可观测性与评估（可选托管云或企业自托管部署），请选用 Arize AX。

Arize AX 与 [Arize Phoenix](https://arize.com/phoenix/) 是两个不同的产品：Phoenix 是面向本地开发、实验与自托管工作流的开源追踪与评估项目。LiteLLM 同时支持这两个后端，但它们使用的回调、凭据与端点各不相同。如果你要把追踪数据发送到 Phoenix，请改用 [Arize Phoenix 配置指南](./phoenix_integration)。

关于生产环境评估工作流，可参考 Arize 的[智能体评估指南](https://arize.com/ai-agents/agent-evaluation/)与 [LLM 评估指南](https://arize.com/resources/llm-evaluation/)，其中给出了利用追踪数据调试失败、比较模型行为、提升智能体可靠性的示例。

:::info
我们希望知道如何把回调做得更好！欢迎与 LiteLLM [创始人](https://calendly.com/d/4mp-gd3-k5k/berriai-1-1-onboarding-litellm-hosted-version)约聊，或加入我们的 [discord](https://discord.gg/wuPM9dRgDw)
:::

## 前置要求

```shell
uv add litellm
```

## 快速开始

<Tabs>
<TabItem value="python" label="SDK">

```python
import litellm
import os

os.environ["LITELLM_OTEL_V2"] = "true"
os.environ["ARIZE_SPACE_ID"] = ""
os.environ["ARIZE_API_KEY"] = ""
os.environ["ARIZE_PROJECT_NAME"] = ""   # recommended: names the project traces land in
# LLM API Keys
os.environ["OPENAI_API_KEY"] = ""

# set arize as a callback, litellm will send the data to arize
litellm.callbacks = ["arize"]

# openai call
response = litellm.completion(
  model="{{openai_large}}",
  messages=[
    {"role": "user", "content": "Hi 👋 - i'm openai"}
  ]
)
```

</TabItem>
<TabItem value="proxy" label="LiteLLM Proxy">

1. 配置 config.yaml

```yaml
model_list:
  - model_name: {{openai_large}}
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY

litellm_settings:
  callbacks: ["arize"]
```

2. 设置你的凭据

```shell
LITELLM_OTEL_V2=true
ARIZE_SPACE_ID="your-space-id"
ARIZE_API_KEY="your-api-key"
ARIZE_PROJECT_NAME="your-project-name"   # recommended: names the project traces land in
```

3. 启动 LiteLLM 代理服务器

```bash
litellm --config /path/to/config.yaml
```

4. 测试一下！

```bash
curl -L -X POST 'http://0.0.0.0:4000/v1/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
  "model": "{{openai_large}}",
  "messages": [
    {
      "role": "user",
      "content": "Hey, how are you?"
    }
  ]
}'
```

</TabItem>
</Tabs>

## Arize 会展示什么

打开你的 Arize 项目；追踪记录会出现在 `ARIZE_PROJECT_NAME` 指定的项目下，或团队 / 密钥各自的 [`arize_project_name`](#send-a-teams-or-keys-traces-to-its-own-project) 指定的项目下。每个请求都会在请求根节点下显示为一个 `chat <model>` span。

`openinference` 映射器会在 LLM 调用 span 上，把 OpenInference 词汇与规范的 `gen_ai.*` 键一并打上，因此 Arize 能读取它的原生架构，同时不会丢失规范键。这涵盖 `llm.model_name` 与 `llm.provider`、`llm.token_count.*` 用量拆分、`llm.invocation_parameters`、内容捕获开启时的 `llm.input_messages.*` 与 `llm.output_messages.*` 消息数组，以及工具定义对应的 `llm.tools.*`。权威词汇表见[完整属性表](./opentelemetry_v2#seeing-your-traces)或 [OpenInference 规范](https://github.com/Arize-ai/openinference/blob/main/spec/semantic_conventions.md)。

该映射器还会把每一条助手工具调用写成结构化的 `llm.output_messages.{idx}.message.tool_calls.{idx}.tool_call.*` 属性，并把白名单内的请求元数据写成 `metadata` 属性，因此 Arize 的 LLM 视图能展示工具名称与参数，元数据面板也会用与 `litellm.metadata.*` 相同的白名单填充。在此之前，一次工具调用回复只会显示为 `{"role": "assistant", "content": null}`，且元数据面板为空。相关属性、`mapper_names` 设置与属性预算见 [OpenInference 工具调用与元数据](./opentelemetry_v2#openinference-tool-calls-and-metadata)。

`arize` 预设已经替你指定了 `openinference` 映射器，所以无需额外设置。只有当你通过通用 OTLP 路径、经由自己的采集器转发发往 Arize 的 span 时，才需要用到 `MAPPER_NAMES`（或 `callback_settings.otel.mapper_names`）。

![LiteLLM trace in Arize](/img/observability/otel_v2_arize.png)

## 配置

| 变量 | 是否必填 | 说明 |
|---|---|---|
| `ARIZE_SPACE_ID` | 是 | `ARIZE_SPACE_KEY` 是已弃用的旧名，为向后兼容仍会读取；新配置请使用 `ARIZE_SPACE_ID` |
| `ARIZE_API_KEY` | 是 | |
| `ARIZE_PROJECT_NAME` | 否 | 指定追踪记录落入的项目名。没有强制校验，缺少它 span 也不会被拒收，但建议设置，确保追踪数据按预期分组。拥有独立 Arize 凭据的团队或密钥可以[自选项目](#send-a-teams-or-keys-traces-to-its-own-project) |
| `ARIZE_ENDPOINT` | 否 | gRPC 端点，默认 `https://otlp.arize.com/v1` |
| `ARIZE_HTTP_ENDPOINT` | 否 | 若要走 HTTP 导出，用它替代 `ARIZE_ENDPOINT` |

设置 `ARIZE_ENDPOINT` 表示走 gRPC，设置 `ARIZE_HTTP_ENDPOINT` 表示走 HTTP；两者都未设置时，litellm 使用 gRPC 默认值。

## 高级用法

### 同时发送到 Arize 与其他后端

各预设可以组合使用，列出多个回调即可把同一批追踪数据以各家工具的原生格式分别发送：

```yaml
litellm_settings:
  callbacks: ["arize", "langfuse_otel"]
```

### 按团队与按密钥配置凭据 {#pass-arize-spacekey-per-request}

Arize 支持按请求携带凭据，因此不同团队或不同密钥可以写入不同的 Arize 空间，无需另起代理。按[按密钥 / 按团队凭据](./opentelemetry_v2#per-key--per-team-credentials-multi-tenant)的说明，在团队或密钥上设置 `arize_space_id` 与 `arize_api_key`。

### 把团队或密钥的追踪发送到它自己的项目 {#send-a-teams-or-keys-traces-to-its-own-project}

一个 Arize 空间可以为每个密钥各存一个项目。在承载该团队 / 密钥自身 `arize_space_id` 与 `arize_api_key` 的 `callback_vars` 里加上 `arize_project_name`，该租户的追踪记录就会落入这个项目，而不是 `ARIZE_PROJECT_NAME` 指定的那个项目。同一空间下、项目不同的两个密钥会各自独立导出；不填该字段、或将其设为 `null` 或空字符串的密钥，则继续使用 `ARIZE_PROJECT_NAME` 项目。

```shell
curl -X POST 'http://localhost:4000/key/generate' \
  -H "Authorization: Bearer $LITELLM_API_KEY" -H 'Content-Type: application/json' \
  -d '{
    "metadata": {
      "logging": [{
        "callback_name": "arize",
        "callback_type": "success",
        "callback_vars": {
          "arize_space_id": "...",
          "arize_api_key": "...",
          "arize_project_name": "checkout-service"
        }
      }]
    }
  }'
```

已有密钥可在 `/key/update` 上传同一个字段，团队则在 `/team/<team-id>/callback` 上设置。代理发送项目名的方式与发送 `ARIZE_PROJECT_NAME` 相同，即作为该租户导出数据上的 `model_id` 资源属性。它只在鉴权时解析出的密钥或团队上读取项目名，因此调用方无法通过在请求体或元数据里塞入 `arize_project_name` 来挪动自己的追踪数据。

当该条目通过 `litellm_credential_name` 从存储凭据中获取 Arize 凭据时，凭据里同样可以存放 `arize_project_name`。条目 `callback_vars` 里直接设置的项目名优先于凭据中的项目名。

这项设置需要 `LITELLM_OTEL_V2=true`，且只与租户自身的 Arize 凭据搭配生效。依赖代理 Arize 空间的密钥会继续导出到 `ARIZE_PROJECT_NAME` 项目。在 `arize` 以外的回调上、仅在 `failure` 时触发的回调上、在未启用 OpenTelemetry v2 的代理上、或以非字符串的取值，通过 `/key/generate`、`/key/update` 或 `/team/<team-id>/callback` 保存该设置都会返回错误。

### 按团队或密钥抽样追踪 {#sample-a-teams-or-keys-traces}

要只把某个租户的一部分请求发送到其 Arize 空间，可在同一 `callback_vars` 里加入 `arize_success_sampling_rate` 与 `arize_error_sampling_rate`。两者都取 `0.0` 到 `1.0` 之间的数值：`0.1` 约保留十分之一的请求，`0.0` 一个不留，未设置的速率则保留全部请求。带有失败 span 的请求按错误速率判定，其余请求按成功速率判定，因此错误速率高于成功速率时会保留更多失败样本。保存超出该范围的速率，或在 `arize` 以外的回调上保存，都会返回错误。

```shell
curl -X POST 'http://localhost:4000/team/<team-id>/callback' \
  -H "Authorization: Bearer $LITELLM_API_KEY" -H 'Content-Type: application/json' \
  -d '{
    "callback_name": "arize",
    "callback_type": "success_and_failure",
    "callback_vars": {
      "arize_space_id": "...",
      "arize_api_key": "...",
      "arize_success_sampling_rate": "0.1",
      "arize_error_sampling_rate": "1.0"
    }
  }'
```

设置 `LITELLM_OTEL_V2=true` 时，代理会以整个请求为单位决定保留或丢弃——从 HTTP 请求 span 到模型调用再到花费写入——判定依据是该请求的 trace ID。对同一 trace ID 与结果，每个 pod 和 worker 都会得出相同结论，因此当调用方（通常是智能体或内部服务）用一个 W3C `traceparent` 发送多个请求时，租户要么看到全部，要么一个都看不到，无论负载均衡如何分发。没有 `traceparent` 的请求会自行开启追踪并独立参与抽样。

同一追踪中结局不同的请求，在两个速率不相等时仍可能被分开。成功速率 `0.1`、错误速率 `1.0` 时，一条第三次请求失败的追踪通常只显示那个失败的请求。只要错误速率不低于成功速率，被保留的成功请求所在追踪也总会保留其失败请求。

由于判定取决于 trace ID，复用同一 trace ID 的调用方每次都会得到相同结果，调用方也可以挑一个总是保留或总是丢弃的 trace ID，就像 OpenTelemetry 的 `TraceIdRatioBased` 采样器那样。这些速率只稀疏化租户自己的 Arize 空间；你的代理级导出器，以及 [`additive` 模式](./opentelemetry_v2#keep-your-own-copy-as-well)保留的副本，仍会收到每个请求。

未设置 `LITELLM_OTEL_V2` 的 OpenTelemetry v1 会对每个请求独立随机抽取，因此共享一条追踪的请求可能在某个 pod 上被保留、在另一个 pod 上被丢弃。

## OpenTelemetry 完整参考

本页只覆盖 Arize 专属的配置。span 属性、提示词与响应捕获、指标、分布式追踪，以及哪些路由会被追踪，请参见 [OpenTelemetry v2 指南](./opentelemetry_v2)。

## 支持与交流

- [预约演示 👋](https://calendly.com/d/4mp-gd3-k5k/berriai-1-1-onboarding-litellm-hosted-version)
- [社区 Discord 💭](https://discord.gg/wuPM9dRgDw)
- 我们的邮箱 ✉️：ishaan@berri.ai / krrish@berri.ai
