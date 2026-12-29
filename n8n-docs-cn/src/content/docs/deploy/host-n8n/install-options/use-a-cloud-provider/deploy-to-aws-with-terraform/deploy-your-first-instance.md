---
title: "在 AWS 上部署你的第一个 n8n 实例"
description: "一份逐步 walkthrough：使用 terraform-aws-n8n 模块在 AWS 上部署一个可运行的 n8n 实例，从空文件夹到可访问的编辑器。"
---


一份逐步 walkthrough：使用 terraform-aws-n8n 模块在 AWS 上部署一个可运行的 n8n 实例，从空文件夹到可访问的编辑器。

本 walkthrough 使用 [terraform-aws-n8n](https://github.com/n8n-io/terraform-aws-n8n) 模块的 `small` 示例，带你用六步从空文件夹走到 AWS 上一个正在运行的 n8n 实例。你只需写一个文件 `main.tf`，然后运行 `terraform init`、`terraform plan` 和 `terraform apply`。

你不需要克隆任何仓库。示例以 [`n8n-io/n8n/aws`](https://registry.terraform.io/modules/n8n-io/n8n/aws/0.5.0) 的形式存放在 Terraform Registry 中，`terraform init` 会替你下载。示例打包了 VPC 和 provider 配置，因此本页的配置就是你要写的全部 Terraform。

从 `terraform apply` 到编辑器可访问，大约需要 30 分钟。

:::note
**功能可用性**

本模块部署的默认多主拓扑可在以下版本使用：

* **自托管**：企业版

n8n Cloud 上不可用。

如果你设置 `n8n_main_hpa_min_replicas = 1` 来运行单个 main pod，Business 许可证也可以。该模式带来的变化参见[在 AWS 上以高可用方式扩展和运行](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/scale-and-run-at-high-availability/)。
:::

## 前提条件

开始之前，确保你已具备：

* 已安装 [Terraform CLI 1.11 或更高版本](https://developer.hashicorp.com/terraform/tutorials/aws-get-started/install-cli)。
* 已安装 [AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html)，并配置了能创建 EKS、RDS、ElastiCache、IAM、VPC、KMS、S3、ACM 和 Route 53 资源的凭据。
* 一个父托管区位于 AWS Route 53 的域名。你需要托管区 ID。例如，要在 `n8n.example.com` 上运行 n8n，你需要 `example.com` 的托管区。
* 一个 n8n 企业版许可证密钥；如果你设置 `n8n_main_hpa_min_replicas = 1`，Business 许可证密钥即可。

## 第 1 步：创建项目文件夹

Terraform 在你运行它的文件夹中工作，所以先建一个空文件夹：

```bash
mkdir n8n-aws
cd n8n-aws
```

## 第 2 步：选择部署规模

terraform-aws-n8n 模块自带三个规模示例。本 walkthrough 部署 `small`，适合开发或小团队实例：

|                                  | small（默认）             | medium                 | large                    |
| -------------------------------- | ------------------------- | ---------------------- | ------------------------ |
| 目标规模                         | 开发或小团队              | 每天 \~5–15M 次执行    | 每天 \~50–60M+ 次执行    |
| 节点类型                         | t3.xlarge                 | m6i.2xlarge            | m7i.4xlarge              |
| 预估费用/月（按需）              | \~$440                    | \~$2,000               | \~$21,000+               |

包括 pod 数量、数据库规模和预留实例定价在内的完整对比，参见[使用 Terraform 部署到 AWS](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/)上的规模表。拿不准就从 `small` 开始：从 `small` 升到 `medium` 很直接，而升到 `large` 涉及基础设施变更。

要改为部署更大的档位，把 `main.tf` 中模块的 `source` 指向对应示例的子路径。[`examples/medium`](https://registry.terraform.io/modules/n8n-io/n8n/aws/0.5.0/examples/medium) 的输入与 `small` 相同，[`examples/large`](https://registry.terraform.io/modules/n8n-io/n8n/aws/0.5.0/examples/large) 则额外要求 `certificate_arn` 和 `aurora_instance_class`。

## 第 3 步：创建 `main.tf`

在项目文件夹中创建一个文件 `main.tf`。它把 Registry 上的 [small 示例](https://registry.terraform.io/modules/n8n-io/n8n/aws/0.5.0/examples/small)作为模块引用，并钉在 0.5.0：

**main.tf**


```hcl
variable "n8n_license_key" {
  type      = string
  sensitive = true
}

module "n8n" {
  source  = "n8n-io/n8n/aws//examples/small"
  version = "0.5.0"

  n8n_domain      = "n8n.example.com"
  route53_zone_id = "<hosted-zone-id>"
  n8n_license_key = var.n8n_license_key

  # 应用到每个资源，用于成本跟踪和归属。
  tags = {
    Environment = "development"
    Owner       = "platform-team"
  }

  # aws_region   = "eu-west-1"   # 可选，默认为 us-east-1
  # cluster_name = "n8n-cluster" # 可选，不超过 14 个字符
}

output "n8n_url" {
  description = "The URL to open once the load balancer finishes provisioning."
  value       = module.n8n.n8n_url
}

output "n8n_encryption_key" {
  description = "Back this up in a password manager. n8n emits it once."
  value       = module.n8n.n8n_encryption_key
  sensitive   = true
}
```


`cluster_name` 不能超过 14 个字符。模块会推导出形如 `<cluster-name>-redis` 的 ElastiCache 集群 ID，而 AWS 把这类 ID 限制在 20 个字符以内。

## 第 4 步：填写你的值

在 `main.tf` 中替换：

* `n8n_domain` 为你想运行 n8n 的域名。
* `route53_zone_id` 为该域名父托管区的托管区 ID。
* `tags` 为你的组织用于成本跟踪和归属的标签。

然后把许可证密钥作为环境变量提供，让它不进入文件：

```bash
export TF_VAR_n8n_license_key="<your-license-key>"
```

## 第 5 步：初始化 Terraform

```bash
terraform init
```

这一步会下载 n8n 模块、VPC 模块以及 `aws`、`kubernetes` 和 `helm` provider。

## 第 6 步：规划并应用

预览 Terraform 将创建的内容：

```bash
terraform plan
```

审阅计划，然后应用：

```bash
terraform apply
```

提示时输入 `yes`，或加上 `-auto-approve` 跳过确认。搭建过程大约需要 20 到 25 分钟，之后负载均衡器还需约五分钟才能变得可访问。

完成后，打开 `n8n_url` 输出中的 URL：

```bash
terraform output -raw n8n_url
```

n8n 会显示设置界面。输入你的邮箱、姓和名以及密码来创建所有者账户。完成或跳过问卷即可进入你的工作区。

:::danger
**现在就保存你的加密密钥**

n8n 只生成一次加密密钥。没有它，所有已存储的凭据都会变得不可读，而且没有人能帮你找回。在继续下一步之前，运行 `terraform output -raw n8n_encryption_key` 并把值存入密码管理器。
:::

## 保护你的 Terraform state 文件

Terraform 会在你的项目文件夹中写入一个 `terraform.tfstate` 文件。它记录你的基础设施，并以明文存放密钥：n8n 加密密钥、数据库密码和你的许可证密钥。把输出标记为 `sensitive` 只是让它在终端里隐藏，并不会让它从 state 文件中消失。

遵守两条规则：

* 绝不把 `terraform.tfstate` 提交到版本控制。
* 只要不是快速试用，就把 state 远程存放在 HCP Terraform 或一个配置了加密、版本控制、state 锁定和严格访问控制的 S3 bucket 中。

## 清理

要销毁这个示例创建的所有内容：

```bash
terraform destroy
```

提示时输入 `yes`，或加上 `-auto-approve`。

`small` 示例自带便于销毁的默认值，让 `terraform destroy` 能干净地执行：RDS 实例跳过最终快照，S3 bucket 会强制销毁。在把这套配置推向生产之前请重新审视它们。生产取值参见[维护与销毁 AWS 部署](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/maintain-and-tear-down/)，并注意模块会在 destroy 之后七天调度删除其 KMS 密钥，这会阻断从任何保留快照恢复。

## 相关资源

你的实例正在运行模块的默认配置。接下来：

* [在 AWS 上以高可用方式扩展和运行](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/scale-and-run-at-high-availability/)：调整多主、worker 自动伸缩和 Redis 高可用。
* [在 AWS 上配置企业版功能](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/use-enterprise-features-on-aws/)：接入 S3 执行数据、Prometheus 指标、OpenTelemetry 追踪、日志流和外部密钥。
* [自定义 AWS 基础设施](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/customize-the-infrastructure/)：让模块指向你已在运行的 VPC、数据库、缓存或集群、拆分入口，或使用自定义 n8n 镜像。
