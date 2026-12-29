---
title: "Quick Base 凭据"
---


Quick Base 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Quick Base 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Quick Base](/integrations/builtin/app-nodes/n8n-nodes-base-quickbase/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Quick Base](https://www.quickbase.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Quick Base 的 API 文档](https://developer.quickbase.com/auth/)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* 一个 **Hostname**：Quick Base URL 中位于 `https://` 与 `/db` 之间的那串字符。
* 一个 **User Token**：要生成令牌，依次选择 **Profile > My preferences > My User Information > Manage my user tokens**。详细操作步骤参见 [Create and use user tokens](https://help.quickbase.com/docs/create-and-use-user-tokens)。
