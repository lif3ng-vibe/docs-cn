---
title: "Baserow 凭据"
---


Baserow 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Baserow 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Baserow](/integrations/builtin/app-nodes/n8n-nodes-base-baserow/)

## 前置条件 <a id="prerequisites"></a>

在任意 Baserow 托管实例或自托管实例上创建一个 [Baserow](https://baserow.io/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Basic auth
* Token

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Baserow 的文档](https://baserow.io/docs/index)。

关于 API 本身的更多信息，参见 [Baserow 的自动生成 API 文档](https://baserow.io/api-docs)。

## 使用 basic auth <a id="using-basic-auth"></a>

要配置此凭据，你需要：

* 你的 Baserow **Host**
* 用于登录的 **Username** 和 **Password**

按以下步骤操作：

1. 输入 Baserow 实例的 **Host**：
   * Baserow 托管实例：保持 `https://api.baserow.io` 不变。
   * 自托管实例：设为你自托管实例的 API URL。
2. 输入 n8n 要使用的用户账户的 **Username**。
3. 输入该用户账户的 **Password**。

创建用户账户的相关信息参见 [Baserow 的 API Authentication 文档](https://baserow.io/docs/apis/rest-api#authentication)。

## 使用 token <a id="using-a-token"></a>

要配置 database token 凭据，你需要：

* 你的 Baserow **Host**
* 一个在 Baserow\.io 上创建的 **Database token**，登录时需要 **Username** 和 **Password**。

### 创建 database token <a id="creating-the-database-token"></a>

1. 在 [Baserow](https://baserow.io/login) 中用你的用户名和密码登录。
2. 点击左上角的工作区，选择 **My Settings**。
3. 在打开的页面中点击 **Database tokens**。
4. 点击 **Create token**。
5. 为 token 输入 **Name** 和 **Workspace**。
6. 点击 **Create token** 完成。

在 n8n 中创建凭据的步骤：

1. 输入 Baserow 实例的 **Host**：
   * Baserow 托管实例：保持 `https://api.baserow.io` 不变。
   * 自托管实例：设为你自托管实例的 API URL。
2. 输入你创建的 **Database Token**。
