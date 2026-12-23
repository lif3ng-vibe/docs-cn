import Image from '@theme/IdealImage';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 设置标签预算

通过标签（tag）追踪 API 请求的花费并设置预算。标签可以按不同的成本中心、项目和部门对费用进行归类和监控。

## 前提条件

- 必须先准备好一个 Postgres 数据库（如 Supabase、Neon 等）

## 什么是标签？

标签是附加在 LLM 请求上的标记，用来按类别追踪和限制花费。

**常见使用场景**：
- **成本中心追踪**：把 LLM 成本分摊到具体的部门或业务单元（如 "engineering"、"marketing"、"customer-support"）
- **按项目编制预算**：为不同项目或专项设定预算（如 "project-alpha"、"chatbot-v2"）
- **客户归属**：追踪每个客户的花费（如 "customer-acme"、"customer-techcorp"）
- **功能监控**：监控特定功能的成本（如 "feature-chat"、"feature-summarization"）

标签可以在每个请求上设置（放在 `metadata` 中，或通过 `x-litellm-tags` 请求头传入），也可以绑定到虚拟密钥（virtual key）上，这样使用该密钥的每个请求都会自动继承该标签及其预算限制。

## 设置标签预算

### 1. 创建带预算的标签

创建一个标签来代表某个成本中心、项目或任意预算类别。设置 `max_budget`（允许花费的金额）和 `budget_duration`（预算多久重置一次）。

**示例**：为工程部门创建一个每月 500 美元预算的标签

#### API

创建一个新标签，并设置 `max_budget` 和 `budget_duration`

```shell
curl -X POST 'http://0.0.0.0:4000/tag/new' \
     -H "Authorization: Bearer $LITELLM_API_KEY" \
     -H 'Content-Type: application/json' \
     -d '{
            "name": "engineering",
            "description": "Engineering department cost center",
            "max_budget": 500.0,
            "budget_duration": "30d",
            "rpm_limit": 100,
            "tpm_limit": 100000
        }'
```

**请求体参数**：

| 参数 | 类型 | 必填 | 说明 |
|-----------|------|----------|-------------|
| `name` | string | Yes | 标签的唯一名称（如成本中心名称） |
| `description` | string | No | 说明该标签追踪的内容 |
| `models` | list[string] | No | 将标签限定到特定模型 |
| `max_budget` | float | No | 预算上限（美元） |
| `budget_duration` | string | No | 预算重置频率（如 "30d"、"1d"） |
| `soft_budget` | float | No | 用于告警的软预算上限 |
| `rpm_limit` | int | No | 该标签在所有密钥和团队下每分钟允许的最大请求数 |
| `tpm_limit` | int | No | 该标签在所有密钥和团队下每分钟允许的最大 Token 数 |

**响应**：

```json
{
  "name": "engineering",
  "description": "Engineering department cost center",
  "max_budget": 500.0,
  "budget_duration": "30d",
  "budget_reset_at": "2025-11-10T00:00:00Z",
  "created_at": "2025-10-11T00:00:00Z"
}  
```

#### LiteLLM 管理界面

进入 **Tag Management**（标签管理）页面，点击 **Create New Tag**（新建标签），填写标签详情并设置预算：

<Image 
  img={require('../../img/tag_budget1.png')}
  style={{width: '80%', display: 'block', margin: '0'}}
/>

<br />


**`budget_duration` 的可选值**：

| `budget_duration` | 预算重置时间 |
| --- | --- |
| `budget_duration="1s"` | 每 1 秒 |
| `budget_duration="1m"` | 每 1 分钟 |
| `budget_duration="1h"` | 每 1 小时 |
| `budget_duration="1d"` | 每 1 天 |
| `budget_duration="7d"` | 每 1 周 |
| `budget_duration="30d"` | 每 1 个月 |

### 2. 将标签绑定到 API 密钥（推荐）

在创建或更新虚拟密钥时绑定标签。使用该密钥发出的每个请求都会自动继承标签，代理会强制执行该标签的预算，而**无需**客户端在每次请求时传入 `metadata.tags`。

#### API

在 `/key/generate` 或 `/key/update` 上使用顶层的 `tags` 字段：

```shell
curl -X POST 'http://0.0.0.0:4000/key/generate' \
     -H "Authorization: Bearer $LITELLM_API_KEY" \
     -H 'Content-Type: application/json' \
     -d '{
            "tags": ["engineering"]
        }'
```

也可以在 `metadata` 键下设置标签：

```shell
curl -X POST 'http://0.0.0.0:4000/key/generate' \
     -H "Authorization: Bearer $LITELLM_API_KEY" \
     -H 'Content-Type: application/json' \
     -d '{
            "metadata": {
              "tags": ["engineering"]
            }
        }'
```

#### LiteLLM 管理界面

进入 **Virtual Keys**（虚拟密钥）→ **Create Key**（新建密钥），或直接编辑现有密钥，然后在 **Tags** 字段中选择标签。

<Image
  img={require('../../img/add_tag_in_key_creation.png')}
  style={{width: '80%', display: 'block', margin: '0'}}
/>

### 3. 在请求中使用标签（可选）

如果标签没有绑定到 API 密钥上，就需要在每个请求的 `metadata` 字段里带上标签（或通过 `x-litellm-tags` 请求头传入，参见[请求标记](request_tags.md)）：

<Tabs>

<TabItem value="openai" label="OpenAI SDK">

```python
import openai

client = openai.OpenAI(
    api_key="sk-<your-litellm-api-key>",  # Your LiteLLM proxy key
    base_url="http://0.0.0.0:4000"
)

response = client.chat.completions.create(
    model="{{openai_large}}",
    messages=[{"role": "user", "content": "Hello"}],
    extra_body={
        "metadata": {
            "tags": ["engineering"]
        }
    }
)
```

</TabItem>

<TabItem value="curl" label="cURL">

```shell
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
     -H "Authorization: Bearer $LITELLM_API_KEY" \
     -H 'Content-Type: application/json' \
     -d '{
           "model": "{{openai_large}}",
           "messages": [{"role": "user", "content": "Hello"}],
           "metadata": {
               "tags": ["engineering"]
           }
         }'
```

</TabItem>

</Tabs>

### 4. 测试

用第 2 步的虚拟密钥持续发请求，直到超出标签预算。如果标签已经绑定在密钥上，就**不需要**再传 `metadata.tags`：

```shell
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
     -H 'Authorization: Bearer sk-your-key-with-engineering-tag' \
     -H 'Content-Type: application/json' \
     -d '{
           "model": "{{openai_large}}",
           "messages": [{"role": "user", "content": "Hello"}]
         }'
```

如果跳过了第 2 步，就改为在请求体里带上标签：

```shell
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
     -H "Authorization: Bearer $LITELLM_API_KEY" \
     -H 'Content-Type: application/json' \
     -d '{
           "model": "{{openai_large}}",
           "messages": [{"role": "user", "content": "Hello"}],
           "metadata": {
               "tags": ["engineering"]
           }
         }'
```

**超出预算时，请求会被拒绝并返回 HTTP 422**：

```json
{
  "error": {
    "message": "Budget has been exceeded! Tag=engineering Current cost: 505.50, Max budget: 500.0",
    "type": "budget_exceeded",
    "param": null,
    "code": "422"
  }
}
```

## 将 Baggage 值映射为标签

<SinceVersion v="1.109.0" />

请求可以从 W3C 的 `baggage` 请求头中获得自己的标签，OpenTelemetry 正是用这个头在服务之间传递上下文的。`general_settings.request_tag_mappings` 中的每条规则读取一个 baggage 键，并为请求添加一个标签，因此已经在发送 `baggage: service=<value>` 这类值的服务，无需在每次调用时都设置 `metadata.tags`，就能得到自己的标签。无论该标签有没有预算，花费都会记到映射出的标签上；预算已耗尽的标签会在调用提供商之前拒绝请求并返回 HTTP 422，与其他标签的行为一致。

```yaml title="config.yaml"
general_settings:
  request_tag_mappings:
    - key: service
      value: support_bot
      tag: support
    - key: service
      tag_prefix: "app:"
      required: true
      require_budgeted_tag: true
```

使用这份配置时，`service=support_bot` 会加上标签 `support`，而其他任何值（例如 `service=checkout`）会加上 `app:checkout`。对同一个键，精确 `value` 规则总是优先于 `tag_prefix` 规则。第二条规则设置了 `require_budgeted_tag`，因此请先用 `max_budget` 创建 `app:checkout`，做法见[第 1 步](#1-创建带预算的标签)。然后在请求中带上 baggage 头：

```shell
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
     -H "Authorization: Bearer $LITELLM_API_KEY" \
     -H 'Content-Type: application/json' \
     -H 'baggage: service=checkout' \
     -d '{
           "model": "{{openai_large}}",
           "messages": [{"role": "user", "content": "Hello"}]
         }'
```

请求会记费到 `app:checkout`，花费日志会在 `request_tags` 中列出映射出的标签，排在密钥、团队、部署与客户端标签之后。

**规则字段**：

| 字段 | 必填 | 说明 |
|-------|----------|-------------|
| `key` | Yes | 要读取的 baggage 键，如 `service` |
| `value` | 与 `tag` 搭配 | 要精确匹配的 baggage 值 |
| `tag` | 与 `value` 搭配 | `value` 匹配时添加的标签 |
| `tag_prefix` | 不与 `value` 搭配 | 匹配任意值，并添加 `<tag_prefix><value>` |
| `required` | No | 拒绝没有映射到值的请求。默认 `false` |
| `require_budgeted_tag` | No | 拒绝没有 `max_budget` 的映射标签。默认 `false` |

一条规则要么设置 `value` 与 `tag`，要么只设置 `tag_prefix`。每个键可以为每个精确值设一条规则，外加一条 `tag_prefix` 规则，出现重复的配置会被代理拒绝。`header` 默认为 `baggage`，这也是唯一允许的取值。未设置 `required` 时，baggage 没有映射出任何标签的请求照常放行，只是不会获得映射标签。

### 必需的映射

当某个键的任意规则设置了 `required: true` 时，请求若在其 baggage 中不带该键、带了多次、或所带的值没有被该键的任何规则映射，就会在调用提供商之前收到 HTTP 400：

```json
{
  "error": {
    "message": "Missing, invalid or unmapped baggage value for service",
    "type": "bad_request_error",
    "param": null,
    "code": "400"
  }
}
```

这适用于每一个被映射的请求，包括文件上传和管理界面的 playground，因此这些调用方同样需要带上 baggage 值。required 规则还会关闭 WebSocket 推理。Realtime、Responses WebSocket、Live 与透传 WebSocket 连接对所有密钥都会收到 HTTP 403，因为这些连接无法把标签传递进它们的花费日志。两类需求都要的话，请从不带 required 规则的代理提供 WebSocket 流量。

### 要求映射标签上有预算

设置 `require_budgeted_tag: true` 后，映射出的标签必须已经存在且有 `max_budget`，否则请求会收到 HTTP 400，消息为 `Mapped tag app:checkout requires an existing tag budget`，请求不会发给提供商。当代理无法从数据库读取标签预算时，请求会改为收到 HTTP 503。开启 `allow_requests_on_db_unavailable` 后，请求会带着未经检查的映射标签放行，与数据库中断期间其他标签预算检查的行为一致。

### 流量开始后才创建的预算

代理从携带某个映射标签的第一个请求起就统计它的花费，即使该标签此时尚不存在。之后用 `/tag/new` 创建标签会重置其花费计数器，因此后加的预算只统计预算创建之后写入的花费，不含之前的花费。创建标签时仍留在代理数据库写入批次中的花费可能计入新预算；未使用 Redis 时，只有处理 `/tag/new` 的那个工作进程会重置自己的计数器。

### 映射适用于哪些请求

映射适用于 LLM API 路由上的 POST 请求（如 `/chat/completions`、`/v1/responses` 与 `/v1/messages`）、A2A 代理路由，以及已注册的透传端点。这也包括后续调用，例如 `POST /v1/batches/{batch_id}/cancel` 与 `POST /v1/responses/{response_id}/cancel`，因此在 `required` 规则下它们同样需要 baggage，而 `GET` 读取永远不需要。Token 计数、模型列表、请求预览、MCP 路由、`/v1/indexes` 与 `/v1/memory` 会被跳过，因此 `required` 规则不会拒绝它们，其花费也不带映射标签。

实验性的 `/queue/chat/completions` 路由按与 `/chat/completions` 相同的方式映射，因此 `required` 规则会拒绝缺少 baggage 键的排队调用，预算已耗尽的标签也会以 HTTP 422 拒绝它。更早的版本会跳过该路由。<SinceVersion v="1.111.0" />

还有几类路由因已知缺陷而以同样方式跳过映射：`/v1/evals` 各路由，以及带有提供商前缀、但前缀并非某个[透传路由](../pass_through/intro)名称的批处理与文件请求，例如 `/litellm_proxy/v1/batches`、`/hosted_vllm/v1/files` 或 `/xai/v1/batches`。前缀确实是透传路由名称的（如 `/openai/`、`/azure/`、`/vertex_ai/`、`/bedrock/` 或 `/openai_like/`）则会被映射。`/v1/batches` 与 `/v1/files` 也会被映射：它们从请求中挑选提供商，例如上传时的 `target_model_names`、`custom-llm-provider` 请求头或 `custom_llm_provider` 字段，请求没有指明时则发给 OpenAI。

后台发起的 `/v1/responses` 调用会沿用创建它的请求所映射的标签，因此即使后续的读取请求不带 baggage，它完成时计费的花费也会记到该标签上。输入文件在上传时带了 `target_model_names` 的批处理，也会以同样方式保留批处理创建请求的标签。提供商执行该批处理时，其花费由[批处理成本轮询器](./managed_batches#%E5%8F%AF%E8%A7%82%E6%B5%8B%E6%80%A7)写入，该轮询器每隔 `proxy_batch_polling_interval` 秒运行一次（默认一小时），每次运行最多处理 `MAX_OBJECTS_PER_POLL_CYCLE` 个批处理，因此标签预算要在批处理完成之后一段时间才能看到这笔花费。输入文件上传时未带 `target_model_names` 的 OpenAI 批处理，则在取回它的 `GET /v1/batches/{batch_id}` 调用上计费，这笔花费不带映射标签。

映射标签只驱动花费追踪与预算。在 `enable_tag_filtering` 之下，它们绝不会用于选择部署、附加标签范围的策略或选择标签模式的防护栏，除非调用方、密钥、团队或项目本身已带有相同标签。`reject_clientside_metadata_tags` 不会拦截映射标签，因为它们由管理员配置。不过 baggage 值仍由客户端选择，因此任何密钥都可以发送其他服务的值并花掉该标签的预算，而 `tag_prefix` 规则允许调用方挑选该前缀下的任意标签。要限制调用方只能使用你创建的标签，请使用精确 `value` 规则或 `require_budgeted_tag`。

baggage 的解码方式与 OpenTelemetry 相同。百分号编码的值会被解码，裸的 `+` 读作空格，因此要发送字面加号请写 `%2B`。`;` 之后的属性以及 `=` 两侧的空格都会被忽略，含控制字符（如 `%00`）的值不会映射任何标签。

你也可以在管理界面中编辑这些规则：打开 Settings 区块中的 **Router Settings**，切到 **General** 标签页，使用 `request_tag_mappings` 行。来自 `config.yaml` 的规则在那里以只读形式展示。

此设置需要 `opentelemetry-api` 包。Docker 镜像已包含它，用 pip 安装 `litellm[proxy]` 时也需要额外执行 `pip install opentelemetry-api`。

## 设置标签速率限制

在标签上设置 `rpm_limit` 和 `tpm_limit`，即可限制该标签每分钟的请求数和 Token 数。限制作用于标签本身，因此用量会在所有携带该标签的密钥和团队之间共享，无论标签来自请求的 `metadata.tags`、`x-litellm-tags` 请求头，还是密钥上绑定的标签。这与密钥元数据里按密钥生效的 `tag_rpm_limit` 映射是两回事，后者会对每个密钥在同一标签下的请求分别计量。

标签上的速率限制由 v3 并行请求限制器（parallel request limiter）强制执行。一旦某个标签越过其限制，任何携带该标签的请求都会被拒绝并返回 HTTP 429，错误信息类似 `Rate limit exceeded for tag: engineering. Limit type: requests. Current limit: 100`。`rpm_limit` 在请求准入时逐个计数，`tpm_limit` 则在调用完成后按请求实际消耗的 Token 数计入，因此可能出现请求已被放行、用量落地后下一个请求被拒的情况。

创建带速率限制的标签：

```shell
curl -X POST 'http://0.0.0.0:4000/tag/new' \
     -H "Authorization: Bearer $LITELLM_API_KEY" \
     -H 'Content-Type: application/json' \
     -d '{
            "name": "engineering",
            "rpm_limit": 100,
            "tpm_limit": 100000
        }'
```

更新已有标签的速率限制：

```shell
curl -X POST 'http://0.0.0.0:4000/tag/update' \
     -H "Authorization: Bearer $LITELLM_API_KEY" \
     -H 'Content-Type: application/json' \
     -d '{
            "name": "engineering",
            "rpm_limit": 200,
            "tpm_limit": 200000
        }'
```

#### LiteLLM 管理界面

进入 **Tag Management**（标签管理）页面，点击 **Create New Tag**（新建标签），或打开某个标签并点击 **Edit Tag**（编辑标签），展开 **Budget & Rate Limits**（预算与速率限制），填写 **TPM Limit** 与 **RPM Limit**。两者都接受 0 或更大的整数。清空某个字段并保存，会从标签上移除该限制。

<Image 
  img={require('../../img/tag_budget1.png')}
  style={{width: '80%', display: 'block', margin: '0'}}
/>

## 管理标签

### 查看标签信息

查询特定标签的信息：

```shell
curl -X POST 'http://0.0.0.0:4000/tag/info' \
     -H "Authorization: Bearer $LITELLM_API_KEY" \
     -H 'Content-Type: application/json' \
     -d '{
           "names": ["engineering", "marketing"]
         }'
```

**响应**：

```json
{
  "engineering": {
    "name": "engineering",
    "description": "Engineering department cost center",
    "spend": 245.50,
    "max_budget": 500.0,
    "budget_duration": "30d",
    "budget_reset_at": "2025-11-10T00:00:00Z",
    "created_at": "2025-10-11T00:00:00Z",
    "updated_at": "2025-10-11T12:30:00Z"
  },
  "marketing": {
    "name": "marketing",
    "description": "Marketing department cost center",
    "spend": 89.20,
    "max_budget": 300.0,
    "budget_duration": "30d",
    "budget_reset_at": "2025-11-10T00:00:00Z",
    "created_at": "2025-10-11T00:00:00Z",
    "updated_at": "2025-10-11T12:30:00Z"
  }
}
```

### 更新标签预算

更新已有标签的预算：

```shell
curl -X POST 'http://0.0.0.0:4000/tag/update' \
     -H "Authorization: Bearer $LITELLM_API_KEY" \
     -H 'Content-Type: application/json' \
     -d '{
           "name": "engineering",
           "max_budget": 750.0,
           "budget_duration": "30d"
         }'
```

### 删除标签

```shell
curl -X POST 'http://0.0.0.0:4000/tag/delete' \
     -H "Authorization: Bearer $LITELLM_API_KEY" \
     -H 'Content-Type: application/json' \
     -d '{
           "name": "engineering"
         }'
```

## 单个请求使用多个标签

可以在单个请求上同时应用多个标签，从不同维度并行追踪成本。例如同时追踪成本中心和具体项目：

```python
response = client.chat.completions.create(
    model="{{openai_large}}",
    messages=[{"role": "user", "content": "Hello"}],
    extra_body={
        "metadata": {
            "tags": ["engineering", "project-alpha", "customer-acme"]
        }
    }
)
```

```shell
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
     -H "Authorization: Bearer $LITELLM_API_KEY" \
     -H 'Content-Type: application/json' \
     -d '{
           "model": "{{openai_large}}",
           "messages": [{"role": "user", "content": "Hello"}],
           "metadata": {
               "tags": ["engineering", "project-alpha", "customer-acme"]
           }
         }'
```

**预算管控**：只要有一个标签超出其预算，请求就会被拒绝。
