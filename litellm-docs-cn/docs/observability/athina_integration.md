---
title: "LiteLLM Python SDK 的 Athina 日志记录"
sidebar_label: "Athina"
description: "通过 athina 回调把 LiteLLM 补全日志记录到 Athina（Python SDK），为评估添加元数据，或使用自托管的 Athina 服务器。"
---

import Image from '@theme/IdealImage';

# Athina


:::tip

本集成由社区维护，遇到 bug 请提交 issue
https://github.com/BerriAI/litellm

:::


[Athina](https://athina.ai/) 是一款面向 LLM 应用的评估框架与生产监控平台。Athina 致力于通过实时监控、细粒度分析与即插即用的评估来提升 AI 应用的性能与可靠性。

<Image img={require('../../img/athina_dashboard.png')} />

## 入门

使用 Athina 记录所有 LLM 提供商（OpenAI、Azure、Anthropic、Cohere、Replicate、PaLM）的请求。

LiteLLM 提供 `callbacks`，让你可以根据响应状态轻松记录数据。

## 使用回调

首先，在 [Athina 仪表板](https://app.athina.ai)注册并获取一个 API_KEY。

只需 1 行代码，即可通过 Athina **跨所有提供商**即时记录你的响应：

```python
litellm.success_callback = ["athina"]
```

### 完整代码

```python
from litellm import completion

## set env variables
os.environ["ATHINA_API_KEY"] = "your-athina-api-key"
os.environ["OPENAI_API_KEY"]= ""

# set callback
litellm.success_callback = ["athina"]

#openai call
response = completion(
  model="{{openai_small}}", 
  messages=[{"role": "user", "content": "Hi 👋 - i'm openai"}]
) 
```

## 通过 metadata 附带更多信息
你可以在 completion 中使用 `metadata` 字段向 Athina 发送一些额外信息。这对于发送与请求相关的元数据很有用，例如 customer_id、prompt_slug 或任何你想追踪的信息。

```python
#openai call with additional metadata
response = completion(
  model="{{openai_small}}",
  messages=[
    {"role": "user", "content": "Hi 👋 - i'm openai"}
  ],
  metadata={
    "environment": "staging",
    "prompt_slug": "my_prompt_slug/v1"
  }
)
```

以下是 metadata 中允许的字段、类型及说明：

* `environment: Optional[str]` - 应用运行所在的环境（如 production、staging 等）。适合按环境切分推理调用。
* `prompt_slug: Optional[str]` - 本次推理所用提示词的标识符。适合按提示词切分推理调用。
* `customer_id: Optional[str]` - 你的客户 ID。适合按客户切分推理调用。
* `customer_user_id: Optional[str]` - 终端用户 ID。适合按终端用户切分推理调用。
* `session_id: Optional[str]` - 会话或对话 ID。用于把多次推理归入同一会话或调用链。[了解更多](https://docs.athina.ai/logging/grouping_inferences)。
* `external_reference_id: Optional[str]` - 如果你想把内部标识符关联到记录在 Athina 的这条推理，可用此字段。
* `context: Optional[Union[dict, str]]` - 作为提示词信息来源的上下文。对 RAG 应用而言就是"检索到的"数据。上下文可以是字符串，也可以是对象（字典）。
* `expected_response: Optional[str]` - 用于评估比对的参考响应。适合按期望响应切分推理调用。
* `user_query: Optional[str]` - 用户的查询。对会话型应用来说就是用户的最后一条消息。
* `tags: Optional[list]` - 标签列表。适合按标签切分推理调用。
* `user_feedback: Optional[str]` - 终端用户的反馈。
* `model_options: Optional[dict]` - 模型选项字典。有助于了解模型行为如何影响你的终端用户。
* `custom_attributes: Optional[dict]` - 自定义属性字典。可用于补充这条推理的额外信息。

## 使用自托管的 Athina 部署

如果你使用的是自托管的 Athina 部署，需要把 `ATHINA_BASE_URL` 环境变量指向你的自托管部署地址。

```python
...
os.environ["ATHINA_BASE_URL"]= "http://localhost:9000"
...
```

## 支持与 Athina 团队交流

- [预约演示 👋](https://cal.com/shiv-athina/30min)
- [官网 💻](https://athina.ai/?utm_source=litellm&utm_medium=website)
- [文档 📖](https://docs.athina.ai/?utm_source=litellm&utm_medium=website)
- [演示视频 📺](https://www.loom.com/share/d9ef2c62e91b46769a39c42bb6669834?sid=711df413-0adb-4267-9708-5f29cef929e3)
- 我们的邮箱 ✉️：shiv@athina.ai, akshat@athina.ai, vivek@athina.ai
