---
title: "Notion 凭据"
---


Notion 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Notion 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Notion](/integrations/builtin/app-nodes/n8n-nodes-base-notion/)
* [Notion Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-notiontrigger/)

## 前置条件 <a id="prerequisites"></a>

创建一个具有管理员权限的 [Notion](https://notion.so) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API integration token：用于内部集成（internal integrations）。
* OAuth2：用于公开集成（public integrations）。

:::note
**集成类型**

不确定该用哪种集成类型？更多信息参见下方的[内部集成与公开集成](#internal-vs-public-integrations)。
:::

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Notion 的 API 文档](https://developers.notion.com/reference/intro)。

## 使用 API integration token <a id="using-api-integration-token"></a>

要配置此凭据，你需要：

* 一个 **Internal Integration Secret**：创建 Notion 集成后生成。

生成集成密钥的方法是[创建一个 Notion 集成](https://developers.notion.com/docs/create-a-notion-integration#create-your-integration-in-notion)，然后从 **Secrets** 标签页获取集成密钥：

1. 前往你的 Notion [集成仪表板](https://www.notion.com/my-integrations)。
2. 选择 **+ New integration** 按钮。
3. 为你的集成输入一个 **Name**，例如 `n8n integration`。需要的话可以添加一个 **Logo**。
4. 选择 **Submit** 创建集成。
5. 打开 **Capabilities** 标签页，选择以下能力：
   * `Read content`
   * `Update content`
   * `Insert content`
   * `User information without email addresses`
6. 记得 **Save changes**。
7. 选择 **Secrets** 标签页。
8. 复制 **Internal Integration Token**，填入 n8n 作为 **Internal Integration Secret**。

更多关于该服务身份验证的信息，参见[内部集成身份验证流程设置文档](https://developers.notion.com/docs/authorization#internal-integration-auth-flow-set-up)。

### 与集成共享 Notion 页面 <a id="share-notion-pages-with-the-integration"></a>

要让集成与 Notion 交互，你必须[给集成授予页面权限](https://developers.notion.com/docs/create-a-notion-integration#give-your-integration-page-permissions)，让它可以操作 Notion 工作区中的页面：

1. 在 Notion 工作区中打开该页面。
2. 点击页面右上角的三点菜单。
3. 在 **Connections** 中选择 **Connect to**。
4. 用搜索栏在下拉列表中找到并选择你的集成。

与集成共享至少一个页面后，就可以开始发起 API 请求了。如果页面没有共享，任何 API 请求都会返回错误。

更多信息参见 [Integration permissions](https://developers.notion.com/docs/authorization#integration-permissions)。

## 使用 OAuth2 <a id="using-oauth2"></a>

要配置此凭据，你需要：

* 一个 **Client ID**：配置公开集成后生成。
* 一个 **Client Secret**：配置公开集成后生成。

你必须[创建一个 Notion 集成](https://developers.notion.com/docs/create-a-notion-integration#create-your-integration-in-notion)并将其设为公开分发：

1. 前往你的 Notion [集成仪表板](https://www.notion.so/my-integrations)。
2. 选择 **+ New integration** 按钮。
3. 为你的集成输入一个 **Name**，例如 `n8n integration`。需要的话可以添加一个 **Logo**。
4. 选择 **Submit** 创建集成。
5. 打开 **Capabilities** 标签页，选择以下能力：
   * `Read content`
   * `Update content`
   * `Insert content`
   * `User information without email addresses`
6. 选择 **Save changes**。
7. 前往 **Distribution** 标签页。
8. 打开 **Do you want to make this integration public?** 开关。
9. 在 **Organization Information** 部分填写你的公司名称和网站。
10. 复制 n8n 的 **OAuth Redirect URL**，作为 **Redirect URI** 添加到 Notion 集成的 **OAuth Domain & URLs** 部分中。
11. 前往 **Secrets** 标签页。
12. 复制 **Client ID** 和 **Client Secret**，添加到你的 n8n 凭据中。

更多关于该服务身份验证的信息，参见 Notion 的[公开集成身份验证流程设置](https://developers.notion.com/docs/authorization#public-integration-auth-flow-set-up)。

## 内部集成与公开集成 <a id="internal-vs-public-integrations"></a>

**内部**（internal）集成：

* 仅属于单个工作区。
* 只有该工作区的成员可以使用。
* 适合自定义的工作区增强功能。

内部集成使用更简单的身份验证流程（集成密钥），发布前不需要任何安全审查。

**公开**（public）集成：

* 可以在多个互不相关的 Notion 工作区中使用。
* 任何 Notion 用户都可以使用，不受工作区限制。
* 适合面向广泛的使用场景。

公开集成使用 OAuth 2.0 协议进行身份验证，发布前需要通过 Notion 的安全审查。

两种集成类型的更详细对比，参见 Notion 的 [Internal vs. Public Integrations 文档](https://developers.notion.com/docs/getting-started#internal-vs-public-integrations)。
