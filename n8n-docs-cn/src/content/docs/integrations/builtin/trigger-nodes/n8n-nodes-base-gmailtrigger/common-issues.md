---
title: "常见问题"
---


n8n（自动化工作流平台）中 Gmail Trigger 节点常见问题与疑问的文档。包含问题的详细说明和建议的解决方案。

以下是 [Gmail Trigger 节点](/integrations/builtin/trigger-nodes/n8n-nodes-base-gmailtrigger/)的一些常见错误和问题，以及解决或排查它们的步骤。

## 401 unauthorized 错误 <a id="id-401-unauthorized-error"></a>

完整的报错文本如下：

```
401 - {"error":"unauthorized_client","error_description":"Client is unauthorized to retrieve access tokens using this method, or client not authorized for any of the scopes requested."}
```

当你使用的凭据及其作用域或权限出现问题时，会发生此错误。

解决方法：

1. 对于 [OAuth2](/integrations/builtin/credentials/google/oauth-single-service/) 凭据，请确保你已在 **APIs & Services > Library** 中启用 Gmail API。更多信息参见 [Google OAuth2 Single Service - 启用 API](/integrations/builtin/credentials/google/oauth-single-service/#enable-apis)。
2. 对于 [Service Account](/integrations/builtin/credentials/google/service-account/) 凭据：
   1. [启用全域委派](/integrations/builtin/credentials/google/service-account/#enable-domain-wide-delegation)。
   2. 确保你把 Gmail API 加入了全域委派的配置中。
