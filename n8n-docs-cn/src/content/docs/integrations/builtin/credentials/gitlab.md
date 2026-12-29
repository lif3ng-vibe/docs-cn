---
title: "GitLab 凭据"
---


GitLab 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 GitLab 的身份验证。

这些凭据可用于以下节点的身份验证：

* [GitLab](/integrations/builtin/app-nodes/n8n-nodes-base-gitlab/)
* [GitLab Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-gitlabtrigger/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API access token
* OAuth2（推荐）

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [GitLab 的 API 文档](https://docs.gitlab.com/ee/api/rest/)。

## 使用 API access token <a id="using-api-access-token"></a>

要配置此凭据，你需要一个 [GitLab](https://gitlab.com/) 账户，以及：

* 你的 **GitLab Server** 的 URL
* 一个 **Access Token**

设置该凭据的步骤：

1. 在 GitLab 中选择你的头像，然后选择 **Edit profile**。
2. 在左侧边栏中选择 **Access tokens**。
3. 选择 **Add new token**。
4. 为 token 输入一个 **Name**，例如 `n8n integration`。
5. 为 token 输入一个**过期日期**。如果不填，GitLab 会自动把过期日期设为当前日期之后的 365 天。
   * token 会在该过期日期的 UTC 午夜失效。
6. 选择想要的 **Scopes**。对于 [GitLab](/integrations/builtin/app-nodes/n8n-nodes-base-gitlab/) 节点，使用 `api` scope 即可轻松授予该节点全部功能所需的访问权限。或者，要为你想用的功能选择具体 scope，参见 [Personal access token scopes](https://docs.gitlab.com/ee/user/profile/personal_access_tokens.html#personal-access-token-scopes)。
7. 选择 **Create personal access token**。
8. 复制此时生成的 access token，作为 **Access Token** 填入你的 n8n 凭据。
9. 在你的 n8n 凭据中输入你的 **GitLab Server** 的 URL。

更多信息参见 GitLab 的 [Create a personal access token 文档](https://docs.gitlab.com/ee/user/profile/personal_access_tokens.html#create-a-personal-access-token)。

## 使用 OAuth2 <a id="using-oauth2"></a>

:::note
**n8n Cloud 用户注意事项**

n8n Cloud 用户无需提供连接详情。选择 **Connect my account** 即可通过浏览器完成连接。
:::

如果你是[自托管](/deploy/host-n8n/) n8n，你需要一个 [GitLab](https://gitlab.com/) 账户。然后创建一个新的 GitLab 应用：

1. 在 GitLab 中选择你的头像，然后选择 **Edit profile**。
2. 在左侧边栏中选择 **Applications**。
3. 选择 **Add new application**。
4. 为你的应用输入一个 **Name**，例如 `n8n integration`。
5. 在 n8n 中复制 **OAuth Redirect URL**，填入 GitLab 的 **Redirect URI** 中。
6. 选择想要的 **Scopes**。对于 [GitLab](/integrations/builtin/app-nodes/n8n-nodes-base-gitlab/) 节点，使用 `api` scope 即可轻松授予该节点全部功能所需的访问权限。或者，要为你想用的功能选择具体 scope，参见 [Personal access token scopes](https://docs.gitlab.com/ee/user/profile/personal_access_tokens.html#personal-access-token-scopes)。
7. 选择 **Save application**。
8. 复制 **Application ID**，作为 **Client ID** 填入你的 n8n 凭据。
9. 复制 **Secret**，作为 **Client Secret** 填入你的 n8n 凭据。

更多信息参见 GitLab 的 [Configure GitLab as an OAuth 2.0 authentication identity provider](https://docs.gitlab.com/ee/integration/oauth_provider.html) 文档。关于 OAuth2 和 GitLab 的更多信息，参见 [GitLab OAuth 2.0 identity provider API 文档](https://docs.gitlab.com/ee/api/oauth2.html)。

