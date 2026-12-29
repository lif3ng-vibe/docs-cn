---
title: "Antigravity：Google 订阅"
description: 用你的 Google 订阅把 Antigravity CLI 接到 LiteLLM，运行一条提示词，并在 LiteLLM 密钥名下查看 token 用量。
---

# 在 Antigravity 中使用你的 Google 订阅

<SinceVersion v="1.114.0" />

通过 LiteLLM 运行一条 Antigravity 提示词，并在 **Logs**（日志）里查看它的 token 用量。请求由 Google Code Assist 在你的 Google 订阅下处理，LiteLLM 会把用量归到你对应的 LiteLLM 密钥名下。

## 前置条件

安装 Antigravity（`agy`）与 [Lite CLI](../proxy/management_cli.md#quick-start)。你需要一个带 Antigravity 订阅的 Google 账号，以及一个支持 Antigravity 订阅的 HTTPS LiteLLM 网关，且已启用 [CLI 登录](../proxy/cli_sso.md)和基于数据库的请求日志。没有需要打开的订阅开关。

## 1. 登录 LiteLLM

把示例中的地址换成你的网关 URL：

```bash
lite --base-url https://gateway.example.com login
```

在浏览器完成登录。终端会显示 **Choose an AI tool**（选择一个 AI 工具）。

## 2. 把 Antigravity 接到你的订阅

在工具选择器里选 **Antigravity**，再选 **Keep my Google subscription**（保留我的 Google 订阅）。Lite 会启动 `agy`。如果 Antigravity 要求登录，请使用持有订阅的那个 Google 账号。

![Lite CLI 选择 Antigravity，再选 Keep my Google subscription。](/img/antigravity/lite-subscription.gif)

## 3. 发送提示词

把这条提示词粘贴到 Antigravity：

```text
Reply with ANTIGRAVITY-OK.
```

Antigravity 会在终端里显示模型的回复。

## 4. 在日志中查看结果

在 LiteLLM 仪表板中打开 **Logs**（日志），选中你这条提示词对应的请求。打开详情即可看到模型、token 数和费用。这条记录会归到你对应的 LiteLLM 密钥名下。

![Logs 页面显示一条成功的 Antigravity 订阅请求。](/img/antigravity/subscription-log.png)

![请求的 Metrics 面板显示 token 数与估算费用。](/img/antigravity/subscription-metrics.png)

默认情况下，订阅请求即使记录了 token，费用也显示为 $0。截图中的网关把 `litellm_settings.price_subscriptions_at_api_rates` 设成了 `true`，在能取到价格的地方按 Gemini API 费率给出估算。要查看剩余的 Google 配额，运行 `agy usage`。

## 后续步骤

如果 Lite 保存了配置，在新开的 Bash 或 Zsh 终端里运行 `agy` 即可复用。在订阅会话进行期间，Lite 会在已保存的 PKCE 登录的网关密钥临近过期时自动续期。运行 `lite unconfigure antigravity` 可删除已保存的路由配置。

Lite 默认选择 Google Code Assist 的每日主机。要改用标准主机，请在启动 Lite 之前设置 `CLOUD_CODE_URL=https://cloudcode-pa.googleapis.com`。Lite 会把所选主机名放在 `x-litellm-code-assist-upstream` 里发送。网关只接受标准主机和每日主机，请求头缺失时使用标准主机。

本地转发器会通过 `x-litellm-api-key` 携带 LiteLLM 密钥，并保留 Antigravity 的 Google `Authorization` 请求头。LiteLLM 校验该 LiteLLM 密钥并把用量记在其名下；Google 校验 Google 凭证，LiteLLM 不会把 Google 账号与 LiteLLM 用户做匹配。LiteLLM 密钥既不会进入上游请求，也不会写进保存的 shell 配置。

要通过网关使用模型访问与按量计费，参见[经 LiteLLM AI 网关路由 Antigravity](./antigravity_gateway.md)。
