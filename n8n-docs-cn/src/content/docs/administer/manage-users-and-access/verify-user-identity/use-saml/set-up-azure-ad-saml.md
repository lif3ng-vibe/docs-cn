---
title: "设置 Azure AD SAML"
description: "将 Azure AD 与 n8n 配合使用。"
---


将 Azure AD 与 n8n 配合使用。

本文档介绍如何配置 Azure AD，使其通过 SAML 属性向 n8n 发送角色信息，从而基于 Azure AD 组成员身份自动分配角色。

:::note
**功能可用性**

SAML 可用于：

* **n8n Cloud**：企业版
* **自托管**：Business、企业版

你需要是实例所有者或管理员才能启用和配置 SAML。
:::

## 前提条件 <a id="prerequisites"></a>

你需要一个可以访问企业应用程序（Enterprise Applications）的 Azure AD 账户，以及来自 n8n SAML 设置的重定向 URL 和实体 ID（entity ID）。

请先阅读 [设置 SAML](/administer/manage-users-and-access/verify-user-identity/use-saml/set-up-saml/) 指南。

## n8n 需要什么 <a id="what-n8n-requires"></a>

n8n 要求 SAML 断言（assertion）中包含一个自定义 SAML 属性：

| **属性名称**          | **数据类型** | **用途**                                |
| ------------------- | ------------- | -------------------------------------- |
| n8n\_instance\_role | String        | 控制用户在 n8n 中的全局角色 |

`n8n_instance_role` 的有效取值：

| **取值**          | **说明**                                                                                                   |
| ----------------- | ----------------------------------------------------------------------------------------------------------------- |
| `global:owner`    | 完整的实例所有者权限                                                                                        |
| `global:admin`    | 管理员权限                                                                                              |
| `global:member`   | 普通成员权限（未指定时的默认值）                                                                  |
| `global:chatUser` | n8n 中受限的非技术角色，面向通过 Chat Hub 界面与智能体（AI agent）安全交互的场景 |

## 设置步骤 <a id="setup"></a>

**第 1 步**：配置标准 SAML 属性

1. 在 Azure AD 门户中，进入你的 n8n 企业应用程序。
2. 前往 **Single sign-on** > **Attributes & Claims**。
3. 确保这些标准属性已配置：

   | **声明名称**                                                         | **源属性**             |
   | -------------------------------------------------------------------- | ---------------------- |
   | `http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress` | user.mail              |
   | `http://schemas.xmlsoap.org/ws/2005/05/identity/claims/firstname`    | user.givenname         |
   | `http://schemas.xmlsoap.org/ws/2005/05/identity/claims/lastname`     | user.surname           |
   | `http://schemas.xmlsoap.org/ws/2005/05/identity/claims/upn`          | user.userprincipalname |

**第 2 步**：添加 n8n\_instance\_role 声明

该声明使用条件逻辑，根据 Azure AD 组成员身份发出不同的角色值。

1. 在 **Attributes & Claims** 中，点击 **Add new claim**。
2. 配置基本设置：
   * **Name**：`n8n_instance_role`
   * **Namespace**：留空
   * **Source**：`Attribute`
3. 展开 **Claim conditions**，点击 **Add condition**。
4. 为每个 Azure AD 组添加条件（按优先级顺序）：

   | **用户类型**  | **作用组**        | **来源**   | **取值**          |
   | ------------- | ----------------- | ---------- | ----------------- |
   | Members       | n8n-chatusers     | Attribute  | `global:chatUser` |
   | Members       | n8n-users         | Attribute  | `global:member`   |
   | Members       | n8n-admins        | Attribute  | `global:admin`    |
   | Members       | n8n-owners        | Attribute  | `global:owner`    |

:::note
**条件顺序**

条件按顺序求值。把权限最高的组（owners）放在最后。
:::

5. 点击 **Save**。

### 测试配置 <a id="testing-the-configuration"></a>

1. 在 n8n 中，前往 **Instance settings** > **Authentication** > **Single sign-on (SSO)**。
2. 把 **Role assignment** 设为 **Instance roles via SSO**。
3. 把 **Role mapping method** 设为 **Map rules on your IdP**。
4. 点击 **Test settings**。
5. 确认 SAML 响应中显示正确的 `n8n_instance_role` 值。

### 故障排查 <a id="troubleshooting"></a>

**SAML 响应中没有出现该声明**

* 确认该用户至少是已配置组之一的成员。
* 检查这些组是否已分配给该企业应用程序。
* 确保条件的来源配置为 `Attribute`。
* 使用类似 "SAML Chrome Panel" 的浏览器扩展插件查看应用的 SAML 响应。

**用户获得了错误的角色**

* 检查条件顺序（权限最高的组应放在最后）。

## 用应用角色代替基于组的声明来分配多个项目角色 <a id="assigning-multiple-project-roles-using-app-roles-instead-of-group-based-claims"></a>

使用 Azure AD 基于组的声明条件给用户分配多个项目角色时，SAML 断言中通常只会发送第一个匹配的组声明。这意味着即使用户属于多个组，也可能只能看到一个项目的访问权限。

要可靠地分配多个项目及其相应角色，请使用应用注册（App Registration）中定义的**应用角色**，而不是基于组的声明：

1. 在 n8n SAML 应用的 **App Registration** 中，为每个项目与权限的组合定义一个应用角色（例如 `<projectId>:<role>`）。
2. 保存更新后的 App Manifest。
3. 在**企业应用程序**的 **Users and groups** 下，把用户或组分配给这些应用角色。
4. 在 **Single sign-on > Attributes & Claims** 中，把 `n8n_projects` SAML 声明的来源更新为 `user.assignedroles`。这会把所有已分配的角色以数组形式发送在 SAML 响应中。

这种设置能确保 n8n 正确收到所有项目分配，实现跨多个项目的相应访问。虽然定义应用角色会增加初始管理成本，但它简化了后续的用户角色管理，并保证项目角色完整同步。

从基于组的声明迁移到应用角色时，请相应调整角色定义和声明映射，以免项目访问权限不完整。

## 参考资料 <a id="references"></a>

* [n8n SAML 设置](https://docs.n8n.io/user-management/saml/setup/)
* [n8n Okta 指南（参考）](https://docs.n8n.io/user-management/saml/okta/)
* [Azure AD 声明自定义](https://learn.microsoft.com/en-us/entra/identity-platform/saml-claims-customization)

## 相关资源

* [使用 SAML](/administer/manage-users-and-access/verify-user-identity/use-saml/)
* [设置 SAML](/administer/manage-users-and-access/verify-user-identity/use-saml/set-up-saml/)
* [Okta Workforce Identity SAML 设置](/administer/manage-users-and-access/verify-user-identity/use-saml/set-up-okta-workforce-identity-saml/)
* [SAML 故障排查](/administer/manage-users-and-access/verify-user-identity/use-saml/troubleshoot-saml/)
* [用 SAML 管理用户](/administer/manage-users-and-access/verify-user-identity/use-saml/manage-users-with-saml/)
