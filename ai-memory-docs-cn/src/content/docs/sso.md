---
title: "SSO / 企业身份"
description: "把 ai-memory 既有的 OIDC 支持集中成一篇，给 IT 安全政策要求集中身份（SSO）的团队回答「是否支持我们的 IdP」；不新增任何行为——`auth login oidc-device` 设备授权流程、access token 的两种用途与 OIDC 感知网关的部署形态。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/sso.md"
---


本页把 ai-memory 既有的 OIDC 支持集中到一个地方，给那些 IT 安全政策要求任何触碰工作站的工具都得先有集中身份（SSO）、然后才批准本地安装的团队。它不新增任何行为：这里的一切都已经存在于 [`docs/install.md`](/install/) 与 [`SECURITY.md`](https://github.com/akitaonrails/ai-memory/blob/main/SECURITY.md)。本页回答「它支持我们的 IdP 吗？」，而无需通读两者。

## 目前已支持的内容

`ai-memory auth login oidc-device` 对任何符合标准的 issuer（Keycloak、Okta、Entra ID 等）执行 OIDC 设备授权流程（device-authorization flow）：

```bash
ai-memory auth login oidc-device \
  --issuer "https://issuer.example.com/realms/team" \
  --client-id "ai-memory-cli"
```

得到的 access token 按开发者存储，用于两件事：

- **原生生命周期钩子（lifecycle hook）认证**：把编码会话事件上报给服务器的客户端侧钩子。
- **薄客户端（thin-client）HTTP 命令**（`status`、`search`、`read-page`、`write-page`、`backup`、`embed` 等），在未配置静态 `AI_MEMORY_AUTH_TOKEN` / `[auth].bearer_token` 时使用。两者都设置时，静态 bearer 认证优先。

完整命令参考与提供方（provider）配置说明见 [`docs/install.md`](/install/)（`auth login oidc-device` 一节）。

## 它不是什么

- 它**不是** ai-memory 服务器进程自身的登录门。服务器自己的 admin/root 授权模型，是 `SECURITY.md` 的「Authentication and administrative authorization」一节描述的静态 root bearer token / 数据库用户 token 阶梯。OIDC 向 CLI/钩子标识的是*人类开发者*；它不取代服务器侧的 admin 认证。
- 如果你用一个 OIDC 感知的网关或反向代理前置服务器，那个网关可以把被接受的 OIDC 身份翻译成 ai-memory 认得的认证（静态 bearer / 数据库用户 token）。ai-memory 自己不会为服务器 API 访问向你的 IdP 校验 OIDC token。
- OIDC/Keycloak 的 `sid`（session）声明描述的是身份提供方的登录会话，不是 ai-memory 为逐会话隔离（`[auto_scope]`）而跟踪的编码智能体会话。接线网关时，别把两者混为一谈。

## 要求 SSO 的环境的部署形态

1. 配置好你的 OIDC issuer 的设备授权流程（大多数企业 IdP 对 CLI 工具开箱即支持）。
2. 让每个开发者对着你的 issuer 跑一次 `ai-memory auth login oidc-device`。
3. 如果你还想把*服务器*的 HTTP/admin 面也放到你的 IdP 后面（不只是 CLI/钩子），就在它前面放一个 OIDC 感知的反向代理或网关，把被接受的身份翻译成 ai-memory 的静态 bearer / 数据库用户 token。`SECURITY.md` 有网络暴露指引；该设置的 TLS 终结一侧见 [`docs/https-via-proxy.md`](/https-via-proxy/)。

## 相关文档

- [`docs/install.md`](/install/)：完整的 `auth login oidc-device` 参考。
- [`SECURITY.md`](https://github.com/akitaonrails/ai-memory/blob/main/SECURITY.md)：服务器侧认证/授权模型。
- [`DATA_HANDLING.md`](https://github.com/akitaonrails/ai-memory/blob/main/DATA_HANDLING.md)：什么数据流向哪里。
