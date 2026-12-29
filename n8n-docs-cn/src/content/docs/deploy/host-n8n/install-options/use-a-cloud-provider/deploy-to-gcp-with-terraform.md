---
title: "用 Terraform 部署到 Google Cloud"
description: "一份手把手的完整演练：使用 terraform-google-n8n 模块在 Google Cloud 上部署一个可用的 n8n 实例，从空文件夹到运行中的编辑器。"
---


一份手把手的完整演练：使用 terraform-google-n8n 模块在 Google Cloud 上部署一个可用的 n8n 实例，从空文件夹到运行中的编辑器。

使用官方 Terraform 模块在 Google Kubernetes Engine 上以队列模式部署 n8n。

[terraform-google-n8n](https://github.com/n8n-io/terraform-google-n8n) 是一个将 n8n 以队列模式部署到 Google Cloud 的 Terraform 模块。它会开通一个运行 n8n 主（main）、webhook 和 worker pod 的区域级 GKE 集群，并配套托管式 PostgreSQL（Cloud SQL）、Redis（Memorystore）以及用于二进制数据的 Cloud Storage。负载均衡器、Google 托管证书和 Cloud DNS 分别负责入口流量、TLS 和域名解析。

该模块自动化的部署包含相互独立的主、webhook 和 worker pod，各自拥有独立的自动扩缩容边界，由 n8n Solutions 团队维护。

:::caution
**预发布模块**

Google 模块的 0.2.0 版本标记为 pre-release，且未经过规模验证（尚未做负载测试）。版本之间可能出现破坏性变更，请按照本指南的做法固定模块版本。
:::

:::caution
**仅支持全新部署**

0.2.0 版本只支持全新部署，无法导入已有 n8n 安装的状态。你可以部署到一个已有的 GKE 集群（设置 `create_gke = false` 和 `existing_gke_cluster_name`），但模块无法接管一个正在运行的 n8n 部署。
:::

:::note
**功能可用性**

本模块部署的默认多主实例拓扑可用于：

* **自托管**：Enterprise

设置 `n8n_main_hpa_min_replicas = 1` 可改为运行单个主 pod，这样只需 Business 套餐许可证。这会选择单主实例队列模式，不需要 multiple-main 权限项。
:::

## 架构

模块在一个区域级 GKE 集群上将 n8n 部署为三组相互独立的 pod：

* **主 pod**：处理编辑器 UI 和 REST API。
* **Webhook pod**：处理入站触发器。
* **Worker pod**：执行工作流。

模块会将每组 pod 的数量在你所选规格的最小值与最大值之间扩缩（参见[选择起始规格](#选择起始规格)）。区域级集群横跨大约三个区域（zone），所以节点数是单区域区间乘以三。

状态数据存放在集群外的托管服务中：Cloud SQL for PostgreSQL 存工作流数据，Memorystore for Redis 服务于队列模式，Cloud Storage 存储桶存二进制数据。n8n 通过 HMAC 密钥访问存储桶。一个负载均衡器在集群前面承接入站流量，配合 Google 托管证书以及你 Cloud DNS 区域中的一条 DNS 记录。

模块会创建 VPC、GKE 集群、Cloud SQL 实例、Memorystore 实例、Cloud Storage 存储桶、负载均衡器、证书和 DNS 记录。

## 前置条件

* 一把 **n8n 许可证密钥**：默认多主实例拓扑需要企业版许可证；如果设置 `n8n_main_hpa_min_replicas = 1`，则只需 Business 许可证。
* **Terraform CLI 1.13 或更高版本**。参见[安装 Terraform](https://developer.hashicorp.com/terraform/tutorials/gcp-get-started/install-cli)。
* **Google Cloud CLI（`gcloud`）**。参见[安装 gcloud CLI](https://cloud.google.com/sdk/docs/install)。你还需要一次性安装 `kubectl` 和 `gke-gcloud-auth-plugin`，部署后用于读取 n8n 加密密钥。
* 一个**已启用结算的 Google Cloud 项目**，以及一个在该项目中拥有创建 GKE、Cloud SQL、Memorystore、Cloud Storage、Cloud DNS、负载均衡器、服务网络和 IAM 资源权限的身份。项目 Owner 即可覆盖这些需求。
* 项目上**启用所需的 API**：

  ```bash
  gcloud services enable \
    container.googleapis.com sqladmin.googleapis.com redis.googleapis.com \
    servicenetworking.googleapis.com compute.googleapis.com iam.googleapis.com \
    dns.googleapis.com certificatemanager.googleapis.com \
    --project=YOUR_PROJECT_ID
  ```
* **应用默认凭据（Application Default Credentials）**：运行 `gcloud auth application-default login`，或把 `GOOGLE_APPLICATION_CREDENTIALS` 指向一个密钥文件。
* 为该项目**关闭 `iam.disableServiceAccountKeyCreation` 组织政策**。n8n 在 Cloud Storage 上的二进制数据存储需要 HMAC 密钥，而该政策会阻止创建。请让组织或文件夹管理员为该项目停用它。这是首次 apply 失败最常见的原因。替代方案参见[设置你的取值](#第-3-步设置你的取值)。
* 一个域名对应的**已有 Cloud DNS 公共托管区域**，且域名已委托给它。你需要的是区域的资源名称（例如 `example-com`），而不是它的 DNS 名称。

:::note
**运行预检脚本**

模块附带一个只读的预检脚本，会在 apply 之前检查你的 API、IAM 权限和组织政策。脚本位于 [terraform-google-n8n](https://github.com/n8n-io/terraform-google-n8n/tree/0.2.0) 仓库中，请下载固定版本并在首次 apply 之前运行一次。它需要 `gcloud`、`curl` 和 `python3`，以及一个活跃的 gcloud 身份。如果你只配置了应用默认凭据，请先运行 `gcloud auth login` 或激活一个服务账号再运行。

```bash
curl -fsSLO https://raw.githubusercontent.com/n8n-io/terraform-google-n8n/0.2.0/scripts/preflight.sh
CHECK_CLOUD_DNS=true bash preflight.sh YOUR_PROJECT_ID
```

:::

## 本指南部署的内容

本指南使用 `terraform-google-n8n` 模块的 `small` 规格把 n8n 部署到 Google Cloud。它不克隆仓库，而是引用 Terraform Registry 上发布的 [n8n-io/n8n/google](https://registry.terraform.io/modules/n8n-io/n8n/google/0.2.0) 模块，并固定在 v0.2.0。`terraform init` 会替你下载该模块。

你只需创建一个 `main.tf`，设置 Google Cloud 项目、域名和 n8n 许可证密钥，然后依次运行 `terraform init`、`terraform plan` 和 `terraform apply`。

## 第 1 步：创建项目文件夹

```bash
mkdir n8n-gcp
cd n8n-gcp
```

## 第 2 步：创建 `main.tf`

创建一个文件 `main.tf`。它把注册表中的 [small 示例](https://registry.terraform.io/modules/n8n-io/n8n/google/0.2.0/examples/small)作为一个模块来引用，并固定在 v0.2.0。该示例打包了 provider 配置，而模块会创建 VPC、GKE 集群、Cloud SQL、Memorystore、Cloud Storage 存储桶、负载均衡器、Google 托管证书和 DNS 记录，所以你要写的 Terraform 就这么多。

```hcl
variable "n8n_license_key" {
  type      = string
  sensitive = true
}

# Teardown switches. They default to protected; see "Clean up" below.
variable "gke_deletion_protection" {
  type    = bool
  default = true
}

variable "postgres_deletion_protection" {
  type    = bool
  default = true
}

variable "gcs_force_destroy" {
  type    = bool
  default = false
}

module "n8n" {
  source  = "n8n-io/n8n/google//examples/small"
  version = "0.2.0"

  project_id          = "my-gcp-project"
  n8n_fqdn            = "n8n.example.com"
  cloud_dns_zone_name = "example-com" # the managed zone's resource name
  n8n_license_key     = var.n8n_license_key

  gke_deletion_protection      = var.gke_deletion_protection
  postgres_deletion_protection = var.postgres_deletion_protection
  gcs_force_destroy            = var.gcs_force_destroy

  # gcp_region           = "us-east4" # optional, defaults to us-east4
  # gcs_location         = "US"       # optional, keep near gcp_region (US, EU, ...)
  # friendly_name_prefix = "dev"      # optional, prefixes every resource name
}

output "n8n_url" {
  value = module.n8n.n8n_url
}

output "static_ip" {
  value = module.n8n.static_ip
}

output "kubectl_config_command" {
  value = module.n8n.kubectl_config_command
}
```

要部署更大的规格，把模块子路径改成 `examples/medium` 或 `examples/large`。它们接受相同的输入。参见[选择起始规格](#选择起始规格)。

## 第 3 步：设置你的取值

在 `main.tf` 中，把 `project_id`、`n8n_fqdn` 和 `cloud_dns_zone_name` 换成你自己的取值。`n8n_fqdn` 必须位于该 DNS 区域内。

然后用环境变量提供许可证密钥，让它不写进文件：

```bash
export TF_VAR_n8n_license_key="<your-enterprise-license-key>"
```

:::note
**Business 许可证**

在模块块中加入 `n8n_main_hpa_min_replicas = 1`。这会选择单主实例队列模式，不需要 multiple-main 权限项。
:::

:::caution
**如果无法关闭服务账号密钥组织政策**

如果你无法推动别人在体系外关闭 `iam.disableServiceAccountKeyCreation` 政策，而你的凭据又持有 `roles/orgpolicy.policyAdmin`（组织级或文件夹级角色），可以在模块块中添加 `manage_sa_key_org_policy = true`。模块随后会为该项目覆盖这项政策。这会覆盖一道安全护栏，所以必须征得安全团队同意后再做。管控严格的组织也可以自带 HMAC 密钥，参见模块 README。
:::

## 第 4 步：初始化 Terraform

```bash
terraform init
```

这一步会下载 n8n 模块（v0.2.0）以及 `google`、`google-beta`、`kubernetes`、`helm`、`kubectl`、`tls`、`random` 和 `time` 这些 provider。

## 第 5 步：plan 与 apply

预览 Terraform 将要创建的内容：

```bash
terraform plan
```

检查计划无误后应用它：

```bash
terraform apply
```

出现提示时输入 `yes`，或加上 `-auto-approve` 跳过确认。GKE 集群和 Cloud SQL 实例的创建耗时最长。apply 之后请再留 5 到 10 分钟给负载均衡器和 Google 托管证书。apply 刚结束时出现 `ERR_CONNECTION_CLOSED` 或证书错误属正常现象。

证书生效后，打开你的域名。n8n 会显示设置界面。输入你的邮箱、姓与名以及密码来创建所有者账号。完成或跳过问卷即可进入你的工作区。

等待期间可以检查证书状态：配置 kubectl，然后查看 pod 和证书：

```bash
$(terraform output -raw kubectl_config_command)
kubectl -n n8n get pods
kubectl -n n8n get managedcertificate
```

## 第 6 步：保存你的加密密钥

`small` 示例没有把加密密钥作为 Terraform 输出暴露出来，所以要从集群里读取：

```bash
kubectl -n n8n get secret n8n-enterprise-secrets \
  -o jsonpath='{.data.N8N_ENCRYPTION_KEY}' | base64 -d
```

:::danger
**现在就保存你的加密密钥**

把值存入密码管理器。一旦丢失，所有已存储的凭据都将无法读取。
:::

## 选择起始规格

模块附带三份规格示例。选一个作为起点，再在此基础上调整节点类型、pod 数量和数据库大小。这些规格在 GKE 上未经规模验证，请结合负载测试来调优。拿不准就从 `small` 开始。

|                                   | [small](https://registry.terraform.io/modules/n8n-io/n8n/google/0.2.0/examples/small)（默认） | [medium](https://registry.terraform.io/modules/n8n-io/n8n/google/0.2.0/examples/medium) | [large](https://registry.terraform.io/modules/n8n-io/n8n/google/0.2.0/examples/large) |
| --------------------------------- | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| 节点类型                          | e2-standard-4 (4 vCPU, 16 GB)                                                                   | e2-standard-8 (8 vCPU, 32 GB)                                                           | e2-standard-16 (16 vCPU, 64 GB)                                                        |
| 每区域节点数（最小/最大）         | 1/4                                                                                             | 2/5                                                                                     | 3/10                                                                                   |
| 总节点数（区域级，约 3 个 zone）  | 3 到 12                                                                                         | 6 到 15                                                                                 | 9 到 30                                                                                |
| 数据库                            | Cloud SQL db-g1-small (shared core), regional HA                                                | Cloud SQL db-custom-4-15360 (4 vCPU, 15 GB), regional HA                                 | Cloud SQL db-custom-8-30720 (8 vCPU, 30 GB), regional HA                               |
| 数据库存储                        | 50 GB                                                                                           | 100 GB                                                                                  | 250 GB                                                                                 |
| Redis                             | Memorystore Basic, 1 GB                                                                         | Memorystore Standard HA, 4 GB                                                           | Memorystore Standard HA, 8 GB                                                          |
| 主 pod（最小）                    | 2                                                                                               | 2                                                                                       | 3                                                                                      |
| Webhook pod（最小/最大）          | 2/50                                                                                            | 3/40                                                                                    | 5/80                                                                                   |
| Worker pod（最小/最大）           | 1/10                                                                                            | 2/30                                                                                    | 3/80                                                                                   |
| Worker 并发                       | 10                                                                                              | 15                                                                                      | 20                                                                                     |
| 执行并发上限                      | 100                                                                                             | 200                                                                                     | 400                                                                                    |

成本因区域和使用量而异。apply 之前请用 [Google Cloud 定价计算器](https://cloud.google.com/products/calculator)查询你所在区域的价格。

## 保护你的状态文件

Terraform 会在你的文件夹里写入 `terraform.tfstate` 文件。它记录你的基础设施，并以明文存放密钥——包括 n8n 加密密钥、数据库密码、Cloud Storage 的 HMAC 凭据和你的许可证密钥。把输出标记为 `sensitive` 只是让它们不显示在终端里，文件里依然是明文。

请遵守两条规则：

* 绝不把 `terraform.tfstate` 提交到版本控制。
* 只要不是快速试用，就用 Cloud Storage 存储桶（支持状态锁定的 `gcs` 后端）或 [HCP Terraform](https://developer.hashicorp.com/terraform/cloud-docs) 远程存放状态。远程状态给团队提供一个共享的事实来源，Cloud Storage 还会静态加密。

要用存储桶，请先在本配置之外创建它，并启用对象版本控制以便恢复较早的状态。然后在 `main.tf` 中添加一个含 `backend "gcs"` 块的 `terraform` 块，指向你的存储桶名称，再运行 `terraform init`。如果你已经用本地状态运行过 `terraform init`，请运行 `terraform init -migrate-state` 把它复制到存储桶。各项设置参见 [`gcs` 后端文档](https://developer.hashicorp.com/terraform/language/backend/gcs)。

## 清理

示例默认对 GKE 集群、Cloud SQL 实例和存储桶开启保护，因此直接运行 `terraform destroy` 会失败。Terraform 从状态中读取保护标志，所以先用一次 apply 关闭保护，再销毁：

```bash
terraform apply -auto-approve \
  -var gke_deletion_protection=false \
  -var postgres_deletion_protection=false \
  -var gcs_force_destroy=true

terraform destroy -auto-approve \
  -var gke_deletion_protection=false \
  -var postgres_deletion_protection=false \
  -var gcs_force_destroy=true
```

大多数 destroy 会在 10 到 20 分钟内完成。本示例不管理你的 Cloud DNS 区域，所以区域会保留，但模块创建的 A 记录会被移除。

如果 destroy 卡住，请参见模块的 [destroy 与清理指南](https://github.com/n8n-io/terraform-google-n8n/blob/0.2.0/docs/destroy-cleanup.md)。默认情况下，Private Service Access 连接是从状态中移除而不是删除，残留的 VPC peering 偶尔会阻止网络删除。

示例默认保留这些保护，是因为它把安全放在易于拆除之前。在把这套部署晋升为生产环境之前，还请审查 `postgres_backup_retained_backups` 和 `postgres_transaction_log_retention_days`。完整列表参见 [`examples/small`](https://github.com/n8n-io/terraform-google-n8n/tree/0.2.0/examples/small) 的 README。

## 常见问题

### 能否把已有的 n8n 部署迁移到本模块？

暂不支持。0.2.0 版本只支持全新部署，包括部署到你已有的 GKE 集群（`create_gke = false` 加 `existing_gke_cluster_name`）。它无法导入已有 n8n 部署的状态。如果你还在评估 n8n 或尚未部署，现在用这个模块最合适。路线图请见 GitHub 上的 [roadmap](https://github.com/n8n-io/terraform-google-n8n/blob/main/ROADMAP.md)。

### 我使用 AWS 或 Azure，能用它吗？

可以。[AWS](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/deploy-your-first-instance/)（EKS，[`n8n-io/n8n/aws`](https://registry.terraform.io/modules/n8n-io/n8n/aws/0.5.0)）和 [Azure](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-azure-with-terraform/)（AKS，[`n8n-io/n8n/azurerm`](https://registry.terraform.io/modules/n8n-io/n8n/azurerm/0.2.0)）都有对应的姊妹模块。通用的自托管 Kubernetes 和 OpenShift 暂未覆盖。

### 我的 DNS 不在 Cloud DNS 怎么办？

`small` 示例在 Cloud DNS 中管理 DNS 记录。对于 Cloudflare 或 GoDaddy DNS，模块提供 [`examples/cloudflare`](https://registry.terraform.io/modules/n8n-io/n8n/google/0.2.0/examples/cloudflare)（Let's Encrypt 证书）和 [`examples/godaddy`](https://registry.terraform.io/modules/n8n-io/n8n/google/0.2.0/examples/godaddy)。它们需要额外的 ACME 邮箱输入，且本页的步骤不覆盖它们。

### 我该选哪种规格？

从 `small`、`medium`、`large` 中选择。它们未经规模验证，请当作起点看待。拿不准就从 `small` 开始，并参见[选择起始规格](#选择起始规格)。在运行中的部署上升规格需要规划，请先测试变更再应用到生产。

### 备份与灾难恢复呢？

Cloud SQL 备份和按时间点恢复按 Cloud SQL 自身的默认设置运行。模块暴露了 `postgres_backup_retained_backups` 和 `postgres_transaction_log_retention_days` 供你调高。完整的备份与灾难恢复操作手册暂未提供。

### 模块是否支持全部 n8n 环境变量与配置选项？

大部分支持。模块对它管理的设置（如数据库、队列、存储、许可证、域名）提供专门的输入。对于其他 n8n 环境变量，可在模块块中添加 `n8n_extra_env`。从 0.2.0 起，`small`、`medium`、`large` 三份示例都会透传该变量，并作用于每一个 main、webhook 和 worker pod：

```hcl
n8n_extra_env = [
  { name = "GENERIC_TIMEZONE", value = "Europe/Berlin" },
]
```

模块会拒绝它自己管理的名称；也不要把密钥放进去，因为 Terraform 会把这些值以明文存进状态。如果两项途径都覆盖不了你需要的设置，请提交 [GitHub issue](https://github.com/n8n-io/terraform-google-n8n/issues)。

## 支持

本模块开源，由 n8n Solutions 团队维护。报告缺陷或请求功能请用 [GitHub issues](https://github.com/n8n-io/terraform-google-n8n/issues)。与模块无关的一般性 n8n 问题，请使用 [n8n 社区论坛](https://community.n8n.io/)。

## 相关资源

* [使用云提供商](/deploy/host-n8n/install-options/use-a-cloud-provider/)
* [Google Kubernetes Engine](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-google-kubernetes/)
* [Google Cloud Run](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-google-cloud-run/)
* [用 Terraform 部署到 AWS](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/deploy-your-first-instance/)
* [用 Terraform 部署到 Azure](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-azure-with-terraform/)
* [启用队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)

