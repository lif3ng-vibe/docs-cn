---
title: 管理面向客户提供服务的应用
sidebar_label: 应用
description: 查看所有以客户名义调用 LiteLLM 的应用，控制哪些应用可以创建新客户，并为应用设置专属附加费。
---

# 管理面向客户提供服务的应用

<SinceVersion v="1.112.0" />

应用（application）是你的产品中代替客户调用 LiteLLM 的部分，例如一个对话助手或搜索功能。LiteLLM 不会让你额外维护一份应用记录。网关中有一个设置用来定义「什么算一个应用」——团队（Team）、项目（Project）或虚拟密钥（Virtual Key）——该类型下的所有既有资源都会成为应用。一个请求归属于它认证时所用的团队、项目或密钥对应的应用。

应用位于客户层级之上。请求通过[请求头](./track-customer-spend.md)指明客户组织与成员，而 LiteLLM 从密钥取得应用。花费会按应用追踪，也会按应用内部的每个客户追踪。

## 查看所有应用

在管理界面（Admin UI）侧边栏的 Customer Management 区打开 Applications。在选好「什么算一个应用」之前，页面只显示这个设置；选定之后，它会列出该类型下的所有资源，以及各自的花费与预算、客户附加费、是否允许创建新客户、是否已配置。选中某个应用即可修改其设置。

要通过 API 选择「什么算一个应用」，直接发送定义即可。一旦某个应用完成配置，这个选择就会锁定。

```bash
curl -X PUT "$LITELLM_BASE_URL/management/v1/apps/definition" \
  -H "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  -H "Content-Type: application/json" \
  -d '{"resource_type": "team"}'
```

`resource_type` 可以是 `team`、`project` 或 `virtual_key`。`GET /management/v1/apps/resources?resource_type=team` 列出该类型下的资源，`GET /management/v1/apps` 列出其中已配置的部分。

## 控制哪些应用可以创建新客户

默认情况下，第一个提到 LiteLLM 未见过的客户组织或成员的请求会直接创建它。这适合自己完成租户入驻（onboarding）的产品；但如果只允许某一个应用做这件事，这个默认行为就太开放了。

每个应用都有一个开关，即 This app may create new customers。关闭后，来自该应用、提到未知客户组织或成员的请求会被拒绝并返回 `403`，不会创建任何东西。已经存在的客户照常通过该应用工作，无论它们是由哪个应用或哪次导入创建的。

```bash
curl -X PATCH "$LITELLM_BASE_URL/management/v1/apps/$APP_ID" \
  -H "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  -H "Content-Type: application/json" \
  -d '{"auto_create_customers": false}'
```

被拒绝的请求会指明携带未知客户的请求头。

```json
{
  "error": {
    "message": "Unknown customer in x-litellm-customer-org-alias. App search may not create customers.",
    "type": "auth_error",
    "param": "x-litellm-customer-org-alias",
    "code": "403"
  }
}
```

密钥不属于任何应用的请求，则遵循网关级开关 Requests with no app may create new customers，它显示在应用设置下方。该开关默认开启，因此正常工作的密钥会像以前一样继续创建客户。关闭它即可拒绝来自应用之外所有密钥的未知客户。

```bash
curl -X PUT "$LITELLM_BASE_URL/management/v1/apps/definition" \
  -H "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  -H "Content-Type: application/json" \
  -d '{"resource_type": "team", "auto_create_customers_without_app": false}'
```

| 请求来源 | 开关 | 未知客户 | 已知客户 |
|---|---|---|---|
| 来自某个应用 | 应用开关开启（默认） | 创建，`200` | `200` |
| 来自某个应用 | 应用开关关闭 | `403`，不创建 | `200` |
| 不来自应用 | 网关开关开启（默认） | 创建，`200` | `200` |
| 不来自应用 | 网关开关关闭 | `403`，不创建 | `200` |

不带客户请求头的请求不受这两个开关影响。开关关闭时，如果请求同时发送了一个不存在的组织别名和一个存在的成员，也会被拒绝——这样它就不会被记到该成员已存在的组织头上。

## 为应用设置专属附加费

[客户附加费](./customer-surcharge.md)会为每个为客户发起的请求加收一个百分比。应用可以携带自己的百分比，对该应用为客户发起的请求，它会取代网关级的附加费。在应用设置中作为 Surcharge on customer requests (%) 设置，或通过 API 以小数形式设置。

```bash
curl -X PATCH "$LITELLM_BASE_URL/management/v1/apps/$APP_ID" \
  -H "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  -H "Content-Type: application/json" \
  -d '{"customer_margin": 0.05}'
```

`customer_margin` 是 0 到 10 之间的小数，因此 `0.05` 即 5%。发送 `null` 即可回到网关级附加费。

| 应用附加费 | 网关附加费 | 为客户发起的请求是否加收 |
|---|---|---|
| 5% | 2% | 5% |
| 0% | 2% | 不加收 |
| 未设置 | 2% | 2% |
| 5% | 未设置 | 5% |

不带客户的请求永远不会被加收附加费，即使它来自设置了附加费的应用。花费、预算以及基础成本与附加费的明细拆分，工作方式与网关级附加费相同。
