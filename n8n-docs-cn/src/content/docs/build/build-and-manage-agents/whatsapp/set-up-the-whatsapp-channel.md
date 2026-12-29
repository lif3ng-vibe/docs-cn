---
title: "设置 WhatsApp 渠道"
description: "为 n8n 智能体设置 WhatsApp 渠道：创建 Meta 应用和永久访问令牌、创建 WhatsApp Bot API 凭据、在 Meta 中配置 webhook，并连接智能体。"
---


为 n8n 智能体设置 WhatsApp 渠道：创建 Meta 应用和永久访问令牌、创建 WhatsApp Bot API 凭据、在 Meta 中配置 webhook，并连接智能体。

要把 n8n 智能体连接到 WhatsApp，你需要创建一个带电话号码的 Meta 应用，把它的详细信息填入 n8n 中的一个凭据，并把应用的 webhook 指向该智能体。

:::note
**功能可用性**

WhatsApp 渠道在以下版本可用：

* **n8n Cloud**：自 n8n 2.50.0 起的所有套餐
* **自托管**：自 n8n 2.50.0 起的所有套餐
  :::

:::note
**预览状态**

智能体的 WhatsApp 渠道目前处于预览（Preview）阶段，未来版本可能发生变化。请避免在生产环境中依赖它。
:::

渠道的工作方式请参见[将智能体连接到 WhatsApp](/build/build-and-manage-agents/whatsapp/)。

## 前提条件

开始之前，请确保你已具备：

* 一个你可以编辑的智能体。测试渠道之前先发布它。渠道只运行已发布版本。
* 一个 Meta 能通过 HTTPS 访问到的 n8n 实例。在自托管 n8n 上，请把 `N8N_WEBHOOK_URL` 设置为你实例的公网 HTTPS URL。
* 一个 [Meta 开发者账号](https://developers.facebook.com/docs/development/register)。
* 一个 [Meta Business Suite](https://business.facebook.com/)（前称 Business Manager）中的企业账户组合（business portfolio）。
* 一个尚未被 WhatsApp 使用的电话号码。如果你在 WhatsApp 或 WhatsApp Business 应用中使用这个号码，请先删除那个账户。在拿到号码之前想先试用渠道，可以使用 Meta 提供的测试号码。

## 连接 WhatsApp 的步骤

打开该智能体，进入**渠道**（Channels），选择**添加渠道**（Add channel）。在 **WhatsApp** 旁选择**连接**（Connect），然后按以下步骤操作：

1. [创建 Meta 应用](#创建-meta-应用)。
2. [创建永久访问令牌](#创建永久访问令牌)。
3. [创建凭据](#创建凭据)。
4. [配置 webhook](#配置-webhook)。
5. [在 Meta 中验证 webhook](#在-meta-中验证-webhook)。
6. [连接智能体](#连接智能体)。

### 创建 Meta 应用

如果你已经有一个带 WhatsApp 产品的 Meta 应用，可跳过这一步。

1. 选择**打开 Meta App Dashboard**（Open Meta App Dashboard），或前往 [Meta App Dashboard](https://developers.facebook.com/apps)。
2. 创建一个应用，添加 **WhatsApp** 产品，并把它连接到你的企业账户组合。
3. 在 **WhatsApp** > **API Setup**（API 设置）中，添加你的电话号码并完成验证。

### 创建永久访问令牌

**API Setup** 页面上的令牌是临时的，24 小时后过期，因此 n8n 不接受它。请改为为系统用户创建一个令牌：

1. 在 [Meta Business Suite](https://business.facebook.com/) 中，前往**设置**（Settings）> **用户**（Users）> **系统用户**（System users）。
2. 添加一个拥有 **Admin**（管理员）角色的系统用户。n8n 不接受来自 **Employee**（员工）角色系统用户的令牌。
3. 把该 Meta 应用和 WhatsApp Business 账户分配给这个系统用户，并授予完全控制权。
4. 选择**生成新令牌**（Generate new token），选择该 Meta 应用，并把有效期设为 **Never**（永不）。
5. 添加 `whatsapp_business_management` 和 `whatsapp_business_messaging` 权限。
6. 复制该令牌。Meta 只会显示它一次。

该令牌在未来 48 小时内不能过期，否则 n8n 会拒绝它。

### 创建凭据

在**创建凭据**（Create credential）中，选择**新建凭据**（New credential）并填写 **WhatsApp Bot API** 凭据：

| 字段                    | 在哪里找                                                                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| **Access Token**（访问令牌）         | 来自[创建永久访问令牌](#创建永久访问令牌)的系统用户永久令牌。                            |
| **Phone Number ID**（电话号码 ID）      | Meta 应用中的 **WhatsApp** > **API Setup**。这是一个 ID，不是电话号码本身。                                            |
| **Messaging Account ID**（消息账户 ID） | 同一个 **API Setup** 页面上的 **WhatsApp Business Account ID**。                                                                |
| **App Secret**（应用密钥）           | Meta 应用中的**应用设置**（App settings）> **基本**（Basic）。它是一个 32 位字符的值。n8n 用它来确认收到的消息确实来自 Meta。 |

选择该凭据时，n8n 会用 Meta 校验它。校验通过后，n8n 会显示 **Credential verified with Meta**（凭据已通过 Meta 验证）。如果失败，n8n 会显示原因和一个**再次检查**（Check again）按钮。参见[凭据问题](/build/build-and-manage-agents/whatsapp/manage-the-whatsapp-channel/#凭据问题)。

每个凭据只能把一个智能体连接到 WhatsApp。如果另一个智能体已经在使用该凭据，请在那里断开它，或为另一个电话号码创建一个凭据。

### 配置 webhook

n8n 会显示两个需要粘贴到 Meta 的值：**Callback URL**（回调 URL）和 **Verify token**（校验令牌）。分别选择它们旁边的**复制**（Copy）。

1. 在 Meta 应用中，前往 **WhatsApp** > **配置**（Configuration）。
2. 在 **Webhook** 区域，选择**编辑**（Edit）。
3. 粘贴 **Callback URL** 和 **Verify token**。

请使用凭据所属的同一个 Meta 应用。回调 URL 的格式如下：

```
https://<your-n8n-domain>/rest/projects/<project-id>/agents/v2/<agent-id>/webhooks/whatsapp
```

校验令牌对每个智能体保持不变，因此重新设置渠道时可以复用它。

如果 n8n 显示 **Meta only accepts HTTPS callback URLs**（Meta 只接受 HTTPS 回调 URL），说明你的实例尚未能通过 HTTPS 访问。在自托管 n8n 上，请把 `N8N_WEBHOOK_URL` 设置为你实例的公网 HTTPS URL。

### 在 Meta 中验证 webhook

1. 在 Meta 中，选择**验证并保存**（Verify and save）。
2. 在 **Webhook 字段**（Webhook fields）旁，选择**管理**（Manage），并订阅 **messages**。

n8n 会等待 Meta，校验通过后显示 **Meta can reach this agent**（Meta 可以访问这个智能体）。如果 n8n 提示回调 URL 位于与你的凭据不同的 Meta 应用中，请把这两个值粘贴到凭据所用的那个 Meta 应用。

### 连接智能体

n8n 会显示该号码的 WhatsApp 企业资料：名称、头像和描述。人们在 WhatsApp 中看到的是同一份资料。要修改它，请在 WhatsApp Manager 中编辑该资料。

选择**连接**（Connect）。凭据和 webhook 都通过验证后，该按钮才可用。n8n 会显示 **Connected. Send the number a message to try it.**（已连接。给这个号码发条消息试试。）

## 后续步骤

* 用你的手机给这个号码发消息试试智能体。如果它不回复，请检查你是否已发布该智能体。
* 要让智能体在 24 小时客服窗口之外联系人们，请在 WhatsApp Manager 中创建 **Utility**（实用）模板。参见[模板消息](/build/build-and-manage-agents/whatsapp/#模板消息)。
* 检查对话和审批设置。参见[管理 WhatsApp 渠道](/build/build-and-manage-agents/whatsapp/manage-the-whatsapp-channel/)。

## 相关资源

* [将智能体连接到 WhatsApp](/build/build-and-manage-agents/whatsapp/)
* [管理 WhatsApp 渠道](/build/build-and-manage-agents/whatsapp/manage-the-whatsapp-channel/)

