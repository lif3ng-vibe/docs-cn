import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Vertex AI PayGo 与 Priority

## Priority PayGo

LiteLLM 支持 Priority PayGo。  
发送一个 priority 请求头，即可获得优先排队，并按优先级 token 费率付费。

:::info[哪些模型支持 Priority PayGo？]
截至撰写时：`gemini/gemini-2.5-pro`、`vertex_ai/gemini-3-pro-preview`、`vertex_ai/gemini-3.1-pro-preview`、`vertex_ai/gemini-3-flash-preview`，以及它们的变体。
可在 LiteLLM 的[模型定价 JSON](https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json)中检查 `supports_service_tier: true`。
:::

### 发送优先级请求

传入 `service_tier="priority"`（或 `"flex"`），LiteLLM 就会替你发送下面的请求头 <SinceVersion v="1.112.0" />。[Gemini `service_tier` 文档](../providers/gemini.md#usage---service_tier)列出了全部取值。在较旧版本上，或想在整个部署上设置该请求头时，请自行发送。

使用这个请求头：

`X-Vertex-AI-LLM-Shared-Request-Type: priority`

<Tabs>
<TabItem value="litellm-sdk" label="LiteLLM SDK">

```python
import litellm

response = litellm.completion(
    model="vertex_ai/{{gemini_pro}}",
    messages=[{"role": "user", "content": "Summarize the Gettysburg Address."}],
    vertex_project="YOUR_PROJECT_ID",
    vertex_location="us-central1",
    extra_headers={"X-Vertex-AI-LLM-Shared-Request-Type": "priority"},
)

print(response.choices[0].message.content)
```

</TabItem>
<TabItem value="proxy-config" label="Proxy config">

```yaml title="config.yaml"
model_list:
  - model_name: gemini-priority
    litellm_params:
      model: vertex_ai/{{gemini_pro}}
      vertex_project: "YOUR_PROJECT_ID"
      vertex_location: "us-central1"
      vertex_credentials: os.environ/GOOGLE_APPLICATION_CREDENTIALS
      extra_headers:
        X-Vertex-AI-LLM-Shared-Request-Type: priority
```

```bash
curl http://localhost:4000/v1/chat/completions \
  -H "Authorization: Bearer sk-your-key" \
  -H "Content-Type: application/json" \
  -d '{"model": "gemini-priority", "messages": [{"role": "user", "content": "Hello"}]}'
```

</TabItem>
<TabItem value="pass-through" label="Pass-through mode">

加上 `x-pass-` 前缀，LiteLLM 就会转发提供商专属请求头。

```bash
MODEL_ID="{{gemini_pro}}"
PROJECT_ID="YOUR_PROJECT_ID"

curl -X POST \
  "${LITELLM_PROXY_BASE_URL}/vertex_ai/v1/projects/${PROJECT_ID}/locations/global/publishers/google/models/${MODEL_ID}:generateContent" \
  -H "Authorization: Bearer sk-your-litellm-key" \
  -H "Content-Type: application/json" \
  -H "x-pass-X-Vertex-AI-LLM-Shared-Request-Type: priority" \
  -d '{"contents": [{"role": "user", "parts": [{"text": "Hello!"}]}]}'
```

</TabItem>
</Tabs>

### 成本追踪的工作方式

![Vertex AI Priority PayGo 成本追踪流程](/img/vertex_cost_tracking_flow.svg)

**`trafficType` → `service_tier` 映射**

| `usageMetadata.trafficType` | 响应中的 `service_tier` | 使用的定价键 |
|---|---|---|
| `ON_DEMAND` | `"default"` | `input_cost_per_token` |
| `ON_DEMAND_PRIORITY` | `"priority"` | `input_cost_per_token_priority` |
| `ON_DEMAND_FLEX`、`FLEX` 或 `BATCH` | `"flex"` | `input_cost_per_token_flex` |
| `PROVISIONED_THROUGHPUT` 或其他任何值 | `"default"` | `input_cost_per_token` |

响应会携带这个 `service_tier` <SinceVersion v="1.112.0" />。

如果缺少某个层级专属的定价键，LiteLLM 会回退到标准定价键。

---

## 标准 PayGo 与预配吞吐量（Provisioned Throughput）

这是与优先级路由不同的另一个请求头。只发送 `X-Vertex-AI-LLM-Shared-Request-Type` 会优先使用预配吞吐量，随后才回退到 Priority 或 Flex PayGo。加上 `X-Vertex-AI-LLM-Request-Type: shared` 则强制只走 PayGo。

| 请求头值 | 行为 |
|---|---|
| `X-Vertex-AI-LLM-Request-Type: shared` | 强制走标准 PayGo（绕过预配吞吐量） |
| `X-Vertex-AI-LLM-Request-Type: dedicated` | 强制只走预配吞吐量（耗尽时返回 `429`） |

### 原生路由示例

```python
import litellm

response = litellm.completion(
    model="vertex_ai/{{gemini_flash}}",
    messages=[{"role": "user", "content": "Hello!"}],
    vertex_project="YOUR_PROJECT_ID",
    vertex_location="us-central1",
    extra_headers={"X-Vertex-AI-LLM-Request-Type": "shared"},
)
```

### 透传示例

```bash
MODEL_ID="{{gemini_flash}}"
PROJECT_ID="YOUR_PROJECT_ID"

curl -X POST \
  "${LITELLM_PROXY_BASE_URL}/vertex_ai/v1/projects/${PROJECT_ID}/locations/global/publishers/google/models/${MODEL_ID}:generateContent" \
  -H "Authorization: Bearer sk-your-litellm-key" \
  -H "Content-Type: application/json" \
  -H "x-pass-X-Vertex-AI-LLM-Request-Type: shared" \
  -d '{
    "contents": [{"role": "user", "parts": [{"text": "Hello!"}]}]
  }'
```

---

## 故障排查

**问：`403 Permission denied` 或 `IAM_PERMISSION_DENIED` 是什么意思？**  
答：该服务账号或应用默认凭据（ADC）用户没有 `roles/aiplatform.user` 角色。要解决这个问题，请重新运行 `gcloud projects add-iam-policy-binding`。

**问：遇到 `429 Quota exceeded` 报错该怎么办？**  
答：这说明你触达了每区域的 QPM（每分钟查询数）或 TPM（每分钟 Token 数）配额。你可以：
- 在 [GCP 配额控制台](https://console.cloud.google.com/iam-admin/quotas)申请提升配额
- 在 LiteLLM 配置中加入更多区域做负载均衡
- 升级到[预配吞吐量（Provisioned Throughput）](https://cloud.google.com/vertex-ai/generative-ai/docs/provisioned-throughput)以获得保障容量

**问：如何修复 `VERTEXAI_PROJECT not set` 报错？**  
答：要么在 LiteLLM 调用中显式传入 `vertex_project` 参数，要么在运行代码前设置 `VERTEXAI_PROJECT` 环境变量。

