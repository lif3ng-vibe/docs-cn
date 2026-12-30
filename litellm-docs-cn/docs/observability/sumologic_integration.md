---
title: "Sumo Logic 记录 LiteLLM AI 网关日志"
sidebar_label: "Sumo Logic"
description: "通过 HTTP Logs and Metrics source，把 LiteLLM 日志从 Python SDK 或 AI 网关发送到 Sumo Logic，支持批量发送、压缩与查询。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Sumo Logic

把 LiteLLM 日志发送到 Sumo Logic，进行可观测性、监控与分析。

Sumo Logic 是一个云原生机器数据分析平台，为你的应用与基础设施提供实时洞察。
https://www.sumologic.com/

:::info
我们希望知道如何把回调做得更好！欢迎与 LiteLLM [创始人](https://calendly.com/d/4mp-gd3-k5k/berriai-1-1-onboarding-litellm-hosted-version)约聊，或加入我们的 [discord](https://discord.gg/wuPM9dRgDw)
:::

## 前置要求

1. 在 https://www.sumologic.com/ 创建一个 Sumo Logic 账号
2. 在 Sumo Logic 中设置一个 HTTP Logs and Metrics Source：
   - 进入 **Manage Data** > **Collection** > **Collection**
   - 在某个 Hosted Collector 旁点击 **Add Source**
   - 选择 **HTTP Logs & Metrics**
   - 复制生成的 URL（其中包含认证令牌）

更多细节见 [HTTP Logs & Metrics Source](https://www.sumologic.com/help/docs/send-data/hosted-collectors/http-source/logs-metrics/) 文档。

```shell
uv add litellm
```

## 快速开始

只需 2 行代码，即可把你的 LLM 响应即时记录到 Sumo Logic。

Sumo Logic HTTP Source URL 中已包含认证令牌，因此无需单独的 API 密钥。

<Tabs>
<TabItem value="python" label="SDK">

```python
litellm.callbacks = ["sumologic"]
```

```python
import litellm
import os

# Sumo Logic HTTP Source URL (includes auth token)
os.environ["SUMOLOGIC_WEBHOOK_URL"] = "https://collectors.sumologic.com/receiver/v1/http/your-token-here"

# LLM API Keys
os.environ['OPENAI_API_KEY'] = ""

# Set sumologic as a callback
litellm.callbacks = ["sumologic"]

# OpenAI call
response = litellm.completion(
  model="{{openai_small}}",
  messages=[
    {"role": "user", "content": "Hi 👋 - I'm testing Sumo Logic integration"}
  ]
)
```

</TabItem>
<TabItem value="proxy" label="LiteLLM Proxy">

1. 配置 config.yaml

```yaml
model_list:
  - model_name: {{openai_small}}
    litellm_params:
      model: openai/{{openai_small}}
      api_key: os.environ/OPENAI_API_KEY

litellm_settings:
  callbacks: ["sumologic"]

environment_variables:
  SUMOLOGIC_WEBHOOK_URL: os.environ/SUMOLOGIC_WEBHOOK_URL
```

2. 启动 LiteLLM 代理服务器

```bash
litellm --config /path/to/config.yaml
```

3. 测试一下！

```bash
curl -L -X POST 'http://0.0.0.0:4000/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
  "model": "{{openai_small}}",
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

## 会记录哪些数据

LiteLLM 会把[标准日志负载](https://docs.litellm.ai/docs/proxy/logging_spec)发送到 Sumo Logic，其中包括：

- **请求详情**：模型、消息、参数
- **响应详情**：补全文本、Token 用量、延迟
- **元数据**：用户 ID、自定义元数据、时间戳
- **成本追踪**：基于 Token 用量计算的响应成本

负载示例：

```json
{
  "id": "chatcmpl-123",
  "call_type": "litellm.completion",
  "model": "{{openai_small}}",
  "messages": [
    {"role": "user", "content": "Hello"}
  ],
  "response": {
    "choices": [{
      "message": {
        "role": "assistant",
        "content": "Hi there!"
      }
    }]
  },
  "usage": {
    "prompt_tokens": 10,
    "completion_tokens": 5,
    "total_tokens": 15
  },
  "response_cost": 0.000008,
  "start_time": "2024-01-01T00:00:00",
  "end_time": "2024-01-01T00:00:01"
}
```

## 高级配置

### 日志格式

Sumo Logic 集成默认使用 **NDJSON**（换行分隔的 JSON）格式。这种格式最适合 Sumo Logic 的解析能力，可以让字段提取规则（Field Extraction Rules，FER）在摄取时就能生效。

#### NDJSON 格式

每条日志都作为 HTTP 请求中的单独一行发送：
```
{"id":"chatcmpl-1","model":"{{openai_small}}","response_cost":0.0001,...}
{"id":"chatcmpl-2","model":"{{openai_large}}","response_cost":0.0003,...}
{"id":"chatcmpl-3","model":"{{openai_small}}","response_cost":0.0001,...}
```

#### 对字段提取规则（FER）的好处

使用 NDJSON 格式后，你可以直接创建字段提取规则：

```
_sourceCategory=litellm/logs
| json field=_raw "model", "response_cost", "user" as model, cost, user
```

**NDJSON 之前**（JSON 数组格式）：
- 需要 `parse regex ... multi` 这样的变通写法
- FER 无法在摄取时解析
- 查询时解析拖累仪表板性能

**NDJSON 之后**：
- ✅ FER 在摄取时即可解析字段
- ✅ 无需查询时变通处理
- ✅ 仪表板性能更好
- ✅ 查询语法更简单

#### 更改日志格式（高级）

如果你确实需要更改日志格式（Sumo Logic 不建议这样做），需要在 `callback_settings` 中定义完整的 `generic_api` 回调。`endpoint` 与 `headers` 为必填；只写 `log_format` 的配置块会被跳过并给出 `missing endpoint or headers` 警告，随后代理会因 `ValueError: Empty module name` 启动失败

```yaml
litellm_settings:
  callbacks: ["sumologic"]

callback_settings:
  sumologic:
    callback_type: generic_api
    endpoint: os.environ/SUMOLOGIC_WEBHOOK_URL
    headers:
      Content-Type: application/json
    log_format: json_array  # Override to use JSON array instead
```

### 批量设置

控制 LiteLLM 发往 Sumo Logic 之前如何批量聚合日志：

<Tabs>
<TabItem value="python" label="SDK">

```python
import litellm

os.environ["SUMOLOGIC_WEBHOOK_URL"] = "https://collectors.sumologic.com/receiver/v1/http/your-token"

litellm.callbacks = ["sumologic"]

# Configure batch settings (optional)
# These are inherited from CustomBatchLogger
# Default batch_size: 512 (override with the DEFAULT_BATCH_SIZE env var)
# Default flush_interval: 5 seconds (override with the DEFAULT_FLUSH_INTERVAL_SECONDS env var)
```

</TabItem>
<TabItem value="proxy" label="LiteLLM Proxy">

```yaml
litellm_settings:
  callbacks: ["sumologic"]

environment_variables:
  SUMOLOGIC_WEBHOOK_URL: os.environ/SUMOLOGIC_WEBHOOK_URL
```

</TabItem>
</Tabs>

### 压缩数据

Sumo Logic 支持压缩数据（gzip 或 deflate）。LiteLLM 会在有益时自动处理压缩。

好处：
- 降低网络占用
- 更快的消息送达
- 更低的数据传输成本

### 在 Sumo Logic 中查询日志

日志开始流入 Sumo Logic 后，你可以用 Sumo Logic 查询语言来查询：

```sql
_sourceCategory=litellm
| json "model", "response_cost", "usage.total_tokens" as model, cost, tokens
| sum(cost) by model
```

查询示例：

**按模型统计总成本**：
```sql
_sourceCategory=litellm
| json "model", "response_cost" as model, cost
| sum(cost) as total_cost by model
| sort by total_cost desc
```

**平均响应时间**：
```sql
_sourceCategory=litellm
| json "start_time", "end_time" as start, end
| parse regex field=start "(?<start_ms>\d+)"
| parse regex field=end "(?<end_ms>\d+)"
| (end_ms - start_ms) as response_time_ms
| avg(response_time_ms) as avg_response_time
```

**每个用户的请求数**：
```sql
_sourceCategory=litellm
| json "model_parameters.user" as user
| count by user
```

## 认证

Sumo Logic HTTP Source URL 中已包含认证令牌，因此你只需设置 `SUMOLOGIC_WEBHOOK_URL` 环境变量。

**安全最佳实践**：
- 保管好你的 HTTP Source URL（其中包含认证令牌）
- 存放在环境变量或密钥管理系统中
- 一旦泄露，在 Sumo Logic 界面重新生成该 URL
- 为不同环境（dev、staging、prod）使用独立的 HTTP Source

## 获取你的 Sumo Logic URL

1. 登录 [Sumo Logic](https://www.sumologic.com/)
2. 进入 **Manage Data** > **Collection** > **Collection**
3. 在某个 Hosted Collector 旁点击 **Add Source**
4. 选择 **HTTP Logs & Metrics**
5. 配置该 source：
   - **Name**：LiteLLM Logs
   - **Source Category**：litellm（可选，但有助于查询）
6. 点击 **Save**
7. 复制显示的 URL——它看起来像：
   ```
   https://collectors.sumologic.com/receiver/v1/http/ZaVnC4dhaV39Tn37...
   ```

## 故障排查

### 日志没有出现在 Sumo Logic 中

1. **核对 URL**：确保 `SUMOLOGIC_WEBHOOK_URL` 设置正确
2. **检查 HTTP Source**：确保它在 Sumo Logic 界面中处于启用状态
3. **等待批量发送**：日志是批量发送的，默认每 5 秒刷写一次（`DEFAULT_FLUSH_INTERVAL_SECONDS`）
4. **检查错误**：在 LiteLLM 中启用调试日志：
   ```python
   litellm.set_verbose = True
   ```

### URL 格式

URL 必须是 Sumo Logic 完整的 HTTP Source URL：
- ✅ 正确：`https://collectors.sumologic.com/receiver/v1/http/ZaVnC4dhaV39Tn37...`

### 没有认证错误

如果遇到认证错误，请在 Sumo Logic 中重新生成 HTTP Source URL：
1. 进入 Sumo Logic 中你的 HTTP Source
2. 点击设置图标
3. 点击 **Show URL**
4. 点击 **Regenerate URL**
5. 更新你的 `SUMOLOGIC_WEBHOOK_URL` 环境变量

## 支持与创始人交流

- [预约演示 👋](https://calendly.com/d/4mp-gd3-k5k/berriai-1-1-onboarding-litellm-hosted-version)
- [社区 Discord 💭](https://discord.gg/wuPM9dRgDw)
- 我们的邮箱 ✉️ ishaan@berri.ai / krrish@berri.ai
