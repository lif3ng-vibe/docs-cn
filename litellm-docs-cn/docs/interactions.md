import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# /interactions

| 功能 | 是否支持 | 说明 |
|---------|-----------|-------|
| 日志（logging） | ✅ | 适用于所有集成方式 |
| 流式（streaming） | ✅ | |
| 负载均衡（load balancing） | ✅ | 在受支持的模型之间进行 |
| 支持的 LLM 提供商（provider） | **所有 LiteLLM 支持对话补全（chat completion）的提供商** | `gemini` 与 `vertex_ai` 原生支持，其余提供商经[桥接](#调用非-interactions-api-端点interactions-到-responses-的桥接)调用。参见[支持的提供商](#支持的提供商) |

## **LiteLLM Python SDK 用法**

### 快速上手

```python showLineNumbers title="Create Interaction"
import litellm
import os

os.environ["GEMINI_API_KEY"] = "your-api-key"

response = litellm.interactions.create(
    model="gemini/{{gemini_flash}}",
    input="Tell me a short joke about programming."
)

print(response.outputs[-1].text)
```

### 异步用法

```python showLineNumbers title="Async Create Interaction"
import litellm
import os
import asyncio

os.environ["GEMINI_API_KEY"] = "your-api-key"

async def main():
    response = await litellm.interactions.acreate(
        model="gemini/{{gemini_flash}}",
        input="Tell me a short joke about programming."
    )
    print(response.outputs[-1].text)

asyncio.run(main())
```

### 流式

```python showLineNumbers title="Streaming Interaction"
import litellm
import os

os.environ["GEMINI_API_KEY"] = "your-api-key"

response = litellm.interactions.create(
    model="gemini/{{gemini_flash}}",
    input="Write a 3 paragraph story about a robot.",
    stream=True
)

for chunk in response:
    print(chunk)
```

## **LiteLLM AI 网关（Proxy）用法**

### 配置

将以下内容加入 litellm 代理的 config.yaml：

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: gemini-flash
    litellm_params:
      model: gemini/{{gemini_flash}}
      api_key: os.environ/GEMINI_API_KEY
```

启动 litellm：

```bash
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

### 测试请求

<Tabs>
<TabItem value="curl" label="curl">

```bash showLineNumbers title="Create Interaction"
curl -X POST "http://localhost:4000/v1beta/interactions" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gemini/{{gemini_flash}}",
    "input": "Tell me a short joke about programming."
  }'
```

**流式**：

```bash showLineNumbers title="Streaming Interaction"
curl -N -X POST "http://localhost:4000/v1beta/interactions" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gemini/{{gemini_flash}}",
    "input": "Write a 3 paragraph story about a robot.",
    "stream": true
  }'
```

**获取、取消或删除交互记录**：

```bash showLineNumbers title="Get, cancel and delete by ID"
curl "http://localhost:4000/v1beta/interactions/{interaction_id}" \
  -H "Authorization: Bearer $LITELLM_API_KEY"

curl -X POST "http://localhost:4000/v1beta/interactions/{interaction_id}/cancel" \
  -H "Authorization: Bearer $LITELLM_API_KEY"

curl -X DELETE "http://localhost:4000/v1beta/interactions/{interaction_id}" \
  -H "Authorization: Bearer $LITELLM_API_KEY"
```

除非你在请求中指明创建该交互所用的模型组（model group），否则这些调用会发往 Google AI Studio，具体参见[在 Vertex AI 上获取、取消和删除](#在-vertex-ai-上获取取消和删除)。

</TabItem>

<TabItem value="google-sdk" label="Google GenAI SDK">

将 Google GenAI SDK 指向 LiteLLM 代理：

```python showLineNumbers title="Google GenAI SDK with LiteLLM Proxy"
from google import genai

# Point SDK to LiteLLM Proxy
client = genai.Client(
    api_key="sk-<your-litellm-api-key>",  # Your LiteLLM API key
    http_options={"base_url": "http://localhost:4000"},
)

# Create an interaction
interaction = client.interactions.create(
    model="gemini/{{gemini_flash}}",
    input="Tell me a short joke about programming."
)

print(interaction.outputs[-1].text)
```

**流式**：

```python showLineNumbers title="Google GenAI SDK Streaming"
from google import genai

client = genai.Client(
    api_key="sk-<your-litellm-api-key>",  # Your LiteLLM API key
    http_options={"base_url": "http://localhost:4000"},
)

for chunk in client.interactions.create_stream(
    model="gemini/{{gemini_flash}}",
    input="Write a story about space exploration.",
):
    print(chunk)
```

</TabItem>
</Tabs>

## **请求/响应格式**

### 请求参数

| 参数 | 类型 | 是否必填 | 说明 |
|-----------|------|----------|-------------|
| `model` | string | `model` 或 `agent` 二选一 | 要使用的模型（如 `gemini/{{gemini_flash}}`） |
| `agent` | string | `model` 或 `agent` 二选一 | 要运行的 Google 智能体（agent），如 `deep-research-preview-04-2026`。仅限 `gemini` 与 `vertex_ai` |
| `input` | string | 是 | 这次交互的输入文本 |
| `background` | boolean | 否 | 将该交互作为长时任务运行。响应会先以 `in_progress` 返回，之后通过 GET 按 ID 读取结果。仅限 `gemini` 与 `vertex_ai` |
| `stream` | boolean | 否 | 启用流式响应 |
| `tools` | array | 否 | 模型可以调用的工具 |
| `system_instruction` | string | 否 | 提供给模型的系统指令 |
| `generation_config` | object | 否 | 生成配置 |
| `previous_interaction_id` | string | 否 | 上一次交互的 ID，用于延续上下文 |
| `continuation_token` | string | 否 | 来自以 `status: "requires_continuation"` 结束的交互的令牌，用于自行续跑该次长解码 |

### 响应格式

```json
{
  "id": "interaction_abc123",
  "object": "interaction",
  "model": "{{gemini_flash}}",
  "status": "completed",
  "created": "2025-01-15T10:30:00Z",
  "updated": "2025-01-15T10:30:05Z",
  "role": "model",
  "outputs": [
    {
      "type": "text",
      "text": "Why do programmers prefer dark mode? Because light attracts bugs!"
    }
  ],
  "usage": {
    "total_input_tokens": 10,
    "total_output_tokens": 15,
    "total_tokens": 25
  }
}
```

## **长解码（答案超过 Google 单次请求输出上限）**

对支持长解码（long decode）的模型（例如 `gemini/gemini-4-argon`）发起的前台 Interactions 请求，会在 Google 单次请求的输出上限处停止——非流式为 32,768 个输出 token，流式为 65,536 个——并返回 `status: "requires_continuation"` 和一个 `continuation_token`。LiteLLM 会原样透传这两者，与 Google 返回的内容完全一致，不会替你继续解码。要拿到答案的剩余部分，请把 `previous_interaction_id` 设为该交互的 `id`、`continuation_token` 设为该令牌后重新发起请求，并重复这一过程，直到状态不再是 `requires_continuation`。每一跳都是独立的请求，拥有各自的花费日志、预算检查与速率限制。

```python
import litellm

request = {
    "model": "gemini/gemini-4-argon",
    "generation_config": {"max_output_tokens": 262144, "thinking_level": "high"},
}
response = litellm.interactions.create(input="Write a complete, rigorous proof of the prime number theorem.", **request)
steps = list(response.steps or [])
while response.status == "requires_continuation":
    response = litellm.interactions.create(
        previous_interaction_id=response.id,
        continuation_token=response.continuation_token,
        **request,
    )
    steps.extend(response.steps or [])
print(response.status)  # "completed"
print("".join(c["text"] for step in steps for c in step.get("content", []) if c.get("type") == "text"))
```

每一跳都会把到目前为止的答案重新作为输入读取，因此每一跳的 `usage.total_input_tokens` 都会增长，而 `usage.initial_input_tokens` 保持为提示词的大小。若设置 `store: false`，Google 侧不会存储任何内容，此时应重发 `input` 而不是 `previous_interaction_id`。在流式模式下，`interaction.completed` 事件携带同样的 `status` 与 `continuation_token`。

后台请求（`background: true`）由 Google 在其侧继续完成，客户端无需逐跳续跑。

## **Vertex AI**

`vertex_ai` 部署会使用该部署的 `vertex_project`、`vertex_location` 与 `vertex_credentials` 调用 Vertex AI 自己的 Interactions API。location 默认为 `global`。

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: vertex-gemini
    litellm_params:
      model: vertex_ai/{{gemini_flash}}
      vertex_project: os.environ/VERTEXAI_PROJECT
      vertex_location: global
      vertex_credentials: os.environ/VERTEX_CREDENTIALS_PATH
```

```bash showLineNumbers title="Create an interaction on Vertex AI"
curl -X POST "http://localhost:4000/v1beta/interactions" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "vertex-gemini",
    "input": "Tell me a short joke about programming."
  }'
```

在 Python SDK 中，直接传入 Vertex 设置即可：

```python showLineNumbers title="Vertex AI from the SDK"
import litellm

response = litellm.interactions.create(
    model="vertex_ai/{{gemini_flash}}",
    input="Tell me a short joke about programming.",
    vertex_project="my-project",
    vertex_location="global",
)
```

### Vertex AI 上的 Deep Research

Google 的 Deep Research 智能体 `deep-research-preview-04-2026` 在 Vertex AI 上以后台交互的形式运行。发送 `agent` 并带上 `background: true`，然后按 ID 读取结果。Google 允许单次运行最长 120 分钟（[Use Deep Research](https://docs.cloud.google.com/gemini-enterprise-agent-platform/agents/use-deep-research#hard-failures)，核对于 2026-11-12）。

通过代理使用时，为该智能体单独建一个 Vertex 部署，其 `model` 就是该智能体；然后把该部署的模型组作为 `model` 发送，并把智能体名称作为 `agent` 发送。项目与凭据由部署提供，Google 只会收到智能体本身。除非该智能体正是其所指部署的模型，否则同时发送 `model` 和 `agent` 的请求会在触达 Google 之前被 400 拒绝，因此智能体要运行在自己的部署上，且密钥需要能访问该部署的模型组。给模型组起一个不同于智能体名称的名字，因为 `model` 与 `agent` 相同的请求会被视为纯 agent 请求并发往 Google AI Studio。

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: vertex-deep-research
    litellm_params:
      model: vertex_ai/deep-research-preview-04-2026
      vertex_project: os.environ/VERTEXAI_PROJECT
      vertex_location: global
      vertex_credentials: os.environ/VERTEX_CREDENTIALS_PATH
```

```bash showLineNumbers title="Start a Deep Research job on Vertex AI"
curl -X POST "http://localhost:4000/v1beta/interactions" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "vertex-deep-research",
    "agent": "deep-research-preview-04-2026",
    "background": true,
    "input": "Compare the main approaches to grid-scale energy storage."
  }'
```

```python showLineNumbers title="Deep Research on Vertex AI from the SDK"
import litellm

job = litellm.interactions.create(
    agent="deep-research-preview-04-2026",
    custom_llm_provider="vertex_ai",
    vertex_project="my-project",
    vertex_location="global",
    background=True,
    input="Compare the main approaches to grid-scale energy storage.",
)
print(job.id, job.status)
```

LiteLLM 按[模型成本表](https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json)中该智能体对应行的价格来计算 agent 交互的费用。`vertex_ai/deep-research-preview-04-2026` 行采用 Google 的 Standard 费率：每 1M token 输入 $2、缓存输入 $0.20、输出 $12，思考 token 按输出计费；grounding 搜索查询为每 1,000 次 $14，按次计数（[Model Garden pricing](https://cloud.google.com/model-garden/pricing)，核对于 2026-11-12）。Google 账单中有两部分未被建模。Google 每月提供一定额度的免费 grounding 查询，而 LiteLLM 从第一次查询就开始计费，因此在额度之内花费会显得偏高。Google 还有一个 Deferred 档位，费率为每 1M token $1、$0.10、$6；LiteLLM 无法区分 Deferred 任务与 Standard 任务，两者都按 Standard 费率计价，因此 Deferred 任务的花费也会偏高。

### 在 Vertex AI 上获取、取消和删除

代理无法仅凭交互 ID 判断它由哪个部署创建，因此需要通过 `model` 查询参数或 `x-litellm-model` 请求头来指明。两者都可以接受模型组或部署 ID。创建响应的 `x-litellm-model-id` 请求头会带上服务该请求的部署 ID，发送这个 ID 可以把后续调用钉在同一部署上，从而到达保存该交互的项目与 location。与创建时一样，你的密钥需要能访问该部署的模型组。受模型访问组（model access group）限制的密钥或团队只能钉住这些访问组内的部署；钉住该组的其他部署会在触达 Google 之前被 400 拒绝。两者都不提供时，调用会像以前一样发往 Google AI Studio。

```bash showLineNumbers title="Poll, cancel and delete a Vertex AI interaction"
curl "http://localhost:4000/v1beta/interactions/{interaction_id}?model={x-litellm-model-id}" \
  -H "Authorization: Bearer $LITELLM_API_KEY"

curl -X POST "http://localhost:4000/v1beta/interactions/{interaction_id}/cancel" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "x-litellm-model: {x-litellm-model-id}"

curl -X DELETE "http://localhost:4000/v1beta/interactions/{interaction_id}?model={x-litellm-model-id}" \
  -H "Authorization: Bearer $LITELLM_API_KEY"
```

取消操作会以 `POST .../interactions/{id}/cancel` 发送到 Vertex AI，即 Google [Interactions API 参考](https://docs.cloud.google.com/gemini-enterprise-agent-platform/reference/models/interactions-api)中的路径。在 SDK 中，向 `litellm.interactions.get`、`cancel` 和 `delete` 传入 `custom_llm_provider="vertex_ai"` 以及相同的 Vertex 设置即可。

模型组名的路由方式与其他请求相同，因此一个跨不同项目或 location 的多个 Vertex 部署做负载均衡的模型组，可能把 GET、取消或删除发到并不持有该交互的部署上，导致调用失败。后续调用请使用 `x-litellm-model-id` 返回的部署 ID。如果你自行分配部署 ID，请确保它们与模型组名不同，因为组名会优先于相同的部署 ID。另一种做法是，为你需要轮询、取消或删除的交互使用只含单个 Vertex 部署的模型组，例如上面的专用智能体部署。

## **后台任务与成本追踪**

`background: true` 的请求会在 Google 完成之前就返回，因此代理会持续轮询该交互，并在其达到最终状态后记录花费。轮询使用创建该交互的部署的凭据。`BACKGROUND_INTERACTION_COST_POLL_TIMEOUT_SECONDS` 控制持续尝试的时长；默认值为 7800 秒，这样 120 分钟的 Deep Research 运行也能完成结算。超时结束时仍在运行的任务不会被计费，其预算预留会被释放。其余轮询设置见[设置参考](./proxy/config_settings.md#environment-variables---reference)。

较旧的版本缺少其中部分能力。更早的改动带来了三块内容：Vertex AI 上的后台任务自 [#45743](https://github.com/BerriAI/litellm/pull/45743) 起改用部署自身的凭据轮询；`agent_config` 自 [#48750](https://github.com/BerriAI/litellm/pull/48750) 起会被透传；以 `requires_continuation` 结束的后台任务自 [#50151](https://github.com/BerriAI/litellm/pull/50151) 起可以完成结算。其余能力来自新增本节的那次改动。在它之前：通过代理的 GET、取消和删除总是发往 Google AI Studio；取消在 Vertex AI 上走 `:cancel`；同时带 `model` 和 `agent` 的请求只会发送模型；仅 agent 的交互记录日志时没有模型名并按 $0 计费，而被路由的则按部署的模型定价；`deep-research-preview-04-2026` 没有 Vertex 定价行；轮询超时默认为 3600 秒。

## **调用非 Interactions API 端点（`/interactions` 到 `/responses` 的桥接）**

借助一座通往 LiteLLM `/responses` 端点的桥接（bridge），你可以调用非 Interactions API 的模型。OpenAI、Anthropic 以及其他原生不支持 Interactions API 的提供商，都可以通过这种方式来调用。

#### Python SDK 用法

```python showLineNumbers title="SDK Usage"
import litellm
import os

# Set API key
os.environ["OPENAI_API_KEY"] = "your-openai-api-key"

# Non-streaming interaction
response = litellm.interactions.create(
    model="{{openai_large}}",
    input="Tell me a short joke about programming."
)

print(response.outputs[-1].text)
```

#### LiteLLM 代理用法

**配置**：

```yaml showLineNumbers title="Example Configuration"
model_list:
- model_name: openai-model
  litellm_params:
    model: {{openai_large}}
    api_key: os.environ/OPENAI_API_KEY
```

**启动代理**：

```bash showLineNumbers title="Start LiteLLM Proxy"
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

**发起请求**：

```bash showLineNumbers title="non-Interactions API Model Request"
curl http://localhost:4000/v1beta/interactions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "openai-model",
    "input": "Tell me a short joke about programming."
  }'
```

## **支持的提供商**

`gemini` 与 `vertex_ai` 是原生支持：LiteLLM 会把请求原样发给 Google 的 Interactions API。其余所有提供商都走桥接：LiteLLM 把请求转成一次 `/responses` 调用，再把回复转回交互。智能体（agent）、后台任务以及按 ID 的 GET、取消和删除都需要原生提供商。

| 提供商 | 类型 | 创建与流式 | `agent` | 后台、GET、取消、删除 | 用法链接 |
|----------|------|------------|---------|-----------------------|----------|
| Google AI Studio（`gemini`） | 原生 | 支持 | 支持 | 支持 | [用法](#快速上手) |
| Vertex AI（`vertex_ai`） | 原生 | 支持 | 支持 | 支持，GET、取消和删除需指明模型组 | [用法](#vertex-ai) |
| 所有其他 LiteLLM 提供商 | 桥接 | 支持 | 不支持 | 不支持 | [桥接用法](#调用非-interactions-api-端点interactions-到-responses-的桥接) |
