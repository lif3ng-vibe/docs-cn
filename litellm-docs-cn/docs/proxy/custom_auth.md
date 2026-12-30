---
keywords: [custom authentication hook, custom auth function]
---

# 自定义认证（Custom Auth）

用一个 Python 处理函数来认证 API 请求：由它校验你的应用凭证，并返回调用者在 LiteLLM 中的身份。

## 工作原理

LiteLLM 会把 FastAPI 的 `Request` 对象和 Bearer 凭证传给你的异步处理函数。校验通过后返回 `UserAPIKeyAuth`，校验失败则抛出异常以拒绝请求。返回的身份信息用于用量归属（usage attribution）以及已配置的各项授权检查。

:::warning[自定义认证的强制范围]

返回 `UserAPIKeyAuth` 并不会启用所有授权检查。直接设置在该对象上的速率限制会立即生效；预算和模型访问控制则需要额外的开关。请通过[自定义认证权限](https://docs.litellm.ai/docs/proxy/access_management/custom_auth_permissions)进行配置。

:::

## 前提条件

先准备好一个可运行的代理和一个已配置的模型；下文示例使用 `my-model`。让你的 Python 模块与 `config.yaml` 位于同一目录，或位于代理的 Python 导入路径上。把示例所用的凭证存放在代理的 `CUSTOM_AUTH_TOKEN` 环境变量中。

如果你已有认证服务，请把示例中的凭证比对逻辑替换为该服务的校验逻辑，并返回其验证通过的身份。

<a id="usage"></a>

## 设置

### 1. 编写处理函数 {#1-create-a-custom-auth-file}

把下面的内容保存为 `custom_auth.py`。该示例校验某一应用的凭证，并将其标识为 `integration-client`。

```python title="custom_auth.py"
import os
from secrets import compare_digest

from fastapi import Request
from litellm.proxy._types import ProxyException, UserAPIKeyAuth


async def user_api_key_auth(request: Request, api_key: str) -> UserAPIKeyAuth:
    expected_token = os.environ["CUSTOM_AUTH_TOKEN"]
    if not expected_token or not api_key or not compare_digest(api_key, expected_token):
        raise ProxyException(
            message="Invalid credential",
            type="authentication_error",
            param="api_key",
            code=401,
        )
    return UserAPIKeyAuth(api_key=api_key, user_id="integration-client")
```

### 2. 配置代理 {#2-pass-the-filepath-relative-to-the-configyaml}

把模块名和函数名加进你现有的配置中。模型与数据库设置保持不变。

```yaml title="config.yaml"
general_settings:
  custom_auth: custom_auth.user_api_key_auth
```

### 3. 启动代理 {#3-start-the-proxy}

```bash
litellm --config config.yaml
```

## 测试认证

在客户端环境中把 `CUSTOM_AUTH_TOKEN` 设为同一凭证，然后将其作为 Bearer 令牌发送：

```bash
curl 'http://localhost:4000/v1/chat/completions' \
  -H "Authorization: Bearer $CUSTOM_AUTH_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"model":"my-model","messages":[{"role":"user","content":"Hello"}]}'
```

有效凭证可以通过认证。再用一个错误的凭证重复请求，示例会返回 `401`。如果调用者凭证有效，却被拒绝访问某模型或触发了限制，请单独排查[授权](https://docs.litellm.ai/docs/proxy/access_management/custom_auth_permissions)。

## 配置参考

### 调用者身份 {#userapikeyauth-fields-reference}

<a id="identity"></a>

返回 LiteLLM 用于用量归属的身份字段。当 `custom_auth_run_common_checks: true` 时，这些 `*_id` 字段还会决定要加载哪些数据库记录。

| 字段 | 含义 |
| --- | --- |
| `api_key` | 调用者凭证；LiteLLM 会对其做哈希以供内部使用。 |
| `token` | 哈希后的令牌，供内部使用。 |
| `key_alias` | 凭证的显示名称。 |
| `user_id`、`user_email` | 验证通过的调用者身份。 |
| `user_role` | LiteLLM 角色；见[角色与权限](https://docs.litellm.ai/docs/proxy/access_management/custom_auth_permissions)。 |
| `team_id`、`org_id`、`end_user_id` | 该请求对应的团队、组织和终端用户身份。 |

模型权限、预算和速率限制相关字段，请参考[自定义认证权限](https://docs.litellm.ai/docs/proxy/access_management/custom_auth_permissions)。

### 令牌有效期

把凭证原始的过期时间作为 `expires` 返回，并启用过期检查：

```yaml
litellm_settings:
  enable_post_custom_auth_checks: true
```

下面这个辅助函数接收从你的凭证校验器中取得的过期时间：

```python
from datetime import datetime
from litellm.proxy._types import UserAPIKeyAuth


def authentication_result(api_key: str, expires_at: datetime) -> UserAPIKeyAuth:
    return UserAPIKeyAuth(api_key=api_key, expires=expires_at)
```

请使用带时区信息的过期时间。如果每次请求都基于当前时间重新计算过期时间，凭证的有效期会不断被延长。

### 在自定义凭证之外同时接受虚拟密钥 {#support-litellm-virtual-keys--custom-auth}

<a id="usage-1"></a>

<SinceVersion v="1.72.2" />

<EnterpriseFeature feature="Using Custom Auth with LiteLLM Virtual Keys" />

设置 `mode: auto` 后，LiteLLM 会先尝试自定义处理函数；若它抛出普通异常，则回退到正常的虚拟密钥（virtual key）认证。`ProxyException` 表示明确的拒绝，不会触发回退。

处理函数也可以在校验外部凭证之后，返回一个已有的虚拟密钥字符串。此时 LiteLLM 会走正常流程对该密钥进行认证：

```python title="custom_auth_auto.py"
import os
from secrets import compare_digest

from fastapi import Request


async def user_api_key_auth(request: Request, api_key: str) -> str:
    expected_token = os.environ["CUSTOM_AUTH_TOKEN"]
    if not expected_token:
        raise ValueError("Custom credential is not configured")
    if api_key and compare_digest(api_key, expected_token):
        return os.environ["LITELLM_VIRTUAL_KEY"]
    raise ValueError("Credential not handled by custom auth")
```

把代理上的 `LITELLM_VIRTUAL_KEY` 设为一个已有的密钥，然后配置处理函数：

```yaml
general_settings:
  custom_auth: custom_auth_auto.user_api_key_auth
  custom_auth_settings:
    mode: auto
```

分别用外部凭证和一个已有的虚拟密钥进行测试，两者都应当能通过认证。两种路径都无法接受的凭证会被拒绝。

| 模式 | 行为 |
| --- | --- |
| `on` | 运行自定义处理函数。配置了自定义认证但未设置 `custom_auth_settings` 时也是这一行为。 |
| `off` | 跳过自定义处理函数，使用正常认证。 |
| `auto` | 先尝试自定义处理函数；若抛出普通异常则回退到正常认证。`ProxyException` 会原样抛出。 |

### 返回特定错误 {#bubble-up-custom-exceptions}

像设置示例中那样，抛出带有响应消息和 HTTP 状态码的 `ProxyException`，并让它从处理函数中自然向上传播。如果在捕获后再抛出一个普通异常，预期的响应内容会丢失，而且在 `auto` 模式下还可能触发回退。

## 故障排查

| 症状 | 排查项 |
| --- | --- |
| 处理函数无法导入 | 确认文件名、函数名、导入路径和挂载的文件与 `general_settings.custom_auth` 一致。 |
| 所有凭证都被拒绝 | 确认校验器的配置和密钥存在于代理进程中。 |
| 虚拟密钥在回退之前就被拒绝 | 在 `auto` 模式下，自定义处理函数不处理的凭证应抛出普通异常；`ProxyException` 只用于明确拒绝。 |
| 自定义错误详情消失 | 移除会替换 `ProxyException` 的一刀切异常处理。 |
| 已过期的凭证仍然可用 | 返回其原始的 `expires` 值，并启用 `enable_post_custom_auth_checks`。 |
| 预算或模型限制未生效 | 检查[自定义认证强制执行开关](https://docs.litellm.ai/docs/proxy/access_management/custom_auth_permissions)。 |

## 相关指南

授权相关请参考[自定义认证权限](https://docs.litellm.ai/docs/proxy/access_management/custom_auth_permissions)，凭证管理请参考[虚拟密钥](./virtual_keys.md)，浏览器登录回调请参考[自定义 SSO 钩子](./custom_sso.md)。
