---
title: "使用 Terraform 部署到 AWS"
description: "使用官方 Terraform 模块在 AWS 上部署生产级、高可用的 n8n 实例。"
---


使用官方 Terraform 模块在 AWS 上部署生产级、高可用的 n8n 实例。

[terraform-aws-n8n](https://github.com/n8n-io/terraform-aws-n8n) 是一个 Terraform 模块，把生产级的多主（multi-main）n8n 实例部署到 AWS。它会搭建一个运行 n8n Helm chart 的 Amazon EKS 集群，并配套托管式 PostgreSQL（RDS）、Redis（ElastiCache）以及用于共享文件存储的 S3。

这与 n8n 在别处介绍的[手动 Kubernetes 搭建](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws/)不同：那份指南带你逐个编写单个 n8n 实例的手写清单。本模块自动完成高可用、可自动伸缩的部署，由 n8n Solutions 团队独立维护。

:::caution
**预发布模块**

`terraform-aws-n8n` 处于预发布阶段。在模块达到首个稳定（1.0）版本之前，可能发生破坏性变更。
:::

:::note
**功能可用性**

本模块部署的默认多主拓扑可在以下版本使用：

* **自托管**：企业版

设置 `n8n_main_hpa_min_replicas = 1` 则改为运行单个 main pod，只需要 Business 套餐许可证。在该模式下，main pod 的自动伸缩上限被强制为 1，升级使用 `Recreate` 策略。升级和维护期间，编辑器、REST API 和定时触发器会出现停机。
:::

## 架构

用户和入站 webhook 先到达一个 Application Load Balancer，它位于 EKS 集群之前。在集群内部，n8n Helm chart 运行三个独立的 Deployment：

* **Main pod**：负责 leader 选举、编辑器 UI 和 REST API。
* **Webhook 处理器 pod**：处理入站触发器。
* **Worker pod**：运行工作流执行，并使用 [KEDA](https://keda.sh/) 按 Redis 队列深度伸缩。

状态保存在集群外的托管服务中：RDS PostgreSQL 存工作流数据，ElastiCache Redis 用于 leader 选举和 worker 队列，S3 存二进制数据。TLS 证书由 AWS Certificate Manager（ACM）为负载均衡器签发。

AWS 通过 EKS Pod Identity 向 pod 授予权限（涵盖 Load Balancer Controller、Cluster Autoscaler、EBS CSI 驱动以及 n8n 自己的 S3 访问）。

## 前提条件

* 一个 **n8n 许可证密钥**：默认多主拓扑需要企业版许可证；如果你设置 `n8n_main_hpa_min_replicas = 1`，Business 许可证即可。
* 一个**现成的 VPC**，带有为 EKS 和 ALB 用途打好标签的公有和私有子网。该模块不会创建 VPC。参见[自定义 AWS 基础设施](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/customize-the-infrastructure/)。
* **Terraform CLI 1.11 或更高版本**，并配置好 `aws`、`kubernetes` 和 `helm` provider。
* 一个 DNS 方案：要么提供一个 Route 53 托管区（`route53_zone_id`），让模块自行签发 ACM 证书并管理 DNS 记录；要么提供来自其他提供商的已通过验证的证书（`certificate_arn`）。

## 模块的最小配置

以下配置展示了 `terraform-aws-n8n` 模块在 AWS 上部署 n8n 所需的最小输入集。想看从空文件夹到运行实例的逐步 walkthrough，参见[在 AWS 上部署你的第一个 n8n 实例](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/deploy-your-first-instance/)。

```hcl
module "n8n" {
  source  = "n8n-io/n8n/aws"
  version = "~> 0.5.0"

  aws_region      = "us-east-1"
  cluster_name    = "n8n-cluster"
  n8n_domain      = "n8n.example.com"
  n8n_license_key = var.n8n_license_key

  # 自带 VPC。
  vpc_id          = module.vpc.vpc_id
  private_subnets = module.vpc.private_subnets
  public_subnets  = module.vpc.public_subnets
  vpc_cidr_block  = module.vpc.vpc_cidr_block

  # EKS 节点组的自动伸缩边界。node_min 个节点始终计费。
  node_min = 3
  node_max = 6

  # DNS 和 TLS 二选一，只设置其中一个。
  route53_zone_id = "Z0123456789ABCDEFGHIJ"
  # certificate_arn = aws_acm_certificate_validation.n8n.certificate_arn
}
```

`n8n_license_key` 这类敏感值请从密钥管理服务传入，并把 Terraform state 存放在加密且受访问控制的后端中，因为模块会把密钥写入 Helm release。绝不要把密钥硬编码到会提交进版本控制的 `.tfvars` 文件里。

## 选择初始规模

模块自带三个规模示例。任选一个作为起点，再从那里调整节点类型、数量和数据库规模。

|                                  | [small](https://github.com/n8n-io/terraform-aws-n8n/tree/main/examples/small)（默认） | [medium](https://github.com/n8n-io/terraform-aws-n8n/tree/main/examples/medium) | [large](https://github.com/n8n-io/terraform-aws-n8n/tree/main/examples/large) |
| -------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| 目标规模                         | 开发或小团队                                                                            | 每天 \~5-15M 次执行                                                             | 每天 \~50-60M+ 次执行                                                         |
| 节点类型                         | t3.xlarge                                                                               | m6i.2xlarge                                                                     | m7i.4xlarge                                                                   |
| 节点数（最小/最大）              | 3/6                                                                                     | 5/15                                                                            | 10/50                                                                         |
| 数据库                           | RDS db.t3.small                                                                         | RDS db.m6g.2xlarge                                                              | Aurora PostgreSQL I/O-Optimized                                               |
| Redis                            | cache.t3.medium                                                                         | cache.r6g.large                                                                 | cache.r6g.large                                                               |
| 预估费用/月（按需）              | \~$440                                                                                  | \~$2,000                                                                        | \~$21,000+                                                                    |

另外还有两种拓扑变体以示例形式提供：[split-ingress](https://github.com/n8n-io/terraform-aws-n8n/tree/main/examples/split-ingress)（参见[自定义 AWS 基础设施](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/customize-the-infrastructure/#客户自管入口)）和 [worker-pools](https://github.com/n8n-io/terraform-aws-n8n/tree/main/examples/worker-pools)——一个以 alpha 功能运行独立标签化 worker 池的 n8n 特性。

## 支持

本模块开源，由 n8n Solutions 团队维护，独立于 n8n 的企业版支持体系。缺陷报告和功能请求请提交到 [GitHub issues](https://github.com/n8n-io/terraform-aws-n8n/issues)；维护者以尽力而为的方式处理，不提供 SLA。与模块无关的一般性 n8n 问题请使用 [n8n 社区论坛](https://community.n8n.io/)。

## 本节内容

* [在 AWS 上部署你的第一个 n8n 实例](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/deploy-your-first-instance/)：从空文件夹到运行实例的逐步 walkthrough。
* [在 AWS 上以高可用方式扩展和运行](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/scale-and-run-at-high-availability/)：配置多主、worker 自动伸缩和 Redis 高可用。
* [在 AWS 上配置企业版功能](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/use-enterprise-features-on-aws/)：接入 S3 执行数据、Prometheus 指标、OpenTelemetry 追踪、日志流和外部密钥。
* [自定义 AWS 基础设施](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/customize-the-infrastructure/)：自带 VPC、数据库、缓存或集群、拆分入口，或使用自定义 n8n 镜像。
* [维护与销毁 AWS 部署](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/maintain-and-tear-down/)：管理加密密钥、验证数据库 TLS，以及配置删除保护。

## 相关资源

* [使用云服务商](/deploy/host-n8n/install-options/use-a-cloud-provider/)
* [部署到 AWS](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws/)
* [DigitalOcean](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-digital-ocean/)
* [Heroku](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-heroku/)
* [Hetzner Cloud](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-hetzner/)
* [Azure](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-azure/)
* [Google Cloud Run](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-google-cloud-run/)
* [Google Kubernetes Engine](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-google-kubernetes/)
* [OpenShift Local（CRC）](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-openshift-local-crc/)
* [使用 Docker Compose](/deploy/host-n8n/install-options/use-a-cloud-provider/use-docker-compose/)
* [启用队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)
