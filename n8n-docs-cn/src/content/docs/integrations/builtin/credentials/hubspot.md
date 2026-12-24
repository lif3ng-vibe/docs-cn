---
title: "HubSpot 凭据"
---


HubSpot 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 HubSpot 的身份验证。

这些凭据可用于以下节点的身份验证：

* [HubSpot](/integrations/builtin/app-nodes/n8n-nodes-base-hubspot/)
* [HubSpot Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-hubspottrigger/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Service key（推荐）：配合 [HubSpot](/integrations/builtin/app-nodes/n8n-nodes-base-hubspot/) 节点使用。
* Developer API key：配合 [HubSpot Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-hubspottrigger/) 节点使用。
* OAuth2：配合 [HubSpot](/integrations/builtin/app-nodes/n8n-nodes-base-hubspot/) 节点使用。

:::caution
**API key 已弃用**

HubSpot 已弃用常规的 **API Key** 身份验证方式。该选项仍会出现在 n8n 中，但请改用上面列出的身份验证方式。如果你有现成的集成正在使用这种 API key 方式，请参考 HubSpot 的 [Migrate an API key integration to a private app](https://web.archive.org/web/20240106022147/https://developers.hubspot.com/docs/api/migrate-an-api-key-integration-to-a-private-app) 指南，改设 service key。
:::

:::caution
**UI 创建的私有应用已转为旧版（legacy）**

HubSpot 已把在 UI 中创建的私有应用标记为旧版状态。如果你正在使用这类应用的 private app access token，HubSpot 建议改用 service key。更多信息参见 [HubSpot 的 Private Apps 文档](https://developers.hubspot.com/docs/apps/legacy-apps/private-apps/overview)。
:::

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [HubSpot 的 API 文档](https://developers.hubspot.com/docs/api/overview)。[HubSpot Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-hubspottrigger/) 节点使用 Webhooks API；更多关于该 API 的信息，参见 [HubSpot 的 Webhooks API 文档](https://developers.hubspot.com/docs/api-reference/webhooks-webhooks-v3/guide)。

## 使用 Service Key <a id="using-service-key"></a>

配置此凭据需要一个拥有超级管理员权限或 Developer tools 访问权限的 [HubSpot](https://www.hubspot.com/) 账户，以及：

* 一个 **Service Key**

生成 service key 的步骤：

1. 在你的 HubSpot 账户中进入 **Development** > **Keys** > **Service Keys**。（也可以在 **Settings** > **Account Management** > **Integrations** > **Service Keys** 下找到 **Service Keys**。）

   ![HubSpot Development 菜单中的 Service Keys 页面](/img/WFpbi5wbmc-service_keys_main.png)
2. 选择 **Create service key**。

   ![包含 name 和 scopes 字段的 Create Service Key 表单](/img/YXRlLnBuZw-service_keys_create.png)
3. 为 key 输入一个有描述性的 **Name**。
4. 选择 **Add new scope**，勾选你的集成所需的权限。推荐 scope 列表参见 [HubSpot 节点所需 scope](#required-scopes-for-hubspot-node)。
5. 选择 **Update** 确认 scope 选择。
6. 选择 **Create**，然后在弹窗中确认。
7. 点击新 service key 的名称进入其详情页，选择 **Show** 显示你的 key。
8. 用复制按钮复制 key 值，作为 n8n 凭据中的 **App Token** 粘贴。

:::note
**Service key 处于公开测试阶段**

Service key 目前处于公开测试（public beta）阶段，可能会有变化。最新信息参见 [HubSpot 的 Service Keys 文档](https://developers.hubspot.com/docs/apps/developer-platform/build-apps/authentication/account-service-keys)。
:::

## 使用 Developer API key <a id="using-developer-api-key"></a>

配置此凭据需要一个 [HubSpot developer](https://developers.hubspot.com/) 账户，以及：

* 一个 **Client ID**：创建 public app 后生成。
* 一个 **Client Secret**：创建 public app 后生成。
* 一个 **Developer API Key**：从你的 Developer Apps 仪表盘生成。
* 一个 **App ID**：创建 public app 后生成。

创建 public app 并设置凭据的步骤：

1. 登录你的 [HubSpot app developer 账户](https://developers.hubspot.com/)。
2. 在主导航栏选择 **Apps**。
3. 选择 **Get HubSpot API key**。可能需要选择 **Show key** 选项。
4. 复制该 key，作为 **Developer API Key** 填入 n8n。
5. 仍在 HubSpot 的 **Apps** 页面，选择 **Create app**。
6. 在 **App Info** 标签页，填写 **App name**、**Description**、**Logo**，以及你想提供的任何支持联系方式。接触到该应用的人都会看到这些信息。
7. 打开 **Auth** 标签页。
8. 复制 **App ID** 并填入 n8n。
9. 复制 **Client ID** 并填入 n8n。
10. 复制 **Client Secret** 并填入 n8n。
11. 在 **Scopes** 部分选择 **Add new scope**。
12. 把 [HubSpot Trigger 节点所需 scope](#required-scopes-for-hubspot-trigger-node) 中列出的全部 scope 添加到你的应用。
13. 选择 **Update**。
14. 复制 n8n 的 **OAuth Redirect URL**，作为 **Redirect URL** 填入你的 HubSpot 应用。
15. 选择 **Create app** 完成 HubSpot 应用的创建。

更详细的步骤参见 [HubSpot Public Apps 文档](https://developers.hubspot.com/docs/apps/legacy-apps/public-apps/overview)。

### HubSpot Trigger 节点所需 scope <a id="required-scopes-for-hubspot-trigger-node"></a>

如果你创建的应用要配合 [HubSpot Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-hubspottrigger/) 节点使用，n8n 建议从以下 scope 开始：

| **元素** | **对象**          | **权限** | **Scope 名称**               |
| ----------- | ----------------- | -------------- | ---------------------------- |
| n/a         | n/a               | n/a            | `oauth`                      |
| CRM         | Companies         | Read           | `crm.objects.companies.read` |
| CRM         | Companies schemas | Read           | `crm.schemas.companies.read` |
| CRM         | Contacts          | Read           | `crm.objects.contacts.read`  |
| CRM         | Contacts schemas  | Read           | `crm.schemas.contacts.read`  |
| CRM         | Deals             | Read           | `crm.objects.deals.read`     |
| CRM         | Deals schemas     | Read           | `crm.schemas.deals.read`     |

## 使用 OAuth2 <a id="using-oauth2"></a>

:::note
**n8n Cloud 用户须知**

n8n Cloud 用户无需提供连接详情。选择 **Connect my account** 即可通过浏览器连接。
:::

如果你是[自托管](/deploy/host-n8n/) n8n，则需要通过创建新的 public app 来从零配置 OAuth2：

1. 登录你的 [HubSpot app developer 账户](https://developers.hubspot.com/)。
2. 在主导航栏选择 **Apps**。
3. 选择 **Create app**。
4. 在 **App Info** 标签页，填写 **App name**、**Description**、**Logo**，以及你想提供的任何支持联系方式。接触到该应用的人都会看到这些信息。
5. 打开 **Auth** 标签页。
6. 复制 **App ID** 并填入 n8n。
7. 复制 **Client ID** 并填入 n8n。
8. 复制 **Client Secret** 并填入 n8n。
9. 在 **Scopes** 部分选择 **Add new scope**。
10. 把 [HubSpot 节点所需 scope](#required-scopes-for-hubspot-node) 中列出的全部 scope 添加到你的应用。
11. 选择 **Update**。
12. 复制 n8n 的 **OAuth Redirect URL**，作为 **Redirect URL** 填入你的 HubSpot 应用。
13. 选择 **Create app** 完成 HubSpot 应用的创建。

更详细的步骤参见 [HubSpot Public Apps 文档](https://developers.hubspot.com/docs/apps/legacy-apps/public-apps/overview)。想更深入了解 OAuth web 流程中的细节，参见 [HubSpot Working with OAuth 文档](https://developers.hubspot.com/docs/apps/legacy-apps/authentication/working-with-oauth)。

## HubSpot 节点所需 scope <a id="required-scopes-for-hubspot-node"></a>

如果你创建的应用要配合 [HubSpot](/integrations/builtin/app-nodes/n8n-nodes-base-hubspot/) 节点使用，n8n 建议从以下 scope 开始：

| **元素** | **对象**          | **权限**             | **Scope 名称**                                                                             |
| ----------- | ----------------- | -------------------- | ------------------------------------------------------------------------------------------ |
| n/a         | n/a               | n/a                  | `oauth`                                                                                    |
| n/a         | n/a               | n/a                  | `forms`                                                                                    |
| n/a         | n/a               | n/a                  | `tickets`                                                                                  |
| CRM         | Companies         | <p>Read<br>Write</p> | <p><code>crm.objects.companies.read</code><br><code>crm.objects.companies.write</code></p> |
| CRM         | Companies schemas | Read                 | `crm.schemas.companies.read`                                                               |
| CRM         | Contacts schemas  | Read                 | `crm.schemas.contacts.read`                                                                |
| CRM         | Contacts          | <p>Read<br>Write</p> | <p><code>crm.objects.contacts.read</code><br><code>crm.objects.contacts.write</code></p>   |
| CRM         | Deals             | <p>Read<br>Write</p> | <p><code>crm.objects.deals.read</code><br><code>crm.objects.deals.write</code></p>         |
| CRM         | Deals schemas     | Read                 | `crm.schemas.deals.read`                                                                   |
| CRM         | Owners            | Read                 | `crm.objects.owners.read`                                                                  |
| CRM         | Lists             | Write                | `crm.lists.write`                                                                          |
