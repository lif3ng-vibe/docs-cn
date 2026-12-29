---
title: 控制技能的访问权限
sidebar_label: 控制访问权限
description: 将技能设为私有，向指定的 LiteLLM 密钥与团队授权，并查看某个成员可以使用哪些技能。
---

# 控制技能的访问权限

新技能在发布时会进入公开的 marketplace。私有 Git 仓库并不会限制已发布技能的访问。

## 开始之前

`LITELLM_MASTER_KEY` 请使用代理管理员密钥。把 `https://your-proxy` 替换为你的网关 URL，把 `internal-runbook` 替换为一个已存在的技能名称。

## 将技能设为私有

<SinceVersion v="1.110.0" />

取消发布该技能，把它从公开目录与匿名访问的 Claude Code marketplace 中移除。LiteLLM 会保留该技能及其访问授权。

```bash
curl --fail-with-body -X POST https://your-proxy/skill-hub/skills/internal-runbook/unpublish \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY"
```

要把技能重新公开，把 `unpublish` 换成 `publish` 即可。可见性变更会保留当前版本。

## 向密钥或团队授权

在仪表板中打开该密钥或团队。在 **Allowed Skills**（允许的技能）下选中该私有技能并保存更改。

要通过 API 创建一个能访问 `internal-runbook` 的密钥，请设置 `object_permission.skills`。

```bash
curl -X POST https://your-proxy/key/generate \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{"object_permission": {"skills": ["internal-runbook"]}}'
```

如果密钥与其所属团队都指定了技能，LiteLLM 只会授予同时出现在两个列表中的技能。如果只有一个列表，LiteLLM 就使用那个列表。

## 验证访问权限

把 `LITELLM_API_KEY` 设为你已授权的密钥，再用它请求该技能。

```bash
curl --fail-with-body https://your-proxy/skill-hub/skills/internal-runbook   -H "Authorization: Bearer $LITELLM_API_KEY"
```

在响应中查找 `"name": "internal-runbook"`。如果请求失败，请检查密钥与团队两侧的 **Allowed Skills**（允许的技能）。代理管理员能看到所有技能，所以这项检查请使用成员密钥。

## 后续步骤

- [用 LiteLLM 密钥下载私有技能](./api.md#browse-and-download)。
- [在 Claude Code 中使用私有技能](./claude_code.md#use-private-skills)。
