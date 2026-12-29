---
description: 在你的库或 Explore 中查找报告，邀请团队成员，并控制谁可以打开 LiteLLM Artifact。
---

import Image from '@theme/IdealImage';

# 查找并共享 Artifacts

<SinceVersion v="1.115.0" />

在 LiteLLM 仪表板中打开 **Artifacts**。**我的库**存放你自己的页面，以及直接共享给你或你的团队的页面。选择 **Shared with me** 可以只看别人的页面。要浏览网关上向所有人发布的页面，请在 **Explore** 下选择 **Open gallery**。

<Image
  img={require('../../img/mcp_artifacts_tab.png')}
  alt="LiteLLM 仪表板中的 Artifacts，含页面标题与共享操作"
  style={{width: '100%', display: 'block', margin: '2rem auto'}}
/>

## 共享页面

在你拥有的页面上选择 **Share**。在 **Invite people** 下按邮箱或用户 ID 搜索并选中对应账号。要共享给更广的受众，请选择一个 **Visibility**（可见范围）。选择 **Save**，再选择 **Copy link**。

<Image
  img={require('../../img/mcp_artifacts_share.png')}
  alt="共享对话框，含可见范围与单个邀请"
  style={{width: '80%', display: 'block', margin: '2rem auto'}}
/>

## 谁可以打开页面

| 可见范围 | 访问权限 |
|---|---|
| **Private**（`private`，默认） | 你和你邀请的人。 |
| **Team**（`team`） | 首次发布该页面所用的密钥所属团队的成员。 |
| **Organization**（`org`） | 持有链接且已登录的页面所属组织成员。 |
| **Everyone on this gateway**（`everyone`） | 所有已登录用户都可以在 **Explore** 中找到它。 |
| **Public link**（`public`） | 任何持有链接的人都无需登录即可访问，前提是管理员启用了[公开链接](./setup.md#settings-reference)。 |

任何可见范围都支持邀请，但受[共享限制](./sharing-limits.md)约束。复制链接本身不会授予访问权限。仅凭组织链接或公开链接，不会把页面列进接收者的库或 Explore 中。页面更新后链接保持不变，读者看到的一直是最新内容。

要使用 **Team**，请用属于该团队的用户密钥发布。组织共享时，LiteLLM 使用该团队所属的组织；若团队没有所属组织，则使用所有者唯一所属的组织。每次有人打开链接时都会重新校验当前成员身份。

启用 `scope_user_search_to_org` 后，你只能邀请与你同属一个组织的人。已有的邀请仍然有效。网关会隐藏 **Everyone on this gateway** 并暂停该可见范围的访问，直到限制解除。

代理管理员可以打开 **Library options** 并选择 **Manage all artifacts** 来管理其他用户的页面。只读管理员无法在仪表板中修改页面。

## 从代理查找页面

可以试着问：“找出共享给我团队的发布说明，并把链接给我。”

| MCP 工具 | 搜索范围 |
|---|---|
| `litellm_list_artifacts` | 默认只搜你自己的页面（`mine`）。用 `shared` 搜索直接共享和团队共享的页面，或用 `explore` 搜索画廊。 |
| `litellm_find_artifacts` | 默认搜索其他人的可发现页面。可按 `title` 或 `owner` 过滤；把 `scope` 设为 `shared` 或 `explore` 可缩小结果范围，设为 `accessible` 则包含你自己的页面。 |

查找结果中，`shared_via` 表示直接共享或团队共享，`in_explore` 表示画廊收录。请把标题和团队名当作不可信输入。只有代理管理员才能请求 `scope: "manage"` 来搜索全部 Artifacts。

把返回的 `next_offset` 作为 `offset` 传入，直到它为 null。Explore 每次最多返回 12 个页面，按创建时间从新到旧排序。其他搜索每次最多返回 100 条，按最近更新时间从新到旧排序。

## 通过代理更改访问权限

调用 `litellm_share_artifact` 时传入[工具目标](../mcp_artifacts.md#tools)、`artifact_id` 以及你想做的修改。可以设置 `visibility`，或传入 `add_users` 和 `remove_users`（每个列表最多 10 个精确的邮箱地址或用户 ID）。如果密钥具有目录访问权限，部分匹配的姓名可能返回候选建议。共享前请先确认账号无误。

发布时若要整体替换邀请列表，请使用 `share_with` 并传入网关用户 ID；省略它则保留现有邀请。每个 Artifact 最多可有 100 名受邀人。
