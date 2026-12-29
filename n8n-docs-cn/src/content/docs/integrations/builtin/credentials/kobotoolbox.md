---
title: "KoboToolbox 凭据"
---


KoboToolbox 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 KoboToolbox 的身份验证。

这些凭据可用于以下节点的身份验证：

* [KoboToolbox 触发器](/integrations/builtin/trigger-nodes/n8n-nodes-base-kobotoolboxtrigger/)
* [KoboToolbox](/integrations/builtin/app-nodes/n8n-nodes-base-kobotoolbox/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [KoboToolbox](https://www.kobotoolbox.org/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API token

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [KoboToolbox 的 API 文档](https://support.kobotoolbox.org/api.html)。

## 使用 API token <a id="using-api-token"></a>

配置此凭据需要：

* 一个 **API Root URL**：填入你创建账户的 KoboToolbox 服务器的 URL。全局 KoboToolbox 服务器使用 `https://kf.kobotoolbox.org`，欧盟 KoboToolbox 服务器使用 `https://eu.kobotoolbox.org`。
* 一个 **API Token**：显示在你的 **Account Settings** 中。更多信息参见 [Getting your API token](https://support.kobotoolbox.org/api.html#getting-your-api-token)。
