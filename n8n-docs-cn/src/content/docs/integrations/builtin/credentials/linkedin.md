---
title: "LinkedIn 凭据"
---


LinkedIn 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 LinkedIn 的身份验证。

这些凭据可用于以下节点的身份验证：

* [LinkedIn](/integrations/builtin/app-nodes/n8n-nodes-base-linkedin/)

## 前置条件 <a id="prerequisites"></a>

* 创建一个 [LinkedIn](https://www.linkedin.com/) 账户。
* 创建一个 LinkedIn [Company Page](https://www.linkedin.com/help/linkedin/answer/a543852)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* **Community Management OAuth2**：如果你是新 LinkedIn 用户或要新建 LinkedIn 应用，用这个方式。
* **OAuth2**：用于较旧的 LinkedIn 应用和用户账户。

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [LinkedIn 的 Community Management API 文档](https://learn.microsoft.com/en-us/linkedin/marketing/community-management/community-management-overview?view=li-lms-2024-04)。

此凭据适用于 API 版本 `202404`。

## 使用 Community Management OAuth2 <a id="using-community-management-oauth2"></a>

如果你是新 LinkedIn 用户或要新建 LinkedIn 应用，请用这个方式。

配置此凭据需要一个 [LinkedIn](https://www.linkedin.com/) 账户和一个 LinkedIn [Company Page](https://www.linkedin.com/help/linkedin/answer/a543852)，以及：

* 一个 **Client ID**：创建新的开发者应用后生成。
* 一个 **Client Secret**：创建新的开发者应用后生成。

创建新的开发者应用并设置凭据的步骤：

1. 登录 LinkedIn，点击这个链接[创建新的开发者应用](https://www.linkedin.com/developers/apps/new)。
2. 为应用输入一个 **App name**，例如 `n8n integration`。
3. 对于 **LinkedIn Page**，填入一个 LinkedIn [Company Page](https://www.linkedin.com/help/linkedin/answer/a543852)，或用 **Create a new LinkedIn Page** 链接当场创建一个。更多信息参见 [Associate an App with a LinkedIn Page](https://www.linkedin.com/help/linkedin/answer/a548360)。
4. 添加一个 **App logo**。
5. 勾选同意 **Legal agreement** 的复选框。
6. 选择 **Create app**。
7. 此时应会打开 **Products** 标签页。选择要为应用启用的产品/API。要让 LinkedIn 节点正常工作，必须包含并配置：
   * **Share on LinkedIn**
   * **Sign In with LinkedIn using OpenID Connect**
   * **Advertising API**（如果用组织账户而非个人账户）
8. 请求完所需产品的访问权限后，打开 **Auth** 标签页。
9. 复制 **Client ID** 并填入你的 n8n 凭据。
10. 选择图标**复制** **Primary Client Secret**。把它作为 **Client Secret** 填入你的 n8n 凭据。

:::note
**以组织账户发帖**

要以组织身份发帖，需要让你的应用通过 LinkedIn 的 [Community Management App Review](https://learn.microsoft.com/en-us/linkedin/marketing/community-management-app-review) 流程。
:::

关于 scope 和权限的更多信息，参见 [Getting Access to LinkedIn APIs](https://learn.microsoft.com/en-us/linkedin/shared/authentication/getting-access)。

## 使用 Lead Sync API <a id="using-lead-sync-api"></a>

LinkedIn 的 Lead Sync API 让你通过 Webhook 把 LinkedIn 广告和自然表单（公司页面、活动、产品）的线索表单回复同步到你的 n8n 工作流。这需要更多设置，且需 LinkedIn 批准。

### 前置条件 <a id="prerequisites"></a>

* 一个 LinkedIn 开发者应用（按上面步骤创建）
* 你公司的 LinkedIn 账户，已关联到你的开发者应用
* Lead Sync API 产品的访问权限（需单独申请）
* 一个可公开访问的 HTTPS Webhook URL（你的 n8n 工作流 Webhook URL）

### 设置流程 <a id="setup-process"></a>

1. 按上面 Community Management OAuth2 或 OAuth2 部分的步骤**创建一个 LinkedIn 开发者应用**。
2. **关联你的公司账户**：向 LinkedIn 提交请求，把公司 LinkedIn 账户关联到你的开发者应用。通过 LinkedIn Developer Portal 完成。
3. **申请 Lead Sync API 访问权限**：
   * 在你的 [LinkedIn 开发者应用](https://www.linkedin.com/developers/apps/)中，进入 **Products** 标签页。
   * 申请 **Lead Sync API** 产品的访问权限。
4. **配置权限**：确保你的应用拥有 `r_marketing_leadgen_automation` 权限，它允许你：
   * 访问已认证成员的广告表单和自然表单
   * 访问表单回复（线索）
   * 管理线索通知（Webhook）
5. **在 n8n 中设置 Webhook**：
   * 在 n8n 中创建一个带 Webhook 触发器节点的工作流。
   * 从 n8n 复制 Webhook URL（必须是 HTTPS）。
   * Webhook URL 必须可公开访问，且接受 POST 请求而无额外的授权要求。
6. **处理 challenge 请求**：
   * 向 LinkedIn 注册 Webhook 时，LinkedIn 会发送一个带 `challengeCode` 查询参数的 GET 请求。
   * 你的 n8n 工作流必须在 3 秒内响应一个 JSON 负载，包含：
     * `challengeCode`：LinkedIn 发来的代码
     * `challengeResponse`：以你应用的 Client Secret 为密钥对 challenge code 做 HMAC-SHA256 哈希的结果
   * 响应格式示例：

     ```json
     {
       "challengeCode": "890e4665-4dfe-4ab1-b689-ed553bceeed0",
       "challengeResponse": "27b1d19678542072a7f1d0ce845d0c78cec22567f413697e25648f44fa3d1514"
     }
     ```
7. **创建线索通知订阅**：
   * 使用 `leadNotifications` API 创建 Webhook 订阅。
   * 可以在不同层级创建订阅：
     * **Owner level**：接收某个组织或赞助账户下所有表单的通知
     * **Form level**：只接收特定表单的通知
     * **Associated entity level**：接收挂在特定实体（广告、活动等）上的表单的通知
   * API 调用示例：

     ```bash
     POST https://api.linkedin.com/rest/leadNotifications
     {
       "webhook": "https://your-n8n-instance.com/webhook/linkedin-leads",
       "owner": {"organization": "urn:li:organization:123456"},
       "leadType": "SPONSORED"
     }
     ```
8. **获取线索表单回复**：
   * Webhook 通知设置好后，新线索提交时你会收到通知。
   * 使用 `leadFormResponses` API 获取实际的线索数据：

     ```bash
     GET https://api.linkedin.com/rest/leadFormResponses?owner=(organization:urn%3Ali%3Aorganization%3A123456)&leadType=(leadType:SPONSORED)&q=owner
     ```

### 线索类型 <a id="lead-types"></a>

LinkedIn 支持同步不同类型的线索：

* **SPONSORED**：从赞助广告收集的线索
* **COMPANY**：从公司页面收集的线索
* **EVENT**：从活动页面收集的线索
* **ORGANIZATION\_PRODUCT**：从组织产品页面收集的线索

### Webhook 验证 <a id="webhook-validation"></a>

LinkedIn 每 2 小时定期重新验证 Webhook 端点。如果连续 3 次验证失败，该端点会被封禁，事件也不再发送。请确保你的 Webhook：

* 在 3 秒内响应 challenge 请求
* 对所有通知返回 2xx HTTP 状态码
* 使用 HTTPS（不支持 HTTP URL）
* 可公开访问且无身份验证要求

### 安全验证 <a id="security"></a>

要验证通知确实来自 LinkedIn：

1. 检查 POST 请求中的 `X-LI-Signature` 头
2. 这个头包含 JSON 编码 POST 体的 HMAC-SHA256 哈希，用你应用的 Client Secret 计算
3. 在你这边计算同样的哈希并核对是否一致
4. 丢弃签名不匹配的所有事件

更多信息参见 LinkedIn 的 [Lead Sync API 文档](https://learn.microsoft.com/en-us/linkedin/marketing/lead-sync/leadsync) 和 [Webhook Validation 指南](https://learn.microsoft.com/en-us/linkedin/shared/api-guide/webhook-validation)。

## 使用 OAuth2 <a id="using-oauth2"></a>

此方式仅用于较旧的 LinkedIn 应用和用户账户。

:::note
**n8n Cloud 用户须知**

n8n Cloud 用户无需提供连接详情。选择 **Connect my account** 即可通过浏览器连接。
:::

所有用户都必须选择：

* **Organization Support**：打开后，凭据会通过 `w_organization_social` scope 请求以组织身份发帖的权限。
  * 要使用此选项，需要让你的应用通过 LinkedIn 的 [Community Management App Review](https://learn.microsoft.com/en-us/linkedin/marketing/community-management-app-review) 流程。
* **Legacy**：打开后，凭据会使用旧版 scope `r_liteprofile` 和 `r_emailaddress`，而非较新的 `profile` 和 `email` scope。

如果你是[自托管](/deploy/host-n8n/) n8n，则需要通过创建新的开发者应用来从零配置 OAuth2：

1. 登录 LinkedIn，点击这个链接[创建新的开发者应用](https://www.linkedin.com/developers/apps/new)。
2. 为应用输入一个 **App name**，例如 `n8n integration`。
3. 对于 **LinkedIn Page**，填入一个 LinkedIn [Company Page](https://www.linkedin.com/help/linkedin/answer/a543852)，或用 **Create a new LinkedIn Page** 链接当场创建一个。更多信息参见 [Associate an App with a LinkedIn Page](https://www.linkedin.com/help/linkedin/answer/a548360)。
4. 添加一个 **App logo**。
5. 勾选同意 **Legal agreement** 的复选框。
6. 选择 **Create app**。
7. 此时应会打开 **Products** 标签页。选择要为应用启用的产品/API。要让 LinkedIn 节点正常工作，必须包含：
   * **Share on LinkedIn**
   * **Sign In with LinkedIn using OpenID Connect**
8. 请求完所需产品的访问权限后，打开 **Auth** 标签页。
9. 复制 **Client ID** 并填入你的 n8n 凭据。
10. 选择图标**复制** **Primary Client Secret**。把它作为 **Client Secret** 填入你的 n8n 凭据。

:::note
**以组织账户发帖**

要以组织身份发帖，需要让你的应用通过 LinkedIn 的 [Community Management App Review](https://learn.microsoft.com/en-us/linkedin/marketing/community-management-app-review) 流程。
:::

关于 scope 和权限的更多信息，参见 [Getting Access to LinkedIn APIs](https://learn.microsoft.com/en-us/linkedin/shared/authentication/getting-access)。
