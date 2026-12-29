---
title: "Google"
---


Google 凭据的文档。在 n8n 中使用这些凭据完成 Google 的身份验证。

本部分包含：

* [OAuth2 单服务](/integrations/builtin/credentials/google/oauth-single-service/)：为特定的服务节点创建 OAuth2 凭据，例如 Gmail 节点。有两种选择：
  * [Managed OAuth2](/integrations/builtin/credentials/google/oauth-single-service/#managed-oauth2)：直接在 n8n 上用 Google 登录，无需在 Google Cloud Console 上做任何设置。仅面向 n8n Cloud 用户，且仅支持部分 Google 节点。
  * [Custom OAuth2](/integrations/builtin/credentials/google/oauth-single-service/#custom-oauth2)：在 Google Cloud Console 中配置一个 OAuth2 应用，并把它连接到你的 n8n 凭据。
* [OAuth2 API（通用）](/integrations/builtin/credentials/google/oauth-generic/)：创建一个配合[自定义操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)使用的 OAuth2 凭据。
* [Service Account](/integrations/builtin/credentials/google/service-account/)：为部分特定的服务节点创建 [Service Account](https://cloud.google.com/iam/docs/service-account-overview) 凭据。
* [Google PaLM 和 Gemini](/integrations/builtin/credentials/googleai/)：获取 Google Gemini/Google PaLM API key。

## OAuth2 和 Service Account <a id="oauth2-and-service-account"></a>

Google 服务节点支持两种身份验证方式：

* [OAuth2](https://developers.google.com/identity/protocols/oauth2)：推荐使用，因为它适用范围更广，设置也更简单。
* [Service Account](https://cloud.google.com/iam/docs/understanding-service-accounts)：何时需要 service account，参见 [Google 文档：Understanding service accounts](https://cloud.google.com/iam/docs/understanding-service-accounts)。

### 面向 n8n Cloud 用户的 Managed OAuth2 <a id="managed-oauth2-for-n8n-cloud-users"></a>

:::note
**功能可用性**

下列 Google 节点的 Managed OAuth2 可用于：

* **n8n Cloud**：所有套餐

自托管不支持该功能。自托管请改为配置你自己的 OAuth2 凭据。
:::

* [Google Calendar](/integrations/builtin/app-nodes/n8n-nodes-base-googlecalendar/)
* [Google Calendar Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-googlecalendartrigger/)
* [Google Chat](/integrations/builtin/app-nodes/n8n-nodes-base-googlechat/)
* [Google Contacts](/integrations/builtin/app-nodes/n8n-nodes-base-googlecontacts/)
* [Google Docs](/integrations/builtin/app-nodes/n8n-nodes-base-googledocs/)
* [Google Drive](/integrations/builtin/app-nodes/n8n-nodes-base-googledrive/)
* [Google Drive Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-googledrivetrigger/)
* [Google Mail](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/)
* [Google Mail Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-gmailtrigger/)
* [Google Sheets](/integrations/builtin/app-nodes/n8n-nodes-base-googlesheets/)
* [Google Sheets Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-googlesheetstrigger/)
* [Google Slides](/integrations/builtin/app-nodes/n8n-nodes-base-googleslides/)
* [Google Tasks](/integrations/builtin/app-nodes/n8n-nodes-base-googletasks/)
* [YouTube](/integrations/builtin/app-nodes/n8n-nodes-base-youtube/)

## 兼容节点 <a id="compatible-nodes"></a>

凭据配置好后，即可用于以下节点的身份验证。大多数节点兼容 OAuth2 身份验证。n8n 对 Service Account 身份验证的支持有限。

| Node                                                                                                                               | OAuth | Service Account |
| ---------------------------------------------------------------------------------------------------------------------------------- | :---: | :-------------: |
| [Google Ads](/integrations/builtin/app-nodes/n8n-nodes-base-googleads/)                                       |   ✅   |        ❌        |
| [Gmail](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/)                                                |   ✅   |        ⚠️       |
| [Google Analytics](/integrations/builtin/app-nodes/n8n-nodes-base-googleanalytics/)                           |   ✅   |        ❌        |
| [Google BigQuery](/integrations/builtin/app-nodes/n8n-nodes-base-googlebigquery/)                             |   ✅   |        ✅        |
| [Google Books](/integrations/builtin/app-nodes/n8n-nodes-base-googlebooks/)                                   |   ✅   |        ✅        |
| [Google Calendar](/integrations/builtin/app-nodes/n8n-nodes-base-googlecalendar/)                             |   ✅   |        ❌        |
| [Google Chat](/integrations/builtin/app-nodes/n8n-nodes-base-googlechat/)                                     |   ✅   |        ✅        |
| [Google Cloud Storage](/integrations/builtin/app-nodes/n8n-nodes-base-googlecloudstorage/)                    |   ✅   |        ✅        |
| [Google Contacts](/integrations/builtin/app-nodes/n8n-nodes-base-googlecontacts/)                             |   ✅   |        ❌        |
| [Google Cloud Firestore](/integrations/builtin/app-nodes/n8n-nodes-base-googlecloudfirestore/)                |   ✅   |        ✅        |
| [Google Cloud Natural Language](/integrations/builtin/app-nodes/n8n-nodes-base-googlecloudnaturallanguage/)   |   ✅   |        ❌        |
| [Google Cloud Realtime Database](/integrations/builtin/app-nodes/n8n-nodes-base-googlecloudrealtimedatabase/) |   ✅   |        ❌        |
| [Google Docs](/integrations/builtin/app-nodes/n8n-nodes-base-googledocs/)                                     |   ✅   |        ✅        |
| [Google Drive](/integrations/builtin/app-nodes/n8n-nodes-base-googledrive/)                                   |   ✅   |        ✅        |
| [Google Drive Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-googledrivetrigger/)                |   ✅   |        ✅        |
| [Google Perspective](/integrations/builtin/app-nodes/n8n-nodes-base-googleperspective/)                       |   ✅   |        ❌        |
| [Google Sheets](/integrations/builtin/app-nodes/n8n-nodes-base-googlesheets/)                                 |   ✅   |        ✅        |
| [Google Slides](/integrations/builtin/app-nodes/n8n-nodes-base-googleslides/)                                 |   ✅   |        ✅        |
| [Google Tasks](/integrations/builtin/app-nodes/n8n-nodes-base-googletasks/)                                   |   ✅   |        ❌        |
| [Google Translate](/integrations/builtin/app-nodes/n8n-nodes-base-googletranslate/)                           |   ✅   |        ✅        |
| [Google Workspace Admin](/integrations/builtin/app-nodes/n8n-nodes-base-gsuiteadmin/)                         |   ✅   |        ❌        |
| [YouTube](/integrations/builtin/app-nodes/n8n-nodes-base-youtube/)                                            |   ✅   |        ❌        |

:::caution
**Gmail 与 Service Account**

Google 在技术上支持 Gmail 使用 Service Account，但这需要启用全域委派（domain-wide delegation），Google 并不建议这样做，而且其行为可能不稳定。

n8n 建议 Gmail 节点使用 OAuth2。
:::

