---
title: "面向 LiteLLM AI 网关的 Ternary 成本导出"
sidebar_label: "Ternary"
description: "把 LiteLLM AI 网关的消费导出为 Ternary 的 FOCUS 1.2 成本报表，按团队、项目和 API 密钥拆分 AI 成本，并提供 Token 明细。"
---
# Ternary

LiteLLM 可以把代理的消费数据以 [FOCUS 1.2](https://focus.finops.org/) 格式的成本报表导出到 [Ternary](https://ternary.app)。这样你就能在 Ternary 的 FinOps 平台里，把 LLM 消费与云成本一起做分摊和分析，例如把一张共享的 AI 账单按团队、项目和 API 密钥拆开。

## 概览

| 属性 | 说明 |
|----------|---------|
| 目标端 | 把 LiteLLM 用量数据导出到 Ternary 的 AI Gateway 成本连接 |
| 数据格式 | FOCUS CSV（由 LiteLLM 消费数据自动转换） |
| 支持的操作 | 自动定时导出（daily；setup 验证用 interval） |
| 认证 | Ternary API 密钥 + 连接 ID（每连接一个 bearer 令牌） |
| 隐私 | 仅成本与用量元数据。提示词或补全内容不会离开网关 |

## 前提条件

你需要从 Ternary 获取三个值：

1. **连接 ID**（`TERNARY_CONNECTION_ID`）：标识数据落入的成本连接，会出现在导出 URL 路径中。
2. **API 密钥**（`TERNARY_API_KEY`）：用于验证推送的连接级 bearer 令牌。
3. **API 主机**（`TERNARY_BASE_URL`）：你的 Ternary API 主机，因区域而异（美国与欧盟不同）。

在 Ternary 中添加 **AI Gateway** 集成（**Settings → Integrations → Add integration → AI Gateway**）时会生成连接 ID 和 API 密钥。API 主机就是你登录的 Ternary 实例的基础 URL，美国与欧盟区域的主机不同。

## 配置

### 环境变量

| 变量 | 是否必填 | 说明 |
|----------|----------|-------------|
| `TERNARY_API_KEY` | 是 | 来自 Ternary AI Gateway 集成的连接级 bearer 令牌 |
| `TERNARY_CONNECTION_ID` | 是 | 成本连接标识（用于导出 URL 路径） |
| `TERNARY_BASE_URL` | 是 | 你的 Ternary API 主机（分区域，美国与欧盟不同）。不设默认值。 |
| `TERNARY_EXPORT_FREQUENCY` | 否 | `daily`（默认），或用于短暂 setup 验证循环的 `interval`。LiteLLM 消费是按日聚合的，因此没有小于一天的节奏。 |
| `TERNARY_EXPORT_INTERVAL_SECONDS` | 否 | frequency 为 `interval` 时两次导出间隔的秒数（用于短暂的 setup 验证 / 测试循环） |

### 代理配置

```yaml
model_list:
  - model_name: {{openai_large}}
    litellm_params:
      model: openai/{{openai_large}}
      api_key: sk-your-key

litellm_settings:
  callbacks: ["ternary"]
```

```bash
export TERNARY_API_KEY="<your-connection-api-key>"
export TERNARY_CONNECTION_ID="<your-connection-id>"
export TERNARY_BASE_URL="<your-ternary-api-host>"   # region-specific (US vs EU)
litellm --config /path/to/config.yaml
```

代理会注册一个后台任务，按配置的计划导出 FOCUS 格式的消费数据。

## 工作原理

每次定时运行时，LiteLLM 会把近期的消费转换为 FOCUS 1.2 CSV，并按导出窗口内**每个 UTC 日一个文件**上传：

1. **请求上传 URL**。对每个有数据的日期，LiteLLM 调用 `POST {TERNARY_BASE_URL}/external-cost-sources/v1/{TERNARY_CONNECTION_ID}/upload-url`，带上 `Authorization: Bearer {TERNARY_API_KEY}` 和请求体 `{"day": "YYYY-MM-DD"}`。Ternary 会返回一个短期签名的 Google Cloud Storage URL（仅对应当天的文件），以及上传必须携带的请求头。
2. **上传当天文件**。LiteLLM 用 `PUT` 把当天的 CSV 连同返回的请求头直接传到签名 URL。CSV 不会经过 Ternary 的 API。

每个日期对应一个文件，因此重发某一天是替换而不是重复计数。某一天上传失败时，其余日期仍会继续上传；下一次定时运行会重发整个窗口，漏掉的日期会自动补上。

## 隐私

导出的只有成本与用量**元数据**：消费金额、Token 计数、模型、提供商以及团队/密钥标识。提示词与补全**内容绝不会离开网关**。

## 成本来源（估算与账单）

网关上报的消费是按费率卡计算的**估算值**，不是实际账单。Ternary 会给通过该连接落入的每一行打上来源标记（成本来源为 `"LiteLLM estimate"`），该标记在服务端根据连接推导而来，因此估算的网关消费不会被误认为云成本账单，也不会被重新分摊为账单成本。请始终把网关消费当作估算值看待，避免与提供商账单重复计算。

## FOCUS 字段映射

LiteLLM 消费数据会被转换为 FOCUS 1.2 schema（与其他 FOCUS 目标端共用同一个转换器）：

| LiteLLM 字段 | FOCUS 列 | 说明 |
|---------------|--------------|-------------|
| `spend` | BilledCost, EffectiveCost, ListCost, ContractedCost | 用量对应的成本（网关估算） |
| `model` | ChargeDescription, ResourceId | 模型标识 |
| `model_group` | ServiceName | 模型组 / 部署 |
| `custom_llm_provider` | ProviderName, PublisherName | 提供商（openai、anthropic 等） |
| `api_key` | BillingAccountId | 哈希后的 API 密钥 |
| `api_key_alias` | BillingAccountName | 可读的密钥别名 |
| `team_id` | SubAccountId | 团队标识 |
| `team_alias` | SubAccountName | 团队名称 |
| `organization_id` / `organization_alias` | Tags | 组织标识 / 显示名称 |

### Token 明细

每请求的 Token 计数（`prompt_tokens`、`completion_tokens`、`cache_read_input_tokens`、`cache_creation_input_tokens`）不会被共用 FOCUS 转换器提升为顶层列，而是以 JSON 形式放在标准 FOCUS **`Tags`** 列中。Ternary 在摄取时从 `Tags` 读取它们，以支持按 Token 加权的成本分摊。其他元数据（`user_id`、`user_email`、`model` 等）也在 `Tags` 里。

## 相关链接

- [Ternary](https://ternary.app)
- [FOCUS 规范](https://focus.finops.org/)
- [Focus 导出（S3 / GCS / Parquet）](./focus.md)
