---
title: "FileMaker 凭据"
---


FileMaker 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 FileMaker 的身份验证。

这些凭据可用于以下节点的身份验证：

* [FileMaker](/integrations/builtin/app-nodes/n8n-nodes-base-filemaker/)

## 前置条件 <a id="prerequisites"></a>

* 在 [FileMaker Server](https://www.claris.com/filemaker/) 上创建一个用户账户，并具有 `fmrest` 扩展权限以[访问 FileMaker Data API](https://help.claris.com/en/data-api-guide/content/enable-access.html)。
* 确保 FileMaker Server 可以使用 [FileMaker Data API](https://help.claris.com/en/data-api-guide/content/index.html)：
  1. 使用 FileMaker Pro 为你的数据库准备好 FileMaker Data API 访问。可以创建一个新数据库，也可以准备一个现有数据库。
     * 更多信息参见 [Prepare databases for FileMaker Data API access](https://help.claris.com/en/data-api-guide/content/prepare-databases-for-access.html)。
  2. 编写调用 FileMaker Data API 方法的代码，在托管的数据库中查找、创建、编辑、复制和删除记录。
     * 更多信息参见 [Write FileMaker Data API calls](https://help.claris.com/en/data-api-guide/content/write-data-api-calls.html)。
  3. 在启用 FileMaker Data API 访问的情况下托管你的解决方案（solution）。
     * 更多信息参见 [Host a FileMaker Data API solution](https://help.claris.com/en/data-api-guide/content/host-data-api-app.html)。
  4. 测试 FileMaker Data API 访问是否正常。
     * 更多信息参见 [Test the FileMaker Data API solution](https://help.claris.com/en/data-api-guide/content/test-data-api-app.html)。
  5. 使用 Admin Console 监控你托管的解决方案。
     * 更多信息参见 [Monitor FileMaker Data API solutions](https://help.claris.com/en/data-api-guide/content/monitor-data-api-app.html)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Database connection

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [FileMaker 的 Data API Guide](https://help.claris.com/en/data-api-guide/content/index.html)。

## 使用 database connection <a id="using-database-connection"></a>

配置此凭据的步骤：

1. 输入你的 FileMaker Server 的 **Host** 名称或 IP 地址。
2. 输入 **Database** 名称。它应与 FileMaker 中 **Databases** 列表里显示的数据库名称一致。
3. 输入拥有 `fmrest` 扩展权限的账户的用户 **Login**。更多信息参见上文[前置条件](#prerequisites)部分。
4. 输入该用户账户的 **Password**。

