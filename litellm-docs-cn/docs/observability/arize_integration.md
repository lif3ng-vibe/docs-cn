import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Arize AX

如果你需要功能完备的 [Arize AI](https://arize.com/?utm_source=litellm-docs&utm_medium=partner&utm_campaign=partner-docs&utm_content=arize-ax-integration) 平台来做生产级 LLM 可观测性与评估（可选托管云或企业自托管部署），请选用 Arize AX。

Arize AX 与 [Arize Phoenix](https://arize.com/phoenix/) 是两个不同的产品：Phoenix 是面向本地开发、实验与自托管工作流的开源追踪与评估项目。LiteLLM 同时支持这两个后端，但它们使用的回调、凭据与端点各不相同。如果你要把追踪数据发送到 Phoenix，请改用 [Arize Phoenix 配置指南](./phoenix_integration)。

关于生产环境评估工作流，可参考 Arize 的[智能体评估指南](https://arize.com/guides/ai-agent-handbook/agent-evaluation/)与 [LLM 评估指南](https://arize.com/resources/llm-evaluation/)，其中给出了利用追踪数据调试失败、比较模型行为、提升智能体可靠性的示例。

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

打开你的 Arize 项目；追踪记录会出现在 `ARIZE_PROJECT_NAME` 指定的项目下。每个请求都会在请求根节点下显示为一个 `chat <model>` span。

`openinference` 映射器会在 LLM 调用 span 上，把 OpenInference 词汇与规范的 `gen_ai.*` 键一并打上，因此 Arize 能读取它的原生架构，同时不会丢失规范键。这涵盖 `llm.model_name` 与 `llm.provider`、`llm.token_count.*` 用量拆分、`llm.invocation_parameters`、内容捕获开启时的 `llm.input_messages.*` 与 `llm.output_messages.*` 消息数组，以及工具定义对应的 `llm.tools.*`。权威词汇表见[完整属性表](./opentelemetry_v2#seeing-your-traces)或 [OpenInference 规范](https://github.com/Arize-ai/openinference/blob/main/spec/semantic_conventions.md)。

该映射器还会把每一条助手工具调用写成结构化的 `llm.output_messages.{idx}.message.tool_calls.{idx}.tool_call.*` 属性，并把白名单内的请求元数据写成 `metadata` 属性，因此 Arize 的 LLM 视图能展示工具名称与参数，元数据面板也会用与 `litellm.metadata.*` 相同的白名单填充。在此之前，一次工具调用回复只会显示为 `{"role": "assistant", "content": null}`，且元数据面板为空。相关属性、`mapper_names` 设置与属性预算见 [OpenInference 工具调用与元数据](./opentelemetry_v2#openinference-tool-calls-and-metadata)。

`arize` 预设已经替你指定了 `openinference` 映射器，所以无需额外设置。只有当你通过通用 OTLP 路径、经由自己的采集器转发发往 Arize 的 span 时，才需要用到 `MAPPER_NAMES`（或 `callback_settings.otel.mapper_names`）。

![LiteLLM trace in Arize](/img/observability/otel_v2_arize.png)

## 配置

| 变量 | 是否必填 | 说明 |
|---|---|---|
| `ARIZE_SPACE_ID` | 是 | `ARIZE_SPACE_KEY` 是已弃用的旧名，为向后兼容仍会读取；新配置请使用 `ARIZE_SPACE_ID` |
| `ARIZE_API_KEY` | 是 | |
| `ARIZE_PROJECT_NAME` | 否 | 指定追踪记录落入的项目名。没有强制校验，缺少它 span 也不会被拒收，但建议设置，确保追踪数据按预期分组 |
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

## OpenTelemetry 完整参考

本页只覆盖 Arize 专属的配置。span 属性、提示词与响应捕获、指标、分布式追踪，以及哪些路由会被追踪，请参见 [OpenTelemetry v2 指南](./opentelemetry_v2)。

## 支持与交流

- [预约演示 👋](https://calendly.com/d/4mp-gd3-k5k/berriai-1-1-onboarding-litellm-hosted-version)
- [社区 Discord 💭](https://discord.gg/wuPM9dRgDw)
- 我们的邮箱 ✉️：ishaan@berri.ai / krrish@berri.ai
