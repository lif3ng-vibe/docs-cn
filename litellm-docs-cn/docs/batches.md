import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# /batches

涵盖 Batches 与 Files 两类接口。

| 功能 | 是否支持 | 说明 |
|-------|-------|-------|
| 支持的提供商 | OpenAI、Azure、Vertex、Bedrock、Mistral、vLLM、xAI | - |
| ✨ 成本追踪（cost tracking） | ✅ | 仅 LiteLLM 企业版 |
| 日志（logging） | ✅ | 适用于所有日志集成 |

代理上配置的防护栏（guardrails）会在批处理输入文件上传时，应用到文件内的每条记录。参见 [Batch API 防护栏](./proxy/guardrails/batch_guardrails)

## 快速上手

- 创建用于批处理补全的文件

- 创建批处理请求

- 列出批处理任务

- 获取指定批处理任务与文件内容

**创建批处理输入文件**

每一行就是 [OpenAI 批处理文件格式](https://platform.openai.com/docs/guides/batch) 中的一个请求。每行都必须包含 `custom_id`、`method`、`url` 和 `body`：

```json showLineNumbers title="mydata.jsonl"
{"custom_id": "request-1", "method": "POST", "url": "/v1/chat/completions", "body": {"model": "{{openai_large}}", "messages": [{"role": "system", "content": "You are a helpful assistant."}, {"role": "user", "content": "Hello world!"}], "max_completion_tokens": 1000}}
{"custom_id": "request-2", "method": "POST", "url": "/v1/chat/completions", "body": {"model": "{{openai_large}}", "messages": [{"role": "system", "content": "You are an unhelpful assistant."}, {"role": "user", "content": "Hello world!"}], "max_completion_tokens": 1000}}
```

<Tabs>
<TabItem value="proxy" label="LiteLLM 代理服务器">

**配置 config.yaml 并启动代理**

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: {{openai_large}}
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY

files_settings:
  - custom_llm_provider: openai
    api_key: os.environ/OPENAI_API_KEY

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

```bash
$ export OPENAI_API_KEY="sk-..."
$ export LITELLM_MASTER_KEY="sk-$(openssl rand -hex 32)"
$ printf 'Local proxy key: %s\n' "$LITELLM_MASTER_KEY"

$ litellm --config config.yaml

# RUNNING on http://0.0.0.0:4000
```

另开一个终端，把 `LITELLM_API_KEY` 设为上面打印出来的本地代理密钥，然后执行下面列出的请求。

**创建用于批处理补全的文件**

```shell
curl http://localhost:4000/v1/files \
    -H "Authorization: Bearer $LITELLM_API_KEY" \
    -F purpose="batch" \
    -F file="@mydata.jsonl"
```

**创建批处理请求**

```bash
curl http://localhost:4000/v1/batches \
        -H "Authorization: Bearer $LITELLM_API_KEY" \
        -H "Content-Type: application/json" \
        -d '{
            "input_file_id": "file-abc123",
            "endpoint": "/v1/chat/completions",
            "completion_window": "24h"
    }'
```

**获取指定批处理任务**

```bash
curl http://localhost:4000/v1/batches/batch_abc123 \
    -H "Authorization: Bearer $LITELLM_API_KEY" \
    -H "Content-Type: application/json" \
```


**列出批处理任务**

```bash
curl http://localhost:4000/v1/batches \
    -H "Authorization: Bearer $LITELLM_API_KEY" \
    -H "Content-Type: application/json" \
```

</TabItem>
<TabItem value="sdk" label="SDK">

**创建用于批处理补全的文件**

```python
import litellm
import os 
import asyncio

os.environ["OPENAI_API_KEY"] = "sk-.."

file_name = "mydata.jsonl"
_current_dir = os.path.dirname(os.path.abspath(__file__))
file_path = os.path.join(_current_dir, file_name)
file_obj = await litellm.acreate_file(
    file=open(file_path, "rb"),
    purpose="batch",
    custom_llm_provider="openai",
)
print("Response from creating file=", file_obj)
```

**创建批处理请求**

```python
import litellm
import os 
import asyncio

create_batch_response = await litellm.acreate_batch(
    completion_window="24h",
    endpoint="/v1/chat/completions",
    input_file_id=batch_input_file_id,
    custom_llm_provider="openai",
    metadata={"key1": "value1", "key2": "value2"},
)

print("response from litellm.create_batch=", create_batch_response)
```

**获取指定批处理任务与文件内容**

```python
# Maximum wait time before we give up
MAX_WAIT_TIME = 300  

# Time to wait between each status check
POLL_INTERVAL = 5

#Time waited till now 
waited = 0

# Wait for the batch to finish processing before trying to retrieve output
# This loop checks the batch status every few seconds (polling)

while True:
    retrieved_batch = await litellm.aretrieve_batch(
        batch_id=create_batch_response.id,
        custom_llm_provider="openai"
    )
    
    status = retrieved_batch.status
    print(f"Batch status: {status}")
    
    if status == "completed" and retrieved_batch.output_file_id:
        print("✅ Batch complete. Output file ID:", retrieved_batch.output_file_id)
        break
    elif status in ["failed", "cancelled", "expired"]:
        raise RuntimeError(f"❌ Batch failed with status: {status}")
    
    await asyncio.sleep(POLL_INTERVAL)
    waited += POLL_INTERVAL
    if waited > MAX_WAIT_TIME:
        raise TimeoutError("❌ Timed out waiting for batch to complete.")

print("retrieved batch=", retrieved_batch)
# just assert that we retrieved a non None batch

assert retrieved_batch.id == create_batch_response.id

# try to get file content for our original file

file_content = await litellm.afile_content(
    file_id=batch_input_file_id, custom_llm_provider="openai"
)

print("file content = ", file_content)
```

**列出批处理任务**

```python
list_batches_response = litellm.list_batches(custom_llm_provider="openai", limit=2)
print("list_batches_response=", list_batches_response)
```

</TabItem>

</Tabs>


## 多账户/基于模型的路由

借助 `config.yaml` 中按模型配置的凭据，可以把批处理操作路由到不同的提供商（provider）账户。这样既免去了环境变量，也让多租户批处理成为可能。

### 工作原理

**优先级顺序**：
1. **编码后的 Batch/File ID**（最高）：模型信息直接嵌在 ID 内
2. **模型参数**：通过请求头（`x-litellm-model`）、查询参数或请求体传入
3. **自定义提供商**（回退）：使用环境变量

### 配置

```yaml keep-model-ids
model_list:
  - model_name: openai-account-1
    litellm_params:
      model: openai/{{openai_large}}
      api_key: sk-account-1-key
      api_base: https://api.openai.com/v1
  
  - model_name: openai-account-2
    litellm_params:
      model: openai/{{openai_large}}
      api_key: sk-account-2-key
      api_base: https://api.openai.com/v1
  
  - model_name: azure-batches
    litellm_params:
      model: azure/gpt-5.6-terra
      api_key: azure-key-123
      api_base: https://my-resource.openai.azure.com
      api_version: "2024-02-01"
```

### 用法示例

#### 场景 1：文件 ID 中编码了模型信息

上传文件时若带有模型参数，LiteLLM 会把模型信息编码进文件 ID，后续所有操作都会自动使用对应的凭据。

```bash
# Step 1: Upload file with model
curl http://localhost:4000/v1/files \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "x-litellm-model: openai-account-1" \
  -F purpose="batch" \
  -F file="@batch.jsonl"

# Response includes encoded file ID:
# {
#   "id": "file-bGl0ZWxsbTpmaWxlLUxkaUwzaVYxNGZRVlpYcU5KVEdkSjk7bW9kZWwsb3BlbmFpLWFjY291bnQtMQ",
#   ...
# }

# Step 2: Create batch - automatically routes to openai-account-1
curl http://localhost:4000/v1/batches \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "input_file_id": "file-bGl0ZWxsbTpmaWxlLUxkaUwzaVYxNGZRVlpYcU5KVEdkSjk7bW9kZWwsb3BlbmFpLWFjY291bnQtMQ",
    "endpoint": "/v1/chat/completions",
    "completion_window": "24h"
  }'

# Batch ID is also encoded with model:
# {
#   "id": "batch_bGl0ZWxsbTpiYXRjaF82OTIwM2IzNjg0MDQ4MTkwYTA3ODQ5NDY3YTFjMDJkYTttb2RlbCxvcGVuYWktYWNjb3VudC0x",
#   "input_file_id": "file-bGl0ZWxsbTpmaWxlLUxkaUwzaVYxNGZRVlpYcU5KVEdkSjk7bW9kZWwsb3BlbmFpLWFjY291bnQtMQ",
#   ...
# }

# Step 3: Retrieve batch - automatically routes to openai-account-1
curl http://localhost:4000/v1/batches/batch_bGl0ZWxsbTpiYXRjaF82OTIwM2IzNjg0MDQ4MTkwYTA3ODQ5NDY3YTFjMDJkYTttb2RlbCxvcGVuYWktYWNjb3VudC0x \
  -H "Authorization: Bearer $LITELLM_API_KEY"
```

**✅ 优势**：
- 无需在每次请求中都指定模型
- 文件与批处理 ID 会“记住”自己由哪个账户创建
- 获取、取消、读取文件内容等操作都会自动路由

#### 场景 2：通过请求头或查询参数指定模型

为每个请求单独指定模型，而不把模型编码进 ID。

```bash
# Create batch with model header
curl http://localhost:4000/v1/batches \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "x-litellm-model: openai-account-2" \
  -H "Content-Type: application/json" \
  -d '{
    "input_file_id": "file-abc123",
    "endpoint": "/v1/chat/completions",
    "completion_window": "24h"
  }'

# Or use query parameter
curl "http://localhost:4000/v1/batches?model=openai-account-2" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "input_file_id": "file-abc123",
    "endpoint": "/v1/chat/completions",
    "completion_window": "24h"
  }'

# List batches for specific model
curl "http://localhost:4000/v1/batches?model=openai-account-2" \
  -H "Authorization: Bearer $LITELLM_API_KEY"
```

**✅ 适用场景**：
- 一次性的批处理操作
- 不同操作使用不同模型
- 对路由的显式控制

#### 场景 3：环境变量（回退）

未指定模型时的传统做法：使用环境变量。

```bash
export OPENAI_API_KEY="sk-env-key"

curl http://localhost:4000/v1/batches \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "input_file_id": "file-abc123",
    "endpoint": "/v1/chat/completions",
    "completion_window": "24h"
  }'
```

**✅ 适用场景**：
- 向后兼容
- 简单的单账户配置
- 快速原型验证

### 完整的多账户示例

```bash
# Upload file to Account 1
FILE_1=$(curl -s http://localhost:4000/v1/files \
  -H "x-litellm-model: openai-account-1" \
  -F purpose="batch" \
  -F file="@batch1.jsonl" | jq -r '.id')

# Upload file to Account 2
FILE_2=$(curl -s http://localhost:4000/v1/files \
  -H "x-litellm-model: openai-account-2" \
  -F purpose="batch" \
  -F file="@batch2.jsonl" | jq -r '.id')

# Create batch on Account 1 (auto-routed via encoded file ID)
BATCH_1=$(curl -s http://localhost:4000/v1/batches \
  -d "{\"input_file_id\": \"$FILE_1\", \"endpoint\": \"/v1/chat/completions\", \"completion_window\": \"24h\"}" | jq -r '.id')

# Create batch on Account 2 (auto-routed via encoded file ID)
BATCH_2=$(curl -s http://localhost:4000/v1/batches \
  -d "{\"input_file_id\": \"$FILE_2\", \"endpoint\": \"/v1/chat/completions\", \"completion_window\": \"24h\"}" | jq -r '.id')

# Retrieve both batches (auto-routed to correct accounts)
curl http://localhost:4000/v1/batches/$BATCH_1
curl http://localhost:4000/v1/batches/$BATCH_2

# List batches per account
curl "http://localhost:4000/v1/batches?model=openai-account-1"
curl "http://localhost:4000/v1/batches?model=openai-account-2"
```

### SDK 中使用模型路由

```python
import litellm
import asyncio

# Upload file with model routing
file_obj = await litellm.acreate_file(
    file=open("batch.jsonl", "rb"),
    purpose="batch",
    model="openai-account-1",  # Route to specific account
)

print(f"File ID: {file_obj.id}")
# File ID is encoded with model info

# Create batch - automatically uses openai-account-1 credentials
batch = await litellm.acreate_batch(
    completion_window="24h",
    endpoint="/v1/chat/completions",
    input_file_id=file_obj.id,  # Model info embedded in ID
)

print(f"Batch ID: {batch.id}")
# Batch ID is also encoded

# Retrieve batch - automatically routes to correct account
retrieved = await litellm.aretrieve_batch(
    batch_id=batch.id,  # Model info embedded in ID
)

print(f"Batch status: {retrieved.status}")

# Or explicitly specify model
batch2 = await litellm.acreate_batch(
    completion_window="24h",
    endpoint="/v1/chat/completions",
    input_file_id="file-regular-id",
    model="openai-account-2",  # Explicit routing
)
```

### ID 编码的工作方式

LiteLLM 使用 base64 把模型信息编码进文件与批处理 ID：

```
Original:  file-abc123
Encoded:   file-bGl0ZWxsbTpmaWxlLWFiYzEyMzttb2RlbCxvcGVuYWktdGVzdA
           └─┬─┘ └───────────────────────┬────────────────────────┘
          prefix      base64(litellm:file-abc123;model,openai-test)

Original:  batch_xyz789
Encoded:   batch_bGl0ZWxsbTpiYXRjaF94eXo3ODk7bW9kZWwsb3BlbmFpLXRlc3Q
           └──┬──┘ └────────────────────────┬────────────────────────┘
           prefix       base64(litellm:batch_xyz789;model,openai-test)
```

这种编码：
- ✅ 保留 OpenAI 兼容的前缀（`file-`、`batch_`）
- ✅ 对客户端完全透明
- ✅ 无需额外参数即可实现自动路由
- ✅ 适用于所有批处理与文件端点

### 支持的端点

所有批处理与文件端点都支持基于模型的路由：

| 端点 | Method | 模型路由 |
|----------|--------|---------------|
| `/v1/files` | POST | ✅ 通过请求头/查询参数/请求体 |
| `/v1/files/{file_id}` | GET | ✅ 由编码 ID 自动识别，并结合请求头/查询参数 |
| `/v1/files/{file_id}/content` | GET | ✅ 由编码 ID 自动识别，并结合请求头/查询参数 |
| `/v1/files/{file_id}` | DELETE | ✅ 由编码 ID 自动识别 |
| `/v1/batches` | POST | ✅ 由文件 ID 自动识别，并结合请求头/查询参数/请求体 |
| `/v1/batches` | GET | ✅ 通过请求头/查询参数 |
| `/v1/batches/{batch_id}` | GET | ✅ 由编码 ID 自动识别 |
| `/v1/batches/{batch_id}/cancel` | POST | ✅ 由编码 ID 自动识别 |

## 支持的提供商

LiteLLM 支持以下提供商原生的批处理 API：

| 提供商 | 文档 |
| --- | --- |
| Azure OpenAI | [Azure OpenAI 批处理](./providers/azure#azure-batches-api) |
| OpenAI | [快速上手](#快速上手) |
| Google Vertex AI | [Vertex AI 批处理 API](/docs/providers/vertex_batch) |
| Amazon Bedrock | [Amazon Bedrock 批处理推理](./providers/bedrock_batches) |
| Mistral AI | [Mistral AI Batch API](./providers/mistral_batches) |
| vLLM | [vLLM 批处理](./providers/vllm_batches)，当服务器未提供 Files API 时由 LiteLLM 代为运行 |
| xAI | [xAI Batch API](./providers/xai_batches) |

Amazon Bedrock 是 AWS 上受支持的批处理推理集成。

## 批处理输入文件校验

LiteLLM 会在上传时校验批处理输入文件。客户端通过 `POST /v1/files` 上传 `purpose="batch"` 的文件时，LiteLLM 会先在本地检查文件，把无效文件直接拦下，不会转发给提供商。校验覆盖 `/v1/files` 的所有路由路径，包括通过 `files_settings` 配置的提供商路由上传，以及使用 `target_model_names` 的 [LiteLLM 托管文件](./proxy/managed_batches) 上传。

拒绝响应采用 OpenAI 错误格式，即包含 `message`、`type`、`param`、`code` 字段的 `error` 对象，因此现有的 OpenAI SDK 错误处理逻辑无需改动即可继续工作。

### 限制批处理输入文件大小

在 `general_settings` 下设置 `max_batch_file_size_mb`，即可限制批处理输入文件的大小。取值为整数，单位 MB。未设置时不限制大小。

```yaml
general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
  max_batch_file_size_mb: 10
```

超过上限的 `purpose="batch"` 上传会被拒绝，返回 HTTP `413`：

```json
{
  "error": {
    "message": "Batch input file is 12.0 MB, which exceeds the configured max_batch_file_size_mb of 10 MB. The file was not forwarded to the provider.",
    "type": "invalid_request_error",
    "param": "file",
    "code": "413"
  }
}
```

`max_batch_file_size_mb` 只作用于批处理输入文件上传，与作用于所有代理路由的 `max_request_size_mb` 相互独立。

### 限制批处理文件中的记录数

在 `general_settings` 下设置 `max_batch_file_records`，即可限制一个批处理输入文件最多能包含多少请求行。空行不计入。未设置时不限制记录数。

```yaml
general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
  max_batch_file_records: 1000
```

记录数超过上限的 `purpose="batch"` 上传会被拒绝并返回 HTTP `413`，文件不会转发给提供商。

```json
{
  "error": {
    "message": "Batch input file has more than 1000 records, which exceeds the max_batch_file_records of 1000 set in general_settings. The file was not forwarded to the provider.",
    "type": "invalid_request_error",
    "param": "file",
    "code": "413"
  }
}
```

`general_settings` 中的值对所有密钥生效。代理管理员可以在某个密钥的 metadata 中设置 `max_batch_file_records`，为该密钥单独指定上限；也可以在团队的 metadata 中为整个团队设置上限。密钥与其所属团队都有上限时，取两者中较小的那个，报错信息会注明上限是在哪里设置的。

### 内容校验

LiteLLM 总是会校验 `purpose="batch"` 上传文件的内容，这一行为没有开关可配置。文件名必须以 `.jsonl` 结尾（不区分大小写）；文件至少要包含一个非空行；每个非空行都必须是合法 JSON；每一行都必须是 JSON 对象；每个对象都必须包含 `custom_id`、`method`、`url`、`body` 这几个键。

任何一项检查未通过的文件都会被拒绝，返回 HTTP `400` 和 `"type": "invalid_request_error"`。`param` 字段指出问题所在：扩展名错误、文件为空、某行不是合法 JSON、某行不是 JSON 对象时，`param` 为 `file`；某行缺少必需键时，`param` 就是缺失的那个键，例如 `method`。`message` 会在相关时给出行号（从 1 开始计），行号统计文件中的所有行，包括空行。

### 各提供商的批处理限制

每个提供商对批处理输入文件都有自己的限制，可以据此为 `max_batch_file_size_mb` 选择合适的取值。

| 提供商 | 输入文件大小上限 | 请求上限 |
|----------|---------------------|--------------|
| [OpenAI](https://developers.openai.com/api/docs/guides/batch) | 200 MB | 每个批处理 50,000 条 |
| [Azure OpenAI](https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/batch) | 200 MB | 每个文件 100,000 条 |
| [Vertex AI](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/multimodal/batch-prediction-gemini) | 1 GB | 每个作业 200,000 条 |
| [Amazon Bedrock](https://docs.aws.amazon.com/general/latest/gr/bedrock.html) | 每个文件 1 GB | 参见 AWS Service Quotas |

Azure OpenAI 允许自带 Blob Storage，此时文件上限可提升到 1 GB。Vertex AI 的上限针对 Cloud Storage 输入。Amazon Bedrock 还限制作业总大小，大多数模型为 5 GB。请把 `max_batch_file_size_mb` 设置为不超过批处理流量所路由到的提供商中最小的那个限制。

## 批处理上传与下载限制

有两个设置分别限制调用方上传批处理输入文件和下载文件内容的频率。两者默认关闭，需显式设置才生效。

| 设置 | 统计对象 | 时间窗口 |
| --- | --- | --- |
| `max_batch_file_uploads_per_day` | 带 `purpose="batch"` 的 `POST /v1/files` 上传 | UTC 日 |
| `max_file_downloads_per_minute` | 针对单个文件的 `GET /v1/files/{file_id}/content` 调用 | 1 分钟 |

```yaml
general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
  max_batch_file_uploads_per_day: 50
  max_file_downloads_per_minute: 10
```

超过任一上限的请求会被拒绝，返回 HTTP `429` 和 `Retry-After` 响应头，指明距离窗口重置还有多少秒。上传窗口在 UTC 00:00 重置。报错信息会列出限流项、取值及其设置位置：

```json
{
  "error": {
    "message": "Download limit reached for file file-abc123: max_file_downloads_per_minute is 10 for this key (set in general_settings). Retry in 18 seconds.",
    "type": "rate_limit_error",
    "param": null,
    "code": "429"
  }
}
```

下载限制按文件分别计数，某个文件触发上限后，调用方仍可下载其他文件。该限制覆盖所有文件 ID，无论是批处理输入文件、输出文件还是错误文件。

### 按密钥或团队设置限制

`general_settings` 中的值是默认上限，每个密钥各自单独计数。不带虚拟密钥（virtual key）的 JWT 调用方则按其用户 ID 计数。代理管理员可以在某个密钥的 metadata 中设置同名项来修改该密钥的上限，这一设置会替换该密钥的默认值：

```bash
curl -X POST 'http://localhost:4000/key/update' \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"key": "sk-...", "metadata": {"max_file_downloads_per_minute": 2}}'
```

在团队 metadata 中设置同名项，则会新增一条由该团队所有密钥共享的限制。两者同时存在时，请求必须同时满足两条限制；被其中一条拒绝的请求，不会占用另一条的额度。

只有代理管理员能在密钥或团队 metadata 中设置、修改或清除 `max_batch_file_records`、`max_batch_file_uploads_per_day` 和 `max_file_downloads_per_minute`，包括发送到 `POST /user/new` 的 metadata。其他角色的请求试图修改这些项时会返回 `403`。`/config/update` 会拒绝非正整数的取值。

### 哪些情况计入限制

未通过批处理输入文件校验的上传（格式错误、记录数超限、文件过大）不计入。通过校验的上传即使随后被防护栏或提供商拒绝，也计入；下载即使提供商返回错误，也计入。

配置了 Redis 时，计数在所有代理实例和 worker 之间共享。没有 Redis 时，每个 worker 进程各自计数，因此调用方实际可用量最高可达限额乘以 worker 数，且代理重启后计数会清零。每个 worker 最多保留 20,000 个活跃计数器（每个调用方每个窗口一个，下载则按文件 ID 计），超出后最接近过期的计数器会被丢弃，对应调用方会提前开始一个新窗口。

这些限制作用于上文列出的 `/v1/files` 路由，包括 `/files` 和 `/{provider}/v1/files`。提供商透传（passthrough）路由不计入。

## Batches API 限流的工作方式

批处理限流（rate limiting）在客户端调用 `POST /v1/batches` 时执行，而不是在上传输入文件时。

1. 客户端通过 `POST /v1/files` 上传 JSONL 输入文件。这一步不消耗批处理的 TPM 或 RPM 配额。
2. 客户端创建批处理时，LiteLLM 会下载并评估所引用的输入文件。
3. LiteLLM 以原子方式将完整文件与所有适用的限额逐一核对。
4. 只要会超出任一限额，LiteLLM 就返回 `429`，不把批处理提交给提供商；否则记录用量并向提供商创建批处理。

这样 LiteLLM 就能在提供商处理之前决定接受还是拒绝该批处理。

### LiteLLM 统计哪些用量

| 限额 | 批处理计费方式 |
| --- | --- |
| RPM | 每个 JSONL 记录算一次请求。 |
| TPM | 每条记录的 `body.messages`、`body.prompt` 或 `body.input` 中的输入 Token。 |
| Project ITPM | 同样的输入 Token 数，按每条记录的 `body.model` 分组。 |
| Project OTPM | 为每条记录预留输出 Token，按 `body.model` 分组。LiteLLM 会使用记录中的 `max_tokens`、`max_completion_tokens` 或 `max_output_tokens`（如存在），并把 `n` 或 `best_of` 计算在内。嵌入记录不预留输出 Token。若没有输出上限，LiteLLM 会采用 v3 限流器内置的估算值，并以适用的最小 OTPM 限额为上界。 |

如果 LiteLLM 无法对某条记录进行 Token 计数，会基于该记录序列化后的大小做保守估算。格式错误的 JSONL 行仍会计为一次请求。

:::important

`LITELLM_TPM_TOKEN_RESERVATION_ENABLED` 并不控制批处理限流。该变量控制的是对话补全等实时请求的请求前 Token 预留。`POST /v1/batches` 始终使用这里描述的批处理输入文件限流器，除非启用了下文某个批处理专用的跳过设置。

:::

### 排队 Token 限制

按分钟计的窗口与批处理天然不合拍：一个批处理会运行数小时，但它的整个输入文件在提交那一刻就全部计入某一分钟。如果想改按未完成的批处理工作量来约束批处理提交，可以在密钥或团队 metadata 中设置排队 Token 配额（enqueued-token allowance）：

```bash
curl -X POST 'http://localhost:4000/key/generate' \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"metadata": {"batch_enqueued_token_limit": 100000}}'
```

`batch_enqueued_token_limit` 同样可以放在团队 metadata 里。密钥与团队都设置时，批处理必须同时满足两份配额。

只有代理管理员能设置或修改 `batch_enqueued_token_limit`。其他角色在密钥或团队请求中试图写入该项时会返回 `403`。

密钥或团队设置了 `batch_enqueued_token_limit` 之后，批处理提交就只受排队 Token 配额约束，也就是这一配额加上下文的各个按模型限额：

1. 客户端创建批处理时，LiteLLM 会按文件的预估 Token 数（输入 Token 加上每条记录的输出上限）占用配额。
2. 如果配额装不下，LiteLLM 返回 `429` 并指明是排队 Token 限制，不把批处理提交给提供商。
3. 当 LiteLLM 返回的响应显示批处理已进入终态（completed、failed、expired 或 cancelled）时，会退还预留额度。轮询 `GET /v1/batches/{batch_id}` 或通过 `POST /v1/batches/{batch_id}/cancel` 取消，都符合退还条件。
4. 批处理提交不计入按分钟的 TPM 和 RPM 窗口，因此只要符合配额，即使记录数超过密钥的 RPM，批处理也会被接受。

对话补全等实时流量不受影响：仍然照旧消耗密钥的 TPM 和 RPM 限额。

规划时有两点需要注意：

- `disable_batch_input_file_rate_limiting` 和 `skip_batch_input_file_rate_limiting_for_providers` 优先生效。只要它们起作用，LiteLLM 就完全不做排队 Token 统计。它们不适用于配置了模型白名单的 API 密钥。
- 对于 LiteLLM 始终未能观察到终态的批处理（例如只直接向提供商轮询的批处理），其预留额度会在 8 天后过期。

#### 项目内按模型的限额

<SinceVersion v="1.111.0" />

当多个应用共用一个团队时，可以把每个应用作为一个独立的 project（项目）运行，并在项目 metadata 中设置 `model_batch_enqueued_token_limit`，限制每个应用在各个模型上能占用的排队 Token 数。

```bash
curl -X POST 'http://localhost:4000/project/update' \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"project_id": "batch-app-project", "metadata": {"model_batch_enqueued_token_limit": {"gpt-5.5": 2000}}}'
```

项目中的每个密钥在同一个模型上共享一个计数器，因此自带 custom auth、会不断轮换 token 的调用方，最终也会撞上同一个限额。装不下的批处理会收到 `429`：

```json
{"error": {"message": "Batch enqueued token limit exceeded for project_model: batch-app-project:gpt-5.5. Batch requires 1221 tokens but only 779 enqueued tokens remaining out of 2000 enqueued token limit. Tokens free up as running batches complete or are cancelled.", "type": "throttling_error", "param": null, "code": "429"}}
```

批处理的计费方式：

- 批处理会同时计入它路由到的模型，以及其记录的 `body.model` 中列出的每个受限模型。没有 `body.model` 的记录，则计入批处理所路由到的模型。
- 托管文件（上传时带 `target_model_names`）只计入批处理所路由到的模型，因为 LiteLLM 在上传时就会把记录改写成部署（deployment）模型。
- 解析到同一个模型组（model group）的各个名称（例如别名与其模型组，或某个部署 ID）会共享一个计数器，取其中最严格的限额。`-latest` 模型名按它所指向模型的限额计费；`gpt-5.5-2026-04-23` 这类带日期的快照按其不带日期名称的限额计费。
- Token 的退还方式与密钥和团队配额相同：要么在 LiteLLM 返回显示批处理已进入终态的响应时，要么在 8 天后。
- 只有在所有代理实例都运行过支持该功能的版本之后再设置项目限额，回滚之前也要牢记这一点。运行旧版本、正在服务批处理终态的实例只会退还密钥和团队配额；它漏退的项目 Token 会一直被占用，直到该项目和模型下没有任何批处理预留满 8 天。因此一个持续发送批处理的项目会持续占用这些 Token。如果这占满了项目限额，就需要调大限额腾出空间。

与其他限额如何叠加：

- 如果密钥/团队还设有 `batch_enqueued_token_limit`，批处理必须同时满足所有配额，其他批处理限额不再参与（如上文所述）。
- 如果没有密钥或团队级的限制，且批处理路由到的模型与其记录中列出的所有模型都由项目限额约束，那么按分钟的批处理限额（密钥、团队、用户和最终用户的 TPM/RPM，加上项目的按模型 TPM、ITPM 和 OTPM）对该批处理都视同不存在。每日 `tpd_limit` 上限仍然生效。
- 只要其中任何一个模型没有项目限额，批处理就要在项目预留之外，再受常规批处理限额约束。

只有代理管理员能在项目上设置或修改 `model_batch_enqueued_token_limit`，团队管理员尝试这样做会收到 `403`。每个取值都必须是正整数，否则 `/project/new` 和 `/project/update` 都会返回 `400`；如果项目的模型配额总和会超过该模型的[共享池](#每个模型的共享池)，这两个接口同样返回 `400`。

该限额作用于请求能解析到项目的调用方：

- 使用 custom auth 时，请在 `general_settings` 下配置 `custom_auth_run_common_checks: true`，这样 LiteLLM 才会加载项目的 metadata。
- 原生 JWT 鉴权不会分配项目，因此 JWT 调用方不受该限额约束。

#### 每个模型的共享池

<SinceVersion v="1.114.0" />

要把所有调用方的排队 Token 合在一起设上限（即同一个模型上的所有调用方），请在该模型 `model_list` 条目的 `model_info` 下设置 `batch_enqueued_token_limit`。调用该模型的每个密钥、每个团队和每个项目都从同一个池里取额度：

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: {{openai_large}}
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY
    model_info:
      batch_enqueued_token_limit: 2000

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
  database_url: os.environ/DATABASE_URL
  coordination_redis:
    host: os.environ/REDIS_HOST
    port: os.environ/REDIS_PORT
```

该配置放在 `model_info` 里，因此 LiteLLM 永远不会把它发给提供商。同一个模型组的多个部署都设置了它时，取最小值。只通过通配路由（wildcard routing，如 `openai/*`）提供的模型会从该路由的池里取额度，除非另有具名的 `model_list` 条目在服务它。

为该模型上传一个批处理输入文件，然后创建批处理：

```bash
curl http://localhost:4000/v1/files \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "x-litellm-model: {{openai_large}}" \
  -F purpose="batch" \
  -F file="@batch.jsonl"

curl http://localhost:4000/v1/batches \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"input_file_id": "file-abc123", "endpoint": "/v1/chat/completions", "completion_window": "24h"}'
```

池里剩余额度装不下的批处理会收到 `429`，报错信息会点名对应模型，即使调用方没有其他批处理限制也一样。当某个团队的 1224 Token 批处理还在排队时，另一个团队提交同样的批处理会得到：

```json
{"error": {"message": "Batch enqueued token limit exceeded for model: {{openai_large}}. Batch requires 1224 tokens but only 776 enqueued tokens remaining out of 2000 enqueued token limit. Tokens free up as running batches complete or are cancelled.", "type": "throttling_error", "param": null, "code": "429"}}
```

只要任何一个模型设置了池，每次创建批处理都会下载并统计其输入文件，无论调用方是否有其他批处理限制。`disable_batch_input_file_rate_limiting` 和 `skip_batch_input_file_rate_limiting_for_providers` 仍然不做这次读取，被它们跳过的批处理不会计入任何池。但对配置了模型白名单的 API 密钥，它们完全不会跳过（这种情况下批处理始终会计入池）。在池已就绪的情况下，某个选择退出的设置第一次跳过批处理时，每个 worker 都会记录一条警告。通过提供商透传创建的批处理（例如 [`/openai_passthrough/v1/batches`](./pass_through/openai_passthrough.md)）永不计入池。

池通过负责限流的那个 Redis 共享：优先是 `general_settings.coordination_redis`（来自配置文件或保存在 Admin UI 里），其次是 `litellm_settings` 下的 Redis `cache`，再次是由 `REDIS_HOST` 和 `REDIS_PORT` 或 `REDIS_URL` 环境变量指定的 Redis（参见 [Redis 与 Valkey 缓存](./proxy/caching_redis.md)）。只要有其中之一，池就会在所有代理实例和 worker 之间共享。仅在 `router_settings` 里指定的 Redis 主机不参与共享。没有 Redis、或 Redis 调用失败时，各 worker 各自持有自己的池，实际限额等于池大小乘以 worker 数。如果 Redis 只由 `REDIS_*` 环境变量指定，且启动时没有响应，各 worker 会保留自己的池，直到代理重启。保存在 Admin UI 里的 `coordination_redis` 会在下次重启时生效。没有 Redis 时，只有做出批处理预留的那个 worker 能退还 Token，因此由另一个 worker 服务终态的批处理会一直保持计费状态，直到 8 天后预留过期；而重启会清空所有预留，即便那些批处理仍在运行。

批处理的计费方式：

- 批处理所路由到的模型会从自己的池里一次性扣除整个批处理，而每条记录则从服务它的那个模型的池里扣除各自的 Token。与项目限额不同，`-latest` 名称或带日期的快照不会计入其不带日期名称的池。
- 当 LiteLLM 返回显示批处理已进入终态的响应时，Token 会被退还。否则每笔预留都在做出 8 天后过期，不管池还多忙。
- 只有当每个代理实例都运行 v1.114.0 或更高版本后，才能添加池和团队配额，回滚之前也要牢记这一点。服务批处理终态的旧版本实例会跳过池和团队配额的 Token 退还，对应 Token 会继续被占用 8 天。

与其他限额如何叠加：

- 由于池由所有调用方共享，它不会解除按分钟（TPM 与 RPM）或每日的批处理限额。
- 密钥或团队级的 `batch_enqueued_token_limit`，或覆盖该批处理的项目限额，仍然会解除上文列出的那些限额，同时批处理还必须落在池的范围之内。

#### 团队内按模型的配额

<SinceVersion v="1.114.0" />

要在多个团队之间切分一个池，可以在团队 metadata 中设置 `model_batch_enqueued_token_limit`，限制每个团队在每个模型上能占用的排队 Token 数。它的取值与项目所用的一样，是模型名到正整数的映射：

```bash
curl -X PATCH 'http://localhost:4000/team/<team-b-id>' \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"metadata": {"model_batch_enqueued_token_limit": {"{{openai_large}}": 800}}}'
```

`PATCH /team/{team_id}` 只是把这份映射合并进团队的其他 metadata。`POST /team/update` 则会整体替换 `metadata` 对象，因此使用它时，团队想保留的每个 metadata 键都要一并传回，包括团队级的 `batch_enqueued_token_limit`（如果有）。

配额只是限制团队本身，并不预留容量，因此团队 B 的 800 不会从其他团队那里扣走任何额度。超出团队配额的批处理会收到 `429`，报错信息点名 `team_model: <team_id>:{{openai_large}}`（项目限额则点名 `project_model:`）。它的计费方式与[项目限额](#项目内按模型的限额)相同，Token 的退还方式与池相同。

当模型设有池时，如果各团队的配额加总超过池的大小，`/team/new`、`/team/update` 和 `PATCH /team/{team_id}` 都会返回 `400`，并且不会保存任何内容。若团队 A 已有 1500，上面的请求会得到：

```json
{"error": {"message": "Team allocations in model_batch_enqueued_token_limit for model {{openai_large}} would add up to 2300 enqueued tokens, over the model's model_info.batch_enqueued_token_limit pool of 2000. Lower this team's allocation or another team's first.", "type": "invalid_request_error", "param": null, "code": "400"}}
```

团队配额与项目配额分别汇总，项目的配额不会对照其所在团队的配额做任何校验。每次只校验请求新增或调大的那部分配额，所以调小配额总是能成功，即使总量已经超过池。同时保存的两个请求各自只对照此前已保存的配额做校验，因此它们加总可能越过池。共享同一个通配池的多个模型，其配额会全部加在一起。池可以新增或缩小，已保存的配额不会因此重新校验，但每次创建批处理仍然必须装得进池。

团队配额只限制该团队的批处理。它完全不会像团队级 `batch_enqueued_token_limit` 那样解除该团队本应受的按分钟或每日批处理限额，因此那些限额依然生效。

只有代理管理员能在团队上设置或修改 `model_batch_enqueued_token_limit`，其他角色会收到 `403`。每个取值都必须是正整数（否则 `/team/new`、`/team/update` 和 `PATCH /team/{team_id}` 都会返回 `400`）。在 v1.114.0 之前，LiteLLM 会直接忽略团队上的这个键，那时组织管理员或有权限编辑团队 metadata 的团队管理员可以保存它。在那段时间保存下来的值，现在会限制该团队的批处理，并在新增或调大其他团队配额时计入总量。因此升级之前请先检查团队 metadata。

### 运行行为

| 行为 | 运行影响 |
| --- | --- |
| 统计基于提交的文件 | 批处理 TPM 和 RPM 计数不会与提供商的实际用量对账。最终成本追踪单独进行。 |
| 完整文件无法下载或评估 | LiteLLM 会记录错误并提交批处理，不计入 TPM、RPM，也不占用任何排队 Token 限制或池。如果你们的部署（deployment）需要严格执行限流，请特别留意这类错误。 |
| 未配置适用的速率限制 | LiteLLM 会直接提交批处理，不为了限流统计而下载文件。 |
| API 密钥配置了模型白名单 | LiteLLM 会在提交前读取文件并校验每一个 `body.model`。 |

### 跳过输入文件预读

读取较大的 JSONL 文件会给批处理提交增加延迟。如果不需要在提交时把批处理计入 TPM 或 RPM，可以配置以下任一选项：

```yaml
general_settings:
  # Apply to all batch submissions
  disable_batch_input_file_rate_limiting: true

  # Or apply only to batches routed to selected providers
  skip_batch_input_file_rate_limiting_for_providers:
    - bedrock
```

提供商专属选项使用所选路由上配置的提供商，不会采用客户端传入的 `custom_llm_provider` 值。

对于配置了模型白名单的 API 密钥，LiteLLM 仍须读取文件来校验每个 `body.model` 值，因此上述设置完全不起作用。这类批处理仍会计入 TPM、RPM、排队 Token 限制以及池。密钥的白名单指它自己的 `models` 列表或访问组（access groups）；团队的模型列表不算数，所以上述设置照样会跳过没有自带列表的密钥发出的批处理，即使该密钥所属团队的模型列表里有模型也一样。

以下选项不受支持：

- `skip_batch_input_file_rate_limiting_for_models` 仅为兼容性保留，没有任何效果。配置了它时，LiteLLM 会在启动时记录一条警告。
- 请求 metadata 中的 `skip_batch_input_file_rate_limiting` 标志会被忽略。

请在服务器层面使用上述全局或提供商专属设置来管控这一行为。

## Batches API 成本追踪的工作方式

**企业版**：自动化批处理成本追踪需要 LiteLLM 企业版许可。

对于托管批处理，LiteLLM 会在后台监控提供商侧的作业。当作业进入终态时，LiteLLM 会：

1. 下载提供商的输出文件。
2. 逐条读取成功的输出记录。
3. 汇总这些记录的提示词、补全和总 Token 用量。
4. 按部署配置的批处理价格计算每条记录的成本。
5. 把汇总后的用量与成本记到创建该批处理的用户、密钥、团队和请求标签名下。

失败的输出记录不计入汇总。如果每条记录都失败、批处理因此没有输出文件，LiteLLM 会记录零用量与零成本。

初始提交与完成后的汇总是分开记录的。完成后的汇总通过标准的花费追踪（spend tracking）以一条 `aretrieve_batch` 记录的形式发出，因此在 Admin UI 和已配置的日志回调中都可用。

批处理成本追踪不会改动提交时预留的 TPM 或 RPM 计数，这些计数仍基于上文的输入文件计算方式。

## [API 参考](https://docs.litellm.ai/api-reference/#tag/batch)
