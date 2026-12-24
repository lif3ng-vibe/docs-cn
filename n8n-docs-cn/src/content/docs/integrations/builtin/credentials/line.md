---
title: "Line 凭据"
---


Line 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Line 节点的身份验证。

:::caution
**功能可用性**

Line 节点自 n8n 1.64.0 起已弃用。LINE Notify 将于 2025 年 4 月 1 日终止自身服务，此后该节点将停止工作。更多信息查看 LINE Notify 的[服务终止公告](https://notify-bot.line.me/closing-announce)。
:::

这些凭据可用于以下节点的身份验证：

* [Line](/integrations/builtin/app-nodes/n8n-nodes-base-line/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Notify OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Line Notify 的 API 文档](https://notify-bot.line.me/doc/en/)。

## 使用 Notify OAuth2 <a id="using-notify-oauth2"></a>

配置此凭据需要一个 [Line](https://line.me/en/) 账户，以及：

* 一个 **Client ID**
* 一个 **Client Secret**

生成这两项的方法是把 Line 接入 [Line Notify](https://notify-bot.line.me/en/)。然后：

1. 打开 Line Notify 页面[添加新服务](https://notify-bot.line.me/my/services/new)。
2. 输入一个 **Service name**。有人尝试连接该服务时会显示这个名字。
3. 输入 **Service description**。
4. 输入 **Service URL**
5. 输入你的 **Company/Enterprise**。
6. 选择你的 **Country/region**。
7. 在 **Representative** 中填入你的名字或团队名称。
8. 输入一个有效的 **Email address**。在服务完成注册之前，Line 会验证该邮箱。请使用你能随时查收的邮箱地址。
9. 从你的 n8n 凭据中复制 **OAuth Redirect URL**，在 Line Notify 中作为 **Callback URL** 填入。
10. 选择 **Agree and continue** 同意服务条款。
11. 确认输入的信息无误后选择 **Add**。
12. 查收邮件，打开 Line Notify 的 Registration URL 验证你的邮箱地址。
13. 验证完成后，打开 [**My services**](https://notify-bot.line.me/my/services/)。
14. 选择你刚添加的服务。
15. 复制 **Client ID** 并填入你的 n8n 凭据。
16. 选择 **Display** 选项来显示 **Client Secret**。复制 **Client Secret** 并填入你的 n8n 凭据。
17. 在 n8n 中选择 **Connect my account**，按屏幕提示完成凭据配置。

更多信息参见 [Line Notify 的 API 文档](https://notify-bot.line.me/doc/en/) 的 Authentication 部分。
