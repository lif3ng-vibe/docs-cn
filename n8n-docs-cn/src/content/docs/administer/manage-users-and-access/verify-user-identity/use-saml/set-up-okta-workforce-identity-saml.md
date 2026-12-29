---
title: "设置 Okta Workforce Identity SAML"
description: "将 Okta Workforce Identity 与 n8n 配合使用。"
---


将 Okta Workforce Identity 与 n8n 配合使用。

使用 Okta 在 n8n 中设置 SAML SSO。

:::note
**功能可用性**

SAML 可用于：

* **n8n Cloud**：企业版
* **自托管**：Business、企业版

你需要是实例所有者或管理员才能启用和配置 SAML。
:::

:::note
**Workforce Identity 与 Customer Identity**

本指南介绍的是 Workforce Identity 的设置。这是 Okta 的原产品。Customer Identity 是 Okta 对其收购的 Auth0 的叫法。
:::

## 前提条件 <a id="prerequisites"></a>

你需要一个 Okta Workforce Identity 账户，以及来自 n8n SAML 设置的重定向 URL 和实体 ID（entity ID）。

取决于你的 Okta 配置，Okta Workforce 可能会要求用户进行双因素认证。

请先阅读 [设置 SAML](/administer/manage-users-and-access/verify-user-identity/use-saml/set-up-saml/) 指南。

## 设置步骤 <a id="setup"></a>

除了以下操作说明，这份可视化分步指南还展示了如何用 Okta 在 n8n 中设置 SAML：

[📎 使用 Okta 设置 SAML 的可视化分步指南](https://docs.n8n.io/files/BpS1A4ppiz6EcMBaMtCA)


1. 在 Okta 管理面板中，选择 **Applications** > **Applications**。
2. 选择 **Create App Integration**。Okta 会打开创建应用的弹窗。
3. 选择 **SAML 2.0**，然后选择 **Next**。
4. 在 **General Settings** 标签页，把 **App name** 填为 `n8n`。
5. 选择 **Next**。
6. 在 **Configure SAML** 标签页，填写以下 **General** 字段：
   * **Single sign-on URL**：来自 n8n 的 **Redirect URL**。
   * **Audience URI (SP Entity ID)**：来自 n8n 的 **Entity ID**。
   * **Default RelayState**：留空。
   * **Name ID format**：`EmailAddress`。
   * **Application username**：`Okta username`。
   * **Update application username on**：`Create and update`。
7. 创建 **Attribute Statements**：

   | **名称**                                                             | **名称格式**    | **取值**       |
   | -------------------------------------------------------------------- | --------------- | -------------- |
   | `http://schemas.xmlsoap.org/ws/2005/05/identity/claims/firstname`    | URI Reference   | user.firstName |
   | `http://schemas.xmlsoap.org/ws/2005/05/identity/claims/lastname`     | URI Reference   | user.lastName  |
   | `http://schemas.xmlsoap.org/ws/2005/05/identity/claims/upn`          | URI Reference   | user.login     |
   | `http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress` | URI Reference   | user.email     |
8. 选择 **Next**。Okta 可能会提示你填写一份营销表单，也可能直接带你进入新建的 n8n Okta 应用。
9. 把 n8n 应用分配给人员：
   1. 在 Okta 中 n8n 应用的仪表盘上，选择 **Assignments**。
   2. 选择 **Assign** > **Assign to People**。Okta 会显示一个弹窗，列出可分配的人员。
   3. 在要添加的人员旁边选择 **Assign**。Okta 会提示你确认用户名。
   4. 用户名保持为邮箱地址。选择 **Save and Go Back**。
   5. 选择 **Done**。
10. 获取元数据 XML：在 **Sign On** 标签页，复制 Metadata URL，访问它并复制 XML。然后把它粘贴到 n8n 的 **Identity Provider Settings** 中。
11. 选择 **Save settings**。
12. 选择 **Test settings**。n8n 会打开一个新标签页。如果你当前未登录，Okta 会提示你登录。随后 n8n 会显示成功消息，确认 Okta 返回的属性。

### 实例与项目访问配置 <a id="instance-and-project-access-provisioning"></a>

n8n 支持两种通过 SSO 配置实例和项目角色的方式。根据你想把映射逻辑放在哪里来选择：

* **Map rules on your IdP**：在 Okta 中配置 n8n 专用属性（`n8n_instance_role` 和 `n8n_projects`），n8n 直接从 SAML 响应中读取它们。步骤见下文。
* **Map rules inside n8n**：让 Okta 通过 SAML 属性发送组成员身份，然后在 n8n 内部定义映射表达式。除了组属性外，Okta 中无需其他 n8n 专用配置。参见 SAML 主设置页的 [在 n8n 内映射规则](/administer/manage-users-and-access/verify-user-identity/use-saml/set-up-saml/#map-rules-inside-n8n)。

在 n8n 中，把 **Role assignment** 设为 **Instance roles via SSO** 或 **Instance and project roles via SSO**，然后选择你偏好的 **Role mapping method**。

#### 在你的 IdP 上映射规则 <a id="map-rules-on-your-idp"></a>

**添加必需属性**

1. 在 Okta 管理面板中，选择 **Applications** > **Applications**。
2. 进入你的 n8n 应用配置。
3. 在 **General** 标签页，点击 **SAML Settings** 旁边的 **Edit**。
4. 在打开的页面中，继续到第 2 步：**Configure SAML**。
5. 添加以下两个 **Attribute Statements**：

   | **名称**            | **名称格式**    | **取值**                    |
   | ------------------- | --------------- | --------------------------- |
   | n8n\_instance\_role | Basic           | appuser.n8n\_instance\_role |
   | n8n\_projects       | Basic           | appuser.n8n\_projects       |
6. 点击 **Next**。
7. 点击 **Finish**。

**更新应用配置文件（profile）**

1. 在 Okta 管理面板中，选择 **Directory** > **Profile Editor**。
2. 进入你的 n8n 应用配置文件。
3. 点击 **Add Attribute**。
4. 添加 **n8n\_instance\_role** 属性：
   * **Data type**：string
   * **Display name**：n8n\_instance\_role
   * **Variable name**：n8n\_instance\_role
   * **Attribute type**：Group
5. 添加 **n8n\_projects** 属性：
   * **Data type**：string array
   * **Display name**：n8n\_projects
   * **Variable name**：n8n\_projects
   * **Attribute type**：Group
   * **Group priority**：Combine values across groups

之后，当你前往 **Directory** > **Groups** 并编辑已分配的 n8n 应用时，就可以配置 **n8n\_instance\_role** 和 **n8n\_projects**，在用户通过 SAML 登录时把它们发送给 n8n。

## 相关资源

* [使用 SAML](/administer/manage-users-and-access/verify-user-identity/use-saml/)
* [设置 SAML](/administer/manage-users-and-access/verify-user-identity/use-saml/set-up-saml/)
* [Azure AD SAML 设置](/administer/manage-users-and-access/verify-user-identity/use-saml/set-up-azure-ad-saml/)
* [SAML 故障排查](/administer/manage-users-and-access/verify-user-identity/use-saml/troubleshoot-saml/)
* [用 SAML 管理用户](/administer/manage-users-and-access/verify-user-identity/use-saml/manage-users-with-saml/)
