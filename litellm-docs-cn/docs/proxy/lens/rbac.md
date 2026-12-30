---
title: "访问控制与工作区筛选器"
description: "Lens 复用你的 LiteLLM 网关用户、团队和权限。了解谁可以读取追踪记录、如何为团队和密钥启用追踪，以及如何按组织、团队、项目或密钥筛选。"
slug: "/proxy/lens/rbac"
---

# 访问控制与工作区筛选器

{/* keep-version-note: The team and key controls and workspace filters ship independently. */}

:::info 工作区控件

团队和密钥的追踪开关自 <SinceVersion v="1.113.0" /> 起可用。下文展示的组织、团队、项目和密钥筛选器为预览功能。Lens 0.13.0 不包含这些选择器。

:::

将 Lens 连接到你的 LiteLLM 网关后，你已在网关上配置好的权限会直接在 Lens 中生效。你不需要再创建 Lens 用户、映射团队或重新定义角色。你的网关账户决定了你可以读取哪些追踪记录，这对所有经过网关的请求都成立。

## 使用你已有的权限 {#gateway-permissions}

管理员只需[将 Lens 连接到 LiteLLM](./deployment/litellm.md) 一次：在网关上设置四个环境变量，在 Lens 上设置两个。从那以后，Lens 会向网关询问每个人是谁、能看到什么。

| 已在 LiteLLM 中配置好的内容 | 它在 Lens 中的作用 |
| --- | --- |
| 用户和单点登录（SSO） | 人们使用自己的 LiteLLM 登录凭证登录 Lens。Lens 没有单独的用户列表，也不需要配置身份提供商。 |
| 代理管理员与管理员查看者角色 | 这些角色可以读取所有追踪记录。 |
| 团队和团队管理员 | 追踪记录归属于发起请求的密钥所在的团队。团队管理员可以读取自己团队的追踪记录。 |
| 团队成员权限 | 当团队授予 `/spend/logs` 权限时，成员可以读取该团队的追踪记录——这正是共享其花费日志所用的同一权限。 |
| 虚拟密钥（virtual key） | 每条追踪记录都会记录发送它的密钥、用户和团队，因此无需额外配置，人们就能看到自己的流量。 |

网关上的变更同样会同步过来。在 LiteLLM 中把某人加入团队或修改成员权限，下一次该用户打开 Lens 或登录时就会在 Lens 中生效。你不需要在 Lens 中做任何对应的修改。

### 使用你的 LiteLLM 登录凭证登录 {#log-in-with-litellm}

在 LiteLLM 仪表板侧边栏中选择 **Lens**，即可用你当前的网关会话打开 Lens。也可以直接访问 Lens 地址，在登录页选择 **Log in with LiteLLM**。网关会为你完成登录（如果启用了 SSO 则经由 SSO），并带着你的网关权限把你送回 Lens。[提供 Log in with LiteLLM 入口](./deployment/litellm.md#log-in-with-litellm)介绍了 Lens 登录页所需的唯一一项额外设置。

![Lens 登录页在 Admin token 选项上方显示 Log in with LiteLLM 按钮。](/img/lens/rbac/log-in-with-litellm.png)

团队成员不需要为每个密钥单独输入 Lens 集成凭证。工作区筛选器只是在你已能读取的追踪记录范围内做收窄。选择另一个组织、团队、项目或密钥并不会授予访问权限。

Lens 也可以在没有网关的情况下运行。独立运行的 Lens 只有一个 admin token，没有按团队划分的权限，因此当不同的人需要不同的访问权限时，请连接一个网关。

Org 和 Project 菜单需要已配置的实体以及列出它们的权限。组织管理遵循网关的企业版（Enterprise）授权。这些管理权限不会授予追踪记录访问权限。

## 理解层级结构

常见的流量分组方式：

```mermaid
flowchart TD
    Organization["Organization"] --> Team["Team"]
    Team --> Project["Project (optional)"]
    Project --> Key["Gateway key"]
    Team -. "Without a project" .-> Key
    Key --> Traces["Requests and traces"]
```

一个密钥可以属于某个团队而不属于任何项目。个人密钥也可以没有团队。对于组织筛选器，密钥上显式指定的组织优先；否则 Lens 使用该密钥所属团队的组织。这些归属关系用于给流量分组，但并不构成单独的权限授予。

## 谁可以读取追踪记录

Lens 使用网关已有的追踪权限。下表中的任何一项都不需要在 Lens 中配置：

| 读取者 | 可见的追踪记录 |
| --- | --- |
| 代理管理员或管理员查看者 | 所有追踪记录。 |
| 团队管理员 | 自己名下的用户归属追踪记录，加上他们所管理或有权查看的团队的追踪记录。 |
| 其他用户（包括团队成员） | 自己名下的用户归属追踪记录，加上与他们共享日志的团队的追踪记录。 |
| 组织管理员或项目所有者 | 同样的用户/团队规则。仅拥有组织或项目所有权并不会授予所有相关追踪记录。 |
| 没有用户身份的非管理员密钥 | 不能读取追踪记录；请求返回 `403`。 |

当 **Settings > Background analysis** 下的 **Run analysis for** 为 **Company usage only** 时，Lens UI 和 Lens 服务的公开追踪 API 会把非管理员读取者限制在他们自己的追踪记录内。代理管理员和管理员查看者仍然可以读取所有追踪记录。LiteLLM 自身的追踪 API 会继续遵循网关的团队权限。当管理员在新工作区完成 **Set up models** 时，Lens 会选择 **Company usage only**。切换到 **Agent development only** 或 **Both experiences** 即可恢复 Lens 中被允许的团队追踪记录。参见[后台分析](./index.md#background-analysis)。

要共享某个团队的追踪记录，打开 **Teams**，选中该团队，然后选择 **Member Permissions**，授予 `/spend/logs` 权限。团队管理员无需这条成员授权即可读取该团队的追踪记录。API 和默认团队配置请参见[共享团队的追踪记录](./api.md#trace-access)。

专用的 Lens 追踪密钥用于上传遥测数据并检查自己的送达回执，它们不能读取追踪记录。参见[上传追踪记录](./api.md#upload)。

## 为团队和密钥启用 Lens

### 设置团队默认值

打开 **Teams**，选中你的团队，打开它的 **Lens** 标签页。将开关设为 **On**，即可为继承团队设置的密钥启用追踪。**Default for team keys** 标识的就是这个控件。

![团队的 Lens 标签页显示 On 开关和 Open Lens 按钮。](/img/lens/rbac/team-lens-enabled.png)

### 检查密钥

打开 **Virtual Keys**，选中该密钥，打开 **Lens**。设为 **On** 会为该密钥启用追踪。**Use team setting** 会移除密钥上的自定义覆盖并恢复继承。

![密钥的 Lens 标签页显示追踪为 On、一项自定义设置、Use team setting 和 Open Lens。](/img/lens/rbac/key-lens-enabled.png)

密钥上显式的 On 或 Off 设置优先于其团队设置，除非该密钥的所有者已选择退出或被代理管理员排除。在没有用户限制或密钥覆盖的情况下，适用团队设置。如果两者都没有设置值，则在配置了 Lens 时，采集默认为 On。启用 Lens 之后，请验证追踪记录的送达情况。

## 管理用户采集隐私 {#user-collection-privacy}

在带有 Lens 用户隐私控件的网关版本上，用户选择退出或管理员排除会阻止通过网关为该用户名下的所有密钥（包括之后创建的密钥）进行新的采集。这两种限制中的任何一种都优先于显式设为 **On** 的密钥。当两种限制都不适用时，优先级顺序为：密钥显式设置、团队默认值，然后在配置了 Lens 时为 **On**。

带导出时隐私缓存的网关默认会记住每个用户的采集设置 60 秒。每个 worker 将 Lens 决定存储在单独的内存缓存中，因此该缓存被填满时不会影响已缓存的 API 密钥、用户和团队。要更改这一时间窗口，请以秒为单位设置 `general_settings.user_api_key_cache_ttl`。worker 在保存更改时会清除缓存的设置，并且在配置了缓存失效机制时会广播更新。在 `litellm_settings.enable_redis_auth_cache: true` 且配置了 Redis 连接的情况下，worker 还会通过 Redis 共享缓存的决策。从 Redis 读取某个决定的 worker 会从读取时刻起，在配置的时间间隔内保留一份本地副本。

错过更新的 worker 在用户选择退出后可能仍会继续发送遥测数据，或在用户选择加入后继续丢弃数据，直到它的缓存条目过期。如果由于清除失败导致 Redis 中仍保留旧的决定，另一个 worker 可能在 Redis 将其过期之前的最后一刻复制到它。在这种情况下，旧决定可能持续接近两个缓存间隔，按默认值算约为两分钟。在滚动升级期间，如果旧版本 worker 保存了偏好设置却没有清除共享条目，也可能出现这种情况。

代理管理员可以在 **Admin Settings > UI Settings** 下开启 **Allow users to opt out of Lens collection**。该选项默认关闭。开启后，用户可以打开自己的账户菜单并打开 **Opt out of Lens collection**。关闭自助服务会隐藏该开关，但保留已有的退出选择。

在 **Admin Settings > Lens Settings** 下，代理管理员可以输入 **User ID** 并选择 **Add exclusion**，或者在被排除用户旁选择 **Remove**。**Excluded by an admin** 在账户菜单中与用户自己的偏好分开显示。移除排除并不会清除用户自己的退出选择。

这些控件不会改变追踪记录的访问权限，也不会隐藏或删除已存储在 Lens 中的追踪记录、日志或分析结果。它们对直接发送到 Lens 的遥测数据不生效。

### 让采集器经由网关路由

先[将 Lens 连接到 LiteLLM](./deployment/litellm.md)，然后配置采集器把 OTLP 追踪数据转发到网关的 `/v1/traces`，把日志转发到 `/v1/logs`。转发每次导出时，请在 authorization 头中保留原始用户的 LiteLLM 虚拟密钥。在 LiteLLM 中把每个密钥分配给它的真实用户。如果采集器用共享密钥替换了用户密钥，网关会改为应用该共享密钥的策略。

验证测试用户的追踪记录和日志是否到达 Lens。在相同的采集器配置下，让该用户退出或将其排除；如果你要测试错过清除的情况，请留出两个缓存间隔；然后用该用户已有的密钥和新建的密钥发送新的导出。检查这两个密钥的新遥测数据都没有出现，且其他用户的导出仍正常到达。网关会对被丢弃的 OTLP 导出返回成功确认，因此仅凭采集器收到的响应状态并不能证明送达。如果你要求所有遥测数据都执行该策略，请让发往 Lens 的流量经由网关路由，并移除或限制任何直达 Lens 的接入通道。

## 在 Lens 中细分流量

在密钥的 Lens 标签页中选择 **Open Lens**，即可在 Lens 中打开 **Traces**。Lens 0.13.0 不会预选该密钥或团队。要筛选已加载的运行，可以在 Traces 搜索框中输入 `key:`、`team:` 或 `user:`。在 Internal 视图中，代理管理员和管理员查看者还可以在范围下拉框中选择某个团队或某个人。下文的选择器是预览功能。

![Lens 显示组织、团队、项目和密钥选择器，Team 下拉菜单处于打开状态且支持搜索。](/img/lens/rbac/hierarchy-selectors.png)

| 选择 | 查看内容 |
| --- | --- |
| **Organization** | 分配给该组织的密钥产生的流量，包括继承自团队的归属。 |
| **Team** | 为该团队记录的流量。 |
| **Project** | 当前分配给该项目的密钥产生的流量。 |
| **Key** | 用该特定密钥记录的流量。 |

例如，选择你的组织，再选一个团队，然后选择一个项目，以对比该应用的流量。选择一个密钥可以隔离出单个集成或服务。选择 **All keys** 会保留父级筛选条件。更改某个父级会清除它的所有下级以及任何打开的追踪记录；选择一个密钥则会自动带上它的各父级。**No project** 表示该密钥没有被分配到任何项目。

所选筛选条件以 AND 组合，并且始终落在你有权访问的行范围内。不匹配的组合不会返回结果。追踪详情、span、对话历史、分页、复制的追踪查询和分享链接都会保留所选范围。Trace SQL 使用相同的作用域；参见[用 SQL 查询追踪记录](./api.md#query-traces)。

这些选择器筛选的是追踪视图和 Trace SQL。它们不会自动筛选 Datasets 或 Evals，也不会授予对这些对象的访问权限。

组织和项目筛选器使用当前的密钥分配情况，而不是历史快照。匹配超过 2048 个密钥的作用域需要更窄的团队、项目或密钥选择。组织筛选器在候选团队达到 2048 个时同样会停止。网关会返回错误，而不是静默地省略匹配的密钥。

如果没有出现任何追踪记录，请检查时间范围、追踪策略和连接状态，然后按照[发送你的第一条追踪记录](./first-trace.md)操作。
