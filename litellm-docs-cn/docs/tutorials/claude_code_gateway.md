---
title: Claude Code SSO
toc_max_heading_level: 2
description: 用 Claude apps 网关登录、Lite CLI SSO 或经 LiteLLM 使用 Claude 订阅的方式设置 Claude Code。
---

# Claude Code SSO

按需选择 [Claude apps 网关设置](#gateway-setup)、[Lite CLI SSO](#lite-cli-sso) 或[经网关使用 Claude 订阅](#claude-subscription)。

## Claude apps 网关设置 {#gateway-setup}

使用 [Claude apps 网关](https://code.claude.com/docs/en/claude-apps-gateway)的登录流程，由 LiteLLM 实现其网关协议。请求直接从 Claude Code 发到 LiteLLM，由 LiteLLM 负责提供商凭据以及用户与团队两级的使用量追踪。

参见[为没有 SCIM 的 SSO 用户设置月度额度](../proxy/identity_provisioning.md#set-monthly-allowances-for-sso-users-without-scim)，为这些会话选择个人或团队成员预算（无需签发虚拟密钥，也无需配置 SCIM）。

<span id="1-turn-the-gateway-on" />

**前提条件：** Claude Code **v2.1.195 或更高**，以及一个[已开启 Claude apps 网关](./claude_code_gateway_reference.md#1-turn-the-gateway-on)的 LiteLLM 网关。开发者可以通过网关的自定义 UI SSO 处理器或 SSO 提供商登录；两者都没有时，也可以用网关管理界面（Admin UI）的用户名密码登录 <SinceVersion v="1.114.0" />。网关 URL 请向管理员索取。

### 1. 配置 Claude Code {#3-point-claude-code-at-the-proxy}

在 Claude Code 的托管设置文件中加入以下内容：

```json title="managed-settings.json"
{
  "forceLoginMethod": "gateway",
  "forceLoginGatewayUrl": "https://litellm.internal.example.com/claude_code_gateway"
}
```

把主机名替换为你网关的内部主机名，URL 中的 `/claude_code_gateway` 保持不变。

| 平台 | 托管设置文件 |
|---|---|
| macOS | `/Library/Application Support/ClaudeCode/managed-settings.json` |
| Linux / WSL | `/etc/claude-code/managed-settings.json` |
| Windows | `C:\Program Files\ClaudeCode\managed-settings.json` |

这些设置必须放在托管文件里；放在 `~/.claude/settings.json` 中会被 Claude Code 直接忽略。

### 2. 登录 {#3-sign-in}

运行 `claude`，或在已有会话中输入 `/login`。信任你的网关，在浏览器里登录 LiteLLM，并核对终端中出现的验证码。之后 Claude Code 会显示 **Cloud gateway**。发一条提示词，然后到 LiteLLM 的 **Logs** 里查看。

想跳过团队选择、把花费归于单一团队，可让管理员[为网关登录设置默认团队](./claude_code_gateway_reference.md#set-a-default-team-for-gateway-sign-in)。

<span id="how-it-works" />
<span id="2-verify-from-the-command-line" />
<span id="session-lifetime-and-sign-out" />
<span id="4-push-managed-settings-from-the-proxy" />
<span id="5-telemetry" />
<span id="deployment-topologies" />
<span id="known-limits" />
<span id="related-docs" />

网络要求与部署选项见 [Claude 官方网关指南](https://code.claude.com/docs/en/claude-apps-gateway)。[LiteLLM 网关参考](./claude_code_gateway_reference.md)覆盖托管策略、会话生命周期与已知限制。

## Lite CLI SSO

通过你所在组织的 SSO 登录 LiteLLM；网关没有配置 SSO 提供商时，用你的 LiteLLM 用户名和密码登录。推理会使用网关的提供商凭据，费用记在你所在组织头上，不需要 Claude 订阅。

**前提条件：** [`lite` CLI](../proxy/management_cli.md)，以及一个[已配置 CLI SSO](../proxy/cli_sso.md#configuration) 的网关。

### 配置一次

把 base URL 替换为你网关的 URL。把 `claude_subscription` 设为 `false` 即选择由网关出资的推理（这也覆盖你此前用过订阅模式的情况）。

```bash
lite config set base_url https://litellm.example.com
lite config set pkce true
lite config set claude_subscription false
```

### 登录并启动

```bash
lite login      # 仅在尚未登录时需要；自动使用 PKCE
lite claude
```

在浏览器中登录 LiteLLM。若网关带自定义 UI SSO 处理器，请改跑 `lite login --no-pkce` 并输入终端中出现的验证码 <SinceVersion v="1.114.0" />，因为 PKCE 登录无法经该处理器完成。随后 `lite claude` 会用你的 LiteLLM 凭据启动 Claude Code。发一条提示词，然后到 LiteLLM 的 **Logs** 里查看。

## 经网关使用 Claude 订阅 {#claude-subscription}

经由 LiteLLM 用你自己的 Claude 订阅做推理。你的 claude.ai 登录状态会保持有效。

**前提条件：** [`lite` CLI](../proxy/management_cli.md)，以及一个已配置 [CLI 登录](../proxy/cli_sso.md#configuration)与 [Claude 订阅路由](./claude_code_max_subscription.md#step-1-configure-litellm-proxy)的网关。

### 配置一次

把 base URL 替换为你网关的 URL。

```bash
lite config set base_url https://litellm.example.com
lite config set pkce true
lite config set claude_subscription true
```

### 登录并启动

```bash
lite login      # 仅在尚未登录时需要；自动使用 PKCE
lite claude     # 保留你的 claude.ai 登录；无需任何旗标
```

只需确保在使用订阅模式之前，已从 Claude Code 设置中移除任何 `apiKeyHelper` 或静态 API 凭据。

`lite login` 会让你登录 LiteLLM。若网关带自定义 UI SSO 处理器，则需要改跑 `lite login --no-pkce` 并输入终端中出现的验证码 <SinceVersion v="1.114.0" />，因为 PKCE 登录无法经该处理器完成。Claude Code 有自己的订阅登录，因此若被要求登录 Claude 账号，你需要另行完成。发一条提示词，然后到 LiteLLM 的 **Logs** 里查看。
