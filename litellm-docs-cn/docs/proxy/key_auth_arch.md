# 密钥鉴权的工作原理

本文说明代理（proxy）如何判定一个虚拟密钥（virtual key）能调用哪些模型。重点有两个：密钥带 `team_id` 与不带 `team_id` 时 `models` 字段分别如何求值，以及 `SpecialModelNames` 中那些会改变模型匹配逻辑的哨兵值（sentinel）。组织、团队、用户与密钥之间的关系参见[访问继承](https://docs.litellm.ai/docs/proxy/access_management/inheritance)；配置方法参见[虚拟密钥](./virtual_keys.md)与[模型访问组](./model_access_groups.md)。

## `models` 字段

每条虚拟密钥记录都带有一个 `models` 列表，列表中的条目分为四类：

| 条目 | 含义 |
|---|---|
| 具体模型组 | 来自 `config.yaml` 中 `model_name` 的名称（`gpt-4`、`azure-gpt-3.5`） |
| 通配符 | 与 `model_name` 匹配的提供商前缀模式（`openai/*`、`openai/o1-*`） |
| 访问组 | 在 `model_info.access_groups` 或 `/access_group/new` 下声明的标签；请求时会展开为打上该标签的全部模型 |
| 哨兵值 | `SpecialModelNames` 中保留的特殊字符串（见下文） |

空列表与字面量 `*` 在该层级不施加任何模型限制；其他适用的检查仍会约束请求。

## 哨兵值

这些字符串在 `litellm.proxy._types.SpecialModelNames` 中被保留为枚举值，会直接短路常规匹配流程。

| 哨兵值 | 所属位置 | 效果 |
|---|---|---|
| `all-proxy-models` | 密钥、团队或用户的 `models` 列表 | 在该层级不施加模型限制，效果等同于空列表；其他适用的检查仍然生效。 |
| `all-team-models` | 密钥的 `models` 列表 | 以团队的模型检查为准。若密钥没有 `team_id`，则不在密钥层级施加限制；密钥所有者的用户级模型限制仍然生效。 |
| `no-default-models` | 仅限用户的 `models` 列表 | 在用户路径上直接拒绝，迫使用户经由团队发起请求。通过 `default_internal_user_params.models` 设置，防止 SSO 注册的用户凭空创建拥有全代理访问权限的独立密钥。 |

当密钥挂载了团队时，空的密钥 `models` 列表与 `all-team-models` 都会让团队检查来决定访问范围。两者都不会绕过成员级限制或其他适用的检查。

## 解析：有无 team_id 的区别

独立密钥（不带 `team_id`）必须通过自身的模型检查；若关联了用户，还须通过其所有者的 `user.models` 检查。设置 `personal_key_model_access_from_teams: true` 后，还须落在该用户至少一个团队可用的模型访问范围之内；该设置默认关闭。

挂载团队的密钥必须通过密钥与团队两道模型检查，此外还要满足针对该密钥 `user_id` 的非空成员级 `allowed_models` 限制。所有者的全局 `user.models` 不会约束团队请求。仅凭直接模型列表时，一个持有 `["{{openai_large}}"]` 的密钥挂在一个只含 `["azure-gpt-3.5"]` 的团队下，两个模型都无法调用。经过授权的访问组可以按下文所述追加授权。

模型检查被拒即拒绝请求。可查看代理日志，定位究竟是密钥、团队、用户还是成员关系限制所致。团队配置参见[按 team_id 限制模型](./model_access.md#%E6%8C%89-team_id-%E9%99%90%E5%88%B6%E6%A8%A1%E5%9E%8B)。

团队上配置 `all-proxy-models` 会移除团队级的模型限制，但密钥与成员级检查仍然生效。密钥上配置 `all-team-models` 会移除密钥自身的模型限制，其余适用的检查保持不变。

## 访问组与通配符

访问组的意义在于：把模型加入某个组，所有挂着该组的密钥即刻获得访问权，无需逐条修改密钥记录。标签本身存储在密钥或团队上；鉴权检查时才做展开，查找哪些部署在 `model_info.access_groups` 中带有这个标签。通配符的解析方式相同，只是匹配对象是 `model_name` 而非标签；通配符自身也可以加入访问组，从而把某个子系列单独划出（`openai/*` 属于 `default-models`，`openai/o1-*` 属于 `restricted-models`，于是只持有 `default-models` 的密钥无法调用 `o1` 系列）。参见[模型访问组](./model_access_groups.md)。

通过 `access_group_ids` 挂载的[统一访问组](./access_groups.md)同样可以授予模型访问权。当一个组通过 `assigned_key_ids` 或 `assigned_team_ids` 授权了该密钥或其团队时，挂在密钥上的组可以授予超出团队直接模型列表之外的访问权。成员级 `allowed_models` 限制仍然生效。

## 主密钥会跳过哪些检查

主密钥（master key）会与配置的密值比对校验，并解析为代理管理员身份，不经过虚拟密钥的模型允许列表。它是一种拥有广泛模型访问权的运维凭据。常见的请求检查仍然会执行，包括适用的终端用户限制与预算；管理员身份并不会停用所有请求检查。参见[主密钥轮换](./master_key_rotations.md)。

## 相关文档

[模型访问](./model_access.md) · [模型访问组](./model_access_groups.md) · [虚拟密钥](./virtual_keys.md) · [多租户架构](./multi_tenant_architecture.md)
