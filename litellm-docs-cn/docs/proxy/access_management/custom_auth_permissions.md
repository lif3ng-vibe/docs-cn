---
title: 自定义身份验证权限
sidebar_label: 自定义身份验证权限
description: 配置在自定义身份验证之后执行的授权检查。
---

# 自定义身份验证权限

{/* keep-version-note */}

在[配置自定义身份验证处理器](../custom_auth.md)之后，可使用本参考。处理器会用一个 `UserAPIKeyAuth` 对象标识调用方；下文的字段与标志决定了 LiteLLM 会强制执行哪些权限和限制。

## 哪些会被强制执行 {#what-gets-enforced}

| 目标 | 配置位置 | 所需标志 |
| --- | --- | --- |
| 密钥 / 用户 / 团队 / 终端用户速率限制 | 返回的对象（`rpm_limit`、`team_tpm_limit` 等） | 无 |
| 按模型速率限制（密钥 / 团队范围） | 返回对象上的 `metadata` / `team_metadata` | 无 |
| 按模型速率限制（项目范围） | 项目记录（`model_tpm_limit` / `model_rpm_limit`） | `custom_auth_run_common_checks` |
| 团队 / 用户 / 项目预算 | 团队 / 用户 / 项目记录 | `custom_auth_run_common_checks` |
| 团队 / 用户 / 项目模型白名单 | 团队 / 用户 / 项目记录 | `custom_auth_run_common_checks` |
| 终端用户预算 | 终端用户记录 | `custom_auth_run_common_checks` 或 `enable_post_custom_auth_checks` |
| 密钥模型白名单（`models`） | 返回的对象 | 两个标志都需开启 |
| 密钥按模型预算（`model_max_budget`） | 返回的对象 | `enable_post_custom_auth_checks` |
| 密钥过期时间（`expires`） | 返回的对象 | `enable_post_custom_auth_checks` |
| 密钥标量预算（`max_budget` / `soft_budget`） | 不支持；请改用分范围预算 | 不适用 |

**注意**：标志关闭时，项目级按模型限制可以放在返回对象的 `project_metadata` 上；但标志一旦开启，数据库中的项目记录就会覆盖它，所以请直接配置在项目记录上。（通过 `team_metadata` 配置的团队级按模型限制始终读取对象。）

示例见[强制执行预算与模型访问](#enforce-budgets-and-model-access)与[密钥级强制执行](#key-level-enforcement)。

## 返回对象上的控制项

### 速率限制 {#rate-limits}

下文所有范围都直接依据返回的对象执行，不需要任何标志。

```python
def UserAPIKeyAuth(
    # Key
    tpm_limit: Optional[int] = None,
    rpm_limit: Optional[int] = None,
    # User
    user_tpm_limit: Optional[int] = None,
    user_rpm_limit: Optional[int] = None,
    # Team
    team_tpm_limit: Optional[int] = None,
    team_rpm_limit: Optional[int] = None,
    # Per team-member
    team_member_tpm_limit: Optional[int] = None,
    team_member_rpm_limit: Optional[int] = None,
    # Per end-user
    end_user_tpm_limit: Optional[int] = None,
    end_user_rpm_limit: Optional[int] = None,
    # Per-model (key / team scoped)
    metadata: Dict = {},          # e.g. {"model_tpm_limit": {...}, "model_rpm_limit": {...}}
    team_metadata: Optional[Dict] = None,  # same keys, team scoped
): ...
```

:::note

按模型速率限制从 `metadata`（密钥）与 `team_metadata`（团队）中读取，以模型名称为键。模型键必须与请求的 `model` 字符串完全一致，否则该限制会被静默跳过。

对象上也存在 `rpm_limit_per_model` / `tpm_limit_per_model`，但并不生效；请改用 `metadata` / `team_metadata`，或使用项目记录（见下文）。

:::

### 其他控制项 {#advanced}

```python
def UserAPIKeyAuth(
    max_parallel_requests: Optional[int] = None,      # Concurrent request limit
    allowed_model_region: Optional[AllowedModelRegion] = None,  # Geographic restrictions
    blocked: Optional[bool] = None,                   # Whether the key is blocked
    config: Dict = {},                                # Configuration settings
): ...
```

### 对象权限（MCP、智能体等） {#object-permission-mcp-agents-etc}

```python
from litellm.proxy._types import LiteLLM_ObjectPermissionTable, UserAPIKeyAuth
from litellm.proxy.mcp_server.mcp_server_manager import (
    global_mcp_server_manager,
)

def _server_id(name: str) -> str:
    server = global_mcp_server_manager.get_mcp_server_by_name(name)
    if not server:
        raise ValueError(f"Unknown MCP server '{name}'")
    return server.server_id

object_permission = LiteLLM_ObjectPermissionTable(
    mcp_servers=[_server_id("deepwiki"), _server_id("everything")], # MCP servers this key is allowed to use
    mcp_tool_permissions={"deepwiki": ["search", "read_doc"]},      # optional per-server tool allow-list
)

UserAPIKeyAuth(
    object_permission=object_permission,
)
```

## 强制执行预算与模型访问 {#enforce-budgets-and-model-access}

设置 `custom_auth_run_common_checks: true`，即可在自定义身份验证之外同时执行预算与模型访问控制：

```yaml
general_settings:
  custom_auth: custom_auth.user_api_key_auth
  custom_auth_run_common_checks: true
```

你的处理器只需返回相应的 ID；预算与白名单配置在对应的数据库记录上（通过 `/team/new`、`/user/new`、`/project/new`、`/customer/new` 或管理界面（Admin UI）创建），由 LiteLLM 加载并执行。

例如，为团队配置预算与模型白名单：

```bash
curl -X POST 'http://localhost:4000/team/new' \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "team_id": "eng-team",
    "max_budget": 100,
    "models": ["{{openai_small}}", "{{anthropic}}"]
  }'
```

```python
# ...then return that team_id from custom auth:
return UserAPIKeyAuth(api_key=api_key, team_id="eng-team")
```

对于项目级按模型速率限制，请在项目记录上设置 `model_tpm_limit` / `model_rpm_limit`（以模型名称为键），并返回对应的 `project_id`：

```python
# On the project record (via /project/new or the UI):
#   model_tpm_limit = {"{{openai_large}}": 100000, "{{anthropic}}": 50000}
#   model_rpm_limit = {"{{openai_large}}": 100,    "{{anthropic}}": 200}
```

:::note

- 项目记录的元数据会替换你在返回对象上设置的任何 `project_metadata`，因此项目级按模型限制应配置在项目记录上，而不是返回对象上。
- 对于按模型速率限制，模型键必须与请求的 `model` 字符串完全一致，否则该限制会被静默跳过。

:::

### 密钥 `models` 与项目 `models` 的区别 {#key-models-vs-project-models}

这是两套相互独立的控制：

| 字段 | 在哪一层执行 | 权威来源 |
| --- | --- | --- |
| `UserAPIKeyAuth` 上的 `models` | 密钥级白名单 | 你在自定义身份验证中返回的值 |
| `UserAPIKeyAuth` 上的 `project_id` | 项目级白名单 | **LiteLLM 数据库中项目记录**上的 `models` |

空的 `models` 列表（`[]`）表示不做限制。名称必须与配置中的模型组一致（支持通配符）。参见[项目管理](../project_management.md)与[配置项](/docs/proxy/config_settings#litellm_settings-%E5%8F%82%E8%80%83)。

## 密钥级强制执行 {#key-level-enforcement}

以下各项依据返回的对象执行，但前提是同时设置了 `litellm.enable_post_custom_auth_checks: true`：

```yaml
general_settings:
  custom_auth: custom_auth.user_api_key_auth
  custom_auth_run_common_checks: true   # required for the key models allowlist

litellm_settings:
  enable_post_custom_auth_checks: true
```

```python
return UserAPIKeyAuth(
    api_key=api_key,
    models=["{{openai_small}}"],                                   # key model allowlist (needs both flags)
    model_max_budget={"{{openai_large}}": {"budget_limit": 100, "time_period": "30d"}},  # key per-model budget
)
```

在设置了 `end_user_id` 的情况下，这条路径也会执行终端用户预算以及按模型的终端用户预算。若要拒绝已过期的凭证，请按[令牌过期](../custom_auth.md#%E4%BB%A4%E7%89%8C%E6%9C%89%E6%95%88%E6%9C%9F)中的说明返回其原始过期时间。
