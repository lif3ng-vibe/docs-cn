---
title: "LiteLLM AI 网关上的 Ovalix 防护栏"
sidebar_label: "Ovalix"
description: "将 LiteLLM AI 网关中的提示词、响应、文件和工具调用发送到 Ovalix Tracker，由其按策略拦截或匿名化内容。"
---
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Ovalix

<SinceVersion v="1.109.0" />

[Ovalix](https://www.ovalix.ai) 是一个 AI 安全与治理平台。LiteLLM 防护栏（guardrail）会把提示词、模型响应、附加文件、工具调用和工具结果发送到 Ovalix Tracker；Tracker 应用某个 Ovalix 应用的策略，可以在内容到达模型或客户端之前将其拦截或匿名化。

## 快速上手

### 1. 获取 Ovalix 应用信息

从你的 Ovalix 租户中收集：

- Tracker 的基础 URL 和 API 密钥
- 希望 LiteLLM 应用其策略的应用 ID
- 提示词（pre）、响应（post）以及可选文件（files）的检查点 ID

### 2. 将 Ovalix 添加到 LiteLLM config.yaml

```yaml title="config.yaml"
model_list:
  - model_name: {{openai_small}}
    litellm_params:
      model: openai/{{openai_small}}
      api_key: os.environ/OPENAI_API_KEY

guardrails:
  - guardrail_name: ovalix-guard
    litellm_params:
      guardrail: ovalix
      mode: [pre_call, post_call]
      default_on: true
      tracker_api_base: os.environ/OVALIX_TRACKER_API_BASE
      tracker_api_key: os.environ/OVALIX_TRACKER_API_KEY
      application_id: os.environ/OVALIX_APPLICATION_ID
      pre_checkpoint_id: os.environ/OVALIX_PRE_CHECKPOINT_ID
      post_checkpoint_id: os.environ/OVALIX_POST_CHECKPOINT_ID
      file_checkpoint_id: os.environ/OVALIX_FILE_CHECKPOINT_ID  # optional
```

也可以改从管理界面添加：打开 Guardrails 页面，选择 **Ovalix Guardrail** 作为提供商，并填写相同的字段。

### 3. 启动 LiteLLM 代理

```shell
export OPENAI_API_KEY=sk-...
export OVALIX_TRACKER_API_BASE=https://<your-tracker-host>
export OVALIX_TRACKER_API_KEY=...
export OVALIX_APPLICATION_ID=aiApp_...
export OVALIX_PRE_CHECKPOINT_ID=checkpoint_...
export OVALIX_POST_CHECKPOINT_ID=checkpoint_...
litellm --config config.yaml
```

### 4. 发起第一个请求

以下示例假设 Ovalix 应用的策略会拦截短语 "Project Falcon" 并对姓名进行匿名化。

<Tabs>
<TabItem label="拦截的请求" value="blocked">

```shell
curl -sSLX POST 'http://0.0.0.0:4000/v1/chat/completions' \
--header 'Content-Type: application/json' \
--header 'Authorization: Bearer sk-your-virtual-key' \
--data '{
  "model": "{{openai_small}}",
  "messages": [
    {"role": "user", "content": "Summarize the launch plan for Project Falcon"}
  ]
}'
```

```json
{
  "error": {
    "message": "This message was blocked by Ovalix",
    "type": "invalid_request_error",
    "param": null,
    "code": "400"
  }
}
```

该消息是 Ovalix 针对该策略返回的文案，若无则回退为 `This message was blocked by Ovalix`。模型不会被调用。

</TabItem>
<TabItem label="匿名化的请求" value="anonymized">

```shell
curl -sSLX POST 'http://0.0.0.0:4000/v1/chat/completions' \
--header 'Content-Type: application/json' \
--header 'Authorization: Bearer sk-your-virtual-key' \
--data '{
  "model": "{{openai_small}}",
  "messages": [
    {"role": "user", "content": "My name is David Cohen. Write a one-line greeting to me."}
  ]
}'
```

Ovalix 会改写提示词，因此模型收到的是 `My name is {Name}. Write a one-line greeting to me.`，并给出类似 `Hello, {Name}! It's great to connect with you!` 的回答。

</TabItem>
<TabItem label="放行的请求" value="allowed">

```shell
curl -sSLX POST 'http://0.0.0.0:4000/v1/chat/completions' \
--header 'Content-Type: application/json' \
--header 'Authorization: Bearer sk-your-virtual-key' \
--data '{
  "model": "{{openai_small}}",
  "messages": [
    {"role": "user", "content": "What is the capital of Japan?"}
  ]
}'
```

请求会到达模型，响应原样返回。

</TabItem>
</Tabs>

## Ovalix 检查什么

`pre_call` 在模型调用之前依据 `pre_checkpoint_id` 检查请求；`post_call` 依据 `post_checkpoint_id` 检查模型的响应。

| 内容 | Ovalix 何时拦截 | Ovalix 何时匿名化 |
|---|---|---|
| 消息文本 | 最新一条消息未通过时请求以 400 失败；对话中较早的消息会被替换为拦截文案，请求继续 | 文本被替换为 Ovalix 的改写结果 |
| 内联发送的文件和图像（base64 或 data URL） | 请求以 400 失败 | 请求以 400 失败，因为 LiteLLM 无法改写文件内容 |
| 工具调用（来自对话或模型） | 请求以 400 失败 | 请求以 400 失败，因为 LiteLLM 无法改写工具调用 |
| 工具结果 | 请求以 400 失败 | 请求以 400 失败，因为 LiteLLM 无法改写工具结果 |

文件和图像依据 `file_checkpoint_id` 检查；未设置时使用提示词或响应检查点。以下几种文件情况的处理方式不同：

- 通过 URL 或 `file_id` 提供的文件或图像不会被下载，Ovalix 至多获得其名称
- 超过 64 MB 的文件只按名称发送并标记 `oversize: true`，不发送内容
- 无法解码的内联文件会使请求以 400 失败

## 支持的参数

| 参数 | 环境变量 | 是否必填 | 说明 |
|---|---|---|---|
| `tracker_api_base` | `OVALIX_TRACKER_API_BASE` | 是 | Ovalix Tracker 的基础 URL。LiteLLM 会调用其上的 `/tracking/beta/checkpoint` 和 `/tracking/beta/file_checkpoint` |
| `tracker_api_key` | `OVALIX_TRACKER_API_KEY` | 是 | Tracker API 密钥，以 `x-api-key` 请求头发送 |
| `application_id` | `OVALIX_APPLICATION_ID` | 是 | 应用其策略的 Ovalix 应用 |
| `pre_checkpoint_id` | `OVALIX_PRE_CHECKPOINT_ID` | 使用 `pre_call` 时 | 提示词的检查点 |
| `post_checkpoint_id` | `OVALIX_POST_CHECKPOINT_ID` | 使用 `post_call` 时 | 模型响应的检查点 |
| `file_checkpoint_id` | `OVALIX_FILE_CHECKPOINT_ID` | 否 | 文件和图像的检查点。默认使用提示词或响应检查点 |
| `mode` | | 是 | `pre_call`、`post_call`，或以列表形式同时指定两者 |
| `default_on` | | 否 | 在每个请求上运行此防护栏。默认为 `false` |
| `timeout` | | 否 | 每次 Tracker 调用的等待秒数。默认为 600 |

缺少基础 URL、API 密钥或应用 ID 时，代理不会启动。当某个模式没有对应的检查点 ID 时，代理会记录 `Skipping guardrail '<guardrail_name>': invalid configuration`，并在不带该防护栏的情况下启动，因此配置更改后请检查启动日志。

## 使用多个 Ovalix 应用

每个防护栏条目应用一个 Ovalix 应用的策略。要让不同的密钥或团队使用不同策略，请为每个应用添加一个防护栏条目，并将对应的条目挂到相应的密钥或团队上，或者在请求中通过 `"guardrails": ["<guardrail_name>"]` 指定。

```yaml title="config.yaml"
guardrails:
  - guardrail_name: ovalix-finance
    litellm_params:
      guardrail: ovalix
      mode: [pre_call, post_call]
      tracker_api_base: os.environ/OVALIX_TRACKER_API_BASE
      tracker_api_key: os.environ/OVALIX_TRACKER_API_KEY
      application_id: aiApp_finance
      pre_checkpoint_id: checkpoint_finance_pre
      post_checkpoint_id: checkpoint_finance_post

  - guardrail_name: ovalix-support
    litellm_params:
      guardrail: ovalix
      mode: [pre_call, post_call]
      tracker_api_base: os.environ/OVALIX_TRACKER_API_BASE
      tracker_api_key: os.environ/OVALIX_TRACKER_API_KEY
      application_id: aiApp_support
      pre_checkpoint_id: checkpoint_support_pre
      post_checkpoint_id: checkpoint_support_post
```

## LiteLLM 发送给 Ovalix 的内容

每次 Tracker 调用都会携带应用 ID、检查点 ID、被检查的内容，以及：

- `actor`：虚拟密钥（virtual key）所属用户的邮箱，若无则用该用户的 ID，再若无则为 `unknown`
- `session_id`：由 actor、UTC 日期和应用 ID 生成的短哈希，便于 Ovalix 将同一用户当天的检查归为一组

## 支持的端点与错误

Ovalix 适用于 `/v1/chat/completions`、`/v1/messages` 和 `/v1/responses`，流式与非流式均可。对于流式请求，`pre_call` 拦截会在发送任何分块之前返回 400。

如果 Tracker 无法访问、超时或返回错误，请求会以 `Ovalix guardrail error: ...` 失败，而不会未经检查地通过。

## 延伸阅读

- [Ovalix](https://www.ovalix.ai)
- [LiteLLM 防护栏概览](https://docs.litellm.ai/docs/proxy/guardrails/quick_start)
