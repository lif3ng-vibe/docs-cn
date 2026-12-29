---
title: "MSG91 凭据"
---


MSG91 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 MSG91 的身份验证。

这些凭据可用于以下节点的身份验证：

* [MSG91](/integrations/builtin/app-nodes/n8n-nodes-base-msg91/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [MSG91](https://msg91.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [MSG91 的 API 文档](https://docs.msg91.com/overview)。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 一个 **Authentication Key**：获取方法是打开用户菜单并选择 **Authkey**。更多信息参见 MSG91 的 [Where can I find my authentication key? 文档](https://msg91.com/help/api/where-can-i-find-my-authentication-ke)。

## IP Security <a id="ip-security"></a>

MSG91 默认对 authkey 启用 [IP Security](https://msg91.com/help/api/what-do-you-mean-by-api-security)。

要让 n8n 凭据在此设置开启的情况下正常工作，需要在 MSG91 中把所有 [n8n IP 地址](/deploy/use-n8n-cloud/configure-cloud/find-your-ip-addresses/)添加为白名单 IP。根据你想要的安全级别，可以在两个位置之一添加：

* 要让账户中的所有 authkey 都能与 n8n 配合使用，在 **Authkey** 页面的 **Company's whitelisted IPs** 部分添加 n8n IP 地址。
* 只允许特定 authkey 与 n8n 配合使用的话，在该 authkey 详情的 **Whitelisted IPs** 部分添加 n8n IP 地址。
