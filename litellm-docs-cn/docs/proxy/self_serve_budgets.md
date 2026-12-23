---
title: 自助预算变更
description: 让密钥持有者在无需管理员的情况下调低、或在限制内调高自己的虚拟密钥预算，并说明哪些管理员可以在 /key/update 上变更密钥预算。
---

# 自助预算变更

<SinceVersion v="1.107.0" />

`general_settings.self_serve_budget_policy` 允许创建虚拟密钥（virtual key）且仍持有它的人在没有管理员参与的情况下修改该密钥的 `max_budget`、`budget_limits` 和 `budget_duration`。默认值为 `disabled`，该策略不允许的变更一律由下文的[管理员规则](#team-admins-and-member_key_budgets)决定。

## 工作方式

在 `/key/update` 上，LiteLLM 会将请求与密钥已存储的预算进行比较，并把变更归入三类之一：收紧预算、放宽预算，或触碰始终需要管理员的字段——即 `spend`、`soft_budget`、`budget_id`，以及已关联 `budget_id` 的密钥上的 `max_budget` 和 `budget_duration`。当调用方的 `user_id` 同时匹配密钥的 `user_id` 和 `created_by` 时，由该策略决定这位持有者能否进行此项变更。其余情况都交给管理员规则处理，管理员规则会以 403 拒绝其他调用方。对团队密钥而言，在团队中没有任何角色的调用方，或 `team_member_permissions` 中没有 `/key/update` 的成员，会先收到 401。该策略同样作用于发送到 `/key/regenerate` 的预算字段。<SinceVersion v="1.114.0-rc.1" />

| 取值 | 密钥持有者无需管理员可变更的内容 |
| --- | --- |
| `disabled`（默认） | 无 |
| `lower_only` | 调低 `max_budget`，或为原本没有上限的密钥设置一个；新增窗口或调低某个窗口的上限；或清除 `budget_duration` |
| `ceiling` | `lower_only` 允许的一切，外加调高或移除 `max_budget`、调高、删除或重命名窗口、设置或修改 `budget_duration`——上限是 `/key/generate` 本来允许该持有者设置的程度。`key_generation_settings` 的角色门槛仍然生效：不是团队管理员的团队成员需要在 `team_member_permissions` 中拥有 `/key/generate`，任何上限都不得超过调用方自身的 `max_budget`（如[虚拟密钥预算](./key_budgets.md#%E5%B7%A5%E4%BD%9C%E5%8E%9F%E7%90%86)所述），并且当 `upperbound_key_generate_params.max_budget` 已设置时不能移除 `max_budget` |

在 `ceiling` 之下，超过调用方自身 `max_budget` 的上限会返回 400。从 Admin UI 会话编辑团队密钥时没有这种上限；而本身也是该密钥所属团队或其组织管理员的持有者走管理员路径，同样没有上限。窗口按 `budget_duration` 精确字符串匹配，因此把 `7d` 重命名为 `1w` 会丢掉一个窗口。发送 `budget_limits` 始终算作一次变更，即使是完全相同的列表，策略也将其视为收紧。新的 `budget_duration` 算作放宽，因为它会重启重置计划。<SinceVersion v="1.109.0" /> 但在没有 `max_budget` 的密钥上，它不算预算变更。

在 `config.yaml` 的 `general_settings` 下设置该策略，或通过 `/config/update` 设置。Admin UI 中没有对应的开关，但密钥编辑表单会调用 `/key/update` 并遵循该策略。除上述三个值之外的取值会记录一条警告并按 `disabled` 处理。使用 `lower_only` 时，持有者可以在其密钥的周窗口下新增一个更严格的日窗口。

```bash
curl -X POST "$LITELLM_BASE_URL/key/update" \
  -H "Authorization: Bearer $OWNER_KEY" \
  -H "Content-Type: application/json" \
  -d '{"key": "<key>", "budget_limits": [{"budget_duration": "7d", "max_budget": 50}, {"budget_duration": "24h", "max_budget": 5}]}'
```

## 支持的范围

该策略只覆盖虚拟密钥。[内部用户](./internal_user_budgets.md)、团队、团队成员、组织和项目预算仍由管理员管理。

### 团队管理员与 `member_key_budgets` {#team-admins-and-member_key_budgets}

无论策略取值如何，以下针对 `/key/update` 预算字段的规则始终适用。

| 调用方 | 密钥 | 可变更的预算字段 |
| --- | --- | --- |
| 代理管理员 | 任意密钥 | 全部 |
| 团队管理员 | 他们在该团队中自己的密钥，以及无持有者的团队密钥 | 全部 |
| 拥有 `member_key_budgets` 的团队管理员 <SinceVersion v="1.104.0" /> | 团队中其他成员持有的密钥 | `max_budget`、`budget_duration`、`soft_budget` 和 `budget_limits`，且请求不得变更其他字段 |
| 团队所属组织的管理员 | 团队中的任意密钥，前提是其本人为团队成员且 `team_member_permissions` 中含 `/key/update` | 全部 |
| 拥有 `/key/update` 的团队成员 | 其创建且仍持有的密钥 | 策略允许的范围 |

没有 `member_key_budgets` 时，团队管理员对其他成员持有的密钥执行 `/key/update` 会返回 403，无论变更什么内容。代理管理员可以通过在 `general_settings.team_admin_editable_team_fields` 中加入 `member_key_budgets`，把该权限授予代理上的所有团队管理员，参见[选择团队管理员可编辑的内容](./access_control.md#%E9%80%89%E6%8B%A9%E5%9B%A2%E9%98%9F%E7%AE%A1%E7%90%86%E5%91%98%E5%8F%AF%E7%BC%96%E8%BE%91%E7%9A%84%E5%AD%97%E6%AE%B5)。
