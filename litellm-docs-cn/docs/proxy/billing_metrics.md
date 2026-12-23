import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 计费请求计量

LiteLLM 企业版的[定价基于用量](../enterprise#%E5%AE%9A%E4%BB%B7%E5%A6%82%E4%BD%95%E8%AE%A1%E7%AE%97)，计费请求计量（billable request metering）负责上报这部分用量。代理会统计发往 LLM、MCP（Model Context Protocol）与 A2A（Agent-to-Agent）端点的成功请求，并把一个 OpenTelemetry 计数器推送到 LiteLLM 的收集器，认证方式是使用为你的部署签发的 OAuth client ID 和 client secret。

计量上报的是请求计数，附带端点类别、路由、状态、模型 ID、LiteLLM 版本以及（可用时的）许可证 ID。提示词、响应和虚拟密钥（virtual key）永远不会离开部署环境。只有当离线签名校验失败时，网关才会把许可证密钥发送到 LiteLLM 许可证服务器。参见[激活许可证](../enterprise/activate.md)。计量与你配置的 [OTEL 日志](../observability/opentelemetry_integration)和指标管道彼此独立运行。

:::info

在 LiteLLM 开通流程中你会拿到 `LITELLM_LICENSE`、OAuth client ID 和 OAuth client secret。缺少这些凭证？[联系我们](https://enterprise.litellm.ai/demo)。

:::

这些 OAuth 设置取代了早期版本中的证书设置。请使用包含 [OAuth 计量实现](https://github.com/BerriAI/litellm/blob/f52f26d9c636038c6e3609cc7d17cf625d434c3e/litellm/proxy/enterprise_billing/billing_metrics.py)的镜像。

## 快速上手

### 1. 设置环境变量

| 变量 | 必填 | 说明 |
|----------|----------|-------------|
| `LITELLM_BILLING_METRICS_ENDPOINT` | 是 | 收集器 URL。使用 `https://telemetry.litellm.ai` |
| `LITELLM_BILLING_METRICS_CLIENT_ID` | 是 | LiteLLM 开通流程发放的 OAuth client ID |
| `LITELLM_BILLING_METRICS_CLIENT_SECRET` | 是 | 来自你的密钥管理器的 OAuth client secret |
| `LITELLM_BILLING_METRICS_TOKEN_URL` | 是 | 开通流程提供的 HTTPS OAuth 令牌端点 |
| `LITELLM_BILLING_METRICS_EXPORT_INTERVAL_MS` | 否 | 推送间隔（毫秒）。默认 `60000` |

```bash
export LITELLM_BILLING_METRICS_ENDPOINT="https://telemetry.litellm.ai"
export LITELLM_BILLING_METRICS_TOKEN_URL="https://litellm-prod.auth.us-west-1.amazoncognito.com/oauth2/token"
```

请通过你的密钥管理器注入 `LITELLM_LICENSE`、`LITELLM_BILLING_METRICS_CLIENT_ID` 和 `LITELLM_BILLING_METRICS_CLIENT_SECRET`。导出器通过 OAuth client-credentials 流程获取 bearer 令牌。两个 URL 都必须使用 HTTPS。

### 2. 启动代理

```bash
litellm --config config.yaml
```

### 3. 验证

下面这行日志以 INFO 级别输出，因此只有当代理以 `LITELLM_LOG=INFO`（或 `--detailed_debug`）运行时才会显示。先通过代理发送一个请求，然后在日志中查找：

```
Enterprise billing metrics enabled: exporting to https://telemetry.litellm.ai every 60000 ms
```

如果看不到这行日志，请查找指明配置有误变量的警告信息。启动配置无效会禁用计量；计量失败时，代理仍会继续处理请求。

## 部署

<Tabs>
<TabItem value="helm" label="Helm">

[LiteLLM chart](https://docs.litellm.ai/docs/proxy/deploy/helm) 为两种部署模式提供了一个 `billingMetrics` 配置块。先通过你的密钥管理器创建一个名为 `litellm-billing-metrics` 的 Secret，其中包含 `client-id` 和 `client-secret` 两个键。然后启用计量：

```yaml title="values.yaml"
billingMetrics:
  enabled: true
  secretName: litellm-billing-metrics
```

| 取值 | 默认值 | 说明 |
|-------|---------|-------------|
| `billingMetrics.enabled` | `false` | 启用计量 |
| `billingMetrics.endpoint` | `https://telemetry.litellm.ai` | 收集器 URL |
| `billingMetrics.tokenUrl` | `https://litellm-prod.auth.us-west-1.amazoncognito.com/oauth2/token` | OAuth 令牌端点 |
| `billingMetrics.secretName` | `litellm-billing-metrics` | 包含 `client-id` 和 `client-secret` 的 Secret |
| `billingMetrics.exportIntervalMs` | `""` | 推送间隔。代理默认值为 `60000` |

</TabItem>
<TabItem value="terraform" label="Terraform (AWS / GCP)">

[`terraform/litellm/aws`](https://github.com/BerriAI/litellm/tree/main/litellm/deploy/terraform/litellm/aws)（ECS Fargate）和 [`terraform/litellm/gcp`](https://github.com/BerriAI/litellm/tree/main/litellm/deploy/terraform/litellm/gcp)（Cloud Run）这两套参考架构在设置了 `billing_metrics_endpoint` 时会启用计量：

```hcl
billing_metrics_endpoint  = "https://telemetry.litellm.ai"
billing_metrics_client_id = "your-client-id"
```

请通过你的密钥管理器提供 `TF_VAR_billing_metrics_client_secret`。该模块会把它存入 AWS Secrets Manager 或 Google Secret Manager，并注入运行时环境。Terraform state 中会包含这个密钥，请限制对 state 后端的访问。如果开通流程提供了不同的令牌端点，请设置 `billing_metrics_token_url`。

</TabItem>
<TabItem value="docker" label="Docker">

使用包含 OAuth 计量实现的兼容镜像，参见 [Docker 指南](./docker_quick_start.md)。在你的现有网关容器中加入以下变量：

```bash
docker run \
  --env-file litellm.env \
  -e LITELLM_BILLING_METRICS_ENDPOINT="https://telemetry.litellm.ai" \
  -e LITELLM_BILLING_METRICS_TOKEN_URL="https://litellm-prod.auth.us-west-1.amazoncognito.com/oauth2/token" \
  -v "$(pwd)/config.yaml:/app/config.yaml:ro" \
  -p 127.0.0.1:4000:4000 \
  "$LITELLM_IMAGE" \
  --config /app/config.yaml
```

把 `LITELLM_IMAGE` 设为你验证过的镜像引用。`litellm.env` 要妥善保密。其中应包含许可证、OAuth client ID 和 client secret、主密钥（master key）以及你现有部署的数据库连接配置。

</TabItem>
</Tabs>

## 哪些请求计入计费

请求只要在 LLM 推理端点（对话补全、嵌入、responses、图像、音频等推理路由）、MCP 传输通道或 A2A 的 `message/send` 路由上返回 2xx 状态码，就会被计入。GET 读取、管理端点、健康探测以及失败的请求不计入。

该计数与管理界面（Admin UI）用量页上的**成功请求数**一致。

## 常见问题

**这会影响代理性能吗**？默认配置下没有可感知的影响，单个请求的开销约为 1.6 微秒。

**收集器联系不上怎么办**？请求不受影响。计数器是累积式的，中断期间记录的计数会并入下一次成功导出。

**重启之后会怎样**？代理会在优雅关闭时尝试做最后一次刷写。如果发生崩溃或刷写失败，计数可能在导出之前丢失。

**物理隔离部署怎么办**？计量需要通往收集器和 OAuth 令牌端点的出站 HTTPS 连接。如果你的部署无法连通，请在开通阶段与我们沟通。
