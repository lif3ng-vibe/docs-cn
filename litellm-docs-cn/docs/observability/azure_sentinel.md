---
title: "LiteLLM AI 网关的 Azure Sentinel 日志记录"
sidebar_label: "Azure Sentinel"
description: "通过 Azure Monitor Logs Ingestion API 把 LiteLLM AI 网关日志发送到 Azure Sentinel，包含自定义表、DCR 与应用注册的分步配置。"
---

import Image from '@theme/IdealImage';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Azure Sentinel

<Image img={require('../../img/sentinel.png')} />

LiteLLM 支持通过 Azure Monitor Logs Ingestion API 把日志写入 Azure Sentinel。Azure Sentinel 使用 Log Analytics 工作区存储数据，因此发送到工作区的日志可以在 Sentinel 中用于安全监控与分析。

## Azure Sentinel 集成

| 特性 | 详情 |
|---------|---------|
| **记录的内容** | [StandardLoggingPayload](../proxy/logging_spec) |
| **事件** | 成功 + 失败 |
| **产品链接** | [Azure Sentinel](https://learn.microsoft.com/en-us/azure/sentinel/overview) |
| **API 参考** | [Logs Ingestion API](https://learn.microsoft.com/en-us/azure/azure-monitor/logs/logs-ingestion-api-overview) |

我们通过 `--config` 设置 `litellm.callbacks = ["azure_sentinel"]`，即可把所有成功与失败的 LLM 调用记录到 Azure Sentinel。

**第 1 步**：创建 `config.yaml` 文件并设置 `litellm_settings`: `callbacks`

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: {{openai_small}}
    litellm_params:
      model: {{openai_small}}
litellm_settings:
  callbacks: ["azure_sentinel"] # logs llm success + failure logs to Azure Sentinel
```

**第 2 步**：配置 Azure 资源

在使用 Logs Ingestion API 之前，需要先在 Azure 上完成以下准备：

1. **创建 Log Analytics 工作区**（如果还没有）
2. 在 Log Analytics 工作区中**创建自定义表**（如 `LiteLLM_CL`）
3. **创建数据收集规则（DCR）**，包含：
   - 与你的数据结构匹配的流声明
   - 把数据映射到自定义表的转换规则
   - 授予你的应用注册的访问权限
4. 在 Microsoft Entra ID（Azure AD）中**注册一个应用**，需要：
   - 客户端 ID
   - 客户端密钥
   - 写入 DCR 的权限

详细配置步骤见[微软 Logs Ingestion API 文档](https://learn.microsoft.com/en-us/azure/azure-monitor/logs/logs-ingestion-api-overview)。

**第 3 步**：设置必需的环境变量

使用你的 Azure 凭据设置以下环境变量：

```shell showLineNumbers title="Environment Variables"
# Required: Data Collection Rule (DCR) configuration
AZURE_SENTINEL_DCR_IMMUTABLE_ID="dcr-xxxxxxxxxxxxxxxxxxxxxxxxxxxxx"  # DCR Immutable ID from Azure portal
AZURE_SENTINEL_STREAM_NAME="Custom-LiteLLM_CL_CL"                    # Stream name from your DCR
AZURE_SENTINEL_ENDPOINT="https://your-dcr-endpoint.eastus-1.ingest.monitor.azure.com"  # DCR logs ingestion endpoint or DCE logs ingestion URI

# Required: OAuth2 Authentication (App Registration)
AZURE_SENTINEL_TENANT_ID="your-tenant-id"                            # Azure Tenant ID
AZURE_SENTINEL_CLIENT_ID="your-client-id"                            # Application (client) ID
AZURE_SENTINEL_CLIENT_SECRET="your-client-secret"                    # Client secret value

```

**注意**：`AZURE_SENTINEL_ENDPOINT` 既可以是 DCR 的日志摄取端点（见 DCR 概览页），也可以是与你的 DCR 关联的数据收集端点（DCE）的日志摄取 URI（见 DCE 概览页）。两者形如 `https://<name>.{region}-1.ingest.monitor.azure.com`。[Logs Ingestion API](https://learn.microsoft.com/en-us/azure/azure-monitor/logs/logs-ingestion-api-overview#endpoint) 对两者都接受，如果 Microsoft Sentinel 连接器给的是 DCE URI，就用它。

为直接摄取创建的 DCR（`"kind": "Direct"`）自带日志摄取端点，可在 DCR 概览页以及 DCR JSON 视图的 `properties.endpoints.logsIngestion` 下找到。若要改用 DCE，打开 **Monitor** → **Data Collection Endpoints**，选中你的 DCR 所关联的 DCE（即 DCR 的 `dataCollectionEndpointId`），并从其概览页复制 **Logs Ingestion**。当工作区使用专用链接（private link），或 DCR 自身没有日志摄取端点时——例如 2024 年 3 月 31 日之前创建的 DCR，或不带 `"kind": "Direct"` 的 DCR——就需要 DCE。DCE、DCR 与 Log Analytics 工作区必须位于同一区域。

**第 4 步**：启动代理并发起测试请求

启动代理

```shell showLineNumbers title="Start Proxy"
litellm --config config.yaml --debug
```

测试请求

```shell showLineNumbers title="Test Request"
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

**第 5 步**：在 Azure Sentinel 中查看日志

1. 在 Azure 门户中进入你的 Azure Sentinel 工作区
2. 打开"Logs"，查询你的自定义表（如 `LiteLLM_CL`）
3. 运行类似下面的查询：

```kusto showLineNumbers title="KQL Query"
LiteLLM_CL
| where TimeGenerated > ago(1h)
| project TimeGenerated, model, status, total_tokens, response_cost
| order by TimeGenerated desc
```

你会在 Azure 工作区中看到如下日志。

<Image img={require('../../img/sentinel.png')} />

## 环境变量

| 环境变量 | 说明 | 默认值 | 是否必填 |
|---------------------|-------------|---------------|----------|
| `AZURE_SENTINEL_DCR_IMMUTABLE_ID` | 数据收集规则（DCR）不可变 ID | 无 | ✅ 是 |
| `AZURE_SENTINEL_ENDPOINT` | DCR 日志摄取端点或 DCE 日志摄取 URI | 无 | ✅ 是 |
| `AZURE_SENTINEL_STREAM_NAME` | DCR 中的流名称（如 "Custom-LiteLLM_CL_CL"） | "Custom-LiteLLM" | ❌ 否 |
| `AZURE_SENTINEL_TENANT_ID` | 用于 OAuth2 认证的 Azure 租户 ID | 无（回退到 `AZURE_TENANT_ID`） | ✅ 是 |
| `AZURE_SENTINEL_CLIENT_ID` | 用于 OAuth2 认证的应用（客户端）ID | 无（回退到 `AZURE_CLIENT_ID`） | ✅ 是 |
| `AZURE_SENTINEL_CLIENT_SECRET` | 用于 OAuth2 认证的客户端密钥 | 无（回退到 `AZURE_CLIENT_SECRET`） | ✅ 是 |
| `AZURE_SENTINEL_AUTHORITY_HOST` | 签发 OAuth2 令牌的 Microsoft Entra 权威主机 | 无（回退到 `AZURE_AUTHORITY_HOST`，再回退到 `https://login.microsoftonline.com`） | ❌ 否 |

## 主权云

Azure Government 使用自己的 Entra 权威主机与 Azure Monitor 受众，因此仅把 `AZURE_SENTINEL_ENDPOINT` 指向主权云的摄取端点并不够。设置权威主机后，LiteLLM 会自动推导对应的受众：

| 云环境 | 权威主机 | 推导出的受众 |
|-------|------------------------|------------------|
| Azure 公有云（默认） | `https://login.microsoftonline.com` | `https://monitor.azure.com/.default` |
| Azure Government | `https://login.microsoftonline.us` | `https://monitor.azure.us/.default` |

`AZURE_AUTHORITY_HOST` 与 `azure_storage` 回调以及 Azure OpenAI OIDC 共用，设置它会把那些功能一并切到同一个云。当你的 Sentinel 工作区与其余 Azure 资源不在同一个云时，请使用 `AZURE_SENTINEL_AUTHORITY_HOST`；它仅对 Sentinel 生效且优先级更高。两者都在回调首次使用时读取，因此修改后需要重启代理才能生效

## 工作原理

Azure Sentinel 集成使用 [Azure Monitor Logs Ingestion API](https://learn.microsoft.com/en-us/azure/azure-monitor/logs/logs-ingestion-api-overview) 把日志发送到你的 Log Analytics 工作区。该集成会：

- 使用你的应用注册走 OAuth2 客户端凭据流程完成认证
- 通过日志摄取端点或关联的数据收集端点（DCE），把日志发送到你的数据收集规则（DCR）
- 批量打包日志以高效传输
- 以 [StandardLoggingPayload](../proxy/logging_spec) 格式发送日志
- 自动处理成功与失败两类事件
- 缓存 OAuth2 令牌并自动刷新

发送到 Log Analytics 工作区的日志会自动出现在 Azure Sentinel 中，可用于安全监控、威胁检测与分析。

## Azure Sentinel 配置指南

按照下面的分步指南完成 LiteLLM 与 Azure Sentinel 的对接。

### 第 1 步：创建 Log Analytics 工作区

1. 打开 [https://portal.azure.com/#home](https://portal.azure.com/#home)

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-17/5659f6f5-a166-4b26-a991-73352274e3bb/ascreenshot.jpeg?tl_px=0,210&br_px=2618,1673&force_format=jpeg&q=100&width=1120.0)

2. 搜索"Log Analytics workspaces"并点击"Create"

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-17/a827ba10-a391-486a-a36a-51816c6255de/ascreenshot.jpeg?tl_px=0,0&br_px=2618,1463&force_format=jpeg&q=100&width=1120.0&wat=1&wat_opacity=0.7&wat_gravity=northwest&wat_url=https://colony-recorder.s3.us-west-1.amazonaws.com/images/watermarks/FB923C_standard.png&wat_pad=21,106)

3. 为工作区输入名称（如 "litellm-sentinel-prod"）

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-17/943458f1-fd4c-47dd-a273-ea5a04734ed9/ascreenshot.jpeg?tl_px=0,420&br_px=2618,1884&force_format=jpeg&q=100&width=1120.0)

4. 点击"Review + Create"

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-17/c54828fb-f895-4eb7-b810-cacf437617bd/ascreenshot.jpeg?tl_px=0,420&br_px=2618,1884&force_format=jpeg&q=100&width=1120.0&wat=1&wat_opacity=0.7&wat_gravity=northwest&wat_url=https://colony-recorder.s3.us-west-1.amazonaws.com/images/watermarks/FB923C_standard.png&wat_pad=40,564)

### 第 2 步：创建自定义表

1. 进入你的 Log Analytics 工作区，点击"Tables"

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-17/72d65f70-75c0-471f-95e9-947c72e173cc/ascreenshot.jpeg?tl_px=0,142&br_px=2618,1605&force_format=jpeg&q=100&width=1120.0&wat=1&wat_opacity=0.7&wat_gravity=northwest&wat_url=https://colony-recorder.s3.us-west-1.amazonaws.com/images/watermarks/FB923C_standard.png&wat_pad=330,277)

2. 点击"Create" → "New custom log (Direct Ingest)"

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-17/863ad29b-2c3a-4b7c-9a6b-36d3a76c9f32/ascreenshot.jpeg?tl_px=0,0&br_px=2618,1463&force_format=jpeg&q=100&width=1120.0&wat=1&wat_opacity=0.7&wat_gravity=northwest&wat_url=https://colony-recorder.s3.us-west-1.amazonaws.com/images/watermarks/FB923C_standard.png&wat_pad=526,146)

3. 输入表名（如 "LITELLM_PROD_CL"）

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-17/ef2f1c52-aa36-46a1-91e6-9bd868891b15/ascreenshot.jpeg?tl_px=0,0&br_px=2618,1463&force_format=jpeg&q=100&width=1120.0)

### 第 3 步：创建数据收集规则（DCR）

1. 点击"Create a new data collection rule"

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-17/f2abc0d3-8be8-4057-9290-946d10cfd183/ascreenshot.jpeg?tl_px=0,420&br_px=2618,1884&force_format=jpeg&q=100&width=1120.0&wat=1&wat_opacity=0.7&wat_gravity=northwest&wat_url=https://colony-recorder.s3.us-west-1.amazonaws.com/images/watermarks/FB923C_standard.png&wat_pad=264,404)

2. 为 DCR 输入名称（如 "litellm-prod"）

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-17/79bbebdc-e4d9-46ff-a270-1930619050a1/ascreenshot.jpeg?tl_px=0,8&br_px=2618,1471&force_format=jpeg&q=100&width=1120.0)

3. 选择一个数据收集端点

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-17/f3112e9a-551e-415c-a7f9-55aad801bc8a/ascreenshot.jpeg?tl_px=0,420&br_px=2618,1884&force_format=jpeg&q=100&width=1120.0&wat=1&wat_opacity=0.7&wat_gravity=northwest&wat_url=https://colony-recorder.s3.us-west-1.amazonaws.com/images/watermarks/FB923C_standard.png&wat_pad=332,480)

4. 上传作为架构样例的 JSON 文件（使用 [example_standard_logging_payload.json](https://github.com/BerriAI/litellm/blob/main/litellm/integrations/azure_sentinel/example_standard_logging_payload.json) 文件）

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-17/703c0762-840a-4f1f-a60f-876dc24b7a03/ascreenshot.jpeg?tl_px=0,0&br_px=2618,1463&force_format=jpeg&q=100&width=1120.0&wat=1&wat_opacity=0.7&wat_gravity=northwest&wat_url=https://colony-recorder.s3.us-west-1.amazonaws.com/images/watermarks/FB923C_standard.png&wat_pad=518,272)

5. 点击"Next"，再点击"Create"

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-17/0bca0200-5c64-4fbd-8061-9308aa6656b8/ascreenshot.jpeg?tl_px=0,420&br_px=2618,1884&force_format=jpeg&q=100&width=1120.0&wat=1&wat_opacity=0.7&wat_gravity=northwest&wat_url=https://colony-recorder.s3.us-west-1.amazonaws.com/images/watermarks/FB923C_standard.png&wat_pad=128,560)

### 第 4 步：获取 DCR 不可变 ID 与日志摄取端点

1. 进入"Data Collection Rules"并选中你的 DCR

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-17/11c06a0d-584f-4d22-b36e-9c338d43812c/ascreenshot.jpeg?tl_px=0,0&br_px=2618,1463&force_format=jpeg&q=100&width=1120.0&wat=1&wat_opacity=0.7&wat_gravity=northwest&wat_url=https://colony-recorder.s3.us-west-1.amazonaws.com/images/watermarks/FB923C_standard.png&wat_pad=94,258)

2. 复制 **DCR Immutable ID**（以 `dcr-` 开头）

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-17/cd0ad69a-4d95-4b6a-9533-7720908ba809/ascreenshot.jpeg?tl_px=1160,92&br_px=2618,907&force_format=jpeg&q=100&width=1120.0&wat=1&wat_opacity=0.7&wat_gravity=northwest&wat_url=https://colony-recorder.s3.us-west-1.amazonaws.com/images/watermarks/FB923C_standard.png&wat_pad=530,277)

3. 复制 **Logs Ingestion Endpoint** URL。如果你更希望走第 3 步中选定的数据收集端点，请到 **Monitor** → **Data Collection Endpoints**，从该 DCE 的概览页复制 **Logs Ingestion**。两种 URL 都可以作为 `AZURE_SENTINEL_ENDPOINT` 使用。

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-17/3d3752ed-08ea-4490-8c98-a97d33947ea7/ascreenshot.jpeg?tl_px=1160,464&br_px=2618,1279&force_format=jpeg&q=100&width=1120.0&wat=1&wat_opacity=0.7&wat_gravity=northwest&wat_url=https://colony-recorder.s3.us-west-1.amazonaws.com/images/watermarks/FB923C_standard.png&wat_pad=532,277)

### 第 5 步：获取流名称

1. 在 DCR 中点击"JSON View"

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-17/fd8a5504-4769-4f23-983e-520f256ee308/ascreenshot.jpeg?tl_px=1160,0&br_px=2618,814&force_format=jpeg&q=100&width=1120.0&wat=1&wat_opacity=0.7&wat_gravity=northwest&wat_url=https://colony-recorder.s3.us-west-1.amazonaws.com/images/watermarks/FB923C_standard.png&wat_pad=965,257)

2. 在 `streamDeclarations` 部分找到 **Stream Name**（如 "Custom-LITELLM_PROD_CL_CL"）

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-17/a4052b32-2028-4d12-8930-bfcdf6f47652/ascreenshot.jpeg?tl_px=405,270&br_px=2115,1225&force_format=jpeg&q=100&width=1120.0&wat=1&wat_opacity=0.7&wat_gravity=northwest&wat_url=https://colony-recorder.s3.us-west-1.amazonaws.com/images/watermarks/FB923C_standard.png&wat_pad=523,277)

### 第 6 步：注册应用并授予权限

1. 进入 **Microsoft Entra ID** → **App registrations** → **New registration**
2. 创建新应用，记下 **Client ID** 与 **Tenant ID**
3. 进入 **Certificates & secrets** → 新建客户端密钥并复制 **Secret Value**
4. 回到你的 DCR → **Access Control (IAM)** → **Add role assignment**
5. 为你的应用注册分配 **"Monitoring Metrics Publisher"** 角色

### 汇总：各取值在哪里找

| 环境变量 | 查找位置 |
|---------------------|------------------|
| `AZURE_SENTINEL_DCR_IMMUTABLE_ID` | DCR 概览页 → Immutable ID（以 `dcr-` 开头） |
| `AZURE_SENTINEL_ENDPOINT` | DCR 概览页 → Logs Ingestion Endpoint，或 DCE 概览页 → Logs Ingestion |
| `AZURE_SENTINEL_STREAM_NAME` | DCR JSON View → `streamDeclarations` 部分 |
| `AZURE_SENTINEL_TENANT_ID` | 应用注册 → Overview → Directory (tenant) ID |
| `AZURE_SENTINEL_CLIENT_ID` | 应用注册 → Overview → Application (client) ID |
| `AZURE_SENTINEL_CLIENT_SECRET` | 应用注册 → Certificates & secrets → Secret Value |

更多细节请参考[微软 Logs Ingestion API 文档](https://learn.microsoft.com/en-us/azure/azure-monitor/logs/logs-ingestion-api-overview)。
