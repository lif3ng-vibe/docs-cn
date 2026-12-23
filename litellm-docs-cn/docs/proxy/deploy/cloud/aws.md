---
title: AWS 参考架构
sidebar_label: AWS
description: 在 ECS Fargate 或 EKS 上部署 LiteLLM，配合内部 ALB、企业网络访问、私有数据存储和 NAT 出站流量。
---

import { CloudArchitecture } from '@site/src/components/CloudArchitecture';

# AWS

{/* keep-version-note */}

通过 VPN、Direct Connect 或经批准的私有访问服务，把企业用户与应用程序接入进来。使用私有 DNS 和内部 ALB。将 ECS 任务或 EKS 工作负载以及数据存储放置在横跨两个可用区（availability zone）的私有子网中。NAT 网关只承担出站流量。

仅允许来自企业源地址段或私有访问服务的 HTTPS 流量，并在两个方向上都保留到这些客户端的路由。参见[内部负载均衡器访问](https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html)。

## 在 ECS Fargate 上使用 Terraform

使用 [Terraform on AWS](../terraform.md#aws) 部署。

<CloudArchitecture cloud="aws-ecs" />

### 私有入站流量 {#ecs-module-changes}

源模块会创建一个面向互联网的 ALB，并将 80 和 443 端口对 `0.0.0.0/0` 开放。它没有用于选择私有入站的输入项。部署前请先对模块应用以下修改：

| 文件 | 必需的修改 |
| --- | --- |
| [alb.tf](https://github.com/BerriAI/litellm/blob/f52f26d9c636038c6e3609cc7d17cf625d434c3e/terraform/litellm/aws/alb.tf) | 将 `aws_lb.this.internal` 设为 `true`。把它的 `subnets` 设为至少两个可用区中私有子网的 ID。更新其前置条件，改为检查这些私有子网。保留 ACM 证书和 HTTPS 监听器。 |
| [network.tf](https://github.com/BerriAI/litellm/blob/f52f26d9c636038c6e3609cc7d17cf625d434c3e/terraform/litellm/aws/network.tf) | 把 ALB 的公网入站规则替换为仅允许来自经批准企业地址段的 443 端口。如果不需要内部重定向，则移除 80 端口入站。工作负载的入站仍只限于 ALB 安全组。添加到私有访问网络的路由。 |
| 平台网络与 DNS | 创建 VPN、Direct Connect 或私有访问路由。为 ALB 添加一条私有 DNS 记录。NAT 保留在公网出站子网中。 |

该模块只创建一个 NAT 网关。如果可用性要求需要，请为每个可用区各添加一个。为 ALB、任务和数据存储分别使用独立的安全组。

## 在 EKS 上使用 Helm {#eks-with-helm}

使用 [Helm](../helm.md) 部署独立的网关、后端和 UI 服务。

<CloudArchitecture cloud="aws-eks-micro" />

在安装 LiteLLM 之前，先创建私有集群、数据存储、网络访问以及 AWS Load Balancer Controller。设置 `alb.ingress.kubernetes.io/scheme: internal`，并选择私有 ALB 子网。使用 `alb.ingress.kubernetes.io/target-type: ip` 让目标直接指向 Pod。为 ALB 安全组配置企业 HTTPS 来源。参见 chart 的 [ingress 设置](https://docs.litellm.ai/docs/proxy/deploy/helm#ingress)与 [EKS 负载均衡](https://docs.aws.amazon.com/eks/latest/userguide/alb-ingress.html)。

身份校验参见 [AWS ALB 身份验证](../iap/overview.md#aws)。客户端证书参见[基于 mTLS 的客户端身份验证](../mtls.md)。副本数与发布策略参见[高可用](../ha/overview.md)。
