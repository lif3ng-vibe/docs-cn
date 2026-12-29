---
title: "GitHub 凭据"
---


GitHub 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 GitHub 的身份验证。

这些凭据可用于以下节点的身份验证：

* [GitHub](/integrations/builtin/app-nodes/n8n-nodes-base-github/)
* [GitHub Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-githubtrigger/)
* [GitHub Document Loader](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-documentgithubloader/)：此节点不支持 OAuth。

## 前置条件 <a id="prerequisites"></a>

创建一个 [GitHub](https://github.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API access token：任何 GitHub 节点都可以使用这种方式。
* OAuth2：仅用于 [GitHub](/integrations/builtin/app-nodes/n8n-nodes-base-github/) 和 [GitHub Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-githubtrigger/) 节点；不要用于 [GitHub Document Loader](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-documentgithubloader/)。

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [GitHub 的 API 文档](https://docs.github.com/en/rest)。

## 使用 API access token <a id="using-api-access-token"></a>

要配置此凭据，你需要一个 [GitHub](https://github.com/) 账户。

设置该凭据共有两个步骤：

1. [生成 GitHub personal access token](#generate-personal-access-token)。
2. [设置凭据](#set-up-the-credential)。

详细说明见下文各节。

### 生成 personal access token <a id="generate-personal-access-token"></a>

:::note
**推荐的 access token 类型**

n8n 建议使用 personal access token (classic)。GitHub 的 fine-grained personal access token 允许你把访问范围限制到特定仓库和权限，但存在一些[限制](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens#fine-grained-personal-access-tokens-limitations)。
:::

生成你的 personal access token：

1. 如果还没有验证过，先用 GitHub 验证你的邮箱地址。更多信息参见 [Verifying your email address](https://docs.github.com/en/account-and-profile/setting-up-and-managing-your-personal-account-on-github/managing-email-preferences/verifying-your-email-address)。
2. 打开你的 GitHub 个人资料 [Settings](https://github.com/settings/profile)。
3. 在左侧导航中选择 [**Developer settings**](https://github.com/settings/apps)。
4. 在左侧导航的 **Personal access tokens** 下，选择 **Tokens (classic)**。
5. 选择 **Generate new token > Generate new token (classic)**。
6. 在 **Note** 字段中为 token 输入一个描述性名称，例如 `n8n integration`。
7. 为 token 选择想要的 **Expiration**，或选择 **No expiration**。
8. 为 token 选择 **Scopes**。对于大多数 n8n GitHub 节点，添加 `repo` scope。
   * 未分配任何 scope 的 token 只能访问公开信息。
   * 对于 [**GitHub Trigger 节点**](/integrations/builtin/trigger-nodes/n8n-nodes-base-githubtrigger/)，`repo` 包含仓库 webhook。如果要仅限于仓库 webhook 的访问，使用 `admin:repo_hook`；要创建组织 webhook，再添加 `admin:org_hook`。
9. 选择 **Generate token**。
10. 复制该 token。

更多信息参见 [Creating a personal access token (classic)](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens#creating-a-personal-access-token-classic)。GitHub scope 的更多信息参见 [Scopes for OAuth apps](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/scopes-for-oauth-apps#available-scopes)。

### 设置凭据 <a id="set-up-the-credential"></a>

然后，在你的 n8n 凭据中：

1. 如果你没有使用 GitHub Enterprise Server，不要修改 **GitHub server** URL。
   * 如果你使用的是 [GitHub Enterprise Server](https://docs.github.com/en/enterprise-server@3.9/admin/overview/about-github-enterprise-server)，把 **GitHub server** 更新为你服务器的 URL。
2. 输入你的 **User** 名称，与 GitHub 个人资料中显示的一致。
3. 输入你在上一步生成的 **Access Token**。

## 使用 OAuth2 <a id="using-oauth2"></a>

:::note
**n8n Cloud 用户注意事项**

n8n Cloud 用户无需提供连接详情。选择 **Connect my account** 即可通过浏览器完成连接。
:::

如果你是[自托管 n8n](/deploy/host-n8n/)，需要创建一个新的 GitHub [OAuth app](https://docs.github.com/en/apps/oauth-apps)：

1. 打开你的 GitHub 个人资料 [Settings](https://github.com/settings/profile)。
2. 在左侧导航中选择 [**Developer settings**](https://github.com/settings/apps)。
3. 在左侧导航中选择 **OAuth apps**。
4. 选择 **New OAuth App**。
   * 如果你之前没有创建过应用，看到的可能是 **Register a new application**。选择它即可。
5. 输入一个 **Application name**，例如 `n8n integration`。
6. 输入你的应用网站的 **Homepage URL**。
7. 如果愿意，可以添加可选的 **Application description**，GitHub 会把它展示给最终用户。
8. 从 n8n 中复制 **OAuth Redirect URL**，粘贴到 GitHub 的 **Authorization callback URL** 中。
9. 选择 **Register application**。
10. 复制此时生成的 **Client ID** 和 **Client Secret**，填入你的 n8n 凭据。

关于授权过程的更多信息，参见 [GitHub Authorizing OAuth apps 文档](https://docs.github.com/en/apps/oauth-apps/using-oauth-apps/authorizing-oauth-apps)。

