---
title: "LiteLLM AI 网关的 CloudZero 成本导出"
sidebar_label: "CloudZero"
description: "把 LiteLLM AI 网关的消费导出到 CloudZero AnyCost API 做成本追踪，含每小时自动导出、手动导出、dry run 与 UI 配置。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# CloudZero

LiteLLM 提供与 CloudZero AnyCost API 的集成，让你可以把 LLM 用量数据导出到 CloudZero 进行成本追踪分析。

## 概览

| 属性 | 详情 |
|----------|---------|
| 说明 | 把 LiteLLM 用量数据导出到 CloudZero AnyCost API，用于成本追踪与分析 |
| callback 名称 | `cloudzero`|
| 支持的操作 | • 每小时自动导出数据<br/>• 手动导出数据<br/>• Dry run 测试<br/>• 成本与 Token 用量追踪 |
| 数据格式 | CloudZero Billing Format（CBF），带正确的资源标签 |
| 导出频率 | 每小时（可通过 `CLOUDZERO_EXPORT_INTERVAL_MINUTES` 配置） |

## 环境变量

| 变量 | 是否必填 | 说明 | 示例 |
|----------|----------|-------------|---------|
| `CLOUDZERO_API_KEY` | 是 | 你的 CloudZero API 密钥 | `cz_api_xxxxxxxxxx` |
| `CLOUDZERO_CONNECTION_ID` | 是 | 用于提交数据的 CloudZero connection ID | `conn_xxxxxxxxxx` |
| `CLOUDZERO_TIMEZONE` | 否 | 处理日期所用时区（默认：UTC） | `America/New_York` |
| `CLOUDZERO_EXPORT_INTERVAL_MINUTES` | 否 | 导出频率（分钟，默认：60） | `60` |

## 配置

### 端到端视频演示
该视频完整演示了 LiteLLM 与 CloudZero 集成的配置过程，以及在 CloudZero 中查看 LiteLLM 导出用量数据的方法。

<iframe width="840" height="500" src="https://www.loom.com/embed/59b57593183f4cc3b1c05a2dd3277f92" frameBorder="0" allowFullScreen></iframe>

### 第 1 步：配置环境变量

在环境中设置你的 CloudZero 凭据：

```bash
export CLOUDZERO_API_KEY="cz_api_xxxxxxxxxx"
export CLOUDZERO_CONNECTION_ID="conn_xxxxxxxxxx"
export CLOUDZERO_TIMEZONE="UTC"  # Optional, defaults to UTC
```

### 第 2 步：启用 CloudZero 集成

把 CloudZero 回调加入你的 LiteLLM 配置 YAML 文件：


```yaml
model_list:
  - model_name: {{openai_large}}
    litellm_params:
      model: openai/{{openai_large}}
      api_key: sk-xxxxxxx

litellm_settings:
  callbacks: ["cloudzero"]  # Enable CloudZero integration
```

### 第 3 步：启动 LiteLLM 代理服务器

使用该配置启动你的 LiteLLM 代理：

```bash
litellm --config /path/to/config.yaml
```

## 在 UI 上配置

1\. 点击"Settings"

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-22/5ac36280-c688-41a3-8d0e-23e19c6a470b/ascreenshot.jpeg?tl_px=0,332&br_px=1308,1064&force_format=jpeg&q=100&width=1120.0&wat=1&wat_opacity=0.7&wat_gravity=northwest&wat_url=https://colony-recorder.s3.us-west-1.amazonaws.com/images/watermarks/FB923C_standard.png&wat_pad=119,444)


2\. 点击"Logging & Alerts"

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-22/13f76b09-e0c4-4738-ba05-2d5111c6ad3e/ascreenshot.jpeg?tl_px=0,332&br_px=1308,1064&force_format=jpeg&q=100&width=1120.0&wat=1&wat_opacity=0.7&wat_gravity=northwest&wat_url=https://colony-recorder.s3.us-west-1.amazonaws.com/images/watermarks/FB923C_standard.png&wat_pad=58,507)


3\. 点击"CloudZero Cost Tracking"

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-22/f96cc1e5-7bc0-4d7c-9aeb-5cbbec549b12/ascreenshot.jpeg?tl_px=0,0&br_px=1308,731&force_format=jpeg&q=100&width=1120.0&wat=1&wat_opacity=0.7&wat_gravity=northwest&wat_url=https://colony-recorder.s3.us-west-1.amazonaws.com/images/watermarks/FB923C_standard.png&wat_pad=389,56)


4\. 点击"Add CloudZero Integration"

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-22/04fbc748-0e6f-43bb-8a57-dd2e83dbfcb5/ascreenshot.jpeg?tl_px=0,90&br_px=1308,821&force_format=jpeg&q=100&width=1120.0&wat=1&wat_opacity=0.7&wat_gravity=northwest&wat_url=https://colony-recorder.s3.us-west-1.amazonaws.com/images/watermarks/FB923C_standard.png&wat_pad=616,277)


5\. 输入你的 CloudZero API Key。

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-22/080e82f1-f94f-4ed7-8014-e495380336f3/ascreenshot.jpeg?tl_px=0,0&br_px=1308,731&force_format=jpeg&q=100&width=1120.0&wat=1&wat_opacity=0.7&wat_gravity=northwest&wat_url=https://colony-recorder.s3.us-west-1.amazonaws.com/images/watermarks/FB923C_standard.png&wat_pad=506,129)


6\. 输入你的 CloudZero Connection ID。

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-22/af417aa2-67a8-4dee-a014-84b1892dc07e/ascreenshot.jpeg?tl_px=0,0&br_px=1308,731&force_format=jpeg&q=100&width=1120.0&wat=1&wat_opacity=0.7&wat_gravity=northwest&wat_url=https://colony-recorder.s3.us-west-1.amazonaws.com/images/watermarks/FB923C_standard.png&wat_pad=488,213)


7\. 点击"Create"

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-22/647e672f-9a4a-4754-a7b0-abf1397abad4/ascreenshot.jpeg?tl_px=0,88&br_px=1308,819&force_format=jpeg&q=100&width=1120.0&wat=1&wat_opacity=0.7&wat_gravity=northwest&wat_url=https://colony-recorder.s3.us-west-1.amazonaws.com/images/watermarks/FB923C_standard.png&wat_pad=711,277)


8\. 点击"Run Dry Run Simulation"测试你的负载

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-22/7447cbe0-3450-4be5-bdc4-37fb8280aa58/ascreenshot.jpeg?tl_px=0,125&br_px=1308,856&force_format=jpeg&q=100&width=1120.0&wat=1&wat_opacity=0.7&wat_gravity=northwest&wat_url=https://colony-recorder.s3.us-west-1.amazonaws.com/images/watermarks/FB923C_standard.png&wat_pad=334,277)


10\. 点击"Export Data Now"导出到 CloudZero

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-22/7be9bd48-6e27-4c68-bc75-946f3ab593d9/ascreenshot.jpeg?tl_px=0,130&br_px=1308,861&force_format=jpeg&q=100&width=1120.0&wat=1&wat_opacity=0.7&wat_gravity=northwest&wat_url=https://colony-recorder.s3.us-west-1.amazonaws.com/images/watermarks/FB923C_standard.png&wat_pad=518,277)

## 测试你的配置

### Dry Run 导出

调用 dry run 端点可以在不向 CloudZero 发送任何数据的情况下测试你的 CloudZero 配置。该端点不会发送任何数据，但会返回本应导出的数据。

```bash
curl -X POST "http://localhost:4000/cloudzero/dry-run" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "limit": 10
  }' | jq
```

**预期响应：**
```json
{
  "message": "CloudZero dry run export completed successfully.",
  "status": "success",
  "dry_run_data": {
    "usage_data": [...],
    "cbf_data": [...],
    "summary": {
      "total_cost": 0.05,
      "total_tokens": 1250,
      "total_records": 10
    }
  }
}
```

### 手动导出

调用导出端点可立即向 CloudZero 发送数据。建议设置一个较小的 `limit` 来测试导出，这样只会把最近 10 条记录导出到 CloudZero。注意：CloudZero 处理导出的数据最多可能需要 15 分钟。

```bash
curl -X POST "http://localhost:4000/cloudzero/export" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "limit": 10
  }' | jq
```

**预期响应：**
```json
{
  "message": "CloudZero export completed successfully",
  "status": "success"
}
```

## 数据导出细节

### 自动导出计划

- **频率**：每 60 分钟一次（可通过 `CLOUDZERO_EXPORT_INTERVAL_MINUTES` 配置）
- **数据处理**：LiteLLM 每小时自动处理并导出用量数据
- **CloudZero 处理**：CloudZero 处理来自 LiteLLM 的数据通常需要 10-15 分钟

### 数据格式

LiteLLM 以 CloudZero Billing Format（CBF）导出数据，结构如下：

```json
{
  "time/usage_start": "2024-01-15T14:00:00Z",
  "cost/cost": 0.0008,
  "usage/amount": 150,
  "usage/units": "tokens",
  "resource/id": "czrn:litellm:openai:cross-region:team-123:llm-usage:gpt-5.6-terra",
  "resource/service": "litellm",
  "resource/account": "team-123",
  "resource/region": "cross-region",
  "resource/usage_family": "llm-usage",
  "resource/tag:provider": "openai",
  "resource/tag:model": "{{openai_large}}",
  "resource/tag:prompt_tokens": "100",
  "resource/tag:completion_tokens": "50"
}
```

### 资源标签

LiteLLM 会自动创建用于成本归因的资源标签：

- **提供商标签**：`openai`、`anthropic`、`azure` 等
- **模型标签**：具体模型名，如 `{{openai_large}}`、`{{anthropic}}`
- **团队/用户标签**：用于成本分摊的团队 ID 与用户 ID
- **Token 拆分**：提示词与补全 Token 分别追踪
- **用量指标**：每个请求消耗的 Token 总数

## 高级配置

### 自定义导出频率

调整导出频率（不建议低于 60 分钟）：

```bash
export CLOUDZERO_EXPORT_INTERVAL_MINUTES=120  # Export every 2 hours
```

### 自定义时间范围导出

导出指定时间范围内的数据：

```bash
curl -X POST "http://localhost:4000/cloudzero/export" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "start_time_utc": "2024-01-15T00:00:00Z",
    "end_time_utc": "2024-01-15T23:59:59Z",
    "operation": "replace_hourly"
  }' | jq
```

## 故障排查

### 常见问题

1. **缺少凭据报错**
   ```
   CloudZero configuration missing. Please set CLOUDZERO_API_KEY and CLOUDZERO_CONNECTION_ID environment variables.
   ```
   **解决方案**：确保两个环境变量都已设置为有效值。

2. **连接问题**
   - 确认你的 CloudZero API 密钥有效
   - 检查 connection ID 是否存在于你的 CloudZero 账户中
   - 确保你的代理能访问互联网以连接 CloudZero API

3. **CloudZero 中没有数据**
   - CloudZero 处理数据可能需要 10-15 分钟
   - 检查你的 LiteLLM 代理是否正在产生用量数据
   - 使用 dry run 端点验证数据格式是否正确

## 相关链接

- [CloudZero 文档](https://docs.cloudzero.com/)
- [CloudZero AnyCost API](https://docs.cloudzero.com/reference/anycost-api)
