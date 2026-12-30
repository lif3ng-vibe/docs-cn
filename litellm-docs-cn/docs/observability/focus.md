---
title: "LiteLLM 的 FOCUS 成本导出：S3 与 GCS"
sidebar_label: "Focus 导出（实验性）"
description: "把 LiteLLM AI 网关的用量以 FinOps FOCUS 格式导出到 S3 或 GCS 存储桶，通过环境变量与 config.yaml 配置（实验性）。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Focus 导出（实验性）

:::warning[实验性功能]
Focus 格式导出仍在积极开发中，目前视为实验性能力。
在我们根据用户反馈迭代的过程中，接口、架构映射与配置选项都可能变化。
请将本集成视为预览版，遇到问题或有建议请反馈，帮助我们打磨并稳定这套流程。
:::

LiteLLM 可以按 [FinOps FOCUS 格式](https://focus.finops.org/)输出用量数据，并把产物（如 Parquet 文件）推送到 Amazon S3 或 Google Cloud Storage 等目的地。这样下游的成本分析工具就能直接从 LiteLLM 摄取一份标准化数据集。

这份实验性导出遵循 [FOCUS 1.5 候选版本的 Cost and Usage 数据集](https://github.com/FinOps-Open-Cost-and-Usage-Spec/FOCUS_Spec/tree/v1.5-cr/specification/datasets/cost_and_usage)。

## 导出列与请求计量

`ServiceProviderName` 与 `HostProviderName` 取代了 `ProviderName` 与 `PublisherName`，二者都填 LiteLLM 的提供商名称。`InvoiceIssuerName` 仍然可用。

`PrincipalId` 标识用户。`CredentialId` 存放的是已存储的哈希 API 密钥，不是发起请求的那把密钥。`RequesterDetails` 是一个 JSON 数组：存在用户 ID 时带一个 Principal 条目，存在凭据 ID 时带一个 Credential 条目。已知用户邮箱与密钥别名会提供描述性属性，未知属性则省略。两个 ID 都不存在时该列为 null。

每一行对应一个按天、按密钥 / 模型的请求计量。行不会按 token 方向或缓存动作拆分，因为按天汇总的花费已把它们各自的成本合并在一起。`PricingQuantity` 与 `ConsumedQuantity` 都填请求次数；`PricingUnit` 与 `ConsumedUnit` 为 `Requests`。

`SkuId` 是 LiteLLM 定义的稳定标识，形如 `provider/model`。`SkuPriceId` 在其后追加 `/requests`，标识的是合并后的请求计量，而不是单个 token 价格。这些 ID 不含账号标识或价格金额，提供商或模型未知时为 null。`SkuPriceDetails` 是一个 JSON 对象，带 FOCUS 定义的 `ModelId` 属性，取值为模型名。`SkuPriceId` 为 null 时它也为 null，且不含 `TokenDirection` 或 `TokenCacheAction`。

Vantage 目的地会在上传前移除其支持白名单之外的列，包括 SKU 与请求方详情相关的列。

## 概览

| 属性 | 详情 |
|----------|---------|
| 目的地 | 把 LiteLLM 用量数据以 FOCUS 格式导出到托管存储（S3、GCS） |
| Callback 名称 | `focus` |
| 支持的操作 | 按计划自动导出 |
| 数据格式 | FOCUS 标准化数据集（Parquet 或 CSV） |

## 环境变量

### 通用配置

| 变量 | 是否必填 | 说明 |
|----------|----------|-------------|
| `FOCUS_PROVIDER` | 否 | 目的地提供商，取 `s3`、`gcs`、`vantage` 之一。默认 `s3`。 |
| `FOCUS_FORMAT` | 否 | 输出格式，取 `parquet`、`csv` 之一。默认 `parquet`。 |
| `FOCUS_FREQUENCY` | 否 | 导出节奏。生产环境建议用 `hourly` 或 `daily`；`interval` 适用于短期测试循环。默认 `hourly`。 |
| `FOCUS_CRON_OFFSET` | 否 | hourly/daily cron 触发使用的分钟偏移。默认 `5`。 |
| `FOCUS_INTERVAL_SECONDS` | 否 | `FOCUS_FREQUENCY="interval"` 时的间隔（秒）。 |
| `FOCUS_PREFIX` | 否 | 对象键前缀/文件夹。默认 `focus_exports`。 |

### S3 目的地

| 变量 | 是否必填 | 说明 |
|----------|----------|-------------|
| `FOCUS_S3_BUCKET_NAME` | 是 | 导出文件的目标存储桶。 |
| `FOCUS_S3_REGION_NAME` | 否 | 存储桶所在的 AWS 区域。 |
| `FOCUS_S3_ENDPOINT_URL` | 否 | 自定义端点（连接 S3 兼容存储时有用）。 |
| `FOCUS_S3_ACCESS_KEY` | 是 | 上传用的 AWS access key。 |
| `FOCUS_S3_SECRET_KEY` | 是 | 上传用的 AWS secret key。 |
| `FOCUS_S3_SESSION_TOKEN` | 否 | 使用临时凭据时的 AWS session token。 |

### GCS 目的地

| 变量 | 是否必填 | 说明 |
|----------|----------|-------------|
| `FOCUS_GCS_BUCKET_NAME` | 是 | 导出文件的目标 GCS 存储桶。 |
| `FOCUS_GCS_PATH_SERVICE_ACCOUNT` | 否 | 服务账号 JSON 密钥文件路径。未设置时回退到应用默认凭据（ADC）。 |

## 通过 Config 配置

### 配置环境变量

<Tabs>
<TabItem value="s3" label="S3">

```bash
export FOCUS_PROVIDER="s3"
export FOCUS_PREFIX="focus_exports"
export FOCUS_S3_BUCKET_NAME="my-litellm-focus-bucket"
export FOCUS_S3_REGION_NAME="us-east-1"
export FOCUS_S3_ACCESS_KEY="AKIA..."
export FOCUS_S3_SECRET_KEY="..."
```

</TabItem>
<TabItem value="gcs" label="GCS">

```bash
export FOCUS_PROVIDER="gcs"
export FOCUS_PREFIX="focus_exports"
export FOCUS_GCS_BUCKET_NAME="my-litellm-focus-bucket"

# Optional: path to service account JSON. Omit to use Application Default Credentials.
export FOCUS_GCS_PATH_SERVICE_ACCOUNT="/path/to/service-account.json"
```

服务账号（或 ADC 主体）需要对目标存储桶拥有 `storage.objects.create` 权限（`roles/storage.objectCreator` 或更高）。

</TabItem>
</Tabs>

### 更新 LiteLLM 配置

```yaml
model_list:
  - model_name: {{openai_large}}
    litellm_params:
      model: openai/{{openai_large}}
      api_key: sk-your-key

litellm_settings:
  callbacks: ["focus"]
```

### 启动代理

```bash
litellm --config /path/to/config.yaml
```

启动时 LiteLLM 会注册 Focus 日志记录器，以及一个按所配置频率运行的后台任务。

## 计划中的增强
- 在现有基于配置的安装方式之外，增加"在 UI 上配置"流程。
- 在目的地选项中加入 Azure Blob。

## 相关链接

- [Focus](https://focus.finops.org/)
