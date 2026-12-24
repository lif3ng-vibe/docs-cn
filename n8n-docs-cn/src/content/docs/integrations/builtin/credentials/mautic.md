---
title: "Mautic 凭据"
---


Mautic 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Mautic 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Mautic](/integrations/builtin/app-nodes/n8n-nodes-base-mautic/)
* [Mautic Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-mautictrigger/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Basic auth
* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Mautic 的 API 文档](https://developer.mautic.org/#rest-api)。

## 使用 Basic auth <a id="using-basic-auth"></a>

:::note
**API 已启用**

设置此凭据的前提是你的 Mautic 实例已启用 API。操作说明参见[启用 API](#enable-the-api)。
:::

配置此凭据需要一个 [Mautic](https://www.mautic.org/) 实例上的账户，以及：

* 你的 **URL**
* 一个 **Username**
* 一个 **Password**

设置步骤：

1. 在 Mautic 中进入 **Configuration > API Settings**。
2. 如果 **Enable HTTP basic auth?** 设为 **No**，改成 **Yes** 并保存。更多信息参见 [API Settings 文档](https://docs.mautic.org/en/5.x/configuration/settings.html#api-settings)。
3. 在 n8n 中填入你的 Mautic 实例的基础 **URL**。
4. 填入你的 Mautic **Username**。
5. 填入你的 Mautic **Password**。

## 使用 OAuth2 <a id="using-oauth2"></a>

:::note
**API 已启用**

设置此凭据的前提是你的 Mautic 实例已启用 API。操作说明参见[启用 API](#enable-the-api)。
:::

配置此凭据需要一个 [Mautic](https://www.mautic.org/) 实例上的账户，以及：

* 一个 **Client ID**：创建新 API 凭据时生成。
* 一个 **Client Secret**：创建新 API 凭据时生成。
* 你的 **URL**

设置步骤：

1. 在 Mautic 中进入 **Configuration > Settings**。
2. 选择 **API Credentials**。<br>

   <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>没有 API Credentials 菜单</strong></p><p>如果在 <strong>Configuration > Settings</strong> 下看不到 <strong>API Credentials</strong> 选项，请确保已 <a href="#enable-the-api">启用 API</a>。如果已启用 API 仍看不到该选项，尝试 <a href="https://forum.mautic.org/t/cant-find-api-credentials-menu/10689">手动清除缓存</a>。</p></div>
3. 选择 **Create new client** 选项。
4. 把 **Authorization Protocol** 选为 **OAuth 2**。
5. 为凭据输入一个 **Name**，例如 `n8n integration`。
6. 在 n8n 中复制 **OAuth Callback URL**，在 Mautic 中作为 **Redirect URI** 填入。
7. 选择 **Apply**。
8. 从 Mautic 复制 **Client ID**，填入你的 n8n 凭据。
9. 从 Mautic 复制 **Client Secret**，填入你的 n8n 凭据。
10. 填入你的 Mautic 实例的基础 **URL**。

更多信息参见 [Mautic 的 API 是什么？](https://kb.mautic.org/article/what-is-mautic-039%3bs-api.html#mcetoc_1g7n1bgoo0)。

## 启用 API <a id="enable-the-api"></a>

在你的 Mautic 实例中启用 API 的步骤：

1. 进入 **Settings > Configuration**。
2. 选择 **API Settings**。
3. 把 **API enabled?** 设为 **Yes**。
4. 选择 **Save** 保存修改。

更多信息参见 [如何使用 Mautic API](https://kb.mautic.org/article/what-is-mautic-039;s-api.html)。
