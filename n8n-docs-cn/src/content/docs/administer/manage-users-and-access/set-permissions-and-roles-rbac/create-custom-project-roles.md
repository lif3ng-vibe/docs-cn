---
title: "创建自定义项目角色"
description: "在 n8n 中创建和管理带细粒度权限的自定义项目角色。"
---


在 n8n 中创建和管理带细粒度权限的自定义项目角色。

自定义项目角色是你自行定义的角色，带有你在项目内部选择的精确权限。

:::note
**功能可用性**

自定义项目角色在以下套餐可用：

* **n8n Cloud：**企业版
* **自托管：**企业版

自定义项目角色自 n8n 1.122.0 起可用。
:::

自定义项目角色让你可以创建权限贴合团队需要的角色。与[内置项目角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-project-roles/)（Admin、Editor、Viewer）不同，自定义角色让你可以对工作流、凭据和其他项目资源定义细粒度的访问。

## 创建自定义角色 <a id="create-a-custom-role"></a>

实例所有者和实例管理员可以创建自定义角色。

创建自定义角色的步骤：

1. 进入**实例设置** > **角色** > **项目角色**。
2. 选择**创建角色**。
3. 输入角色名称和可选的描述。
4. 为该角色选择权限（作用域）：
   * **工作流权限**：查看、执行、在聊天中执行、编辑、创建、发布、移动、删除、导出、导入工作流，或管理工作流的数据脱敏
   * **凭据权限**：查看、编辑、创建、共享、取消共享、移动或删除凭据
   * **项目权限**：查看、编辑、删除或导出项目
   * **文件夹权限**：查看、编辑、创建、移动或删除文件夹
   * **执行权限**：查看脱敏后的执行数据
   * **密钥保险库权限**：查看、创建、编辑、删除或同步项目的密钥保险库
   * **密钥权限**：在凭据中使用密钥
   * **数据表权限**：查看表、查看行、编辑表、编辑行、创建或删除表
   * **项目变量权限**：查看、编辑、创建或删除项目变量
   * **源码管理**：推送到源码管理
   * **晋升**：为[环境](/administer/environments/promotion-permissions/)执行晋升、应用、查看审查或批准审查
5. 选择**创建角色**。

## 给用户分配自定义角色 <a id="assign-a-custom-role-to-users"></a>

项目管理员可以给项目成员分配自定义角色。自定义角色只在分配它的那个项目内生效。同一用户在不同项目中可以拥有不同角色。

分配自定义角色的步骤：

1. 选择该项目。
2. 选择**项目设置**。
3. 在**项目成员**下浏览或搜索用户。
4. 选择该用户，并从下拉框中选择自定义角色。
5. 选择**保存**。

:::note
**项目级权限**

自定义角色的权限只在角色被使用的那个项目内生效。要在多个项目中授予相同权限，请在每个项目中分别分配该自定义角色。
:::

## 编辑自定义角色 <a id="edit-a-custom-role"></a>

更新已有自定义角色的步骤：

1. 进入**实例设置** > **角色** > **项目角色**。
2. 找到要编辑的自定义角色。
3. 选择**三点菜单** > **编辑**。
4. 更新角色名称、描述或权限。
5. 选择**保存更改**。

:::caution
**编辑会影响所有已分配用户**

对自定义角色的更改会在任何项目中对该角色的所有用户生效。如果该角色在多个项目中使用，权限更改会在其被分配的所有地方生效。
:::

## 复制自定义角色 <a id="duplicate-a-custom-role"></a>

基于已有角色创建新角色的步骤：

1. 进入**实例设置** > **角色** > **项目角色**。
2. 找到要复制的角色。
3. 选择**三点菜单** > **复制**。
4. 按需更新角色名称和权限。
5. 选择**创建角色**。

## 删除自定义角色 <a id="delete-a-custom-role"></a>

删除自定义角色的步骤：

1. 进入**实例设置** > **角色** > **项目角色**。
2. 找到要删除的角色。
3. 选择**三点菜单** > **删除**。
4. 确认删除。

:::note
**删除前先为用户重新分配角色**

如果有用户被分配了该角色，必须先把他们重新分配到其他角色，然后才能删除。
:::

## 权限作用域参考 <a id="permission-scopes-reference"></a>

自定义角色使用权限作用域来定义用户在项目内能做什么。下面每个作用域对应**项目角色**编辑器中的一个复选框。小节标题与编辑器中的分区名称一致；作用域代码则是你在 API 响应和审计日志中看到的名称。

:::note
**自动附带的作用域**

n8n 会把一些作用域成对绑定，因此它们不会显示为单独的复选框：

* 授予 `<resource>:read` 时，也会授予该资源对应的列举作用域（例如 `workflow:read` 会授予 `workflow:list`）。
* 授予 `workflow:publish` 时，也会授予 `workflow:unpublish`。
  :::

### 工作流作用域 <a id="workflow-scopes"></a>

* `workflow:create` - 创建新工作流
* `workflow:read` - 查看工作流详情
* `workflow:update` - 编辑工作流
* `workflow:execute` - 执行工作流
* `workflow:publish` - 发布工作流（同时授予 `workflow:unpublish`）
* `workflow:delete` - 删除工作流
* `workflow:move` - 在项目之间移动工作流
* `workflow:enableRedaction` - 为工作流开启数据脱敏（参考[执行数据脱敏](/deploy/host-n8n/configure-n8n/security/redact-execution-data/)）
* `workflow:disableRedaction` - 为工作流关闭数据脱敏（参考[执行数据脱敏](/deploy/host-n8n/configure-n8n/security/redact-execution-data/)）
* `workflow:export` - 把工作流包含进包导出
* `workflow:import` - 把包中的工作流导入到项目
* `workflow:execute-chat` - 在聊天中执行工作流

### 凭据作用域 <a id="credential-scopes"></a>

* `credential:create` - 创建新凭据
* `credential:read` - 查看凭据详情
* `credential:update` - 编辑凭据
* `credential:delete` - 删除凭据
* `credential:move` - 在项目之间移动凭据
* `credential:share` - 把凭据共享给其他用户
* `credential:unshare` - 移除凭据共享

### 项目作用域 <a id="project-scopes"></a>

* `project:read` - 查看项目详情
* `project:update` - 编辑项目设置
* `project:delete` - 删除项目
* `project:export` - 把项目包含进包导出

### 文件夹作用域 <a id="folder-scopes"></a>

* `folder:create` - 创建新文件夹
* `folder:read` - 查看文件夹内容
* `folder:update` - 重命名文件夹
* `folder:delete` - 删除文件夹
* `folder:move` - 移动文件夹

### 执行作用域 <a id="execution-scopes"></a>

* `execution:reveal` - 查看脱敏后的执行数据（参考[执行数据脱敏](/deploy/host-n8n/configure-n8n/security/redact-execution-data/)）

### 密钥保险库作用域 <a id="secret-vault-scopes"></a>

:::note
**功能可用性**

密钥保险库作用域自 n8n 2.13.0 起可用。
:::

这些作用域代码使用 `externalSecretsProvider` 前缀。角色编辑器把这一分区列为**密钥保险库**。

* `externalSecretsProvider:create` - 在项目中创建新密钥保险库
* `externalSecretsProvider:read` - 查看项目中的密钥保险库
* `externalSecretsProvider:update` - 编辑密钥保险库配置
* `externalSecretsProvider:delete` - 从项目中删除密钥保险库
* `externalSecretsProvider:sync` - 重新加载保险库的密钥

### 密钥作用域 <a id="secrets-scope"></a>

该作用域代码使用 `externalSecret` 前缀。角色编辑器把这一分区列为**密钥**。

* `externalSecret:list` - 在凭据中使用密钥

### 数据表作用域 <a id="data-table-scopes"></a>

* `dataTable:create` - 创建新数据表
* `dataTable:read` - 查看数据表结构
* `dataTable:update` - 编辑数据表结构
* `dataTable:delete` - 删除数据表
* `dataTable:readRow` - 读取数据表中的行
* `dataTable:writeRow` - 在数据表中插入或更新行

### 项目变量作用域 <a id="project-variable-scopes"></a>

* `projectVariable:create` - 创建新变量
* `projectVariable:read` - 查看变量取值
* `projectVariable:update` - 编辑变量取值
* `projectVariable:delete` - 删除变量

### 源码管理作用域 <a id="source-control-scopes"></a>

* `sourceControl:push` - 把变更推送到源码管理

### 晋升作用域 <a id="promotion-scopes"></a>

:::note
**功能可用性**

晋升作用域适用于[环境](/administer/environments/)，环境处于预览阶段且仅企业版可用。启用环境后，它们才会出现在角色编辑器中。
:::

晋升作用域控制谁能在角色被使用的项目内使用环境进行晋升、应用和审查变更。

* `promotions:promote` - 把一个项目的变更晋升到环境
* `promotions:apply` - 把环境的变更应用到一个项目
* `promotions:readReviews` - 在收件箱中查看一个项目的晋升审查
* `promotions:approveReviews` - 批准一个项目的晋升审查

晋升作用域依赖其他项目权限。角色编辑器会在每个作用域的提示（tooltip）里列出它们。请在同一个角色中一并勾选：

* **批准审查**需要**查看审查**，因为你无法批准自己看不到的审查。
* **晋升**也需要**查看审查**，因为 n8n 在晋升前会检查是否有进行中的审查。它还需要项目上的**查看**和**导出**、工作流上的**导出**，以及文件夹和数据表上的**查看**。
* **应用**也需要项目上的**查看**和**导出**、工作流上的**导出**，以及文件夹、数据表和凭据上的**查看**。写入每项变更还需要相应的文件夹和工作流权限，更新凭据的名称、描述或表达式字段还需要凭据上的**编辑**。

实例级的晋升和应用，以及设置环境和提供方，始终由实例所有者和管理员执行。参见[晋升权限](/administer/environments/promotion-permissions/)。

## 常见自定义角色示例 <a id="common-custom-role-examples"></a>

下面是针对常见用例可以创建的自定义项目角色示例。请记住，这些角色只在单个项目内生效，不会横跨整个 n8n 实例。

### 工作流开发者 <a id="workflow-developer"></a>

只处理工作流的用户的角色：

* `workflow:create`、`workflow:read`、`workflow:update`、`workflow:execute`、`workflow:delete`
* `credential:read`（查看凭据但不编辑）
* `project:read`

### 凭据管理员 <a id="credential-manager"></a>

管理凭据的用户的角色：

* `credential:create`、`credential:read`、`credential:update`、`credential:delete`、`credential:share`
* `workflow:read`（查看工作流以了解凭据使用情况）
* `project:read`

### 密钥使用者 <a id="secrets-user"></a>

在凭据中使用外部密钥但不管理保险库的用户的角色：

* `externalSecret:list`（在凭据表达式中使用密钥）
* `credential:create`、`credential:read`、`credential:update`（管理带密钥的凭据）
* `workflow:read`
* `project:read`

### 工作流发布者 <a id="workflow-publisher"></a>

可以发布工作流但没有完整编辑权限的用户的角色：

* `workflow:read`、`workflow:publish`
* `credential:read`
* `project:read`

### 晋升审查者 <a id="promotion-reviewer"></a>

审查并批准项目的晋升、但不亲自执行晋升的用户的角色：

* `promotions:readReviews`、`promotions:approveReviews`

:::note
**组合作用域**

你可以任意组合作用域，创建符合自己需要的角色。请遵循最小权限原则：只授予用户完成任务所需的权限。
:::

## 相关资源

* [自定义角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/#custom-roles)
* [创建自定义实例角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-instance-roles/)
* [晋升权限](/administer/environments/promotion-permissions/)
