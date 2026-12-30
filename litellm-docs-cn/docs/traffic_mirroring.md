import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# A/B 测试 - 流量镜像

流量镜像（traffic mirroring）让你能把生产流量"模仿"一份，发往另一个静默（silent）模型进行评估。静默模型的响应在后台收集，不会影响主请求的延迟或结果。

常见用途包括：
- 切换模型前，先用生产环境的提示词检验新模型的表现。
- 对比不同提供商之间的成本与延迟。
- 把流量镜像到输出更详细的模型，方便排查问题。

## 快速上手

要启用流量镜像，只需在某个部署（deployment）的 `litellm_params` 中加上 `silent_model`。

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import Router

model_list = [
    {
        "model_name": "{{openai_small}}",
        "litellm_params": {
            "model": "azure/chatgpt-v-2",
            "api_key": "...",
            "silent_model": "{{openai_large}}" # 👈 Mirror traffic to {{openai_large}}
        },
    },
    {
        "model_name": "{{openai_large}}",
        "litellm_params": {
            "model": "openai/{{openai_large}}",
            "api_key": "..."
        },
    }
]

router = Router(model_list=model_list)

# The request to "{{openai_small}}" will trigger a background call to "{{openai_large}}"
response = await router.acompletion(
    model="{{openai_small}}",
    messages=[{"role": "user", "content": "How does traffic mirroring work?"}]
)
```

</TabItem>
<TabItem value="proxy" label="Proxy">

在 `config.yaml` 中加上 `silent_model`：

```yaml
model_list:
  - model_name: primary-model
    litellm_params:
      model: azure/{{openai_small}}
      api_key: os.environ/AZURE_API_KEY
      silent_model: evaluation-model # 👈 Mirror traffic here
  - model_name: evaluation-model
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY
```

</TabItem>
</Tabs>

## Responses 与 Anthropic Messages

<SinceVersion v="1.113.5" />

`silent_model` 除了镜像 `/v1/chat/completions`，也会镜像 `/v1/responses`（`aresponses`）和 `/v1/messages`（`anthropic_messages`）请求。与对话补全不同的是，这两个端点上的镜像调用始终以 `stream=False` 发送，即使主请求是流式的。

在调用静默模型之前，LiteLLM 会检查调用方是否有权访问它、并且没有超出它的预算；任一检查不通过就跳过镜像。镜像调用不计入静默模型按模型的速率限制。

当请求或静默模型配置了 MCP 工具（`mcp_servers` 或 `type: "mcp"` 的工具）、`background` 或 `conversation` 时；当静默模型配置了主请求没有运行的防护栏时；或者当调用方提供了上游凭据或覆盖项（如 `api_key`、`api_base` 或 `extra_body` 覆盖；`extra_body.tools` 下的函数工具 schema 不在该检查范围内）时，LiteLLM 会在 `/v1/responses` 和 `/v1/messages` 上跳过镜像。

当主请求解析为 `store: false`（来自调用方、路由器默认值或主部署）时，镜像调用同样发送 `store: false`，即使静默模型部署设置了 `store: true`。与对话补全一样，在请求 `metadata` 或 `litellm_metadata` 中发送 `is_silent_experiment` 并不会禁用镜像。

## 流式请求

<SinceVersion v="1.103.0" />

在对话补全上，镜像调用遵循主请求的 `stream` 标志。流式请求会被镜像为流式调用，LiteLLM 会在后台把镜像流读到结尾，因此静默模型的花费日志行和日志回调能拿到首 token 时间等流式耗时指标。非流式请求则被镜像为非流式调用。更早的版本始终以 `stream=False` 镜像。在 `/v1/responses` 和 `/v1/messages` 上，镜像调用始终以 `stream=False` 发送。

## 多个静默模型

<SinceVersion v="1.103.0" />

`silent_model` 也可以接受一组模型名。LiteLLM 随后会把每个请求镜像给列表中的每个模型，每个模型一次后台调用。

```yaml
model_list:
  - model_name: primary-model
    litellm_params:
      model: azure/{{openai_small}}
      api_key: os.environ/AZURE_API_KEY
      silent_model: [evaluation-model-a, evaluation-model-b]
  - model_name: evaluation-model-a
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY
  - model_name: evaluation-model-b
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY
```

## 工作原理
1. **收到请求**：请求发往某个模型组（model group），例如 `primary-model`。
2. **选定部署**：LiteLLM 从该模型组中挑出一个部署。
3. **主调用**：LiteLLM 向主部署发起调用。
4. **镜像**：对 `silent_model` 中的每个模型，LiteLLM 都会在后台向该模型发起一次调用（对话补全上与主请求的 `stream` 标志一致，`/v1/responses` 和 `/v1/messages` 上则为 `stream=False`）。
   - **同步**调用：为每个静默模型启动一个后台线程。
   - **异步**调用：使用 `asyncio.create_task`。
5. **隔离**：后台调用使用原始请求参数的一份 `deepcopy`，并设置 `metadata["is_silent_experiment"] = True`，同时剔除日志相关的 ID，避免干扰用量统计。花费日志与日志回调会把这次调用标记为镜像调用，见[在日志中找到镜像调用](#在日志中找到镜像调用)。

## 核心特性
- **延迟隔离**：主请求一就绪立即返回，后台（静默）调用不会阻塞它。
- **统一日志**：后台调用同样经由 Router 处理，因此会自动记录到你配置的可观测性（observability）工具（Langfuse、S3 等）。
- **评估**：镜像调用会在花费日志与日志回调中带有 `is_silent_experiment: true`，可以据此筛选并与主调用的结果对比。见[在日志中找到镜像调用](#在日志中找到镜像调用)。

## 在日志中找到镜像调用

<SinceVersion v="1.109.0" />

LiteLLM 会在以下位置把每个镜像调用标记为 `is_silent_experiment: true`。

| 去向 | 标记位置 |
|---|---|
| 花费日志 | `metadata.is_silent_experiment` |
| 日志回调 | `standard_logging_object["metadata"]["is_silent_experiment"]` |
| Langfuse | Generation 元数据 |
| Prometheus | `metadata_is_silent_experiment` 标签 |
| Datadog Cloud Cost Management | `is_silent_experiment` 成本标签 |

只有路由器会打这个标记。客户端在请求元数据里发送 `is_silent_experiment` 不会标记它的花费日志行、日志负载或 Langfuse generation。

真实调用完全不带 `is_silent_experiment` 键，而不是 `false`。按 `is_silent_experiment = false` 过滤什么也匹配不到，所以要找镜像调用就按 `true` 过滤，找真实调用就按键缺失过滤。

在镜像调用运行期间发起的 LLM 调用同样带有这个标记，因为它们服务于镜像。这包括重试、回退，以及调用前钩子、防护栏和语义缓存嵌入发起的调用。镜像调用结束后由日志回调发起的 LLM 调用（例如评估回调中的 LLM 评审）则不带标记。

### 花费日志

`/spend/logs/v2` 没有 `is_silent_experiment` 查询参数。请从它返回的行里读取 `metadata.is_silent_experiment`，或直接查询 `LiteLLM_SpendLogs` 表。

```sql
SELECT request_id, model, spend
FROM "LiteLLM_SpendLogs"
WHERE metadata->>'is_silent_experiment' = 'true';
```

要列出真实调用，改用 `WHERE NOT metadata ? 'is_silent_experiment'`。

如果你为 `general_settings.spend_logs_metadata_fields` 设置了 `include` 列表，请把 `is_silent_experiment` 加进去，让花费日志行保留这个标记。1.109.0 之前的版本不认识这个键，把它写在那里会导致代理启动失败。

### 日志回调

自定义回调从 `kwargs["standard_logging_object"]["metadata"].get("is_silent_experiment")` 读取标记：镜像调用上是 `True`，真实调用上键缺失。

不要用 `kwargs["litellm_params"]["metadata"]` 里的原始请求元数据做这件事。镜像调用上它确实有 `is_silent_experiment: True`，但它也会保留客户端发送的任何 `is_silent_experiment` 值。读取原始请求元数据的回调（如 PostHog 和 Helicone）也会显示客户端发送的值。

### Prometheus

把 `metadata.is_silent_experiment` 加入 `custom_prometheus_metadata_labels`。镜像调用指标的标签随即变为 `metadata_is_silent_experiment="true"`，其他调用则为 `metadata_is_silent_experiment="None"`。

```yaml
litellm_settings:
  callbacks: ["prometheus"]
  custom_prometheus_metadata_labels: ["metadata.is_silent_experiment"]
```

### Datadog Cloud Cost Management

把 `is_silent_experiment` 加入 `datadog_cost_management` 回调的 `cost_tag_keys`。镜像调用的成本随即带上 `is_silent_experiment:true` 标签。

```yaml
litellm_settings:
  callbacks: ["datadog_cost_management"]

callback_settings:
  datadog_cost_management:
    cost_tag_keys: ["is_silent_experiment"]
```

这个标签和这个成本标签的唯一来源都是路由器。客户端的请求元数据或请求标签、管理员设置的密钥或团队元数据都不会设置它们，即使其中包含 `is_silent_experiment`。
