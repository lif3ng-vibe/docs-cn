---
title: 客户管理 RBAC
sidebar_label: RBAC
description: 让用户、团队和组织对客户管理（Customer Management）中的特定应用拥有只读访问权限，代理管理员保留完全控制。
---

# 客户管理 RBAC

<SinceVersion v="1.112.0" />

代理管理员可以看到并管理客户管理（Customer Management）中的一切。其他任何人在被代理管理员授予某个[应用](./applications.md)之前，在那里什么都看不到。授权（grant）会提供对该应用、其客户组织与成员及其用量的只读访问。应用的所有者能看到自己的应用，代理管理员能看到全部应用。

授权复用了已经在控制 MCP 服务器、智能体（agent）和向量存储访问的对象权限（object permissions）。应用授权只是该记录上多出的一个列表，即 `object_permission.apps`，其中存放应用 ID。没有需要学习的独立授权表或授权 API，任何已经在管理用户、团队或组织的工具（例如 Terraform 或 SSO 团队同步）也都能管理这些授权。

## 谁能看到什么

| 调用方 | UI 中的 Customer Management | 读取 | 写入 |
|---|---|---|---|
| 代理管理员 | 所有页面 | 每个应用和每个客户 | 一切 |
| 持有至少一个已授权应用的用户 | Applications 页面，只读 | 仅已授权的应用 | 无 |
| 没有被授权任何应用的用户 | 隐藏 | 无 | 无 |

代理管理员只读账户（proxy admin viewer）在这里被当作普通用户对待，同样需要授权才能读取应用。

一个用户的应用来自三个来源的并集：用户自身的授权、用户所属每个团队的授权，以及用户加入的每个组织的授权。团队或组织上的授权会覆盖其全体成员，因此只要在身份提供方里把某人加入团队，就能让他获得该团队的应用。

## 授权一个应用

先用 `GET /management/v1/apps` 找到应用的 ID，然后把它放进团队、用户或组织的 `object_permission.apps`。只有代理管理员能添加、修改或移除这些 ID。

在管理界面（Admin UI）中，代理管理员打开 Customer Management，进入 Internal Access，选择一个团队、用户或组织，再勾选它可以查看的应用。同样的授权也可以通过 API 完成。要授权一个团队，更新该团队即可。

```bash
curl -X POST "$LITELLM_BASE_URL/team/update" \
  -H "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  -H "Content-Type: application/json" \
  -d '{"team_id": "'"$TEAM_ID"'", "object_permission": {"apps": ["'"$APP_ID"'"]}}'
```

要授权单个用户，更新该用户。

```bash
curl -X POST "$LITELLM_BASE_URL/user/update" \
  -H "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  -H "Content-Type: application/json" \
  -d '{"user_id": "'"$USER_ID"'", "object_permission": {"apps": ["'"$APP_ID"'"]}}'
```

要授权一个组织的全体成员，更新该组织。

```bash
curl -X PATCH "$LITELLM_BASE_URL/organization/update" \
  -H "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  -H "Content-Type: application/json" \
  -d '{"organization_id": "'"$ORGANIZATION_ID"'", "object_permission": {"apps": ["'"$APP_ID"'"]}}'
```

你发送的列表会整体替换已存储的列表，因此请发送该团队、用户或组织应当保留的每一个应用。`object_permission` 中未提及的其他字段不会被改动。要撤销访问，发送不含该应用 ID 的列表；发送空列表则移除全部。

## 被授权者能做什么

被授权者登录管理界面（Admin UI）后，可以在视图切换器中找到 Customer Management。它打开的 Applications 页面只列出自己的应用及其花费与预算，没有任何编辑控件。

同样的范围也适用于 API。`GET /management/v1/apps` 只返回已授权的应用，`GET /management/v1/apps/{app_id}` 对其他任何 ID 返回 `403`。客户组织与成员按应用读取，通过 `GET /management/v1/apps/{app_id}/customer_organizations/{customer_org_id}` 和 `GET /management/v1/apps/{app_id}/customer_members/{customer_member_id}`。应用从未服务过的客户成员返回 `404`，与不存在的 ID 表现一致，因此被授权者无法探知其他应用的客户。

用量路由需要一个已授权的 `app_id`。被授权者省略它或指向其他应用时会得到 `403`。

```bash
curl "$LITELLM_BASE_URL/management/v1/customer_organizations/daily/activity?app_id=$APP_ID&start_date=2026-11-01&end_date=2026-11-30" \
  -H "Authorization: Bearer $GRANTEE_KEY"
```

所有写操作都保留给代理管理员。被授权者尝试创建或修改应用、预算、客户组织或客户成员，或列出可以成为应用的资源时，都会得到 `403`。他们可以读取一个应用是哪种资源类型，但不能更改它。

## 谁能修改授权

只有代理管理员能修改 `object_permission.apps`。在其他任何人被允许编辑对象权限的地方，如果请求把已存储的应用列表原样传回，则会被接受，因此既有的表单和脚本可以继续工作。而他们发出的任何添加或移除应用 ID 的请求，或清空一个持有应用授权的对象权限的请求，都会返回 `403`。

```json
{
  "error": "Only a proxy admin can change access to customer management apps."
}
```

虚拟密钥（virtual key）不携带应用授权。`/key/generate` 和 `/key/update` 会拒绝 `apps` 列表，因为访问权限跟随密钥的拥有者、其团队及其组织。

## 对网关的访问

授权只新增 Customer Management 的访问权限，不会拿走任何东西。被授权者在网关中仍然保留其角色原有的一切能力，UI 与 API 皆然。持有授权的 `internal_user` 仍可以像以前一样创建自己的密钥并调用模型。要把应用的所有者挡在网关之外，可以给他一个权限很小的角色（例如 `internal_user_viewer`），并通过团队来授予应用。
