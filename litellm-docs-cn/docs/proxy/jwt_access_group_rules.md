---
sidebar_label: 把身份映射到访问组
---

# 把身份映射到访问组

<SinceVersion v="1.110.0" />

<EnterpriseFeature feature="JWT authentication" />

基于 JWT 声明（claims）授予[访问组（Access Groups）](./access_groups.md)。例如，任何 `groups` 声明包含 `Anthropic_Access` 的令牌，都会获得 `claude-models` 访问组中的模型。

规则在每次请求时评估，绝不持久保存到密钥上。命中多条规则的令牌会得到所有这些组，并叠加到其已有访问之上。规则永远不会移除访问权限。

## 设置步骤

先完成[身份提供商设置](./token_auth.md)，然后在界面（UI）或 API 中创建访问组，并为每个组添加它应授予的模型。接着把规则添加到 `general_settings` 中，与你的 JWT 设置并列。

```yaml
general_settings:
  access_group_rules:
    - attribute: jwt_claims.groups
      contains: Anthropic_Access
      access_group: claude-models

    - attribute: jwt_claims.groups
      contains: Gemini_Access
      access_group: gemini-models

    - attribute: jwt_claims.groups
      contains: Codex_Access
      access_group: codex-models
```

声明取值与组名仅作示意。

## 规则字段

| 字段 | 说明 |
|-------|-------------|
| `attribute` | 要检查的点路径（dot path）。必须以 `jwt_claims`、`user_id` 或 `user_role` 开头，例如 `jwt_claims.realm_access.roles`。 |
| `contains` | 当属性是一个列表且包含该取值时匹配。 |
| `equals` | 当属性等于该取值时匹配。`contains` 与 `equals` 必须且只能设置其中一个。 |
| `access_group` | 既有访问组的名称。 |

声明缺失或组名未知时，不会授予任何访问组。
