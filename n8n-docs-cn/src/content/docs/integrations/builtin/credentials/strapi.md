---
title: "Strapi 凭据"
---


Strapi 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Strapi 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Strapi](/integrations/builtin/app-nodes/n8n-nodes-base-strapi/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Strapi](https://strapi.io/) 管理员账户，需满足：

* 能访问一个已有的 Strapi 项目。
* 该项目中至少有一个 collection type（集合类型）。
* 该 collection type 中已有已发布的数据。

更多信息参见 Strapi 开发者的 [Quick Start Guide](https://docs.strapi.io/dev-docs/quick-start)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API user account：需要一个具有相应内容权限的用户账户。
* API token：需要一个管理员账户。

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Strapi 的文档](https://docs.strapi.io/dev-docs/api/rest)。

## 使用 API user account <a id="using-api-user-account"></a>

配置此凭据需要：

* 一个用户 **Email**：必须是用户账户的，而不是管理员账户的。更详细的说明见下文。
* 一个用户 **Password**：必须是用户账户的，而不是管理员账户的。更详细的说明见下文。
* **URL**：使用你的 Strapi 服务器的公开 URL，即在 `./config/server.js` 中定义为 `url` 参数的值。Strapi 建议使用绝对 URL。
  * Strapi Cloud 项目使用你的 Cloud 项目 URL，例如：`https://my-strapi-project-name.strapiapp.com`
* **API Version**：选择调用要使用的 API 版本。可选值包括：
  * **Version 3**
  * **Version 4**

在 Strapi 中，配置分为两步：

1. [配置角色](#configure-a-role)。
2. [创建用户账户](#create-a-user-account)。

每个步骤的详细说明见下文。

### 配置角色 <a id="configure-a-role"></a>

要通过 API 访问，请在 **Settings > Users & Permissions Plugin** 中使用 Users & Permissions Plugin。

关于该插件的更多信息，参见 [Configuring Users & Permissions Plugin](https://docs.strapi.io/cms/features/users-permissions#admin-panel-configuration)。关于角色的更多信息，参见 [Configuring end-user roles](https://docs.strapi.io/cms/features/users-permissions#roles)。

对于 n8n 凭据，用户必须拥有一个在该 collection type 上授予其 API 权限的角色。对于该角色，你可以：

* 更新默认的 **Authenticated** 角色以包含这些权限，并把用户分配到该角色。更多信息参见 [Editing a role](https://docs.strapi.io/cms/features/users-permissions#editing-a-role)。
* 创建一个包含这些权限的新角色，并把用户分配到该角色。更多信息参见 [Creating a new role](https://docs.strapi.io/cms/features/users-permissions#creating-a-new-role)。

无论采用哪种方式，打开该角色后：

1. 进入 **Permissions** 部分。
2. 打开相关 collection type 的部分。
3. 选择该角色应拥有的 collection type 权限。可选值包括：
   * `create`（POST）
   * `find` 和 `findone`（GET）
   * `update`（PUT）
   * `delete`（DELETE）
4. 对所有相关的 collection type 重复上述操作。
5. 保存角色。

关于权限选项的更多信息，参见 [Endpoints](https://docs.strapi.io/dev-docs/api/rest#endpoints)。

### 创建用户账户 <a id="create-a-user-account"></a>

角色配置好后，创建一个最终用户账户并为其分配该角色：

1. 前往 **Content Manager > Collection Types > User**。
2. 选择 **Add new entry**。
3. 填写用户详情。n8n 凭据需要以下字段，不过你的 Strapi 项目可能还有更多自定义必填字段：
   * **Username**：所有 Strapi 用户都必填。
   * **Email**：在 Strapi 中填写，并用作 n8n 凭据中的 **Email**。
   * **Password**：在 Strapi 中填写，并用作 n8n 凭据中的 **Password**。
   * **Role**：选择你在上一步中设置的角色。

更多信息参见 [Managing end-user accounts](https://docs.strapi.io/cms/features/users-permissions#usage)。

## 使用 API token <a id="using-api-token"></a>

配置此凭据需要：

* 一个 **API Token**：在 **Settings > Global Settings > API Tokens** 中创建 API token。更多细节以及重新生成 API token 的信息，参见 Strapi 的 [Creating a new API token 文档](https://docs.strapi.io/cms/features/api-tokens#creating-a-new-api-token)。<br>

  <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>API tokens 权限</strong></p><p>如果你在 <strong>Global settings</strong> 中没有看到 <strong>API tokens</strong> 选项，说明你的账户没有 <strong>API tokens > Read</strong> 权限。</p></div>
* **URL**：使用你的 Strapi 服务器的公开 URL，即在 `./config/server.js` 中定义为 `url` 参数的值。Strapi 建议使用绝对 URL。
  * Strapi Cloud 项目使用你的 Cloud 项目 URL，例如：`https://my-strapi-project-name.strapiapp.com`
* **API Version**：选择调用要使用的 API 版本。可选值包括：
  * **Version 3**
  * **Version 4**
