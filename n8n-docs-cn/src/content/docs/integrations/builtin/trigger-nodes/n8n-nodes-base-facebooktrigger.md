---
title: "Facebook Trigger"
---


了解如何在 n8n 中使用 Facebook Trigger 节点。参考技术文档，把 Facebook Trigger 节点集成到你的工作流中。

[Facebook](https://www.facebook.com/) 是一个社交网站，用于与家人朋友在线联络和分享。

使用 Facebook Trigger 节点在 Facebook 中发生事件时触发工作流。

:::note
**凭据**

本节点的身份验证信息参见 [Facebook App 凭据文档](/integrations/builtin/credentials/facebookapp/)。
:::

:::note
**示例与模板**

帮助你上手的用法示例和模板，参见 n8n 的 [Facebook Trigger 集成](https://n8n.io/integrations/facebook-trigger/) 页面。
:::

## 对象 <a id="objects"></a>

* [**Ad Account**](/integrations/builtin/trigger-nodes/n8n-nodes-base-facebooktrigger/ad-account/)：获取某些广告变更的更新。
* [**Application**](/integrations/builtin/trigger-nodes/n8n-nodes-base-facebooktrigger/application/)：获取发送到该应用的更新。
* [**Certificate Transparency**](/integrations/builtin/trigger-nodes/n8n-nodes-base-facebooktrigger/certificate-transparency/)：当你订阅的域生成了新的安全证书（包括新证书和潜在的钓鱼尝试）时获取更新。
* [**Group**](/integrations/builtin/trigger-nodes/n8n-nodes-base-facebooktrigger/group/) 中的活动和事件
* [**Instagram**](/integrations/builtin/trigger-nodes/n8n-nodes-base-facebooktrigger/instagram/)：当有人评论你应用用户的 Media 对象、@提及你应用用户，或你应用用户的 Stories（快拍）到期时获取更新。
* [**Link**](/integrations/builtin/trigger-nodes/n8n-nodes-base-facebooktrigger/link/)：获取外部提供商富预览链接的相关更新
* [**Page**](/integrations/builtin/trigger-nodes/n8n-nodes-base-facebooktrigger/page/) 更新
* [**Permissions**](/integrations/builtin/trigger-nodes/n8n-nodes-base-facebooktrigger/permissions/)：授予权限或撤销权限时的更新
* [**User**](/integrations/builtin/trigger-nodes/n8n-nodes-base-facebooktrigger/user/) 个人资料更新
* [**WhatsApp Business Account**](/integrations/builtin/trigger-nodes/n8n-nodes-base-facebooktrigger/whatsapp/)<br>

  <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>使用 WhatsApp Trigger</strong></p><p>对于这些事件，n8n 建议使用 <a href="/integrations/builtin/trigger-nodes/n8n-nodes-base-whatsapptrigger/">WhatsApp Trigger 节点</a>配合 <a href="/integrations/builtin/credentials/whatsapp/">WhatsApp 凭据</a>，而不是 Facebook Trigger 节点。WhatsApp Trigger 节点可监听的事件更多。</p></div>
* [**Workplace Security**](/integrations/builtin/trigger-nodes/n8n-nodes-base-facebooktrigger/workplace-security/)

对于每个 **Object**，使用 **Field Names or IDs** 下拉框进一步选择要接收哪些数据。更多细节参见所链接的页面。

## 相关资源 <a id="related-resources"></a>

在 n8n 网站上查看[示例工作流和相关内容](https://n8n.io/integrations/facebook-trigger/)。

Facebook API 的详细信息参见 Meta 的 [Graph API 文档](https://developers.facebook.com/docs/graph-api/webhooks/reference)。
