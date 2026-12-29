---
title: "LiteLLM 的 Datadog LLM Observability 与日志"
sidebar_label: "Datadog"
description: "从 AI 网关把 LiteLLM 日志、LLM Observability 追踪、自定义指标与云成本发送到 Datadog，支持消息脱敏与 ddtrace。"
---

import Image from '@theme/IdealImage';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Datadog

LiteLLM 支持写入以下 Datadog 集成：
- `datadog` [Datadog Logs](https://docs.datadoghq.com/logs/)
- `datadog_llm_observability` [Datadog LLM Observability](https://www.datadoghq.com/product/llm-observability/)
- `datadog_metrics` [Datadog 自定义指标](#datadog-custom-metrics)
- `datadog_cost_management` [Datadog Cloud Cost Management](#datadog-cloud-cost-management)
- `ddtrace-run` [Datadog 追踪](#datadog-tracing)

## Datadog Logs

| 特性 | 详情 |
|---------|---------|
| **记录的内容** | [StandardLoggingPayload](../proxy/logging_spec) |
| **事件** | 成功 + 失败 |
| **产品链接** | [Datadog Logs](https://docs.datadoghq.com/logs/) |


我们通过 `--config` 设置 `litellm.callbacks = ["datadog"]`，即可把所有成功的 LLM 调用记录到 DataDog。

**第 1 步**：创建 `config.yaml` 文件并设置 `litellm_settings`: `success_callback`

```yaml
model_list:
  - model_name: {{openai_small}}
    litellm_params:
      model: {{openai_small}}
litellm_settings:
  callbacks: ["datadog"] # logs llm success + failure logs on datadog
  service_callback: ["datadog"] # logs redis, postgres failures on datadog
```


## Datadog LLM Observability

**概览**

| 特性 | 详情 |
|---------|---------|
| **记录的内容** | [StandardLoggingPayload](../proxy/logging_spec) |
| **事件** | 成功 + 失败 |
| **产品链接** | [Datadog LLM Observability](https://www.datadoghq.com/product/llm-observability/) |

```yaml
model_list:
  - model_name: {{openai_small}}
    litellm_params:
      model: {{openai_small}}
litellm_settings:
  callbacks: ["datadog_llm_observability"] # logs llm success logs on datadog
```



**第 2 步**：为 datadog 设置必需的环境变量

#### 直连 API

把日志直接发送到 Datadog API：

```shell
DD_API_KEY="5f2d0f310***********" # your datadog API Key
DD_SITE="us5.datadoghq.com"       # your datadog base url
DD_SOURCE="litellm_dev"       # [OPTIONAL] your datadog source. use to differentiate dev vs. prod deployments
```

#### 通过 DataDog Agent

经由本地 DataDog Agent 发送日志（适合容器化环境）：

```shell
LITELLM_DD_AGENT_HOST="localhost"         # hostname or IP of DataDog agent
LITELLM_DD_AGENT_PORT="10518"             # [OPTIONAL] port of DataDog agent (default: 10518)
DD_API_KEY="5f2d0f310***********"         # [OPTIONAL] your datadog API Key (Agent handles auth for Logs. REQUIRED for LLM Observability)
DD_SOURCE="litellm_dev"                   # [OPTIONAL] your datadog source
```

设置了 `LITELLM_DD_AGENT_HOST` 后，日志会发送到 Agent，而不是直接发到 DataDog API。适用于：
- 容器化环境中集中式的日志投递
- 减少多个服务直连 API 的调用
- 使用 Agent 侧的处理与过滤

**注意：** 我们使用 `LITELLM_DD_AGENT_HOST` 而不是 `DD_AGENT_HOST`，以避免与 `ddtrace` 冲突——后者会为 APM 追踪自动设置 `DD_AGENT_HOST`。

:::info

**Datadog LLM Observability**：即使使用 Datadog Agent（`LITELLM_DD_AGENT_HOST`），`DD_API_KEY` 也是**必需**的。Agent 只是充当代理，但 LLM Observability 端点强制要求 API 密钥请求头。

:::

**第 3 步**：启动代理，发起测试请求

启动代理

```shell
litellm --config config.yaml --debug
```

测试请求

```shell
curl --location 'http://0.0.0.0:4000/chat/completions' \
    --header 'Content-Type: application/json' \
    --data '{
    "model": "{{openai_small}}",
    "messages": [
        {
        "role": "user",
        "content": "what llm are you"
        }
    ],
    "metadata": {
        "your-custom-metadata": "custom-field",
    }
}'
```

Datadog 上的预期输出

<Image img={require('../../img/dd_small1.png')} />

### 会话

<SinceVersion v="1.117.0" /> 当请求携带会话 ID（例如通过 `x-litellm-session-id` 请求头）时，LiteLLM 会把它作为 `session_id` 放到 LLM Observability span 上，Datadog 据此把同一次对话的调用归为一组。没有会话 ID 的请求发送时不带该字段。`x-litellm-trace-id` 的值不会被用作会话。

```shell
curl --location 'http://0.0.0.0:4000/chat/completions' \
    --header 'Content-Type: application/json' \
    --header 'x-litellm-session-id: my-session-1' \
    --data '{
    "model": "{{openai_small}}",
    "messages": [{"role": "user", "content": "what llm are you"}]
}'
```

### 决策调用

<SinceVersion v="1.117.0" /> 对于[决策](../decisions)调用，span 的 output 保存调用方得到的答案，span 的 metadata 则携带 `decision_confidence`，每个返回了 `confidence` 的问题对应一个数值。键就是问题名称；若问题没有名称，或两个问题共用一个名称，则改用问题的位置作键（`"0"`、`"1"`）。开启[脱敏](#redacting-messages-and-responses)后，span 不携带任何答案，也没有 `decision_confidence`。

### 脱敏消息与响应

本节说明如何在 Datadog LLM Observability 记录的负载中对消息与响应里的敏感数据做脱敏。


启用脱敏后，真实的消息内容与响应文本会被排除在 Datadog 日志之外，同时保留 Token 数、延迟、模型信息等元数据。

**第 1 步**：在 `config.yaml` 中配置脱敏

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: {{openai_small}}
    litellm_params:
      model: {{openai_small}}
litellm_settings:
  callbacks: ["datadog_llm_observability"] # logs llm success logs on datadog

  # Params to apply only for "datadog_llm_observability" callback
  datadog_llm_observability_params:
    turn_off_message_logging: true # redacts input messages and output responses
```

**第 2 步**：发起一次对话补全请求

```shell
curl --location 'http://0.0.0.0:4000/chat/completions' \
    --header 'Content-Type: application/json' \
    --data '{
    "model": "{{openai_small}}",
    "messages": [
        {
        "role": "user",
        "content": "what llm are you"
        }
    ]
}'
```

**第 3 步**：在 Datadog LLM Observability 中验证脱敏效果

在 Datadog LLM Observability 页面上，你会看到输入消息与输出响应都已被脱敏，而元数据（Token 数、耗时、模型信息）仍然可见。

<Image img={require('../../img/dd_llm_obs.png')} />



<Image img={require('../../img/dd_llm_obs.png')} />


## Datadog 自定义指标 {#datadog-custom-metrics}

| 特性 | 详情 |
|---------|---------|
| **记录的内容** | 延迟指标、按状态码统计的请求数 |
| **事件** | 成功 + 失败 |
| **产品链接** | [Datadog Metrics](https://docs.datadoghq.com/metrics/) |

通过 `/api/v2/series` 端点向 Datadog 发布以下指标：

| 指标 | 类型 | 说明 |
|--------|------|-------------|
| `litellm.request.total_latency` | Gauge | 端到端请求延迟（秒） |
| `litellm.llm_api.latency` | Gauge | 等待 LLM 提供商响应所花的时间（秒） |
| `litellm.llm_api.request_count` | Count | 请求数，按状态码打标签 |

利用 `total_latency` 与 `llm_api.latency`，可以推导出**内部延迟** = `total_latency - llm_api.latency`。

所有指标都带有以下标签：`env`、`service`、`version`、`HOSTNAME`、`POD_NAME`、`provider`、`model_name`、`model_group`、`team`、`status_code`。

**第 1 步**：创建 `config.yaml` 文件

```yaml
model_list:
  - model_name: {{openai_small}}
    litellm_params:
      model: {{openai_small}}
litellm_settings:
  success_callback: ["datadog_metrics"]
  failure_callback: ["datadog_metrics"]
```

**第 2 步**：设置必需的环境变量

```shell
DD_API_KEY="your-api-key"
DD_SITE="us5.datadoghq.com"  # your datadog site
```

**第 3 步**：启动代理并发起测试请求

```shell
litellm --config config.yaml
```

```shell
curl --location 'http://0.0.0.0:4000/chat/completions' \
    --header 'Content-Type: application/json' \
    --header "Authorization: Bearer $LITELLM_API_KEY" \
    --data '{
    "model": "{{openai_small}}",
    "messages": [{"role": "user", "content": "hello"}]
}'
```

**第 4 步**：在 Datadog Metrics Explorer 中查看指标

进入 Datadog 的 **Metrics > Explorer**，搜索 `litellm.request.total_latency`、`litellm.llm_api.latency` 或 `litellm.llm_api.request_count`。

## Datadog Cloud Cost Management

| 特性 | 详情 |
|---------|---------|
| **记录的内容** | 聚合后的 LLM 成本（FOCUS 格式） |
| **事件** | 定期上传聚合成本数据 |
| **产品链接** | [Datadog Cloud Cost Management](https://docs.datadoghq.com/cost_management/) |

我们通过 `--config` 设置 `litellm.callbacks = ["datadog_cost_management"]`，即可定期把聚合后的 LLM 成本数据上传到 Datadog。

**第 1 步**：创建 `config.yaml` 文件并设置 `litellm_settings`: `success_callback`

```yaml
model_list:
  - model_name: {{openai_small}}
    litellm_params:
      model: {{openai_small}}
litellm_settings:
  callbacks: ["datadog_cost_management"]
```

**第 2 步**：设置必需的环境变量

```shell
DD_API_KEY="your-api-key"
DD_APP_KEY="your-app-key" # REQUIRED for Cost Management
DD_SITE="us5.datadoghq.com"
```

**第 3 步**：启动代理

```shell
litellm --config config.yaml
```

**工作原理**
* LiteLLM 按提供商、模型、日期与标签在内存中聚合成本。
* Custom Costs API 需要 `DD_APP_KEY`。
* 成本会定期上传（flush）。


### Datadog 追踪 {#datadog-tracing}

在 litellm 代理上使用 `ddtrace-run` 启用 [Datadog Tracing](https://ddtrace.readthedocs.io/en/stable/installation_quickstart.html)

**DD Tracer**
在 docker run 命令中传入 `USE_DDTRACE=true`。设为 `USE_DDTRACE=true` 时，代理会以 `ddtrace-run litellm` 作为 `ENTRYPOINT`，而不是直接运行 `litellm`。

**DD Profiler**

在 docker run 命令中传入 `USE_DDPROFILER=true`。设为 `USE_DDPROFILER=true` 时，代理会启用 [Datadog Profiler](https://docs.datadoghq.com/profiler/enabling/python/)。可用于排查 CPU 占用与内存使用问题。

不建议在生产环境使用 `USE_DDPROFILER`，仅推荐用于排查 CPU 占用与内存使用问题。


```bash
docker run \
    -v $(pwd)/litellm_config.yaml:/app/config.yaml \
    -e USE_DDTRACE=true \
    -e USE_DDPROFILER=true \
    -p 4000:4000 \
    docker.litellm.ai/berriai/litellm:latest \
    --config /app/config.yaml --detailed_debug
```

## 设置 DD 变量（`DD_SERVICE` 等）

LiteLLM 支持自定义以下 Datadog 环境变量

| 环境变量 | 说明 | 默认值 | 是否必填 |
|---------------------|-------------|---------------|----------|
| `DD_API_KEY` | 用于认证的 Datadog API 密钥（直连 API 必需，Agent 模式可选） | 无 | 视情况* |
| `DD_SITE` | 你的 Datadog 站点（如 "us5.datadoghq.com"）（直连 API 必需） | 无 | 视情况* |
| `LITELLM_DD_AGENT_HOST` | DataDog Agent 的主机名或 IP（如 "localhost"）。设置后日志发往 Agent 而非直连 API | 无 | ❌ 否 |
| `LITELLM_DD_AGENT_PORT` | DataDog Agent 接收日志的端口 | "10518" | ❌ 否 |
| `DD_ENV` | 日志的环境标签（如 "production"、"staging"） | "unknown" | ❌ 否 |
| `DD_SERVICE` | 日志的服务名称，也是 Datadog LLM Observability 中的 `ml_app`（Application 列） | "litellm-server" | ❌ 否 |
| `DD_SOURCE` | 日志的来源名称 | "litellm" | ❌ 否 |
| `DD_VERSION` | 日志的版本标签 | "unknown" | ❌ 否 |
| `DD_TAGS` | 附加到每条 Datadog 日志与 LLM Observability span 的额外 `key:value` 标签，用逗号或空格分隔（例如 `team:platform,cost_center:engineering`）。LiteLLM 按原样发送，不会加上按请求标签才有的 `request_tag:` 前缀。若某个键 LiteLLM 已在设置（`env`、`service`、`version`、`HOSTNAME`、`POD_NAME`，以及请求带有团队时的 `team`），该标签会被跳过，因此 LiteLLM 的值是唯一生效的。在 LLM Observability span 上，请求自身的 `user`、`key_alias` 与 `model_group` 也会取代 `DD_TAGS` 中同名的键 | 无 | ❌ 否 |
| `HOSTNAME` | 日志的主机名标签 | "" | ❌ 否 |
| `POD_NAME` | Pod 名称标签（Kubernetes 部署时有用） | "unknown" | ❌ 否 |

\* **直连 API（默认）时必需**：必须设置 `DD_API_KEY` 与 `DD_SITE`  
\* **DataDog Agent 模式下可选**：设置 `LITELLM_DD_AGENT_HOST` 即启用 Agent 模式；**Datadog Logs** 不再需要 `DD_API_KEY` 与 `DD_SITE`。（**注意：Datadog LLM Observability 仍然必须设置 `DD_API_KEY`**）

## 自动标签

只要请求中带有相应信息，LiteLLM 就会自动把以下标签附加到你的 Datadog 日志与指标上：

| 标签 | 说明 | 来源 |
|-----|-------------|--------|
| `team` | 与 API 密钥关联的团队别名或 ID | metadata 中的 `user_api_key_team_alias`、`team_alias`、`user_api_key_team_id` 或 `team_id` |
| `request_tag` | 请求中传入的自定义标签 | 日志负载中的 `request_tags` |
