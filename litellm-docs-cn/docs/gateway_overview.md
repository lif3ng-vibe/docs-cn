---
keywords: [litellm proxy, ai gateway overview, llm gateway]
id: gateway_overview
title: LiteLLM AI 网关
sidebar_label: 概览
slug: /simple_proxy
description: LiteLLM AI 网关是一个自托管服务器，为你的应用提供面向 100+ LLM 提供商、MCP 工具与 A2A 智能体的统一 OpenAI 兼容端点。
---

import NavigationCards from '@site/src/components/NavigationCards';
import QuickStartBox from '@site/src/components/QuickStartBox';
import Image from '@theme/IdealImage';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import GitHubSourceCard from '@site/src/components/GitHubSourceCard';

# LiteLLM AI 网关

LiteLLM AI 网关是一个自托管服务器。它为你的应用提供面向 100+ LLM 提供商、MCP 工具与 A2A 智能体的统一 OpenAI 兼容端点。

你的应用把请求发给网关，网关把每个请求发给该模型的提供商，然后把响应以 OpenAI 格式回传给你的应用。只要客户端能用 OpenAI API，它就能用网关——你不需要改客户端代码。

<QuickStartBox variant="gateway" showTitle={false} heading="立即启动网关" source="gateway-overview">

命令跑完后，在浏览器打开 `http://localhost:4000/ui` 进入管理界面。每一步的做法见[快速上手](/docs/proxy/docker_quick_start)。

</QuickStartBox>

<GitHubSourceCard
  items={[
    {
      title: '网关源码',
      path: 'litellm/proxy',
      description: '查看 FastAPI 网关服务器、认证中间件与管理端点的实现。',
      href: 'https://github.com/BerriAI/litellm/tree/main/litellm/proxy',
    },
    {
      title: '入门 config.yaml',
      path: 'simple_config.yaml',
      description: '从仓库复制一份最小可用的代理 YAML 配置。',
      href: 'https://github.com/BerriAI/litellm/blob/main/litellm/proxy/example_config_yaml/simple_config.yaml',
    },
  ]}
/>

## 网关做什么

- **访问控制。** 给每个用户、团队与项目一把虚拟密钥。每把密钥有自己的模型、预算与速率限制。
- **花费追踪。** 网关记录每个请求的成本，你可以按密钥、团队、用户与标签查看花费。
- **可靠性。** 提供商出问题时，负载均衡、回退与重试会自动在部署之间迁移流量。
- **防护栏。** 对请求与响应应用内容过滤、PII 掩码与策略。
- **日志。** 把日志与指标发给 Langfuse、Datadog、OpenTelemetry、Prometheus 等工具。
- **管理界面。** 在浏览器里添加模型、签发密钥、查看花费与日志。
- **MCP 与智能体。** 同一个网关也提供 [MCP 工具](/docs/mcp)与 [A2A 智能体](/docs/a2a)的访问，使用同一批密钥与花费记录。

## 搭建网关

本节的页面按一次新部署的步骤组织，按下表顺序操作：

| 步骤 | 你要做的 | 从这里开始 |
|---|---|---|
| 1. 部署 | 用 Docker、Helm 或 Terraform 启动网关，连接 Postgres 数据库。 | [快速上手](/docs/proxy/docker_quick_start)、[生产部署](/docs/proxy/deploy) |
| 2. 添加模型与提供商 | 添加用户可调用的模型，需要时再添加 MCP 工具与智能体。 | [模型管理](/docs/proxy/model_management)、[提供商](/docs/providers) |
| 3. 接入客户端 | 在你的应用与编程工具里设置网关 URL 和虚拟密钥。 | [客户端配置](/docs/proxy/client_setup/overview) |
| 4. 配置认证 | 签发虚拟密钥，接入你的身份提供商实现单点登录。 | [虚拟密钥](/docs/proxy/virtual_keys)、[管理界面 SSO](/docs/proxy/admin_ui_sso) |
| 5. 追踪花费与设预算 | 把成本归属到团队与项目，设置预算与速率限制。 | [花费追踪](/docs/proxy/cost_tracking)、[预算](/docs/proxy/budgets) |

## 调用网关

网关启动后，用 OpenAI 客户端配上网关地址与虚拟密钥即可：

```python
import openai

client = openai.OpenAI(api_key="sk-your-virtual-key", base_url="http://localhost:4000")

response = client.chat.completions.create(
    model="{{openai_small}}",
    messages=[{"role": "user", "content": "Write a short poem"}],
)
print(response.choices[0].message.content)
```

## 管理界面

管理界面是网关的一部分，用它在浏览器里配置与监控网关：

<Tabs>
<TabItem value="models" label="模型" default>

从各提供商添加模型。表格展示每个模型输入与输出 token 的价格。

<Image img={require('../img/ui_tour_models.png')} dark={require('../img/ui_tour_models_dark.png')} alt="Models 页面，含 OpenAI、Anthropic 与 Google 的五个模型及各自的 token 价格" />

</TabItem>
<TabItem value="keys" label="虚拟密钥">

给每个应用或每个人一把虚拟密钥。每把密钥归属一个团队，带预算与模型清单。

<Image img={require('../img/ui_tour_keys.png')} dark={require('../img/ui_tour_keys_dark.png')} alt="Virtual Keys 页面，含五把密钥、各自归属的团队及预算内的花费" />

</TabItem>
<TabItem value="mcp" label="MCP 服务器">

添加 MCP 服务器。智能体经网关使用这些服务器的工具，用的还是同一批虚拟密钥。

<Image img={require('../img/ui_tour_mcp.png')} dark={require('../img/ui_tour_mcp_dark.png')} alt="MCP Servers 页面，含两个已连接的 MCP 服务器及其健康状态" />

</TabItem>
<TabItem value="guardrails" label="防护栏">

添加在请求到达模型前进行检查的防护栏，例如 PII 掩码。

<Image img={require('../img/ui_tour_guardrails.png')} dark={require('../img/ui_tour_guardrails_dark.png')} alt="Guardrails 页面，含一个 PII 掩码防护栏和一个有害内容防护栏" />

</TabItem>
<TabItem value="usage" label="用量">

查看所有团队、密钥与模型的花费、请求数与 token 数。

<Image img={require('../img/ui_tour_usage.png')} dark={require('../img/ui_tour_usage_dark.png')} alt="Usage 页面，含总花费、请求数、token 数与每日花费图表" />

</TabItem>
<TabItem value="logs" label="日志">

按成本、耗时、团队、密钥与模型查找每个请求。

<Image img={require('../img/ui_tour_logs.png')} dark={require('../img/ui_tour_logs_dark.png')} alt="Request Logs 页面，含请求表格、每个请求的成本及其所属团队与密钥" />

</TabItem>
</Tabs>

## 网关还是 Python SDK

当不止一个应用或人向 LLM 发请求时用网关；需要虚拟密钥、花费追踪、集中日志或防护栏时也用网关。如果你只从一个 Python 应用发请求，且不需要这些管控，用 [Python SDK](/docs/python_sdk) 即可。

## 下一步

<NavigationCards
columns={3}
items={[
{
title: "快速上手",
description: "约五分钟启动网关并发送第一个请求。",
to: "/docs/proxy/docker_quick_start",
},
{
title: "生产部署",
description: "用 Helm 或 Terraform 部署，并为数据库与 Redis 做容量规划。",
to: "/docs/proxy/deploy",
},
{
title: "客户端配置",
description: "把 Claude Code、Codex 等客户端接入网关。",
to: "/docs/proxy/client_setup/overview",
},
{
title: "MCP 网关",
description: "让智能体经统一端点访问 MCP 工具。",
to: "/docs/mcp",
},
{
title: "Agent 网关",
description: "经网关添加并调用 A2A 智能体。",
to: "/docs/a2a",
},
{
title: "企业版",
description: "面向生产部署的 SSO、审计日志与支持。",
to: "/docs/enterprise",
},
]}
/>
