---
title: 用 Claude 订阅配合 Claude Code
sidebar_label: Claude Ultra 与其他订阅
description: 用你的 Claude 订阅把 Claude Code 接入 LiteLLM。配置代理、创建虚拟密钥、登录并验证用量。
---

# 用 Claude 订阅配合 Claude Code

通过 LiteLLM 发送 Claude Code 请求，可以使用 Claude Ultra，也可以使用任何包含 Claude Code 的 Claude 订阅。LiteLLM 会应用访问控制、预算与防护栏，并记录用量。Claude Code 会保留你的登录状态，并替你完成续期。

## 前置要求

- 已安装 [Claude Code](https://code.claude.com/docs/en/overview)，并持有 Claude 订阅。Team 与 Enterprise 成员使用管理员邀请的那个账号。
- 一个正在运行的 [LiteLLM 代理](../proxy/docker_quick_start.md) <SinceVersion v="1.81.14" />，带 PostgreSQL，用于虚拟密钥与日志。

## 第 1 步：配置代理 {#step-1-configure-litellm-proxy}

把下面这条条目加进代理的 `model_list`，然后重启代理。如果管理员已经配置过，可以跳过这一步。保留你已有的主密钥、数据库与其他设置。

```yaml title="config.yaml"
model_list:
  - model_name: "anthropic/*"
    litellm_params:
      model: "anthropic/*"
```

这个通配会路由你的套餐允许的任何 Claude 模型。保持该部署按原样配置，以便使用每位开发者的订阅登录。LiteLLM 会自动转发该登录。

## 第 2 步：创建虚拟密钥

在 `http://localhost:4000/ui` 打开你的代理仪表板（把 URL 替换为你代理的地址）。本地代理用 `admin` 和主密钥登录。进入 **Virtual Keys**，点击 **+ Create New Key**，填写 **Key Name**，并在 **Models** 下选择 **All anthropic models**。点击 **Create Key** 并复制密钥；它只显示一次。

对已有密钥，放行 `anthropic/*`。**Models** 留空则允许代理上的所有模型。

## 第 3 步：连接 Claude Code

如果你之前用的是 API 密钥认证，请从生效中的 [Claude Code 设置](https://code.claude.com/docs/en/settings)里移除 `apiKeyHelper` 以及 `env` 中的 `ANTHROPIC_AUTH_TOKEN` / `ANTHROPIC_API_KEY` 条目：包括 `~/.claude/settings.json` 与你项目的 `.claude/settings.json` 或 `.claude/settings.local.json`。

在你的项目目录下，清除 shell 覆盖项，设置代理的根 URL 与虚拟密钥，然后启动 Claude Code：

```bash
unset ANTHROPIC_AUTH_TOKEN ANTHROPIC_API_KEY ANTHROPIC_MODEL
export ANTHROPIC_BASE_URL="http://localhost:4000"
export ANTHROPIC_CUSTOM_HEADERS="x-litellm-api-key: Bearer sk-<your-litellm-virtual-key>"

claude
```

把 URL 替换为你代理的根地址（例如 `https://litellm.example.com`），并替换密钥。已有的其他自定义请求头按行保留即可。

选择 **Claude account with subscription**，并在需要时完成浏览器登录。如果浏览器没有打开，按 `c` 复制 URL；如果提示需要验证码，把验证码粘贴回终端。完成项目的 workspace 信任提示。已有的订阅登录可以保持登录状态。

用 `/model` 选择你的订阅支持的 Claude 模型。要显式指定默认模型，把 `ANTHROPIC_MODEL` 设为 Claude 模型 ID（例如 `{{anthropic_large}}`）。想对以后的终端也生效，把 `unset` 与 `export` 这几行加到 shell 配置文件（`~/.zshrc` 或 `~/.bashrc`）末尾。

## 第 4 步：验证请求

发送：**Reply with exactly Hello.**

你应该会收到一句问候。在仪表板中打开 **Logs**，在你的虚拟密钥名下找到这次成功的会话。打开它查看模型、Token 与成本。

### 确认订阅用量 {#seeing-which-requests-were-billed-to-a-seat}

用 **Credential: Client OAuth token** 过滤 **Logs** <SinceVersion v="1.105.0" />；Request Details 显示同样的取值。花费日志元数据会为订阅请求记录 `used_client_oauth_token=true`，为已配置凭据记录 `false`。走 API 时，用该过滤器并以 `YYYY-MM-DD HH:MM:SS` 格式的 UTC `start_date` / `end_date` 查询 `/spend/logs/ui`。

## 按用户连接

代理管理员也可以要求每位开发者先连接自己的 Claude Code 客户端，之后其订阅流量才会被转发。这样每个请求都需要该开发者的虚拟密钥、一张由 LiteLLM 签发的个人连接令牌，以及 Claude Code 发送的订阅登录。这需要有数据库支撑的代理。

以代理管理员身份打开 **Models + Endpoints** > **LLM Credentials**，为 Anthropic 添加一条凭据，并选择 **Claude Code per user**。名称只能包含字母、数字、下划线与连字符，凭据本身不存放 API 密钥或任何其他值。

每位开发者以内部用户身份登录仪表板，在 **Your connections** 下找到该凭据并点击 **Connect**。连接令牌只显示一次。通过 API 的等价调用是 `POST /credentials/{credential_name}/user_connection`，携带该开发者的虚拟密钥、请求体为空；它返回 `connection_token` 与 `base_path`。

用 `claude auth login` 登录，移除所有 API 密钥、认证令牌与 `apiKeyHelper` 覆盖项，然后把 Claude Code 指向该凭据的路由，两个请求头分两行设置。对名为 `personal` 的凭据：

```bash
unset ANTHROPIC_AUTH_TOKEN ANTHROPIC_API_KEY
export ANTHROPIC_BASE_URL="http://localhost:4000/anthropic/claude-code/personal"
export ANTHROPIC_CUSTOM_HEADERS="x-litellm-api-key: Bearer sk-<your-litellm-virtual-key>
x-litellm-claude-connection-token: <your-connection-token>"

claude
```

该路由只接受 `POST /v1/messages` 与 `POST /v1/messages/count_tokens`，并把它们转发给 Anthropic。连接令牌缺失、已撤销或属于其他用户的请求会得到 HTTP 403。`x-litellm-api-key` 中没有虚拟密钥、带 `x-api-key` 请求头、或没有订阅登录的请求会得到 HTTP 401。在 **Your connections** 下点击 **Disconnect** 会从下一个请求起撤销该令牌，再次 **Connect** 会签发新令牌。

## 限额与计费 {#attribution-and-cost}

你的 Claude 套餐决定模型访问与配额。网关侧的归属使用 LiteLLM 虚拟密钥的用户与团队，订阅成员关系则看 Claude 的管理控制台。

**即使请求走的是订阅，LiteLLM 也按 Anthropic API 目录价报告成本。** 这些金额可直接用于[预算](../proxy/virtual_keys.md)，单位为 API 等价美元。订阅请求由 Anthropic 通过你的套餐计费；要计算按 API 计费的花费，请从使用了已配置 API 凭据的那些行统计。

请让每位开发者用自己的订阅登录，并遵守 [Anthropic 的使用条款](https://code.claude.com/docs/en/legal-and-compliance)。Team 与 Enterprise 的管理仍在 Claude 的管理控制台；可用 [`forceLoginOrgUUID`](https://code.claude.com/docs/en/authentication#restrict-login-to-your-organization) 把 Claude Code 限定在你的组织内。

<details>
<summary>凭据与支持的路由</summary>

### 工作原理

`x-litellm-api-key` 用于向 LiteLLM 认证。Claude Code 在 `Authorization` 中提供它的订阅 OAuth 令牌；LiteLLM 会把它转发给直连的 `anthropic/` 部署，优先于任何已配置的 API 密钥，并加上所需的 OAuth beta 请求头。其他客户端请求头需要单独配置[请求头转发](../proxy/forward_client_headers.md)。

### 哪些请求会使用订阅令牌

订阅转发与凭据归属请使用 `/v1/messages` 或 `/v1/chat/completions` 上的直连 Anthropic 部署。Bedrock 与 Vertex AI 使用它们自己的凭据（提供商隔离自 <SinceVersion v="1.99.0" /> 起生效）。`/v1/messages/count_tokens` 使用已配置的凭据。`/anthropic` 透传路由在代理配置了 Anthropic 密钥时会使用该密钥；本指南的订阅配置请指向代理根路径。

### 凭据的存储、刷新与撤销

Claude Code 在本地保存并刷新它的登录。LiteLLM 只在当次请求转发每个调用方的令牌，并把凭据类型记录在花费日志中。用 `/logout` 登出；登录过期或被撤销时用 `/login` 续期。

要终止网关访问，请封锁或删除对应的 [LiteLLM 密钥](../proxy/virtual_keys.md)。要一并终止订阅访问，请登出 Claude Code，或让 Claude 管理员撤销该登录。

</details>

## 故障排查

| 问题 | 处理办法 |
|---|---|
| LiteLLM 拒绝密钥 | 检查 URL 与 `ANTHROPIC_CUSTOM_HEADERS` 中的 `x-litellm-api-key`。密钥被删除或不正确会返回 401。 |
| Anthropic 拒绝登录，或请求用了 API 密钥 | 检查 `/status`，移除 API 凭据覆盖项与 `apiKeyHelper`，然后执行 `/login`。确认使用的是直连 `anthropic/` 部署与代理根 URL。 |
| 找不到模型或没有访问权限 | 配置 `anthropic/*`，在密钥上放行 **All anthropic models**，并选择你的套餐支持的模型。 |
| LiteLLM 里没有出现请求 | 检查 `ANTHROPIC_BASE_URL`，然后从导出该变量的终端重启 Claude Code。 |
| 账号正常却收到 `429 No deployments available for selected model` | 让运维检查是否存在部署冷却；按[恢复步骤](https://docs.litellm.ai/docs/tutorials/claude_code_byok#model-is-unavailable-for-everyone-after-one-user-hits-their-limit)处理。 |

用你的 URL 与密钥检查网关认证与模型访问：

```bash
curl "http://localhost:4000/v1/models" \
  -H "x-litellm-api-key: Bearer sk-<your-litellm-virtual-key>"
```

返回 `200` 即确认网关认证通过，并列出可访问的模型。返回 `401` 则请换成一个有效的虚拟密钥。再用第 4 步的提示词与 Credential 过滤器确认订阅访问。

参见[配置视频](https://www.loom.com/share/2d069b9e3bcc4cecaa5eb27a72ba7b3c)、[订阅选项](../subscriptions.md)，或[通过 Lite CLI SSO 使用 Claude Code](https://docs.litellm.ai/docs/tutorials/claude_code_gateway#claude-subscription)。
