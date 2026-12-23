import Image from '@theme/IdealImage';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# OpenID Connect（OIDC）SSO 单点登录

通过 OpenID Connect（OIDC）——构建在 OAuth 2.0 之上的身份层——登录管理界面（Admin UI）。如果你使用 SAML 提供商，请参阅 [SAML SSO](./saml_sso.md)。

如果要在 **Okta Integration Network（OIN）**中接入 LiteLLM 网关，请按照 [Okta OIN 配置指南](https://docs.litellm.ai/docs/proxy/okta_oin)操作。该指南涵盖目录应用、部署配置、IdP 与 SP 发起的登录、即时开通（Just-In-Time provisioning）以及 XAA 资源访问。

<EnterpriseFeature feature="SSO">自 v1.76.0 起，SSO（单点登录）对最多 5 名用户免费；超出则需要企业版（enterprise）许可。</EnterpriseFeature>

## 工作原理

管理界面会把用户重定向到你的身份提供商。登录完成后，LiteLLM 在 `/sso/callback` 接收提供商的响应，识别出用户，并为其启动 UI 会话。角色、团队成员身份以及登录限制都在 [SSO 权限](https://docs.litellm.ai/docs/proxy/access_management/sso_permissions)中配置。

## 前置条件

- 一个正在运行的 LiteLLM 代理，已配置主密钥（master key）和数据库连接。
- 已在身份提供商处注册的应用，拥有 client ID 和 client secret。
- 代理的公网 URL，需包含 `https://`（本地开发可用 `http://`）。

<a id="step-3-set-proxy_base_url-in-your-env"></a>

设置 base URL，这样 LiteLLM 才能生成正确的回调 URL：

```bash
PROXY_BASE_URL="https://litellm.yourcompany.com"
```

## 配置

<a id="usage-google-microsoft-okta-etc"></a>

选择你的提供商，并把 `<PROXY_BASE_URL>/sso/callback` 注册为其登录重定向 URI。

<Tabs>
<TabItem value="okta" label="Okta SSO">

LiteLLM 网关的目录集成请使用 [Okta OIN 配置指南](https://docs.litellm.ai/docs/proxy/okta_oin)。以下步骤配置的是自定义 Okta OIDC 应用。

#### 视频演示

<iframe width="100%" height="415" src="https://www.loom.com/embed/cac5be90f2714ceaa95d7f89cf4ac548" frameBorder="0" allowFullScreen></iframe>

#### 第 1 步：在 Okta 中创建 OIDC 应用

在 Okta 管理控制台中新建一个 **OIDC Web 应用**。详细步骤参见 [Okta 创建 OIDC 应用集成的官方指南](https://help.okta.com/en-us/content/topics/apps/apps_app_integration_wizard_oidc.htm)。

配置该应用时：
- **登录重定向 URI**：`https://<your-proxy-base-url>/sso/callback`
- **登出重定向 URI**（可选）：`https://<your-proxy-base-url>`

<Image img={require('../../img/okta_redirect_uri.png')} />

创建应用后，在该应用的 General 选项卡中复制 **Client ID** 和 **Client Secret**：

<Image img={require('../../img/okta_client_credentials.png')} />

#### 第 2 步：将用户分配到应用

确保已在 **Assignments** 选项卡中把用户分配给该应用。如果启用了 Federation Broker Mode，可能需要先将其关闭才能手动分配用户。

#### 第 3 步：设置环境变量

设置以下环境变量。两种 Okta 授权服务器的区别只在端点 URL：

**组织授权服务器**（所有 Okta 套餐均可用，无需额外 SKU）：
```bash
GENERIC_CLIENT_ID="<your-client-id>"
GENERIC_CLIENT_SECRET="<your-client-secret>"
GENERIC_AUTHORIZATION_ENDPOINT="https://<your-okta-domain>/oauth2/v1/authorize"
GENERIC_TOKEN_ENDPOINT="https://<your-okta-domain>/oauth2/v1/token"
GENERIC_USERINFO_ENDPOINT="https://<your-okta-domain>/oauth2/v1/userinfo"
PROXY_BASE_URL="https://<your-proxy-base-url>"
```

**自定义授权服务器**（需要 Okta API Access Management SKU）：
```bash
GENERIC_CLIENT_ID="<your-client-id>"
GENERIC_CLIENT_SECRET="<your-client-secret>"
GENERIC_AUTHORIZATION_ENDPOINT="https://<your-okta-domain>/oauth2/default/v1/authorize"
GENERIC_TOKEN_ENDPOINT="https://<your-okta-domain>/oauth2/default/v1/token"
GENERIC_USERINFO_ENDPOINT="https://<your-okta-domain>/oauth2/default/v1/userinfo"
PROXY_BASE_URL="https://<your-proxy-base-url>"
```

:::tip
所有 OAuth 端点都可以在 `https://<your-okta-domain>/.well-known/openid-configuration` 找到
:::

#### 第 3a 步：配置访问策略（仅限自定义授权服务器）

如果使用的是自定义授权服务器，必须配置访问策略（Access Policy），否则用户会收到 `no_matching_policy` 错误。使用组织授权服务器则可跳过这一步。

1. 进入 **Security** → **API**

<Image img={require('../../img/okta_security_api.png')} />

2. 选择 **default** 授权服务器（或你的自定义服务器）

<Image img={require('../../img/okta_authorization_server.png')} />

3. 点击 **Access Policies** 选项卡，新建一条分配给你的 LiteLLM 应用的策略
4. 添加一条允许 **Authorization Code** 授权类型的规则

<Image img={require('../../img/okta_access_policies.png')} />

更多细节参见 [Okta 访问策略文档](https://help.okta.com/en-us/content/topics/security/api-access-management/access-policies.htm)。

state 与 PKCE 的设置见 [Okta 安全设置](#step-4-configure-okta-security-settings)。

</TabItem>
<TabItem value="google" label="Google SSO">

- 在 [Google Cloud Console](https://console.cloud.google.com/) 上创建一个新的 OAuth 2.0 客户端

**代理服务器上必需的 .env 变量**
```shell
# for Google SSO Login
GOOGLE_CLIENT_ID="<client-id>"
GOOGLE_CLIENT_SECRET="<client-secret>"
```

- 在 [Google Cloud Console](https://console.cloud.google.com/) 上的 OAuth 2.0 客户端中设置重定向 URL
    - 将重定向 URL 设置为 `<your proxy base url>/sso/callback`
    ```shell
    https://litellm-production-7002.up.railway.app/sso/callback
    ```

</TabItem>

<TabItem value="msft" label="Microsoft SSO">

- 在 [Azure portal](https://portal.azure.com/) 上新建一个应用注册（App Registration）
- 为你的应用注册创建一个客户端密钥（client secret）

**代理服务器上必需的 .env 变量**
```shell
MICROSOFT_CLIENT_ID="<client-id>"
MICROSOFT_CLIENT_SECRET="<client-secret>"
MICROSOFT_TENANT="<tenant-id>"
```

<SinceVersion v="1.112.7" />

`MICROSOFT_CLIENT_SECRET` 也可以不放在环境变量里，而是存放在你的[密钥管理器](../secret_managers/overview.md)中。只要配置了可读取的 `key_management_system`，LiteLLM 在登录、回调、安装检查和 MCP 令牌刷新时都会优先从管理器读取该密钥；管理器没有返回时才回退到环境变量。如果你设置了 `hosted_keys`，请把 `MICROSOFT_CLIENT_SECRET` 加进去。Google 和通用 OIDC 的客户端密钥仍然只从环境变量读取。

```yaml
general_settings:
  key_management_system: aws_secret_manager
  key_management_settings:
    hosted_keys: ["MICROSOFT_CLIENT_SECRET"]
```

自定义端点见 [Microsoft 端点覆盖](https://docs.litellm.ai/docs/proxy/admin_ui_sso#microsoft-endpoint-overrides)。

- 在 [Azure portal](https://portal.azure.com/) 上为你的应用注册设置重定向 URI
    - 将重定向 URL 设置为 `<your proxy base url>/sso/callback`
    ```shell
    http://localhost:4000/sso/callback
    ```

要从 Entra ID 分配 LiteLLM 角色，参见[通过 Microsoft Entra ID 分配角色](https://docs.litellm.ai/docs/proxy/access_management/sso_permissions)。

非标准用户字段见 [Microsoft 身份属性](https://docs.litellm.ai/docs/proxy/admin_ui_sso#microsoft-identity-attributes)。

</TabItem>

<TabItem value="Generic" label="通用 SSO 提供商">

配置一个 OIDC 提供商及其授权、令牌和 UserInfo 端点。

**代理服务器上必需的 .env 变量**
```shell

GENERIC_CLIENT_ID="<client-id>"
GENERIC_CLIENT_SECRET="<client-secret>"
GENERIC_AUTHORIZATION_ENDPOINT="http://localhost:9090/auth"
GENERIC_TOKEN_ENDPOINT="http://localhost:9090/token"
GENERIC_USERINFO_ENDPOINT="http://localhost:9090/me"
```

使用[通用提供商选项](https://docs.litellm.ai/docs/proxy/admin_ui_sso#generic-provider-options)设置稳定的用户标识符以及任何额外的响应字段。

- 如果你的提供商有要求，设置重定向 URI
    - 将重定向 URL 设置为 `<your proxy base url>/sso/callback`
    ```shell
    http://localhost:4000/sso/callback
    ```

</TabItem>

</Tabs>

## 测试登录

<a id="step-5-test-the-sso-flow"></a>
<a id="step-4-test-flow"></a>

1. 使用现有配置启动或重启代理：

   ```bash
   litellm --config /path/to/config.yaml
   ```

2. 打开 `https://<your-proxy-base-url>/ui`，点击 **SSO**。
3. 使用已分配到身份提供商应用的用户登录，确认你能回到管理界面。

<Image img={require('../../img/litellm_ui_3.gif')} />

## 配置参考

### 默认登录与登出 URL

| 端点 | URL |
| --- | --- |
| 发起登录 | `<PROXY_BASE_URL>/sso/key/generate` |
| 登录回调 | `<PROXY_BASE_URL>/sso/callback` |
| 默认登出目的地 | `<PROXY_BASE_URL>` |

当你的提供商要求其他 URL 时，可以覆盖登出目的地：

```bash
PROXY_LOGOUT_URL="https://www.google.com"
```

### Okta 安全设置 {#step-4-configure-okta-security-settings}

不要设置 `GENERIC_CLIENT_STATE`。LiteLLM 会为每次 UI 登录生成随机 state。在 `GENERIC_CLIENT_USE_PKCE=true` 的情况下，固定 state 会让同时发生的登录互相覆盖对方的 PKCE verifier，从而导致登录失败。

**PKCE（Proof Key for Code Exchange）**。如果你的 Okta 应用配置为必须使用 PKCE，请这样启用：

```bash
GENERIC_CLIENT_USE_PKCE="true"
```

在 OAuth 流程中，LiteLLM 会自动完成 PKCE 参数的生成与校验。

### Microsoft 端点覆盖

如果需要使用自定义的 Microsoft SSO 端点（例如自定义身份提供商、主权云或代理场景），可以覆盖默认端点：

```shell
MICROSOFT_AUTHORIZATION_ENDPOINT="https://your-custom-url.com/oauth2/v2.0/authorize"
MICROSOFT_TOKEN_ENDPOINT="https://your-custom-url.com/oauth2/v2.0/token"
MICROSOFT_USERINFO_ENDPOINT="https://your-custom-graph-api.com/v1.0/me"
```

如果未设置这些变量，将根据你的租户使用默认的 Microsoft 端点。

### Microsoft 联合凭据

LiteLLM 可以在没有客户端密钥的情况下让员工登录管理界面。保留应用注册的重定向 URI、`MICROSOFT_TENANT` 和 `MICROSOFT_CLIENT_ID`，为应用注册添加一个[联合凭据](https://learn.microsoft.com/en-us/entra/workload-id/workload-identity-federation)，然后用 `MICROSOFT_CLIENT_AUTH_METHOD` 选择客户端断言的来源。默认值是 `client_secret`，因此现有部署无需任何改动即可继续工作；选定联合方法后即可删除 `MICROSOFT_CLIENT_SECRET`。

| 代理运行的位置 | `MICROSOFT_CLIENT_AUTH_METHOD` | 代理设置 | 应用注册上的联合凭据 |
| --- | --- | --- | --- |
| Kubernetes Pod | `projected_token` | `AZURE_FEDERATED_TOKEN_FILE` 是投射服务账户令牌的路径 | Issuer 为集群的 OIDC issuer URL，subject 为 `system:serviceaccount:<namespace>:<service-account>`，audience 与投射令牌匹配，通常是 `api://AzureADTokenExchange` |
| Azure 主机（用户分配的托管标识，公有云） | `managed_identity` | `MICROSOFT_MANAGED_IDENTITY_CLIENT_ID` 是挂载到该主机的标识的 client ID | Issuer 为 `https://login.microsoftonline.com/<tenant-id>/v2.0`，subject 为该标识的对象（principal）ID，audience 为 `api://AzureADTokenExchange` |

```shell
MICROSOFT_CLIENT_ID="<client-id>"
MICROSOFT_TENANT="<tenant-id>"
MICROSOFT_CLIENT_AUTH_METHOD="managed_identity"
MICROSOFT_MANAGED_IDENTITY_CLIENT_ID="<managed-identity-client-id>"
```

代理在每次登录时都会重新读取投射令牌文件，因此 Kubernetes 令牌轮换无需重启。在使用 identity bindings 的 AKS 集群上，默认文件携带的 audience 不同，所以需要投射一个 audience 为 `api://AzureADTokenExchange` 的第二个令牌，并把 `AZURE_FEDERATED_TOKEN_FILE` 指向它。托管标识必须是用户分配的，且与应用注册位于同一租户；主权云目前不支持这种方式。两种方法都只会把断言发送到 HTTPS 令牌端点。

Issuer、subject 和 audience 的匹配是精确且区分大小写的，而 Entra 在创建凭据时会接受错误的值，因此不匹配只会在登录时暴露出来。浏览器此时只会收到一个笼统的错误，代理日志里则有 HTTP 状态码和 AADSTS 错误码。员工的角色和团队仍然来自员工自己的登录。委托 MCP 令牌的后台刷新仍然需要基于密钥的 Microsoft SSO。

### Microsoft 身份属性

先用 [SSO 调试流程](https://docs.litellm.ai/docs/proxy/admin_ui_sso#debugging-sso-jwt-fields)检查提供商的响应，然后覆盖任何非标准的用户字段并重启代理。

| 环境变量 | 说明 | 默认值 |
|---------------------|-------------|---------------|
| `MICROSOFT_USER_EMAIL_ATTRIBUTE` | 用户邮箱的字段名 | `userPrincipalName` |
| `MICROSOFT_USER_DISPLAY_NAME_ATTRIBUTE` | 显示名的字段名 | `displayName` |
| `MICROSOFT_USER_ID_ATTRIBUTE` | 用户 ID 的字段名 | `id` |
| `MICROSOFT_USER_FIRST_NAME_ATTRIBUTE` | 名（first name）的字段名 | `givenName` |
| `MICROSOFT_USER_LAST_NAME_ATTRIBUTE` | 姓（last name）的字段名 | `surname` |

### 通用提供商选项

自定义从提供商读取的用户属性和协议设置：

```shell
GENERIC_USER_ID_ATTRIBUTE="sub"
GENERIC_USER_EMAIL_ATTRIBUTE="email"
GENERIC_USER_DISPLAY_NAME_ATTRIBUTE="display_name"
GENERIC_USER_FIRST_NAME_ATTRIBUTE="first_name"
GENERIC_USER_LAST_NAME_ATTRIBUTE="last_name"
GENERIC_USER_PROVIDER_ATTRIBUTE="provider"
GENERIC_USER_EXTRA_ATTRIBUTES="department,employee_id,manager" # comma-separated list of additional fields to extract from SSO response
GENERIC_INCLUDE_CLIENT_ID="false" # some providers enforce that the client_id is not in the body
GENERIC_SCOPE="openid profile email" # default scope openid is sometimes not enough to retrieve basic user info like first_name and last_name located in profile scope
```

如果 UserInfo 响应不完整，可以设置 `GENERIC_INCLUDE_TOKEN_CLAIMS="true"`，从 ID 令牌和访问令牌中一并读取用户 claim。UserInfo 中的 claim 优先。

**如何选择 `GENERIC_USER_ID_ATTRIBUTE`**

LiteLLM 会把该属性的值当作用户身份存储，并在之后每次登录时用它来查找用户，所以要把它指向提供商保证唯一、且在账户整个生命周期内不会改变的 claim。`sub` 是 OIDC 标准中承担这个用途的 claim。用户能在个人资料里自行修改的 claim（如 `preferred_username`、`email`、`name`）随时可能变掉，下一次登录就会被当成另一个人，拥有独立的一套密钥、团队和花费。`GENERIC_USER_ID_ATTRIBUTE` 未设置时，LiteLLM 默认读取 `preferred_username`，如果你的提供商允许用户修改该值，请务必显式设置。

角色分配参见[通用 OIDC 角色映射](https://docs.litellm.ai/docs/proxy/access_management/sso_permissions)。

**捕获额外的 SSO 字段**

用 `GENERIC_USER_EXTRA_ATTRIBUTES` 从 SSO 提供商响应中提取标准用户属性（id、email、name 等）之外的字段。当你需要在[自定义 SSO 处理器](./custom_sso.md)中访问组织特有的数据（如部门、员工 ID、用户组）时，这很有用。

```shell
# Comma-separated list of field names to extract
GENERIC_USER_EXTRA_ATTRIBUTES="department,employee_id,manager,groups"
```

在你的[自定义 SSO 回调](./custom_sso.md#%E8%AF%BB%E5%8F%96%E6%9B%B4%E5%A4%9A%E6%8F%90%E4%BE%9B%E5%95%86%E5%AD%97%E6%AE%B5)中通过 `userIDPInfo.extra_fields` 读取这些值。

**嵌套字段路径**：

嵌套字段支持点号表示法：

```shell
GENERIC_USER_EXTRA_ATTRIBUTES="org_info.department,org_info.cost_center,metadata.employee_type"
```

## 故障排查

### 重定向 URI 错误

<a id="the-redirect_uri-parameter-must-be-a-login-redirect-uri-in-the-client-app-settings-error"></a>
<a id="common-configuration-issues"></a>
<a id="missing-protocol-in-base-url"></a>
<a id="issue"></a>
<a id="solution"></a>

如果提供商报告 `redirect_uri` 不是已注册的登录 URI，请确认以下两项设置一致：

- `PROXY_BASE_URL` 包含协议，例如 `https://litellm.yourcompany.com`。
- 提供商处注册的重定向 URI 与 `<PROXY_BASE_URL>/sso/callback` 完全一致。

### Okta 错误

| 错误 | 原因 | 解决方案 |
|-------|-------|----------|
| `redirect_uri` 错误 | 未配置重定向 URI | 在 Okta 的登录重定向 URI 中加入 `<proxy_base_url>/sso/callback` |
| `access_denied` | 用户未被分配到应用 | 在 Assignments 选项卡中分配该用户 |
| `no_matching_policy` | 缺少访问策略（仅限自定义授权服务器） | 在授权服务器中创建访问策略（见第 3a 步） |


### 回退登录

<a id="use-username-password-when-sso-is-on"></a>

SSO 开启时，访问 `/fallback/login` 即可用用户名和密码登录。对于数据库中设有密码的用户，即使 `disable_env_credential_login` 已开启，这条路也走得通。参见[为 SSO 故障保留一个应急管理员账号](./ui.md#%E9%99%90%E5%88%B6%E7%99%BB%E5%BD%95%E5%A4%B1%E8%B4%A5%E5%B0%9D%E8%AF%95)。

<Image img={require('../../img/fallback_login.png')} />

### 调试 SSO JWT 字段

1. 设置 `ENABLE_SSO_DEBUG="true"` 并重启代理。未启用时调试路由返回 404。
2. 在提供商处把 `<PROXY_BASE_URL>/sso/debug/callback` 注册为额外的重定向 URI。
3. 打开 `<PROXY_BASE_URL>/sso/debug/login` 并完成登录。
4. 在 **SSO Debug Information** 页面上查看返回的字段，完成后取消设置 `ENABLE_SSO_DEBUG`。

<Image img={require('../../img/debug_sso.png')} style={{ width: '500px', height: 'auto' }} />

## 相关指南

<a id="manage-sso-permissions"></a>
<a id="custom-branding-admin-ui"></a>
<a id="set-custom-logo"></a>
<a id="or-set-your-logo-directly-from-admin-ui"></a>
<a id="set-custom-color-theme"></a>

- [SSO 权限](https://docs.litellm.ai/docs/proxy/access_management/sso_permissions)：登录限制、角色、团队成员身份以及密钥创建。
- [CLI 登录](./cli_sso.md)：从命令行客户端登录。
- [自定义 SSO](./custom_sso.md)：自定义登录集成。
- [自定义 UI 品牌外观](./ui/ui_edit_logo.md)：Logo 与 favicon。
