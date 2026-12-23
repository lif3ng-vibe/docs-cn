---
title: MCP 访问
description: 管理团队与应用的 MCP 服务器与工具访问权限。
---

# MCP 访问

{/* keep-version-note */}

以[代理管理员](../access_control.md#%E5%85%A8%E5%B1%80%E4%BB%A3%E7%90%86%E8%A7%92%E8%89%B2)身份登录，并[注册你的 MCP（Model Context Protocol）服务器](../../mcp#%E6%B7%BB%E5%8A%A0%E4%BD%A0%E7%9A%84-mcp)。

## 为团队授权

打开 **Teams**，选择团队，然后打开 **Settings → Edit Settings**。在 **MCP Servers / Access Groups** 下勾选团队需要的服务器，关闭团队不得使用的工具，然后点击 **Save Changes**。

新建团队时，请使用 **Create Team → MCP Settings → Allowed MCP Servers**。

## 为应用授权

打开 **Virtual Keys → + Create New Key**，选择团队并为密钥命名。展开 **MCP Settings**，在 **Allowed MCP Servers** 下勾选该应用需要的服务器，关闭不需要的工具，然后点击 **Create Key**。生产环境的应用请改用[服务账号密钥](../service_accounts.md#%E7%94%A8%E6%B3%95)。

[![MCP Settings 中选中服务器并单独启用或禁用工具](../../../img/mcp_grant_key_tools.png)](../../../img/mcp_grant_key_tools.png "查看完整大图")

直接勾选服务器时，密钥和团队都必须允许该服务器。[访问组](../access_groups.md#4-%E5%B0%86%E8%AE%BF%E9%97%AE%E7%BB%84%E6%8C%82%E5%88%B0%E5%AF%86%E9%92%A5%E4%B8%8A)可以额外授予更多服务器。

默认情况下，未选择任何 MCP 服务器的密钥会继承其团队的访问权限。你也可以[要求每把密钥自行定义 MCP 访问权限](../../mcp_control#%E8%A6%81%E6%B1%82%E5%AF%86%E9%92%A5%E8%87%AA%E8%A1%8C%E5%AE%9A%E4%B9%89-mcp-%E8%AE%BF%E9%97%AE%E6%9D%83%E9%99%90)。

## 通过 IdP 管理访问

先[用 SCIM 同步团队并分配 MCP 权限](../../mcp_grant_access.md#%E9%80%9A%E8%BF%87-scim-%E9%A2%84%E9%85%8D%E7%9A%84%E5%9B%A2%E9%98%9F%E6%8E%88%E4%BA%88-mcp-%E8%AE%BF%E9%97%AE%E6%9D%83%E9%99%90)。应用可以通过 [JWT 密钥映射](../jwt_key_mapping.md)使用 IdP 令牌完成身份验证。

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
