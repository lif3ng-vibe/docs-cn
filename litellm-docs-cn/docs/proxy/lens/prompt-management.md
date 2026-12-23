---
title: 提示词管理
description: 在 Lens 中发布带类型定义的提示词，通过 LiteLLM 使用当前生效的版本，无需重新部署你的应用。
---

# Lens 中的提示词管理

使用 Lens 可以对提示词做版本管理，并在不重新部署应用的情况下更改应用所使用的修订版本。你的应用必须在运行时解析并使用这些提示词或配置。

:::note 预览版
提示词管理尚未包含在任何 LiteLLM 或 Lens 正式发布中。要试用它，请使用由 [LiteLLM PR #57389](https://github.com/BerriAI/litellm/pull/57389) 构建的 LiteLLM 网关和 Python SDK，以及由 [Lens PR #352](https://github.com/BerriAI/lens/pull/352) 构建的 Lens。{/* keep-version-note: No released versions include Prompt Management yet. */}
:::

请先将 [LiteLLM 网关连接到 Lens](./deployment/litellm.md)。你不需要追踪记录，也不需要关联 Agent。代理管理员（proxy admin）可以编辑、保存和提升提示词；代理管理员查看者（proxy admin viewer）可以查看它们。限定团队的开发者密钥可以通过 API 为自己所属的团队编辑和保存提示词。请选择一个应用的密钥可使用的网关模型。

## 创建提示词

以代理管理员身份登录网关仪表板。在 **Developer** 视图中打开 Lens，选择 **Prompt Management**，然后选择 **New prompt**。在本指南中输入 `card-status` 作为提示词名称。将 **Linked agent** 留空即可从零开始，也可以选择一个已观测到的 Agent 以使用其追踪上下文。选择持有运行时网关密钥的团队，然后选择 **Open editor**。

选择一个网关模型，并设置你的应用会用到的运行时参数。在 **Prompts** 下编辑 `system` 模板。例如：

```text
Tell {{customer_name}} the current status of their {{card_tier}} card. Use one sentence.
```

将 `customer_name` 声明为 `str`，将 `card_tier` 声明为取值为 `gold` 和 `standard` 的 `enum`。在本指南中，两个变量都保持必填。未使用的声明或未声明的变量都会阻止保存。其他类型还有 `int`、`float` 和 `bool`。可选变量在被省略时会渲染为空文本。在 **Prompt settings** 下，可以使用 **Output JSON schema** 为兼容的模型或框架保存一个 schema。

## 使用草稿助手编辑

选择一个 **Assistant model**，描述你想修改的内容，例如：“把 max tokens 设为 384，并让系统提示词要求提供最近一次状态更新。保留两个变量。”工具调用会在结构化编辑器旁显示修改前后的值。如果你关联了 Agent，可以让助手检查最近的追踪记录和发现，也可以在新草稿上使用 **Import detected system prompt**。助手不能保存或提升更改。

## 保存、提升与回滚

输入 **Version message** 并选择 **Save as v1**。保存会创建一个不可变的版本，但不会移动任何一个标签。选择 **staging**，选择 **Promote latest**，检查 diff，输入 **Deployment reason**，然后选择 **Confirm deployment**。如果该提示词需要审批，则改为选择 **Request approval**。由另一位既不是发布请求发起者、也不是该版本作者的代理管理员选择 **Approve release**。

先从 Python 验证 staging 版本，再为 **production** 重复提升操作。要提升另一个修订版本，在 **Versions** 下选中它，然后在修订版本头部选择相应操作。例如，在提升 v2 之后，选中 v1 并选择 **Roll back to v1**。再次检查 diff 并输入原因。**Deployment history** 会记录是谁在何时移动了标签、哪些版本发生了变化以及原因。

## 从 Python 验证 staging 版本

安装上文所述的预览版 LiteLLM Python SDK。将 `LITELLM_PROXY_API_BASE` 设为不带 `/v1` 的网关 URL，将 `LITELLM_PROXY_API_KEY` 设为提示词所属团队中的一个网关密钥。将下面的示例保存为 `verify_prompt.py` 并运行 `python verify_prompt.py`：

```python
import litellm

config = litellm.get_agent_config(name="card-status", label="staging", refresh=True)
variables = {"customer_name": "Sam", "card_tier": "gold"}
print(f"v{config.version}: {config.prompt('system').render(**variables)}")
```

将该示例提升到 staging 之后，如果你没有修改模板，应看到 `v1: Tell Sam the current status of their gold card. Use one sentence.`。这次获取在本地完成渲染，不会调用模型。如果收到 HTTP 404，请检查密钥所属的团队、提示词名称，以及 staging 标签是否处于生效状态。

## 通过网关使用生产环境提示词

提升到 production 之后，打开 **Use in code** 可以查看带有你的提示词名称和类型化变量的示例。沿用相同的网关 URL 和密钥。使用 `pip install openai` 安装 OpenAI SDK。这个示例会发起一次计费的模型请求并打印回复。

```python
import os

from openai import OpenAI

client = OpenAI(
    base_url=os.environ["LITELLM_PROXY_API_BASE"].rstrip("/") + "/v1",
    api_key=os.environ["LITELLM_PROXY_API_KEY"],
)
response = client.chat.completions.create(
    model="<GATEWAY_MODEL_ALIAS>",
    messages=[{"role": "user", "content": "Where is my card?"}],
    extra_body={
        "metadata": {
            "lens_prompt": "card-status",
            "lens_prompt_variables": {"customer_name": "Sam", "card_tier": "gold"},
        },
    },
)
print(response.choices[0].message.content)
```

将 `<GATEWAY_MODEL_ALIAS>` 替换为你网关中的一个模型别名。对于 `POST /v1/chat/completions`，LiteLLM 会为通过认证的团队解析该提示词的 production 修订版本。它会用已保存的模型替换请求中的模型，在前面插入渲染后的 system 消息，并应用所有已保存的参数和输出 schema。该密钥必须被授权使用已保存的模型。不要将 `metadata.lens_prompt` 与 `prompt_id` 组合使用。这条路径不会使用 Python SDK 的获取逻辑及其缓存。

### 网关缓存与发布生效

要为限定团队的请求启用网关缓存，请在 Lens 和每个网关 worker 上将 `LENS_PROMPT_REDIS_URL` 设置为同一个私有 Redis 数据库。每个受管理的请求会先检查 Redis 中的 generation 标记，再从内存或 Redis 读取解析后的配置。负载会缓存五秒，超过之后就需要刷新。同一个 worker 内，针对相同提示词和 generation 的并发冷请求会共享一次 Lens 获取。

在提升或回滚提交之后，Lens 会写入一个新标记。如果标记写入成功，任何已连接 worker 上的下一个请求都会看到新的 generation。如果写入失败，已有的新鲜条目会在五秒内过期。如果 Lens 不可达或返回服务器错误，网关可以使用当前 generation 的缓存修订版本，自最初获取起最多 60 秒。在提示词缺失或授权失败时，它绝不会回退到缓存。如果未配置 Redis 或网关无法读取标记，网关会直接读取 Lens。

## 从 Python 解析版本

使用 SDK 可以选择 staging、固定某个版本，或在网关对话补全路径之外的集成中渲染提示词。

查找默认使用网关密钥所属的团队。如果该密钥有权限，可以使用 `team="your-team-id"` 显式指定团队。省略 `label` 时选择 production。传入 `label="staging"` 可以测试已暂存的版本，传入 `version=2` 可以固定某个已保存的修订版本。在 HTTP 或传输失败后，捕获 `litellm.AgentConfigError` 以查看 `status_code` 和 `reason`。

SDK 会在应用进程内缓存成功的获取结果五秒，与网关缓存相互独立。在提升或回滚之后，使用 `refresh=True` 可以绕过仍新鲜的 SDK 缓存条目。默认 HTTP 超时为十秒，可以传入以秒为单位的 `timeout` 覆盖它。使用 `fallback=True` 可以选择在网络错误或 5xx 响应时返回最近一次成功的获取结果。只要仍在缓存中，即使超过了五秒的新鲜度窗口，它也依然可用。

```python
import litellm

config = litellm.get_agent_config(name="card-status")
variables = {"customer_name": "Sam", "card_tier": "gold"}
system_prompt = config.prompt("system").render(**variables)
print(config.model, config.version)
```

在异步代码中使用 `await litellm.aget_agent_config(name="card-status")`。SDK 会在返回渲染文本之前检查已声明的变量类型。请在请求或运行边界处解析，以便获取标签变化。对于以 Agent 为键的配置，请将 Agent 名称作为位置参数传入，而不是 `name`。

### LiteLLM 补全

将下面的代码加到前面的 production SDK 示例中。它会在一次计费的模型请求中应用已保存的提示词、模型和补全设置：

```python
import os

kwargs = config.completion_kwargs("system", **variables)
kwargs["messages"].append({"role": "user", "content": "Where is my card?"})
kwargs["model"] = f"openai/{kwargs['model']}"
response = litellm.completion(
    **kwargs, api_base=os.environ["LITELLM_PROXY_API_BASE"].rstrip("/") + "/v1",
    api_key=os.environ["LITELLM_PROXY_API_KEY"],
)
print(response.choices[0].message.content)
```

`openai/` 前缀告诉 SDK 使用网关的 OpenAI 兼容端点。当提示词保存了输出 schema 时，该辅助函数会把它作为 `response_format` 一并包含。请使用支持你已保存设置和 schema 的模型。

### LangGraph

使用相同的网关环境变量和预览版 LiteLLM SDK，安装 `langgraph`、`langchain-core` 和 `langchain-openai`。这个独立示例会构建一个单节点图并打印回复。它只应用已保存的模型和系统提示词：

```python
import os

import litellm
from langchain_openai import ChatOpenAI
from langgraph.graph import END, START, MessagesState, StateGraph


def answer(state: MessagesState):
    config = litellm.get_agent_config(name="card-status")
    system_messages = config.to_langchain_messages("system", customer_name="Sam", card_tier="gold")
    model = ChatOpenAI(
        model=config.model,
        base_url=os.environ["LITELLM_PROXY_API_BASE"].rstrip("/") + "/v1",
        api_key=os.environ["LITELLM_PROXY_API_KEY"],
    )
    return {"messages": [model.invoke([*system_messages, *state["messages"]])]}


builder = StateGraph(MessagesState)
builder.add_node("answer", answer)
builder.add_edge(START, "answer")
builder.add_edge("answer", END)
graph = builder.compile()
result = graph.invoke({"messages": [("user", "Where is my card?")]})
print(result["messages"][-1].content)
```

这个示例通过网关发送模型请求，而不是通过你进程中的 LiteLLM 补全 SDK。网关回调会观测到该模型请求。要想把图及其工具一起捕获，请使用 [LangGraph instrumentation](./imported/integrations/langgraph.md)，并把该运行的 OpenTelemetry 上下文传播到模型调用。

### Claude Agent SDK

使用相同的网关环境变量和预览版 LiteLLM SDK，安装 `claude-agent-sdk`。请使用一个支持 Anthropic Messages 端点的已保存网关模型。这个独立示例会为每次运行解析模型和系统提示词。它不会应用其他已保存的设置或输出 schema：

```python
import asyncio
import os

import litellm
from claude_agent_sdk import ClaudeAgentOptions, query


async def main():
    config = await litellm.aget_agent_config(name="card-status")
    options = ClaudeAgentOptions(
        model=config.model,
        system_prompt=config.prompt("system").render(customer_name="Sam", card_tier="gold"),
        env={
            "ANTHROPIC_BASE_URL": os.environ["LITELLM_PROXY_API_BASE"],
            "ANTHROPIC_AUTH_TOKEN": os.environ["LITELLM_PROXY_API_KEY"],
            "ANTHROPIC_CUSTOM_HEADERS": (
                f"x-litellm-lens-config-id: {config.id}\n"
                f"x-litellm-lens-config-version: {config.version}"
            ),
        },
    )
    async for message in query(prompt="Where is my card?", options=options):
        print(message)


asyncio.run(main())
```

## 检查某个请求由哪个修订版本服务

仅发送网关请求并不会启用追踪。对于网关应用路径或 Claude Agent SDK 示例，需要在网关上启用 Lens 回调。请求发出后，在 Lens 中打开 **Traces**，检查模型 span 中的 `lens.config.id` 和 `lens.config.version`。对于网关应用路径，提示词页面还会显示当前生效修订版本最后一次被使用的时间。

要从调用 `litellm.completion()` 的进程进行追踪，请将 `LENS_TRACING_KEY` 设为 [Lens 追踪配置](./first-trace.md)中的专用密钥。将 `LENS_URL` 设为 OTLP 追踪 URL（去掉末尾的 `/v1/traces`），并保留所有 `/lens-ingest` 前缀。在补全调用之前设置 `litellm.callbacks = ["lens"]`。该辅助函数已经包含 `config.metadata`，因此你不需要自定义请求头。这些关联字段只用于标识配置和修订版本，不会携带提示词内容或变量值。

作为模型消息发送的渲染后提示词，与其他任何请求遵循相同的日志设置。对于受监管的部署，请[启用消息脱敏](../logging.md#%E8%84%B1%E6%95%8F%E6%B6%88%E6%81%AF%E4%B8%8E%E5%93%8D%E5%BA%94%E5%86%85%E5%AE%B9)（设置 `litellm_settings.turn_off_message_logging: true`），并在运行生产网关时不要加 `--detailed_debug`。详细的调试日志可能包含完整的请求负载。
