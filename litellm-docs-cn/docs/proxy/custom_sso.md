# SSO 登录的事件钩子

通过 Python 回调，从上游认证代理读取已验证的身份，或者自定义 SSO 登录后返回的身份。

<EnterpriseFeature feature="SSO">SSO 对最多 5 名用户免费，超出后需要企业版许可。上游认证代理的自定义 UI 登录钩子需要企业版。</EnterpriseFeature>

<a id="overview"></a>

## 工作原理

根据认证发生的环节选择对应的钩子：

| 钩子 | 触发时机 | 返回值 |
| --- | --- | --- |
| `custom_ui_sso_sign_in_handler` | 上游认证代理已完成对用户的认证，钩子读取其身份请求头。 | `OpenID` |
| `custom_sso` | LiteLLM 已完成提供商登录流程，回调接收提供商的用户信息。 | `SSOUserDefinedValues` |

LiteLLM 会使用返回的身份完成登录。角色、团队成员身份和限制请通过 [SSO 权限](https://docs.litellm.ai/docs/proxy/access_management/sso_permissions)配置。

## 前提条件

使用一个已配置好管理界面（Admin UI）、数据库和主密钥（master key）且可正常运行的 LiteLLM 部署。把处理函数模块放在 `config.yaml` 旁边，或放在代理的 Python 导入路径上。

对于上游代理钩子，请配置该代理对请求做认证、剥除客户端自带的身份请求头，并写入它自己验证过的值。把对 LiteLLM 的直接访问限制为只来自该代理。把 `general_settings.trusted_proxy_ranges` 设为它的直连对端 IP 或 CIDR；LiteLLM 会拒绝来自不可信对端的基于请求头的登录。

对于登录后回调，请先配置 [OpenID Connect](./admin_ui_sso.md) 或 [SAML](./saml_sso.md)，并确认正常登录可用。

## 设置

### 从认证代理读取身份请求头 {#option-1-custom-ui-sso-sign-in-handler}

<a id="usage"></a>
<a id="1-create-a-custom-ui-sso-handler-file"></a>

把下面的内容保存为 `custom_ui_sso.py`。请求头名称请按你的认证代理调整。身份缺失时应直接拒绝，而不是分配一个共享的占位用户。

```python title="custom_ui_sso.py"
from fastapi import HTTPException, Request
from fastapi_sso.sso.base import OpenID
from litellm.integrations.custom_sso_handler import CustomSSOLoginHandler


class HeaderIdentityHandler(CustomSSOLoginHandler):
    async def handle_custom_ui_sso_sign_in(self, request: Request) -> OpenID:
        user_id = request.headers.get("x-forwarded-user") or request.headers.get("x-user")
        email = request.headers.get("x-forwarded-email") or request.headers.get("x-email")
        if not user_id or not email:
            raise HTTPException(status_code=401, detail="Missing authenticated identity")
        display_name = (
            request.headers.get("x-forwarded-preferred-username")
            or request.headers.get("x-preferred-username")
            or user_id
        )
        return OpenID(
            id=user_id,
            email=email,
            display_name=display_name,
            provider="oauth-proxy",
        )


custom_ui_sso_sign_in_handler = HeaderIdentityHandler()
```

<a id="2-configure-in-configyaml"></a>

把处理函数实例加进你现有的配置中。示例地址请替换为你认证代理的直连对端地址：

```yaml title="config.yaml"
general_settings:
  custom_ui_sso_sign_in_handler: custom_ui_sso.custom_ui_sso_sign_in_handler
  trusted_proxy_ranges: ["10.0.0.10/32"]
```

### 自定义提供商登录后的身份 {#option-2-custom-sso-handler-post-authentication}

<a id="how-it-works-1"></a>
<a id="usage-1"></a>
<a id="1-create-a-custom-sso-handler-file"></a>

把下面的内容保存为 `custom_sso.py`。回调会在登录后接收提供商的用户信息，并返回 LiteLLM 应使用的稳定用户 ID 和邮箱。

```python title="custom_sso.py"
from fastapi_sso.sso.base import OpenID
from litellm.proxy._types import SSOUserDefinedValues


async def custom_sso_handler(userIDPInfo: OpenID) -> SSOUserDefinedValues:
    if not userIDPInfo.id:
        raise ValueError("The identity provider returned no user ID")
    return SSOUserDefinedValues(
        user_id=userIDPInfo.id,
        user_email=userIDPInfo.email,
        user_role=None,
    )
```

`user_role=None` 会保留已存储的 LiteLLM 角色；新用户默认为 `internal_user_viewer`。显式指定角色则会在每次登录时覆盖它。角色分配请在 [SSO 权限](https://docs.litellm.ai/docs/proxy/access_management/sso_permissions)中配置。

<a id="2-configure-in-configyaml-1"></a>

把回调加进包含提供商设置的同一份配置中：

```yaml title="config.yaml"
general_settings:
  custom_sso: custom_sso.custom_sso_handler
```

<a id="3-start-the-proxy"></a>
<a id="3-start-the-proxy-1"></a>

配置完任意一个钩子后，重启代理：

```bash
litellm --config config.yaml
```

## 测试登录

<a id="4-navigate-to-the-admin-ui"></a>

对于上游代理钩子，通过认证代理打开管理界面并用测试账号登录，确认 LiteLLM 显示的是该账号。来自可信代理但缺少身份请求头的请求，应被示例处理函数拒绝；来自不可信对端的直接请求也应失败。

对于登录后回调，请开启一个全新的浏览器会话，通过你配置的提供商登录，确认 LiteLLM 打开的是预期账号。再次登录，验证稳定的用户 ID 仍然对应同一个账号。

## 配置参考

| 配置项或回调 | 约定 |
| --- | --- |
| `general_settings.custom_ui_sso_sign_in_handler` | `CustomSSOLoginHandler` 实例的模块路径。 |
| `handle_custom_ui_sso_sign_in(request)` | 异步方法，从可信请求中返回 `OpenID` 身份。 |
| `general_settings.trusted_proxy_ranges` | 允许提供身份请求头的直连对端 IP 或 CIDR。 |
| `general_settings.custom_sso` | 接收提供商用户信息的异步函数的模块路径。 |
| `SSOUserDefinedValues` | 提供 `user_id`、`user_email` 以及可选的覆盖值。权限字段见 [SSO 权限](https://docs.litellm.ai/docs/proxy/access_management/sso_permissions)。 |

### 读取更多提供商字段

对于通用提供商，把 `GENERIC_USER_EXTRA_ATTRIBUTES` 设为回调所需的字段。这些字段可以通过 `getattr(userIDPInfo, "extra_fields", None) or {}` 获取。配置方式见 [OIDC 提供商字段映射](./admin_ui_sso.md)。

返回的身份用于认证。用户与团队的生命周期操作见[身份预配](./identity_provisioning.md)。

## 故障排查

| 症状 | 排查项 |
| --- | --- |
| 处理函数无法导入 | 确认模块路径和挂载的 Python 文件。请求头钩子指向实例；`custom_sso` 指向函数。 |
| 请求头登录提示代理不可信 | 为直连到 LiteLLM 的对端配置 `trusted_proxy_ranges`，并确认请求确实经过该代理。 |
| 请求头登录提示缺少身份 | 确认认证代理在验证用户后设置了预期的请求头。 |
| `user_custom_sso must be a coroutine function` | 用 `async def` 定义登录后回调。 |
| 反复登录会创建不同的用户 | 返回稳定且非空的提供商 ID，而不是会变化的邮箱或显示名。 |
| 登录后角色或团队不对 | 检查 [SSO 权限](https://docs.litellm.ai/docs/proxy/access_management/sso_permissions)以及回调中的显式覆盖。 |

## 相关指南

提供商可通过 [OpenID Connect](./admin_ui_sso.md) 或 [SAML](./saml_sso.md) 配置。访问策略使用 [SSO 权限](https://docs.litellm.ai/docs/proxy/access_management/sso_permissions)，用户生命周期管理使用[身份预配](./identity_provisioning.md)，API 请求处理函数使用[自定义认证](./custom_auth.md)。
