---
title: "Vantage 成本导出接入 LiteLLM AI 网关"
sidebar_label: "Vantage"
description: "通过 API 或环境变量把 LiteLLM AI 网关的花费以 FOCUS 1.2 成本报表导出到 Vantage，支持 dry run 与字段映射。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Vantage

LiteLLM 可以把代理花费数据导出到 [Vantage](https://vantage.sh)，生成 [FOCUS 1.2](https://focus.finops.org/) 格式的成本报告。这让你能在 Vantage 仪表板中把 LLM 花费与云基础设施成本放在一起查看。

## 概览

| 属性 | 说明 |
|----------|---------|
| 目的地 | 把 LiteLLM 用量数据导出到 Vantage Custom Provider |
| 数据格式 | FOCUS CSV（由 LiteLLM 花费数据自动转换） |
| 支持的操作 | 手动导出、自动定时导出（hourly/daily/interval） |
| 认证 | Vantage API 密钥 + Custom Provider 令牌 |

## 前置要求

你需要从 [Vantage 控制台](https://console.vantage.sh)获取两个凭据：

1. **API Key** — 进入 **Settings → API Access Tokens** → 创建一个带 **Write** 权限范围的令牌。令牌形如 `vntg_tkn_...`。
2. **Custom Provider Token** — 进入 **Settings → Integrations** → 创建一个 **Custom Provider** 集成 → 复制 Provider ID（形如 `accss_crdntl_...`）。

## 通过 API 配置

推荐方式是使用代理管理员端点，无需改动配置文件。

### 1. 初始化凭据

```bash
curl -X POST http://localhost:4000/vantage/init \
  -H "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "api_key": "vntg_tkn_YOUR_VANTAGE_API_KEY",
    "integration_token": "accss_crdntl_YOUR_PROVIDER_TOKEN"
  }'
```

凭据会加密后存入代理数据库。

### 2. 预览数据（dry run）

```bash
curl -X POST http://localhost:4000/vantage/dry-run \
  -H "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  -H "Content-Type: application/json" \
  -d '{"limit": 10}'
```

它返回经过 FOCUS 转换的数据，但不会向 Vantage 发送任何内容。用它来验证管道是否正常，并检查数据映射。

### 3. 导出到 Vantage

```bash
curl -X POST http://localhost:4000/vantage/export \
  -H "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  -H "Content-Type: application/json" \
  -d '{}'
```

可选参数：
- `limit` — 单次导出的最大记录数
- `start_time_utc` / `end_time_utc`：按时间范围过滤（必须成对提供）

### 4. 在 Vantage 中验证

进入 **Settings → Integrations → 你的 Custom Provider → Import Costs** 标签页查看已上传的 CSV。当状态从 "Importing and Processing" 变为 "Stable" 后，成本会出现在 **Cost Reporting → All Resources** 中。

## 通过环境变量配置

要使用自动定时导出，请通过环境变量与代理配置进行设置：

### 环境变量

| 变量 | 是否必填 | 说明 |
|----------|----------|-------------|
| `VANTAGE_API_KEY` | 是 | Vantage API 访问令牌 |
| `VANTAGE_INTEGRATION_TOKEN` | 是 | Vantage 仪表板中的 Custom Provider 令牌 |
| `VANTAGE_BASE_URL` | 否 | 覆盖 API URL（默认：`https://api.vantage.sh`） |
| `VANTAGE_EXPORT_FREQUENCY` | 否 | `hourly`（默认）、`daily` 或 `interval` |
| `VANTAGE_EXPORT_INTERVAL_SECONDS` | 否 | 频率为 `interval` 时，两次导出之间的秒数 |

### 代理配置

```yaml
model_list:
  - model_name: {{openai_large}}
    litellm_params:
      model: openai/{{openai_large}}
      api_key: sk-your-key

litellm_settings:
  callbacks: ["vantage"]
```

```bash
export VANTAGE_API_KEY="vntg_tkn_..."
export VANTAGE_INTEGRATION_TOKEN="accss_crdntl_..."
litellm --config /path/to/config.yaml
```

代理会注册一个后台任务，按配置的计划导出数据。

## API 端点

所有端点都需要管理员认证。

| 方法 | 端点 | 说明 |
|--------|----------|-------------|
| `POST` | `/vantage/init` | 存储 Vantage 凭据（加密） |
| `GET` | `/vantage/settings` | 查看当前配置（凭据掩码显示） |
| `PUT` | `/vantage/settings` | 更新凭据或基础 URL |
| `POST` | `/vantage/dry-run` | 预览 FOCUS 数据，不上传 |
| `POST` | `/vantage/export` | 把成本数据上传到 Vantage |
| `DELETE` | `/vantage/delete` | 删除凭据并停止定时导出 |

## FOCUS 字段映射

LiteLLM 花费数据会被转换为 FOCUS 1.2 模式：

| LiteLLM 字段 | FOCUS 列 | 说明 |
|---------------|-------------|-------------|
| `spend` | BilledCost, EffectiveCost | 该用量的成本 |
| `model` | ChargeDescription, ResourceId | 模型标识 |
| `model_group` | ServiceName | 模型组 / 部署 |
| `custom_llm_provider` | ProviderName, PublisherName | 提供商（openai、anthropic 等） |
| `api_key` | BillingAccountId | 哈希后的 API 密钥 |
| `api_key_alias` | BillingAccountName | 人类可读的密钥别名 |
| `team_id` | SubAccountId | 团队标识 |
| `team_alias` | SubAccountName | 团队名称 |
| `organization_id` | Tags | 组织标识（从 API 密钥或团队解析） |
| `organization_alias` | Tags | 组织显示名称 |

其他元数据（`user_id`、`user_email`、`model`、`model_group` 等）也会以 JSON 形式包含在 `Tags` 列中。

## 上传限制

Vantage 对单次上传有上限。LiteLLM 会自动处理：

- 每次上传 **10,000 行**；大型导出会拆分成多批
- 每次上传 **2 MB**；超大的批次会再按大小拆分
- **不支持的列**会在上传前被剔除

## 相关链接

- [Vantage](https://vantage.sh)
- [Vantage Custom Providers](https://docs.vantage.sh/connecting_custom_providers)
- [FOCUS 规范](https://focus.finops.org/)
- [Focus 导出（S3/Parquet）](./focus.md)
