---
title: "使用外部密钥存储"
description: "在 n8n 中使用外部密钥保险库。"
---


在 n8n 中使用外部密钥保险库。

:::note
**功能可用性**

外部密钥在以下套餐可用：

* **n8n Cloud：**企业版
* **自托管：**企业版
  :::

n8n 支持以下密钥提供方：1Password（通过 [Connect Server](https://developer.1password.com/docs/connect/get-started/)）、AWS Secrets Manager、Azure Key Vault、GCP Secrets Manager、HashiCorp Vault 和 Infisical。n8n 不支持 [HashiCorp Vault Secrets](https://developer.hashicorp.com/hcp/docs/vault-secrets)。

* 自 n8n 2.10.0 起，每个密钥提供方可以连接多个保险库（vault）。更早的版本每个提供方只支持一个保险库。
* 自 n8n 2.13.0 起，如果启用，项目编辑员可以在其项目内使用外部密钥，项目管理员还可以管理项目保险库。

存储在外部密钥存储中的密钥只在凭据字段中解析，不能在支持表达式的其他任何字段中使用。

你可以使用外部密钥存储来管理 n8n 的凭据[^1]。

n8n 把所有凭据加密后存入自己的数据库，并默认限制对它们的访问。借助外部密钥功能，你可以把敏感的凭据信息存放在外部保险库中，由 n8n 在需要时加载。这提供了额外一层安全保护，还让你能在同一个中心位置管理跨多个 [n8n 环境](/administer/use-source-control-and-environments/)使用的凭据。

## 全局保险库 <a id="global-vaults"></a>

默认情况下，密钥保险库是**全局的**：实例上的所有用户都可以在凭据中引用来自该保险库的密钥。

在个人项目中，只有实例所有者和管理员可以在凭据中使用来自全局保险库的密钥。

## 项目保险库 <a id="project-vaults"></a>

实例管理员可以把保险库共享给特定的[项目](/administer/manage-users-and-access/organize-work-in-projects/)。一旦把保险库指派给某个项目，就只有该项目的凭据能引用其中的密钥。你可以选择把保险库绑定到单个项目，或保持全局。

更改保险库作用范围的步骤：

1. 在 n8n 中，进入**实例设置** > **外部密钥**。
2. 找到要配置的保险库，选择**编辑**。
3. 在**共享**下选择以下之一：
   * **全局**：在整个 n8n 实例范围内共享该保险库，让实例上所有凭据都能引用这些密钥。
   * **项目**：把该保险库限制在特定项目内。选择一个项目后，只有该项目的凭据可以访问这些密钥。
4. **保存**你的配置。

## 把 n8n 连接到你的密钥存储 <a id="connect-n8n-to-your-secrets-store"></a>

:::note
**密钥取值**

n8n 只支持明文取值形式的密钥，不支持 JSON 对象。
:::

1. 在 n8n 中，进入**实例设置** > **外部密钥**。
2. 点击**添加密钥保险库**。
3. 为保险库输入一个唯一名称。在凭据中用 `{{ $secrets.<vault-name>... }}` 表达式引用该保险库时，它就是第一段。
4. 选择一个受支持的密钥提供方。
5. 输入该提供方所需的凭据。详情参考下面对应的小节。
6. **保存**你的配置。

只要保持该存储处于连接状态，你就可以在凭据中引用其中的密钥。

### 1Password <a id="id-1password"></a>

:::note
**需要 1Password Connect Server**

n8n 集成的是 [1Password Connect Server](https://developer.1password.com/docs/connect/get-started/)，一个供机器访问 1Password 的自托管 API。它不同于个人或团队的 1Password 账户。要使用该提供方，你必须先部署并运行一个 Connect Server。
:::

提供你的 **Connect Server URL** 和 **Access Token**。Connect Server URL 是你的服务器可访问的地址（例如 `http://localhost:8080`）。Access Token 是你为 Connect Server 集成创建的令牌。

n8n 会读取该令牌可访问的所有保险库和条目（item）。每个 1Password 条目会成为一个密钥，条目的各字段以属性形式访问。使用 `{{ $secrets.<vault-name>.<item-title>.<field-label> }}` 访问特定字段值。

### AWS Secrets Manager <a id="aws-secrets-manager"></a>

选择一种认证方式：

* **IAM 用户**：提供一个 IAM 用户的**访问密钥 ID**、**秘密访问密钥**和**区域**。
* **自动检测**：n8n 使用 AWS SDK 默认凭据提供方链，从 n8n 的运行环境中自动查找凭据（例如环境变量、共享凭据文件，或 EC2/ECS/EKS 实例角色）。如果 n8n 已经运行在具备 AWS 凭据的环境中，使用这种方式可以免去管理长期访问密钥。

无论选择哪种方式，底层 IAM 身份都必须拥有 `secretsmanager:ListSecrets`、`secretsmanager:BatchGetSecretValue` 和 `secretsmanager:GetSecretValue` 权限。

:::caution
**自动检测及其密钥范围限制**

n8n 不会为该保险库输入任何凭据，它会解析运行环境中可用的任意身份。这意味着在同一 n8n 实例上，所有以自动检测方式配置的保险库共用同一个 IAM 身份和同一组权限。你无法为不同的自动检测保险库分配不同的 IAM 范围（例如把一个保险库限制在某个项目的密钥、另一个限制在另一个项目的密钥）。

如果你需要按保险库、按项目或按团队界定密钥访问范围，请改用 IAM 用户：为每个保险库创建单独的 IAM 用户和访问密钥，并分别附加按 ARN 限定范围的策略（参见下文的受限 ARN 范围策略示例）。自动检测最适合单一的全局保险库，或所有共享该保险库的项目都应拥有相同 AWS 访问权限的部署。
:::

要让 n8n 访问你的 AWS Secrets Manager 中的所有密钥，可以给 IAM 用户附加以下策略：

```json
{
	"Version": "2012-10-17",
	"Statement": [
		{
			"Sid": "AccessAllSecrets",
			"Effect": "Allow",
			"Action": [
				"secretsmanager:ListSecrets",
				"secretsmanager:BatchGetSecretValue",
				"secretsmanager:GetResourcePolicy",
				"secretsmanager:GetSecretValue",
				"secretsmanager:DescribeSecret",
				"secretsmanager:ListSecretVersionIds"
			],
			"Resource": "*"
		}
	]
}
```

你也可以采用更严格的策略，只让 n8n 访问选定的特定 AWS Secrets Manager 密钥。你仍需允许针对所有资源的 `secretsmanager:ListSecrets` 和 `secretsmanager:BatchGetSecretValue` 权限。这些权限让 n8n 能检索按 ARN 限定范围的密钥，但不会提供对密钥值的访问。

接下来，你需要把 `secretsmanager:GetSecretValue` 权限的范围限定在你希望与 n8n 共享的那些密钥的 Amazon Resource Names（ARN）上。确保每个资源 ARN 中的区域和账户 ID 都正确。你可以在 AWS 控制台中查看密钥的 ARN 详情。

例如，以下 IAM 策略只允许访问你指定的 AWS 账户和区域中名称以 `n8n` 开头的密钥：

```json
{
	"Version": "2012-10-17",
	"Statement": [
		{
			"Sid": "ListingSecrets",
			"Effect": "Allow",
			"Action": [
				"secretsmanager:ListSecrets",
				"secretsmanager:BatchGetSecretValue"
			],
			"Resource": "*"
		},
		{
			"Sid": "RetrievingSecrets",
			"Effect": "Allow",
			"Action": [
				"secretsmanager:GetSecretValue",
				"secretsmanager:DescribeSecret"
			],
			"Resource": [
				"arn:aws:secretsmanager:us-west-2:123456789000:secret:n8n*"
			]
		}
	]
}
```

更多 IAM 权限策略示例，请查阅 [AWS 文档](https://docs.aws.amazon.com/secretsmanager/latest/userguide/auth-and-access_iam-policies.html#auth-and-access_examples_batch)。

### Azure Key Vault <a id="azure-key-vault"></a>

:::note
**功能可用性**

**Azure Cloud** 设置自 n8n 2.35.0 起可用。更早的版本只能连接 Azure Public Cloud。已有配置会继续使用 Azure Public Cloud，不受影响。
:::

提供你的**租户 ID**、**客户端 ID** 和**客户端密钥**。关于如何[注册 Microsoft Entra ID 应用并创建服务主体](https://learn.microsoft.com/en-us/entra/identity-platform/howto-create-service-principal-portal)，请参考 Azure 文档。n8n 只支持单行取值形式的密钥。

选择承载你的 Key Vault 的 **Azure Cloud** 环境。它会同时设定保险库 URL 和 Microsoft Entra 颁发机构主机：

| Azure Cloud                      | 保险库 URL 后缀           | Entra 颁发机构主机                         |
| -------------------------------- | ------------------------- | ------------------------------------------ |
| **Azure Public Cloud**（默认） | `vault.azure.net`         | `https://login.microsoftonline.com`        |
| **Azure US Government**          | `vault.usgovcloudapi.net` | `https://login.microsoftonline.us`         |
| **Azure China**                  | `vault.azure.cn`          | `https://login.partner.microsoftonline.cn` |
| **Custom**                       | 由你提供完整 URL          | 由你提供主机地址                       |

对于 **Azure Public Cloud**、**Azure US Government** 和 **Azure China**，请提供你的**保险库名称**。n8n 会用名称与所选云环境的后缀生成保险库 URL。

对于 **Custom**，请提供完整的**保险库 URL**（例如 `https://my-vault.vault.usgovcloudapi.net`），而不是保险库名称。你还可以设置可选的**颁发机构主机**（例如 `https://login.microsoftonline.us`），以便向另一个 Microsoft Entra 颁发机构认证。把**颁发机构主机**留空则使用默认值（`https://login.microsoftonline.com`）。**Custom** 适用于 Azure Stack 或经过代理的环境等部署。

### GCP Secrets Manager <a id="gcp-secrets-manager"></a>

提供一个至少拥有 `Secret Manager Secret Accessor` 和 `Secret Manager Secret Viewer` 角色的服务账户的**服务账户密钥**（JSON）。更多信息参考 Google 的[服务账户文档](https://cloud.google.com/iam/docs/service-account-overview)。

### HashiCorp Vault <a id="hashicorp-vault"></a>

提供你的保险库实例的 **Vault URL**，并选择你的**认证方式**，然后输入认证信息。可选：提供命名空间（namespace）。

* 请参考 HashiCorp 文档中对应你认证方式的说明：
  * [Token auth method](https://developer.hashicorp.com/vault/docs/auth/token)
  * [AppRole auth method](https://developer.hashicorp.com/vault/docs/auth/approle)
  * [Userpass auth method](https://developer.hashicorp.com/vault/docs/auth/userpass)
* 如果你使用 Vault 命名空间，可以输入 n8n 应连接的命名空间。关于 HashiCorp Vault 命名空间的更多信息，参考 [Vault Enterprise namespaces](https://developer.hashicorp.com/vault/docs/enterprise/namespaces)。

#### 手动配置 KV 挂载 <a id="manual-kv-mount-configuration"></a>

默认情况下，n8n 通过读取 `sys/mounts` 自动发现 KV 密钥引擎。如果你的 Vault 令牌无法访问 `sys/mounts`，可以改为手动指定 KV 引擎的挂载路径和版本：

* **KV 挂载路径**：你的 KV 密钥引擎的挂载路径（例如 `secret/`）。设置后，n8n 会跳过 `sys/mounts` 自动发现，直接使用该路径。留空则使用自动发现。
* **KV 版本**：KV 引擎版本（`v1` 或 `v2`）。默认为 `v2`。只在指定了 **KV 挂载路径**时生效。

你的 Vault 令牌仍然需要对 KV 路径本身的读取和列举权限。下面的示例展示了针对 `secret/` 上 KV v2 挂载的最小 Vault 策略：

```hcl
# Read and list secrets at the "secret/" KV v2 mount <a id="read-and-list-secrets-at-the-secret-kv-v2-mount"></a>
path "secret/data/*" {
  capabilities = ["read"]
}
path "secret/metadata/*" {
  capabilities = ["read", "list"]
}
```

对于 KV v1，只需要一条策略路径：

```hcl
# Read and list secrets at the "kv/" KV v1 mount <a id="read-and-list-secrets-at-the-kv-kv-v1-mount"></a>
path "kv/*" {
  capabilities = ["read", "list"]
}
```

### Infisical <a id="infisical"></a>

:::note
**功能可用性**

Infisical 密钥管理支持自 n8n 2.26.0 起可用。
:::

连接 Infisical 需要提供：

* **Site URL**：你的 Infisical 实例的基础 URL。默认为 `https://app.infisical.com`。只有在你自行托管 Infisical 时才需要修改。
* **Project ID**：要读取密钥的 Infisical 项目的 ID。
* **Environment**：环境标识（slug），例如 `dev`、`staging` 或 `prod`。
* **Secret Path**：项目中读取密钥的路径。默认为 `/`。
* **Authentication Method**：选择 **Universal Auth**（推荐）或 **Access Token**。

n8n 推荐 Universal Auth，它使用 Infisical 的[机器身份（Machine Identity）](https://infisical.com/docs/documentation/platform/identities/machine-identities)，令牌会在过期前自动刷新。

在 Infisical 中，为机器身份授予一个可以在目标项目中读取密钥的角色。内置的 **Viewer** 角色即可满足要求，你也可以创建一个自定义角色，在目标环境和密钥路径上授予 `secrets` 权限中的 **Read Value** 和 **Describe Secret**。参见 Infisical 的[项目角色文档](https://infisical.com/docs/documentation/platform/access-controls/role-based-access-controls)。

**Universal Auth**

提供：

* **Client ID**：机器身份的 Client ID。
* **Client Secret**：机器身份的 Client Secret。

在 Infisical 中，创建一个机器身份，按上述角色把它关联到项目，然后复制 Client ID 和 Client Secret。参见 Infisical 的 [Universal Auth 文档](https://infisical.com/docs/documentation/platform/identities/universal-auth)。


**Access Token**

提供：

* **Access Token**：在机器身份内部签发的令牌。

在 Infisical 中，创建一个机器身份，按上述角色把它关联到项目，然后点击 `Add Auth Method` 并选择 `Token Auth`。参见 Infisical 的 [Token auth 文档](https://infisical.com/docs/documentation/platform/identities/token-auth)。


## 在 n8n 凭据中使用密钥 <a id="use-secrets-in-n8n-credentials"></a>

要在 n8n 凭据中使用你存储中的密钥：

1. 创建一个新凭据，或打开已有凭据。
2. 在想使用密钥的字段上：
   1. 把鼠标悬停在该字段上。
   2. 选择**表达式**。
3. 在想使用密钥的字段中，输入引用密钥名称的表达式[^2]：

   ```js
   {{ $secrets.<vault-name>.<secret-name> }}
   ```

   `<vault-name>` 是你添加存储时输入的名称。把 `<secret-name>` 替换为该密钥在你的保险库中显示的名称。

## 配合 n8n 环境使用外部密钥 <a id="using-external-secrets-with-n8n-environments"></a>

n8n 的[源码管理与环境](/administer/use-source-control-and-environments/)功能让你可以创建由 Git 支撑的多个 n8n 环境。该功能不支持在不同实例中使用不同的凭据。你可以使用外部密钥保险库为不同环境提供不同的凭据：把每个 n8n 实例连接到不同的保险库或项目环境。

例如，你有两个 n8n 实例，一个用于开发、一个用于生产。在你的密钥提供方中，创建一个带两个环境（development 和 production）的项目。为密钥提供方的每个环境各生成一个令牌。用开发环境的令牌连接你的开发 n8n 实例，用生产环境的令牌连接你的生产 n8n 实例。

## 在项目中使用外部密钥 <a id="using-external-secrets-in-projects"></a>

你可以把保险库共享给某个项目，这样就只有该项目的凭据能引用其中的密钥。设置步骤参考[项目保险库](#project-vaults)。项目级保险库自 n8n 2.11.0 起可用。

### 为每个团队或客户命名密钥

当每个团队或客户对同一个服务拥有自己的取值时（例如各自的 Salesforce API 密钥），请给密钥采用一致的命名模式。这个模式能清楚表明一个密钥属于哪个项目：

```
customer_a_salesforce_api_key
customer_b_salesforce_api_key
```

在该团队或客户项目的凭据中引用密钥：

```js
{{ $secrets.<vault-name>.customer_a_salesforce_api_key }}
```

如需更严格的隔离，可以给每个项目单独的[项目保险库](#project-vaults)，而不是共享一个全局保险库。这样一个项目中的凭据就无法引用另一个项目的密钥。

### 项目角色的访问权限 <a id="access-for-project-roles"></a>

:::note
**功能可用性**

允许项目编辑员和项目管理员访问外部密钥的功能自 n8n 2.13.0 起可用。在 n8n 2.13.0 之前，在 [RBAC 项目](/administer/manage-users-and-access/set-permissions-and-roles-rbac/)中使用外部密钥要求项目成员中必须有[实例所有者或实例管理员](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-instance-roles/)。
:::

自 n8n 2.13.0 起，实例所有者和管理员可以授予[项目编辑员](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-project-roles/#project-editor)和[项目管理员](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-project-roles/#project-admin)访问外部密钥的权限。

启用方式：

1. 进入**实例设置** > **外部密钥**。
2. 开启**为项目角色启用外部密钥**。

启用后，**项目编辑员**可以：

* 查看与项目共享的可用外部密钥保险库（位于**项目** > **设置**）。
* 在凭据中使用项目保险库中的密钥。

**项目管理员**拥有同样的访问权限，此外还可以：

* 为项目创建新保险库（位于**项目** > **设置**）。
* 更新和删除指派给项目的保险库。

:::note
**全局保险库的访问**

在**实例设置** > **外部密钥**中创建的全局保险库会出现在**项目** > **设置**中，但对项目角色是只读的。只有实例管理员可以修改或删除全局保险库。
:::

### 自定义角色 <a id="custom-roles"></a>

如需更细粒度的访问控制，实例所有者和管理员可以创建[自定义项目角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-project-roles/)。进入**实例设置** > **角色** > **项目角色** > **创建角色**。在权限列表中配置：

* **密钥保险库**：控制保险库管理（查看、创建、编辑、删除和同步保险库）。
* **密钥**：控制该角色能否在凭据表达式中使用密钥。

这两项权限相互独立。例如，一个角色可能只需要**密钥**权限，就能在凭据中使用密钥而无需管理保险库。全部可用范围的完整列表参考[密钥保险库范围](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-project-roles/#secret-vault-scopes)。

## 故障排查 <a id="troubleshooting"></a>

### 密钥在生产环境中无法解析 <a id="secrets-dont-resolve-in-production"></a>

:::note
**功能可用性**

以项目编辑员或管理员身份（且[已启用密钥访问](#access-for-project-roles)）在自己的凭据中使用外部密钥，自 n8n 2.13.0 起可用。下面的限制只适用于更早的版本，或未开启该开关的情况。
:::

在 n8n 2.13.0 之前的版本（或**为项目角色启用外部密钥**关闭时），只有实例所有者和管理员能在运行时解析密钥。如果所有者或管理员给其他用户的凭据加入了密钥表达式，它在预览时可能看起来正常，但在生产中会失败。

这种情况下，请只在实例所有者或管理员拥有的凭据中使用外部密钥。

保护和共享凭据的其他方式参见[管理凭据](/administer/manage-credentials/)。

如果你使用 [terraform-aws-n8n](https://github.com/n8n-io/terraform-aws-n8n) 模块在 AWS 上部署 n8n，参见[在 AWS 上配置企业版功能](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/use-enterprise-features-on-aws/#外部密钥)了解如何授予对 AWS Secrets Manager 的免密钥访问。

## 相关资源

* [管理凭据](/administer/manage-credentials/)
* [安全地共享凭据](/administer/manage-credentials/share-credentials-securely/)
* [终端用户凭据](/administer/manage-credentials/end-user-credentials/)
* [凭据覆盖](/administer/manage-credentials/credential-overwrites/)
* [自动 OAuth 客户端注册](/administer/manage-credentials/automatic-oauth-client-registration/)

[^1]: 在 n8n 中，凭据存储用于连接特定应用和服务的认证信息。在用你的认证信息（用户名和密码、API 密钥、OAuth 密钥等）创建凭据之后，就可以使用相应的应用节点与服务交互。

[^2]: 在 n8n 中，表达式让你可以通过执行 JavaScript 代码来动态填充节点参数。你不必提供静态取值，而是可以使用 n8n 表达式语法，用来自先前节点、其他工作流或 n8n 环境的数据来定义取值。
