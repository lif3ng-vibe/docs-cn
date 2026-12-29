---
title: "Workable 凭据"
---


Workable 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Workable 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Workable Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-workabletrigger/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Workable](https://www.workable.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Workable 的 API 文档](https://workable.readme.io/reference/generate-an-access-token)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* **Subdomain**（子域名）：你的 Workable 子域名是 Workable 域名中位于 `https://` 和 `.workable.com` 之间的部分。因此如果完整域名是 `https://n8n.workable.com`，子域名就是 `n8n`。子域名也会显示在你 Workable 的 **Company Profile** 页面上。
* **Access Token**：前往你的 **profile >** [**Integrations**](https://workable.com/backend/settings/integrations) **> Apps**，选择 **Generate API token**。更多信息参见 [Generate a new token](https://help.workable.com/hc/en-us/articles/115015785428-Generating-revoking-access-tokens-for-Workable-s-API#Generateanewtoken)。<br>

  <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>Token scope</strong></p><p>如果你把这套凭据与 <a href="/integrations/builtin/trigger-nodes/n8n-nodes-base-workabletrigger/">Workable Trigger</a> 节点配合使用，生成 token 时请选择 <code>r_candidates</code> 和 <code>r_jobs</code> scope。如果是其他用法，请选择与你使用场景相关的 scope。</p><p>scope 的更多信息参见 <a href="https://help.workable.com/hc/en-us/articles/115015785428-Generating-revoking-access-tokens-for-Workable-s-API#SupportedAPIscopes">Supported API scopes</a>。</p></div>
