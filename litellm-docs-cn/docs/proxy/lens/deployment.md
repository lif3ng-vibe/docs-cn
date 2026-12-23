---
title: "设置 Lens"
description: "将 Lens 接入你现有的 LiteLLM 网关，或在本地用 Docker 试用 Lens。"
slug: "/proxy/lens/deployment"
---

# 设置 Lens

先从[将 Lens 接入你的网关](./deployment/litellm.md)开始。之后，团队成员即可凭现有权限在 LiteLLM 仪表板中[查看 AI 用量与效率](https://docs.litellm.ai/docs/proxy/lens/company-usage)，或[改进某个 Agent](https://docs.litellm.ai/docs/proxy/lens/agent-development)。

Lens 以独立服务运行，数据存储在 ClickHouse 中。你的 Agent 可以继续使用现有的模型提供商。

## 各组件如何连接 {#architecture}

```mermaid
flowchart LR
  agent["Your agent"] -- "OTLP traces with a tracing key" --> lens
  agent -- "OTLP traces with a LiteLLM key" --> litellm
  subgraph infra["Your infrastructure"]
    lens["Lens<br/>UI, API, and background workers"] <--> clickhouse[("ClickHouse")]
    litellm["LiteLLM proxy and dashboard"] -- "forwarded traces, reads, and spend records" --> lens
  end
  user["Dashboard user"] --> litellm
  lens -- "selected trace content" --> provider["Analysis model provider"]
```

Agent 可以用追踪密钥（tracing key）把追踪记录直接发送给 Lens，也可以用各自的 LiteLLM 密钥经由一台已接入的 LiteLLM 网关发送。配置分析模型后，Lens 会把选定的追踪内容发给它们。Compose 文件、发布包和 Helm chart 各自都同时包含 Lens 与 ClickHouse。

## 选择你的起点 {#new-deployment}

| 你的起点 | 对应指南 |
| --- | --- |
| 在 LiteLLM 网关上使用 Lens | [将 Lens 接入你的网关](./deployment/litellm.md) |
| 在本地用 Docker 试用 Lens | [下载一份 Compose 文件并运行](./deployment/local.md) |
| 在服务器上用 Docker | [用 Docker Compose 与 HTTPS 部署](./deployment/server.md) |
| Kubernetes | [安装 Helm chart](./deployment/kubernetes.md) |

Docker 与 Helm 安装都包含 ClickHouse。若要用 ClickHouse Cloud 做存储，请参照[托管 ClickHouse](https://docs.litellm.ai/docs/proxy/lens/deployment/managed-clickhouse)。

接入网关后，Lens 会复用其用户、团队、SSO 与追踪权限。参见[访问控制](https://docs.litellm.ai/docs/proxy/lens/rbac)。

已经配置好了？[发送你的第一条追踪记录](./first-trace.md)。

## 记录编程 Agent 会话

按 [Claude Code、Codex 或 OpenCode](./coding-agents.md) 的配置操作，填入网关地址以及该 Agent 进行模型调用所用的密钥。执行一个任务，然后打开 **Traces** 查看对话与工具调用。

## 在 LiteLLM 中使用 Lens {#configure-an-existing-proxy}

网关管理员只需[接入 Lens](./deployment/litellm.md) 一次。之后，用户在侧边栏打开 **Lens**，沿用自己现有的会话即可。如果 Lens 已经在运行，就沿用它现有的地址、存储和凭据，不需要再装一份副本。

## 独立使用 Lens

下载 [Lens Compose 文件](https://github.com/BerriAI/lens/blob/main/deploy/lens/compose.yaml)并运行 `docker compose up --wait`。它会从已发布的镜像启动 Lens 与 ClickHouse。用生成的管理员令牌登录。这种模式既不需要 LiteLLM 网关，也不需要 PostgreSQL。

按照[快速上手](./deployment/local.md)操作。没有分析模型时，你也可以查看追踪记录；想让 Lens 用模型分析追踪记录时，再添加[分析模型](https://github.com/BerriAI/lens/blob/main/docs/analysis.md)。

## 检查首个结果 {#check-the-installation}

打开 Lens，按照[发送你的第一条追踪记录](./first-trace.md)操作。打开生成的这次运行，检查其中的内容。健康检查通过，说明服务已就绪；追踪记录成功入库，说明你的导出器（exporter）能正常发送数据，而你也能正常读到它。

如需编程 Agent（coding agent）帮忙，可以复制 [Lens 设置指南](https://github.com/BerriAI/lens/blob/main/docs/setup-with-agent.md) 中的 **Set it up for me** 提示词。它覆盖独立部署、接入已有网关以及连接 Agent 这几类场景。
