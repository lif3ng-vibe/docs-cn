---
title: "LiteLLM 的 Arize Phoenix 追踪：配置"
sidebar_label: "Arize Phoenix"
description: "把 LiteLLM 追踪记录从 Python SDK 或 AI 网关发送到 Arize Phoenix，把每个团队或密钥路由到各自的项目，也可导出到 Arize AX。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Arize Phoenix

[Arize Phoenix](https://arize.com/phoenix/) 是来自 [Arize AI](https://arize.com/?utm_source=litellm-docs&utm_medium=partner&utm_campaign=partner-docs&utm_content=phoenix-integration) 的开源 LLM 追踪与评估项目。适用于本地开发、实验与自托管工作流。

Phoenix 与 [Arize AX](https://arize.com/products/ax/) 是两个独立的产品；AX 是面向生产团队、AI 原生公司与企业的全功能平台，提供托管云或企业自托管部署。LiteLLM 同时支持这两个后端，但它们使用的回调、凭据与端点各不相同。Phoenix 用 `arize_phoenix`，AX 用 `arize`；如果你需要把同一批追踪发送到两边，也可以同时启用。

对于围绕 LiteLLM 追踪构建评估闭环的团队，Arize 的 [agent 评估指南](https://arize.com/ai-agents/agent-evaluation/)与 [LLM 评估指南](https://arize.com/resources/llm-evaluation/)介绍了追踪失败、评估模型行为、提升智能体可靠性的生产工作流。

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
os.environ["PHOENIX_API_KEY"] = ""
os.environ["PHOENIX_COLLECTOR_ENDPOINT"] = "https://app.phoenix.arize.com/v1/traces"
os.environ["PHOENIX_PROJECT_NAME"] = ""   # optional, defaults to "default"
# LLM API Keys
os.environ["OPENAI_API_KEY"] = ""

# set arize_phoenix as a callback, litellm will send the data to phoenix
litellm.callbacks = ["arize_phoenix"]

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
  callbacks: ["arize_phoenix"]
```

2. 设置你的凭据

```shell
LITELLM_OTEL_V2=true
PHOENIX_API_KEY="your-api-key"
PHOENIX_COLLECTOR_ENDPOINT="https://app.phoenix.arize.com/v1/traces"
PHOENIX_PROJECT_NAME="my-project"   # optional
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

## Phoenix 会展示什么

打开 Phoenix；项目名来自 `PHOENIX_PROJECT_NAME`（默认 `default`），会被打上 `openinference.project.name` 资源属性。每个请求都会在请求根 span 下显示为一个 `chat <model>` span。在代理上，你可以把某个团队或某个密钥的 LLM span 发送到另一个 Phoenix 项目；见[按团队或密钥把追踪路由到 Phoenix 项目](#route-traces-to-a-phoenix-project-per-team-or-key)。

Phoenix 使用与 Arize AX 相同的 OpenInference 词汇，因此 LLM 调用 span 除了规范的 `gen_ai.*` 键之外，还带有 `llm.model_name`、`llm.provider`、`llm.token_count.*` 用量拆分、`llm.invocation_parameters`、内容捕获开启时的消息数组，以及 `llm.tools.*`。该 span 还会把每条助手工具调用写成结构化的 `llm.output_messages.{idx}.message.tool_calls.{idx}.tool_call.*` 属性，并把白名单内的请求元数据写成 `metadata` 属性，Phoenix 的 Output 工具调用行与 Metadata 部分正是由这些属性填充的。见[完整属性表](./opentelemetry_v2#seeing-your-traces)与 [OpenInference 工具调用与元数据](./opentelemetry_v2#openinference-tool-calls-and-metadata)。

`arize_phoenix` 预设会替你指定 `openinference` 映射器。如果你改走通用 OTLP 路径指向 Phoenix（使用你自己的 collector，把 `OTEL_ENDPOINT` 指到 Phoenix 的 `/v1/traces` URL），span 只会带着规范的 `gen_ai.*` 名称到达，在你用 `MAPPER_NAMES=genai,openinference` 或 `callback_settings.otel.mapper_names` 指定映射器之前，展示会比较朴素。

![LiteLLM trace in Phoenix](/img/observability/otel_v2_phoenix.png)

## 配置

| 变量 | 是否必填 | 说明 |
|---|---|---|
| `PHOENIX_API_KEY` | 仅 Phoenix Cloud | 端点在 `app.phoenix.arize.com` 时必填；缺失时 litellm 会抛错。自托管 Phoenix 不需要 |
| `PHOENIX_COLLECTOR_HTTP_ENDPOINT` | 否 | Collector 端点；两者都设置时优先生效 |
| `PHOENIX_COLLECTOR_ENDPOINT` | 否 | Collector 端点，在 HTTP 变量未设置时使用 |
| `PHOENIX_PROJECT_NAME` | 否 | 默认为 `default`；也可写作 `PHOENIX_COLLECTOR_PROJECT_NAME`。当密钥或团队没有设置 `phoenix_project_name` 时，这就是回退项目 |

如果两个端点变量都没有设置，litellm 会回退到 `http://localhost:6006/v1/traces`。

### 协议由端点值推断，与变量名无关

这两个变量都不绑定协议。litellm 会根据你给的值来选择协议：以 `grpc://` 开头、或包含 `:4317` 但不含 `/v1/traces` 路径的端点走 gRPC，其余一律走 HTTP。所以 Phoenix Cloud 的 URL 放在哪个变量里都可以，把 `PHOENIX_COLLECTOR_ENDPOINT` 指向 `https://app.phoenix.arize.com/v1/traces` 就会按预期走 HTTP。

### 选对 collector 端点 {#picking-the-right-collector-endpoint}

Phoenix 的 collector 端点不止一种形态，选错形态是最常见的 Phoenix 配置错误。请把端点指向与你的部署形态匹配的那一种：

| 部署形态 | 端点 |
|---|---|
| Phoenix Cloud（Spaces） | `https://app.phoenix.arize.com/s/<space-name>/v1/traces` |
| Phoenix Cloud（legacy） | `https://app.phoenix.arize.com/legacy/v1/traces` |
| Phoenix Cloud（旧版） | `https://app.phoenix.arize.com/v1/traces` |
| 自托管 | `http://localhost:6006/v1/traces` |

## 按团队或密钥把追踪路由到 Phoenix 项目 {#route-traces-to-a-phoenix-project-per-team-or-key}

一个 Phoenix collector 可以容纳许多项目。在 LiteLLM 代理上，可以在团队或虚拟密钥上设置 `phoenix_project_name`，让该团队（或该密钥）的 LLM span 落入各自的 Phoenix 项目。没有设置项目名的密钥会继续使用 `PHOENIX_PROJECT_NAME`。

这就是不用为每个租户单开一个 Phoenix 实例、也能按团队拆分追踪的方法。项目名只来自代理在认证阶段解析出的那个团队或密钥。调用方在请求体里塞进 `phoenix_project_name` 会被忽略；调用仍返回 200，也不会创建攻击者指定的项目。

需要 OTel v2（`LITELLM_OTEL_V2=true`）与 `callbacks: ["arize_phoenix"]`。Phoenix 15.5.0+ 识别这里用到的 `x-project-name` 请求头；更老的 collector 会忽略它并停留在环境变量指定的项目上。

<Tabs>
<TabItem value="team" label="Per team">

团队下的每个密钥都会把它的 LLM span 发送到指定项目。

```bash
curl -X POST 'http://localhost:4000/team/new' \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"team_alias": "payments", "metadata": {"phoenix_project_name": "payments-prod"}}'
```

用同样的方式更新已有团队：

```bash
curl -X POST 'http://localhost:4000/team/update' \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"team_id": "<team-id>", "metadata": {"phoenix_project_name": "payments-prod"}}'
```

然后为该团队生成一个密钥，并照常调用代理：

```bash
curl -X POST 'http://localhost:4000/key/generate' \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"team_id": "<team-id>"}'
```

```bash
curl -X POST 'http://localhost:4000/v1/chat/completions' \
  -H 'Authorization: Bearer $TEAM_KEY' \
  -H 'Content-Type: application/json' \
  -d '{"model": "{{openai_large}}", "messages": [{"role": "user", "content": "hello"}]}'
```

</TabItem>
<TabItem value="key" label="Per key">

单个密钥可以指定自己的项目，包括不属于任何团队的密钥。

```bash
curl -X POST 'http://localhost:4000/key/generate' \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"metadata": {"phoenix_project_name": "payments-canary"}}'
```

已有密钥可以在 `/key/update` 上使用同一个字段。

</TabItem>
</Tabs>

你也可以在管理界面中，为团队或密钥设置同样的 `metadata.phoenix_project_name` 字段。

在对话（或 `/v1/messages`、`/v1/responses`）调用之后，Phoenix 会显示一个名为 `payments-prod` 的项目，其中包含该请求的 `chat <model>` span。设置了 `phoenix_project_name: "search-prod"` 的第二个团队会落到同一个 collector 上的另一个项目里。

### 哪个项目会胜出

优先级从高到低：

1. 密钥或团队上的 `phoenix_project_name_override`
2. 密钥或团队上的 `phoenix_project_name`
3. `PHOENIX_PROJECT_NAME`（或 `PHOENIX_COLLECTOR_PROJECT_NAME`），否则为 `default`

如果密钥和团队设置了同一个字段，会采用团队的值。当某个密钥需要脱离其团队的项目时，`phoenix_project_name_override` 就是那个逃生通道。

### 哪些会被路由，哪些不会

LLM 调用 span（`chat <model>`）是 Phoenix 用来创建并填充指定项目的 span。请求的 HTTP 根 span、认证与数据库 span 会留在环境变量配置的默认项目里。

Phoenix 会按一条追踪记录中最先到达的 span，把整条追踪分配给某个项目。因此被路由的 LLM span 会开启自己的追踪记录，并带有指回请求追踪的链接，方便你在这两者之间跳转。

仅支持 gRPC 的 Phoenix exporter 无法路由：`x-project-name` 只在 OTLP/HTTP 上被识别。请把 `PHOENIX_COLLECTOR_HTTP_ENDPOINT` 指向一个 HTTP `/v1/traces` URL（见[选对 collector 端点](#picking-the-right-collector-endpoint)）。防护栏 span 不做项目路由。

这与[按密钥 / 按团队凭据](./opentelemetry_v2#per-key--per-team-credentials-multi-tenant)不同，后者是把租户的追踪发送到它自己的后端账户。项目路由仍然停留在同一个 Phoenix collector 上，只改变项目名。

## 高级用法

### 同时发送到 Phoenix 与 Arize AX

预设可以组合，所以你可以用一个代理同时运行两个后端：

```yaml
litellm_settings:
  callbacks: ["arize_phoenix", "arize"]
```

## OpenTelemetry 完整参考

本页只覆盖 Phoenix 专属的配置。span 属性、提示词与响应捕获、指标、分布式追踪，以及哪些路由会被追踪，请参见 [OpenTelemetry v2 指南](./opentelemetry_v2)。

要找的是提示词管理而不是追踪？见 [Arize Phoenix 提示词管理](../proxy/arize_phoenix_prompts)。

## 支持与交流

- [预约演示 👋](https://calendly.com/d/4mp-gd3-k5k/berriai-1-1-onboarding-litellm-hosted-version)
- [社区 Discord 💭](https://discord.gg/wuPM9dRgDw)
- 我们的邮箱 ✉️：ishaan@berri.ai / krrish@berri.ai
