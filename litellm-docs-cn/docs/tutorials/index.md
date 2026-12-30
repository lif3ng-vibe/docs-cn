---
title: 教程
sidebar_label: 概览
keywords: [litellm learning paths, litellm tutorials, litellm cookbook]
---

import NavigationCards from '@site/src/components/NavigationCards';

**教程**是分步骤的实操指引，帮助你把 LiteLLM 与外部工具、框架和服务集成，或构建完整的端到端工作流。要先行配置 LiteLLM，请使用[网关快速上手](/docs/proxy/docker_quick_start)或 [SDK 快速上手](/docs/learn/sdk_quickstart)。

> 开始前不知如何选路径？参阅[学习 →](/docs/tutorials)

<NavigationCards
columns={1}
items={[
  {
    title: "LiteLLM Academy",
    description: "学习网关课程，跟着一个请求走完 LiteLLM 的全流程；或学习数据库课程，弄清每一张表与每一列的含义，以及新增它们时的变更。",
    ctaLabel: "选择一门课程",
    to: "https://www.litellm.ai/course",
  },
]}
/>

---

## 集成

<NavigationCards
columns={2}
items={[
  {
    icon: "🤖",
    title: "Agent SDK 与框架",
    description: "OpenAI Agents SDK、Claude Agent SDK、Google ADK、CopilotKit、Letta、LiveKit、Instructor。",
    to: "/docs/agent_sdks",
  },
  {
    icon: "🛠️",
    title: "AI 编码工具",
    description: "Claude Code、Cursor、GitHub Copilot、Gemini CLI、OpenCode、Qwen Code、OpenAI Codex。",
    to: "/docs/ai_tools",
  },
  {
    icon: "🐍",
    title: "Python SDK",
    description: "Gradio、回退机制、提供商专属参数。无需代理。",
    to: "/docs/tutorials/python_sdk",
  },
  {
    icon: "🔌",
    title: "提供商配置",
    description: "Azure OpenAI、HuggingFace、TogetherAI、本地模型等。",
    to: "/docs/tutorials/provider_tutorials",
  },
]}
/>

---

## 代理

<NavigationCards
columns={2}
items={[
  {
    icon: "👥",
    title: "代理：管理与访问",
    description: "用户与团队管理、SSO、SCIM 与路由规则。",
    to: "/docs/tutorials/proxy_admin_access",
  },
  {
    icon: "🛡️",
    title: "代理：功能与安全",
    description: "提示词缓存、透传 API、实时、防护栏与 PII 掩码。",
    to: "/docs/tutorials/proxy_features_safety",
  },
]}
/>

---

## 可观测性与评估

<NavigationCards
columns={2}
items={[
  {
    icon: "🔍",
    title: "可观测性与评估",
    description: "日志写入 Elasticsearch、基准测试与评估套件。",
    to: "/docs/tutorials/observability_evaluation",
  },
]}
/>
