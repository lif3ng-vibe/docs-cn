---
title: "发送你的第一条追踪记录"
description: "把 Connect agent 中的配置说明复制到你的编码 Agent 并打开第一条追踪记录，也可以用 Python 示例手动配置。"
slug: "/proxy/lens/first-trace"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 发送你的第一条追踪记录

把你的编码 Agent 连接到 Lens，并打开一次真实任务的追踪记录。以下步骤既适用于独立运行的 Lens，也适用于 LiteLLM 仪表板中的 Lens。

你需要一个正在运行的 Lens 服务。如果 Lens 还没有就绪，请先参照[部署 Lens](./deployment.md)。如果你要追踪的是自己的应用而非编码 Agent，可以参照 Python 示例[手动配置](#set-up-manually)。

## 1. 打开 Connect agent {#open-lens-home}

按你打算使用它的方式打开 Lens：

| 你的部署方式 | 打开 Lens 的位置 |
| --- | --- |
| 已接入 LiteLLM | 登录 LiteLLM，在侧边栏选择 **Lens**。 |
| 独立部署 | 打开 Lens URL 下的 `/ui/` 路径，使用 `LENS_ADMIN_TOKEN` 登录。 |

如果想留在 **Internal** 视图中，请按照[编码 Agent 说明](./coding-agents.md)为你的 Agent 完成配置，跑一个任务，然后[打开该会话](https://docs.litellm.ai/docs/proxy/lens/company-usage)。

下面的步骤使用 **Developer** 视图。新安装的 Lens 默认打开 Internal 视图，因此请先在顶栏选择 **Developer**，并关闭会隐藏 **Connect agent** 的 **Demo data**。然后打开 **Agents > Connect agent**。如果 **Traces** 为空，也可以在那里选择 **Connect agent**。Lens 会根据你的部署方式自动选择连接路径。

| 路径 | 适用场景 | Agent 使用的密钥 |
| --- | --- | --- |
| **经由 LiteLLM 网关** | 你的编码 Agent 的模型调用本来就走一个已接入 Lens 的 LiteLLM 网关，Agent 会把遥测数据发送到该网关。 | 沿用它已在使用的 LiteLLM 密钥，无需 Lens 追踪密钥。 |
| **独立 Lens** | 你的编码 Agent 不使用 LiteLLM，而是把遥测数据直接发送到 Lens。 | 一个专用的 Lens 追踪密钥。 |


## 2. 把说明复制到你的编码 Agent {#copy-the-instructions}

选择 **Claude Code**、**Codex** 或 **OpenCode**，点击复制按钮，再把说明粘贴到对应的编码 Agent 中。这些说明会为你的 Agent 配置追踪，并用它现有的模型连接跑一个任务。想先阅读内容，可以展开 **View full instructions**。每个 Agent 的配置方式与[编码 Agent 会话](./coding-agents.md)中的一致。

走网关路径时，按钮显示为 **Copy setup instructions**，说明中不包含密钥。在 LiteLLM 仪表板中，说明会带上你的网关地址；在独立 Lens 中，Agent 会自己找到它已在使用的网关地址。无论哪种方式，它都会复用自己的 LiteLLM 密钥。

走独立路径时，按钮显示为 **Copy instructions with new key**。Lens 会创建一个专用追踪密钥，并复制已包含该密钥和你的 Lens 地址的说明。这个密钥会留在你的编码 Agent 聊天记录中，因此请只把说明粘贴进你信任的 Agent。如果想复用现有密钥而不是新建一个，请选择 **Use an existing key**。如果按钮显示的是 **Copy setup instructions**，说明中不含密钥，Agent 会使用你环境中保存为 `LITELLM_TRACING_KEY` 的追踪密钥。如果无法创建密钥，请向你的 Lens 或网关管理员申请一个专用追踪密钥。

说明中写明的是这个 Lens 或网关的地址，例如本地快速上手场景下的 `http://localhost:4318`。运行在其他容器或其他机器上的 Agent 需要一个它自己能访问到的地址，而不是它自己的 `localhost`。

该集成会把你的输入提示词、Agent 的回复、它读取的文件，以及工具的参数和输出发送到 Lens。请只在你打算保留这些内容的 Lens 部署上使用它。

## 3. 打开追踪记录 {#view-your-first-trace}

如果配置说明要求重启，请先重启你的编码 Agent，再运行一个任务。在独立路径上，**See your trace** 会先显示 **Waiting for your agent's trace**，随后显示 **Trace received** 并附 **Open trace**。如果你复用了密钥，请在 **Select an existing tracing key** 下选中它，以便 Lens 匹配这次运行。在网关路径上，选择 **View agents** 并打开这次运行。

你应该能在该 Agent 的名称（例如 **claude-code**）下看到这次运行，其中包含你的提示词、模型调用和工具步骤。**Demo data** 展示的是示例数据；检查自己的追踪记录时请将其关闭。如果没有数据到达，参见[如果追踪记录没有出现](#troubleshooting)。

## 手动配置 {#set-up-manually}

走这条路径可以追踪你自己的应用。Python 示例需要 Python {{python_version}} 和一个模型密钥。它会发起一次模型调用，可能产生提供商侧的费用。对于构建在框架之上的 Agent，请使用对应的[框架指南](https://docs.litellm.ai/docs/proxy/lens/first-trace#connect-your-existing-agent)。要记录 Claude Code、Codex 或 OpenCode 会话，参见[编码 Agent 会话](./coding-agents.md)。

### 获取追踪密钥与端点 {#connect-your-agent}

在 **Agents > Connect agent** 中，依次选择 **Standalone Lens**、**Set up manually**，再选择 **Create tracing key**。如果按钮不可用，请向你的 Lens 或网关管理员申请一个专用追踪密钥。


把密钥复制到本地环境，并从 **Configure your project** 下的 `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` 复制完整的追踪端点。该端点以 `/v1/traces` 结尾；本地快速上手场景下为 `http://localhost:4318/v1/traces`。运行在其他容器或其他机器上的 Agent 需要一个它自己能访问到的地址，而不是它自己的 `localhost`。

追踪密钥只用于上传遥测数据，不会调用模型，也不能读取追踪记录。请将它与模型密钥、管理员令牌分开保管。

### 准备示例 {#send-your-first-trace}

在一个空的工作目录中创建 Python 环境，并安装追踪所需的依赖：

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install openai openinference-instrumentation-openai \
  opentelemetry-sdk opentelemetry-exporter-otlp-proto-http
```

在同一终端中设置上一步得到的端点和追踪密钥：

```sh
export OTEL_EXPORTER_OTLP_TRACES_ENDPOINT="YOUR_FULL_TRACE_ENDPOINT"
export LITELLM_TRACING_KEY="YOUR_LENS_TRACING_KEY"
```

替换这些占位符。如果端点带有 `/lens-ingest` 之类的路径前缀，请保留，并确保 `/v1/traces` 只出现一次。Python 进程必须能够访问该地址。

接下来选择你的模型连接方式：

<Tabs groupId="lens-model-connection" defaultValue="direct">
<TabItem value="direct" label="直连提供商">

本示例直接调用 OpenAI。使用你的 OpenAI API 密钥，以及该密钥可用的模型：

```sh
export OPENAI_API_KEY="YOUR_OPENAI_API_KEY"
export OPENAI_BASE_URL="https://api.openai.com/v1"
export LENS_EXAMPLE_MODEL="YOUR_OPENAI_MODEL"
```

如果使用其他 OpenAI 兼容的提供商，请改用它的 API 密钥、base URL 和模型名称。如果使用其他提供商的 API，请参照对应的[框架指南](https://docs.litellm.ai/docs/proxy/lens/first-trace#connect-your-existing-agent)。

</TabItem>
<TabItem value="gateway" label="通过 LiteLLM">

使用一个具备模型访问权限的 LiteLLM 密钥、网关的 OpenAI 兼容 base URL，以及 **Model Management** 中的某个模型别名（model alias）：

```sh
export OPENAI_API_KEY="YOUR_LITELLM_MODEL_KEY"
export OPENAI_BASE_URL="https://gateway.example.com/v1"
export LENS_EXAMPLE_MODEL="YOUR_LITELLM_MODEL_ALIAS"
```

把示例主机名替换成你自己的网关。这些值只用于模型调用，单独配置的追踪设置仍会把遥测数据发送到 Lens。

</TabItem>
</Tabs>

示例会记录提示词和响应文本，请使用一条可以存入 Lens 的测试提示词。

### 运行一次带追踪的调用

将下面的内容保存为 `first_trace.py`：

```python title="first_trace.py"
import os

from openai import OpenAI
from openinference.instrumentation.openai import OpenAIInstrumentor
from opentelemetry import trace
from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor

provider = TracerProvider(resource=Resource.create({"service.name": "lens-example"}))
provider.add_span_processor(BatchSpanProcessor(OTLPSpanExporter(
    endpoint=os.environ["OTEL_EXPORTER_OTLP_TRACES_ENDPOINT"],
    headers={"Authorization": f"Bearer {os.environ['LITELLM_TRACING_KEY']}"},
)))
trace.set_tracer_provider(provider)
OpenAIInstrumentor().instrument(tracer_provider=provider)

try:
    with trace.get_tracer("lens-example").start_as_current_span(
        "first_agent",
        attributes={"openinference.span.kind": "AGENT", "gen_ai.agent.name": "first_agent"},
    ) as span:
        prompt = "Explain an agent trace in one sentence."
        span.set_attribute("input.value", prompt)
        response = OpenAI().chat.completions.create(
            model=os.environ["LENS_EXAMPLE_MODEL"],
            messages=[{"role": "user", "content": prompt}],
            max_completion_tokens=128,
        )
        answer = response.choices[0].message.content or ""
        span.set_attribute("output.value", answer)
        print(answer)
        print(f"Trace ID: {span.get_span_context().trace_id:032x}")
finally:
    provider.shutdown()
```

在同一个终端中运行：

```sh
python first_trace.py
```

应该会输出一条响应和一个追踪 ID。请等待进程完全退出，确保导出器（exporter）把追踪记录发送完毕。

### 打开示例追踪记录 {#open-the-example-trace}

回到 Lens。在 **Developer** 视图中，在 Agent 下拉框中选择 **first_agent**（在你做出选择之前会显示 **All agents**）。Lens 会打开它的追踪记录。如果设置页面显示 **Check for traces**，请点击它。然后按示例打印的追踪 ID 打开对应的运行记录。

你应该能看到提示词、响应，以及一个子级模型 span。**Demo data** 展示的是示例数据；检查自己的追踪记录时请将其关闭。

示例没有使用工具，因此不会包含工具调用相关的 span。只有当 Lens 能把这次调用匹配到网关的花费记录时，才会显示成本；直连提供商的追踪记录不会从本示例中获得价格信息。

## 接入你已有的 Agent

保留 Agent 原有的模型连接，为它使用的框架添加埋点（instrumentation）。如果它已经配置了 OpenTelemetry tracer provider，就在该 provider 上添加或更新导出器。

| Agent 或框架 | 指南 |
| --- | --- |
| OpenAI Agents SDK | [接入 OpenAI Agents](./imported/integrations/openai-agents.md) |
| LangChain、LangGraph 或 DeepAgents | [LangChain](./imported/integrations/langchain.md)、[LangGraph](./imported/integrations/langgraph.md) 或 [DeepAgents](./imported/integrations/deepagents.md) |
| 已使用 OpenTelemetry 的应用 | [OpenTelemetry 示例](./imported/integrations/opentelemetry.md) |
| Claude Code 或 Codex 会话 | [编码 Agent 会话](./coding-agents.md) |
| 经由 LiteLLM 的其他框架 | [完整框架示例](./framework-examples.md) |

跑一个真实任务，然后打开对应的追踪记录，检查其输入、输出和预期步骤。追踪记录到达后，你可以[把运行保存到数据集](https://docs.litellm.ai/docs/proxy/lens/datasets)，或[用信号标记运行](https://docs.litellm.ai/docs/proxy/lens/alerts)。

## 如果追踪记录没有出现 {#troubleshooting}

| 现象 | 下一步操作 |
| --- | --- |
| 模型调用失败 | 检查模型密钥、base URL 和模型名称。这些设置与 Lens 无关。 |
| 导出器返回 `401` 或 `403` | 在 Lens 地址上使用专用的 Lens 追踪密钥；在网关地址上使用 LiteLLM 密钥。并确认该密钥处于启用状态且属于这个部署。 |
| 导出器无法建立连接 | 在运行 Agent 的那台机器上检查完整端点。Lens 部署在另一台机器上时，不要使用 `localhost`。 |
| 调用成功，但 Lens 里没有数据 | 检查导出器报错，关闭演示数据，并确认所选的 Agent 和时间范围。 |
| SDK 的调用出现在 Traces 中但不出现在 Agents 中 | 用 [`litellm.trace_agent("name")`](https://docs.litellm.ai/docs/proxy/lens/integrations/litellm-python-sdk) 包装这条流水线，把它的调用归入一个具名的 Agent 运行。 |
| 其他用户看不到这条追踪记录 | 检查追踪密钥的用户与团队范围，必要时请管理员核实访问权限。 |
| 框架产生的追踪记录缺少文本 | 如果打算保存提示词和响应文本，请启用该框架的内容捕获设置。 |

## 将运行关联到来源对话 {#link-a-run-to-its-source}

当一次运行由某个对话发起时（例如 Slack 线程、Teams 聊天，或你自己的机器人），请在该运行的根 Agent span 上设置以下属性。Lens 会在追踪记录顶部添加一个链接（例如 **Slack thread**），悬停即可看到标题。

| 属性 | 取值说明 |
| --- | --- |
| `agent.source.type` | 对话所在的位置：`slack`、`teams`、`discord`、`linear`、`github`、`jira` 或 `custom`。缺失或未知的值会按 `custom` 处理 |
| `agent.source.url` | 指向该对话的 `https://` 链接，例如 Slack 线程的永久链接。其他协议会被忽略 |
| `agent.source.title` | 悬停链接时显示的简短文字，例如线程的第一条消息。可选 |

![Lens 在追踪记录上显示一个 Slack 链接，点击后会打开你提问并得到回复的那个 Slack 线程。](/img/lens/trace-source-slack.png)

当链接位于对应应用自己的域名下时，类型会决定显示的名称，对 Slack、Linear、GitHub 和 Jira 还会决定显示的标志。`slack` 来源若带 `slack.com` 链接会显示 **Slack thread**；其他任何链接则显示其主机名。自己的机器人或未列出的场景请使用 `custom`。如果根 span 没有携带这些属性，Lens 会改用最早携带这些属性的 span。

```python
with tracer.start_as_current_span("research_agent") as span:
    span.set_attribute("agent.source.type", "slack")
    span.set_attribute("agent.source.url", "https://acme.slack.com/archives/C0123ABCD/p1759869540000100")
    span.set_attribute("agent.source.title", "Can you add me to the guestlist for the retro?")
    run_agent(task)
```

[追踪 API](./api.md#list-runs) 会以 `summary.source` 的形式返回来源信息，其中包含 `type`、`url` 和 `title`。
