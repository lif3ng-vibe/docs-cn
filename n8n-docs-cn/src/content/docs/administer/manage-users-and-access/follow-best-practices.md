---
title: "遵循最佳实践"
description: "用户管理最佳实践。"
---


用户管理最佳实践。

本页收录了与 n8n 用户管理相关的最佳实践建议。

## 所有平台 <a id="all-platforms"></a>

* n8n 建议所有者（owner）为自己也创建一个成员级账户。所有者能看到所有工作流，但无法看出某个工作流是谁创建的，因此如果以所有者身份构建和编辑工作流，就有覆盖他人工作的风险。
* 用户必须小心，避免同时编辑同一个工作流。这样做是可行的，但用户之间会互相覆盖对方的修改。
* 要在账户之间移动工作流，先把工作流导出为 JSON，再导入到新账户。注意：这一操作会丢失工作流历史。
* Webhook 路径在整个实例范围内必须唯一。也就是说，每个 webhook 路径要对所有工作流和所有用户都唯一。默认情况下，n8n 会为 webhook 路径生成一个较长的随机值，但用户可以把它改成自定义路径。如果两个用户设置了相同的路径：
  * 路径对第一个运行或发布的工作流生效。
  * 其他工作流如果尝试用相同路径运行会报错。

## 一致地命名工作流

n8n 不强制要求工作流名称。当多个团队或客户共用一个实例时，请商定一个命名模式，并写入团队规范文档。一致的模式有助于你在多个项目中查找工作流并识别其归属。

例如，用团队或客户、功能和版本来命名每个工作流：

```
<team-or-customer> - <function> - <version>
Customer A - Invoice processing - v2
Shared - Email notification template - v1
```

## 自托管 <a id="self-hosted"></a>

如果 n8n 运行在反向代理之后，请设置以下环境变量，让 n8n 生成带有正确 URL 的邮件：

* `N8N_HOST`
* `N8N_PORT`
* `N8N_PROTOCOL`
* `N8N_EDITOR_BASE_URL`

关于这些变量的更多信息见[环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)。

## 相关资源

* [管理用户与访问](/administer/manage-users-and-access/)
* [设置用户管理](/administer/manage-users-and-access/manage-users/set-up-user-management/)
* [添加和移除用户](/administer/manage-users-and-access/manage-users/add-and-remove-users/)
* [了解实例角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-instance-roles/)
* [设置权限与角色（RBAC）](/administer/manage-users-and-access/set-permissions-and-roles-rbac/)
* [验证用户身份](/administer/manage-users-and-access/verify-user-identity/)
