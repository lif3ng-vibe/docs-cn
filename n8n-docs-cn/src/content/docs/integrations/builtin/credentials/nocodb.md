---
title: "NocoDB 凭据"
---


NocoDB 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 NocoDB 的身份验证。

这些凭据可用于以下节点的身份验证：

* [NocoDB](/integrations/builtin/app-nodes/n8n-nodes-base-nocodb/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API token（推荐）
* User auth token

:::caution
**功能可用性**

NocoDB 在 v0.205.1 中弃用了 user auth token。请改用 [API token](#using-api-token)。
:::

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [NocoDB 的 API 文档](https://data-apis-v2.nocodb.com/)。

## 使用 API token <a id="using-api-token"></a>

要配置此凭据，你需要一个 [NocoDB](https://www.nocodb.com/) 实例，以及：

* 一个 **API Token**
* 你的数据库 **Host**

生成 API token 的步骤：

1. 登录 NocoDB，在左下角侧边栏选择 **User menu**。
2. 选择 **Account Settings**。
3. 打开 **Tokens** 标签页。
4. 选择 **Add new API token**。
5. 为 token 输入一个 **Name**，例如 `n8n integration`。
6. 选择 **Save**。
7. 复制 **API Token**，填入你的 n8n 凭据。
8. 在 n8n 凭据中输入你的 NocoDB 实例的 **Host**，例如 `http://localhost:8080`。

更详细的操作说明参见 NocoDB 的 [API Tokens 文档](https://docs.nocodb.com/account-settings/api-tokens/)。

## 使用 user auth token <a id="using-user-auth-token"></a>

在被 NocoDB 弃用之前，user auth token 是一种为快速试验 API 设计的临时 token，在本次会话内有效，直到用户登出或满 10 小时。

:::caution
**功能可用性**

NocoDB 在 v0.205.1 中弃用了 user auth token。请改用 [API token](#using-api-token)。
:::

要配置此凭据，你需要一个 [NocoDB](https://www.nocodb.com/) 实例，以及：

* 一个 **User Token**
* 你的数据库 **Host**

生成 user auth token 的步骤：

1. 登录 NocoDB，在左下角侧边栏选择 **User menu**。
2. 选择 **Copy Auth token**。
3. 把该 auth token 填入 n8n 的 **User Token**。
4. 输入你的 NocoDB 实例的 **Host**，例如 `http://localhost:8080`。

更多信息参见 NocoDB 的 [Auth Tokens 文档](https://docs.nocodb.com/account-settings/api-tokens/#auth-tokens)。
