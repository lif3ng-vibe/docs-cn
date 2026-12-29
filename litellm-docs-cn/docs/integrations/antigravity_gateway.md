---
title: "Antigravity：LiteLLM AI 网关"
description: 把 Antigravity CLI 接到 LiteLLM AI 网关上的 Gemini 模型，发送提示词，并在日志中核对按量计费用量。
---

# 经 LiteLLM AI 网关路由 Antigravity

<SinceVersion v="1.114.0" />

在你的 LiteLLM 网关上用 Gemini 模型跑一条 Antigravity 提示词。请求按量计费，不消耗 Google 订阅配额。

## 前置条件

安装 Antigravity（`agy`）与 [Lite CLI](../proxy/management_cli.md#quick-start)。准备一个 HTTPS 的 LiteLLM 网关，其上有一个你能访问的 [Gemini 模型](../proxy/model_management.md)，并启用基于数据库的请求日志。你还需要[CLI 登录](../proxy/cli_sso.md)，或一个能访问该模型的 [LiteLLM 虚拟密钥](../proxy/virtual_keys.md)。

## 1. 登录 LiteLLM

把示例中的地址换成你的网关 URL：

```bash
lite --base-url https://gateway.example.com login
```

在浏览器完成登录。终端会显示 **Choose an AI tool**（选择一个 AI 工具）。如果你用的是虚拟密钥（virtual key），直接跳到[使用虚拟密钥](#使用虚拟密钥)。

## 2. 把 Antigravity 接到网关

选择 **Antigravity**，再选 **Route through LiteLLM**（经 LiteLLM 路由）。Lite 会列出你的密钥可用的模型。选一个 Gemini 模型，即可让 `agy` 经网关启动。

![Lite CLI 选择 Route through LiteLLM 并打开 Gemini 模型选择器。](/img/antigravity/lite-gateway.gif)

## 3. 发送提示词

在 Antigravity 里粘贴这条提示词：

```text
Reply with ANTIGRAVITY-OK.
```

Antigravity 会显示网关模型的回复。

## 4. 在日志中查看结果

在 LiteLLM 仪表板中打开 **Logs**（日志），选中你这条提示词对应的请求。确认模型与你选择的 Gemini 模型一致。请求详情里会显示你 LiteLLM 密钥的 token 用量与消费。

## 使用虚拟密钥

在环境变量里设置 `LITELLM_PROXY_API_KEY`，把 URL 与模型别名换成你自己的，然后运行：

```bash
lite configure antigravity --auth gateway --gateway-url https://gateway.example.com \
  --model gemini-team -- --print "Reply with ANTIGRAVITY-OK."
```

Lite 会把虚拟密钥传给 Antigravity 进程，而不会写进任何 Antigravity 设置文件。该命令会打印模型的回复。可以用第 4 步验证这次请求。

## 后续步骤

如果 Lite 已保存配置，在新开的 Bash 或 Zsh 终端里直接运行 `agy` 即可复用。运行 `lite unconfigure antigravity` 可移除已保存的路由。想改用你已有的 Google 配额，参见[在 Antigravity 中使用你的 Google 订阅](https://docs.litellm.ai/docs/integrations/antigravity_subscription)。

本快速上手使用的是 [Google 企业网关模式](https://docs.cloud.google.com/gemini/enterprise/docs/ai-developer-tools/connect-enterprise-gateway)，不使用 Google 账号登录。
