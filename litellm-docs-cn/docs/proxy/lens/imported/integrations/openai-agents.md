---
title: "OpenAI Agents SDK"
description: "运行 OpenAI Agents SDK 示例，并将其智能体追踪记录发送到 LiteLLM Lens。"
slug: "/proxy/lens/integrations/openai-agents"
sidebar_label: "OpenAI Agents SDK"
custom_edit_url: "https://github.com/BerriAI/litellm-lens-example/edit/main/openai-agents/README.md"
mdx:
  format: md
---

<!-- Generated from BerriAI/litellm-lens-example/openai-agents/README.md at 44677814726e50c0a9231f7c57d55225b1c9ebdf. Edit the source README. -->

# OpenAI Agents SDK

想让你的编码智能体代劳配置，可以使用 [帮我完成配置](https://github.com/BerriAI/lens/blob/main/docs/setup-with-agent.md#connect-an-agent-to-lens-already-running)。它会保留你现有的模型连接，并在配置完成后验证一条真实的追踪记录。

通过本仓库中可直接运行的示例，将 OpenAI Agents SDK 的追踪记录发送到 [LiteLLM Lens](/docs/proxy/lens)。

## 前提条件

你需要先准备好 [Lens](https://github.com/BerriAI/lens/blob/main/deploy/lens/README.md)，既可以独立部署（搭配 ClickHouse），也可以连接 LiteLLM。在 **Agents > Connect agent** 中[获取追踪密钥（tracing key）并复制追踪端点](/docs/proxy/lens/first-trace#connect-your-agent)。提供商凭证要与该遥测密钥分开保管。示例既支持直接调用 OpenAI，也支持通过现有的 LiteLLM 网关调用。

安装 [uv](https://docs.astral.sh/uv/getting-started/installation/)。它会使用仓库内置的 Python 版本，并通过 uv 工作区解析各示例的依赖。

## 配置

如果是全新克隆的仓库：

```bash
git clone https://github.com/BerriAI/litellm-lens-example.git
cd litellm-lens-example/openai-agents
cp .env.direct.example .env
```

如果已经克隆过仓库，请在 `openai-agents/` 目录下执行后续命令。若直接调用提供商，请在 `.env` 中设置 `OPENAI_API_KEY` 与 `OPENAI_MODEL`，然后按下文说明设置 `LENS_URL` 和 `LENS_TRACING_KEY`，并保持 `LITELLM_GATEWAY_URL` 不设置。这样模型请求发往 OpenAI，遥测数据发往 Lens。

若通过网关调用，请改用 [.env.example](https://github.com/BerriAI/litellm-lens-example/blob/44677814726e50c0a9231f7c57d55225b1c9ebdf/openai-agents/.env.example)，并设置那三个 `LITELLM_*` 取值。这些示例会保留网关的请求尝试与花费关联行为。

| 变量                  | 值                                                                                                                                                                                                      |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `OPENAI_API_KEY`      | 直接调用时使用的提供商凭证                                                                                                                                                                              |
| `OPENAI_MODEL`        | 直接调用时使用的提供商模型名称                                                                                                                                                                          |
| `OPENAI_BASE_URL`     | 可选的 OpenAI 兼容提供商基础 URL，若该提供商要求则需包含 `/v1`                                                                                                                                          |
| `LITELLM_GATEWAY_URL` | 你的网关基础 URL，末尾不带斜杠或 `/v1`，例如 `http://localhost:4002`                                                                                                                                    |
| `LITELLM_API_KEY`     | 你的 LiteLLM 模型密钥                                                                                                                                                                                   |
| `LENS_URL`            | 从设置说明中复制 `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT`，去掉末尾的 `/v1/traces`。如果包含 `/lens-ingest` 则保留。例如 `http://localhost:4318` 或 `https://gateway.example/lens-ingest`                    |
| `LENS_TRACING_KEY`    | Lens 追踪设置中生成的专用追踪密钥                                                                                                                                                                       |
| `LITELLM_MODEL`       | 你的 LiteLLM 网关上已配置的模型别名                                                                                                                                                                     |

网关模板面向本地开发网关，部署时请替换其中的模型连接取值。各示例会在代码中自行配置追踪 exporter，并显式替换 SDK 默认的 OpenAI 追踪 exporter。它们会把追踪记录发送到 `LENS_URL/v1/traces`，并以追踪密钥作为 Bearer 令牌。

除非你打算向本地 [recorder](https://github.com/BerriAI/litellm-lens-example/blob/44677814726e50c0a9231f7c57d55225b1c9ebdf/recorder/AGENTS.md) 额外发送一份追踪副本，否则不要设置 `MOCK_LITELLM_GATEWAY_URL`。

## 运行示例

### 简单智能体

`research_agent` 会在 `research_workflow` 中回答一个问题。

```bash
uv run --env-file .env --package lens-openai-agents-simple simple/main.py
```

具体实现见 [simple/main.py](https://github.com/BerriAI/litellm-lens-example/blob/44677814726e50c0a9231f7c57d55225b1c9ebdf/openai-agents/simple/main.py)。

### 智能体集群

协调者通过 agents-as-tools 方式调用 `search_agent` 与 `writer_agent`。

```bash
uv run --env-file .env --package lens-openai-agents-swarm swarm/main.py
```

具体实现见 [swarm/main.py](https://github.com/BerriAI/litellm-lens-example/blob/44677814726e50c0a9231f7c57d55225b1c9ebdf/openai-agents/swarm/main.py)。

## 验证追踪记录

示例输出答案后，在你的独立版或嵌入式 Lens 界面中打开 **Lens > Traces** 并选中新生成的运行记录，找到 `research_workflow` 及其 `research_agent` span，查看其输入、输出和模型 span。对于集群示例，则查看上文描述的各专用智能体的活动；span 的具体布局取决于框架本身。

## 追踪的工作原理

OpenInference 会把 SDK 的智能体 span 和 Responses API span 导出到 Lens。配置了网关时，共享网关传输层会记录每一次实际的模型请求及其网关调用 ID，包括重试。

请求尝试与花费关联的细节见[共享网关传输层](https://github.com/BerriAI/litellm-lens-example/blob/44677814726e50c0a9231f7c57d55225b1c9ebdf/shared/README.md)。

## 故障排查

如果模型调用失败，请检查提供商密钥与模型名称；若走网关，则检查网关 URL、模型密钥和别名。如果答案正常输出但追踪记录缺失，请检查终端里的 exporter 报错，并确认用你的追踪密钥能够访问 Lens 摄取服务。模型调用成功并不代表追踪导出也成功了。

请使用支持 Responses API 的模型。集群示例还需要模型支持工具调用。
