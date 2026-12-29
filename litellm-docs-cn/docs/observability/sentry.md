---
title: "Sentry 错误追踪接入 LiteLLM"
sidebar_label: "Sentry"
description: "把 LiteLLM 在补全、异步补全与流式调用中的异常和面包屑发送到 Sentry，支持 PII 清洗与消息脱敏。"
---

# Sentry
import Image from '@theme/IdealImage';


:::tip

本集成由社区维护。如遇 bug，请到 https://github.com/BerriAI/litellm 提 issue

:::


[Sentry](https://sentry.io/) 为生产环境提供错误监控。通过本集成，LiteLLM 可以向 Sentry 添加面包屑并发送异常

可追踪以下异常：
- litellm.completion()——面向 100 多种 LLM 的补全（completion）
- litellm.acompletion()——异步版 completion()
- 流式的 completion() 与 acompletion() 调用

<Image img={require('../../img/sentry.png')} />


## 用法

### 设置 SENTRY_DSN 与回调

```python
import litellm, os
os.environ["SENTRY_DSN"] = "your-sentry-url"
litellm.failure_callback=["sentry"]
```

### 在 completion 中使用 Sentry 回调
```python
import litellm
from litellm import completion 

litellm.input_callback=["sentry"] # adds sentry breadcrumbing
litellm.failure_callback=["sentry"] # [OPTIONAL] if you want litellm to capture -> send exception to sentry

import os 
os.environ["SENTRY_DSN"] = "your-sentry-url"
os.environ["OPENAI_API_KEY"] = "your-openai-key"

# set bad key to trigger error 
api_key="bad-key"
response = completion(model="{{openai_small}}", messages=[{"role": "user", "content": "Hey!"}], stream=True, api_key=api_key)

print(response)
```

#### 采样率选项

- **SENTRY_API_SAMPLE_RATE**：控制有多大比例的错误会被发送到 Sentry
  - 取值在 0 到 1 之间（默认 1.0，即 100% 的错误）
  - 例如：0.5 发送 50% 的错误，0.1 发送 10% 的错误

- **SENTRY_API_TRACE_RATE**：控制性能监控中事务的采样比例
  - 取值在 0 到 1 之间（默认 1.0，即 100% 的事务）
  - 例如：0.5 追踪 50% 的事务，0.1 追踪 10% 的事务

这些选项适用于高流量应用：抽样一小部分错误与事务已足够了解情况，同时还能控制成本。

#### Sentry 环境
- **SENTRY_ENVIRONMENT**：为你的 Sentry 事件指定环境名（如 "production"、"staging"、"development"）
  - 便于在 Sentry 仪表板中按部署环境整理和过滤错误
  - 例如：`os.environ["SENTRY_ENVIRONMENT"] = "staging"`
  - 若未设置，Sentry 会默认使用 'production' 环境

## PII 与密钥清洗

默认情况下，LiteLLM 发送 Sentry 事件时关闭 `send_default_pii`，并在事件离开代理之前先行清洗，因此 Sentry 附加到异常上的帧局部变量永远不会携带凭据或用户身份

密钥一律会被移除。API 密钥（任何 `sk-` 值，无论出现在哪里）、虚拟密钥（virtual key）随请求而来的请求头（`Authorization`、`x-api-key`、`api-key`、`x-goog-api-key`、`x-litellm-api-key`）、主密钥、数据库 URL、令牌、cookie 以及密码，无论位于顶层变量、`general_settings` 这类嵌套字典，还是 `UserAPIKeyAuth(token='...')` 这类对象的 repr 里，读出来都是 `[Filtered]`

除非你主动开启，否则用户身份也会被移除。`user_id`、`user_email`、`end_user_id`、哈希后的虚拟密钥（`user_api_key_hash`）以及各 `user_api_key_*` 元数据字段，在上述三处同样读出 `[Filtered]`；事件中其他位置出现的任何邮箱形态的值或 64 字符十六进制密钥哈希也会被替换

当你希望 Sentry 显示错误属于哪个用户或密钥时，可设置 `SENTRY_SEND_DEFAULT_PII=true`。此时身份字段会放行，而密钥仍保持过滤

```shell
export SENTRY_SEND_DEFAULT_PII=true
```

## 从 Sentry 日志中隐去消息与响应内容 

设置 `litellm.turn_off_message_logging=True`，即可阻止消息与响应被记录到 Sentry，但请求元数据仍会记录。

如果你需要 Sentry 的其他选项，请[告诉我们](https://github.com/BerriAI/litellm/issues/new?assignees=&labels=enhancement&projects=&template=feature_request.yml&title=%5BFeature%5D%3A+)。

