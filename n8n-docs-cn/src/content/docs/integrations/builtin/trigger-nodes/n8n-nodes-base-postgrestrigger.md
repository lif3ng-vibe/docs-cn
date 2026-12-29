---
title: "Postgres Trigger"
---


了解如何在 n8n 中使用 Postgres Trigger 节点。参考技术文档，把 Postgres Trigger 节点集成到你的工作流中。

用 Postgres Trigger 节点响应 [Postgres](https://www.postgresql.org/) 中的事件，并把 Postgres 与其他应用集成。n8n 内置支持响应插入、更新和删除事件。

:::note
**凭据**

本节点的身份验证信息参见 [Postgres 凭据文档](/integrations/builtin/credentials/postgres/)。
:::

:::note
**示例与模板**

帮助你上手的用法示例和模板，参见 n8n 的 [Postgres Trigger 集成](https://n8n.io/integrations/postgres-trigger/) 页面。
:::

## 事件 <a id="events"></a>

你可以配置节点监听事件的方式。

* 选择 **Listen and Create Trigger Rule**，然后选择要监听的事件：
  * Insert
  * Update
  * Delete
* 选择 **Listen to Channel**，然后输入节点应监听的通道名称。

:::note
**Postgres 事件监听与所需数据库权限**

* 为了监听触发器事件，n8n 会自动在目标表上创建一个 Postgres 触发器。发布工作流时添加该触发器，取消发布时移除。
* 如果工作流未发布，测试工作流时也会添加该触发器，测试事件监听停止后移除。
* 该 Postgres 触发器会调用一个自动创建的存储过程（procedure）来把事件告知 n8n。
* Postgres 凭据中的用户必须拥有创建和执行触发器与存储过程的权限。在 PostgreSQL 中，这需要超级用户权限、表的所有权或 TRIGGER 权限——外加存储过程所在 schema 的 CREATE 权限。
  :::

## 相关资源 <a id="related-resources"></a>

n8n 为 Postgres 提供了一个应用节点。更多信息参见 [Postgres 节点文档](/integrations/builtin/app-nodes/n8n-nodes-base-postgres/)。

在 n8n 网站上查看[示例工作流和相关内容](https://n8n.io/integrations/postgres-trigger/)。

