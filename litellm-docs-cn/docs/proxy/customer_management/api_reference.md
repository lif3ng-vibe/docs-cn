---
title: 客户管理 API 参考
sidebar_label: API 参考
description: 通过客户管理（Customer Management）API 管理客户组织、团队、成员、预算模板与用量。
---

# 客户管理 API 参考

你可以在后端使用这些 API 导入客户、设置预算，并把用量返回给你的产品。先阅读[客户管理](../customers.md)，再按照[设置预算并读取用量](./track-customer-spend.md)完成一次完整接入。

管理接口的基础路径为 `/management/v1`。客户组织、客户团队与客户成员独立于 LiteLLM 内部的组织、团队、用户以及 `/customer` 终端用户记录。

<SinceVersion v="1.111.0" />

## 可用性

使用已执行过网关数据库迁移的 PostgreSQL。没有企业版（Enterprise）时，最多可创建 5 个组织、每个组织 5 个团队、每个团队 5 名成员。参见[容量限制](https://docs.litellm.ai/docs/proxy/customer_management/api_reference#customer-management-limits)。

## 鉴权与约定

在管理请求中发送 `Authorization: Bearer $LITELLM_ADMIN_KEY`。这些路由要求 `proxy_admin` 权限，列表、查询与用量请求也不例外。请把该密钥保存在你的服务器上，并在向应用返回数据之前完成对客户的鉴权。

示例使用 `LITELLM_BASE_URL` 表示网关的基础 URL，不含 `/v1` 或 `/ui`。示例在你的终端中使用 `curl`。

```bash
export LITELLM_BASE_URL="http://localhost:4000"
export END_DATE="$(date -u +%Y-%m-%d)"
export START_DATE="$END_DATE"
```

用量示例查询的是 UTC 当天。把 `START_DATE` 设为更早的 `YYYY-MM-DD` 值，即可查询更长的时间范围。

通过你的密钥管理服务或现有终端环境设置 `LITELLM_ADMIN_KEY`。发送 JSON 请求体时使用 `Content-Type: application/json`。

先创建父级再创建子级。ID 会在整个网关范围内标识记录，因此请使用带客户前缀的 ID，例如 `acme-support`。省略资源 ID 可让 LiteLLM 自动生成一个。路径中的 ID 需要 URL 编码。通过逗号分隔的过滤器查询用量时，请使用不含逗号的 ID。

创建返回 `201`。查询和更新返回 `200`，资源对象位于响应顶层。删除返回 `204`，无响应体。资源列表返回 `data`、`meta` 和 `links`；用量读取返回 `results` 和 `metadata`。

### 重试一次客户导入

使用 `POST /management/v1/customer_organizations/upsert` 按 `customer_org_id` 创建或更新组织（省略 ID 时按 `alias`）。使用 `POST /management/v1/customer_members/upsert` 按 `customer_member_id` 与 `customer_org_id`（或 `customer_org_alias`）创建或更新成员。如果同时发送两个组织字段，二者必须一致。两个端点都返回 `200`：新记录为 `created: true`，已存在的记录为 `created: false`。重复发送完全相同的请求不会改变记录；省略的字段保留原值。

组织 upsert 接受组织创建字段。成员 upsert 接受 `alias`、`budget_id`、`budget_override` 和 `budget_override_expires_at`，外加可选的 `parent_team_id`。没有团队的新成员会加入该组织的 `default` 团队；已存在的成员保留其团队，若提供了 `parent_team_id`，该团队会成为其第一个团队。使用成员的 [PATCH 端点](#move-a-member-to-other-teams-preview)并传入 `parent_team_ids`，可以整体替换团队列表。冲突或含糊的组织别名、跨组织移动成员会返回 `409`。

创建端点对使用已存在 ID 的重复 `POST` 返回 `409`，不会更新记录。遇到超时或 `409` 时，先查询该 ID，把它的父级和设置与你的应用比对，再用 `PATCH` 做需要的修改。PATCH 时省略未变化的字段。在资源允许的范围内，显式 `null` 会清空一个可空字段。

## 预算对象

组织和团队接受 `budget`。成员通过 `budget_id` 继承模板，并接受 `budget_override` 作为自己的设置。

| 字段 | 类型与默认值 | 含义 |
| --- | --- | --- |
| `max_budget` | 数字或 `null`；默认 `null` | 花费上限，单位美元。必须是有限值且不小于 `0`。 |
| `soft_budget` | 数字或 `null`；默认 `null` | 软阈值，单位美元，必须是有限值且不小于 `0`。该值不会拦截请求。通知需要[客户预算回调](https://docs.litellm.ai/docs/proxy/customer_management/api_reference#customer-budget-events)。 |
| `rpm_limit` | 整数或 `null`；默认 `null` | 每分钟请求数。必须不小于 `0`。 |
| `tpm_limit` | 整数或 `null`；默认 `null` | 每分钟 Token 数。必须不小于 `0`。 |
| `allowed_models` | 字符串数组或 `null`；默认 `null` | 允许使用的网关模型名。非空的成员覆盖会替换继承的列表；空的覆盖列表则继承模板的列表。 |
| `budget_duration` | 字符串或 `null`；默认 `null` | 重置间隔，例如 `"1h"`、`"24h"`、`"7d"` 或 `"30d"`。必须能解析为正的时长。 |
| `model_rpm_limit` | 对象或 `null`；默认 `null` | 模型名到非负每分钟请求数上限的映射。 |
| `model_tpm_limit` | 对象或 `null`；默认 `null` | 模型名到非负每分钟 Token 数上限的映射。 |
| `budget_limits` | 数组或 `null`；默认 `null` | 额外的花费上限，每项把 `budget_duration` 设为 `"1mo"`（按月）或 `"12mo"`（按年），并带一个 `max_budget`；每种时长最多一项。其他取值（包括 `"1y"`）返回 `422`。每个窗口各自重置，达到上限时会拦截请求。PATCH 会整体替换该数组。 |
| `cap_policy` | `"pause_until_reset"`、`"pause_allow_increase"` 或 `null`；默认 `null` | 成员达到上限后可以做什么。`null` 和 `"pause_until_reset"` 等待重置；`"pause_allow_increase"` 允许成员[申请临时提额](https://docs.litellm.ai/docs/proxy/customer_management/api_reference#budget-increase-requests)。 |

携带客户身份请求头时，LiteLLM 会在推理之前依次检查组织、团队与成员预算。请求必须通过所有适用的限额，且每个限额都有独立的花费计数器：团队预算统计整个团队的花费，而共用同一模板的成员各自统计自己的花费。任一范围达到或超过 `max_budget`，或命中某个 `budget_limits` 窗口，都会产生[预算错误](./track-customer-spend.md#%E5%9C%A8%E5%AE%A2%E6%88%B7%E7%AB%AF%E5%A4%84%E7%90%86%E9%A2%84%E7%AE%97%E6%8B%92%E7%BB%9D)；组织优先于团队和成员。完整示例见[共享团队预算还是按成员额度](./track-customer-spend.md#%E5%85%B1%E4%BA%AB%E5%9B%A2%E9%98%9F%E9%A2%84%E7%AE%97%E6%88%96%E6%AF%8F%E6%88%90%E5%91%98%E9%A2%9D%E5%BA%A6)。LiteLLM 也会检查各范围的模型访问权限与速率限制。不带这些请求头的请求不会进入这套层级强制执行路径。

展示余额时，请把已在途的请求和后台记账考虑在内。

重置任务会按配置的时长更新 `budget_reset_at` 和资源的花费计数器。请以返回的时间戳为准；历史日期请使用用量 API。预算重置不会清除历史每日用量。

### 通用响应字段

每个组织、团队和成员除自身资源字段外，还包含以下字段。

| 字段 | 类型 | 含义 |
| --- | --- | --- |
| `alias` | 字符串或 `null` | 显示名称。 |
| `spend` | 数字；初始值 `0` | 已记录的预算花费，单位美元。后台记账会更新该值。 |
| `budget_reset_at` | 日期时间或 `null` | 下一次已记录的重置时间。 |
| `created_at`、`updated_at` | 日期时间 | 创建与最后更新的时间戳。 |
| `created_by`、`updated_by` | 字符串 | 每次写入所记录的操作者。 |

## 客户管理容量上限

`GET /management/v1/customer_portal/limits` 需要代理管理员密钥，返回 `200` 和当前客户管理的容量。它不接受查询参数或请求体。

```bash
curl "$LITELLM_BASE_URL/management/v1/customer_portal/limits" \
  -H "Authorization: Bearer $LITELLM_ADMIN_KEY"
```

| 响应字段 | 类型 | 含义 |
| --- | --- | --- |
| `limits_apply` | 布尔值 | 没有 LiteLLM 企业版许可时为 `true`。 |
| `organization_limit` | 整数 | 免费版的组织数上限，`5`。 |
| `teams_per_organization_limit` | 整数 | 免费版每个组织的团队数上限，`5`。包含自动创建的 `default` 团队。 |
| `members_per_team_limit` | 整数 | 免费版每个团队的成员数上限，`5`。成员会计入其 `parent_team_ids` 中的每个团队。 |
| `organization_count` | 整数 | 已注册客户组织总数。 |
| `any_limit_reached` | 布尔值 | 当限额生效，且组织总数达到 5、任一组织团队数达到 5 或任一团队成员数达到 5 时为 `true`。企业版下始终为 `false`。 |

```json title="免费版部署达到组织上限"
{
  "limits_apply": true,
  "organization_limit": 5,
  "teams_per_organization_limit": 5,
  "members_per_team_limit": 5,
  "organization_count": 5,
  "any_limit_reached": true
}
```

企业版会移除这些限制。当 `limits_apply` 为 `false` 时，数值字段仍会报告免费版阈值。请求在达到容量时以及许可过期后的行为，参见[免费版行为](./track-customer-spend.md#%E5%85%8D%E8%B4%B9%E5%B1%82%E9%99%90%E5%88%B6)。

## 客户组织

| Method | Path | 结果 |
| --- | --- | --- |
| `POST` | `/management/v1/customer_organizations` | `201`，组织。 |
| `GET` | `/management/v1/customer_organizations` | `200`，组织列表。支持 `q`。 |
| `GET` | `/management/v1/customer_organizations/{customer_org_id}` | `200`，组织。 |
| `PATCH` | `/management/v1/customer_organizations/{customer_org_id}` | `200`，更新后的组织。 |
| `DELETE` | `/management/v1/customer_organizations/{customer_org_id}` | `204`。需先删除其团队。 |

### 请求字段

| 字段 | 创建 | 更新 | 含义 |
| --- | --- | --- | --- |
| `customer_org_id` | 可选；省略时自动生成 | 不接受 | 稳定的组织 ID。 |
| `alias` | 可选，默认 `null` | 可选；传 `null` 清空 | 显示名称，也是 `x-litellm-customer-org-alias` 使用的值。用请求头查询时请使用唯一别名。 |
| `budget` | 可选，默认 `null` | 可选；传 `null` 移除整体预算 | 组织的[预算对象](https://docs.litellm.ai/docs/proxy/customer_management/api_reference#budget-object)。 |
| `default_budgets` | 可选，默认 `[]` | 不接受 | 具名的成员模板。只有一个模板时它即为默认；有多个时，通过 `default_budget_template` 按名称选择。 |
| `default_budget_template` | 可选，默认 `null` | 不接受 | 用于新成员的 `default_budgets` 中的名称。创建多个模板时必填。 |
| `default_budget_template_id` | 不接受 | 可选；传 `null` 清除默认值 | 本组织 `default_budgets` 中的模板 ID。修改后会影响新成员的默认模板。 |

| 额外响应字段 | 类型 | 含义 |
| --- | --- | --- |
| `customer_org_id` | 字符串 | 组织 ID。 |
| `budget_id` | 字符串或 `null` | 组织自己的预算记录。 |
| `budget` | 预算对象或 `null` | 组织的整体限额。 |
| `member_count` | 整数 | 组织各团队中已注册的成员数。 |
| `default_budget_template_id` | 字符串或 `null` | 默认成员模板 ID。 |
| `default_budgets` | 数组 | 成员模板，每项包含预算字段以及 `budget_id` 和 `name`。将 `budget_id` 与 `default_budget_template_id` 比对即可识别默认模板。 |

```bash title="创建带默认成员模板的组织"
curl --request POST \
  "$LITELLM_BASE_URL/management/v1/customer_organizations" \
  -H "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  -H "Content-Type: application/json" \
  --data '{
    "customer_org_id": "org-acme",
    "alias": "Acme",
    "budget": {
      "max_budget": 1000,
      "budget_duration": "30d"
    },
    "default_budgets": [
      {
        "name": "standard",
        "max_budget": 50,
        "budget_duration": "30d"
      }
    ],
    "default_budget_template": "standard"
  }'
```

## 客户团队

| Method | Path | 结果 |
| --- | --- | --- |
| `POST` | `/management/v1/customer_teams` | `201`，团队。 |
| `GET` | `/management/v1/customer_teams` | `200`，团队列表。支持 `parent_org_id`。 |
| `GET` | `/management/v1/customer_teams/{customer_team_id}` | `200`，团队。 |
| `PATCH` | `/management/v1/customer_teams/{customer_team_id}` | `200`，更新后的团队。 |
| `DELETE` | `/management/v1/customer_teams/{customer_team_id}` | `204`。需先删除其成员。 |

| 请求字段 | 创建 | 更新 | 含义 |
| --- | --- | --- | --- |
| `customer_team_id` | 可选；省略时自动生成 | 不接受 | 稳定的团队 ID。 |
| `parent_org_id` | 必填 | 不接受 | 已存在的客户组织 ID。 |
| `alias` | 可选，默认 `null` | 可选；传 `null` 清空 | 显示名称。 |
| `budget` | 可选，默认 `null` | 可选；传 `null` 移除 | 团队的[预算对象](https://docs.litellm.ai/docs/proxy/customer_management/api_reference#budget-object)。 |
| `budget_override` | 可选，默认 `null` | 可选；传 `null` 移除 | 覆盖 `budget` 的团队[预算字段](https://docs.litellm.ai/docs/proxy/customer_management/api_reference#budget-object)。 |
| `budget_override_expires_at` | 可选，默认 `null` | 可选；传 `null` 移除过期时间 | 带时区的时间戳。过期后团队使用 `budget`。 |

| 额外响应字段 | 类型 | 含义 |
| --- | --- | --- |
| `customer_team_id`、`parent_org_id` | 字符串 | 团队 ID 及其客户组织 ID。 |
| `budget_id` | 字符串或 `null` | 团队自己的预算记录。 |
| `budget` | 预算对象或 `null` | 团队限额。团队没有预算并不会移除组织或成员限额。 |
| `budget_override_id`、`budget_override`、`budget_override_expires_at` | 字符串、预算对象与日期时间，均可为 `null` | 已存储的团队覆盖及其过期时间。 |
| `effective_budget` | 预算对象 | 团队预算加上其生效中的覆盖。 |

```bash title="创建一个客户团队"
curl --request POST \
  "$LITELLM_BASE_URL/management/v1/customer_teams" \
  -H "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  -H "Content-Type: application/json" \
  --data '{
    "customer_team_id": "acme-support",
    "parent_org_id": "org-acme",
    "alias": "Support",
    "budget": {
      "max_budget": 250,
      "budget_duration": "30d"
    }
  }'
```

## 客户成员

| Method | Path | 结果 |
| --- | --- | --- |
| `POST` | `/management/v1/customer_members` | `201`，成员。每次请求一个成员。 |
| `GET` | `/management/v1/customer_members` | `200`，成员列表。支持 `parent_team_id`。 |
| `GET` | `/management/v1/customer_members/{customer_member_id}` | `200`，成员及其生效预算。 |
| `PATCH` | `/management/v1/customer_members/{customer_member_id}` | `200`，更新后的成员。 |
| `DELETE` | `/management/v1/customer_members/{customer_member_id}` | `204`。移除其自有的覆盖预算。 |

| 请求字段 | 创建 | 更新 | 含义 |
| --- | --- | --- | --- |
| `customer_member_id` | 可选；省略时自动生成 | 不接受 | 稳定的成员 ID。 |
| `parent_team_ids` | 必填，非空数组 | 可选；整体替换所有团队 | 同一客户组织下已存在的客户团队 ID。第一个团队是成员的默认团队。 |
| `parent_org_id` | 可选 | 不接受 | 客户组织 ID。设置时必须与各团队所属组织一致。 |
| `alias` | 可选，默认 `null` | 可选；传 `null` 清空 | 显示名称。 |
| `budget_id` | 可选；省略或传 `null` 使用组织默认模板 | 可选；传 `null` 解绑模板 | 同一客户组织下的成员模板 ID。 |
| `budget_override` | 可选，默认 `null` | 可选；传 `null` 移除 | 覆盖模板的成员[预算字段](https://docs.litellm.ai/docs/proxy/customer_management/api_reference#budget-object)。 |
| `budget_override_expires_at` | 可选，默认 `null` | 可选；传 `null` 移除过期时间 | 带时区的时间戳。过期后成员使用其模板的设置。 |

### 将成员移动到其他团队 {#move-a-member-to-other-teams-preview}

在 `parent_team_ids` 中发送成员完整的新团队列表。该列表会整体替换当前团队，因此请包含成员保留的每一个团队，默认团队放在第一位。省略该字段则保持团队不变。

```bash title="把 Alice 移动到 Billing 团队"
curl --request PATCH \
  "$LITELLM_BASE_URL/management/v1/customer_members/acme-alice" \
  -H "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  -H "Content-Type: application/json" \
  --data '{"parent_team_ids": ["acme-billing"]}'
```

每个团队都必须已存在于该成员当前的组织中。空列表、`null`、空白或重复的 ID 返回 `422`；未知团队返回 `404`；其他组织的团队返回 `409`。只有成员原本不在其中的团队才计入每团队成员数上限。

成员保留其 ID、模板、覆盖、`spend`、预算窗口和 `budget_reset_at`。移动前记录的用量仍归属旧团队；后台记账完成后，不带团队请求头的后续请求会计入新默认团队，而 `x-litellm-customer-team-id` 指向已移除团队的请求会返回 `403`。

在仪表板中，打开 **Members** 标签页上该成员的操作菜单，选择 **Move teams**，挑选团队与默认团队，然后保存。

使用 `budget_id` 指定所选的成员模板。当前 API 会拒绝旧的 `budget_template_id` 字段。响应中的 `budget_override_id` 标识单独的覆盖记录，它是只读的。

成员需要选定一个模板或提供 `budget_override`。LiteLLM 会把非空的覆盖字段与模板合并。非空的 `allowed_models` 覆盖会替换继承的模型。覆盖中的 `budget_limits` 条目会替换模板中相同 `budget_duration` 的窗口，并保留模板的其他窗口；除非覆盖自身设置了 `max_budget`，那样会丢弃模板的所有窗口。过了 `budget_override_expires_at` 之后，成员重新使用模板。请读取 `effective_budget` 来展示当前生效的设置，包括覆盖的过期时间。

```bash title="使用组织默认模板创建成员"
curl --request POST \
  "$LITELLM_BASE_URL/management/v1/customer_members" \
  -H "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  -H "Content-Type: application/json" \
  --data '{
    "customer_member_id": "acme-alice",
    "parent_team_ids": ["acme-support"],
    "alias": "Alice"
  }'
```

| 额外响应字段 | 类型 | 含义 |
| --- | --- | --- |
| `customer_member_id`、`parent_org_id` | 字符串 | 成员 ID 及其客户组织 ID。 |
| `parent_team_ids` | 字符串数组 | 成员的客户团队，默认团队在前。 |
| `budget_id` | 字符串或 `null` | 所选的组织模板。 |
| `budget_override_id` | 字符串或 `null` | 自有的覆盖记录。 |
| `budget_override` | 预算对象或 `null` | 已存储的覆盖，包括已过期的覆盖。 |
| `budget_override_expires_at` | 日期时间或 `null` | 已存储的覆盖过期时间。 |
| `effective_budget` | 预算对象 | 模板加上生效中的覆盖。 |

成员身份请使用 `customer_member_id`。该字段中的邮箱字符串只是一个 ID；v1.111 没有单独的 `email` 字段，也没有 `x-litellm-customer-member-email` 查询。

## 成员预算模板

模板属于某个客户组织。更新模板会改变其成员继承的设置；每个成员保留自己的花费计数器，因此模板不会像[团队预算](./track-customer-spend.md#%E5%85%B1%E4%BA%AB%E5%9B%A2%E9%98%9F%E9%A2%84%E7%AE%97%E6%88%96%E6%AF%8F%E6%88%90%E5%91%98%E9%A2%9D%E5%BA%A6)那样把花费合并统计。更改默认模板只影响新成员，不会重新指派已有成员。

| Method | Path | 结果 |
| --- | --- | --- |
| `POST` | `/management/v1/customer_organizations/{customer_org_id}/default_budgets` | `201`，组织及其更新后的 `default_budgets`。 |
| `PATCH` | `/management/v1/customer_organizations/{customer_org_id}/default_budgets/{budget_id}` | `200`，更新后的组织。 |
| `DELETE` | `/management/v1/customer_organizations/{customer_org_id}/default_budgets/{budget_id}` | `204`。模板必须未被使用，且不能是默认模板。 |

创建接受[预算对象](https://docs.litellm.ai/docs/proxy/customer_management/api_reference#budget-object)以及必填且非空的 `name`。名称在组织内必须唯一。第一个模板成为默认模板。更新接受预算字段和可选的 `name`。模板请求不接受 `is_default`；请通过组织的 `default_budget_template_id` 字段选择默认模板。

```bash title="添加一个具名成员模板"
curl --request POST \
  "$LITELLM_BASE_URL/management/v1/customer_organizations/org-acme/default_budgets" \
  -H "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  -H "Content-Type: application/json" \
  --data '{
    "name": "extended",
    "max_budget": 100,
    "budget_duration": "30d"
  }'
```

要让该模板成为新成员的默认模板，请从响应的 `default_budgets` 数组中复制它的 `budget_id`，并用该值替换下面的 `<budget_id>`：

```bash title="选择默认成员模板"
curl --request PATCH \
  "$LITELLM_BASE_URL/management/v1/customer_organizations/org-acme" \
  -H "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  -H "Content-Type: application/json" \
  --data '{"default_budget_template_id":"<budget_id>"}'
```

更改默认模板不会重新指派已有成员。删除当前模板之前，请先选择其他默认模板或清除默认；被引用的模板仍然无法删除。

## 预算提额申请

生效预算带有 `cap_policy: "pause_allow_increase"` 的成员可以申请临时上限。达到上限时的预算错误会指向该路由。使用其他策略的成员会得到 `422`。

| Method | Path | 结果 |
| --- | --- | --- |
| `POST` | `/management/v1/customer_budget_increase_requests` | `201`，状态为 `status: "pending_review"` 的申请。 |
| `GET` | `/management/v1/customer_budget_increase_requests` | `200`，审核队列。 |
| `GET` | `/management/v1/customer_budget_increase_requests/{request_id}` | `200`，单条申请。 |
| `PUT` | `/management/v1/customer_budget_increase_requests/{request_id}/approve` | `200`。成员的覆盖会采用 `requested_max_budget`，直到 `expires_at`。 |
| `PUT` | `/management/v1/customer_budget_increase_requests/{request_id}/reject` | `200`。成员保持暂停。接受可选的 `review_notes`。 |

创建需要 `customer_member_id`、`requested_max_budget` 和带时区的 `expires_at`，并接受可选的 `reason`。

```bash title="申请临时提额"
curl --request POST \
  "$LITELLM_BASE_URL/management/v1/customer_budget_increase_requests" \
  -H "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  -H "Content-Type: application/json" \
  --data '{
    "customer_member_id": "acme-alice",
    "requested_max_budget": 75,
    "expires_at": "2026-12-01T00:00:00Z",
    "reason": "Quarter-end workload"
  }'
```

## 列表分页

组织、团队和成员列表共用这些查询参数。未知参数和重复的查询参数返回 `400`。

| 参数 | 默认值 | 含义 |
| --- | --- | --- |
| `page` | `1` | 页码，至少为 `1`。 |
| `page_size` | `50` | 请求的行数，至少为 `1`。服务端上限为 `100`。 |
| `q` | `""` | 仅组织列表。对组织 ID 或别名做不区分大小写的子串匹配。 |
| `parent_org_id` | 未设置 | 仅团队列表。限定为单个组织。 |
| `parent_team_id` | 未设置 | 仅成员列表。限定为单个团队的成员。 |

```bash title="列出某客户的团队"
curl --get \
  "$LITELLM_BASE_URL/management/v1/customer_teams" \
  -H "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  --data-urlencode "parent_org_id=org-acme" \
  --data-urlencode "page=1" \
  --data-urlencode "page_size=100"
```

响应包含 `data`（资源对象）、`meta.total_count`、`meta.page`、`meta.page_size`、`meta.total_pages`，以及 `links.self`、`first`、`prev`、`next` 和 `last`。对应页面不存在时，`prev` 和 `next` 为 `null`。跟随 `links.next` 翻页，或翻到 `meta.total_pages` 为止。

## 推理请求的客户归属

在你的应用所用的推理密钥请求中携带这些请求头。它们适用于 Chat Completions、Responses 和 Anthropic Messages。

| 请求头 | 含义 |
| --- | --- |
| `x-litellm-customer-org-alias` | 按其 `alias` 解析客户组织。单独使用时，计费与检查都落在组织范围。 |
| `x-litellm-customer-member-id` | 解析成员，进而解析其父团队与组织。单独使用时要求成员已存在。 |
| `x-litellm-customer-team-id` | 在成员的团队中选择一个。需要成员请求头；省略时使用成员的第一个团队。 |

同时提供组织别名和成员 ID 时，LiteLLM 会检查该成员是否属于该组织。未知别名会注册一个使用该 ID 和别名的组织。未知成员会加入其 `default` 团队（ID 为 `{customer_org_id}:default`），并继承组织的默认成员模板。没有默认模板时，首次请求注册出的成员没有自己的上限。管理端的 `POST /customer_members` 仍要求提供模板或覆盖。

共享的组织别名返回 `400`。组织与成员不匹配、团队不在成员的团队之列、或客户不在密钥配置的客户范围内，返回 `403`。如果注册无法完成，请求会在缺少该客户层级的情况下继续并记录警告；已解析的客户层级仍会被追踪。免费版容量不足会记录 `CUSTOMER TRACKING OFF`。其他鉴权、模型访问、预算和速率限制检查照常进行。

在所有客户之间复用你现有的应用密钥。你的后端从已认证的客户会话中取出组织别名和成员 ID，并在 SDK 请求中传入。参见 [OpenAI Responses 与 Deep Agents 示例](./track-customer-spend.md)。

| 支持的推理 API | 路由 |
| --- | --- |
| OpenAI Responses | `POST /v1/responses` |
| Chat Completions | `POST /v1/chat/completions` |
| Anthropic Messages | `POST /v1/messages` |

## 客户用量

四种读取都需要代理管理员密钥。日期使用含首尾的 UTC 日历日。花费以美元计；Token 与请求数为整数。请分别查询每个层级以获得各自的明细；把组织、团队与成员的总数相加会重复统计同一批请求。

| Method | Path | 客户过滤器 | 分页 |
| --- | --- | --- | --- |
| `GET` | `/management/v1/customer_organizations/daily/activity` | `customer_org_ids` | `page`、`page_size`。 |
| `GET` | `/management/v1/customer_teams/daily/activity` | `customer_team_ids` | `page`、`page_size`。 |
| `GET` | `/management/v1/customer_members/daily/activity` | `customer_member_ids` | `page`、`page_size`。 |
| `GET` | `/management/v1/customer_organizations/daily/activity/aggregated` | 必填 `customer_org_ids`，1–100 个 ID | 一次响应返回完整区间的合计。 |

### 每日活动参数

| 参数 | 默认值 | 含义 |
| --- | --- | --- |
| `start_date`、`end_date` | 必填 | `YYYY-MM-DD` 格式的日期。 |
| 上表中的客户过滤器 | 分页路由上未设置 | 逗号分隔的 ID。省略时查询代理管理员可见的所有客户实体。 |
| `exclude_customer_org_ids`、`exclude_customer_team_ids`、`exclude_customer_member_ids` | 未设置 | 仅分页路由。请使用与该路由实体类型对应的排除字段。 |
| `model` | 未设置 | 按已记录的模型过滤。 |
| `api_key` | 未设置 | 按用量响应中的上报 API 密钥 ID 过滤。不要把原始推理密钥放进 URL。 |
| `page` | `1` | 仅分页路由。必须不小于 `1`。 |
| `page_size` | `10` | 仅分页路由。必须不小于 `1`。 |

未知查询参数和重复参数返回 `400`。聚合路由的起止日期相差最多 400 天。它返回完整的花费、请求和 Token 合计；其 API 密钥明细只包含用量最高的密钥。

```bash title="你的产品的组织完整合计"
curl --get \
  "$LITELLM_BASE_URL/management/v1/customer_organizations/daily/activity/aggregated" \
  -H "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  --data-urlencode "customer_org_ids=org-acme" \
  --data-urlencode "start_date=$START_DATE" \
  --data-urlencode "end_date=$END_DATE"
```

### 用量分页

组织聚合用量在一次响应中返回完整区间。团队与成员每日活动使用 `page` 和 `page_size`。

要获取下一页，用下一个页码重复请求：

```bash title="成员用量的第二页"
curl --get "$LITELLM_BASE_URL/management/v1/customer_members/daily/activity" \
  -H "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  --data-urlencode "customer_member_ids=acme-alice" \
  --data-urlencode "start_date=$START_DATE" \
  --data-urlencode "end_date=$END_DATE" \
  --data-urlencode "page=2" \
  --data-urlencode "page_size=100"
```

每页合计只累加一次。当 `metadata.has_more` 为 `false` 时停止；绘制图表时合并相同日期。

### 用量响应

| 字段 | 含义 |
| --- | --- |
| `results[].date` | `YYYY-MM-DD` 格式的 UTC 日期。 |
| `results[].metrics` | `spend`、`prompt_tokens`、`completion_tokens`、`total_tokens`、`api_requests`、`successful_requests`、`failed_requests`，以及其他已记录的指标。 |
| `results[].breakdown` | 按 `models`、`model_groups`、`providers`、`endpoints`、`api_keys` 和 `entities`（如有）给出的指标。实体的元数据包含其 `alias`。 |
| `metadata.total_spend`、`total_tokens`、`total_api_requests` | 本次响应的合计。 |
| `metadata.page`、`total_pages`、`has_more` | 分页信息。聚合响应使用 `1`、`1` 和 `false`。 |

分页的活动查询在按日期分组之前就会限制所存的行数，因此同一日期可能出现在多页上。每页合计只累加一次并合并相同日期，直到 `metadata.has_more` 为 `false`；持续递增 `page`，直到 `metadata.has_more` 为 `false`。

```json title="用量响应节选"
{
  "results": [{
    "date": "2026-11-13",
    "metrics": {"spend": 0.14, "total_tokens": 120, "api_requests": 1}
  }],
  "metadata": {
    "total_spend": 0.14,
    "total_tokens": 120,
    "total_api_requests": 1,
    "page": 1,
    "total_pages": 1,
    "has_more": false
  }
}
```

记账在后台写入用量。如果某次成功的推理请求还没有用量，请检查日期范围和客户请求头。零成本模型可能报告 Token 和请求数但没有花费。

## 客户预算事件

在 `litellm_settings.callbacks` 中注册 `customer_budget_webhook`。通过顶层的 `callback_settings.customer_budget_webhook` 配置：

| 设置项 | 类型 | 含义 |
| --- | --- | --- |
| `endpoint` | HTTP 或 HTTPS URL | 接收端 URL。省略时回退到 `CUSTOMER_BUDGET_WEBHOOK_URL`。必须通过其中一种来源提供。 |
| `headers` | 字符串值对象 | 额外的请求头。覆盖来自 `CUSTOMER_BUDGET_WEBHOOK_HEADERS`（通过环境变量提供的 JSON 对象）中的同名值。默认包含 `Content-Type: application/json`。 |

回调会把事件直接以 JSON POST 出去。[指南提供了完整配置和示例负载](./track-customer-spend.md#1-set-up-budget-webhooks)。它使用与 `CustomLogger.async_on_customer_budget_event(event: CustomerBudgetEvent)` 相同的事件对象。

| 事件字段 | 类型 | 含义 |
| --- | --- | --- |
| `event` | `"soft_budget_crossed"` 或 `"budget_crossed"` | 在一笔正的花费更新提交后，已记录花费达到或超过相应配置的阈值。 |
| `scope` | `"customer_org"`、`"customer_team"` 或 `"customer_member"` | 达到阈值的范围。 |
| `entity_id` | 字符串 | 事件范围内的 ID。 |
| `customer_org_id`、`customer_org_alias` | 字符串或 `null` | 解析出的客户组织。 |
| `customer_team_id`、`customer_team_alias` | 字符串或 `null` | 团队事件中解析出的团队；组织与成员事件中为 `null`。 |
| `customer_member_id`、`customer_member_alias` | 字符串或 `null` | 成员事件中解析出的成员；其他范围为 `null`。 |
| `spend` | 数字 | 记账后的已记录花费，单位美元。 |
| `budget` | 数字 | 阈值，单位美元：按 `event` 取 `soft_budget` 或 `max_budget`。 |
| `period` | 字符串 | 已记录的下一次重置时间戳；未记录重置时为 `"lifetime"`。 |
| `timestamp` | 日期时间 | 检测到事件的时间。 |

团队和成员使用其生效模板与生效中的覆盖。成员预算覆盖的是该成员跨团队的花费，因此成员事件没有团队 ID 或别名。一次更新可能在多个范围同时发出两种事件。在推理前被拒绝的请求、零成本更新和退款不会触发该检测器。

Webhook 接受成功的 `2xx` 响应，超时为 10 秒。投递是尽力而为。事件声明以 `(event, scope, entity_id, period)` 为键，保留到该预算周期重置为止，即使投递失败也会保留。终身预算使用 TTL 为 100 年的缓存声明。共享 Redis 会在各 worker 之间协调声明；内存回退可能产生重复。HTTP 客户端对连接错误重试一次。对 HTTP 错误或超时，没有持久重试队列、退避或重放 API。请使用用量读取来对账遗漏的事件；不要把这个回调当作唯一的计费记录。

## 错误

管理错误使用 problem details 格式，包含 `type`、`title`、`status` 和 `detail`。未知查询参数的响应可能包含 `allowed`，即被接受的参数名。

| 状态码 | 原因与下一步 |
| --- | --- |
| `400` | 未知或重复的查询参数、无效日期范围或无效分页。检查该路由的参数表。 |
| `401` | 鉴权缺失或无效。检查该路由所需的管理密钥或应用密钥。 |
| `403` | 调用方缺少 `proxy_admin`，或成员不属于所提供的客户组织。 |
| `403` | 免费版创建限制。类型为 `urn:litellm:error:customer-hierarchy-free-tier-limit`，标题为 `Customer Management free tier limit reached`，详情为 `Customer Management free tier limit reached: up to 5 customer organizations, 5 teams per organization and 5 members per team without a LiteLLM Enterprise license. Upgrade to Enterprise to remove the limits: https://www.litellm.ai/enterprise`。请升级到企业版或释放免费容量后重试。 |
| `404` | 资源或父级不存在。先查询或创建父级。 |
| `409` | ID 重复、父级仍有子级，或模板仍是默认或被引用。 |
| `422` | 请求体、预算取值或模板选择无效，或成员缺少预算。推理时的预算拒绝默认也使用 `422`，其推理错误体的类型为 `budget_exceeded`。参见[在客户端处理预算拒绝](./track-customer-spend.md#%E5%9C%A8%E5%AE%A2%E6%88%B7%E7%AB%AF%E5%A4%84%E7%90%86%E9%A2%84%E7%AE%97%E6%8B%92%E7%BB%9D)。 |
| `429` | 推理请求超出配置的速率限制。当部署设置 `budget_exceeded_status_code: 429` 时，预算拒绝也使用 `429`；通过错误体区分二者。 |
| `503` | 管理数据库不可用。 |

```json title="客户 ID 重复"
{
  "type": "urn:litellm:error:customer-hierarchy-already-exists",
  "title": "Already exists",
  "status": 409,
  "detail": "Customer entity ID already exists."
}
```
