---
title: "用 Azure CLI 创建 SharePoint 应用注册"
---


为 n8n 的 Microsoft SharePoint 节点创建一个最小权限的 Microsoft Entra 应用注册，使用权限清单片段和可直接复制粘贴的 Azure CLI 命令。

本页带你从一个全新的 Microsoft 365 租户，一步步做到 [Microsoft SharePoint 节点](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftsharepoint/)可以用来登录的应用注册，全程使用 [Microsoft Entra Service Principal 凭据](/integrations/builtin/credentials/microsoftentraserviceprincipal/)。你将得到一份可粘贴的权限清单片段、一个可运行的脚本，以及大多数设置都会漏掉的逐站点授权。

本页面向批准并创建应用注册的管理员。如果你的安全团队会审查权限申请，他们需要看的就是清单片段和权限表。

Microsoft SharePoint 节点从版本 2 起支持仅应用访问。

## 开始之前

你需要：

* 安装好 [Azure CLI](https://learn.microsoft.com/en-us/cli/azure/install-azure-cli)，并用 `az login --tenant <your-tenant-id>` 登录。
* 一个可以创建应用注册并授予管理员同意的账户。授予管理员同意需要 Global Administrator 或 Privileged Role Administrator 角色。
* 工作流会用到的每个 SharePoint 站点的地址，例如 `https://contoso.sharepoint.com/sites/mysite`。

## 选择权限级别

三个选项都是 Microsoft Graph 的 **Application** 权限。同名的 Delegated 权限是不同的权限，不适用于仅应用访问。

| 权限                   | 应用能访问什么                                                 | 适用场景                                                                                                        |
| --------------------- | ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `Sites.Selected`      | 只访问你授予的站点，且每个站点用你指定的角色 | 默认选项。应用初始没有任何访问权，安全团队可以放心批准，无需批准整个租户。 |
| `Sites.Read.All`      | 租户中的所有站点，只读                          | 工作流要从很多站点读取，或者你需要节点的站点搜索                                                    |
| `Sites.ReadWrite.All` | 租户中的所有站点，读写                     | 工作流要写入很多站点，或者你需要节点的站点搜索                                                     |

使用 `Sites.Selected` 时，读写不是在清单里选的。应用注册只申请一个权限，你在[为应用授予站点访问权](#grant-the-app-access-to-a-site)时再逐站点决定读还是写。

站点搜索（节点 **Site** 字段上的 **From List** 选项）需要租户级的读取权限。使用 `Sites.Selected` 时，请把 **Site** 字段设为 **By URL** 或 **By ID**，两者都不需要搜索。

## 权限清单片段

把下面的内容保存为 `n8n-sharepoint-permissions.json`。它只向 Microsoft Graph 申请 `Sites.Selected`，别无其他：

**n8n-sharepoint-permissions.json**


```json
[
	{
		"resourceAppId": "00000003-0000-c000-000000000000",
		"resourceAccess": [
			{
				"id": "883ea226-0bf2-4a8f-9f9d-92c9162a727d",
				"type": "Role"
			}
		]
	}
]
```


如果要用租户级权限，替换那一个 `id` 值：

| 应用程序权限           | `id` 值                             | `type` |
| ---------------------- | -------------------------------------- | ------ |
| `Sites.Selected`       | `883ea226-0bf2-4a8f-9f9d-92c9162a727d` | `Role` |
| `Sites.Read.All`       | `332a536c-c7ef-4017-ab91-336970924f0d` | `Role` |
| `Sites.ReadWrite.All`  | `9492366f-7969-46a4-8d15-ed1a20078fff` | `Role` |

`resourceAppId` 是 Microsoft Graph。SharePoint 节点调用的是 Microsoft Graph，所以如果片段指向旧的 SharePoint Online API（`00000003-0000-0ff1-ce00-000000000000`），应用得不到节点能用的任何权限。`type` 始终是 `Role`：`Role` 表示应用程序权限，`Scope` 表示委托权限。

这个文件有两种用法：

* **Azure CLI**：把它作为 `--required-resource-accesses @n8n-sharepoint-permissions.json` 传入，下面的脚本就是这么做的。
* **Microsoft Entra 管理中心**：打开你的应用注册，选择 **Manifest**，把该数组粘贴为 `requiredResourceAccess` 的值。

## 用 Azure CLI 创建应用注册

在存放 `n8n-sharepoint-permissions.json` 的文件夹中运行这些命令。它们会创建应用注册和客户端机密，然后授予管理员同意——授予同意的同时也会创建应用的服务主体（service principal）：

```bash
# 只为当前租户创建应用注册，并带上已申请的权限
APP_ID=$(az ad app create \
	--display-name "n8n SharePoint" \
	--sign-in-audience AzureADMyOrg \
	--required-resource-accesses @n8n-sharepoint-permissions.json \
	--query appId --output tsv)

# 创建一个有效期一年的客户端机密，并输出一次
az ad app credential reset \
	--id "$APP_ID" \
	--display-name "n8n credential" \
	--years 1 \
	--query password --output tsv

# 授予管理员同意。这也会在租户中创建应用的服务主体
az ad app permission admin-consent --id "$APP_ID"

# 输出你要填进 n8n 的两个 ID
echo "Application (client) ID: $APP_ID"
echo "Directory (tenant) ID: $(az account show --query tenantId --output tsv)"
```

从第二条命令的输出中复制机密。Microsoft 只显示一次。

需要注意的几点：

* **在现有应用注册上，给 `az ad app credential reset` 加上 `--append`**：不加的话，该命令会删除应用上已有的机密和证书，所有使用它们的服务都会停止工作。
* **不要在授予同意之前运行 `az ad sp create`**：`az ad app permission admin-consent` 会自己创建服务主体。如果服务主体已存在，同意会失败，报 `Request_BadRequest`，消息为 “The `<application-client-id>` service principal name is already present for the tenant”。
* **管理员同意第一次运行时可能失败**：Microsoft Entra 需要几秒钟来复制新的应用注册。命令会报 `Directory_ObjectNotFound`，消息为 “Unable to read the company information from the directory”。稍等片刻再运行一次。
* **如果管理员同意一直失败，改为在门户中授予**：`az ad app permission admin-consent` 调用的是旧版 Azure 端点，并非对所有账户都有效。在 Microsoft Entra 管理中心打开应用注册的 **API permissions** 页面，选择 **Grant admin consent for `<your-tenant>`**。

## 为应用授予站点访问权 <a id="grant-the-app-access-to-a-site"></a>

如果你选择的是租户级权限，跳过本节。只有 `Sites.Selected` 的应用，在管理员逐站点授予访问权之前访问不了任何站点。Microsoft Entra 管理中心和 SharePoint 管理中心里都没有这一步的页面，所以设置时容易漏掉。没完成之前，每个操作都会报 403 错误。

只读工作流授予 `read`，上传文件或修改列表项的工作流授予 `write`。

你需要站点的 ID。按地址请求它：

```http
GET https://graph.microsoft.com/v1.0/sites/contoso.sharepoint.com:/sites/mysite
```

### PnP PowerShell

SharePoint 管理员可以使用 [PnP PowerShell](https://pnp.github.io/powershell/)。先连接到站点，然后给应用授予该站点的访问权：

```powershell
Connect-PnPOnline -Url "https://contoso.sharepoint.com/sites/mysite" -Interactive -ClientId <pnp-app-client-id>

Grant-PnPEntraIDAppSitePermission -AppId <application-client-id> -DisplayName "n8n SharePoint" -Permissions Write
```

`-Permissions` 可以取 `Read`、`Write`、`Manage` 或 `FullControl`。节点需要 `Read` 或 `Write`。

交互式登录需要 PnP PowerShell 自己的应用注册，由 `Register-PnPEntraIDAppForInteractiveLogin` 创建。把该应用的 client ID 作为 `-ClientId` 传入。

### Microsoft Graph

以具有 `Sites.FullControl.All` 权限的管理员身份，对每个站点发送一个请求：

```http
POST https://graph.microsoft.com/v1.0/sites/<site-id>/permissions
Content-Type: application/json

{
	"roles": ["write"],
	"grantedToIdentities": [
		{
			"application": {
				"id": "<application-client-id>",
				"displayName": "n8n SharePoint"
			}
		}
	]
}
```

可以用 [Graph Explorer](https://developer.microsoft.com/en-us/graph/graph-explorer) 发送该请求。先打开 **Modify permissions** 并对 `Sites.FullControl.All` 表示同意。该请求返回 403 意味着什么，参见[逐站点授予访问权](/integrations/builtin/credentials/microsoftentraserviceprincipal/#逐站点授予访问权-)。

### 为什么 Azure CLI 做不了这一步

对同一端点用 `az rest --method POST` 会返回 403，即使是 Global Administrator 也一样。Azure CLI 以它自己的 Microsoft 旗下应用登录，而那个应用没有 `Sites.FullControl.All`。在你自己的应用注册中对权限表示同意，不会改变 Azure CLI 的 token 携带的权限。请改用 PnP PowerShell 或 Graph Explorer。

## 在 n8n 中完成设置

1. 创建一个 **Microsoft Entra Service Principal** 凭据。输入 Directory (tenant) ID、Application (client) ID，以及脚本输出的客户端机密。证书选项和主权云的说明参见 [Microsoft Entra Service Principal 凭据](/integrations/builtin/credentials/microsoftentraserviceprincipal/)。
2. 在 Microsoft SharePoint 节点中，把 **Authentication** 设为 **Microsoft Entra Service Principal (App-Only)**，并选择该凭据。
3. 把 **Site** 字段设为 **By URL**，粘贴一个你已给应用授权的站点地址。
4. 运行节点。

从 n8n 2.40.0 起，凭据的连接测试只检查应用能否登录。缺失权限、缺失管理员同意或缺失逐站点授权都能通过测试，直到节点运行时才失败，并报 403 错误，指出该操作需要哪个权限。

## 相关资源

* [Microsoft Entra Service Principal 凭据](/integrations/builtin/credentials/microsoftentraserviceprincipal/)
* [Microsoft SharePoint 节点](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftsharepoint/)
* [Microsoft 凭据](/integrations/builtin/credentials/microsoft/)
* [Sites.Selected 概述](https://learn.microsoft.com/en-us/graph/permissions-selected-overview)
* [在站点上创建权限](https://learn.microsoft.com/en-us/graph/api/site-post-permissions)
* [Grant-PnPEntraIDAppSitePermission](https://pnp.github.io/powershell/cmdlets/Grant-PnPEntraIDAppSitePermission.html)
