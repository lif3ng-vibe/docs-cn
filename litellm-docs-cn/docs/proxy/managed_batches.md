# [BETA] LiteLLM 托管文件与批处理

<EnterpriseFeature free />

| 功能 | 支持情况 | 说明 |
| --- | --- | --- |
| Proxy | ✅ |  |
| SDK | ❌ | 需要一个 Postgres 数据库来存储文件 id |
| 所有 [Batch 提供商](../batches#支持的提供商)均可用 | ✅ |  |

## 概览

可以用它来：

- 在多个 Azure Batch 部署之间做负载均衡
- 按密钥 / 用户 / 团队控制批处理模型的访问权限（与对话补全模型一致）

## （Proxy 管理员）用法

为开发者授予 Batch 模型的访问权限。

### 1. 配置 config.yaml

- 为每个模型指定 `mode: batch`，让开发者能一眼看出这是批处理模型。
- 可选：对特定的批处理提供商或模型跳过批处理输入文件的预读取（对自定义 vLLM 批处理部署上的大文件尤其有用）。

下面的批处理模型使用 gpt-5.4-mini，这是一个 OpenAI 和 Azure Global Batch 都支持的模型。

```yaml showLineNumbers title="litellm-config.yaml" keep-model-ids
model_list:
  - model_name: "gpt-5.4-mini-batch"
    litellm_params:
      model: azure/gpt-5.4-mini-general-deployment
      api_base: os.environ/AZURE_API_BASE
      api_key: os.environ/AZURE_API_KEY
    model_info:
      mode: batch # metadata, tells developers this is a batch model

  - model_name: "gpt-5.4-mini-batch"
    litellm_params:
      model: openai/gpt-5.4-mini
      api_key: os.environ/OPENAI_API_KEY
    model_info:
      mode: batch # metadata, tells developers this is a batch model

  - model_name: vertex-batch
    litellm_params:
      model: vertex_ai/gemini-3.5-flash
      vertex_project: <vertex-project>
      vertex_location: global
      vertex_credentials: /path/to/credentials
      gcs_bucket_name: litellm-batch-api-bucket # required param for vertexai to store files
    model_info:
      mode: batch


general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY

  # Optional: do not charge batch input files against TPM/RPM
  # disable_batch_input_file_rate_limiting: true

  # Optional: apply this behavior only to selected providers
  skip_batch_input_file_rate_limiting_for_providers:
    - hosted_vllm

litellm_settings:
  # Optional: require target_model_names on POST /v1/files (blocks classic file uploads)
  # require_managed_files: true
```

默认情况下，LiteLLM 会在提交前读取每个批处理输入文件，并把其中的 Token 数与记录数计入调用者的 TPM（每分钟 Token 数）和 RPM（每分钟请求数）限额，这对大文件会带来额外延迟。只有当批处理提交不需要计入 TPM、RPM、排队 Token 限额或按模型的资源池时，才使用上述设置。这些设置绝不会作用于配置了模型白名单的 API 密钥。如果想按未完成的批处理工作量、而不是每分钟窗口来约束批处理提交，参见[排队 Token 限制](../batches#排队-token-限制)。细节与限制参见 [Batches API 的限流工作原理](../batches#batches-api-限流的工作方式)。

### 2. 创建虚拟密钥（virtual key）

```bash keep-model-ids
curl -L -X POST 'https://${PROXY_BASE_URL}/key/generate' \
-H 'Authorization: Bearer ${PROXY_API_KEY}' \
-H 'Content-Type: application/json' \
-d '{"models": ["gpt-5.4-mini-batch"]}'
```

返回的虚拟密钥即拥有这些批处理模型的访问权限（参见[开发者用法](#开发者用法)）。

## （开发者）用法

先创建一个 LiteLLM 托管文件，再对它执行批处理操作。下面的步骤展示用 curl 发起的原始 HTTP 调用；同样的流程如何用 OpenAI Python SDK 完成，参见[批处理生命周期](#批处理生命周期)。

### 1. 创建 request.jsonl

每行中的 `model` 必须是 `/model_group/info` 返回的、带 `mode: batch` 的模型名。

```json showLineNumbers title="request.jsonl" keep-model-ids
{"custom_id": "request-1", "method": "POST", "url": "/v1/chat/completions", "body": {"model": "gpt-5.4-mini-batch", "messages": [{"role": "system", "content": "You are a helpful assistant."},{"role": "user", "content": "Hello world!"}],"max_completion_tokens": 1000}}
{"custom_id": "request-2", "method": "POST", "url": "/v1/chat/completions", "body": {"model": "gpt-5.4-mini-batch", "messages": [{"role": "system", "content": "You are an unhelpful assistant."},{"role": "user", "content": "Hello world!"}],"max_completion_tokens": 1000}}
```

LiteLLM 会把该模型名转换成 Azure 部署的实际名称（例如 `gpt-5.4-mini-general-deployment`）。

### 2. 上传文件

`target_model_names` 用于启用 LiteLLM 托管文件与请求校验，它必须与 request.jsonl 中的 `model` 一致。上传会返回一个文件对象，其 `id` 就是第 3 步要用的 `input_file_id`。

```bash showLineNumbers keep-model-ids
export LITELLM_BASE_URL="http://0.0.0.0:4000"
export LITELLM_API_KEY="sk-<your-litellm-api-key>"

curl -s "${LITELLM_BASE_URL}/v1/files" \
  -H "Authorization: Bearer ${LITELLM_API_KEY}" \
  -F purpose="batch" \
  -F file="@./request.jsonl" \
  -F target_model_names="gpt-5.4-mini-batch"
```

**文件被写到了哪里？**

文件会被写入所有匹配 `target_model_names` 的部署（这里是 Azure 的 `gpt-5.4-mini-general-deployment` 和 OpenAI 的 `gpt-5.4-mini`），这样第 3 步就能在这些部署之间做负载均衡。

### 3. 创建并查询批处理

`input_file_id` 是第 2 步拿到的文件 `id`。创建调用会返回一个批处理对象，其 `status` 会依次经历[批处理生命周期](#批处理生命周期)中描述的各个状态。

```bash showLineNumbers
# Create the batch
curl -s "${LITELLM_BASE_URL}/v1/batches" \
  -H "Authorization: Bearer ${LITELLM_API_KEY}" \
  -H "Content-Type: application/json" \
  -d '{
    "input_file_id": "file-abc123",
    "endpoint": "/v1/chat/completions",
    "completion_window": "24h",
    "metadata": {"description": "Test batch job"}
  }'

# Retrieve the batch, using the id the create call returned
export BATCH_ID="batch_abc123"

curl -s "${LITELLM_BASE_URL}/v1/batches/${BATCH_ID}" \
  -H "Authorization: Bearer ${LITELLM_API_KEY}"
```

### 4. 获取批处理内容

当批处理的 `status` 变为 `completed` 后，批处理对象上就会出现 `output_file_id`。文件内容每行一条 JSON 结果，以 request.jsonl 中的 `custom_id` 为键。

```bash showLineNumbers
OUTPUT_FILE_ID=$(curl -s "${LITELLM_BASE_URL}/v1/batches/${BATCH_ID}" \
  -H "Authorization: Bearer ${LITELLM_API_KEY}" | jq -r '.output_file_id')

curl -s "${LITELLM_BASE_URL}/v1/files/${OUTPUT_FILE_ID}/content" \
  -H "Authorization: Bearer ${LITELLM_API_KEY}"
```

### 5. 列出批处理

按时间从新到旧返回调用密钥、用户或团队拥有的托管批处理。`limit` 取值必须在 0 到 100 之间，默认为 20；用 `after` 翻页。托管批处理不支持 `provider` 和 `target_model_names` 过滤器，传入会返回 `400`。

```bash showLineNumbers
curl -s "${LITELLM_BASE_URL}/v1/batches?limit=10" \
  -H "Authorization: Bearer ${LITELLM_API_KEY}"
```

### 6. 取消批处理

取消调用会返回带 `status: "cancelling"` 的批处理对象。

```bash showLineNumbers
curl -s -X POST "${LITELLM_BASE_URL}/v1/batches/${BATCH_ID}/cancel" \
  -H "Authorization: Bearer ${LITELLM_API_KEY}"
```

## 访问控制

每个托管批处理和文件都属于创建它的用户、团队或密钥，LiteLLM 会在每个批处理和文件端点上校验所有权。共用同一个代理的租户看不到、也无法操作彼此的批处理任务和结果。

| 调用方 | 能否查询、取消、列出和下载 |
|--------|------------------------------------------|
| Proxy 管理员 | 所有批处理和文件 |
| 创建批处理的用户 | 是 |
| 同一团队的其他密钥或用户 | 是 |
| 其他团队的密钥或用户 | 否 |

无权限的调用方会从 `GET /v1/batches/{batch_id}`、`POST /v1/batches/{batch_id}/cancel`、`GET /v1/files/{file_id}` 和 `GET /v1/files/{file_id}/content` 收到 `403`；如果 `POST /v1/batches` 使用的 `input_file_id` 属于他人，同样返回 `403`。`GET /v1/batches` 只返回调用方有权访问的批处理，因此其他团队的密钥会得到空列表。批处理的输出文件和错误文件继承批处理本身的所有者和团队，所以结果同样适用这些规则（参见[输出与错误文件](#输出与错误文件)）。

有团队但没有用户的密钥可以访问该团队的所有批处理；既没有用户也没有团队的密钥只能访问它自己创建的批处理。

如果还想让每个团队的批处理数据存到各自的存储里，可以在团队 metadata 中用 `allowed_s3_buckets` 列出各团队的存储桶，并让调用方在上传和创建批处理时指明所用存储桶；或者让每个团队拥有自己的批处理模型和存储桶。两种做法参见 [Bedrock 批处理](../providers/bedrock_batches#%E6%94%AF%E6%8C%81%E5%93%AA%E4%BA%9B%E6%A8%A1%E5%9E%8B)。

## 批处理生命周期

批处理的 `status` 会依次经过 `validating` → `in_progress` → `finalizing` → `completed`。其余终态包括 `failed`（校验失败）、`expired`（补全窗口已到期）和 `cancelled`（调用取消接口之后；该接口先报告 `cancelling`）。

下面的脚本用 OpenAI Python SDK 走完整个生命周期：上传输入文件、创建批处理、轮询直至进入终态，然后下载输出文件（没有输出时则下载错误文件）。

```python showLineNumbers title="create_batch.py" keep-model-ids
import json
import time
from openai import OpenAI

client = OpenAI(
    base_url="http://0.0.0.0:4000",       # your LiteLLM proxy URL
    api_key="sk-<your-litellm-api-key>",  # your LiteLLM virtual key
)

# 1. Upload the input file (request.jsonl from Developer Usage Step 1)
batch_input_file = client.files.create(
    file=open("./request.jsonl", "rb"),
    purpose="batch",
    extra_body={"target_model_names": "gpt-5.4-mini-batch"},
)
print(f"file id: {batch_input_file.id}")

# 2. Create the batch
batch = client.batches.create(
    input_file_id=batch_input_file.id,
    endpoint="/v1/chat/completions",
    completion_window="24h",
    metadata={"description": "Test batch job"},
)
print(f"batch id: {batch.id}, status: {batch.status}")

# 3. Poll until the batch reaches a terminal status
terminal_statuses = {"completed", "failed", "expired", "cancelled"}
while batch.status not in terminal_statuses:
    time.sleep(30)
    batch = client.batches.retrieve(batch.id)
    print(f"status: {batch.status}")

# 4. Download the results: output file, or error file when there is no output
result_file_id = batch.output_file_id or batch.error_file_id

if result_file_id:
    file_response = client.files.content(result_file_id)
    with open("batch_output.jsonl", "w") as output_file:
        for line in file_response.text.strip().split("\n"):
            json.dump(json.loads(line), output_file)
            output_file.write("\n")
    print(f"results written to batch_output.jsonl")
```

要在批处理完成之前取消它，可调用 `client.batches.cancel(batch.id)`：其状态会先变为 `cancelling`，再变为 `cancelled`。

## 输出与错误文件

托管批处理结束后，提供商会创建一个输出文件；如果有请求失败，还会创建一个错误文件。LiteLLM 会为每个文件保存一条托管文件记录，其所有者与团队和批处理一致，因此它们会像上传的文件一样出现在文件相关端点中，并适用相同的访问规则。

- `GET /v1/files` 列出输入、输出和错误文件。
- `GET /v1/files?purpose=batch` 只列出输入文件。
- `GET /v1/files?purpose=batch_output` 列出输出和错误文件。

### 文件详情

LiteLLM 首次保存输出或错误文件记录时，会向提供商查询该文件的详情，例如大小和创建时间。每次查询对超时、连接错误、429 和 5xx 响应最多重试 3 次，总计 10 秒后放弃。

如果提供商仍不响应，LiteLLM 会改为保存一条基础条目，其 `purpose: "batch_output"`、`status: "processed"`、`bytes: 0`（若后台轮询器已为计算成本下载过该文件，则为真实大小）。文件立即就可以列出和下载。

之后，LiteLLM 会在下一次 `GET /v1/files/{file_id}` 调用时，或在条目存在至少 60 秒之后的下一次批处理查询、取消或轮询器运行时，用提供商返回的详情替换基础条目。发生变化的只有文件详情：所有者、团队和提供商映射保持不变；详情获取期间被删除的文件仍保持已删除状态。已带有提供商详情的记录不会再被查询。

### 哪些端点会调用提供商

| 端点 | 是否向提供商查询文件详情 | 是否保存或修改文件记录 | 提供商查询失败时 |
| --- | --- | --- | --- |
| `GET /v1/files` | 否 | 否 | 不适用 |
| `GET /v1/files/{file_id}` | 仅对基础条目，或没有已存详情的旧记录 | 用提供商详情更新基础条目 | 返回基础条目；没有已存详情的旧记录会返回错误 |
| `GET /v1/files/{file_id}/content` | 否，它下载的是内容 | 否 | 返回错误 |
| `DELETE /v1/files/{file_id}` | 否，它会请求提供商删除该文件 | 删除该记录 | 返回错误并保留记录 |
| `GET /v1/batches` | 否 | 为尚无记录的输出或错误文件保存基础条目 | 不适用 |
| `GET /v1/batches/{batch_id}` | 输出或错误文件尚无记录时，或基础条目已存在至少 60 秒时 | 保存记录，或更新基础条目 | 保存或保留基础条目，仍返回批处理 |
| `POST /v1/batches/{batch_id}/cancel` | 同批处理查询 | 同批处理查询 | 同批处理查询 |

追踪批处理成本的后台轮询器，其行为与批处理查询基本相同。当 `GET /v1/files` 或 `GET /v1/batches` 带上提供商或模型参数调用时，列表直接来自该提供商而非数据库。

## 可观测性

托管批处理到达 `completed` 后，代理服务器的批处理成本轮询器会下载其输出文件、为每一行计价，并为整个批处理写入一条花费日志记录。`/spend/logs` 和 Logs 页面读取的就是这条记录；每个请求的成功 / 失败计数、推理 Token 总量以及批处理的成本也都记录在这里。

轮询器按定时器运行，因此这条记录要在批处理结束后过一段时间才会出现，而不是完成的那一刻。`general_settings` 中的 `proxy_batch_polling_interval`（或环境变量 `PROXY_BATCH_POLLING_INTERVAL`）以秒为单位设定基础间隔，默认值为 `3600`，轮询器还会在此基础上叠加最多 30 秒的抖动。测试时可以把它设成 `30` 这样的小值。

### 花费日志字段

批处理的成本记录带 `call_type: "aretrieve_batch"`，其 `request_id` 为 `<batch id>_batch_cost`，其中 `<batch id>` 就是 `POST /v1/batches` 返回的 id：

```bash showLineNumbers
curl -s "http://0.0.0.0:4000/spend/logs?request_id=${BATCH_ID}_batch_cost" \
  -H "Authorization: Bearer $LITELLM_API_KEY"
```

```json showLineNumbers title="batch cost row (trimmed)"
{
  "request_id": "bGl0ZWxsbV9wcm94eTttb2RlbF9pZDo3YjJl..._batch_cost",
  "session_id": "bGl0ZWxsbV9wcm94eTttb2RlbF9pZDo3YjJl...",
  "call_type": "aretrieve_batch",
  "model": "gemini-2.5-flash",
  "model_group": "gemini-batch",
  "spend": 0.0003221,
  "prompt_tokens": 14,
  "completion_tokens": 256,
  "total_tokens": 270,
  "status": "success",
  "metadata": {
    "batch_models": ["gemini-2.5-flash"],
    "batch_successful_requests": 2,
    "batch_failed_requests": 1,
    "cost_breakdown": {
      "input_cost": 0.0000021,
      "output_cost": 0.00032,
      "total_cost": 0.0003221,
      "tool_usage_cost": 0.0
    },
    "usage_object": {
      "prompt_tokens": 14,
      "completion_tokens": 256,
      "total_tokens": 270,
      "completion_tokens_details": {"text_tokens": 32, "reasoning_tokens": 224}
    }
  }
}
```

| 字段 | 含义 |
| --- | --- |
| `request_id` | 批处理 id 后追加 `_batch_cost` |
| `session_id` | 即批处理 id，与创建记录共用，因此二者会归入同一条追踪记录 |
| `spend` | 整个批处理的成本，只统计成功的行 |
| `prompt_tokens`、`completion_tokens`、`total_tokens` | 对所有成功的行求和 |
| `metadata.batch_successful_requests` | 提供商成功处理的请求数 |
| `metadata.batch_failed_requests` | 被提供商拒绝的请求数，来自输出文件和错误文件 |
| `metadata.batch_models` | 批处理所运行的模型 |
| `metadata.usage_object.completion_tokens_details.reasoning_tokens` | 成功行合计的推理 Token 数 |
| `metadata.cost_breakdown` | `spend` 背后的输入 / 输出成本拆分 |

`/spend/logs/v2` 返回相同的字段并支持分页，凡超出单次查询需求的场景都应使用它。即使传了 `request_id`，它也要求提供 `start_date` 和 `end_date`，因此想拉取单个批处理的记录时，上面那个简单的 `/spend/logs?request_id=` 调用仍是更省事的方式。

### 在 Logs 页面查看

轮询器运行过后，打开 [http://localhost:4000/ui/?page=logs](http://localhost:4000/ui/?page=logs)。批处理的创建记录与成本记录共用同一个 session，因此页面会把它们合并为一行分组展示，携带批处理的总成本与总 Token 数，Type 列显示 **Batch** 徽标而非通常的 LLM 徽标。结果如何体现在 Status 列：全部请求成功时显示绿色 **Success** 徽标；部分失败时显示琥珀色 **N/M succeeded** 徽标，其中 `N` 是成功数、`M` 是总数，`2/3 succeeded` 即表示三个请求里有一个失败。Request ID 列在一个小的 `batch cost` 标签下直接显示批处理 id 本身，而不是原始的 `<batch id>_batch_cost` 字符串，这样它就与你从 `POST /v1/batches` 拿回的 id 一致。

点击该行打开抽屉。**Batch Results** 卡片列出批处理 id、成功与失败的请求计数（失败数非零时以红色高亮），以及批处理所运行的模型。只要批处理聚合到了推理 Token，**Metrics** 区就会多出 **Reasoning Tokens** 一行；**Cost Breakdown** 则展示该行成本背后的输入 / 输出拆分。

### 解读部分失败的批处理

批处理只要运行结束，在提供商那边就会变为 `completed`，无论其中每个请求是否都成功，所以单看状态无法判断有没有失败。真正能说明问题的是成本记录上的计数，而且它们与批处理对象自身的 `request_counts` 一致：

```bash showLineNumbers
# what the provider reports
curl -s "http://0.0.0.0:4000/v1/batches/${BATCH_ID}" \
  -H "Authorization: Bearer $LITELLM_API_KEY" | jq '.status, .request_counts'
# "completed"
# {"completed": 2, "failed": 1, "total": 3}

# what the spend log recorded
curl -s "http://0.0.0.0:4000/spend/logs?request_id=${BATCH_ID}_batch_cost" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  | jq '.[0].metadata | {batch_successful_requests, batch_failed_requests}'
# {"batch_successful_requests": 2, "batch_failed_requests": 1}
```

想知道失败的请求究竟为何失败，可以下载该批处理的错误文件。每个被拒绝的请求占一行，以你在输入文件里设置的 `custom_id` 为键：

```bash showLineNumbers
ERROR_FILE_ID=$(curl -s "http://0.0.0.0:4000/v1/batches/${BATCH_ID}" \
  -H "Authorization: Bearer $LITELLM_API_KEY" | jq -r '.error_file_id')

curl -s "http://0.0.0.0:4000/v1/files/${ERROR_FILE_ID}/content" \
  -H "Authorization: Bearer $LITELLM_API_KEY"
```

失败的请求不产生任何费用，因此 `spend` 只覆盖成功的行，失败一半的批处理成本大约只有预算的一半。提供商已受理但 LiteLLM 无法计价的请求仍算成功，按 `$0` 计费，这保证这些计数与提供商自己的数字能够对账。请求全部失败的批处理根本没有输出文件，其成本记录会记下 `$0`、零个成功请求，以及从错误文件读出的失败数。Anthropic 和 Bedrock 的 extended thinking 批处理不按行报告推理 Token，因此即便模型确实进行了推理，`reasoning_tokens` 对它们依然缺失。唯一一种两个计数之和不等于提供商总数的情况，是某行输出不是合法 JSON——该行会连同一条警告一起被跳过，不计入任何一方的计数。

### 保存每一行的请求与响应

成本记录只汇总整个批处理，而且提供商过一段时间就会删除批处理文件。要保留每个请求及其响应，可以在 `batch_line_item_callbacks` 下列出存储桶。轮询器为批处理计价之后，会把该批处理的记录以 JSONL 分片对象（part object，每行一条记录）写入列出的每个存储桶。

```yaml showLineNumbers title="config.yaml"
litellm_settings:
  batch_line_item_callbacks: ["s3_v2", "gcs_bucket"]
  s3_callback_params:          # read by s3_v2, same keys as the s3 logging callback
    s3_bucket_name: my-batch-logs
    s3_region_name: us-east-2
    s3_path: litellm           # optional prefix
```

`gcs_bucket` 与 [GCS 日志回调](./logging#google-cloud-storage-存储桶)一样，从环境变量读取 `GCS_BUCKET_NAME` 和 `GCS_PATH_SERVICE_ACCOUNT`，并且和该回调一样需要企业版许可证。在这里列出存储桶不会为该存储桶开启请求日志，`success_callback` 也不会开启批处理逐行记录，二者相互独立。

批处理的分片存放在批处理结束当天（UTC）的目录下，目录名是 `POST /v1/batches` 返回的批处理 id（id 中的 `/` 会替换成 `_`）。对 Vertex AI 批处理而言，结束时间取作业的 `endTime`；如果 Vertex AI 没有返回 `endTime`，则取 `updateTime`。

| 存储桶 | 分片对象 |
| --- | --- |
| S3 | `<s3_path>/batch_line_items/<YYYY-MM-DD>/<batch id>/part-00000.jsonl`、`part-00001.jsonl`…… |
| GCS | `batch_line_items/<YYYY-MM-DD>/<batch id>/part-00000.jsonl`、`part-00001.jsonl`…… |

分片内的原始请求行与结果行累计达到 16MB（可用 `BATCH_LINE_ITEMS_MAX_PART_BYTES` 调整）就会关闭该分片，并用下一条记录开启新分片。大多数批处理一个 `part-00000.jsonl` 就装得下。记录的顺序是先提供商的输出文件、再错误文件，因此按顺序读取各分片就能按同样顺序还原批处理。

分片的每一行就是一条记录：

```json showLineNumbers title="one record (pretty-printed, trimmed)"
{
  "batch_id": "bGl0ZWxsbV9wcm94eTttb2RlbF9pZDpjZDky...",
  "custom_id": "request-1",
  "status": "success",
  "request": {
    "custom_id": "request-1",
    "method": "POST",
    "url": "/v1/chat/completions",
    "body": {
      "model": "gpt-5.4-nano",
      "messages": [
        {"role": "system", "content": "Answer in one word"},
        {"role": "user", "content": "Is the sky blue?"}
      ]
    }
  },
  "response": {
    "id": "batch_req_6acdfc86d8548190b47c54904f2f5727",
    "custom_id": "request-1",
    "response": {
      "status_code": 200,
      "body": {
        "id": "chatcmpl-EYTHQP5vBYthXQpZJLgGTmNbLjwdq",
        "object": "chat.completion",
        "choices": [
          {"index": 0, "message": {"role": "assistant", "content": "Yes"}, "finish_reason": "stop"}
        ],
        "usage": {"prompt_tokens": 19, "completion_tokens": 5, "total_tokens": 24}
      }
    },
    "error": null
  },
  "usage": {"prompt_tokens": 19, "completion_tokens": 5, "total_tokens": 24},
  "response_cost": 5.025e-06,
  "model": "gpt-5.4-nano",
  "custom_llm_provider": "openai",
  "metadata": {
    "user_api_key_hash": "d6f6bc353e745199f3f1aa285952f2dc...",
    "user_api_key_alias": "batch-jobs",
    "user_api_key_team_id": null,
    "user_api_key_team_alias": null,
    "user_api_key_user_id": "key:d6f6bc353e745199f3f1aa285952f2dc...",
    "user_api_key_org_id": null
  }
}
```

| 字段 | 含义 |
| --- | --- |
| `batch_id` | 你从 `POST /v1/batches` 拿回的批处理 id |
| `custom_id` | 输入文件中的 `custom_id`；Bedrock 则为 `recordId` |
| `status` | 提供商受理请求时为 `success`，拒绝时为 `failure` |
| `request` | 提供商保存的你的输入行：对 OpenAI、Azure 和 Mistral 是你上传的那一行；对 Bedrock 是带 `recordId` 和 `modelInput` 的转换后行；对 Vertex AI 是带 `request` 的转换后行，你的 `custom_id` 保存在它的 labels 里 |
| `response` | 提供商的输出或错误行，原样保留提供商写入的内容 |
| `usage` | 该行的 Token 数；失败行为 `null` |
| `response_cost` | 该行按部署批处理价目计算的成本；失败行为 `0`。批处理各记录相加应等于成本记录的 `spend` |
| `model`、`custom_llm_provider` | 批处理所运行的部署 |
| `metadata` | 创建批处理的密钥、团队、用户和组织。`user_api_key_hash` 是 SHA-256 哈希：即虚拟密钥的哈希（如果批处理不是用虚拟密钥创建的——例如用 OAuth2 Token——则是其替代保存内容的哈希），因此存储桶中绝不会出现可用的凭证。 |

几点需要了解：

- 只有真正被托管的批处理才会有记录，因此只有通过 `target_model_names` 上传文件创建的批处理才会产生记录，因为轮询器只为托管批处理计价。
- 全部行都失败的批处理同样会生成分片，其中保存的是错误行。
- 以下情况 `request` 为 `null`：Anthropic（没有输入文件）；`input` 列表被拆成每条一行记录的 Vertex AI 嵌入行；以及输入文件无法读取时。
- 行内没有 `custom_id` 的 Vertex AI 行，其 `custom_id` 会是 `unknown`（与批处理输出文件一致），或完全没有 `custom_id`（如果批处理按 Vertex AI 自己的行格式上传），并且 `request` 为 `null`。所以如果你给某个 Vertex AI 行设置的 `custom_id` 就是 `unknown`，它同样会得到 `request` 为 `null`。
- 如果错误文件已无法读取，失败行会被直接略过并记录一条警告。因此全部行都失败的批处理可能最终一个分片都没有。
- 当创建批处理的密钥或团队在其日志设置中关闭了消息日志、`litellm.turn_off_message_logging` 已开启，或该密钥/团队已不存在时，`request` 和 `response` 都为 `null`，其余字段保持不变。
- 不用虚拟密钥创建的批处理（例如用 JWT、内置 OAuth2 Token 或主密钥）会遵循团队的日志设置和 `litellm.turn_off_message_logging`。
- 从 Admin UI 会话创建的批处理、通过自定义认证使用 `sk-` 凭证创建的批处理（开启自定义认证时包括主密钥），以及在未设置主密钥的代理上创建的批处理，其 `request` 和 `response` 都为 `null`，因为 LiteLLM 找不到要记录的密钥或团队。用恰好 64 个十六进制字符长的 OAuth2 Token（形如虚拟密钥的哈希）创建的批处理也是如此。
- 批处理的分片由后台写入：为该批处理计价并标记完成的那次轮询器运行，要先处理完它发现的所有其他批处理（每个代理 worker 一次只处理一个批处理，批处理内一次只写一个分片），因此逐行计价或存储桶缓慢、不可达都不会阻塞计价。已计价批处理的输出文件会在轮到它时重新下载，所以还在排队的批处理不会把任何文件驻留在内存里。如果那时输出文件已无法读取，或批处理的模型已从代理中移除，则不会写入任何分片，并记录一条指明该批处理的错误。存储桶返回 403、429、500 或 503，或连接失败、超时（与请求日志相同）时，`s3_v2` 最多重试 3 次，每次尝试在 `S3_UPLOAD_ATTEMPT_TIMEOUT_SECONDS`（默认 30 秒）后截断；`gcs_bucket` 只尝试一次。如果存储桶未应答就关闭了连接，共享 HTTP 客户端会立即重发该分片（与请求日志相同）。仍然失败的分片写入会记录一条指明批处理和分片的错误日志，之后不会再重试；该批处理的其他分片仍会写入，批处理也保持已计价状态。`s3_v2` 用与请求日志相同的 S3 日志器写入分片，因此分片写入失败会计入 `S3Logger` 回调失败指标，分片的重试会计入其每次刷新的重试警告；开启 `s3_adaptive_concurrency` 后，被限流的分片写入会下调共享上传上限（但不会低于 `s3_max_concurrent_uploads`）。分片写入不会等待该上限，因此某个 worker 可能有一个 PUT 超出上限。
- 分片为 UTF-8 编码，非 ASCII 文本原样保留。提供商返回的某一行如果含有未配对的代理对转义（例如孤立的 `\ud83d`），就没有对应的 UTF-8 表示，这一行会把非 ASCII 字符转义后直接写出。
- 在多个代理实例下，过期、已取消或全部失败的批处理的各个分片可能由不止一个实例写入。分片名相同，因此存储桶中最终每个分片只有一份副本。
- 代理停机时仍在排队等待写入的批处理不会被写入；停机时正在写入的批处理可能只留下最初的几个分片。当一个 worker 上有 50 个批处理（`MAX_OBJECTS_PER_POLL_CYCLE`）在等待写入或正在写入时，下一个批处理的记录会被直接跳过，并记录一条错误。
- 写入批处理分片会再次（在成本记录读取之后）从提供商读取输出和错误文件，并读取其输入文件（除非丢弃了请求体）。这些都属于文件内容读取，请求日志回调会像记录其他内容一样记录它们。
- 写出分片会再次为每一行计价（成本记录已经为每行计过一次价），因此计价过程中每行的操作都会再执行一遍。例如 `key_management_system` 读取密钥时的密钥管理器查询，或 Vertex AI 批处理每行一条的 INFO 日志。检查创建密钥或团队的日志设置时，也会每个批处理查询一次它们的密钥引用。
- `s3_use_team_prefix`、`s3_use_key_prefix`、`s3_log_prompts_only` 和 `s3_strip_base64_files` 对这些分片不生效。
- 写入批处理期间，worker 会持有该批处理的输入、输出和错误文件，以及正在构建和发送的分片记录。因此内存规划要按最大批处理的文件大小加上数倍分片大小来预留。为 HTTPS 存储桶加密分片发生在 worker 的事件循环上，分片过大时该 worker 正在服务的请求会短暂变慢。代理停机时仍处于计价阶段的分片会让停机过程多花几秒钟。

## 常见问题（FAQ）

### 我的文件写到哪里去了？

指定了 `target_model_names` 时，文件会被写入所有匹配它的部署。无需任何额外基础设施。

### 批处理会不会在一个部署（如 eastus-01）上创建，而后续查询却被路由到另一个部署（如 eastus2-01）？

不会。LiteLLM 只在最初创建批处理时在部署之间做负载均衡。返回的批处理 id 中编码了所用部署的信息，因此查询、取消和文件内容调用都会固定在该部署上。
