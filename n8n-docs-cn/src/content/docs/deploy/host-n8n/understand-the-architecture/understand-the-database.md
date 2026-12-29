---
title: "了解数据库"
description: "了解 n8n 的数据库结构"
---


了解 n8n 的数据库结构

本页介绍 n8n 数据库中每张表的用途。

## 数据库与查询技术 <a id="database-and-query-technology"></a>

默认情况下，n8n 使用 SQLite 作为数据库。如果你使用其他数据库，表结构会大致相似，但数据类型可能因数据库而异。

n8n 使用 [TypeORM](https://github.com/typeorm/typeorm) 处理查询和迁移。

你可以使用开源通用数据库工具 [DBeaver](https://dbeaver.io) 来查看 n8n 数据库。

## 表 <a id="tables"></a>

这些表是 n8n 在安装过程中创建的。

### auth\_identity <a id="authidentity"></a>

使用 [SAML](/administer/manage-users-and-access/verify-user-identity/use-saml/) 时，存储外部身份验证提供商的详细信息。

### auth\_provider\_sync\_history <a id="authprovidersynchistory"></a>

存储 SAML 连接的历史记录。

### credentials\_entity <a id="credentialsentity"></a>

存储用于向集成进行身份验证的凭据（credential）[^1]。

### event\_destinations <a id="eventdestinations"></a>

包含[日志流](/administer/observe-and-log/stream-logs-to-external-systems/)的目标配置。

### execution\_data <a id="executiondata"></a>

包含运行时的工作流内容以及执行数据。

### execution\_entity <a id="executionentity"></a>

存储所有已保存的工作流执行。工作流设置会影响 n8n 保存哪些执行。

### execution\_metadata <a id="executionmetadata"></a>

存储[自定义执行数据](/build/understand-workflows/understand-executions/customize-executions-data/)。

### installed\_nodes <a id="installednodes"></a>

列出你的 n8n 实例中已安装的[社区节点](/integrations/community-nodes/installation-and-management/)。

### installed\_packages <a id="installedpackages"></a>

你的 n8n 实例中已安装的 npm 社区节点包的详情。[`installed_nodes`](#installednodes) 列出每个具体的节点；`installed_packages` 列出 npm 包，一个包可能包含多个节点。

### migrations <a id="migrations"></a>

所有数据库迁移的日志。更多信息请参阅 TypeORM 文档中的[迁移](https://typeorm.io/docs/advanced-topics/migrations/)。

### project <a id="project"></a>

列出你的实例中的[项目](/administer/manage-users-and-access/organize-work-in-projects/)。

### project\_relation <a id="projectrelation"></a>

描述用户与[项目](/administer/manage-users-and-access/organize-work-in-projects/)之间的关系，包括用户的[角色类型](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-project-roles/)。

### role <a id="role"></a>

目前未使用。留待后续开发自定义角色时使用。

### settings <a id="settings"></a>

记录自定义实例设置。这些设置无法通过环境变量控制，包括：

* 实例所有者是否已设置
* 用户是否选择跳过所有者和用户管理设置
* 某些类型的身份验证（包括 SAML 和 LDAP）是否已开启
* 许可证密钥

### shared\_credentials <a id="sharedcredentials"></a>

把凭据映射到用户。

### shared\_workflow <a id="sharedworkflow"></a>

把工作流映射到用户。

### tag\_entity <a id="tagentity"></a>

n8n 实例中创建的所有工作流标签。该表存储标签本身；[`workflows_tags`](#workflowstags) 记录哪个工作流拥有哪些标签。

### user <a id="user"></a>

包含用户数据。

### variables <a id="variables"></a>

存储[变量](/build/code-in-n8n/define-custom-variables/)。

### webhook\_entity <a id="webhookentity"></a>

记录 n8n 实例工作流中已激活的 Webhook。这不限于 Webhook 节点中使用的 webhook，还包括任何触发器节点使用的所有已激活 Webhook。

### workflow\_entity <a id="workflowentity"></a>

你的 n8n 实例中已保存的工作流。

### workflow\_history <a id="workflowhistory"></a>

存储工作流的历史版本。

### workflow\_statistics <a id="workflowstatistics"></a>

统计工作流 ID 及其状态。

### workflows\_tags <a id="workflowstags"></a>

把标签映射到工作流。[`tag_entity`](#tagentity) 包含标签详情。

## 实体关系图（ERD） <a id="entity-relationship-diagram-erd"></a>

![n8n 所有数据库表及其间外键关系的实体关系图](/img/3JhbS5wbmc-n8n-database-diagram.png)

## 相关资源

* [了解架构](/deploy/host-n8n/understand-the-architecture/)
* [n8n 的工作原理](/deploy/host-n8n/understand-the-architecture/how-n8n-works/)

[^1]: 在 n8n 中，凭据存储用于连接特定应用和服务的身份验证信息。创建凭据并填入你的身份验证信息（用户名和密码、API key、OAuth 密钥等）后，即可使用相应的应用节点与服务交互。
