import Image from '@theme/IdealImage';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# SAML 2.0 SSO

使用你的 SAML 2.0 身份提供商登录管理界面（Admin UI）。可以通过管理界面或环境变量配置 SAML，无需修改 `config.yaml`。

<EnterpriseFeature feature="SSO">SSO 免费支持最多 5 名用户。超出后需要企业版许可证。</EnterpriseFeature>

## 工作原理

```mermaid
sequenceDiagram
    participant B as User Browser
    participant P as LiteLLM Proxy<br/>(Service Provider)
    participant I as Identity Provider<br/>(Okta / Entra ID / etc.)

    B->>P: 1. GET /sso/saml/login
    P-->>B: 2. 303 Redirect + state cookie
    B->>I: 3. SAMLRequest (AuthnRequest)
    I-->>B: 4. User authenticates
    B->>P: 5. POST /sso/saml/callback (SAMLResponse)
    P-->>B: 6. Redirect to /ui/ with session JWT
```

代理充当 SAML 服务提供商（SP）。用户点击登录按钮后，浏览器会带着 AuthnRequest 被重定向到身份提供商（IdP）。用户在 IdP 完成认证后，浏览器把已签名的 SAML 断言 POST 回代理的断言消费服务（ACS）端点。代理校验断言的签名、受众和时间戳，必要时在数据库中为该用户建档，并签发会话 JWT，让其登录管理界面。

## 前提条件

- 一个已运行的 LiteLLM 代理，且已配置主密钥（master key）与数据库连接。
- 一个能提供元数据和已签名 SAML 断言的身份提供商。
- 代理的公网 URL，包括 `https://`（本地开发可用 `http://`）。

### 安装 SAML 扩展依赖 {#1-install-the-saml-extra}

SAML 集成依赖 `python3-saml` 库，该库捆绑了原生的 `xmlsec`/`libxml2` 库。请使用 `saml` 扩展依赖安装：

```bash
pip install 'litellm[saml]'
```

官方 Docker 镜像已包含该扩展依赖。如果你自行构建镜像，请在安装步骤中加入 `litellm[saml]`。

## 配置

先通过仪表板或环境变量配置 SAML，再在你的 IdP 处注册 LiteLLM 的服务提供商信息。

### 从管理界面配置

最快捷的方式是在仪表板上完成配置。进入 **Admin Settings -> SSO Settings**，点击 **Configure SSO**，在提供商下拉框中选择 **SAML SSO**。粘贴你的 IdP 元数据（URL 或内联 XML），设置 SP Entity ID 与 Proxy Base URL，按需启用 IdP 发起的响应，然后保存。

<Image img={require('../../img/saml_ui_config_form.png')} style={{ width: '800px', height: 'auto' }} />

这些设置会（加密后）存入 SSO 配置表，并以处理程序读取的 `SAML_*` 变量形式生效，因此在没有环境变量时重启也不会丢失。无头（headless）或 GitOps 部署更适合环境变量，[环境变量配置](#quick-start)覆盖的就是这条路径。

### 使用环境变量配置 {#quick-start}

#### 设置环境变量 {#2-set-environment-variables}

至少需要提供 IdP 元数据（URL 或内联 XML），并可选提供 SP entity ID：

```bash
# Point to your IdP's metadata (pick one)
SAML_IDP_METADATA_URL="https://your-idp.example.com/app/abc123/sso/saml/metadata"
# or
SAML_IDP_METADATA_XML="<EntityDescriptor ...>...</EntityDescriptor>"

# Optional: override the SP entity ID (defaults to the metadata endpoint URL)
SAML_SP_ENTITY_ID="https://litellm.yourcompany.com/sso/saml/metadata"

# Required for any SSO
PROXY_BASE_URL="https://litellm.yourcompany.com"
LITELLM_MASTER_KEY="sk-..."
DATABASE_URL="postgresql://..."
```

#### 在 IdP 处注册代理 {#3-register-the-proxy-at-your-idp}

你的 IdP 需要代理提供的两个值：

| 字段 | 值 |
| --- | --- |
| **ACS URL**（断言消费服务） | `https://<proxy_base_url>/sso/saml/callback` |
| **SP Entity ID** / 受众 | `https://<proxy_base_url>/sso/saml/metadata`（或你在 `SAML_SP_ENTITY_ID` 中设置的值） |

你可以直接从 `GET /sso/saml/metadata` 下载 SP 元数据 XML，如果你的 IdP 支持元数据上传，可直接导入。

保存后，SSO Settings 页面会显示已配置的提供商，包括你要在 IdP 处注册的 SP Entity ID：

<Image img={require('../../img/saml_ui_configured.png')} style={{ width: '800px', height: 'auto' }} />

### IdP 配置指南

<Tabs>
<TabItem value="okta" label="Okta">

#### 第 1 步：在 Okta 创建 SAML 应用

在 Okta 管理控制台中，进入 **Applications > Create App Integration**，选择 **SAML 2.0**。

在 **General Settings** 页面为应用命名（例如 "LiteLLM Proxy"）。

在 **Configure SAML** 页面填写：

| 字段 | 值 |
| --- | --- |
| **Single sign-on URL** | `https://<proxy_base_url>/sso/saml/callback` |
| **Audience URI (SP Entity ID)** | `https://<proxy_base_url>/sso/saml/metadata` |
| **Name ID format** | EmailAddress |

在 **Attribute Statements** 下添加代理要读取的属性。默认配置配合常见声明名即可开箱即用，你也可以添加显式映射：

| 名称 | 值 |
| --- | --- |
| `email` | `user.email` |
| `firstName` | `user.firstName` |
| `lastName` | `user.lastName` |

有关 LiteLLM 的角色与团队成员身份，见 [SAML 权限](https://docs.litellm.ai/docs/proxy/access_management/sso_permissions)。

#### 第 2 步：复制 IdP 元数据 URL

创建应用后，进入 **Sign On** 标签页，复制 **Metadata URL**（形如 `https://your-org.okta.com/app/abc123/sso/saml/metadata`）。

#### 第 3 步：设置环境变量

```bash
SAML_IDP_METADATA_URL="https://your-org.okta.com/app/abc123/sso/saml/metadata"
PROXY_BASE_URL="https://litellm.yourcompany.com"
```

#### 第 4 步：分配用户

在 Okta 应用的 **Assignments** 标签页中，为应有权访问 LiteLLM 管理界面的用户或组进行分配。

</TabItem>
<TabItem value="azure" label="Microsoft Entra ID (Azure AD)">

#### 第 1 步：创建企业应用程序

在 Azure 门户中，进入 **Microsoft Entra ID > Enterprise applications > New application > Create your own application**。为它命名（例如 "LiteLLM Proxy"），并选择 "Integrate any other application you don't find in the gallery (Non-gallery)"。

#### 第 2 步：配置 SAML SSO

进入 **Single sign-on > SAML** 并配置：

| 字段 | 值 |
| --- | --- |
| **Identifier (Entity ID)** | `https://<proxy_base_url>/sso/saml/metadata` |
| **Reply URL (ACS URL)** | `https://<proxy_base_url>/sso/saml/callback` |

在 **Attributes & Claims** 下，确认默认声明中包含用户邮箱。Entra ID 的默认声明（`emailaddress`、`givenname`、`surname`）会被 LiteLLM 自动识别。

有关 LiteLLM 的角色映射，见 [SAML 权限](https://docs.litellm.ai/docs/proxy/access_management/sso_permissions)。

#### 第 3 步：复制元数据 URL

在 **SAML Certificates** 下，复制 **App Federation Metadata Url**。

#### 第 4 步：设置环境变量

```bash
SAML_IDP_METADATA_URL="https://login.microsoftonline.com/<tenant-id>/federationmetadata/2007-06/federationmetadata.xml?appid=<app-id>"
PROXY_BASE_URL="https://litellm.yourcompany.com"
```

#### 第 5 步：分配用户

在 **Users and groups** 中，为应有权访问的用户或组进行分配。

</TabItem>
<TabItem value="generic" label="Other SAML IdPs">

任何符合 SAML 2.0 的 IdP 都可以使用。你需要：

1. IdP 的元数据 XML（URL 形式或内联粘贴）。
2. 在 IdP 处注册代理的 ACS URL（`/sso/saml/callback`）与 Entity ID（`/sso/saml/metadata`）。
3. IdP 必须发送已签名的断言，且至少包含用户邮箱（作为 NameID 或属性）。

```bash
# URL-based metadata
SAML_IDP_METADATA_URL="https://idp.example.com/metadata"

# Or paste the full metadata XML inline
SAML_IDP_METADATA_XML='<EntityDescriptor xmlns="urn:oasis:names:tc:SAML:2.0:metadata" entityID="https://idp.example.com">...</EntityDescriptor>'

PROXY_BASE_URL="https://litellm.yourcompany.com"
```

</TabItem>
</Tabs>


## 测试登录

<a id="4-start-the-proxy-and-test"></a>

1. 使用现有配置启动或重启代理：

   ```bash
   litellm --config /path/to/config.yaml
   ```

2. 打开 `https://<proxy_base_url>/ui` 并点击 **SSO**。当 SAML 是唯一配置的提供商时，该按钮会重定向到你的 SAML IdP。如果同时配置了 OIDC，请从 `/sso/saml/login` 发起 SAML 登录。
3. 使用已分配的用户登录，确认能回到管理界面。

## 配置参考

当 `SAML_IDP_METADATA_URL` 或 `SAML_IDP_METADATA_XML` 被设置时（无论是直接设置还是通过管理界面设置），SAML 即被激活。

| 变量 | 默认值 | 用途 |
| --- | --- | --- |
| `SAML_IDP_METADATA_URL` | 未设置 | 要获取并解析的 IdP 元数据 URL |
| `SAML_IDP_METADATA_XML` | 未设置 | 内联 IdP 元数据 XML（URL 的替代方式） |
| `SAML_IDP_METADATA_VALIDATE_CERT` | `true` | 通过 HTTPS 获取元数据时校验 TLS 证书 |
| `SAML_SP_ENTITY_ID` | `<proxy_base_url>/sso/saml/metadata` | 服务提供商 entity ID |
| `SAML_SP_NAME_ID_FORMAT` | `emailAddress` | 请求的 NameID 格式 |
| `SAML_STRICT` | `true` | 强制严格的 SAML 校验（受众、时间戳、目标地址） |
| `SAML_WANT_ASSERTIONS_SIGNED` | `true` | 拒绝未签名的断言 |
| `SAML_WANT_MESSAGES_SIGNED` | `false` | 要求 SAML 响应消息本身必须签名 |
| `SAML_AUTHN_REQUESTS_SIGNED` | `false` | 对发出的 AuthnRequest 进行签名 |
| `SAML_ALLOW_UNSOLICITED` | `false` | 接受 IdP 发起（unsolicited）的响应 |
| `SAML_ATTRIBUTE_EMAIL` | 自动检测 | 覆盖邮箱对应的断言属性名 |
| `SAML_ATTRIBUTE_USER_ID` | NameID | 覆盖用户 ID 对应的断言属性 |
| `SAML_ATTRIBUTE_FIRST_NAME` | 自动检测 | 覆盖名字对应的断言属性 |
| `SAML_ATTRIBUTE_LAST_NAME` | 自动检测 | 覆盖姓氏对应的断言属性 |


### 属性映射

LiteLLM 会自动识别常见的 SAML 属性名（URN/OID 与友好名称）来对应邮箱、名字与姓氏。如果你的 IdP 使用非标准属性名，可用环境变量覆盖：

| 环境变量 | 默认候选值 | 说明 |
| --- | --- | --- |
| `SAML_ATTRIBUTE_EMAIL` | `urn:oid:0.9.2342.19200300.100.1.3`、`emailaddress` claim URI、`email`、`mail` | 包含用户邮箱的属性 |
| `SAML_ATTRIBUTE_USER_ID` | NameID | 稳定用户标识符对应的属性 |
| `SAML_ATTRIBUTE_FIRST_NAME` | `urn:oid:2.5.4.42`、`givenname` claim URI、`givenName` | 名字属性 |
| `SAML_ATTRIBUTE_LAST_NAME` | `urn:oid:2.5.4.4`、`surname` claim URI、`sn` | 姓氏属性 |

角色与团队属性在 [SSO 权限](https://docs.litellm.ai/docs/proxy/access_management/sso_permissions)中配置。


### SP 端点

代理暴露三个 SAML 端点：

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| `GET` | `/sso/saml/login` | SP 发起的登录；将浏览器重定向到 IdP |
| `GET` | `/sso/saml/metadata` | 用于在 IdP 处注册代理的 SP 元数据 XML |
| `POST` | `/sso/saml/callback` | 断言消费服务（ACS）；校验 IdP 的签名响应 |

现有的 `GET /sso/key/generate` 端点（管理界面上的登录按钮）在 SAML 是唯一配置的 SSO 提供商时，会自动重定向到 SAML IdP。

### 安全机制

SAML 响应使用 HTTP-POST 绑定。SP 发起的登录会使用一个 HttpOnly 状态 Cookie（`litellm_saml_authn`），把 SAML 响应与发起登录的浏览器绑定起来。这可以防止登录 CSRF 攻击——即签名响应被截获后重放到另一个浏览器会话中。该 Cookie 在 HTTPS 下为 `Secure; SameSite=None`（以便跨过 IdP 的跨站 POST），在本地开发的纯 HTTP 下为 `SameSite=Lax`。

断言防重放通过以断言 ID 为键的「已消费断言」防护实现。每条断言在其有效期内只能使用一次。

IdP 发起（unsolicited）的响应无法与浏览器绑定，因此默认被拒绝。只有当你的部署确实需要 IdP 发起的登录、且你清楚相应取舍时，才设置 `SAML_ALLOW_UNSOLICITED=true`。

## 故障排查

**"SAML SSO requires the optional 'python3-saml' dependency"**（501 错误）。安装 SAML 扩展依赖：`pip install 'litellm[saml]'`。官方 Docker 镜像已包含它。

**"Could not parse an IdP entityID/SSO URL/certificate from the SAML metadata"**（502 错误）。元数据 URL 返回的内容中，解析器提取不到 IdP 描述符。请确认 URL 正确且代理能够访问它。如果使用 `SAML_IDP_METADATA_XML`，请确保完整设置了 XML（没有被 shell 引号截断）。

**"SAML response references an unknown or already-used login request"**（401 错误）。断言中的 `InResponseTo` 与任何进行中的登录都不匹配。可能的原因包括：登录状态已过期（10 分钟窗口）、用户收藏了 IdP 的重定向地址，或断言被重放。让用户从 `/sso/saml/login` 重新发起一次全新的登录。

**"Unsolicited (IdP-initiated) SAML responses are disabled"**（401 错误）。代理收到一个没有 `InResponseTo` 属性的 SAML 响应，说明这是一次 IdP 发起的登录。如果你想允许这种流程，请设置 `SAML_ALLOW_UNSOLICITED=true`。

**IdP 跨站 POST 之后断言校验失败。** 请确保 `PROXY_BASE_URL` 设置为代理的公网 URL（包括 `https://`）。SP 元数据中的 ACS URL 与受众都由它推导而来，不一致就会导致校验失败。

## 相关指南

- [SSO 权限](https://docs.litellm.ai/docs/proxy/access_management/sso_permissions)：登录限制、角色映射与团队成员身份。
- [OpenID Connect（OIDC）SSO](./admin_ui_sso.md)：接入 OIDC 提供商。
- [自定义 UI 品牌](./ui/ui_edit_logo.md)：Logo 与 favicon。
