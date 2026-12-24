---
title: "设置 Teams 渠道"
description: "用推荐设置或手动设置 n8n 智能体的 Microsoft Teams 渠道，包括前提条件、自托管要求和 Microsoft Graph 权限。"
---


用推荐设置或手动设置 n8n 智能体的 Microsoft Teams 渠道，包括前提条件、自托管要求和 Microsoft Graph 权限。

:::note
**功能可用性**

Microsoft Teams 渠道在以下版本可用：

* **n8n Cloud**：所有套餐
* **自托管**：自 n8n 2.32.3 起的所有套餐
  :::

:::note
**预览状态**

智能体的 Microsoft Teams 渠道目前处于预览（Preview）阶段，未来版本可能发生变化。请避免在生产环境中依赖它。
:::

用推荐设置或手动设置把 n8n 智能体连接到 Microsoft Teams。渠道的工作方式和智能体的使用场所请参见[将智能体连接到 Microsoft Teams](/build/build-and-manage-agents/microsoft-teams/)。

## 前提条件

开始之前，请确保你已具备：

* 一个你可以编辑、且至少发布过一次的智能体。
* 一个 Microsoft 能通过 HTTPS 访问到的 n8n 实例。在自托管 n8n 上，请把 `N8N_WEBHOOK_URL` 设置为你实例的公网 HTTPS URL。
* 一个位于 Microsoft 全球云中的 Microsoft 365 工作或学校账号。个人账号和主权云（例如 GCC 或由世纪互联运营的 Microsoft Azure）无法使用。
* 一个用于 Azure Bot 的 Azure 订阅。
* 在 Teams 中添加自定义应用的权限。要么你的 Teams 策略允许上传自定义应用，要么管理员可以把应用发布到你的组织。

## 推荐设置

推荐设置会替你在 Microsoft 中创建所有东西。n8n Cloud 开箱即提供它。在自托管 n8n 上，必须先由实例所有者完成配置。参见[在自托管 n8n 上使用推荐设置](#在自托管-n8n-上使用推荐设置)。如果它不可用，Teams 渠道只会显示[手动设置](#手动设置)，标注为**使用你自己的 Microsoft 应用**（Use your own Microsoft app）。

连接 Teams 的步骤：

1. 打开该智能体，进入**渠道**（Channels），选择 **Microsoft Teams**。确保你已选择**推荐设置**（Recommended setup）。
2. 在**连接 Microsoft**（Connect to Microsoft）中，选择**使用 Microsoft 登录**（Sign in with Microsoft），并用人们使用智能体的那个组织的工作或学校账号登录。
3. 在**创建 Teams 应用**（Create Teams app）中，选择**创建应用**（Create app）。n8n 会在 Microsoft Entra 中注册应用。这一步最多可能需要 30 秒。
4. 在**部署 Azure Bot**（Deploy Azure Bot）中，选择一个 **Azure 订阅**（Azure subscription）并选择**创建 Azure Bot**（Create Azure Bot）。这一步最多可能需要一分钟。
5. 在**选择生效范围**（Choose where it works）中，挑选[人们可以在哪里使用智能体](/build/build-and-manage-agents/microsoft-teams/#人们可以在哪里使用智能体)中的选项。
6. 在**安装应用**（Install app）中，选择**为我安装**（Install for me）或**发布到组织**（Publish to organization）。参见[上传应用或把它发布到你的组织](/build/build-and-manage-agents/microsoft-teams/manage-the-teams-channel/#上传应用或把它发布到你的组织)。
7. 在**批准访问**（Approve access）中，现在批准 Microsoft Graph 权限，或稍后在渠道设置中批准。参见[批准访问](#批准访问)。
8. 在**连接 Microsoft Teams**（Connect Microsoft Teams）中，完成在 Teams 中添加应用的操作，然后选择**完成**（Done）。

### n8n 为你创建什么

| 资源         | 详情                                                                                                                            |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| 应用注册 | 命名为 `<agent-name> (n8n)`，单租户，带有一个名为 `n8n agent channel` 的客户端密钥。n8n 还会创建它的服务主体。 |
| 资源组   | 西欧（West Europe）的 `n8n-agents`，在你选择的订阅中创建（如果尚不存在）。                                         |
| Azure Bot        | 以智能体命名，位于免费的 F0 层级，并已开启 Microsoft Teams 渠道。渠道设置中有指向它的链接。           |
| n8n 凭据   | 一个包含应用 ID 和密钥的 Microsoft Entra Service Principal 凭据。你不需要把密钥复制到任何地方。          |

如果你重复运行某个步骤，n8n 会复用同一个应用注册和机器人，而不是新建。

### 推荐设置所需的权限

登录时，n8n 会以登录用户的身份向 Microsoft 申请这些委托（delegated）权限，且只用它们来设置智能体：

| 权限                                      | n8n 用它做什么                                                                     |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `User.Read`                                     | 读取你的个人资料和组织信息。                                                      |
| `Application.ReadWrite.All`                     | 创建应用注册、它的客户端密钥和它的服务主体。               |
| `AppCatalog.ReadWrite.All`                      | 把 Teams 应用发布到你组织的应用目录。                                |
| `AppCatalog.Submit`                             | 当你无法直接发布时，把 Teams 应用提交给管理员批准。 |
| Azure Service Management（`user_impersonation`） | 列出你的 Azure 订阅并创建 Azure Bot。                                  |

`Application.ReadWrite.All` 和 `AppCatalog.ReadWrite.All` 需要管理员同意。你 Microsoft 组织的管理员只需为 n8n 批准一次，之后任何人登录都不再出现权限确认页。如果登录时 Microsoft 显示 **Need admin approval**（需要管理员批准），必须先由管理员批准 n8n。选择**复制给管理员的链接**（Copy link for an admin），并把链接发给某位管理员。

这些权限只让 n8n 以你的身份行动。你还需要在 Microsoft 中拥有以下权利：

| 步骤                        | 你的账号需要什么                                                                                    | 如果缺失                                                                                                                                                                                           |
| --------------------------- | ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **创建 Teams 应用**（Create Teams app）        | 在 Microsoft Entra 中注册应用程序的权限。你的组织可能把这项权限限制给某些角色。 | 请让管理员注册该应用，或在设置中选择**改用你自己的 Microsoft 应用**（Use your own Microsoft app instead）链接切换到[手动设置](#手动设置)。                                          |
| **部署 Azure Bot**（Deploy Azure Bot）        | 某个 Azure 订阅上的 Contributor（参与者）角色。                                                             | 请向你的 Azure 管理员申请 Contributor 访问权，或选择**改用你自己的 Microsoft 应用**链接切换到手动设置。                                                             |
| **发布到组织**（Publish to organization） | 直接发布所需的 Teams 管理员角色。                                                          | n8n 会改为提交应用等待批准。参见[发布到你的组织](/build/build-and-manage-agents/microsoft-teams/manage-the-teams-channel/#发布到你的组织)。 |

## 手动设置

如果推荐设置不可用，或你的组织不允许使用它，就用手动设置。你在 Microsoft 中自行创建资源，并用一个凭据把它们连接起来。

在 Teams 渠道中选择**使用你自己的 Microsoft 应用**。在推荐设置中，**改用你自己的 Microsoft 应用**链接也会带你到同一处。按以下步骤操作：

1. [在 Microsoft Entra 中注册应用](#在-microsoft-entra-中注册应用)。
2. [在 n8n 中创建凭据](#在-n8n-中创建凭据)。
3. [部署 Azure Bot](#部署-azure-bot)。
4. [选择生效范围](#选择生效范围)。
5. [下载应用包](#下载应用包)。
6. [批准 Graph 权限](#批准-graph-权限)（可选）。
7. [在 Teams 中添加应用](#在-teams-中添加应用)。

### 在 Microsoft Entra 中注册应用

如果你已有一个其他智能体没有在用的应用注册凭据，可跳过这一步。

1. 选择**打开 Microsoft Entra**（Open Microsoft Entra），或前往 [Microsoft Entra 管理中心](https://entra.microsoft.com/) > **应用注册**（App registrations）> **新建注册**（New registration）。
2. 输入名称，例如你的智能体的名字。
3. 在**受支持的账户类型**（Supported account types）中，选择 **Accounts in this organizational directory only**（仅此组织目录中的账户，单租户）。
4. 你不需要重定向 URI。选择**注册**（Register）。
5. 在**概述**（Overview）页面上，复制**目录（租户）ID**（Directory (tenant) ID）和**应用程序（客户端）ID**（Application (client) ID）。
6. 前往**证书和机密**（Certificates & secrets）> **客户端机密**（Client secrets）> **新建客户端机密**（New client secret）。填写描述和有效期，然后复制机密的**值**（Value），而不是 **Secret ID**。Microsoft 只会显示这个值一次。

机器人收发消息不需要任何 API 权限。

### 在 n8n 中创建凭据

在**创建凭据**（Create credential）中，创建一个新凭据：

1. **认证**（Authentication）：**Client Secret**。Teams 渠道不支持证书。
2. **目录（租户）ID**（Directory (Tenant) ID）：你复制的租户 ID。
3. **应用程序（客户端）ID**：你复制的客户端 ID。
4. **Client Secret**：你复制的机密值。
5. **Microsoft Graph API Base URL**：**Global**（全球）。

n8n 会用 Microsoft 校验该凭据。校验通过后，n8n 会显示 **Credential verified with Microsoft Entra.**（凭据已通过 Microsoft Entra 验证。）每个凭据只能把一个智能体连接到 Teams。如果另一个智能体已经在用它，请为这个智能体注册一个新应用。

关于这种凭据类型的更多信息，请参见 [Microsoft Entra Service Principal 凭据](/integrations/builtin/credentials/microsoftentraserviceprincipal/)。

### 部署 Azure Bot

从以下选项中选择一个：

* **新建机器人**：选择**部署到 Azure**（Deploy to Azure）。Azure 门户会打开一个模板，n8n 已在其中填好机器人名称、应用的 ID 和消息传送端点。Azure 可能提示该模板并非来自 Microsoft。选择一个订阅和资源组，然后创建部署。你需要该订阅上的 Contributor 角色。
* **现有机器人**：选择**使用现有 Azure Bot**（Use an existing Azure Bot）并复制**消息传送端点**（Messaging endpoint）。在 Azure 门户中，打开机器人的**配置**（Configuration）页面，把它粘贴到 **Messaging endpoint** 中，并确保该机器人使用同一个应用注册。然后进入**渠道**并开启 **Microsoft Teams**。

### 选择生效范围

选择人们可以在哪里使用智能体，以及它如何监听。私聊始终开启。开启**团队频道**（Team channels）或**群聊和会议聊天**（Group and meeting chats）可以让人们把智能体添加到那里并 @提及 它。读取全部选项会让智能体对每条消息都运行，每次都消耗模型额度。详情参见[人们可以在哪里使用智能体](/build/build-and-manage-agents/microsoft-teams/#人们可以在哪里使用智能体)和[智能体在团队频道和群聊中如何监听](/build/build-and-manage-agents/microsoft-teams/#智能体在团队频道和群聊中如何监听)。

### 下载应用包

选择**下载应用包**（Download app package）。这一步同时会把渠道连接到智能体。应用包会使用智能体的名称和图标。

### 批准 Graph 权限

要让智能体查找人员、频道并读取附加的文件，管理员需要添加 Microsoft Graph 应用程序权限并授予管理员同意。选择**批准访问**（Approve access），然后选择**立即批准**（Approve now）或**复制给管理员的链接**（Copy link for admin）。参见[批准访问](#批准访问)。

如果智能体只在有人给它发消息时才回复，可以跳过这一步。你可以稍后在渠道设置中批准。

### 在 Teams 中添加应用

1. 在 Teams 中，前往**应用**（Apps）> **管理你的应用**（Manage your apps）> **上传应用**（Upload an app），并上传该 zip 文件。
2. 根据智能体应该工作的场所，选择**添加到团队**（Add to a team）或**添加到聊天**（Add to a chat）。
3. 在 n8n 中，选择**完成**（Done）。

如果你看不到**上传应用**，说明你的 Teams 策略不允许自定义应用。请让 Teams 管理员允许上传自定义应用，或把应用上传到你组织的应用目录。

### 手动设置所需的权限

| 权限                                                                                | 类型                                                 | 由谁授予                                 | 用途                                                                  | 缺少它会怎样                                                             |
| ----------------------------------------------------------------------------------------- | ---------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| 注册应用程序                                                                     | Microsoft Entra 设置或角色                      | 你的 Microsoft Entra 管理员            | 注册应用                                                         | 你无法创建应用注册。                                 |
| Contributor（参与者）                                                                               | 订阅上的 Azure 角色                         | 你的 Azure 管理员                      | 部署 Azure Bot                                                     | 你无法创建机器人。                                              |
| 上传自定义应用                                                                        | Teams 应用设置策略                               | 你的 Teams 管理员                      | 上传应用包                                                   | 只能由管理员通过 Teams 管理中心添加应用。 |
| `User.ReadBasic.All`、`Team.ReadBasic.All`、`Channel.ReadBasic.All` 和 `Files.Read.All` | Microsoft Graph 应用程序权限              | Microsoft 管理员，需管理员同意 | 查找人员和频道，以及频道和群聊中附加的文件 | 智能体只能在收到消息时回复，且无法读取那些文件。    |
| `ChannelMessage.Read.Group`                                                               | RSC 权限，由**团队频道**添加           | 添加应用时的团队所有者           | 读取频道消息和粘贴的图片                                  | 智能体无法在频道中工作。                                      |
| `ChatMessage.Read.Chat`                                                                   | RSC 权限，由**群聊和会议聊天**添加 | 把应用添加到聊天的人         | 读取聊天消息和粘贴的图片                                     | 智能体无法在群聊中工作。                                   |

## 在自托管 n8n 上使用推荐设置

在自托管 n8n 上，推荐设置需要一个能让用户为设置过程登录的 Microsoft 应用。n8n Cloud 提供了一个。在你自己的实例上，由实例所有者提供：

1. 在 Microsoft Entra 中，注册一个多租户应用（**Accounts in any organizational directory**，任何组织目录中的账户）。
2. 把重定向 URI `<n8n-url>/rest/oauth2-credential/callback` 添加为 **Web** 平台。
3. 添加这些委托的 API 权限：
   * Microsoft Graph：`User.Read`、`Application.ReadWrite.All`、`AppCatalog.ReadWrite.All`、`AppCatalog.Submit`、`openid`、`profile`、`offline_access`
   * Azure Service Management：`user_impersonation`
4. 创建一个客户端密钥。
5. 把客户端 ID 和密钥作为凭据类型 `microsoftTeamsManagerOAuth2Api` 的凭据覆盖（credential overwrite）提供：

   ```json
   {
   	"microsoftTeamsManagerOAuth2Api": {
   		"clientId": "<client-id>",
   		"clientSecret": "<client-secret>"
   	}
   }
   ```

覆盖配置就位后，Teams 渠道会显示**推荐设置**。如何设置凭据覆盖，请参见[凭据覆盖](/administer/manage-credentials/credential-overwrites/)和[预配置 Microsoft OAuth 凭据](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/pre-configure-microsoft-oauth-credentials/)。

## Microsoft Graph 权限

在对话中回复和读取粘贴的图片，依靠应用包中的权限即可工作。超出这个范围的功能，应用注册还需要四个 Microsoft Graph **应用程序**（application）权限：

| 权限              | 智能体用它做什么                                               |
| ----------------------- | --------------------------------------------------------------------------- |
| `User.ReadBasic.All`    | 按邮箱找人，从而可以给他们发私信并 @提及 他们。 |
| `Team.ReadBasic.All`    | 按名称找团队，从而可以在他们的频道中发帖。                       |
| `Channel.ReadBasic.All` | 按名称找频道，从而可以在其中发帖。                              |
| `Files.Read.All`        | 读取人们在频道和群聊中附加的文件。                       |

你 Microsoft 组织的管理员会一次性批准这四项。你不能只批准其中几项。没有它们时，智能体只能在有人给它发消息时回复。

### 批准访问

两种设置都会显示**批准访问**步骤。它的描述会列出这次批准为你开启的场所解锁了什么。你也可以稍后批准：在管理员批准之前，渠道设置会在**生效范围**下方显示一条警告。

选择**批准访问**，然后从以下选项中选择一个：

* **立即批准**：如果你是该组织的管理员，自己打开批准页面。
* **复制给管理员的链接**：复制链接并发送给一位可以批准的管理员。

链接打开的内容取决于设置方式：

* **推荐设置**：打开 Microsoft 管理员同意页面。n8n 已经把权限添加到应用注册中。管理员审阅并接受即可。
* **手动设置**：打开 Microsoft Entra 中应用注册的 **API 权限**（API permissions）页面。管理员在那里添加权限：
  1. 选择**添加权限**（Add a permission）> **Microsoft Graph** > **应用程序权限**（Application permissions）。
  2. 搜索并添加上表中的每一项权限。
  3. 选择**授予管理员同意**（Grant admin consent）。

:::caution
**使用应用程序权限**

请把权限添加为**应用程序**（Application）权限，而不是**委托**（Delegated）权限。智能体以应用而非登录用户的身份行动，因此无法使用委托权限。
:::

连接渠道之后，两种设置的渠道设置都会替你检查状态。Microsoft 确认批准后，它们会显示 **Permissions approved.**（权限已批准。）智能体能够使用这些权限可能还需要最多一小时。

## 相关资源

* [将智能体连接到 Microsoft Teams](/build/build-and-manage-agents/microsoft-teams/)
* [管理 Teams 渠道](/build/build-and-manage-agents/microsoft-teams/manage-the-teams-channel/)
* [Microsoft Entra Service Principal 凭据](/integrations/builtin/credentials/microsoftentraserviceprincipal/)

