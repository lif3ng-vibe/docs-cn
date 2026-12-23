# [BETA] LiteLLM 托管文件与微调

<EnterpriseFeature free />

| 属性 | 取值 | 说明 |
| --- | --- | --- |
| Proxy | ✅ |  |
| SDK | ❌ | 需要 postgres 数据库存储文件 id。 |
| 可在所有[批处理提供商](../batches#支持的提供商)中使用 | ✅ |  |
| 支持的端点 | `/fine_tuning/jobs` |  |

## 概览

可以用它来：

- 以 OpenAI 格式在 Azure/Vertex AI 上创建微调（fine-tuning）任务（无需额外的 `custom_llm_provider` 参数）。
- 按密钥 / 用户 / 团队控制微调模型的访问权限（与对话补全模型一致）。


## （Proxy 管理员）用法

下面介绍如何让开发者获得微调模型的访问权限。

### 1. 配置 config.yaml

在 `supported_endpoints` 列表中加入 `/fine_tuning`，让开发者知道该模型支持 `/fine_tuning` 端点。

```yaml showLineNumbers title="litellm_config.yaml"
model_list:
  - model_name: "gpt-4.1-azure"
    litellm_params:
      model: azure/gpt-4.1
      api_base: os.environ/AZURE_API_BASE
      api_key: os.environ/AZURE_API_KEY
      api_version: "2025-04-01-preview"
    model_info:
      supported_endpoints: ["/chat/completions", "/fine_tuning"]
```

本指南围绕在 Azure OpenAI 上进行微调展开，因为 OpenAI 已于 2026 年 12 月 15 日实际关闭了自助微调 API（[OpenAI 弃用公告](https://developers.openai.com/api/docs/deprecations)）。Azure 已将 `gpt-4.1` 列为弃用，因此仍能使用它的只有那些已经部署过 2025-04-14 版 `gpt-4.1` 的订阅，而且 Azure 会在 2027 年 4 月 14 日让该模型退役（[Azure 模型退役时间表](https://learn.microsoft.com/en-us/azure/foundry/openai/concepts/model-retirement-schedule)）。从未部署过 `gpt-4.1` 的订阅可以改用 `model: azure/gpt-oss-20b`（Azure 尚未弃用它）。`gpt-oss-20b` 没有 `Standard` 训练类型，因此把 `trainingType` 保持为 `GlobalStandard` 即可（[Azure 微调模型](https://learn.microsoft.com/en-us/azure/foundry/fine-tuning/overview#supported-models)）。

LiteLLM 会把 `azure/` 后面的名称作为微调的基础模型名发给 Azure，所以这个字段要用 `gpt-4.1` 这样的名称。发往同一模型条目的对话补全请求会把该名称作为部署名发给 Azure；如果你的 `gpt-4.1` 部署另有其名，就需要为对话补全单独加一个模型条目。`api_version` 要设为 `2025-04-01-preview` 或更新版本：更旧的版本会忽略第 3 步发送的 `trainingType`，Azure 便会退回 Standard 训练，而这种训练只在部分区域为各模型提供。

### 2. 创建虚拟密钥（virtual key）

```bash showLineNumbers title="create_virtual_key.sh"
curl -L -X POST 'https://{PROXY_BASE_URL}/key/generate' \
-H 'Authorization: Bearer ${PROXY_API_KEY}' \
-H 'Content-Type: application/json' \
-d '{"models": ["gpt-4.1-azure"]}'
```


现在就可以用这把虚拟密钥访问微调模型了（参见开发者流程）。

## （开发者）用法

下面介绍如何创建 LiteLLM 托管文件，并基于该文件执行微调的增删改查（CRUD）操作。

### 1. 创建 request.jsonl


```json showLineNumbers title="request.jsonl"
{"messages": [{"role": "system", "content": "Clippy is a factual chatbot that is also sarcastic."}, {"role": "user", "content": "What's the capital of France?"}, {"role": "assistant", "content": "Paris, as if everyone doesn't know that already."}]}
{"messages": [{"role": "system", "content": "Clippy is a factual chatbot that is also sarcastic."}, {"role": "user", "content": "Who wrote 'Romeo and Juliet'?"}, {"role": "assistant", "content": "Oh, just some guy named William Shakespeare. Ever heard of him?"}]}
```

### 2. 上传文件

指定 `target_model_names: "<model-name>"`，即可启用 LiteLLM 托管文件与请求校验。

model-name 应与 request.jsonl 中的 model-name 保持一致。

```python showLineNumbers title="create_finetuning_job.py"
from openai import OpenAI

client = OpenAI(
    base_url="http://0.0.0.0:4000",
    api_key="sk-<your-litellm-api-key>",
)

# Upload file
finetuning_input_file = client.files.create(
    file=open("./request.jsonl", "rb"),
    purpose="fine-tune",
    extra_body={"target_model_names": "gpt-4.1-azure"}
)
print(finetuning_input_file)

```


**文件被写到了哪里？**

文件会写入所有 gpt-4.1-azure 部署。这样第 3 步创建任务时就能在所有 gpt-4.1-azure 部署之间做负载均衡。任务创建后，后续的 retrieve/list/cancel 操作都会发往该部署。

### 3. 创建微调任务

```python showLineNumbers title="create_finetuning_job.py"
... # Step 2

file_id = finetuning_input_file.id

# Create Finetuning Job
ft_job = client.fine_tuning.jobs.create(
    model="gpt-4.1-azure",  # litellm public model name you want to finetune
    training_file=file_id,
    extra_body={"trainingType": "GlobalStandard"},
)
```

Azure 会在后台导入上传的文件；如果训练文件还在导入中就创建任务，会收到 `The specified file reference must point to a completed file import.` 的拒绝信息。上传后等大约一分钟再创建任务即可。训练文件越大导入越慢，如果创建调用仍报这个错，就再多等一会儿。

`GlobalStandard` 会在 Azure 有容量的任意区域训练，再把训练数据和权重复制到该区域。如果你要求数据留在资源所在区域，且 Azure 在该区域为该模型提供 Standard 训练，请改用 `Standard`。

### 4. 查询微调任务

```python showLineNumbers title="create_finetuning_job.py"
... # Step 3

response = client.fine_tuning.jobs.retrieve(ft_job.id)
print(response)
```

### 5. 列出微调任务

```python showLineNumbers title="create_finetuning_job.py"
...

client.fine_tuning.jobs.list(extra_query={"target_model_names": "gpt-4.1-azure"})
```

### 6. 取消微调任务

```python showLineNumbers title="create_finetuning_job.py"
...

cancel_ft_job = client.fine_tuning.jobs.cancel(
    fine_tuning_job_id=ft_job.id,                          # fine tuning job id
)
```



## 端到端示例

```python showLineNumbers title="create_finetuning_job.py"
import time

from openai import OpenAI

client = OpenAI(
    base_url="http://0.0.0.0:4000",
    api_key="sk-...",
    max_retries=0
)


# Upload file
finetuning_input_file = client.files.create(
    file=open("./fine_tuning.jsonl", "rb"), # {"model": "azure-gpt-4o"} <-> {"model": "gpt-4o-my-special-deployment"}
    purpose="fine-tune",
    extra_body={"target_model_names": "gpt-4.1-azure"} # Tells litellm which regions/projects to write the file in.
)
print(finetuning_input_file) # file.id = "litellm_proxy/..." = {"model_name": {"deployment_id": "deployment_file_id"}}

file_id = finetuning_input_file.id
# # file_id = "bGl0ZWxs..."

time.sleep(60) # Azure rejects the job until it finishes importing the file

# ## create fine-tuning job 
ft_job = client.fine_tuning.jobs.create(
    model="gpt-4.1-azure",  # litellm model name you want to finetune
    training_file=file_id,
    extra_body={"trainingType": "GlobalStandard"}, # "Standard" keeps the training data in your resource's region, see step 3
)

print(f"ft_job: {ft_job}")

ft_job_id = ft_job.id
## cancel fine-tuning job 
cancel_ft_job = client.fine_tuning.jobs.cancel(
    fine_tuning_job_id=ft_job_id,                          # fine tuning job id
)

print("response from cancel ft job={}".format(cancel_ft_job))
# list fine-tuning jobs 
list_ft_jobs = client.fine_tuning.jobs.list(
    extra_query={"target_model_names": "gpt-4.1-azure"}   # tell litellm proxy which provider to use
)

print("list of ft jobs={}".format(list_ft_jobs))

# get fine-tuning job 
response = client.fine_tuning.jobs.retrieve(ft_job.id)
print(response)
```

## 常见问题（FAQ）

### 我的文件写到哪里去了？

指定了 `target_model_names` 时，文件会写入所有匹配它的部署。

无需任何额外基础设施。
