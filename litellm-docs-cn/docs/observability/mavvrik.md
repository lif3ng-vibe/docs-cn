---
title: "Mavvrik 成本导出接入 LiteLLM AI 网关"
sidebar_label: "Mavvrik"
description: "把 LiteLLM AI 网关的花费以 FOCUS 1.2 成本报表的形式导出到 Mavvrik，经签名 URL 上传 gzip 压缩的 CSV，并在 config.yaml 中配置。"
---

# Mavvrik

LiteLLM 可以把代理花费数据以 [FOCUS 1.2](https://focus.finops.org/) 格式的成本报表导出到 [Mavvrik](https://mavvrik.ai)。这让你能够在 Mavvrik 成本管理平台内追踪并分析 LLM 花费。

## 概览

| 属性 | 说明 |
|----------|---------|
| 目的地 | 通过签名 URL 上传，把 LiteLLM 用量数据导出到 Mavvrik |
| 数据格式 | FOCUS CSV（gzip 压缩，由 LiteLLM 花费数据自动转换而来） |
| 支持的操作 | 每日自动导出 |
| 认证 | Mavvrik API 密钥 + 连接 ID |

## 前置要求

你需要从 Mavvrik 账户获取以下内容：

1. **API 密钥**——可在 Mavvrik 仪表板的 Settings 下获取。
2. **API 端点**——你租户专属的 API URL，例如 `https://api.mavvrik.ai/<tenant_id>`。
3. **连接 ID**——在 Mavvrik 账户中配置的 AI 成本连接 ID。

## 配置

### 环境变量

| 变量 | 是否必填 | 说明 |
|----------|----------|-------------|
| `MAVVRIK_API_KEY` | 是 | Mavvrik API 密钥 |
| `MAVVRIK_API_ENDPOINT` | 是 | 租户 API 端点，例如 `https://api.mavvrik.ai/<tenant_id>` |
| `MAVVRIK_CONNECTION_ID` | 是 | AI 成本连接标识符 |
| `MAVVRIK_FOCUS_MAX_ROWS` | 否 | 每次每日导出的最大行数（默认：500000）。流量极高的部署可以调大。 |

:::info[仅支持每日导出]
仅支持 `daily` 频率。Mavvrik 的摄取协议按每个自然日存储一个文件（`metrics/YYYY-MM-DD`）。按小时或按区间的导出会在同一天内互相覆盖，产生不完整的数据。
:::

### 代理配置

```yaml
model_list:
  - model_name: {{openai_large}}
    litellm_params:
      model: openai/{{openai_large}}
      api_key: sk-your-key

litellm_settings:
  callbacks: ["mavvrik"]
```

```bash
export MAVVRIK_API_KEY="<your-api-key>"
export MAVVRIK_API_ENDPOINT="https://api.mavvrik.ai/<tenant_id>"
export MAVVRIK_CONNECTION_ID="<connection-id>"
litellm --config /path/to/config.yaml
```

代理会注册一个后台任务，每天一次导出 FOCUS 格式的花费数据。

## 工作原理

每个每日导出周期会：

1. 向 Mavvrik 后端注册连接器（`POST /metrics/agent/ai/{connection_id}`）
2. 为导出日期申请一个 GCS 签名上传 URL（`GET /metrics/agent/ai/{connection_id}/upload-url`）
3. 通过签名 URL 把 gzip 压缩的 FOCUS CSV 上传到 GCS

对同一日期重新执行导出会覆盖上一个文件，因此导出是幂等的。每天的导出上限为 `MAVVRIK_FOCUS_MAX_ROWS` 行（默认 500000），以限制内存占用。

## FOCUS 字段映射

上传之前，LiteLLM 花费数据会被转换成 FOCUS 1.2 架构：

| LiteLLM 字段 | FOCUS 列 | 说明 |
|---------------|-------------|-------------|
| `spend` | BilledCost, EffectiveCost | 用量的成本 |
| `model` | ChargeDescription, ResourceId | 模型标识符 |
| `model_group` | ServiceName | 模型组 / 部署 |
| `custom_llm_provider` | ProviderName, PublisherName | 提供商（openai、anthropic 等） |
| `api_key` | BillingAccountId | 哈希后的 API 密钥 |
| `api_key_alias` | BillingAccountName | 人类可读的密钥别名 |
| `team_id` | SubAccountId | 团队标识符 |
| `team_alias` | SubAccountName | 团队名称 |

额外的元数据（user_id、model_group 等）会以 JSON 形式放进 `Tags` 列。

## 相关链接

- [Mavvrik](https://mavvrik.ai)
- [FOCUS 规范](https://focus.finops.org/)
- [Focus Export (S3/GCS)](./focus.md)
