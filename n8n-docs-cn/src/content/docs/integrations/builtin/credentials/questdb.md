---
title: "QuestDB 凭据"
---


QuestDB 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 QuestDB 的身份验证。

这些凭据可用于以下节点的身份验证：

* [QuestDB](/integrations/builtin/app-nodes/n8n-nodes-base-questdb/)

## 前置条件 <a id="prerequisites"></a>

在 [QuestDB](https://questdb.io/) 实例上创建一个用户账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Database connection

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [QuestDB 的文档](https://questdb.io/docs)。

## 使用 database connection <a id="using-database-connection"></a>

配置此凭据需要：

* **Host**：输入服务器的主机名或 IP 地址。
* **Database**：输入数据库名称，例如 `qdb`。
* 一个 **User**：输入用户账户的用户名，对应 `server.conf` 中 `pg.user` 或 `pg.readonly.user` 属性的配置。默认值为 `admin`。
* 一个 **Password**：输入用户账户的密码，对应 `server.conf` 中 `pg.password` 或 `pg.readonly.password` 属性的配置。默认值为 `quest`。
* **SSL**：选择连接是否使用 SSL。可选值包括：
  * **Allow**：通过 SSL 连接。
  * **Disable**：不使用 SSL 连接。
  * **Require**：通过 SSL 连接。
* 一个 **CA Certificate**：可选。输入签署服务器证书的证书颁发机构（PEM 编码）。当你的 QuestDB 出示的证书不是由公共证书颁发机构签署时，使用此字段。它会整体替换 n8n 默认信任的证书颁发机构，而不是在原有基础上追加，因此请把服务器证书链中的每一个颁发机构都包含进来。当 **SSL** 设为 **Allow** 或 **Require** 时会显示此字段。
* **Ignore SSL Issues (Insecure)**：可选。开启后，n8n 会保持连接加密，但不检查服务器证书。该选项不能与 **CA Certificate** 同时使用，因为跳过检查会把你提供的证书颁发机构一并忽略。当 **SSL** 设为 **Allow** 或 **Require** 时会显示此字段。
* **Port**：输入连接使用的端口号。默认值为 `8812`。

**CA Certificate** 和 **Ignore SSL Issues (Insecure)** 字段自 n8n 2.50.0 和 n8n 3.4.0 起可用。

QuestDB 仅在 QuestDB Enterprise 和 QuestDB Cloud 的 PostgreSQL 端点上支持 SSL。更多信息参见 [TLS](https://questdb.io/docs/operations/tls/) 和 [List of supported connection properties](https://questdb.io/docs/reference/api/postgres/#list-of-supported-connection-properties)。
