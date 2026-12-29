---
title: "Odoo 凭据"
---


Odoo 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Odoo 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Odoo](/integrations/builtin/app-nodes/n8n-nodes-base-odoo/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key（推荐）
* Password

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Odoo 的 External API 文档](https://www.odoo.com/documentation/17.0/developer/reference/external_api.html)。

如果你刚接触 Odoo，可以看看 Odoo 的 [Getting Started 教程](https://www.odoo.com/slides/getting-started-15)。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要一个 [Odoo](https://www.odoo.com/) 数据库上的用户账户，以及：

* 你的 **Site URL**
* 你的 **Username**
* 一个 **API key**
* 你的 **Database name**

使用 API key 设置凭据：

1. 在 **Site URL** 中输入你的 Odoo 服务器或站点 URL。
2. **Username** 按你在 Odoo 的 **Change password** 界面上看到的填写。
3. 要使用 API key，前往 **Your Profile > Preferences > Account Security > Developer API Keys**。
   * 如果没有这个选项，你可能需要升级 Odoo 套餐。更多信息参见[所需的套餐类型](#required-plan-type)。
4. 选择 **New API Key**。
5. 为 key 输入一个 **Description**，例如 `n8n integration`。
6. 选择 **Generate Key**。
7. 复制 key，填入 n8n 凭据的 **Password or API key**。
8. 输入你的 Odoo **Database name**，也叫实例名。

更多信息参见 [Odoo API Keys](https://www.odoo.com/documentation/15.0/developer/reference/external_api.html?#api-keys)。

## 使用密码 <a id="using-password"></a>

要配置此凭据，你需要一个 [Odoo](https://www.odoo.com/) 数据库上的用户账户，以及：

* 你的 **Site URL**
* 你的 **Username**
* 你的 **Password**
* 你的 **Database name**

使用密码设置凭据：

1. 在 **Site URL** 中输入你的 Odoo 服务器或站点 URL。
2. **Username** 按你在 Odoo 的 **Change password** 界面上看到的填写。
3. 使用密码时，在 **Password or API key** 字段中输入你的用户密码。
4. 输入你的 Odoo **Database name**，也叫实例名。

:::note
**密码兼容性**

如果密码凭据对某个节点功能不起作用，试着换成 API key。某些模块或某些设置下，Odoo 要求使用 API key。
:::

## 所需的套餐类型 <a id="required-plan-type"></a>

:::note
**所需的套餐类型**

外部 API 仅在 **Custom** Odoo 套餐中可用（One App Free 或 Standard 套餐无法访问）。

更多信息参见 [Odoo Pricing Plans](https://www.odoo.com/pricing-plan)。
:::
