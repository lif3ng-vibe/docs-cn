---
title: "AWS 凭据"
---


AWS 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 AWS 的身份验证。

n8n 为 AWS 提供两种凭据类型：

* **AWS (IAM)**：使用访问密钥（Access Key ID 和 Secret Access Key）进行身份验证。
* **AWS (Assume Role)**：通过 AWS STS 担任（assume）一个 IAM 角色进行身份验证。n8n 在 `AssumeRole` 调用中使用的凭据可以手动填写，也可以从 n8n 运行的环境中自动读取。

如果你在 AWS 基础设施（EKS、ECS 或 EC2）上自托管 n8n，并希望避免在 n8n 中存储静态密钥，参见[使用 AWS 系统凭据](#using-aws-system-credentials-federated-authentication)。

## AWS (IAM) 凭据 <a id="aws-iam-credentials"></a>

这些凭据可用于以下节点的身份验证：

* [AWS Bedrock Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatawsbedrock/)
* [AWS Certificate Manager](/integrations/builtin/app-nodes/n8n-nodes-base-awscertificatemanager/)
* [AWS Cognito](/integrations/builtin/app-nodes/n8n-nodes-base-awscognito/)
* [AWS Comprehend](/integrations/builtin/app-nodes/n8n-nodes-base-awscomprehend/)
* [AWS DynamoDB](/integrations/builtin/app-nodes/n8n-nodes-base-awsdynamodb/)
* [AWS Elastic Load Balancing](/integrations/builtin/app-nodes/n8n-nodes-base-awselb/)
* [AWS IAM](/integrations/builtin/app-nodes/n8n-nodes-base-awsiam/)
* [AWS Lambda](/integrations/builtin/app-nodes/n8n-nodes-base-awslambda/)
* [AWS Rekognition](/integrations/builtin/app-nodes/n8n-nodes-base-awsrekognition/)
* [AWS S3](/integrations/builtin/app-nodes/n8n-nodes-base-awss3/)
* [AWS SES](/integrations/builtin/app-nodes/n8n-nodes-base-awsses/)
* [AWS SNS](/integrations/builtin/app-nodes/n8n-nodes-base-awssns/)
* [AWS SNS Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-awssnstrigger/)
* [AWS SQS](/integrations/builtin/app-nodes/n8n-nodes-base-awssqs/)
* [AWS Textract](/integrations/builtin/app-nodes/n8n-nodes-base-awstextract/)
* [AWS Transcribe](/integrations/builtin/app-nodes/n8n-nodes-base-awstranscribe/)
* [Embeddings AWS Bedrock](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-embeddingsawsbedrock/)

### 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API access key

### 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [AWS 的 Identity and Access Management 文档](https://docs.aws.amazon.com/IAM/latest/UserGuide/getting-started.html)。

### 使用 API access key <a id="using-api-access-key"></a>

要配置此凭据，你需要一个 [AWS](https://aws.amazon.com/) 账户，以及：

* 你的 AWS **Region**
* **Access Key ID**：创建访问密钥时生成。
* **Secret Access Key**：创建访问密钥时生成。

创建访问密钥并配置凭据：

1. 在你的 n8n 凭据中，选择你的 AWS **Region**。
2. 登录 [IAM console](https://console.aws.amazon.com/iam)。
3. 在右上角的导航栏中，选择你的用户名，然后选择 **Security credentials**。
4. 在 **Access keys** 部分，选择 **Create access key**。
5. 在 **Access key best practices & alternatives** 页面上，选择你的使用场景。如果没有提示你创建访问密钥，选择 **Other**。
6. 选择 **Next**。
7. 为访问密钥设置 **description** 标签值，方便识别，例如 `n8n integration`。
8. 选择 **Create access key**。
9. 显示 **Access Key ID** 和 **Secret Access Key**，并填入 n8n。
10. 要使用 **Temporary security credential**，请开启该选项并添加 **Session token**。使用临时安全凭据的更多信息参见 [AWS Temporary security credential 文档](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_temp.html)。
11. 如果你使用 [Amazon Virtual Private Cloud (VPC)](https://aws.amazon.com/vpc/) 托管 n8n，可以在你的 VPC 与部分应用之间建立连接。使用 **Custom Endpoints** 为该连接填入相关的自定义 endpoint。此设置适用于以下应用：

    * Rekognition
    * Lambda
    * SNS
    * SES
    * SQS
    * S3
    * SSM
    * Bedrock

    Bedrock 有两个 endpoint 字段：**Bedrock Endpoint**，用于列出可用模型；**Bedrock Runtime Endpoint**，供 [AWS Bedrock Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatawsbedrock/) 和 [Embeddings AWS Bedrock](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-embeddingsawsbedrock/) 节点进行推理。如果你通过 [VPC interface endpoint (PrivateLink)](https://docs.aws.amazon.com/bedrock/latest/userguide/vpc-interface-endpoints.html) 且未启用私有 DNS 来路由 Bedrock，则两者都要设置。

你也可以通过 AWS CLI 和 AWS API 生成访问密钥。使用这些方式生成访问密钥的操作说明参见 [AWS Managing Access Keys 文档](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_access-keys.html)。

## AWS (Assume Role) 凭据 <a id="aws-assume-role-credentials"></a>

这些凭据可通过担任 IAM 角色以增强安全性，用于以下节点的身份验证：

* [AWS Bedrock Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatawsbedrock/)
* [AWS Certificate Manager](/integrations/builtin/app-nodes/n8n-nodes-base-awscertificatemanager/)
* [AWS Cognito](/integrations/builtin/app-nodes/n8n-nodes-base-awscognito/)
* [AWS Comprehend](/integrations/builtin/app-nodes/n8n-nodes-base-awscomprehend/)
* [AWS DynamoDB](/integrations/builtin/app-nodes/n8n-nodes-base-awsdynamodb/)
* [AWS Elastic Load Balancing](/integrations/builtin/app-nodes/n8n-nodes-base-awselb/)
* [AWS IAM](/integrations/builtin/app-nodes/n8n-nodes-base-awsiam/)
* [AWS Lambda](/integrations/builtin/app-nodes/n8n-nodes-base-awslambda/)
* [AWS Rekognition](/integrations/builtin/app-nodes/n8n-nodes-base-awsrekognition/)
* [AWS S3](/integrations/builtin/app-nodes/n8n-nodes-base-awss3/)
* [AWS SES](/integrations/builtin/app-nodes/n8n-nodes-base-awsses/)
* [AWS SNS](/integrations/builtin/app-nodes/n8n-nodes-base-awssns/)
* [AWS SNS Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-awssnstrigger/)
* [AWS SQS](/integrations/builtin/app-nodes/n8n-nodes-base-awssqs/)
* [AWS Textract](/integrations/builtin/app-nodes/n8n-nodes-base-awstextract/)
* [AWS Transcribe](/integrations/builtin/app-nodes/n8n-nodes-base-awstranscribe/)
* [Embeddings AWS Bedrock](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-embeddingsawsbedrock/)

### 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Role Assumption

### 相关资源 <a id="related-resources"></a>

关于角色担任的更多信息，参见 [AWS 的 IAM Role 文档](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles.html) 和 [STS AssumeRole 文档](https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRole.html)。

### 理解 AWS 角色担任 <a id="understanding-aws-role-assumption"></a>

AWS Role Assumption 让你通过临时担任 IAM 角色来安全访问 AWS 资源，而无需使用长期有效的访问密钥。这符合 AWS 安全最佳实践，并带来：

* **跨账户访问**：访问不同 AWS 账户中的资源
* **更高的安全性**：使用会自动过期的临时凭据
* **最小权限原则**：只授予特定任务所需的权限
* **审计追踪**：更好地追踪谁访问了哪些资源

n8n 使用官方 AWS SDK 发起 STS `AssumeRole` 调用。它在为节点请求签名时请求新的临时凭据，因此你无需管理其过期时间。这与 AWS (IAM) 凭据中的 **Temporary security credential** 选项不同：那里填入的是 n8n 无法续期的静态 session token，token 过期后你必须重新填写。

### 设置 AWS Assume Role 凭据 <a id="setting-up-aws-assume-role-credentials"></a>

要配置此凭据，你需要：

#### 必填参数 <a id="required-parameters"></a>

* **Region**：调用 STS 服务以担任角色所在的 AWS 区域。n8n 会调用该区域的区域级 STS endpoint。包括 AWS China（`cn-*`）和 AWS GovCloud（`us-gov-*`）分区（自 n8n 2.29.0 起可用）。
* **Role ARN**：你要担任的 IAM 角色的 Amazon Resource Name（ARN），格式为 `arn:aws:iam::123456789012:role/MyRole`。该角色必须有信任策略，允许你的凭据担任它。
* **External ID**：角色的信任策略要求的一个唯一标识符，用于防止"混淆代理人"（confused deputy）问题。它应当是你生成的一个保密值，同时配置在角色的信任策略和此凭据中。请将该值视为敏感信息，不要分享给你不信任的其他 n8n 用户。
* **Role Session Name**：担任角色会话的名称（用于审计）。默认值为 `n8n-session`。该值会出现在 AWS CloudTrail 日志中，方便你识别会话。

#### STS 凭据（二选一）<a id="sts-credentials-choose-one-method"></a>

为 STS AssumeRole 调用提供凭据有两种方式：

**选项 1：使用系统凭据（推荐用于服务器部署）**

如果你的 n8n 服务器运行的环境中已有 AWS 身份，请开启 **Use System Credentials**。n8n 会自动发现用于 `AssumeRole` 调用的凭据，无需在 n8n 中存储静态密钥。n8n 按以下顺序尝试这些来源，并使用第一个返回凭据的来源：

1. 环境变量（`AWS_ACCESS_KEY_ID`、`AWS_SECRET_ACCESS_KEY`，可选 `AWS_SESSION_TOKEN`）
2. EKS IAM Roles for Service Accounts（IRSA）
3. EKS Pod Identity
4. ECS 或 Fargate 任务角色
5. EC2 实例配置文件

此选项需要你的 n8n 管理员将环境变量 `N8N_AWS_SYSTEM_CREDENTIALS_ACCESS_ENABLED` 设置为 `true` 来启用系统凭据访问。设置详情与安全注意事项参见[使用 AWS 系统凭据](#using-aws-system-credentials-federated-authentication)。

**选项 2：手动 STS 凭据**

如果系统凭据不可用，请手动提供以下内容：

* **STS Access Key ID**：有权限担任目标角色的 IAM 用户或角色的 Access Key ID。
* **STS Secret Access Key**：与 STS Access Key ID 对应的 Secret Access Key。
* **STS Session Token**（可选）：如果 STS 调用使用临时凭据，则为 session token。

#### 可选参数 <a id="optional-parameters"></a>

* **Custom Endpoints**：如果使用 Amazon VPC，可以为 AWS 服务指定自定义 endpoint：
  * Rekognition Endpoint
  * Lambda Endpoint
  * SNS Endpoint
  * SES Endpoint
  * SQS Endpoint
  * S3 Endpoint
  * SSM Endpoint
  * Bedrock Endpoint（用于列出可用模型）
  * Bedrock Runtime Endpoint（用于 Bedrock 推理，例如通过 [VPC interface endpoint (PrivateLink)](https://docs.aws.amazon.com/bedrock/latest/userguide/vpc-interface-endpoints.html)）

### 设置步骤 <a id="setup-steps"></a>

1. 在目标 AWS 账户中创建 IAM 角色。此信任策略适用于**选项 2：手动 STS 凭据**。如果你使用**选项 1：使用系统凭据**，`Principal` 就是 n8n 自身运行所用的角色。参见[系统凭据的信任策略](#trust-policy-for-system-credentials)。

   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Effect": "Allow",
         "Principal": {
           "AWS": "arn:aws:iam::SOURCE-ACCOUNT:root"
         },
         "Action": "sts:AssumeRole",
         "Condition": {
           "StringEquals": {
             "sts:ExternalId": "your-unique-external-id"
           }
         }
       }
     ]
   }

   ```
2. 在 n8n 中配置凭据。
   * 选择你的 AWS **Region**
   * 输入你创建的角色的 **Role ARN**
   * 设置一个唯一的 **External ID**（与信任策略中一致）
   * 选择你的 **STS credentials method**
   * 输入 **Role Session Name**（或使用默认值）
3. 使用内置测试功能**测试凭据**，验证角色担任是否正常。

### 安全最佳实践 <a id="security-best-practices"></a>

* 为每个凭据使用唯一的 External ID，防止未授权访问。
* 定期轮换用于角色担任的 STS 凭据。
* 对担任角色的凭据和目标角色都应用最小权限原则。
* 在共享实例上保持系统凭据访问关闭。参见[使用 AWS 系统凭据](#using-aws-system-credentials-federated-authentication)。

## 使用 AWS 系统凭据（联合身份验证）<a id="using-aws-system-credentials-federated-authentication"></a>

本节面向自托管 n8n 实例的管理员。

:::note
系统凭据访问仅适用于自托管的 n8n。n8n Cloud 上不可用。
:::

当 n8n 运行在 AWS 基础设施上时，基础设施本身就可以提供 AWS 身份。无需创建、存储或轮换访问密钥。这是在 EKS、ECS 和 EC2 上对工作负载进行身份验证的标准做法，安全团队通常也要求这样做（"零静态密钥"）。

n8n 通过官方 AWS SDK 凭据提供程序读取这些**系统凭据**，并在 **Use System Credentials** 开启时将其用作 **AWS (Assume Role)** 凭据的起始凭据。所有接受 AWS (Assume Role) 凭据的节点都适用，包括 AWS Bedrock AI 节点。

:::note
系统凭据始终只是角色担任的起点，绝不是 n8n 直接调用 AWS 所用的身份。你仍需填写 **Role ARN**，且该角色必须信任 n8n 运行所用的身份。

如果 n8n 运行所用的角色已拥有你的工作流所需的权限，就填入该角色自己的 ARN，并允许它担任自身。参见[系统凭据的信任策略](#trust-policy-for-system-credentials)。
:::

### 启用访问

系统凭据访问**默认关闭**。要启用它，请在每个 n8n 实例（main 和 worker）上设置以下环境变量：

```bash
N8N_AWS_SYSTEM_CREDENTIALS_ACCESS_ENABLED=true
```

:::caution
启用后，任何能创建 AWS (Assume Role) 凭据的 n8n 用户都可以把服务器自身的 AWS 身份作为角色担任的起点。只在你能信任所有可创建凭据用户的单租户自托管实例上启用此功能。

要限制工作流能以服务器身份做什么，请把服务器自身的 IAM 权限降到最低。理想情况下，只对工作流应使用的特定角色授予 `sts:AssumeRole`，且每个角色都由 External ID 保护。
:::

### 支持的凭据来源 <a id="supported-credential-sources"></a>

n8n 按以下顺序尝试这些来源，并使用第一个返回凭据的来源：

| 顺序 | 来源                                    | n8n 如何检测                                                               | 典型平台     |
| ----- | ----------------------------------------- | -------------------------------------------------------------------------------- | -------------------- |
| 1     | 环境变量                     | `AWS_ACCESS_KEY_ID` 和 `AWS_SECRET_ACCESS_KEY`（可选 `AWS_SESSION_TOKEN`） | 任意                  |
| 2     | EKS IAM Roles for Service Accounts (IRSA) | `AWS_ROLE_ARN` 和 `AWS_WEB_IDENTITY_TOKEN_FILE`                                 | Amazon EKS           |
| 3     | EKS Pod Identity                          | `AWS_CONTAINER_CREDENTIALS_FULL_URI`                                             | Amazon EKS           |
| 4     | ECS 或 Fargate 任务角色                  | `AWS_CONTAINER_CREDENTIALS_RELATIVE_URI`                                         | Amazon ECS / Fargate |
| 5     | EC2 实例配置文件                      | EC2 实例元数据服务 (IMDSv2)                                           | Amazon EC2           |

需要注意：

* 当你配置相应平台功能时，AWS 会自动注入来源 2 到 4 的检测变量。你无需自己设置。
* 如果你在容器上设置了 `AWS_ACCESS_KEY_ID` 和 `AWS_SECRET_ACCESS_KEY`，它们的优先级高于 IRSA、Pod Identity 和实例角色。想让联合身份来源生效，就把它们移除。
* n8n 在需要时才解析系统凭据，因此已轮换或短时效的来源凭据（例如 Kubernetes 自动轮换的 IRSA token）会被自动获取。
* 有意不支持从 `~/.aws` 读取 AWS CLI profile（`AWS_PROFILE`）。

#### 使用 IRSA 的 Amazon EKS

[IAM Roles for Service Accounts](https://docs.aws.amazon.com/eks/latest/userguide/iam-roles-for-service-accounts.html) 将 IAM 角色与运行 n8n 的 Kubernetes 服务账户关联起来。为服务账户添加角色 ARN 注解（`eks.amazonaws.com/role-arn`）。EKS 随后会把 `AWS_ROLE_ARN` 和 `AWS_WEB_IDENTITY_TOKEN_FILE` 注入 pod，n8n 再用该 token 与区域级 STS endpoint 交换。

#### 使用 Pod Identity 的 Amazon EKS

[EKS Pod Identity](https://docs.aws.amazon.com/eks/latest/userguide/pod-identities.html) 是比 IRSA 更新的替代方案。安装 Pod Identity Agent 插件，并在 n8n 服务账户与 IAM 角色之间创建 pod identity association。无需设置 OIDC provider。

#### Amazon ECS 和 Fargate

为 n8n 的任务定义分配一个[任务角色](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task-iam-roles.html)。

#### Amazon EC2

为运行 n8n 的实例挂载一个[实例配置文件](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_use_switch-role-ec2_instance-profiles.html)。n8n 使用 IMDSv2，因此禁用了 IMDSv1 的实例也能正常工作。

### 系统凭据的信任策略 <a id="trust-policy-for-system-credentials"></a>

你填入 **Role ARN** 的角色必须信任 n8n 运行所用的身份：IRSA 角色、Pod Identity 角色、ECS 任务角色或 EC2 实例角色。用该角色的 ARN 作为 `Principal`，而不是账户根用户。

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "AWS": "arn:aws:iam::123456789012:role/n8n-service-account-role"
      },
      "Action": "sts:AssumeRole",
      "Condition": {
        "StringEquals": {
          "sts:ExternalId": "your-unique-external-id"
        }
      }
    }
  ]
}
```

要找到用作 `Principal` 的 ARN，可在 n8n 容器或实例内部运行 `aws sts get-caller-identity`。

如果 n8n 运行所用的角色已拥有你的工作流所需的权限，就将同一角色用作 **Role ARN**，并按上文所示把它自己的 ARN 加入其信任策略。即使角色担任自身，AWS 也要求这样做。

n8n 运行所用的角色还需要对目标角色拥有 `sts:AssumeRole` 权限。请只对工作流应使用的特定角色授予该权限，而不是 `*`。

### AWS China 与 GovCloud

:::note
**自 n8n 2.29.0 起可用**。在更早的版本中，IRSA 在 AWS China 和 GovCloud 分区会失败，因为 n8n 调用的是全局 STS endpoint。
:::

系统凭据和角色担任在所有 AWS 分区都可用。n8n 会调用凭据所在区域的区域级 STS endpoint：AWS China（`cn-*`）中为 `sts.{region}.amazonaws.com.cn`，AWS GovCloud（`us-gov-*`）中为 `sts.us-gov-{east,west}-1.amazonaws.com`。

### 代理行为

如果你的实例使用 HTTP(S) 代理（`HTTPS_PROXY`、`HTTP_PROXY`、`NO_PROXY`），n8n 会通过该代理路由 STS 调用（web identity 交换和 `AssumeRole`）。对链路本地元数据服务（EC2 IMDS、ECS 和 Pod Identity endpoint）的请求始终直连，从不走代理。这些地址只能从主机本身访问。

### 相关环境变量

| 变量                                    | 默认值 | 用途                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `N8N_AWS_SYSTEM_CREDENTIALS_ACCESS_ENABLED` | `false` | 允许 AWS (Assume Role) 凭据上的 **Use System Credentials** 选项读取服务器的 AWS 身份。                                                                                                                                                                                                                                                                                                  |
| `N8N_AWS_SYSTEM_CREDENTIALS_SDK_SOURCES`    | `all`   | 过渡性配置，自 n8n 2.29.0 起可用。控制哪些系统凭据来源通过 AWS SDK 解析，而不是 n8n 的旧版解析器。可取 `all`、`none`，或 `environment`、`roleForServiceAccount`、`podIdentity`、`containerMetadata`、`instanceMetadata` 的逗号分隔子集。只有当升级后 AWS 身份验证出问题时才修改它。n8n 会在未来版本中移除此标志。 |
| `N8N_AWS_LEGACY_SIGNER`                     | `false` | 过渡性配置，自 n8n 2.30.0 起可用。设为 `true` 可改用旧版 `aws4` 签名器（而不是 AWS 的 Signature V4 实现）签署 AWS 请求。只在升级后 AWS 请求失败时作为回退手段使用。n8n 会在未来版本中移除此标志。                                                                                                                                                 |

### 故障排查

* **"Access to AWS system credentials disabled, contact your administrator."**：**Use System Credentials** 选项已开启，但服务器上的 `N8N_AWS_SYSTEM_CREDENTIALS_ACCESS_ENABLED` 未设置为 `true`。
* **用错了身份**：环境变量优先于 IRSA，IRSA 优先于 Pod Identity、ECS 和 EC2。容器中残留的 `AWS_ACCESS_KEY_ID` 是最常见的原因。参见[支持的凭据来源](#supported-credential-sources)。
* **在 EKS 上凭据测试失败**：检查服务账户注解（IRSA）或 pod identity association，并确认 pod 收到了注入的环境变量（`kubectl exec <pod-name> -- env | grep AWS`）。
* **调用 `sts:AssumeRole` 时出现 `AccessDenied`**：n8n 找到了系统凭据，但目标角色拒绝了它们。检查角色的信任策略是否写明了 n8n 运行所用的身份，以及 **External ID** 是否与策略中的条件一致。参见[系统凭据的信任策略](#trust-policy-for-system-credentials)。
