---
title: "用 Terraform 部署到 Azure"
description: "一份手把手的完整演练：使用 terraform-azurerm-n8n 模块在 Azure 上部署一个可用的 n8n 实例，从空文件夹到运行中的编辑器。"
---


一份手把手的完整演练：使用 terraform-azurerm-n8n 模块在 Azure 上部署一个可用的 n8n 实例，从空文件夹到运行中的编辑器。

使用官方 Terraform 模块在 Azure Kubernetes Service 上以队列模式部署 n8n。

[terraform-azurerm-n8n](https://github.com/n8n-io/terraform-azurerm-n8n) 是一个将 n8n 以队列模式部署到 Azure 的 Terraform 模块。它会开通运行 n8n 主（main）、webhook 和 worker pod 的 AKS 集群，并配套托管式 PostgreSQL（PostgreSQL Flexible Server）、Redis（Azure Managed Redis）以及用于二进制数据的 Azure Blob Storage。Application Gateway、Key Vault 和 Azure DNS 分别负责入口流量、证书和域名解析。

该模块自动化的部署包含相互独立的主、webhook 和 worker pod，各自拥有独立的自动扩缩容边界，由 n8n Solutions 团队维护。

:::caution
**预发布模块**

Azure 模块的 0.2.0 版本标记为 pre-release。模块尚未到 1.0，每个次版本（0.1、0.2 及之后）都是各自的破坏性变更边界，因此次版本之间可能出现破坏性变更。请按照本指南的做法固定模块版本。
:::

:::caution
**仅支持全新部署**

模块的 0.2.0 版本只支持全新部署，无法导入已有 n8n 安装的状态。你可以部署到一个已有的 AKS 集群（设置 `create_aks = false` 和 `existing_aks_cluster_name`），但模块无法接管一个正在运行的 n8n 部署。
:::

:::note
**功能可用性**

本模块部署的默认多主实例拓扑可用于：

* **自托管**：Enterprise

n8n Cloud 不提供该功能。

设置 `n8n_main_hpa_min_replicas = 1` 可改为运行单个主 pod，这样只需 Business 套餐许可证。这会选择单主实例队列模式，不需要 multiple-main 权限项。
:::

## 架构

模块在 AKS 上将 n8n 部署为三组相互独立的 pod：

* **主 pod**：处理编辑器 UI 和 REST API。
* **Webhook pod**：处理入站触发器。
* **Worker pod**：执行工作流。

AKS 集群有两个节点池。模块会将每组 pod 的数量在你所选规格的最小值与最大值之间扩缩（参见[选择起始规格](#选择起始规格)）。

状态数据存放在集群外的托管服务中：PostgreSQL Flexible Server 存工作流数据，Azure Managed Redis 服务于队列模式，私有的 Azure Blob Storage 存二进制数据。一个 Application Gateway（WAF\_v2）在集群前面承接入站流量，Key Vault 保存 TLS 证书，Azure DNS 区域托管你的域名。

模块会创建带角色分配的托管标识（managed identity），让 pod 能够访问 Azure 资源。

## 前置条件

* 一把 **n8n 许可证密钥**：默认多主实例拓扑需要企业版许可证；如果设置 `n8n_main_hpa_min_replicas = 1`，则只需 Business 许可证。
* **Terraform CLI 1.13 或更高版本**。参见[安装 Terraform](https://developer.hashicorp.com/terraform/tutorials/azure-get-started/install-cli)。
* **Azure CLI 2.50 或更高版本**，已用 `az login` 登录并指向你要部署的订阅。参见[安装 Azure CLI](https://learn.microsoft.com/cli/azure/install-azure-cli)。
* 该订阅中的**权限**，需能创建 AKS、PostgreSQL Flexible Server、Azure Managed Redis、Application Gateway、Key Vault、存储、Azure DNS 和虚拟网络资源，**并能创建角色分配**。示例会授予自己 Storage Blob Data Contributor 和 Key Vault Administrator，模块也会创建带角色分配的托管标识。订阅上的 Owner，或 Contributor 加 User Access Administrator，即可覆盖这些需求。
* 所选区域中足够的 **vCPU 配额**，要能容纳 AKS 节点池的最大规模（`small` 规格为：2 个池 × 最多 6 个节点 × `Standard_D2s_v5`），以及该区域的 Azure Managed Redis 容量。
* 一个**可以委托的域名**。你会创建一个 Azure DNS 区域，然后在注册商或上级 DNS 区域把它名称服务器添加为 NS 记录。
* 可选：**kubectl 1.30 或更高版本**，用于事后检查集群。

## 用法

本指南部署 `small` 规格。它不克隆仓库，而是引用 Terraform Registry 上发布的 [n8n-io/n8n/azurerm](https://registry.terraform.io/modules/n8n-io/n8n/azurerm/0.2.0) 模块，并固定在 v0.2.0。`terraform init` 会替你下载该模块。

你只需创建一个 `main.tf` 并填入你的域名和许可证密钥，然后依次运行 `terraform init`、`terraform plan` 和 `terraform apply`。apply 完成后再委托 DNS 区域。

## 第 1 步：创建项目文件夹

Terraform 在你运行它的文件夹里工作，所以先建一个空文件夹：

```bash
mkdir n8n-azure
cd n8n-azure
```

## 第 2 步：创建 `main.tf`

创建一个文件 `main.tf`。它把注册表中的 [small 示例](https://registry.terraform.io/modules/n8n-io/n8n/azurerm/0.2.0/examples/small)作为一个模块来引用，并固定在 v0.2.0。该示例打包了资源组、虚拟网络与子网、DNS 区域、Key Vault 证书以及 provider 配置，所以你要写的 Terraform 就这么多。

```hcl
variable "n8n_license_key" {
  type      = string
  sensitive = true
}

module "n8n" {
  source  = "n8n-io/n8n/azurerm//examples/small"
  version = "0.2.0"

  # The example creates this Azure DNS zone. n8n_domain must be the zone
  # name itself or a subdomain of it.
  public_dns_zone_name = "n8n.example.com"
  n8n_domain           = "n8n.example.com"
  n8n_license_key      = var.n8n_license_key

  # Applied to every resource, for cost tracking and ownership.
  common_tags = {
    Environment = "development"
    Owner       = "platform-team"
  }

  # location             = "swedencentral" # optional, defaults to eastus
  # friendly_name_prefix = "n8nsmall"      # optional, 2-12 lowercase letters or digits
}

output "n8n_url" {
  value = module.n8n.n8n_url
}

output "public_dns_zone_name_servers" {
  description = "Add these as NS records at your registrar or parent zone."
  value       = module.n8n.public_dns_zone_name_servers
}

output "kubectl_config_command" {
  description = "Writes the AKS context into your local kubeconfig."
  value       = module.n8n.kubectl_config_command
}

output "n8n_encryption_key" {
  description = "Back this up in a password manager. n8n emits it once."
  value       = module.n8n.n8n_encryption_key
  sensitive   = true
}
```

要部署更大的规格，把模块子路径改成 `examples/medium` 或 `examples/large`。它们接受相同的输入。参见[选择起始规格](#选择起始规格)。

## 第 3 步：设置你的取值

在 `main.tf` 中，把 `public_dns_zone_name` 和 `n8n_domain` 替换为你控制的域名。`common_tags` 按你组织的成本跟踪与归属约定设置。

然后用环境变量把订阅和许可证密钥交给 Terraform，这样两者都不会写进文件：

```bash
export ARM_SUBSCRIPTION_ID="$(az account show --query id -o tsv)"
export TF_VAR_n8n_license_key="<your-enterprise-license-key>"
```

:::note
**Business 许可证**

在模块块中加入 `n8n_main_hpa_min_replicas = 1`。这会选择单主实例队列模式，不需要 multiple-main 权限项。
:::

:::note
**二进制数据权限项**

默认情况下，模块把二进制数据存放在私有的 Azure Blob Storage 中，这需要许可证上单独的 `feat:binaryDataAz` 权限项。`small` 示例没有为此暴露开关。如果你的许可证缺少该项，请直接调用根模块并设置 `n8n_binary_data_storage_mode = "database"`。
:::

## 第 4 步：初始化 Terraform

```bash
terraform init
```

这一步会下载 n8n 模块（v0.2.0）以及 `azurerm`、`kubernetes`、`helm`、`kubectl`、`random` 和 `time` 这些 provider。

## 第 5 步：plan 与 apply

:::note
**首次 apply 前先检查你的区域**

Azure Managed Redis 容量、AKS 可用区支持和 vCPU 配额因区域和订阅而异。配额不足通常会在 apply 进行到 10 到 20 分钟时才失败。模块附带一个只读的预检脚本，会对照你自己的计划检查这三项。请把固定版本的脚本下载到项目文件夹，在 `terraform init` 之后在此处运行，因为它会在你调用它的文件夹里执行 `terraform plan`。它需要 `jq` 和 Azure CLI 2.75 或更高版本，并已登录且选中你的订阅。

```bash
curl -fsSLO https://raw.githubusercontent.com/n8n-io/terraform-azurerm-n8n/0.2.0/tests/scripts/preflight-region-check.sh
bash preflight-region-check.sh
```

Azure 没有提供 Managed Redis 的容量 API，所以脚本默认跳过该项检查，除非你加上 `--probe-redis`——它会创建一个一次性 Redis 集群、报告结果然后删除。这需要 5 到 10 分钟并按分钟计费。要更换区域，取消 `main.tf` 中 `location` 的注释并重新运行脚本。
:::

预览 Terraform 将要创建的内容：

```bash
terraform plan
```

检查计划无误后应用它。请在不会超时的会话里运行，因为中断的 apply 可能留下 Azure 资源：

```bash
terraform apply
```

开通大约需要 15 到 25 分钟。出现提示时输入 `yes`，或加上 `-auto-approve` 跳过确认。apply 之后请再留 5 到 10 分钟，等 Application Gateway 后端报告健康。

等待期间可以观察部署：配置 kubectl，然后查看 pod 和 Ingress。第一条命令会用 apply 产出的集群和资源组运行 `az aks get-credentials`，让 `kubectl` 指向新集群：

```bash
$(terraform output -raw kubectl_config_command)
kubectl -n n8n get pods
kubectl -n n8n get ingress
```

## 第 6 步：委托 DNS 区域

打印区域的名称服务器：

```bash
terraform output -json public_dns_zone_name_servers
```

在你的注册商处或上级 DNS 区域中，把它们添加为域名的 NS 记录。传播可能需要 5 到 60 分钟。可用以下命令检查：

```bash
dig +short n8n.example.com
```

当它返回 Application Gateway 的公网 IP 时，打开你的域名。n8n 会显示设置界面。输入你的邮箱、姓与名以及密码来创建所有者账号。完成或跳过问卷即可进入你的工作区。

:::caution
**自签名证书**

示例签发的是自签名证书，浏览器会显示证书警告，校验 TLS 的 webhook 调用方也会拒绝它。用于评估没问题。在接入真实流量之前，请换成公开受信任的证书：使用模块的 [`tls-letsencrypt`](https://github.com/n8n-io/terraform-azurerm-n8n/tree/0.2.0/modules/tls-letsencrypt) 子模块，或把你自己的证书导入 Key Vault。
:::

:::danger
**现在就保存你的加密密钥**

运行 `terraform output -raw n8n_encryption_key` 并把值存入密码管理器。n8n 只输出一次。一旦丢失，所有已存储的凭据都将无法读取。
:::

## 选择起始规格

模块附带三份规格示例。选一个作为起点，再在此基础上调整节点规格、pod 数量和数据库大小。这些是参考配置，不构成吞吐或成本承诺。拿不准就从 `small` 开始。

|                            | [small](https://registry.terraform.io/modules/n8n-io/n8n/azurerm/0.2.0/examples/small)（默认） | [medium](https://registry.terraform.io/modules/n8n-io/n8n/azurerm/0.2.0/examples/medium) | [large](https://registry.terraform.io/modules/n8n-io/n8n/azurerm/0.2.0/examples/large) |
| -------------------------- | ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| 目标规模                   | 评估与低流量                                                                                     | 持续的生产流量                                                                           | 高流量、连接密集型生产                                                                 |
| AKS VM 规格                | Standard\_D2s\_v5 (2 vCPU, 8 GB)                                                                 | Standard\_D8s\_v5 (8 vCPU, 32 GB)                                                        | Standard\_D16s\_v5 (16 vCPU, 64 GB)                                                    |
| 每池节点数（最小/最大）    | 2/6                                                                                              | 3/10                                                                                     | 5/20                                                                                   |
| 主 pod（最小/最大）        | 2/6                                                                                              | 3/16                                                                                     | 6/60                                                                                   |
| Webhook pod（最小/最大）   | 2/8                                                                                              | 4/24                                                                                     | 20/80                                                                                  |
| Worker pod（最小/最大）    | 1/10                                                                                             | 4/30                                                                                     | 20/160                                                                                 |
| Worker 并发                | 10                                                                                               | 20                                                                                       | 40                                                                                     |
| PostgreSQL Flexible Server | GP\_Standard\_D2s\_v3, 32 GB                                                                     | GP\_Standard\_D4s\_v3, 128 GB                                                            | GP\_Standard\_D8s\_v3, 512 GB, zone redundant                                          |
| Redis                      | Azure Managed Redis Balanced\_B0                                                                 | Balanced\_B5                                                                             | MemoryOptimized\_M20, HA                                                               |
| Blob 存储                  | LRS                                                                                              | ZRS                                                                                      | ZRS                                                                                    |
| 数据库连接池               | None                                                                                             | None                                                                                     | PgBouncer, 2 replicas                                                                  |
| Ingress                    | Application Gateway WAF\_v2, 2 fixed instances                                                   | WAF\_v2, autoscale 2–10                                                                  | WAF\_v2, autoscale 2–30                                                                |

AKS 有两个节点池，因此"每池节点数"适用于每个池。主要的成本驱动是 AKS 节点、Application Gateway WAF\_v2、PostgreSQL 和 Azure Managed Redis。apply 之前请查询你所在区域的 Azure 当前定价。

上生产前，请用有代表性的工作流做基准测试。工作流形态、载荷大小以及 Code 节点都可能让需求相差几个数量级。三份示例签发的都是自签名 TLS 证书（参见[委托 DNS 区域](#第-6-步委托-dns-区域)）。

## 保护你的状态文件

Terraform 会在你的文件夹里写入 `terraform.tfstate` 文件。它记录你的基础设施，并以明文存放密钥——包括 n8n 加密密钥、PostgreSQL 管理员密码和你的许可证密钥。把输出标记为 `sensitive` 只是让它们不显示在终端里，文件里依然是明文。

请遵守两条规则：

* 绝不把 `terraform.tfstate` 提交到版本控制。
* 只要不是快速试用，就用 Azure Storage 账户（支持状态锁定的 `azurerm` 后端）或 [HCP Terraform](https://developer.hashicorp.com/terraform/cloud-docs) 远程存放状态。远程状态给团队提供一个共享的事实来源，Azure Storage 还会静态加密。Azure Storage 不会自动备份状态，请在存储账户上启用 blob 版本控制和软删除。HCP Terraform 则会保留状态版本历史。

## 清理

要拆除本示例创建的全部资源，运行：

```bash
terraform destroy
```

出现提示时输入 `yes`，或加上 `-auto-approve`。干净的 destroy 约需 15 到 25 分钟。不要盲目重试卡住的 destroy：Application Gateway 和 AKS 入口控制器可能留下删除到一半的资源。恢复步骤请参见模块的 [destroy 与清理指南](https://github.com/n8n-io/terraform-azurerm-n8n/blob/0.2.0/docs/destroy-cleanup.md)。

`terraform destroy` 不会移除你在注册商处添加的 NS 记录。请事后手动删除，否则委托会一直指向已不再托管你区域的名称服务器。

示例自带便于拆除的默认设置：没有资源锁、Key Vault 未启用清除保护、PostgreSQL 没有删除锁。在把这套部署晋升为生产环境之前，请先审查这些设置。可加哪些保护，参见 [`examples/small`](https://github.com/n8n-io/terraform-azurerm-n8n/tree/0.2.0/examples/small) 的 README 和[删除安全指南](https://github.com/n8n-io/terraform-azurerm-n8n/blob/0.2.0/docs/deletion-safety.md)。

## 常见问题

### 能否把已有的 n8n 部署迁移到本模块？

暂不支持。0.2.0 版本只支持全新部署，包括部署到你已有的 AKS 集群（`create_aks = false` 加 `existing_aks_cluster_name`）。它无法导入已有 n8n 部署的状态。如果你还在评估 n8n 或尚未部署，现在用这个模块最合适。进展与路线图讨论请关注 [GitHub](https://github.com/n8n-io/terraform-azurerm-n8n)。

### 我使用 AWS 或 Google Cloud，能否采用这种基于 Terraform 的方式？

可以。[AWS](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/deploy-your-first-instance/)（EKS，[`n8n-io/n8n/aws`](https://registry.terraform.io/modules/n8n-io/n8n/aws/0.5.0)）和 Google Cloud（GKE，[`n8n-io/n8n/google`](https://registry.terraform.io/modules/n8n-io/n8n/google/0.2.0)）都有对应的姊妹模块。通用的自托管 Kubernetes 和 OpenShift 暂未覆盖。

### 我该选哪种规格？

从 `small`、`medium`、`large` 中选择。拿不准就从 `small` 开始，并参见[选择起始规格](#选择起始规格)。在运行中的部署上升规格需要规划，请先测试变更再应用到生产。

### 备份与灾难恢复呢？

模块会设置 PostgreSQL Flexible Server 的备份保留期（`pg_backup_retention_days`，7 到 35 天，默认 7），并可启用 Blob 软删除（`blob_delete_retention_days`，默认关闭）。完整的备份与灾难恢复操作手册暂未提供。

### 模块是否支持全部 n8n 环境变量与配置选项？

大部分支持。模块对它管理的设置（如数据库、队列、存储、许可证、域名）提供专门的输入。对于其他 n8n 环境变量，可在模块块中添加 `n8n_extra_env`。从 0.2.0 起，`small`、`medium`、`large` 三份示例都会透传该变量，并作用于每一个 main、webhook 和 worker 容器：

```hcl
n8n_extra_env = [
  { name = "GENERIC_TIMEZONE", value = "Europe/Berlin" },
]
```

模块会拒绝它自己管理的名称；也不要把密钥放进去，因为 Terraform 会把这些值以明文存进状态。如果两项途径都覆盖不了你需要的设置，请提交 [GitHub issue](https://github.com/n8n-io/terraform-azurerm-n8n/issues)。

## 支持

本模块开源，由 n8n Solutions 团队维护。报告缺陷或请求功能请用 [GitHub issues](https://github.com/n8n-io/terraform-azurerm-n8n/issues)。与模块无关的一般性 n8n 问题，请使用 [n8n 社区论坛](https://community.n8n.io/)。

## 相关资源

* [使用云提供商](/deploy/host-n8n/install-options/use-a-cloud-provider/)
* [部署到 Azure](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-azure/)
* [用 Terraform 部署到 AWS](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/deploy-your-first-instance/)
* [用 Terraform 部署到 Google Cloud](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-gcp-with-terraform/)
* [启用队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)

