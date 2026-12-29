---
title: "SurveyMonkey 凭据"
---


SurveyMonkey 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 SurveyMonkey 的身份验证。

这些凭据可用于以下节点的身份验证：

* [SurveyMonkey Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-surveymonkeytrigger/)

## 前置条件 <a id="prerequisites"></a>

* 创建一个 [SurveyMonkey](https://www.surveymonkey.com) 账户。
* 在你的 [**Developer dashboard > My apps**](https://developer.surveymonkey.com/apps/) 中[注册一个应用](https://api.surveymonkey.com/v3/docs?api_key=3yr7n6m8sjwvm48x8nhxej52#registering-an-app)。
  * 必须使用哪些 scope，参见 [应用所需 scope](#required-app-scopes)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API access token
* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [SurveyMonkey 的 API 文档](https://developer.surveymonkey.com/api/v3/#SurveyMonkey-Api)。

## 使用 API access token <a id="using-api-access-token"></a>

配置此凭据需要：

* **Access Token**：创建应用后生成。
* **Client ID**：创建应用后生成。
* **Client Secret**：创建应用后生成。

创建应用并分配相应 scope 后，前往 **Settings > Credentials**。复制 **Access Token**、**Client ID** 和 **Secret**，添加到 n8n 中。

## 使用 OAuth <a id="using-oauth"></a>

配置此凭据需要：

* **Client ID**：创建应用后生成。
* **Client Secret**：创建应用后生成。

创建应用并分配相应 scope 后：

1. 前往应用的 **Settings > Settings**。
2. 从 n8n 复制 **OAuth Redirect URL**。
3. 用该 URL 覆盖应用现有的 **OAuth Redirect URL**。
4. 选择 **Submit Changes**。
5. 确保 **Scopes** 区域包含[应用所需 scope](#required-app-scopes)。

从应用的 **Settings > Credentials** 中复制 **Client ID** 和 **Client Secret**，添加到你的 n8n 凭据中。现在你可以在 n8n 中选择 **Connect my account** 了。

:::note
**SurveyMonkey Test OAuth Flow**

此选项只有在保留 SurveyMonkey 默认 **OAuth Redirect URL**、并把 n8n 的 OAuth Redirect URL 添加为 **Additional Redirect URL** 时才能生效。
:::

## 应用所需 scope <a id="required-app-scopes"></a>

创建应用后，前往 **Settings > Scopes**。要让 n8n 凭据正常工作，请选择以下 scope：

* **View Surveys**
* **View Collectors**
* **View Responses**
* **View Response Details**
* **Create/Modify Webhooks**
* **View Webhooks**

选择 **Update Scopes** 保存。
