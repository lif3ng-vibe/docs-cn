---
title: 用 Codex 与你的 ChatGPT 订阅实现自动路由
sidebar_label: 自动路由
description: 让 Codex 经由 LiteLLM 自动路由，同时每位开发者保留自己的 ChatGPT 登录，以虚拟密钥或 SSO 登录作为网关凭据。
---

# 用 Codex 与你的 ChatGPT 订阅实现自动路由

LiteLLM 的[自动路由](../proxy/auto_routing.md)可以为 Codex 的每一轮在多个 ChatGPT 模型之间做选择，同时每位开发者继续使用自己的 ChatGPT 订阅。这样每个请求都携带两份凭据：ChatGPT 登录放在 `Authorization` 中，由 Codex 持有并刷新，LiteLLM 仅在该请求中把它转发给 ChatGPT，不做存储；网关凭据放在 `x-litellm-api-key` 中，决定谁能使用代理、用量记在谁名下。它是一张虚拟密钥，或 SSO 登录得到的短期令牌。

两份凭据分别校验，因此可以来自不同的身份提供商，例如 ChatGPT 走 Google，LiteLLM 走 Okta。

## 前提条件

先完成[将你的 ChatGPT 订阅用于 Codex](https://docs.litellm.ai/docs/tutorials/openai_codex_byok)，让单个 `chatgpt/` 模型已经能在 Codex 中使用。本页假设运行的是 LiteLLM 代理 <SinceVersion v="1.109.0" />。

## 第 1 步：添加路由器

给每个 ChatGPT 模型一个独立的 `model_list` 条目，并把复杂度路由器放在它们前面。把下面的内容合并进代理的 `config.yaml`，然后重启代理：

```yaml title="config.yaml" keep-model-ids
model_list:
  - model_name: gpt-6-astra-autorouter
    litellm_params:
      model: auto_router/complexity_router
      complexity_router_config:
        classifier_type: heuristic
        classification_mode: user_turn
        context_compaction: false
        tiers:
          SIMPLE: gpt-6-luna
          MEDIUM: gpt-6-luna
          COMPLEX: gpt-6-astra
          REASONING: gpt-6-astra

  - model_name: gpt-6-luna
    litellm_params:
      model: chatgpt/gpt-6-luna
    model_info:
      mode: responses

  - model_name: gpt-6-astra
    litellm_params:
      model: chatgpt/gpt-6-astra
    model_info:
      mode: responses
```

`heuristic` 分类器在本地为每个请求打分，因此分类不会发起模型调用，ChatGPT 登录也只会发往 `chatgpt.com/backend-api/codex`。在每个使用该路由器的虚拟密钥上放行路由器名称。

:::warning 保持关闭上下文压缩

在路由器上设置 `context_compaction: false`。开启压缩时，每个被路由的请求都会以 `ChatGPT device-code login needs a human and cannot run inside a running event loop` 失败，因为压缩步骤查找模型详情时会忽略转发的登录。修复发布后再把压缩打开。

:::

## 第 2 步：把路由器加入 Codex 的模型目录

Codex 会在自己的模型目录中查找每个模型名。对认识的名称，它发送精简请求；对不认识的名称（例如路由器别名），它会在每个请求里附上全部工具定义。测试中这使每请求提示词从约 13.5k 涨到约 155k Token，首字延迟从约 0.8s 涨到约 5s，订阅额度也会消耗得快得多。

创建一个目录文件，代理服务的每个模型各占一条。路由器条目复制 Codex 自带的 `gpt-6-astra` 条目，改用新的 `slug`、`display_name` 和 `description`；Astra 和 Luna 条目原样复制。每条约有 40 个字段，大部分是 Codex 内置的提示词文本；`codex debug models --bundled` 会打印完整条目供复制。下面的示例只展示关键字段：

```json title="~/.codex/litellm_model_catalog.json" keep-model-ids
{
  "models": [
    {
      "slug": "gpt-6-astra-autorouter",
      "display_name": "GPT-6-Astra Auto Router",
      "description": "LiteLLM picks Luna or Astra for each turn.",
      "visibility": "list",
      "context_window": 272000,
      "use_responses_lite": true,
      "...": "every other field copied unchanged from the gpt-6-astra entry"
    },
    {
      "slug": "gpt-6-astra",
      "display_name": "GPT-6-Astra",
      "...": "copied unchanged"
    },
    {
      "slug": "gpt-6-luna",
      "display_name": "GPT-6-Luna",
      "...": "copied unchanged"
    }
  ]
}
```

`slug` 必须与代理上路由器的 `model_name` 一致。`/model` 选择器只列出这个文件里的条目，所以代理不提供的模型不要写进去。由于这些条目复制自 Codex 自带内容，升级 Codex 后要同步刷新。

接着让 Codex 指向该文件并选中路由器。两者都是顶层键，所以要放在 `~/.codex/config.toml` 第一个 `[table]` 小节之前；修改已有的 `model` 行，不要再加一行：

```toml title="~/.codex/config.toml"
model = "gpt-6-astra-autorouter"
model_catalog_json = "/Users/<you>/.codex/litellm_model_catalog.json"
```

请使用完整路径；当 Codex 以不同的 `HOME` 启动时，`~` 路径将无法解析。

如果不想维护目录文件，可以用 Codex 已认识的模型名命名路由器（例如 `gpt-6-astra`），并把真实模型挪到 `astra-upstream`、`luna-upstream` 这类内部名称上。这样 `gpt-6-astra` 的请求可能实际跑在 Luna 上，因此要看 **Logs** 中的模型列（而不是模型组）才能知道实际运行的模型。

## 第 3 步：选择网关凭据

虚拟密钥的用法见 [ChatGPT 订阅教程](https://docs.litellm.ai/docs/tutorials/openai_codex_byok#step-2-create-and-save-a-virtual-key)；把它保存到 `~/.codex/.env`，然后启动 `codex`。

采用 SSO 登录时，先在代理上配置 [SSO for the Admin UI](../proxy/admin_ui_sso.md)，再让每位开发者用 [`lite` CLI](../proxy/cli_sso.md) 登录。两种登录模式签发的是同一种令牌，默认有效期 24 小时：

```bash
export LITELLM_PROXY_URL=https://litellm.example.com
lite login --pkce      # 在浏览器中批准；print-token 可续期令牌
lite login --no-pkce   # 在浏览器中输入短码；每天需重新登录
```

使用 `--pkce` 时，批准前先确认 **Authorize CLI access** 页面显示的是你自己。`lite whoami` 可以查看当前登录身份。用 `lite codex --subscription` 启动 Codex，它会保留你的 ChatGPT 登录，并把 SSO 令牌放进 `x-litellm-api-key`。

如果你的 `lite` 版本没有 `--subscription`，可以自行导出令牌，并在不带后台服务器的情况下启动 Codex：

```bash
export LITELLM_API_KEY="$(lite auth print-token)" && [ -n "$LITELLM_API_KEY" ] && codex --no-daemon
```

`[ -n ... ]` 检查可避免 Codex 在密钥为空时启动。这套配置不要用普通的 `lite codex` 或 `lite configure codex`：两者都会把网关凭据放进 `Authorization`，从而顶掉 ChatGPT 登录。

## 第 4 步：验证路由

发送一个简短提示词和一个要求分步推理的提示词。在 LiteLLM 仪表板中打开 **Logs**。每个请求的模型组显示路由器名称，模型列显示实际运行的 ChatGPT 模型，元数据中带有路由决策（层级与原因）。使用 SSO 时，用户是你的 SSO 身份，密钥是一把 `cli-session` 密钥。

## Codex 的后台服务器

交互式 Codex 在一个共享的后台服务器上运行会话，`/status` 会显示 `Local background server`。模型请求由该服务器发出，它保留启动时的环境与配置，因此事后导出的密钥到不了它那里，之后对 `config.toml` 或目录文件的修改同样无效。

用 `codex --no-daemon` 启动 Codex 可以跳过后台服务器；或者在已带密钥的 shell 中重启它，密钥或配置变化后同样需要重启：

```bash
export LITELLM_API_KEY="$(lite auth print-token)" && [ -n "$LITELLM_API_KEY" ] && codex app-server daemon restart
```

重启会中断跑在服务器上的会话。对每天都会变化的 SSO 令牌来说，`--no-daemon` 更省事。`codex exec` 不使用该服务器，桌面应用则运行自己的服务器。

## 限制

网关凭据控制访问与归属，ChatGPT 登录决定使用谁的订阅。LiteLLM 不校验两者属于同一个人。

设置 `store_prompts_in_spend_logs: true` 时，存储的每个请求都包含其入站请求头。ChatGPT 的 `authorization` 头会存成 `REDACTED`，但 `chatgpt-account-id` 会原样保存。它标识 ChatGPT 工作区、无法调用 ChatGPT，但会与提示词存放在一起。

## 故障排查

| 问题 | 解决办法 |
|---|---|
| `LiteLLM Virtual Key expected ... This key has the structure of a JWT` | Codex 没有发送网关密钥，代理便把 `Authorization` 里的 ChatGPT 登录当作密钥读取。确认发送请求的进程里设置了 `LITELLM_API_KEY`，并参见[Codex 的后台服务器](#codexs-background-server)。 |
| 被路由的请求报 `ChatGPT device-code login needs a human` | 在路由器上设置 `context_compaction: false` 并重启代理。 |
| 提示词超过 100k Token | Codex 不认识该模型名。检查目录条目与 `model_catalog_json`，然后重启后台服务器或改用 `--no-daemon`。 |
| `lite auth print-token` 提示 `Not authenticated for this server` | 你的登录对应的是另一个代理，不是 `lite` 的默认值。传入 `--base-url`，或执行 `lite config set base_url <proxy-url>`。 |
| **Authorize CLI access** 页面显示的是 `default_user_id` | 浏览器以代理管理员身份登录着仪表板。拒绝授权，登出仪表板后重新登录，或改用 `lite login --no-pkce`。 |
| macOS 上每次 `lite login` 都要求输入密码 | 用 `security delete-generic-password -s litellm-cli -a credential` 删除旧的钥匙串条目，或设置 `LITELLM_CLI_DISABLE_KEYRING=1`。 |

## 相关页面

- [将你的 ChatGPT 订阅用于 Codex](https://docs.litellm.ai/docs/tutorials/openai_codex_byok)
- [自动路由](../proxy/auto_routing.md)
- [CLI 登录](../proxy/cli_sso.md)
- [搭配 Claude Code 与 Claude Desktop 使用 Auto Router](./claude_code_autorouter.md)
