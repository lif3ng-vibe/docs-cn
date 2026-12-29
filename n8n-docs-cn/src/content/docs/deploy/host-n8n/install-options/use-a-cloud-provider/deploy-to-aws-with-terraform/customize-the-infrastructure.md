---
title: "自定义 AWS 基础设施"
description: "在 terraform-aws-n8n 模块中自带 VPC、数据库、缓存或集群、拆分入口，或使用自定义 n8n 镜像。"
---


在 terraform-aws-n8n 模块中自带 VPC、数据库、缓存或集群、拆分入口，或使用自定义 n8n 镜像。

[terraform-aws-n8n](https://github.com/n8n-io/terraform-aws-n8n) 模块既可以搭建部署的每一层，也可以指向你已经在运行的基础设施。本页介绍主要的定制点：让模块指向现有基础设施、拆分入口流量，以及使用自定义 n8n 镜像。

## 客户自管基础设施

模块能搭建的每一层都可以改为指向你已经在运行的基础设施。每一层遵循相同的模式：一个 `create_<x>` 布尔值（默认 `true`），用于阻止模块搭建该层；另有若干仅在设为 `false` 时才必填的引用输入。

| 层                                                                                       | 开关                                                                                     | 引用输入                                                                                                              |
| ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| RDS PostgreSQL                                                                           | `create_database`                                                                        | `db_host`、`db_password`（或 `db_password_secret_ref`）                                                               |
| EKS 集群与节点组                                                                         | `create_eks`                                                                             | `existing_eks_cluster_name`、`existing_eks_cluster_prerequisites_confirmed`                                           |
| ElastiCache Redis                                                                        | `create_elasticache`                                                                     | `redis_host`、`redis_port`、`redis_auth_token`（或 `redis_auth_token_secret_ref`）、`redis_transit_encryption_enabled` |
| S3 bucket                                                                                | `create_s3_bucket`                                                                       | `existing_s3_bucket_name`                                                                                             |
| RDS KMS 密钥                                                                             | `create_db_kms_key`                                                                      | `db_kms_key_arn`                                                                                                      |
| S3 KMS 密钥                                                                              | `create_s3_kms_key`                                                                      | `s3_kms_key_arn`                                                                                                      |
| 集群控制器（负载均衡控制器、Cluster Autoscaler、metrics-server、KEDA）                   | `install_lbc` / `install_cluster_autoscaler` / `install_metrics_server` / `install_keda` | 无；默认假设现有集群上已运行等价物                                                                                    |

例如，让模块指向你已自行管理的 Redis 实例：

```hcl
module "n8n" {
  # ...
  create_elasticache = false
  redis_host         = aws_elasticache_replication_group.shared.primary_endpoint_address
  redis_port         = 6379
  redis_auth_token   = var.shared_redis_auth_token
}
```

:::caution
**让开关与它的引用输入保持同步**

只设置 `redis_host` 这类引用输入，而不同时把对应的 `create_<x>` 布尔值设为 `false`，并不会报错：模块仍会搭建自己的托管资源，并把 n8n 指向那里，而你提供的基础设施被闲置。请务必两者一起设置。
:::

如果你让两个 n8n 部署指向同一个 Redis 主机，请为每个部署设置唯一的 `redis_key_prefix`。否则两个部署会共享同一个队列和 leader 选举通道，在其中一个实例上激活工作流，可能在另一个实例上产生 `webhook not registered` 错误。

每种客户自管层都有可运行的参考配置，位于模块的 [examples](https://github.com/n8n-io/terraform-aws-n8n/tree/main/examples) 文件夹中（`customer-managed-redis`、`customer-managed-s3`、`customer-managed-cluster` 和 `customer-managed-everything`）。

:::note
**VPC 创建始终不在范围内**

模块始终要求一个现成的 VPC（`vpc_id`、`private_subnets`、`public_subnets`）。它从不创建 VPC。
:::

## 客户自管入口

默认情况下，模块会创建一个面向互联网的 Application Load Balancer，把 `/webhook` 路由到 webhook 处理器、把 `/` 路由到 main pod。设置 `create_ingress = false` 即可改为自行管理入口，例如把公开的 webhook 流量与仅限内部访问的编辑器和 API 分开。

把流量路由到模块以输出形式暴露的 Service：

| 输出                        | 服务对象                                                 |
| --------------------------- | -------------------------------------------------------- |
| `n8n_service_name`          | 编辑器 UI、REST API                                      |
| `n8n_webhook_service_name`  | Webhook、表单、等待恢复、MCP                             |
| `n8n_webhook_path_prefixes` | 必须到达 webhook 处理器的路径前缀                        |
| `n8n_service_port`          | 两者皆是（`5678`）                                       |

`n8n_webhook_path_prefixes` 中的每个前缀都要路由到 webhook 处理器，而不只是 `/webhook`：模块在 main pod 上禁用了生产 webhook 处理，因此 `/webhook-waiting`（等待节点恢复）、`/form` 和 `/form-waiting`（Form Trigger 节点）以及 `/mcp`（MCP 服务器触发器）一旦到达 main pod 都会返回 404。请在任何兜底的 `/` 规则之前声明这些前缀。

由调用方管理的入口还需要：

* **为 `n8n_service_name` 启用会话粘性**，让每个浏览器始终落在同一个 main pod 上。否则，同一浏览器的编辑器请求和 WebSocket 连接会分散到多个 main pod，编辑器会丢失连接。
* **设置 `n8n_proxy_hops`** 为客户端与 n8n 之间添加 `X-Forwarded-For` 头的代理层数。模块默认设为 `1`，当模块或你自己的负载均衡器是唯一代理时这是正确的。路径上每多一层 HTTP 代理（例如 CloudFront）就加 1。

一个完整可运行的拆分入口示例（包括证书和两条 DNS 记录）见 [`examples/split-ingress`](https://github.com/n8n-io/terraform-aws-n8n/tree/main/examples/split-ingress)。

## 自定义 n8n 镜像

设置 `n8n_image_repository` 可以让 Helm release 指向你构建的镜像，而不是默认的 n8n 镜像。常见原因包括内部基础镜像，或把社区节点直接打进镜像：

```hcl
module "n8n" {
  # ...其他输入...

  n8n_image_repository = "123456789012.dkr.ecr.eu-west-1.amazonaws.com/n8n"
  n8n_image_tag        = "2.27.4-mypackages"

  # 钉住自定义镜像所基于的 n8n 版本。
  n8n_task_runner_image_tag = "2.27.4"

  # 包已在镜像内时无需设置。
  n8n_reinstall_missing_packages = false
}
```

:::caution
**通过 UI 安装的社区包不会从自定义镜像中加载**

n8n 只从 `N8N_CUSTOM_EXTENSIONS` 指定的目录加载社区节点，不会从直接 `npm install` 进镜像 `node_modules` 的内容里加载。把 `n8n_custom_extensions_path` 设为你的镜像中放置这些包的目录，并在 Dockerfile 中把包安装到那里。以这种方式加载的节点还会被重命名为 `CUSTOM.*` 类型，因此基于 UI 安装副本构建的现有工作流，在不更新节点类型的情况下无法解析。
:::

如果为每次包变更都重建镜像并不现实，可以用 `n8n_extra_volumes` 和 `n8n_extra_volume_mounts` 从 ConfigMap、Secret 或持久化卷声明挂载同一个目录，而不是把包打进镜像。

## 大规模下的 Pod DNS

`n8n_dns_config` 设置 n8n pod 上的 DNS 选项。当 pod 数量很大时，Kubernetes 默认的 DNS 搜索路径行为（`ndots:5`）会让每一次集群内或 AWS 服务的主机名解析（例如访问 S3 或 ElastiCache）先经历多达四次不必要的搜索域查询，然后才按原样解析该名称。如果你的部署用完全限定域名访问所有依赖，可以把 `n8n_dns_config` 设为 `ndots:1`——本模块默认就是这样做的：

```hcl
n8n_dns_config = {
  options = [{ name = "ndots", value = "1" }]
}
```

这能在规模化时大幅降低 DNS 查询量，并消除 CoreDNS 饱和导致的失败请求，但不会让单个请求变快。

## 相关资源

* [使用 Terraform 部署到 AWS](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/)
* [在 AWS 上部署你的第一个 n8n 实例](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/deploy-your-first-instance/)
* [在 AWS 上以高可用方式扩展和运行](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/scale-and-run-at-high-availability/)
* [在 AWS 上配置企业版功能](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/use-enterprise-features-on-aws/)
* [维护与销毁 AWS 部署](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/maintain-and-tear-down/)
