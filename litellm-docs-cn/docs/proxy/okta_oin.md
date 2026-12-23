---
title: 使用 Okta 配置 LiteLLM 网关
sidebar_label: Okta OIN 设置
description: 为 LiteLLM 网关配置 Okta 目录集成，实现 OIDC SSO、即时开通（JIT）以及 Cross App Access 资源权限。
---

{/* keep-version-note: This guide combines existing SSO, JIT, and XAA features rather than introducing one feature release. */}

# 使用 Okta 配置 LiteLLM 网关

为你的组织的 LiteLLM 管理界面（Admin UI）配置来自 Okta Integration Network（OIN）的 LiteLLM Gateway 集成。每个部署都使用自己的 Okta 应用实例和客户端凭据。

:::info 目录可用性

下方的目录配置流程适用于 Okta 应用目录中已提供 **LiteLLM Gateway** 的情况。如果不可用，请改用[自定义 Okta OIDC 应用配置](./admin_ui_sso.md#%E7%AC%AC-1-%E6%AD%A5%E5%9C%A8-okta-%E4%B8%AD%E5%88%9B%E5%BB%BA-oidc-%E5%BA%94%E7%94%A8)。持有已生成测试实例的 OIN 审核人员，可使用该实例的凭据继续执行[配置 LiteLLM SSO](https://docs.litellm.ai/docs/proxy/okta_oin#2-configure-litellm-sso)。

:::

## 前置条件

你需要一名能够添加应用并分配用户的 Okta 管理员，以及一名能够更新网关配置并重启部署的 LiteLLM 管理员。LiteLLM 必须已经在稳定的 HTTPS URL 上运行，并配有数据库、主密钥（master key）和管理界面。超过五名用户使用 SSO 需要 LiteLLM 企业版（Enterprise）许可；XAA 资源访问同样需要企业版许可。

请使用一个已填写名字、姓氏和邮箱地址的 Okta 测试用户。该用户的邮箱域名和角色必须满足 LiteLLM 中配置的登录限制。在测试配置期间，请保留一条可用的管理员恢复途径。

示例中用 `https://litellm.example.com` 表示 LiteLLM 部署，用 `https://your-org.okta.com` 表示 Okta 组织。请替换为你自己的值。应使用 Okta 登录域名，而不是包含 `-admin` 的管理控制台域名。

## 支持的功能

| 功能 | 行为 |
| --- | --- |
| SP 发起的 OIDC SSO | 用户从 LiteLLM 管理界面发起登录。 |
| IdP 发起的 OIDC SSO | 用户在 Okta 仪表板上点击 LiteLLM Gateway 磁贴，由 LiteLLM 启动 OIDC 授权流程。 |
| 即时开通（Just-In-Time provisioning） | 首次成功 SSO 登录时，若用户的 LiteLLM 账户尚不存在则自动创建。 |
| XAA 资源访问 | 经批准的应用可以代表用户请求访问 LiteLLM 的 LLM 或 MCP API。需通过下方链接的资源应用指南单独配置。 |

该集成使用授权码流程（authorization code flow）和 Okta 的组织授权服务器，不包含 SCIM 开通、组推送或单点登出（Single Logout）。移除 Okta 分配会阻止后续 SSO 登录，但不会删除 LiteLLM 用户，也不会吊销已有的 LiteLLM 会话和凭据。这些内容请在 LiteLLM 中作为离职流程的一部分进行管理。

## 第 1 步：在 Okta 中添加 LiteLLM Gateway

1. 在 Okta 管理控制台中，打开 **Applications and Resources > Applications**（或 **Applications > Applications**），然后选择 **Browse App Catalog**。
2. 搜索 **LiteLLM Gateway**，打开该集成并选择 **Add Integration**。
3. 在 **LiteLLM hostname (without https:// or trailing slash)** 中只填部署主机名，例如 `litellm.example.com`。不要填协议、`/ui` 之类的路径或结尾斜杠。
4. 完成应用创建流程。在应用的 **Sign On** 标签页中，把 **Client ID** 和 **Client secret** 复制到部署的密钥管理器（secret manager）。这些凭据属于该客户的 Okta 应用实例。
5. 打开 **Assignments**，为可登录 LiteLLM 的用户或组分配应用。对需要 IdP 发起登录的用户，请保持应用磁贴可见。

主机名决定了以下 SSO URL：

| 用途 | 示例 |
| --- | --- |
| 登录回调 | `https://litellm.example.com/sso/callback` |
| 从 Okta 发起登录 | `https://litellm.example.com/sso/key/generate` |
| LiteLLM 管理界面 | `https://litellm.example.com/ui` |

在配置 XAA 之前先确定最终主机名。其资源授权服务器签发者（issuer）必须与部署后的网关 URL 完全一致。

## 第 2 步：配置 LiteLLM SSO

在 LiteLLM 部署中设置以下环境变量。客户端密钥请从密钥管理器注入，示例中只是占位符。请使用上一步创建的 **LiteLLM Gateway** 应用实例的凭据。

```dotenv
PROXY_BASE_URL="https://litellm.example.com"
GENERIC_CLIENT_ID="<client-id-from-the-LiteLLM-Gateway-Okta-app>"
GENERIC_CLIENT_SECRET="<client-secret-from-the-same-Okta-app>"
GENERIC_AUTHORIZATION_ENDPOINT="https://your-org.okta.com/oauth2/v1/authorize"
GENERIC_TOKEN_ENDPOINT="https://your-org.okta.com/oauth2/v1/token"
GENERIC_USERINFO_ENDPOINT="https://your-org.okta.com/oauth2/v1/userinfo"
GENERIC_SCOPE="openid profile email"
GENERIC_INCLUDE_CLIENT_ID="false"
GENERIC_CLIENT_USE_PKCE="true"
GENERIC_USER_ID_ATTRIBUTE="sub"
GENERIC_USER_EMAIL_ATTRIBUTE="email"
GENERIC_USER_DISPLAY_NAME_ATTRIBUTE="name"
GENERIC_USER_FIRST_NAME_ATTRIBUTE="given_name"
GENERIC_USER_LAST_NAME_ATTRIBUTE="family_name"
```

保持 `GENERIC_CLIENT_STATE` 不设置，让 LiteLLM 为每次登录生成新的 state。更新配置后，按照你平常的部署流程重启网关。如果已经通过管理界面保存过 SSO 设置，请将其与部署配置对齐，确保 LiteLLM 使用同一个客户端和同一批端点。

对于该目录集成，请使用上文展示的组织（org）端点。`/oauth2/default` 端点属于自定义授权服务器，不用于 OIN SSO。不要向 `GENERIC_SCOPE` 添加 `offline_access` 或 XAA API 作用域。

声明（claim）映射如下：

| Okta 声明 | LiteLLM 用途 |
| --- | --- |
| `sub` | LiteLLM 用户的稳定身份标识。 |
| `email` | 用户邮箱地址。 |
| `name` | 显示名，存储为用户别名（alias）。 |
| `given_name`, `family_name` | 登录时收到的名字与姓氏；当缺少合适的显示名时，LiteLLM 可以将两者拼接为别名。 |

LiteLLM 会把用户拼接后的显示名存入 `user_alias`；本指南不要求在数据库中单独提供名字和姓氏字段。请保持以 `sub` 作为身份映射，这样即使邮箱或姓名变化，配置中的身份键也不会改变。对于已有部署，在更改该设置前请先核对既有的用户映射。

请通过 [SSO 权限](./access_management/sso_permissions.md)配置 LiteLLM 的角色、团队成员身份以及模型或 MCP 权限。仅登录成功并不会授予代理管理员权限，也不会自动开放所有模型和工具。

## 第 3 步：测试 SP 发起的 SSO

1. 在全新的浏览器会话中打开 `https://litellm.example.com/ui`，选择 **SSO**。
2. 使用已分配的用户在 Okta 登录页完成认证，包括组织策略要求的全部认证方式。
3. 确认最终以目标用户身份回到 LiteLLM 管理界面，并核对显示的身份与邮箱。

直接登录入口是 `https://litellm.example.com/sso/key/generate`。

## 第 4 步：测试 IdP 发起的 SSO

1. 在全新的浏览器会话中，以已分配的用户身份登录 Okta End-User Dashboard。
2. 点击 **LiteLLM Gateway** 应用磁贴。
3. 确认 LiteLLM 管理界面以该用户身份打开，且身份与邮箱符合预期。

## 第 5 步：验证即时开通

1. 选择一个尚无 LiteLLM 账户的已分配 Okta 用户。确认该用户在 Okta 中已填写名字、姓氏和邮箱，且 LiteLLM 的登录限制允许该用户登录。
2. 完成上文任意一种登录流程。无需预先创建该用户的 LiteLLM 账户。
3. 以 LiteLLM 管理员身份打开 **Internal Users**，确认存在一条新用户记录，其邮箱和拼接后的显示名符合预期。按上述映射，新用户的身份来自 Okta 的 `sub` 声明。
4. 登出后用同一用户再次登录。确认复用的是既有账户，且其权限设置合理。

JIT 在交互式 SSO 过程中创建 LiteLLM 用户。而 XAA 资源访问要求用户在 LiteLLM 中已存在，并拥有所请求操作所需的模型或 MCP 权限。

## 配置 XAA 资源访问

要让其他应用代表用户调用 LiteLLM，请按照 [LiteLLM as resource app: Okta setup](https://docs.litellm.ai/docs/proxy/id_jag/resource_app?idp=okta#okta) 操作。该配置与管理界面登录相互独立，需要 JWT 认证、数据库、用于断言重放防护的共享 Redis，以及在 LiteLLM 中注册并获允许的发起方应用。

资源签发者（issuer）与 ID-JAG 受众（audience）都是网关的裸 HTTPS 源（origin），例如 `https://litellm.example.com`。LiteLLM 的令牌端点位于 `/token`，授权服务器元数据位于 `/.well-known/oauth-authorization-server`。

| XAA 作用域 | API 访问范围 |
| --- | --- |
| `litellm:llm` | LLM API 路由，受用户的 LiteLLM 权限约束。 |
| `litellm:mcp` | MCP 网关路由，受用户的 LiteLLM 权限约束。 |
| `litellm:llm litellm:mcp` | 以上两组路由。 |

在 LiteLLM 资源应用上启用 Cross App Access，把发起调用的 AI 代理连接到该应用，并选择该代理所需的作用域。连接的 client ID 必须对应发起方应用在 LiteLLM 的注册项。该资源注册的客户端凭据与上文使用的 LiteLLM Gateway OIDC SSO 凭据相互独立；完整的注册与交换流程请参考资源应用指南。

如果应用同时需要 LLM 和 MCP 访问，请同时请求两个作用域，并使用裸网关源作为这种组合访问的资源标识符；以 `/mcp` 结尾的仅 MCP 资源标识符会把访问限制在 MCP 路由。

## 故障排查

| 现象 | 检查项 |
| --- | --- |
| Okta 报告重定向 URI 无效 | Okta 应用中的主机名与 `PROXY_BASE_URL` 必须指向同一个部署。回调地址严格为 `https://<hostname>/sso/callback`。 |
| 登录返回 `invalid_client` 或 `invalid_client_secret` | 从同一个 LiteLLM Gateway Okta 应用实例复制 client ID 和有效密钥。检查是否存在过期密钥或冲突的已保存 SSO 设置。 |
| 用户无法打开应用，或应用磁贴缺失 | 检查该用户的 Okta 应用分配、磁贴可见性以及适用的 Okta 策略。 |
| Okta 认证成功但 LiteLLM 拒绝访问 | 检查 LiteLLM 的邮箱域名限制、UI 访问模式、用户角色、数据库连通性和许可。 |
| 未创建新用户 | 检查网关日志、数据库可用性，以及该用户是否已存在。确认该已分配用户符合 LiteLLM 的登录限制。 |
| 缺少姓名或邮箱 | 请求 `openid profile email`，补全 Okta 用户资料，并使用上述显式声明映射。手动设置的既有别名可以保持不变。 |
| XAA 拒绝受众或资源 | 检查 LiteLLM 资源应用注册的签发者、网关的 `PROXY_BASE_URL` 以及 ID-JAG 受众。全程使用同一个稳定源。 |
| XAA 只授权一类 API | 确认资源连接和令牌请求中包含了目标作用域。LLM 与 MCP 组合访问需要同时具备两个作用域和裸源资源标识符。 |

更多登录故障排查内容见 [LiteLLM OIDC SSO 指南](./admin_ui_sso.md#%E6%95%85%E9%9A%9C%E6%8E%92%E6%9F%A5)。如需针对具体部署的帮助，请联系你的 LiteLLM 管理员或既有的 LiteLLM 企业版支持渠道。反馈时请附上 LiteLLM 版本、受影响的流程和报错信息；不要提供客户端密钥、令牌和密码。
