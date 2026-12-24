---
title: "SyncroMSP 凭据"
---


SyncroMSP 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 SyncroMSP 的身份验证。

这些凭据可用于以下节点的身份验证：

* [SyncroMSP](/integrations/builtin/app-nodes/n8n-nodes-base-syncromsp/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [SyncroMSP](https://syncromsp.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [SyncroMSP 的 API 文档](https://api-docs.syncromsp.com/)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* **API Key**：在 SyncroMSP 中称为 **API token**。要创建 API token，前往你的 **user menu > Profile/Password > API Tokens**，选择 **Create New Token** 选项。选择 **Custom Permissions** 可为 token 命名，并按你的需求调整权限。
* **Subdomain**（子域名）：填入你的 SyncroMSP 子域名。它显示在 SyncroMSP 的 URL 中，位于 `https://` 和 `.syncromsp.com` 之间。如果你的完整 URL 是 `https://n8n-instance.syncromsp.com`，则子域名填 `n8n-instance`。

创建新 token 的更多信息参见 [API Tokens](https://docs.syncromsp.com/imported/api-tokens)。
