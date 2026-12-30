---
title: MCP 访问
description: 管理团队与应用的 MCP 服务器与工具访问权限。
---

# MCP 访问

{/* keep-version-note */}

以[代理管理员](../access_control.md#全局代理角色)身份登录，并[注册你的 MCP（Model Context Protocol）服务器](../../mcp#添加你的-mcp)。

## 为团队授权

打开 **Teams**，选择团队，然后打开 **Settings → Edit Settings**。在 **MCP Servers / Access Groups** 下勾选团队需要的服务器，关闭团队不得使用的工具，然后点击 **Save Changes**。

新建团队时，请使用 **Create Team → MCP Settings → Allowed MCP Servers**。

## 为应用授权

打开 **Virtual Keys → + Create New Key**，选择团队并为密钥命名。展开 **MCP Settings**，在 **Allowed MCP Servers** 下勾选该应用需要的服务器，关闭不需要的工具，然后点击 **Create Key**。生产环境的应用请改用[服务账号密钥](../service_accounts.md#用法)。

[![MCP Settings 中选中服务器并单独启用或禁用工具](../../../img/mcp_grant_key_tools.png)](../../../img/mcp_grant_key_tools.png "查看完整大图")

直接勾选服务器时，密钥和团队都必须允许该服务器。[访问组](../access_groups.md#4-将访问组挂到密钥上)可以额外授予更多服务器。

默认情况下，未选择任何 MCP 服务器的密钥会继承其团队的访问权限。你也可以[要求每把密钥自行定义 MCP 访问权限](../../mcp_control#要求密钥自行定义-mcp-访问权限)。

## 通过 IdP 管理访问

先[用 SCIM 同步团队并分配 MCP 权限](../../mcp_grant_access.md#通过-scim-预配的团队授予-mcp-访问权限)。应用可以通过 [JWT 密钥映射](../jwt_key_mapping.md)使用 IdP 令牌完成身份验证。

## 测试访问

将 `LITELLM_PROXY_URL` 设为你的网关地址，`LITELLM_API_KEY` 设为该应用的静态 API 凭证或映射的 JWT，然后列出它允许的工具：

```bash
curl "$LITELLM_PROXY_URL/mcp-rest/tools/list" \
  -H "Authorization: Bearer $LITELLM_API_KEY"
```

核对返回的工具列表，然后[连接你的 MCP 客户端](../../mcp_usage)。

## 变更或移除访问

打开密钥的 **Settings → Edit Settings**，更新 **MCP Servers / Access Groups** 及其工具选择，然后保存。若要阻断该密钥的所有 MCP 访问，请选择 **No MCP Servers**。清空选择可能会恢复继承的访问权限。

[API 示例](../../mcp_grant_access) · [MCP 权限规则](../../mcp_control)
