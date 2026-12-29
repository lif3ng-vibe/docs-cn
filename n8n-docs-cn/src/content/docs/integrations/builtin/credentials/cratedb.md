---
title: "CrateDB 凭据"
---


CrateDB 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 CrateDB 的身份验证。

这些凭据可用于以下节点的身份验证：

* [CrateDB](/integrations/builtin/app-nodes/n8n-nodes-base-cratedb/)

## 前置条件 <a id="prerequisites"></a>

一个可用的 CrateDB 实例。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* account connection

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [CrateDB 的文档](https://cratedb.com/docs/crate/reference/en/latest/)。

## 使用 account connection <a id="using-account-connection"></a>

要配置此凭据，你需要：

* 你的 **Host** 名称
* 你的 **Database** 名称
* 一个 **User** 名称
* 用户 **Password**
* 设置 **SSL** 参数。更多信息参见 [CrateDB 安全通信（SSL/TLS）文档](https://cratedb.com/docs/crate/reference/en/5.7/admin/ssl.html#admin-ssl)。n8n 支持的选项有：
  * Allow
  * Disable
  * Require
* 一个 **Port** 端口号

这些字段及其默认值的详细说明参见 [连接到 CrateDB 集群文档](https://cratedb.com/docs/crate/clients-tools/en/latest/connect/)。

