---
title: "Microsoft SQL 凭据"
---


Microsoft SQL 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Microsoft SQL 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Microsoft SQL](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftsql/)

## 前置条件 <a id="prerequisites"></a>

在 [Microsoft SQL server](https://learn.microsoft.com/en-us/sql/sql-server/what-is-sql-server) 数据库上创建一个用户账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* SQL database connection

## 相关资源 <a id="related-resources"></a>

更多关于连接到该服务的信息，参见 Microsoft 的 [Connect to SQL Server 文档](https://learn.microsoft.com/en-us/sql/sql-server/connect-to-database-engine?view=sql-server-ver16\&tabs=sqldb#connect-to-sql-server)。

## 使用 SQL database connection <a id="using-sql-database-connection"></a>

要配置此凭据，你需要：

* **Server** 名称
* **Database** 名称
* 你的 **User** 账户/ID
* 你的 **Password**
* 连接要用的 **Port**
* **Domain** 名称
* 是否使用 **TLS**
* 是否启用 **Ignore SSL Issues**
* **Connect Timeout**
* **Request Timeout**
* 连接要使用的 **TDS Version**

设置数据库连接：

1. 在 **Server** 中输入 SQL Server 主机名。在现有的 SQL Server 连接中，主机名位于实例名之前，格式为 `HOSTNAME\INSTANCENAME`。按以下方式找到主机名：
   * 在 **Object Explorer** 窗格中，它是数据库的顶层对象。
   * 在查询窗口的底部。
   * 查看当前连接的 **Properties**，寻找 **Name** 或 **Display Name**。
   * 更多信息参见 [Find SQL Server Instance Name | When you're connected to SQL Server](https://learn.microsoft.com/en-us/sql/ssms/tutorials/ssms-tricks?view=sql-server-ver16#when-youre-connected-to-sql-server)。也可以在 [Error logs](https://learn.microsoft.com/en-us/sql/ssms/tutorials/ssms-tricks?view=sql-server-ver16#before-you-connect-to-sql-server) 中找到这些信息。
2. 在 **Database** 名称中输入 SQL Server 实例名。用上面找主机名的同样步骤来找到它。
   * 如果在这些地方都看不到实例名，说明你的数据库使用默认的 `MSSQLSERVER` 实例名。
3. 输入你的 **User** 账户名或 ID。
4. 输入你的 **Password**。
5. 关于 **Port**：
   * SQL Server 默认使用 `1433`。
   * 如果无法通过 1433 端口连接，在 [Error logs](https://learn.microsoft.com/en-us/sql/ssms/tutorials/ssms-tricks?view=sql-server-ver16#before-you-connect-to-sql-server) 中查找 `Server is listening on` 字样，确定应输入的端口号。
6. 只有当多个域的用户都访问你的数据库时才需要填写 **Domain** 名称。运行这条 SQL 查询获取域名：

   ```sql
   SELECT DEFAULT_DOMAIN()[DomainName];
   ```
7. 选择是否使用 **TLS**。
8. 选择是否启用 **Ignore SSL Issues**：启用后，即使 SSL 证书验证失败，凭据也会继续连接。
9. 在 **Connect Timeout** 中输入 n8n 等待初始连接完成的毫秒数，超时即断开。更多信息参见 [SqlConnection.ConnectionTimeout 属性文档](https://learn.microsoft.com/en-us/dotnet/api/system.data.sqlclient.sqlconnection.connectiontimeout)。
   * SQL Server 以秒为单位存储这个超时值，而 n8n 以毫秒为单位。如果要照搬 SQL Server 的默认值，先乘以 100 再填到这里。
10. 在 **Request Timeout** 中输入 n8n 等待单个请求完成的毫秒数，超时报错。它基本上就是查询超时参数。更多信息参见 [Troubleshoot query time-out errors](https://learn.microsoft.com/en-us/troubleshoot/sql/database-engine/performance/troubleshoot-query-timeouts#explanation)。
11. 从 **TDS Version** 下拉列表中选择要使用的表格数据流（Tabular Data Stream，TDS）协议。如果服务器不支持你在该处选择的版本，连接会使用协商出的替代版本。TDS 各版本与不同 SQL Server 版本和 .NET 框架兼容性的更详细拆解，参见 [Appendix A: Product Behavior](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-tds/135d0ebe-5c4c-4a94-99bf-1811eccb9f4a)。选项包括：
    * **7\_4 (SQL Server 2012 \~ 2019)**：TDS 版本 7.4。
    * **7\_3\_B (SQL Server 2008R2)**：TDS 版本 7.3.B。
    * **7\_3\_A (SQL Server 2008)**：TDS 版本 7.3.A。
    * **7\_2 (SQL Server 2005)**：TDS 版本 7.2。
    * **7\_1 (SQL Server 2000)**：TDS 版本 7.1。
