---
title: "TimescaleDB 凭据"
---


TimescaleDB 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 TimescaleDB 的身份验证。

这些凭据可用于以下节点的身份验证：

* [TimescaleDB](/integrations/builtin/app-nodes/n8n-nodes-base-timescaledb/)

## 前置条件 <a id="prerequisites"></a>

一个可用的 [TimescaleDB](https://www.timescale.com/) 实例。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* 数据库连接

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Timescale 文档](https://docs.timescale.com/)。

## 使用数据库连接 <a id="using-database-connection"></a>

配置此凭据需要：

* **Host**（主机）：TimescaleDB 服务器的全限定域名或 IP 地址。
* **Database**（数据库）：要连接的数据库的名称。
* **User**（用户）：用于登录的用户名。
* **Password**（密码）：填入你要连接的数据库用户的密码。
* **Ignore SSL Issues**：开启后，即使 SSL 证书校验失败，n8n 也会继续连接，且不会显示 **SSL** 选择器。
* **SSL**：此设置控制连接的 `ssl-mode` 连接字符串。选项包括：
  * **Allow**：将 `ssl-mode` 参数设为 `allow`。先尝试非 SSL 连接，失败后再尝试 SSL 连接。
  * **Disable**：将 `ssl-mode` 参数设为 `disable`。只尝试非 SSL 连接。
  * **Require**：将 `ssl-mode` 参数设为 `require`，这是 TimescaleDB 连接字符串的默认值。只尝试 SSL 连接。如果存在根 CA 文件，会校验服务器证书是否由受信任的证书颁发机构（CA）签发。
* **Port**（端口）：TimescaleDB 服务器的端口号。

非 SSL 相关字段的更多信息参见 [Timescale connection settings 文档](https://docs.tigerdata.com/integrations/latest/find-connection-details/)。SSL 选项的更多信息参见 [Connect with a stricter SSL](https://docs.tigerdata.com/use-timescale/latest/security/strict-ssl/)。
