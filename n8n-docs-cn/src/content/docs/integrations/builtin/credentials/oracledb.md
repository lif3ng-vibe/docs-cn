---
title: "Oracle Database 凭据"
---


Oracle Database 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Oracle Database 的身份验证。

这些凭据可用于以下节点的身份验证：

* [OracleDB](/integrations/builtin/app-nodes/n8n-nodes-base-oracledb/)
* [Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)
* [Oracle Database Vector Store](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoreoracledb/)
* [Embeddings Oracle Database](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-embeddingsoracledb/)

:::note
这些节点不支持 SSH 隧道。它们要求 Oracle Database **19c 或更高版本**。对于透明应用连续性（Transparent Application Continuity，TAC）和 Sharding 这类 Oracle Database 高级功能，还需要 Oracle Client Libraries **19c 或更高版本**。
:::

## 前置条件 <a id="prerequisites"></a>

在 [Oracle Database](https://www.oracle.com/pls/topic/lookup?ctx=dblatest\&id=GUID-F0246961-558F-480B-AC0F-14B50134621C) 服务器上创建一个用户账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Database connection

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Oracle Database 文档](https://docs.oracle.com/en/database/oracle/oracle-database)。

## 使用 Database connection <a id="using-database-connection"></a>

要配置此凭据，你需要：

* **User** 名称。
* 该用户的 **Password**。
* **Connection String**：要连接的 Oracle Database 实例。可以是 Easy Connect 字符串、tnsnames.ora 文件中的 TNS 别名，或 Oracle Database 实例。
* **Use Optional Oracle Client Libraries**：要使用 Oracle Database 高级功能时开启。此选项内部使用 node-oracledb 的 Thick 模式，需要额外的设置才能启用 node-oracledb Thick 模式。更多信息参见 [Enabling Thick mode 文档](https://node-oracledb.readthedocs.io/en/latest/user_guide/initialization.html#enabling-node-oracledb-thick-mode)。官方 n8n Docker 镜像中此选项不可用。
* **Use SSL**：如果你的 Connection String 使用 SSL，开启此项并配置 SSL 身份验证的其他细节。
* **Wallet Password**：解密 Privacy Enhanced Mail（PEM）编码私有证书的密码（如果已加密）。
* **Wallet Content**：建立与 Oracle Database 的双向 TLS（mTLS）连接所需的安全凭据。
* **Distinguished Name**：需要与证书 DN 匹配的可分辨名称（DN）。
* **Match Distinguished Name**：除执行的常规证书验证外，是否还要匹配服务器证书 DN。
* **Allow Weak Distinguished Name Match**：是否必须执行同时检查监听器证书和服务器证书的安全 DN 匹配行为。
* **Pool Min**：创建连接池时建立的数据库连接数。
* **Pool Max**：连接池可以增长到的最大连接数。
* **Pool Increment**：当连接请求超过当前已打开的连接数时，新打开的连接数。
* **Pool Maximum Session Life Time**：当连接请求超过当前已打开的连接数时，新打开的连接数。
* **Pool Connection Idle Timeout**：当连接请求超过当前已打开的连接数时，新打开的连接数。
* **Connection Class Name**：DRCP/PRCP 连接类。更多信息参见 [Enabling DRCP](https://docs.oracle.com/en/database/oracle/oracle-database/26/admin/managing-processes.html#GUID-BB76E57C-3F16-4C85-AEF6-BA14FC1B4777)。
* **Connection Timeout**：应用建立 Oracle Net 连接的超时时长（秒）。
* **Transport Connection Timeout**：建立与数据库主机连接的最大等待秒数。
* **Keepalive Probe Interval**：发送 keepalive 探测的间隔分钟数。

设置数据库连接凭据：

1. 在 n8n 凭据的 **User** 中输入数据库用户名。
2. 输入该用户的 **Password**。
3. 在 n8n 凭据的 **Connection String** 中输入数据库连接字符串。
4. 如果你的数据库使用 SSL，并且想为连接配置 **SSL**，在凭据中开启此选项。开启后，把 Oracle Database SSL 证书的信息填入以下字段：
   1. 把 wallet 密码（如有）填入 **Wallet Password** 字段。
   2. 把 PEM 编码的 wallet 文件（**ewallet.pem**）内容按 “Expanded” 布局填入 **Wallet Content** 字段。这样可以保留 PEM 编码 wallet 文件中的所有空白字符。直接复制粘贴到 **Wallet Content** 字段会丢失空白字符，导致连接错误。

更多关于使用 TLS 连接的信息，参见 [node-oracledb](https://node-oracledb.readthedocs.io/en/latest/user_guide/connection_handling.html#mutual-tls-connections-to-oracle-cloud-autonomous-database)。
