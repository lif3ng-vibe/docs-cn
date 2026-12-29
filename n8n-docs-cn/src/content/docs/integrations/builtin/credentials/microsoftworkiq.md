---
title: "Microsoft Work IQ 凭据"
---


Microsoft Work IQ 凭据的文档。使用这些凭据把 n8n 智能体连接到 Work IQ MCP 服务器。

你可以使用这些凭据把 AI 智能体连接到 n8n [MCP servers](/build/integrate-ai/mcp-servers/) 注册表中的 **Work IQ MCP** 服务器。[Work IQ MCP](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/work-iq/mcp/overview) 让智能体通过一个 MCP 端点访问 Microsoft 365 的邮件、日历、Teams、文件和 Copilot。

## 前置条件

* 一个 Microsoft 365 工作或学校账户。个人 Microsoft 账户无法使用 Work IQ。
* Microsoft 管理员已在你的组织中[启用 Work IQ](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/work-iq/enable-work-iq)。
* 一个包含所需 Work IQ 权限并逐项获得管理员同意的 Microsoft Entra 应用注册。参见[设置应用注册](#set-up-the-app-registration)。

## 支持的身份验证方式

* OAuth2

## 相关资源

更多关于该服务的信息，参见 Microsoft 的 [Work IQ MCP 概述](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/work-iq/mcp/overview)和 [Work IQ API 权限参考](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/work-iq/permissions)。

## 使用 OAuth2

要配置此凭据，你需要：

* 一个 **Tenant ID**
* 一个 **Client ID**
* 一个 **Client Secret**，或证书
* 一个 **Access Level**

### 设置应用注册 <a id="set-up-the-app-registration"></a>

1. 打开 [Microsoft 应用注册门户](https://aka.ms/appregistrations)，选择 **New registration**。
2. 为你的应用输入一个 **Name**。
3. 在 **Supported account types** 中，多租户应用选 **Accounts in any organizational directory**，单租户应用选 **Accounts in this organizational directory only**。不要包含个人 Microsoft 账户：它们无法使用 Work IQ。
4. 在 **Redirect URI** 中选择 **Web**，并粘贴 n8n 凭据中的 **OAuth Redirect URL**。
5. 选择 **Register**。
6. 复制 **Application (client) ID**，填入 n8n 作为 **Client ID**。
7. 前往 **API permissions** > **Add a permission** > **APIs my organization uses**，搜索 **Work IQ**，并选择 **Delegated permissions**。
8. 选择你想要的访问级别对应的权限。参见 [Access level](#access-level)。
9. 选择 **Add permissions**。
10. 为你的租户选择 **Grant admin consent**。每个 Work IQ 权限都需要管理员同意。
11. 创建一个客户端机密，填入 n8n 作为 **Client Secret**。生成方法参见[生成客户端机密](/integrations/builtin/credentials/microsoft/#generate-a-client-secret)。要改用证书，参见[使用证书进行身份验证](/integrations/builtin/credentials/microsoft/#authenticate-with-a-certificate)。

如果 **APIs my organization uses** 中没有出现 **Work IQ**，说明你的租户中可能还没有 Work IQ 服务主体。参见 [Enable Work IQ](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/work-iq/enable-work-iq)。

### Tenant ID

输入你的 Microsoft Entra 租户 ID（GUID）或已验证的域名，例如 `contoso.onmicrosoft.com`。可以在 [Microsoft Entra 管理中心](https://entra.microsoft.com/)的 **Overview** 下找到它。

多租户应用注册保留默认值 `organizations`。单租户应用注册使用你的租户 ID 或域名。

### Access level <a id="access-level"></a>

**Access Level** 决定你登录时 n8n 申请哪些 Work IQ 权限：

| Access Level                  | 申请的权限                          | 智能体能做什么                             |
| ----------------------------- | ----------------------------------- | ------------------------------------------------- |
| **Agent Only**（默认）      | `WorkIQAgent.Ask`                   | 向 Work IQ 智能体提问。                     |
| **Agent Plus Direct Read**    | `WorkIQAgent.Ask` 和 `WorkIQ.Read` | 还能直接读取 Microsoft 365 数据。            |
| **Agent Plus Direct Changes** | `WorkIQAgent.Ask` 和 `WorkIQ.Act`  | 还能直接读取和更改 Microsoft 365 数据。 |

n8n 还会申请 `offline_access`，让凭据能够刷新 token。

应用注册需要对访问级别申请的每个权限都有管理员同意。缺一个，登录就会失败，报错 `AADSTS65001`。解决方法：把缺失的权限加到应用注册并授予管理员同意，或者选择更低的访问级别。

:::caution
**向 Work IQ 智能体提问并非只读操作**

Microsoft 在文档中说明，每个访问级别都会申请的 `WorkIQAgent.Ask` 包含对 Work IQ 智能体可访问的 Microsoft 365 资源的读写权限。
:::
