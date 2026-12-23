# 项目管理 UI

<EnterpriseFeature />

直接在 LiteLLM 管理界面（Admin UI）中管理项目。项目位于组织层级中团队与密钥之间，可针对特定用例或应用实现细粒度的访问控制与预算管理。

## 概览

项目可以帮助你：

- 按用例或应用组织 API 密钥
- 设置项目级预算与速率限制
- 在项目层级追踪花费与用量
- 控制每个项目可以访问的模型
- 在不同应用或团队之间保持清晰隔离

**层级结构**：`Organizations > Teams > Projects > Keys`

项目 API 与配置的详细信息见[项目管理](./project_management.md)。

## 前提条件

- 有效的 LiteLLM 企业版（Enterprise）许可
- 管理员（Proxy Admin）或团队管理员（Team Admin）权限
- 至少创建了一个团队（项目隶属于团队）
- LiteLLM 管理界面已在本地或远程运行

## 创建并管理项目

代理管理员、组织管理员和团队管理员可以在管理界面侧边栏的 **Access Control** 下看到项目，并在 Projects 页面上创建和管理它们。

没有有效的企业版权许可时，Projects 页面会显示企业版提示和试用链接，而不是项目操作控件。

![显示企业版许可提示的 Projects 页面](/img/projects-ga/projects-enterprise-notice.jpg)

### 步骤 1：进入项目页面

点击侧边栏中的 **"Projects"**。

![管理界面侧边栏 Access Control 下的 Projects](/img/projects-ga/projects-01-navigation.jpg)

### 步骤 2：创建新项目

点击 **"Create Project"**。

![Create New Project 表单](/img/projects-ga/projects-02-create-dialog.jpg)

### 步骤 3：填写项目名称

点击 **"Project Name"** 输入框，为项目输入一个名称。

![为 Documentation Assistant 填写项目名称和描述](/img/projects-ga/projects-03-project-name.jpg)

### 步骤 4：选择团队

选择该项目所属的团队。项目以团队为作用域，因此你只能访问该团队可用的模型和功能。

![Team 选择器中的 Product Engineering](/img/projects-ga/projects-04-select-team.jpg)

### 步骤 5：配置模型访问

选择该项目可以访问的模型。可选模型以团队的允许模型为范围。

![Allowed Models 选择器中的 All Team Models 选项](/img/projects-ga/projects-05-model-access.jpg)

### 步骤 6：创建项目

点击 **"Create Project"** 保存项目。

![Documentation Assistant 已保存为 Product Engineering 下的启用项目](/img/projects-ga/projects-06-created.jpg)

## 使用场景

### 团队内的密钥组织

在团队内按用例或应用组织 API 密钥。把相关的密钥归入同一个项目，就可以把预算、模型访问和权限当作一个整体来管理，而不必逐个处理。

### 成本分摊

把项目分配给不同的成本中心或团队。按项目追踪花费，并把成本分摊回负责的团队或业务部门。

对使用工作负载 JWT 的客户端，可以[在无项目头的情况下强制项目归属](./jwt_key_mapping.md#%E4%B8%BA%E5%B7%A5%E4%BD%9C%E8%B4%9F%E8%BD%BD-jwt-%E4%BF%9D%E8%AF%81%E9%A1%B9%E7%9B%AE%E7%BA%A7%E6%88%90%E6%9C%AC%E5%BD%92%E5%B1%9E)。

### 功能灰度发布

为新功能或实验性用例创建专门的项目。在测试期间控制可用的模型，并设置保守的速率限制。

### 客户分层

如果你是一个平台，可以为不同的客户分层或用例创建项目，并独立控制每个分层的资源分配。

## 下一步

创建项目之后：

1. **生成 API 密钥**——创建以项目为作用域的 API 密钥，供应用使用
2. **设置预算**——通过[项目管理 API](./project_management.md) 配置项目级预算上限
3. **追踪花费**——在 Usage 仪表板（dashboard）中查看项目级花费
4. **管理访问**——使用[访问组](./access_groups.md)控制模型和 MCP 服务器访问

## 相关文档

- [项目管理 API](./project_management.md)——项目的完整 API 参考
- [访问组](./access_groups.md)——为模型、MCP 服务器和智能体定义可复用的访问控制
- [虚拟密钥](./virtual_keys.md)——创建和管理以项目为作用域的 API 密钥
- [基于角色的访问控制](./access_control.md)——组织、团队和用户角色
- [花费日志](./spend_logs_deletion.md)——追踪请求级别的详细成本与用量
