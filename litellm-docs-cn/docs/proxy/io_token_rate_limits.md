# [Beta] ITPM / OTPM 独立速率限制

在路由器（router）的部署上分别强制执行**每分钟输入 Token 数**（ITPM）与**每分钟输出 Token 数**（OTPM）。

当提供商公布的是独立的输入/输出吞吐上限（例如 Bedrock Mantle 的模型卡片），而非单一合并 TPM 时，使用此功能。

:::info
它复用了与[合并 TPM/RPM 强制执行](./load_balancing#强制执行模型速率限制)相同的 `enforce_model_rate_limits` 调用前检查，只是改为在部署上设置 `itpm` / `otpm`，而非 `tpm` / `rpm`。
:::

## 快速上手

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: gpt-oss-120b
    litellm_params:
      model: bedrock_mantle/openai.gpt-oss-120b
      aws_region_name: us-east-1
      itpm: 500000   # 500K input tokens per minute
      otpm: 100000   # 100K output tokens per minute

router_settings:
  optional_pre_call_checks:
    - enforce_model_rate_limits
```

启动代理：

```bash
litellm --config /path/to/config.yaml
```

将 `itpm` / `otpm` 设置为提供商配额或模型卡片给出的值（Bedrock Mantle 用 Service Quotas 控制台，或依据你的内部容量规划）。

## Mantle 式预留

LiteLLM 采用与 [Bedrock Mantle 端点](https://docs.aws.amazon.com/bedrock/latest/userguide/quotas-mantle.html)相同的预留模型：Token 限额在上游调用**之前**强制执行，并在响应返回后对账。

### 调用前（准入）

在请求发送给提供商之前：

1. 根据请求体（`messages`、`prompt` 或 Responses 的 `input`）**估算输入 Token 数**。
2. **确定输出预留量**——即在响应返回之前按 `otpm` 占用的输出 Token 数：

| 优先级 | 来源 | 示例（`openai.gpt-oss-120b`，`otpm: 100000`） |
| --- | --- | --- |
| 1 | 请求中的 `max_tokens`、`max_completion_tokens` 或 `max_output_tokens` | 客户端发送 `max_tokens: 1024`，则预留 `1024` |
| 2 | 部署上的 `litellm_params.max_tokens` 或 `max_completion_tokens`（Responses 请求则为 `max_output_tokens`），且低于默认值时 | 部署设置 `max_tokens: 2000`，则预留 `2000` |
| 3 | 默认值，取模型 `max_output_tokens`（未映射模型为 `4096`）与 `otpm` 的四分之一两者中较小者 | 未设上限，则预留 `25000`，因为 `otpm` 的四分之一低于模型卡片中的 `32768` |

3. **ITPM 检查**：按部署的 ITPM 限额预留 `estimated_input`。若预留后将超出限额，返回 `429` 拦截。
4. **OTPM 检查**：按部署的 OTPM 限额预留该输出预留量。若将超出 OTPM，则回滚 ITPM 预留并返回 `429`。

请求级上限会全额预留，即使它高于默认值。部署级上限只会压低预留量，因为路由器会在每一次没有自带上限的调用上发送该值。<SinceVersion v="1.109.0" />

当部署的模型上限高于 `otpm` 的四分之一时，默认值允许 4 个不带输出上限的请求同时运行。这些请求的长回答可能把一分钟内的真实输出推高到 `otpm` 之上，因为计数器只在每个响应返回时才修正。可设置 `NO_MAX_TOKENS_TPM_RESERVATION_FRACTION` 来调整这个四分之一比例，取值范围为 `0.01` 到 `1`。取 `1` 表示最多预留整个 `otpm`，当模型上限高于 `otpm` 时，每分钟大约只放行一个这样的请求。<SinceVersion v="1.109.0" />

:::tip
把 `max_tokens`（Responses 中为 `max_output_tokens`）设置为接近你预期的补全大小。LiteLLM 会在响应返回后修正计数器，但在调用结束前，较大的上限仍会占住并发请求的 OTPM 容量。
:::

### 调用后（对账）

响应成功返回后：

| 计数器 | 记录内容 |
| --- | --- |
| **ITPM** | 用可计费输入 `prompt_tokens - cached_tokens` 替换调用前的预留值。Anthropic 的 `/v1/messages` 用量按 `input_tokens` 加缓存写入计算，不含缓存读取 |
| **OTPM** | 用实际的 `completion_tokens` 替换调用前的预留值 |

退还的额度回到持有预留的那个分钟。超出预留的用量会计入响应结束的那个分钟，因此一个 12:00:59 开始、12:01:20 结束的调用，其多出的 Token 计入 12:01。<SinceVersion v="1.109.0" />

如果请求**失败**，两类预留都会退还，每次失败的重试或回退尝试各退一次。未报告用量的响应会保留其预留直到该分钟结束。

### 计算示例

向 `bedrock_mantle/openai.gpt-oss-120b`（`max_output_tokens: 32768`）发起不带 `max_tokens` 的请求，`itpm: 500000`、`otpm: 100000`：

| 步骤 | ITPM 用量 | OTPM 用量 |
| --- | --- | --- |
| 调用前预留 | 估算输入 `12` | `25000`，即 `otpm` 的四分之一 |
| 响应 | `prompt_tokens=10`、无缓存 | `completion_tokens=150` |
| 调用后对账 | 最终 `10` | 最终 `150` |

不带显式 `max_tokens` 时，调用前的占用量远大于最终扣减量。`otpm` 同时最多容纳 4 个这样的请求，而每个完成的请求都会释放其预留的剩余额度，供同一分钟内的下一个请求使用。

## 工作原理

| 阶段 | ITPM | OTPM |
| --- | --- | --- |
| **调用前** | 预留 `estimated_input` | 预留输出预留量 |
| **调用后** | 对账为可计费输入 | 对账为实际的 `completion_tokens` |
| **失败** | 退还 ITPM 预留 | 退还 OTPM 预留 |

**缓存的提示词 Token**（`prompt_tokens_details.cached_tokens`，Anthropic 用量中为 `cache_read_input_tokens`）在响应后不计入 ITPM 计费。

## 响应头

当模型组（model group）配置了 `itpm` 或 `otpm` 时，LiteLLM 会返回：

| 响应头 | 说明 |
| --- | --- |
| `x-ratelimit-limit-input-tokens` | 模型组的 ITPM 限额 |
| `x-ratelimit-remaining-input-tokens` | 本分钟剩余的 ITPM 容量 |
| `x-ratelimit-reset-input-tokens` | 距分钟窗口重置的秒数 |
| `x-ratelimit-limit-output-tokens` | 模型组的 OTPM 限额 |
| `x-ratelimit-remaining-output-tokens` | 本分钟剩余的 OTPM 容量 |
| `x-ratelimit-reset-output-tokens` | 距分钟窗口重置的秒数 |

## 错误响应

在上游调用之前超出限额时：

```json
{
  "error": {
    "message": "Model rate limit exceeded. ITPM limit=500000, current usage=500120",
    "type": "rate_limit_error",
    "code": 429
  }
}
```

消息中的 `current usage` 已包含被拒请求自身的预留量。响应中包含 `retry-after` 头（距当前分钟窗口重置的秒数）。

## 项目级限额

在代理上为[项目](./project_management)强制执行按模型的 ITPM / OTPM 配额。创建或更新项目时设置 `model_itpm_limit` 和 `model_otpm_limit`：每个字段将模型名（客户端请求的 `model_name`）映射到一个每分钟 Token 上限。

```bash showLineNumbers
curl -X POST 'http://localhost:4000/project/new' \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "project_alias": "my-project",
    "team_id": "<team-id>",
    "models": ["claude-fable-5"],
    "model_itpm_limit": {"claude-fable-5": 300000},
    "model_otpm_limit": {"claude-fable-5": 100000}
  }'
```

使用项目密钥发起的请求会计入这些限额。强制执行方式与部署限额共用同一套预留模型：LiteLLM 在上游调用前预留输入估算值加有效输出上限，响应返回后按实际用量对账。无需额外的 Router 设置，代理的限流器会自动读取项目元数据来执行。由于项目存放在代理数据库中，此功能需要数据库支持。

### 项目响应头

对配置了项目限额的模型，成功响应会包含：

| 响应头 | 说明 |
| --- | --- |
| `x-ratelimit-model_per_project_itpm-limit-tokens` | 该模型的项目 ITPM 限额 |
| `x-ratelimit-model_per_project_itpm-remaining-tokens` | 本分钟剩余的项目 ITPM |
| `x-ratelimit-model_per_project_otpm-limit-tokens` | 该模型的项目 OTPM 限额 |
| `x-ratelimit-model_per_project_otpm-remaining-tokens` | 本分钟剩余的项目 OTPM |

### 项目错误响应

将超出项目限额的请求会在上游调用之前被 `429` 拦截：

```json
{
  "error": {
    "message": "Rate limit exceeded for model_per_project_itpm: <project-id>:claude-fable-5. Limit type: tokens. Current limit: 300000, Remaining: 300000. Limit resets at: 2026-08-18 14:48:49 UTC",
    "type": "throttling_error",
    "code": "429"
  }
}
```

## ITPM 与 TPM 对比

| 设置项 | 限制对象 | 适用场景 |
| --- | --- | --- |
| `tpm` | 每分钟总 Token 数（单一计数器） | 传统的合并吞吐上限 |
| `itpm` + `otpm` | 输入与输出分别限制 | 提供商文档区分输入/输出 TPM 时（Bedrock Mantle） |

不要在同一个部署上同时设置两种模式。只要存在 `itpm` 或 `otpm`，LiteLLM 就会走 ITPM/OTPM 路径，并忽略该部署的合并 TPM 统计。

## 多实例部署

ITPM/OTPM 是部署级限额，因此它们的计数器与路由器其余的负载均衡状态存放在一起；密钥、用户和团队层面的限额则改用[协调 Redis](./coordination_redis.md)。请用路由器的 Redis 在多个代理副本之间共享计数器：

```yaml showLineNumbers title="config.yaml"
router_settings:
  optional_pre_call_checks:
    - enforce_model_rate_limits
  redis_host: redis.example.com
  redis_port: 6379
  redis_password: your-password
```

## SDK 用法

```python showLineNumbers title="example.py"
from litellm import Router

router = Router(
    model_list=[
        {
            "model_name": "gpt-oss-120b",
            "litellm_params": {
                "model": "bedrock_mantle/openai.gpt-oss-120b",
                "itpm": 500_000,
                "otpm": 100_000,
            },
        }
    ],
    optional_pre_call_checks=["enforce_model_rate_limits"],
)

response = await router.acompletion(
    model="gpt-oss-120b",
    messages=[{"role": "user", "content": "Hello"}],
    max_tokens=1024,  # explicit cap avoids over-reserving model max_output_tokens
)
```

## 相关阅读

- [负载均衡与合并 TPM/RPM 强制执行](./load_balancing#强制执行模型速率限制)
- [动态 TPM/RPM 分配](./dynamic_rate_limit)
- [Bedrock Mantle 配额（AWS）](https://docs.aws.amazon.com/bedrock/latest/userguide/quotas-mantle.html)
