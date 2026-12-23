# Amazon Comprehend Medical

面向 [Amazon Comprehend Medical](https://docs.aws.amazon.com/comprehend-medical/latest/dev/comprehendmedical-welcome.html) 的透传端点——以原生 AWS 格式在临床文本中检测实体、PHI 与医学本体关联（不做任何转换）。

| 功能 | 支持情况 | 说明 |
|-------|-------|-------|
| 成本追踪 | ✅ | 针对下列同步文本操作 |
| 日志 | ✅ | 适用于所有集成 |
| 终端用户追踪 | ❌ | [如需此能力请告诉我们](https://github.com/BerriAI/litellm/issues/new) |
| 流式 | ❌ | Comprehend Medical API 不提供 |

只需把 `https://comprehendmedical.{aws_region_name}.amazonaws.com` 替换为 `LITELLM_PROXY_BASE_URL/comprehendmedical` 🚀

LiteLLM 会用代理的 AWS 凭证对转发的请求做 SigV4 签名，因此客户端只需要一把 LiteLLM 虚拟密钥。

## 快速上手

1. 在代理环境中设置 AWS 凭证与区域

```bash showLineNumbers
export AWS_ACCESS_KEY_ID=""
export AWS_SECRET_ACCESS_KEY=""
export AWS_REGION_NAME="us-east-1"
```

2. 启动代理

```bash showLineNumbers
litellm

# RUNNING on http://0.0.0.0:4000
```

3. 通过代理调用一个 Comprehend Medical 操作

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/comprehendmedical/DetectEntitiesV2' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{"Text": "Patient is taking 40mg of atorvastatin daily for hyperlipidemia."}'
```

URL 中的操作名必须是受支持的同步文本操作之一：`DetectEntitiesV2`、`DetectPHI`、`InferICD10CM`、`InferRxNorm` 或 `InferSNOMEDCT`。其他操作（例如异步批处理任务 API）会返回 400 并列出受支持的操作集合。[查看所有 Comprehend Medical 操作](https://docs.aws.amazon.com/comprehend-medical/latest/api/API_Operations.html)

## 配合 AWS SDK（boto3）使用

把 SDK 的 `endpoint_url` 指向 `LITELLM_PROXY_BASE_URL/comprehendmedical`。代理会按照 AWS JSON 1.1 协议，从 SDK 的 `X-Amz-Target` 请求头读取操作名。

```python showLineNumbers
import boto3

client = boto3.client(
    "comprehendmedical",
    region_name="us-east-1",
    endpoint_url="http://0.0.0.0:4000/comprehendmedical",
    aws_access_key_id="placeholder",
    aws_secret_access_key="placeholder",
)
client.meta.events.register(
    "before-send.comprehendmedical.*",
    lambda request, **kwargs: request.headers.__setitem__("x-litellm-api-key", "sk-<your-litellm-api-key>"),
)

response = client.detect_phi(Text="John Smith was admitted on 2026-08-01.")
print(response["Entities"])
```

SDK 仍会用占位凭证在本地给请求签名，但 LiteLLM 会丢弃该签名，改用 `x-litellm-api-key` 请求头中的 LiteLLM 虚拟密钥完成认证，再用代理的 AWS 凭证重新签名。

## 成本追踪

花费按请求的 `Text` 长度计算：Comprehend Medical 按每 100 个字符起算收费，最少计 1 个单位。LiteLLM 对每个操作按第一档按需单价乘以单位数计费：

| 操作 | 每单位价格 |
|-------|-------|
| `DetectEntitiesV2` | $0.01 |
| `DetectPHI` | $0.0014 |
| `InferICD10CM` | $0.0005 |
| `InferRxNorm` | $0.00025 |
| `InferSNOMEDCT` | $0.0075 |

请求会以模型 `comprehendmedical/{Operation}`、提供商 `comprehendmedical` 记录日志，花费也会出现在常规位置（SpendLogs、密钥/团队预算、日志集成）。不在上表中的操作会被 400 拒绝，因此任何 Comprehend Medical 调用都无法绕过花费追踪。
