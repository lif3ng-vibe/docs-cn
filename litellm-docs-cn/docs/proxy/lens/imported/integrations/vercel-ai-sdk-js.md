---
title: "Vercel AI SDK (TypeScript)"
description: "运行 Vercel AI SDK（TypeScript）示例，并将其智能体追踪记录发送到 LiteLLM Lens。"
slug: "/proxy/lens/integrations/vercel-ai-sdk-js"
sidebar_label: "Vercel AI SDK (TypeScript)"
custom_edit_url: "https://github.com/BerriAI/litellm-lens-example/edit/main/vercel-ai-sdk-js/README.md"
mdx:
  format: md
---

<!-- Generated from BerriAI/litellm-lens-example/vercel-ai-sdk-js/README.md at 44677814726e50c0a9231f7c57d55225b1c9ebdf. Edit the source README. -->

# Vercel AI SDK (TypeScript)

想让你的编码智能体代劳配置，可以使用 [帮我完成配置](https://github.com/BerriAI/lens/blob/main/docs/setup-with-agent.md#connect-an-agent-to-lens-already-running)。它会保留你现有的模型连接，并在配置完成后验证一条真实的追踪记录。

通过本仓库中可直接运行的示例，将 Vercel AI SDK（TypeScript）的追踪记录发送到 [LiteLLM Lens](/docs/proxy/lens)。

## 前提条件

你需要先[在 LiteLLM 旁安装 Lens](/docs/proxy/lens/deployment#configure-an-existing-proxy)，准备一个有模型访问权限的密钥，并配置好模型别名（model alias）。集群示例还需要一个支持工具调用的模型。在 **Agents > Connect agent** 中[获取追踪密钥（tracing key）并复制追踪端点](/docs/proxy/lens/first-trace#connect-your-agent)。如果你无权创建追踪密钥，请向管理员索取上述信息。

使用内置 TypeScript 支持的 Node.js 和 npm。请从仓库根目录安装依赖，以便共享的 npm 工作区可用。

## 配置

如果是全新克隆的仓库：

```bash
git clone https://github.com/BerriAI/litellm-lens-example.git
cd litellm-lens-example
npm install
cd vercel-ai-sdk-js
cp .env.example .env
```

如果已经克隆过仓库，请在 `vercel-ai-sdk-js/` 目录下执行后续命令。如果尚未安装工作区依赖，请先在仓库根目录运行 `npm install`。若 `.env` 尚不存在，先复制 [.env.example](https://github.com/BerriAI/litellm-lens-example/blob/44677814726e50c0a9231f7c57d55225b1c9ebdf/vercel-ai-sdk-js/.env.example) 为 `.env`，然后设置：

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

一次 `generateText` 调用会被追踪为 `research_agent`。

```bash
node --env-file=.env simple/main.ts
```

具体实现见 [simple/main.ts](https://github.com/BerriAI/litellm-lens-example/blob/44677814726e50c0a9231f7c57d55225b1c9ebdf/vercel-ai-sdk-js/simple/main.ts)。

### 智能体集群

协调者通过工具委派任务，这些工具分别以 `search_agent` 和 `writer_agent` 的身份运行 `generateText`。

```bash
node --env-file=.env swarm/main.ts
```

具体实现见 [swarm/main.ts](https://github.com/BerriAI/litellm-lens-example/blob/44677814726e50c0a9231f7c57d55225b1c9ebdf/vercel-ai-sdk-js/swarm/main.ts)。

## 验证追踪记录

示例输出答案后，在网关上打开 **Lens > Traces** 并选中新生成的运行记录，找到与 `research_agent` 关联的那一次运行，查看其输入、输出和模型 span。对于集群示例，则查看上文描述的各专用智能体的活动；span 的具体布局取决于框架本身。

## 追踪的工作原理

@ai-sdk/otel 集成会创建 OpenTelemetry span，再由 NodeSDK 导出到 Lens。示例会根据 functionId 为智能体 span 命名。共享的网关 fetch 会记录请求尝试和网关调用 ID。

请求尝试与花费关联的细节见[共享网关传输层](https://github.com/BerriAI/litellm-lens-example/blob/44677814726e50c0a9231f7c57d55225b1c9ebdf/shared/README.md)。

## 故障排查

如果模型调用失败，请检查网关 URL、密钥和模型别名。如果答案正常输出但追踪记录缺失，请检查终端里的 exporter 报错，并确认用你的追踪密钥能够访问 Lens 摄取服务。模型调用成功并不代表追踪导出也成功了。

## Transport 验证

在本目录下运行共享的 transport 回归测试：

```bash
npm test -w gateway-tracing
```

用以下命令验证真实网关的流式、重试和计费响应丢失：

```bash
node --env-file=.env validate-attempts.ts streaming
node --env-file=.env validate-attempts.ts retry
node --env-file=.env validate-attempts.ts response-loss
```

重试场景会把第一条真实计费响应替换为客户端侧的 HTTP 503。响应丢失场景会消费那条真实计费响应，然后让客户端流失败。两种场景都不会改变网关或提供商的行为。
