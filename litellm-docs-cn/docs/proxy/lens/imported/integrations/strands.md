---
title: "Strands Agents"
description: "运行 Strands Agents 示例，并将其智能体追踪记录发送到 LiteLLM Lens。"
slug: "/proxy/lens/integrations/strands"
sidebar_label: "Strands Agents"
custom_edit_url: "https://github.com/BerriAI/litellm-lens-example/edit/main/strands/README.md"
mdx:
  format: md
---

<!-- Generated from BerriAI/litellm-lens-example/strands/README.md at 44677814726e50c0a9231f7c57d55225b1c9ebdf. Edit the source README. -->

# Strands Agents

想让你的编码智能体代劳配置，可以使用 [帮我完成配置](https://github.com/BerriAI/lens/blob/main/docs/setup-with-agent.md#connect-an-agent-to-lens-already-running)。它会保留你现有的模型连接，并在配置完成后验证一条真实的追踪记录。

通过本仓库中可直接运行的示例，将 Strands Agents 的追踪记录发送到 [LiteLLM Lens](/docs/proxy/lens)。

## 前提条件

你需要先[在 LiteLLM 旁安装 Lens](/docs/proxy/lens/deployment#configure-an-existing-proxy)，准备一个有模型访问权限的密钥，并配置好模型别名（model alias）。集群示例还需要一个支持工具调用的模型。在 **Agents > Connect agent** 中[获取追踪密钥（tracing key）并复制追踪端点](/docs/proxy/lens/first-trace#connect-your-agent)。如果你无权创建追踪密钥，请向管理员索取上述信息。

安装 [uv](https://docs.astral.sh/uv/getting-started/installation/)。它会使用仓库内置的 Python 版本，并通过 uv 工作区解析各示例的依赖。

## 配置

如果是全新克隆的仓库：

```bash
git clone https://github.com/BerriAI/litellm-lens-example.git
cd litellm-lens-example/strands
cp .env.example .env
```

如果已经克隆过仓库，请在 `strands/` 目录下执行后续命令。若 `.env` 尚不存在，先复制 [.env.example](https://github.com/BerriAI/litellm-lens-example/blob/44677814726e50c0a9231f7c57d55225b1c9ebdf/strands/.env.example) 为 `.env`，然后设置：

| 变量                  | 值                                                                                                                                                                                                      |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LITELLM_GATEWAY_URL` | 你的网关基础 URL，末尾不带斜杠或 `/v1`，例如 `http://localhost:4002`                                                                                                                                    |
| `LITELLM_API_KEY`     | 你的 LiteLLM 模型密钥                                                                                                                                                                                   |
| `LENS_URL`            | 从设置说明中复制 `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT`，去掉末尾的 `/v1/traces`。如果包含 `/lens-ingest` 则保留。例如 `http://localhost:4318` 或 `https://gateway.example/lens-ingest`                    |
| `LENS_TRACING_KEY`    | Lens 追踪设置中生成的专用追踪密钥                                                                                                                                                                       |
| `LITELLM_MODEL`       | 网关上已配置的模型别名                                                                                                                                                                                  |

仓库内置的取值面向本地开发网关，部署时请按你的环境替换。保留 `.env.example` 中的 exporter 设置即可，各示例会在代码中自行配置追踪 exporter。它们会把追踪记录发送到 `LENS_URL/v1/traces`，并以追踪密钥作为 Bearer 令牌。

除非你打算向本地 [recorder](https://github.com/BerriAI/litellm-lens-example/blob/44677814726e50c0a9231f7c57d55225b1c9ebdf/recorder/AGENTS.md) 额外发送一份追踪副本，否则不要设置 `MOCK_LITELLM_GATEWAY_URL`。

## 运行示例

### 简单智能体

`research_agent` 会回答一个问题。

```bash
uv run --env-file .env --package lens-strands-simple simple/main.py
```

具体实现见 [simple/main.py](https://github.com/BerriAI/litellm-lens-example/blob/44677814726e50c0a9231f7c57d55225b1c9ebdf/strands/simple/main.py)。

### 智能体集群

协调者把 `search_agent` 与 `writer_agent` 当作工具来调用。

```bash
uv run --env-file .env --package lens-strands-swarm swarm/main.py
```

具体实现见 [swarm/main.py](https://github.com/BerriAI/litellm-lens-example/blob/44677814726e50c0a9231f7c57d55225b1c9ebdf/strands/swarm/main.py)。

## 验证追踪记录

示例输出答案后，在网关上打开 **Lens > Traces** 并选中新生成的运行记录，找到与 `research_agent` 关联的那一次运行，查看其输入、输出和模型 span。对于集群示例，则查看上文描述的各专用智能体的活动；span 的具体布局取决于框架本身。

## 追踪的工作原理

Strands 会导出智能体、工具和模型 span。共享网关 HTTP 客户端会在模型 span 下记录请求尝试，包括流式响应和重试的网关调用 ID。

请求尝试与花费关联的细节见[共享网关传输层](https://github.com/BerriAI/litellm-lens-example/blob/44677814726e50c0a9231f7c57d55225b1c9ebdf/shared/README.md)。

可以用 `uv run --env-file .env --package lens-strands-simple validate_attempts.py retry` 或 `... response-loss` 针对真实网关验证重试和计费响应丢失。该驱动会把真实的 `httpx` transport 包裹在一个故障注入 transport 中，并以 `gateway_http_client(base_url, transport=...)` 的形式传入。重试场景会读取第一条真实计费响应，并将其替换为客户端侧的 HTTP 503，使 OpenAI 客户端重试一次，产生两个 `gateway.request` span 和两条花费记录。响应丢失场景会保留真实的状态码和响应头，但在计费响应体已被消费后让流失败，产生一次出错的尝试，其花费记录仍可结算。两种场景都不会改变网关或提供商的行为。

## 故障排查

如果模型调用失败，请检查网关 URL、密钥和模型别名。如果答案正常输出但追踪记录缺失，请检查终端里的 exporter 报错，并确认用你的追踪密钥能够访问 Lens 摄取服务。模型调用成功并不代表追踪导出也成功了。

当示例已经初始化过插桩之后，Strands 再初始化线程插桩时，可能出现 "Attempting to instrument while already instrumented" 警告。
