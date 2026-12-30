---
keywords: [use ai subscriptions, ai subscriptions, coding agent subscriptions]
title: Claude、Codex、Copilot 与 Cursor 订阅
sidebar_label: AI 订阅
description: 通过 LiteLLM 使用你的 ChatGPT、Claude、GitHub Copilot 或 Cursor 订阅。选择你的订阅并按设置指南操作。
hide_table_of_contents: true
---

import SubscriptionCards from '@site/src/components/SubscriptionCards';

# 在 LiteLLM 中使用你的订阅 {#use-your-claude-codex-or-copilot-subscription}

保留你现有的编码客户端与套餐额度。LiteLLM 可用的控制项和请求日志取决于具体集成。

开始之前，你需要一个正在运行的 [LiteLLM 代理](./proxy/docker_quick_start.md)。

## 选择你的订阅

每位开发者连接自己的账号。

<SubscriptionCards
  items={[
    {
      title: 'ChatGPT / Codex',
      description: '在你的客户端中用 ChatGPT 登录。',
      listDescription: [
        '可访问你选用模型的 ChatGPT 账号',
        'Codex CLI、Codex 应用或 Pi',
      ],
      since: '1.109.0',
      ctaLabel: '配置 Codex',
      icon: '/img/integrations/openai.svg',
      to: 'https://docs.litellm.ai/docs/tutorials/openai_codex_byok',
    },
    {
      title: 'Claude',
      description: '在 Claude Code 中用 Claude 登录。',
      listDescription: [
        '包含 Claude Code 的 Claude Ultra 及其他套餐',
        '已安装 Claude Code',
      ],
      since: '1.81.14',
      ctaLabel: '配置 Claude',
      icon: '/img/integrations/anthropic.svg',
      to: '/docs/tutorials/claude_code_max_subscription',
    },
    {
      title: 'GitHub Copilot',
      description: '在 LiteLLM 仪表板中连接 GitHub。',
      listDescription: [
        '有 Copilot 访问权限的 GitHub 账号',
        'LiteLLM 仪表板访问权限',
        '一个连接到 LiteLLM 的应用',
      ],
      since: '1.108.0',
      ctaLabel: '配置 Copilot',
      icon: '/img/integrations/github-copilot.svg',
      to: '/docs/providers/github_copilot',
    },
    {
      title: 'Cursor CLI',
      since: '1.112.0',
      description: '在 CLI 中用 Cursor 登录。',
      listDescription: [
        '可访问模型的 Cursor 账号',
        '带 HTTP/1.1 agent transport 的 Cursor CLI',
        '已启用 Cursor CLI 中继的代理',
      ],
      ctaLabel: '配置 Cursor CLI',
      icon: '/img/integrations/cursor.svg',
      to: 'https://docs.litellm.ai/docs/tutorials/cursor_cli_subscription',
    },
  ]}
/>
