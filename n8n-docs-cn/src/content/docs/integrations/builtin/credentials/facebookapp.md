---
title: "Facebook App 凭据"
---


Facebook App 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Facebook App 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Facebook Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-facebooktrigger/)

:::note
**Facebook Graph API 凭据**

如果你想为 [Facebook Graph API](/integrations/builtin/app-nodes/n8n-nodes-base-facebookgraphapi/) 节点创建凭据，请按照 [Facebook Graph API 凭据](/integrations/builtin/credentials/facebookgraph/)文档中的说明操作。
:::

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* App access token

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Meta 的 Graph API 文档](https://developers.facebook.com/docs/graph-api/overview)。

## 使用 app access token <a id="using-app-access-token"></a>

要配置此凭据，你需要一个 [Meta for Developers](https://developers.facebook.com/) 账户，以及：

* 一个应用的 **Access Token**
* 一个可选的 **App Secret**：用于验证 payload 的完整性和来源。

设置该凭据共有五个步骤：

1. [创建一个 Meta 应用](#create-a-meta-app)，包含 Webhooks 产品。
2. 为该应用[生成一个 App Access Token](#generate-an-app-access-token)。
3. [配置 Facebook trigger](#configure-the-facebook-trigger)。
4. 可选：[添加 app secret](#optional-add-an-app-secret)。
5. [App Review](#app-review)：仅当你的应用用户在应用本身上没有角色时才需要。如果你只是为自己的内部目的创建应用，则不需要这一步。

每一步的详细说明见下文。

### 创建一个 Meta 应用 <a id="create-a-meta-app"></a>

创建 Meta 应用的步骤：

1. 前往 Meta Developer 的 [App Dashboard](https://developers.facebook.com/apps) 并选择 **Create App**。
2. 完善应用详情：
   * 添加一个 **App name**。
   * 添加一个 **App contact email**。
3. 选择与你打算使用该应用的方式相符的 **Use case**。Webhooks 产品属于 Meta 的 **Business** 套件，因此选择 **Other**，然后选择 **Next**。
4. 在 **App type** 中选择 **Business**，然后选择 **Next**。
5. 如果你有 business portfolio 并且准备好把应用连接到它，选择该 business portfolio。如果你没有 business portfolio，或还没准备好把应用连接到 portfolio，就保持 **No business portfolio selected**。
6. 选择 **Create app**。
7. 页面会打开 **Add products to your app** 页。选择 **Webhooks**。

关于创建应用、Privacy Policy URL 这类必填字段以及添加产品的更多信息，参见 Meta 的 [Create an app](https://developers.facebook.com/docs/development/create-an-app) 文档。

### 让 Meta 应用上线

:::note
**何时让应用上线**

在 **Development** 模式下，只有在应用上拥有角色的人（Administrator、Developer 或 Tester）才能进行身份验证或生成 token。如果你只是连接自己的账户，可以把应用保持在 Development 模式。
:::

1. 在左侧菜单中选择 **App settings > Basic**。
2. 输入一个 **Privacy Policy URL**。（让应用上线前必须填写。）
3. 选择 **Save changes**。
4. 如果你需要让在应用上没有角色的用户进行身份验证，把 **App Mode** 从 **Development** 切换为 **Live**。

关于应用模式及切换到 **Live** 模式的更多信息，参见 [App Modes](https://developers.facebook.com/docs/development/build-and-test/app-modes) 和 [Publish | App Types](https://developers.facebook.com/docs/development/release#app-types)。

### 生成 App Access Token <a id="generate-an-app-access-token"></a>

接下来，创建一个供你的 n8n 凭据和 Webhooks 产品使用的 app access token：

1. 在另一个标签页或窗口中打开 [Graph API explorer](https://developers.facebook.com/tools/explorer/)。
2. 在 **Access Token** 部分选择你刚创建的 **Meta App**。
3. 在 **User or Page** 中选择 **Get App Token**。
4. 选择 **Generate Access Token**。
5. 页面会提示你登录并授予权限，按屏幕上的提示操作即可。<br>

   <div data-gb-custom-block data-tag="hint" data-style="warning" class="hint hint-warning"><p><strong>应用不可用</strong></p><p>你可能会收到应用不可用的警告。应用上线后，需要等几分钟才能生成 access token。</p></div>
6. 复制该 token，作为 **Access Token** 填入你的 n8n 凭据。同时把这个 token 保存到别处，因为配置 Webhooks 时还需要它。
7. 保存你的 n8n 凭据。

生成 token 的更多信息，参见 Meta 的 [Your First Request](https://developers.facebook.com/docs/graph-api/get-started#get-started) 说明。

### 配置 Facebook Trigger <a id="configure-the-facebook-trigger"></a>

有了 token 之后，就可以配置 Facebook Trigger 节点了：

1. 在你的 Meta 应用中，从顶部导航栏复制 **App ID**。
2. 在 n8n 中，打开你的 Facebook Trigger 节点。
3. 把 **App ID** 粘贴到 **APP ID** 字段中。
4. 选择 **Execute step**，让触发器进入监听状态。
5. 回到你的 Meta 应用 **Webhooks** 产品配置所在的标签页或窗口。
6. **Subscribe** 订阅你希望接收 Facebook Trigger 通知的对象。每个订阅：
   1. 从 n8n 复制 **Webhook URL**，填入你的 Meta App 的 **Callback URL** 中。
   2. 把上面复制的 **Access Token** 填入 **Verify token**。
   3. 选择 **Verify and save**。（如果你的 n8n 触发器没有在监听，这一步会失败。）
   4. 有些 webhook 订阅（如 **User**）会提示你订阅具体事件。订阅你感兴趣的事件。
   5. 你可以从 Meta 发送一些 **Test** 事件来确认一切正常。如果发送了测试事件，请在 n8n 中确认已收到。

更多信息参见 [Facebook Trigger 节点](/integrations/builtin/trigger-nodes/n8n-nodes-base-facebooktrigger/)文档。

### 可选：添加 App Secret <a id="optional-add-an-app-secret"></a>

为了更高的安全性，Meta 建议添加一个 **App Secret**。这会用 `appsecret_proof` 参数为所有 API 调用签名。app secret proof 是你的 access token 的 sha256 哈希值，以你的 app secret 作为密钥。

生成 App Secret 的步骤：

1. 在 Meta 中查看你的应用时，在左侧菜单中选择 **App settings > Basic**。
2. 选择 **App secret** 字段旁边的 **Show**。
3. 页面会提示你重新输入你的 Facebook 账户凭据。输入后，Meta 会显示 App Secret。
4. 选中并复制它，作为 **App Secret** 粘贴到你的 n8n 凭据中。
5. **Save** 保存你的 n8n 凭据。

更多信息参见 [App Secret 文档](https://developers.facebook.com/docs/facebook-login/security#appsecret)。

### App review <a id="app-review"></a>

App Review 需要 Business Verification。

如果应用会被以下人群使用，则必须通过 App Review：

* 在应用本身上没有角色的人。
* 在已认领该应用的 Business 中没有角色的人。

如果你的应用用户全都是在应用本身上拥有角色的用户，则不需要 App Review。

作为 App Review 流程的一部分，你可能需要为你的 webhook 订阅申请高级访问权限（advanced access）。

更多信息参见 Meta 的 [App Review](https://developers.facebook.com/docs/resp-plat-initiatives/app-review) 和 [Advanced Access](https://developers.facebook.com/docs/graph-api/overview/access-levels#advanced-access) 文档。

## 常见问题 <a id="common-issues"></a>

### 未验证应用的数量限制 <a id="unverified-apps-limit"></a>

Facebook 只允许你在最多 15 个尚未关联 Meta Verified Business Account 的应用上拥有开发者或管理员角色。

如果你超过了这个限制，参见 [Limitations | Create an app](https://developers.facebook.com/docs/development/create-an-app#limitations)。

