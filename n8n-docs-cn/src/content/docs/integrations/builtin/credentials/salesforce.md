---
title: "Salesforce 凭据"
---


Salesforce 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Salesforce 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Salesforce](/integrations/builtin/app-nodes/n8n-nodes-base-salesforce/)
* [Salesforce trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-salesforcetrigger/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* JWT
* OAuth2

:::note
**无人值守的集成请使用 JWT**

对于无人值守、或只是偶尔运行的工作流，请使用 JWT。JWT 不使用刷新令牌（refresh token），因此 Salesforce 对刷新令牌的 30 天闲置限制不适用于它。Salesforce 节点和 Salesforce Trigger 节点都支持 JWT。[**HTTP Request**](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) 节点也可以把 **Salesforce JWT API** 凭据用作预定义凭据类型。
:::

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Salesforce 的开发者文档](https://developer.salesforce.com/docs/atlas.en-us.sfdx_dev.meta/sfdx_dev/sfdx_dev_intro.htm)。

:::caution
**功能可用性**

Salesforce 正在弃用 Connected Apps，转而推荐 External Client Apps。退役时间表请查阅 Salesforce 自己的文档。两种方式都可以与 n8n 配合使用。如果你要创建新集成，请使用 External Client Apps。已有的 Connected Apps 会继续可用。
:::

## 使用 JWT <a id="using-jwt"></a>

配置此凭据需要一个 [Salesforce](https://www.salesforce.com/) 账户，以及：

* 你的 **Environment Type**（Production 或 Sandbox）
* 一个 **Client ID**：创建 external client app 或 connected app 时生成。
* 你的 Salesforce **Username**
* 一个自签名数字证书的 **Private Key**
* 你的 **My Domain URL**（可选）：如果你的 org 位于 Salesforce Spring '26 及之后的版本，则必填。

如果设置了 **My Domain URL**，n8n 会把它用作 JWT 受众（audience），并从该 URL 的令牌端点请求 access token，例如 `https://mycompany.my.salesforce.com/services/oauth2/token`。如果留空，n8n 会使用 **Environment Type** 对应的默认值：Production 为 `https://login.salesforce.com`，Sandbox 为 `https://test.salesforce.com`。Salesforce 的 Spring '26 版本已停止重定向这些默认主机名，因此如果你的 org 位于该版本或之后，没有 **My Domain URL** 时 JWT 身份验证会失败。

请输入完整 URL，例如 `https://mycompany.my.salesforce.com`；Sandbox 则为 `https://mycompany--uat.sandbox.my.salesforce.com`。要在 Salesforce 中找到它，前往 **Setup**，在 **Quick Find** 框中搜索 `My Domain`。

### 创建 External Client App（推荐） <a id="create-an-external-client-app-recommended"></a>

设置时，你需要先创建私钥和证书，然后创建 external client app：

1. 在 n8n 中选择连接的 **Environment Type**。从 **Production** 和 **Sandbox** 中选择最符合你环境的一项。
2. 输入你的 Salesforce **Username**。
3. 登录你在 Salesforce 中的 org。
4. 你需要一个由证书颁发机构签发的私钥和证书。可以使用你自己的密钥/证书，或用 OpenSSL 创建密钥和自签名数字证书。创建自己的密钥和证书的操作说明参见 Salesforce 的 [Create a Private Key and Self-Signed Digital Certificate 文档](https://developer.salesforce.com/docs/atlas.en-us.sfdx_dev.meta/sfdx_dev/sfdx_dev_auth_key_and_cert.htm)。
5. 在 Salesforce 的 **Setup** 中，在 Quick Find 框输入 `App Manager`，然后选择 **App Manager**。
6. 在 App Manager 页面上，选择 **New External Client App**。
7. 填写你的 external client app 必需的 **Basic Info**，包括 **Name** 和 **Contact Email address**。
8. 在 **API (Enable OAuth Settings)** 下，选择 **Enable OAuth**。
9. 在 **Callback URL** 框中添加回调 URL：`http://localhost:1717/OauthRedirect`（自托管时则为你自己的 n8n 实例 URL）。
10. 在 **OAuth Scopes** 部分选择以下 scopes：
    * **Full access (full)**
    * **Perform requests at any time (refresh\_token, offline\_access)**
11. 在 **Flow Enablement** 部分，选择 **Enable JWT Bearer Flow**。
12. 选择 **Upload Files**，上传包含你的数字证书的文件，例如 `server.crt`。
13. 在 **OAuth Policies** 下，确保以下设置**未勾选**：
    * **Require Secret for Web Server Flow**
    * **Require Secret for Refresh Token Flow**
    * **Require Proof Key for Code Exchange (PKCE) Extension for Supported Authorization Flows**
14. 选择 **Save**，然后 **Continue**。
15. 复制 **Consumer Key**，作为 **Client ID** 添加到你的 n8n 凭据中。
16. 把私钥文件的内容作为 **Private Key** 填入 n8n。
    * 使用 n8n 的多行编辑器。
    * 按 PEM 密钥的标准格式输入私钥：

      ```
      -----BEGIN PRIVATE KEY-----
      KEY DATA GOES HERE
      -----END PRIVATE KEY-----
      ```

更多信息参见 Salesforce 的 [External Client App Basics](https://help.salesforce.com/s/articleView?id=sf.external_client_app_about.htm\&type=5) 文档。

### 创建 Connected App（旧版） <a id="create-a-connected-app-legacy"></a>

:::caution
**功能可用性**

Salesforce 正在弃用 Connected Apps，转而推荐 External Client Apps。退役时间表请查阅 Salesforce 自己的文档。新集成请改用 External Client Apps。
:::

设置时，你需要先创建私钥和证书，然后创建 connected app：

1. 在 n8n 中选择连接的 **Environment Type**。从 **Production** 和 **Sandbox** 中选择最符合你环境的一项。
2. 输入你的 Salesforce **Username**。
3. 登录你在 Salesforce 中的 org。
4. 你需要一个由证书颁发机构签发的私钥和证书。可以使用你自己的密钥/证书，或用 OpenSSL 创建密钥和自签名数字证书。创建自己的密钥和证书的操作说明参见 Salesforce 的 [Create a Private Key and Self-Signed Digital Certificate 文档](https://developer.salesforce.com/docs/atlas.en-us.sfdx_dev.meta/sfdx_dev/sfdx_dev_auth_key_and_cert.htm)。
5. 在 Salesforce 的 **Setup** 中，在 Quick Find 框输入 `App Manager`，然后选择 **App Manager**。
6. 在 App Manager 页面上，选择 **New Connected App**。
7. 填写你的 connected app 必需的 **Basic Info**，包括 **Name** 和 **Contact Email address**。更多信息参见 Salesforce 的 [Configure Basic Connected App Settings](https://help.salesforce.com/s/articleView?id=sf.connected_app_create_basics.htm\&type=5) 文档。
8. 勾选 **Enable OAuth Settings**。
9. **Callback URL** 填入 `http://localhost:1717/OauthRedirect`。
10. 勾选 **Use digital signatures**。
11. 选择 **Choose File**，上传包含你的数字证书的文件，例如 `server.crt`。
12. 添加以下 **OAuth scopes**：
    * **Full access (full)**
    * **Perform requests at any time (refresh\_token, offline\_access)**
13. 选择 **Save**，然后 **Continue**。此时应会打开 **Manage Connected Apps** 页面，定位到你刚创建的应用。
14. 在 **API (Enable OAuth Settings)** 部分，选择 **Manage Consumer Details**。
15. 复制 **Consumer Key**，作为 **Client ID** 添加到你的 n8n 凭据中。
16. 把私钥文件的内容作为 **Private Key** 填入 n8n。
    * 使用 n8n 的多行编辑器。
    * 按 PEM 密钥的标准格式输入私钥：

      ```
      -----BEGIN PRIVATE KEY-----
      KEY DATA GOES HERE
      -----END PRIVATE KEY-----
      ```

以上是 n8n 侧所需的步骤。Salesforce 还建议设置会话策略（session policy）和 OAuth 策略：

17. 在 Salesforce 中，选择 **Back to Manage Connected Apps**。
18. 选择 **Manage**。
19. 选择 **Edit Policies**。
20. 在 **Session Policies** 部分，Salesforce 建议把 **Timeout Value** 设为 15 分钟。
21. 在 **OAuth Policies** 部分，把 **Permitted Users** 设为 **Admin approved users are pre-authorized for permitted users**，然后选择 **OK**。
22. 选择 **Save**。
23. 选择 **Manage Profiles**，勾选预授权使用此 connected app 的 profiles，然后选择 **Save**。
24. 选择 **Manage Permission Sets** 来选择权限集（permission sets）。必要时可创建新的权限集。

更多信息参见 Salesforce 的 [Create a Connected App in Your Org](https://developer.salesforce.com/docs/atlas.en-us.sfdx_dev.meta/sfdx_dev/sfdx_dev_auth_connected_app.htm) 文档。

## 使用 OAuth2 <a id="using-oauth2"></a>

配置此凭据需要一个 [Salesforce](https://www.salesforce.com/) 账户。

你需要选择 **Environment Type**，在 **Production** 和 **Sandbox** 之间选择。

### 创建 External Client App（推荐） <a id="create-an-external-client-app-recommended"></a>

如果你在[自托管](/deploy/host-n8n/) n8n，则需要通过创建 external client app 从零开始配置 OAuth2：

1. 在 n8n 中选择连接的 **Environment Type**。从 **Production** 和 **Sandbox** 中选择最符合你环境的一项。
2. 输入你的 Salesforce **Username**。
3. 登录你在 Salesforce 中的 org。
4. 在 Salesforce 的 **Setup** 中，在 Quick Find 框输入 `App Manager`，然后选择 **App Manager**。
5. 在 App Manager 页面上，选择 **New External Client App**。
6. 填写你的 external client app 必需的 **Basic Info**，包括 **Name** 和 **Contact Email address**。
7. 在 **API (Enable OAuth Settings)** 下，选择 **Enable OAuth**。
8. 在 **Callback URL** 框中添加你的 n8n OAuth 回调 URL（例如 `https://your-n8n-instance.com/rest/oauth2-credential/callback`；n8n Cloud 则为 `https://oauth.n8n.cloud/oauth2/callback`）。
9. 在 **OAuth Scopes** 部分选择以下 scopes：
   * **Full access (full)**
   * **Perform requests at any time (refresh\_token, offline\_access)**
10. 在 **Flow Enablement** 部分，选择 **Enable Authorization Code and Credentials Flow**。
11. 在 **OAuth Policies** 下，确保以下设置**已勾选**：
    * **Require Secret for Web Server Flow**
    * **Require Secret for Refresh Token Flow**
    * **Require Proof Key for Code Exchange (PKCE) Extension for Supported Authorization Flows**
12. 选择 **Save**，然后 **Continue**。
13. 复制 **Consumer Key**，作为 **Client ID** 添加到你的 n8n 凭据中。
14. 复制 **Consumer Secret**，作为 **Client Secret** 添加到你的 n8n 凭据中。

更多信息参见 Salesforce 的 [External Client App Basics](https://help.salesforce.com/s/articleView?id=sf.external_client_app_about.htm\&type=5) 文档。

### 创建 Connected App（旧版） <a id="create-a-connected-app-legacy"></a>

:::caution
**功能可用性**

Salesforce 正在弃用 Connected Apps，转而推荐 External Client Apps。退役时间表请查阅 Salesforce 自己的文档。新集成请改用 External Client Apps。
:::

如果你在[自托管](/deploy/host-n8n/) n8n，也可以通过创建 connected app 来配置 OAuth2：

1. 在 n8n 中选择连接的 **Environment Type**。从 **Production** 和 **Sandbox** 中选择最符合你环境的一项。
2. 输入你的 Salesforce **Username**。
3. 登录你在 Salesforce 中的 org。
4. 在 Salesforce 的 **Setup** 中，在 Quick Find 框输入 `App Manager`，然后选择 **App Manager**。
5. 在 App Manager 页面上，选择 **New Connected App**。
6. 填写你的 connected app 必需的 **Basic Info**，包括 **Name** 和 **Contact Email address**。更多信息参见 Salesforce 的 [Configure Basic Connected App Settings](https://help.salesforce.com/s/articleView?id=sf.connected_app_create_basics.htm\&type=5) 文档。
7. 勾选 **Enable OAuth Settings**。
8. **Callback URL** 填入 `http://localhost:1717/OauthRedirect`。
9. 添加以下 **OAuth scopes**：
   * **Full access (full)**
   * **Perform requests at any time (refresh\_token, offline\_access)**
10. 确保以下设置未勾选：
    * **Require Proof Key for Code Exchange (PKCE) Extension for Supported Authorization Flows**
    * **Require Secret for Web Server Flow**
    * **Require Secret for Refresh Token Flow**
11. 选择 **Save**，然后 **Continue**。此时应会打开 **Manage Connected Apps** 页面，定位到你刚创建的应用。
12. 在 **API (Enable OAuth Settings)** 部分，选择 **Manage Consumer Details**。
13. 复制 **Consumer Key**，作为 **Client ID** 添加到你的 n8n 凭据中。
14. 复制 **Consumer Secret**，作为 **Client Secret** 添加到你的 n8n 凭据中。

以上是 n8n 侧所需的步骤。Salesforce 还建议设置刷新令牌策略和会话策略：

15. 在 Salesforce 中，选择 **Back to Manage Connected Apps**。
16. 选择 **Manage**。
17. 选择 **Edit Policies**。
18. 查看 **Refresh Token Policy** 字段。Salesforce 会同时使 30 天未使用的刷新令牌失效。这对 n8n 意味着什么，参见 [刷新令牌闲置限制](#refresh-token-idle-limit)。
19. 在 **Session Policies** 部分，Salesforce 建议把 **Timeout Value** 设为 15 分钟。

更多信息参见 Salesforce 的 [Create a Connected App in Your Org](https://developer.salesforce.com/docs/atlas.en-us.sfdx_dev.meta/sfdx_dev/sfdx_dev_auth_connected_app.htm) 文档。

### 刷新令牌闲置限制 <a id="refresh-token-idle-limit"></a>

Salesforce 会使 30 天未使用的 OAuth2 刷新令牌失效，此后凭据将停止工作。Salesforce 自 2026 年 10 月 21 日起在 sandbox 中、自 2026 年 11 月 4 日起在生产环境中强制执行该限制。详情参见 Salesforce 的 [security updates](https://help.salesforce.com/s/articleView?id=005461287\&language=en_US\&type=1)和 [FAQ](https://help.salesforce.com/s/articleView?id=005387798\&language=en_US\&type=1)。

只有当 Salesforce 以 `401` 错误拒绝请求时，n8n 才会使用刷新令牌。n8n 不会按计划定时刷新令牌。成功的请求使用的是 access token 而不是刷新令牌，因此常规 API 调用不会重置这个 30 天窗口。

如果刷新令牌已过期，Salesforce 会以 `invalid_grant` 错误拒绝刷新。节点随后会报错 `The credential "<credential-name>" needs to be reconnected.`。要修复，请在 n8n 中打开该凭据并重新连接。建议设置一个[错误工作流](/build/flow-logic/handle-errors-gracefully/)，以便工作流因此失败时你能第一时间知道。

要避免这种情况，对于无人值守或只是偶尔运行的工作流，请使用 [JWT](#using-jwt)。

## 常见问题 <a id="common-issues"></a>

### 从 n8n Cloud 向 Salesforce 进行身份验证时的连接问题 <a id="connection-issues-when-authenticating-with-salesforce-from-n8n-cloud"></a>

如果你在从 n8n Cloud 向 Salesforce 进行身份验证时遇到连接问题，可能需要在你的 Salesforce 用户 profile 中启用一个特定的系统权限：

1. 在 Salesforce 中，前往 **Setup**。
2. 在 **Quick Find** 框中搜索 `Profiles`。
3. 选择连接 n8n 的用户所使用的 profile（例如 System Administrator 或相关 profile）。
4. 点击 **Edit**，或使用新的 **Profile** 界面（如可用）。
5. 找到 **Administrative Permissions** 部分。
6. 勾选 **Approve Connected Apps for Non-Admins** 复选框。根据你的 Salesforce 语言或翻译，该复选框也可能显示为 **Approve apps connected not installed**。
7. 点击 **Save**。

即使对于管理员 profile，该权限默认也不会启用，必须手动开启。没有这个权限时，尝试把 n8n 连接到 Salesforce 可能会遇到身份验证失败。

### JWT 凭据失败并报 `app_not_found` 错误

如果 **Salesforce JWT API** 凭据报 `app_not_found` 错误，且你的 org 位于 Salesforce Spring '26 及之后的版本，原因之一可能是 JWT 受众。Salesforce 在该版本中停止了 `login.salesforce.com` 和 `test.salesforce.com` 的重定向，受影响 org 中的 External Client Apps 会拒绝把它们作为受众。

要修复，打开凭据，填写 **My Domain URL**（例如 `https://mycompany.my.salesforce.com`），然后重新测试凭据。如何找到该 URL，参见 [使用 JWT](#using-jwt)。

### 凭据闲置一段时间后需要重新连接

当 n8n 超过 30 天未使用某个 OAuth2 凭据的刷新令牌时，该凭据会停止工作，因为 Salesforce 此时会使其刷新令牌失效。节点会报错 `The credential "<credential-name>" needs to be reconnected.`

要修复，在 n8n 中打开该凭据并重新连接。常规的成功 API 调用无法让刷新令牌保持有效，因为 n8n 只有在 Salesforce 以 `401` 错误拒绝请求后才会使用刷新令牌。详情参见 [刷新令牌闲置限制](#refresh-token-idle-limit)。

要避免再次发生，请改用 [JWT](#using-jwt)。JWT 不使用刷新令牌，因此不受 30 天闲置限制的影响。
