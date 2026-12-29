---
description: 设置 LiteLLM Artifacts 允许的最宽受众范围，并查看某个页面适用哪一层限制。
---

# 设置共享限制

<SinceVersion v="1.115.0" />

代理管理员可以为网关设置默认的受众上限，并针对单个 Artifact、用户、团队或组织设置例外。每层限制控制的是所有者能把页面[共享](./sharing.md)到多宽的范围，它本身不会主动共享任何页面。

LiteLLM 会按 Artifact、所有者、发布团队、组织、网关的顺序检查，取找到的第一层限制。更具体的规则可以在继承限制的基础上放宽或收紧。

| `max_audience` | 允许的最宽受众 |
|---|---|
| `none` | 仅所有者和代理管理员。 |
| `users` | 被邀请的人。 |
| `team` | 被邀请的人以及发布团队。 |
| `org` | 在上述基础上加上页面所属组织。 |
| `everyone` | 所有已登录用户（前提是网关允许跨组织共享）。 |
| `public` | 任何持有链接的人（前提是同时启用了 `allow_public_links`）。 |

## 查看生效的限制

使用你环境中的代理管理员密钥，填入 `LITELLM_ADMIN_KEY`。把 `LITELLM_BASE_URL` 设置为不带末尾斜杠的网关 URL，把 `ARTIFACT_ID` 设置为发布时返回的 ID。

```bash
curl -fsS "$LITELLM_BASE_URL/artifact/sharing_limit/effective?artifact_id=$ARTIFACT_ID" \
  -H "Authorization: Bearer $LITELLM_ADMIN_KEY"
```

返回结果会给出受众上限以及设定该上限的层级。如果想在发布前检查，可以传入 `user_id` 和密钥的 `team_id` 来代替 `artifact_id`。

## 设置网关默认值与团队例外

下面的例子把整个网关的共享范围收紧为仅限单独邀请，然后允许某个团队与其组织共享。把 `TEAM_ID` 设置为该团队的 ID。

```bash
curl -fsS -X PUT "$LITELLM_BASE_URL/artifact/sharing_limit/gateway" \
  -H "Authorization: Bearer $LITELLM_ADMIN_KEY" -H "Content-Type: application/json" \
  -d '{"max_audience": "users"}'

curl -fsS -X PUT "$LITELLM_BASE_URL/artifact/sharing_limit/team/$TEAM_ID" \
  -H "Authorization: Bearer $LITELLM_ADMIN_KEY" -H "Content-Type: application/json" \
  -d '{"max_audience": "org"}'
```

对用该团队密钥发布的页面检查其生效限制。在团队层级预期得到 `org`，除非存在用户或 Artifact 例外且优先级更高。其他有效的例外路径使用 `organization`、`user` 或 `artifact` 加对应 ID。

更严的限制会阻止超出范围的新共享，并挂起超出范围的既有访问。解除限制后，这些共享会恢复。所有者和代理管理员始终保留访问权。

## 删除例外

向同一路径发送 `DELETE` 即可恢复继承。

```bash
curl -fsS -X DELETE "$LITELLM_BASE_URL/artifact/sharing_limit/team/$TEAM_ID" \
  -H "Authorization: Bearer $LITELLM_ADMIN_KEY"
```

`GET /artifact/sharing_limit/list` 最多返回 100 条限制，按最近修改排序。在 `has_more` 为 true 时把 `offset` 每次增加 100。最多可设置 500 条限制。删除目标对象时请一并清理过期的例外，因为复用 ID 也会复用其限制。
