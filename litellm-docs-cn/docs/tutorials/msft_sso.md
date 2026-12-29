import Image from '@theme/IdealImage';

# Microsoft SSO：将组与成员同步到 LiteLLM

把 Microsoft SSO 的组与成员同步到 LiteLLM 团队。

<Image img={require('../../img/litellm_entra_id.png')}  style={{ width: '800px', height: 'auto' }} />

<br />
<br />


## 前置要求

- 一个拥有管理员权限的 Azure Entra ID 账户
- 在你的 Azure Portal 中已设置好的 LiteLLM 企业版应用
- 能访问 Microsoft Entra ID（Azure AD）


## 本教程概览

1. 在 LiteLLM 团队上自动创建 Entra ID 组
2. 同步 Entra ID 团队成员关系
3. 为 LiteLLM 上自动创建的新团队与新用户设置默认参数

## 1. 在 LiteLLM 团队上自动创建 Entra ID 组

这一步的目标是：当 Azure Entra ID 上的 LiteLLM 企业版应用新增一个组时，让 LiteLLM 自动在 LiteLLM 数据库中创建一个新团队。

### 1.1 在 Entra ID 中创建新组


进入 [你的 Azure Portal](https://portal.azure.com/) > Groups > New Group，创建一个新组。

<Image img={require('../../img/entra_create_team.png')}  style={{ width: '800px', height: 'auto' }} />

### 1.2 把组分配给你的 LiteLLM 企业版应用

在 Azure Portal 中，进入 `Enterprise Applications` > 选择你的 litellm 应用

<Image img={require('../../img/msft_enterprise_app.png')}  style={{ width: '800px', height: 'auto' }} />

<br />
<br />

选中你的 litellm 应用后，点击 `Users and Groups` > `Add user/group`

<Image img={require('../../img/msft_enterprise_assign_group.png')}  style={{ width: '800px', height: 'auto' }} />

<br />

接着选中你在步骤 1.1 中创建的组，并把它添加到 LiteLLM 企业版应用。此时我们已经把 `Production LLM Evals Group` 添加到了 LiteLLM 企业版应用。接下来的步骤是让 LiteLLM 在有新用户登录时，自动在 LiteLLM 数据库中创建 `Production LLM Evals Group`。

<Image img={require('../../img/msft_enterprise_select_group.png')}  style={{ width: '800px', height: 'auto' }} />


### 1.3 通过 SSO 登录 LiteLLM UI

通过 SSO 登录 LiteLLM UI。你应该会跳转到 Entra ID 的 SSO 登录页。这次 SSO 登录流程会触发 LiteLLM 从 Azure Entra ID 拉取最新的组与成员。

<Image img={require('../../img/msft_sso_sign_in.png')}  style={{ width: '800px', height: 'auto' }} />

### 1.4 在 LiteLLM UI 上查看新团队

在 LiteLLM UI 中进入 `Teams`，你应该能看到 LiteLLM 上自动创建的新团队 `Production LLM Evals Group`。

<Image img={require('../../img/msft_auto_team.png')}  style={{ width: '900px', height: 'auto' }} />

#### 工作原理

当一名 SSO 用户登录 LiteLLM 时：
- LiteLLM 自动拉取 LiteLLM 企业版应用下的组
- 它找到分配给 LiteLLM 企业版应用的 Production LLM Evals Group
- LiteLLM 检查这个组的 ID 是否存在于 LiteLLM 团队表中
- 由于该 ID 不存在，LiteLLM 自动创建一个新团队：
  - 名称：Production LLM Evals Group
  - ID：与 Entra ID 组的 ID 相同

## 2. 同步 Entra ID 团队成员关系

这一步我们要实现：当有新用户被加入 Entra ID 中的 `Production LLM Evals` 组时，LiteLLM 自动把该用户加入 LiteLLM 数据库中的 `Production LLM Evals` 团队。

### 2.1 进入 Entra ID 中的 `Production LLM Evals` 组

进入 Entra ID 中的 `Production LLM Evals` 组。

<Image img={require('../../img/msft_member_1.png')}  style={{ width: '800px', height: 'auto' }} />


### 2.2 在 Entra ID 中向组添加成员

选择 `Members` > `Add members`

这一步请把你想加入 `Production LLM Evals` 团队的用户添加进来。

<Image img={require('../../img/msft_member_2.png')}  style={{ width: '800px', height: 'auto' }} />



### 2.3 以新用户身份登录 LiteLLM UI

以新用户身份登录 LiteLLM UI。你应该会跳转到 Entra ID 的 SSO 登录页。这次 SSO 登录流程会触发 LiteLLM 从 Azure Entra ID 拉取最新的组与成员。在这一步中，LiteLLM 会把它的团队与团队成员和 Entra ID 上的最新状态同步

<Image img={require('../../img/msft_sso_sign_in.png')}  style={{ width: '800px', height: 'auto' }} />



### 2.4 在 LiteLLM UI 上查看团队成员关系

在 LiteLLM UI 中进入 `Teams`，你应该能看到新团队 `Production LLM Evals Group`。由于你现在已是 Entra ID 中 `Production LLM Evals Group` 的成员，你应该能在 LiteLLM UI 上看到这个新团队 `Production LLM Evals Group`。

<Image img={require('../../img/msft_member_3.png')}  style={{ width: '900px', height: 'auto' }} />

### 2.5 Azure 政府云（GCC High）

默认情况下，LiteLLM 从商用 Microsoft Graph 端点 `https://graph.microsoft.com/v1.0` 同步组成员关系。Azure 政府云 GCC High 的 Graph 服务位于另一个主机上，因此请设置 `MICROSOFT_GRAPH_ENDPOINT`，把 LiteLLM 指向主权云端点。

```bash showLineNumbers title="GCC High Graph endpoint"
export MICROSOFT_GRAPH_ENDPOINT="https://graph.microsoft.us/v1.0"
```

未设置时，LiteLLM 使用 `https://graph.microsoft.com/v1.0`，因此商用云部署无需任何改动。SSO 登录期间，该端点用于 `/me/memberOf` 组查询以及企业应用的 service-principal 组查询。在 GCC High 上，你很可能还需要通过 `MICROSOFT_AUTHORIZATION_ENDPOINT`、`MICROSOFT_TOKEN_ENDPOINT` 和 `MICROSOFT_USERINFO_ENDPOINT` 覆盖 authorization、token 与 userinfo 端点。

## 3. 为 LiteLLM 上自动创建的新团队设置默认参数

既然 litellm 会在 Azure Entra ID 上的 LiteLLM 企业版应用新增组时，自动在 LiteLLM 数据库中创建新团队，我们就可以为这些新建团队设置默认参数。

这样你可以为新创建的团队设置默认预算、模型等。

### 3.1 在 litellm 上设置 `default_team_params`

进入你的 litellm 配置文件并设置以下参数

```yaml showLineNumbers title="litellm config with default_team_params"
litellm_settings:
  default_team_params:             # Applied to all /team/new calls (including SSO auto-created teams) when the field is not explicitly set
    max_budget: 100                # Optional[float]: $100 budget for the team
    budget_duration: 30d           # Optional[str]: 30 days budget_duration for the team
    models: ["{{openai_small}}"]      # Optional[List[str]]: models for the team (only applied to SSO auto-created teams)
    team_member_permissions:       # Optional[List[str]]: permissions granted to non-admin team members
      - "/team/daily/activity"     # Allow members to view team usage
    access_group_ids: ["<access-group-id>"]  # Optional[List[str]]: access groups attached to teams created without access_group_ids
```

### 3.2 在 LiteLLM 上自动创建一个新团队

- 这一步请在 Azure Entra ID 上向 LiteLLM 企业版应用添加一个新组（做法与步骤 1.1 相同）。我们把这个组在 Azure Entra ID 上命名为 `Default LiteLLM Prod Team`。
- 用你的配置启动 litellm 代理服务器
- 通过 SSO 登录 LiteLLM UI
- 进入 `Teams`，你应该能看到 LiteLLM 上自动创建的新团队 `Default LiteLLM Prod Team`
- 注意 LiteLLM 会为这个新团队应用默认参数。

<Image img={require('../../img/msft_default_settings.png')}  style={{ width: '900px', height: 'auto' }} />


## 4. 使用 Entra ID 应用角色控制用户权限

你可以直接在 Entra ID 中用 App Roles 分配全局代理角色。LiteLLM 在 SSO 登录时从 JWT 令牌中读取应用角色，并为用户赋予对应角色。

### 4.1 支持的角色

使用下列全局代理角色之一（不区分大小写）：

- `proxy_admin` - 整个 LiteLLM 平台的管理员
- `proxy_admin_viewer` - 只读管理员权限（可查看所有密钥与花费）
- `internal_user` - 标准用户（可创建/查看/删除自己的密钥并查看自己的花费）
- `internal_user_viewer` - 只读标准用户（可查看自己的密钥与花费）

不要把 `org_admin` 用作 Entra App Role。该值会被识别并存储为用户的全局角色，但 Entra 角色声明既不能标识某个组织，也不会创建组织成员关系，它本身不授予组织管理员权限。请通过[组织访问控制](../proxy/access_control.md)把用户逐个添加为各组织的 `org_admin`。

### 4.2 在 Entra ID 中创建 App Roles

1. 在 https://portal.azure.com/ 上进入你的 App Registration
2. 进入 **App roles** > **Create app role**

3. 配置该应用角色：
   - **Display name**：Proxy Admin（或你偏好的显示名称）
   - **Value**：`proxy_admin`（使用上文支持的角色值之一）
   - **Description**：Administrator access to LiteLLM proxy
   - **Allowed member types**：Users/Groups


4. 点击 **Apply** 保存该角色

### 4.3 把用户分配到 App Roles

1. 在 https://portal.azure.com/ 上进入 **Enterprise Applications**
2. 选择你的 LiteLLM 应用
3. 进入 **Users and groups** > **Add user/group**
4. 选中用户，并把它们分配到你创建的某个应用角色上


### 4.4 测试角色分配

1. 用一个已分配应用角色的用户通过 SSO 登录 LiteLLM UI
2. LiteLLM 会自动从 JWT 令牌中提取应用角色
3. 该用户会在数据库中被赋予对应的 LiteLLM 角色
4. 该用户的权限将反映其被分配的角色

**工作原理：**
- 当用户通过 Microsoft SSO 登录时，LiteLLM 从 JWT `id_token` 中提取 `roles` 或 `app_roles` 声明
- 只要其中任一角色匹配有效的 LiteLLM 角色（不区分大小写），该角色就会被赋予用户
- 如果同时存在多个支持的全局角色，LiteLLM 选择权限最高的一个：依次为 `proxy_admin`、`proxy_admin_viewer`、`internal_user`，最后是 `internal_user_viewer`
- 这一角色分配会持久保存在 LiteLLM 数据库中，并决定该用户的访问级别

## 视频演示

这里演示的是如何为 **Microsoft Entra ID** 设置 SSO 自动添加

跟着这支视频走一遍，即可了解如何用 Microsoft Entra ID 完成这套配置

<iframe width="840" height="500" src="https://www.loom.com/embed/ea711323aa9a496d84a01fd7b2a12f54?sid=c53e238c-5bfd-4135-b8fb-b5b1a08632cf" frameBorder="0" allowFullScreen></iframe>
