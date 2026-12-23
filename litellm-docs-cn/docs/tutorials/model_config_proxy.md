# 在 OpenAI 兼容服务器上自定义提示词模板

**你将学到：** 如何在我们的 OpenAI 兼容服务器上设置自定义提示词模板。
**怎么做？** 我们将为 Bedrock 上的 Mistral 7B Instruct 模型修改提示词模板。

自定义提示词模板只适用于 LiteLLM 自行拼接原始文本提示词的提供商（例如 Bedrock 的 Mistral 与 Llama 文本模型）。那些直接接收对话 `messages` 的提供商——例如 `huggingface/` 模型（包括通过 `api_base` 设置的 TGI 端点）——会在服务端套用对话模板，并忽略 `roles`。

## 第 1 步：启动 OpenAI 兼容服务器

创建一个包含该模型的 `config.yaml`：

```yaml
model_list:
  - model_name: mistral-7b
    litellm_params:
      model: bedrock/mistral.mistral-7b-instruct-v0:2
      aws_region_name: us-east-1
```

设置一把主密钥（没有它代理会拒绝启动），然后用 `--detailed_debug` 启动代理，让它记录发送给提供商的原始请求：

```shell
$ export LITELLM_MASTER_KEY="sk-$(openssl rand -hex 32)"
$ litellm --config config.yaml --detailed_debug

# OpenAI compatible server running on http://0.0.0.0:4000
```

在一个导出了同一把 `LITELLM_MASTER_KEY` 的新终端里发送测试请求：
```shell
curl http://0.0.0.0:4000/v1/chat/completions \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "model": "mistral-7b",
    "max_tokens": 30,
    "messages": [
      {"role": "system", "content": "You are terse."},
      {"role": "user", "content": "Say hi"}
    ]
  }'
```

代理日志中会显示 LiteLLM 用默认 Mistral 格式拼出的提示词：

```shell
POST Request Sent from LiteLLM:
curl -X POST \
https://bedrock-runtime.us-east-1.amazonaws.com/model/mistral.mistral-7b-instruct-v0:2/invoke \
-d '{'prompt': '<s>[INST] \nYou are terse. [/INST]\n[INST] Say hi [/INST]\n', 'max_tokens': 30}'
```

假设我们想改用自己的模板：
* 每条 System 与 Human 消息开头都有 BOS（`<s>`）标记
* 系统消息外包裹一个 `<<SYS>>` 块
* 每条 assistant 消息结尾都有 EOS（`</s>`）标记

## 第 2 步：创建自定义提示词模板

我们的 litellm 服务器接受把提示词模板写在 `config.yaml` 中模型的 `litellm_params` 里。api 密钥、回退模型、提示词模板等都可以保存在这份配置里。[查看完整配置文件示例](../proxy/configs.md#设置自定义提示词模板)

更新 `config.yaml`：

```yaml
model_list:
  - model_name: mistral-7b
    litellm_params:
      model: bedrock/mistral.mistral-7b-instruct-v0:2
      aws_region_name: us-east-1
      roles:
        system:
          pre_message: "<s>[INST] <<SYS>>\n"
          post_message: "\n<</SYS>>\n [/INST]\n"
        user:
          pre_message: "<s>[INST] "
          post_message: " [/INST]\n"
        assistant:
          pre_message: ""
          post_message: "</s>"
```

## 第 3 步：运行新模板

用更新后的配置重启代理：
```shell
$ litellm --config config.yaml --detailed_debug
```

发送与第 1 步相同的 curl 请求。代理日志现在显示的是发送给 Bedrock 的自定义提示词：

```shell
-d '{'prompt': '<s>[INST] <<SYS>>\nYou are terse.\n<</SYS>>\n [/INST]\n<s>[INST] Say hi [/INST]\n', 'max_tokens': 30}'
```
