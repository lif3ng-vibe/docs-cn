---
title: "Jenkins 凭据"
---


Jenkins 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Jenkins 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Jenkins](/integrations/builtin/app-nodes/n8n-nodes-base-jenkins/)

## 前置条件 <a id="prerequisites"></a>

在一个 [Jenkins](https://www.jenkins.io/) 实例上创建账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API token

## 相关资源 <a id="related-resources"></a>

Jenkins 不提供公开的 API 文档；每个页面的 API 文档可以从界面右下角获取。更多关于该服务的信息，参见这些详细页面。API 与 API 包装器（wrapper）的信息参见 [Jenkins Remote Access API](https://www.jenkins.io/doc/book/using/remote-access-api/)。

## 使用 API token <a id="using-api-token"></a>

配置此凭据需要：

* **Jenkins Username**：token 所属的用户
* 一个 **Personal API Token**：在该用户的 **profile details > Configure > Add new token** 中生成。更多细节参见 [Stack Overflow 上的这份说明](https://stackoverflow.com/questions/45466090/how-to-get-the-api-token-for-jenkins)。
* **Jenkins Instance URL**

Jenkins 在 2018 年重构了 API token 体系。如果你在用较旧的 Jenkins 实例，请确保使用的是非旧版（non-legacy）API token。更多信息参见 [Security Hardening: New API token system in Jenkins 2.129+](https://www.jenkins.io/blog/2018/07/02/new-api-token-system/)。
