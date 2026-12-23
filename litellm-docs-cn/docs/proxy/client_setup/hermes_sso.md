---
title: Hermes CLI 与 SSO
sidebar_label: SSO
---

# 通过 SSO 将 Hermes 接入 LiteLLM

Hermes 可以通过它的 [`key_cmd` 提供商设置](https://github.com/NousResearch/hermes-agent/blob/main/website/docs/integrations/providers.md#command-minted-credentials-key_cmd)调用 [`lite auth print-token`](../cli_sso.md#%E4%BB%8E%E5%85%B6%E4%BB%96%E5%B7%A5%E5%85%B7%E4%BD%BF%E7%94%A8%E5%87%AD%E6%8D%AE)。每位开发者各自登录 LiteLLM，Hermes 在需要凭据时再取得由此产生的令牌。

## 登录

安装 [`lite` CLI](../management_cli.md#%E5%BF%AB%E9%80%9F%E4%B8%8A%E6%89%8B)。管理员必须先配置好网关的 SSO 提供商和 [CLI 认证](../cli_sso.md#%E9%85%8D%E7%BD%AE)。网关必须支持[使用 PKCE 的浏览器登录](../cli_sso.md#%E4%BD%BF%E7%94%A8-pkce-%E8%BF%9B%E8%A1%8C%E6%B5%8F%E8%A7%88%E5%99%A8%E7%99%BB%E5%BD%95)，并且你的 Hermes 版本要支持自定义提供商上的 `key_cmd`。

```bash
lite --base-url https://litellm.example.com login --pkce
which lite
```

在浏览器中完成登录，并为你的请求选择团队。记下 `which lite` 打印的可执行文件绝对路径，下一步要用。

## 配置 Hermes

把下面这个提供商合并进 `~/.hermes/config.yaml`。替换网关 URL 和可执行文件路径，并把 `my-model` 换成你的 LiteLLM 用户与团队可用的模型：

```yaml title="~/.hermes/config.yaml"
providers:
  litellm:
    api: https://litellm.example.com/v1
    transport: chat_completions
    key_cmd: "/absolute/path/to/lite --base-url https://litellm.example.com auth print-token"

model:
  default: my-model
  provider: custom:litellm
```

登录与 `key_cmd` 使用同一个网关 URL，不带 `/v1`；提供商的 `api` URL 才包含 `/v1`。如果是从[虚拟密钥配置](https://docs.litellm.ai/docs/proxy/client_setup/hermes)改造而来，把 `key_env` 换成 `key_cmd`，并删除所有内联的 `api_key`。启动 Hermes 时不要传 `--api-key`：这个显式参数的优先级高于 `key_cmd`。

Hermes 会缓存该命令输出的令牌，并在需要时再次调用它。`lite auth print-token` 只把令牌写到 stdout，并使用 PKCE 登录保存的刷新令牌为其续期。请求会继承你的 LiteLLM 用户与团队权限、预算和模型访问权。

## 验证

用 `hermes` 开一个新会话，发送一条提示词，然后在 LiteLLM 管理界面（Admin UI）的 **Logs** 或 **Usage** 中查看你的用户、所选团队和模型。用你打算使用的模型测试工具调用。

如果 helper 提示登录已过期或不可用，请重新运行同一条 `lite --base-url https://litellm.example.com login --pkce` 命令。网关前提条件、令牌存储、续期与登出行为见 [CLI 认证](../cli_sso.md)。
