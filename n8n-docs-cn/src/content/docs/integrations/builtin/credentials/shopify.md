---
title: "Shopify 凭据"
---


Shopify 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Shopify 的身份验证。

这些凭据可用于以下节点的 Shopify 身份验证。

* [Shopify](/integrations/builtin/app-nodes/n8n-nodes-base-shopify/)
* [Shopify Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-shopifytrigger/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Access token（推荐）：用于私有应用/单店铺场景。普通管理员即可创建。
* OAuth2：用于公开应用。必须由 partner 账户创建。
* API key：已弃用。请改用 Access token。

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Shopify 的身份验证文档](https://shopify.dev/docs/apps/auth)。

## 使用 access token <a id="using-access-token"></a>

配置此凭据需要一个 [Shopify](https://shopify.com/) 管理员账户，以及：

* 你的 **Shop Subdomain**
* 一个 **Access Token**：创建 custom app 时生成。
* 一个 **APP Secret Key**：创建 custom app 时生成。

设置此凭据需要创建并安装一个 custom app：

1. 输入你的 **Shop Subdomain**。
   * 子域包含在 URL 中：`https://<subdomain>.myshopify.com`。例如，完整 URL 为 `https://n8n.myshopify.com` 时，Shop Subdomain 就是 `n8n`。
2. 在 Shopify 中，前往 **Admin > Settings >** [**Apps and sales channels**](https://admin.shopify.com/settings/apps)。
3. 选择 **Develop apps**。
4. 选择 **Create a custom app**。<br>

   <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>看不到这个选项？</strong></p><p>如果看不到这个选项，你的店铺很可能没有启用 custom app 开发。更多信息参见 <a href="#enable-custom-app-development">启用 custom app 开发</a>。</p></div>
5. 在弹窗中输入 **App name**。
6. 选择一个 **App developer**。App developer 可以是店铺所有者，也可以是任何拥有 **Develop apps** 权限的账户。
7. 选择 **Create app**。
8. 选择 **Select scopes**。在 **Admin API access scopes** 部分选择你的应用所需的 API scopes。
   * 要使用 [Shopify](/integrations/builtin/app-nodes/n8n-nodes-base-shopify/) 节点的全部功能，请添加 `read_orders`、`write_orders`、`read_products` 和 `write_products` scopes。
   * 关于可用 scopes 的更多信息，参见 [Shopify API Access Scopes](https://shopify.dev/docs/api/usage/access-scopes)。
9. 选择 **Save**。
10. 选择 **Install app**。
11. 在弹窗中选择 **Install app**。
12. 打开该应用的 **API Credentials** 部分。
13. 复制 **Admin API Access Token**，作为 **Access Token** 填入你的 n8n 凭据。
14. 复制 **API Secret Key**，作为 **APP Secret Key** 填入你的 n8n 凭据。

关于这些步骤的更多信息，参见 [Creating a custom app](https://help.shopify.com/en/manual/apps/app-types/custom-apps)和 [Generate access tokens for custom apps in the Shopify admin](https://shopify.dev/docs/apps/build/authentication-authorization/access-token-types/generate-app-access-tokens-admin)。

## 使用 OAuth2 <a id="using-oauth2"></a>

配置此凭据需要一个 [Shopify partner](https://www.shopify.com/partners) 账户，以及：

* 一个 **Client ID**：创建 custom app 时生成。
* 一个 **Client Secret**：创建 custom app 时生成。
* 你的 **Shop Subdomain**

设置此凭据需要创建并安装一个 custom app：

:::note
**Custom app 开发**

Shopify 为创建新应用提供了模板。下面的说明只涵盖设置 n8n 凭据所需的要素。关于构建应用和使用应用模板的更多信息，参见 Shopify 的 [Build dev docs](https://shopify.dev/docs/apps/build)。
:::

1. 打开你的 [Shopify Partner 控制台](https://partners.shopify.com/)。
2. 在左侧导航中选择 **Apps**。
3. 选择 **Create app**。
4. 在 **Use Shopify Partners** 部分输入一个 **App name**。
5. 选择 **Create app**。
6. 应用详情打开后，复制 **Client ID**，填入你的 n8n 凭据。
7. 复制 **Client Secret**，填入你的 n8n 凭据。
8. 在左侧菜单中选择 **Configuration**。
9. 在 n8n 中复制 **OAuth Redirect URL**，粘贴到 **URLs** 部分的 **Allowed redirection URL(s)** 中。
10. 在 **URLs** 部分为你的应用输入一个 **App URL**。这里填写的主机必须与 **Allowed redirection URL(s)** 的主机一致，比如你的 n8n 实例的基础 URL。
11. 选择 **Save and release**。
12. 在左侧菜单中选择 **Overview**。此时你可以选择把应用安装到你的某个店铺来 **Test your app**，或选择 **Choose distribution** 将其公开发布。
13. 在 n8n 中输入你安装该应用的店铺的 **Shop Subdomain**（无论是测试安装还是公开发布）。
    * 子域包含在 URL 中：`https://<subdomain>.myshopify.com`。例如，完整 URL 为 `https://n8n.myshopify.com` 时，Shop Subdomain 就是 `n8n`。

## 使用 API key <a id="using-api-key"></a>

:::caution
**功能可用性**

Shopify 不再生成带密码的 API key。请改用 [Access token](#using-access-token) 方式。
:::

配置此凭据需要：

* 一个 **API Key**
* 一个 **Password**
* 你的 **Shop Subdomain**：子域包含在 URL 中：`https://<subdomain>.myshopify.com`。例如，完整 URL 为 `https://n8n.myshopify.com` 时，Shop Subdomain 就是 `n8n`。
* *可选：*一个 **Shared Secret**

## 常见问题 <a id="common-issues"></a>

以下是设置 Shopify 凭据时的一些常见问题，以及解决或排查它们的步骤。

### 启用 custom app 开发 <a id="enable-custom-app-development"></a>

如果你看不到 **Create a custom app** 选项，说明还没有人为你的店铺启用 custom app 开发。

要启用 custom app 开发，你必须以店铺所有者或拥有 **Enable app development** 权限的用户身份登录：

1. 在 Shopify 中，前往 **Admin > Settings >** [**Apps and sales channels**](https://admin.shopify.com/settings/apps)。
2. 选择 **Develop apps**。
3. 选择 **Allow custom app development**。
4. 阅读显示的警告与说明，然后选择 **Allow custom app development**。

### Forbidden 凭据错误 <a id="forbidden-credentials-error"></a>

如果你在测试凭据时看到 **Couldn't connect with these settings / Forbidden - perhaps check your credentials** 警告，可能是应用的 [access scope](https://shopify.dev/docs/api/usage/access-scopes) 依赖问题。例如，`read_orders` scope 同时还需要 `read_products` scope。请检查你分配的 scopes 以及你要执行的操作。
