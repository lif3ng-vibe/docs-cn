---
title: 云上部署
sidebar_label: 概述
description: 在 Azure、AWS 和 Google Cloud 上通过私有云前端为企业用户提供 LiteLLM 部署。
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import { CloudArchitecture } from '@site/src/components/CloudArchitecture';

# 云上部署

{/* keep-version-note */}

企业用户与应用程序通过 VPN、私有云连接或经批准的私有访问服务访问私有前端。公共模型调用则走单独的出站路径。

在部署 AWS 或 GCP 的 Terraform 模块之前，先套用各云指南中的私有入站改造。Helm 则复用你现有的云基础设施。

## 选择云平台

<Tabs queryString="cloud">
<TabItem value="azure" label="Azure" default>

在 AKS 上运行 LiteLLM，配合私有 Application Gateway 前端、托管的 PostgreSQL 与 Redis 以及私有端点。[Azure 架构](./azure.md)展示的是独立的网关、后端和 UI 服务。

<CloudArchitecture cloud="azure-aks-micro" />

</TabItem>
<TabItem value="aws" label="AWS">

在 ECS Fargate 上使用 Terraform，或在 EKS 上使用 Helm。[AWS 架构](./aws.md)展示的是横跨两个可用区的私有 ALB 入站、私有工作负载、NAT 出站以及可选的 Bedrock 接口端点。

<Tabs>
<TabItem value="ecs" label="在 ECS Fargate 上使用 Terraform" default>

<CloudArchitecture cloud="aws-ecs" />

</TabItem>
<TabItem value="eks" label="在 EKS 上使用 Helm">

<CloudArchitecture cloud="aws-eks-micro" />

</TabItem>
</Tabs>

</TabItem>
<TabItem value="gcp" label="GCP">

在 Cloud Run 上使用 Terraform，或在 GKE 上使用 Helm。[GCP 架构](./gcp.md)展示的是内部负载均衡器、私有网络访问、私有数据库连接以及 NAT 出站。

<Tabs>
<TabItem value="cloud-run" label="在 Cloud Run 上使用 Terraform" default>

<CloudArchitecture cloud="gcp-cloud-run" />

</TabItem>
<TabItem value="gke" label="在 GKE 上使用 Helm">

<CloudArchitecture cloud="gcp-gke-micro" />

</TabItem>
</Tabs>

</TabItem>
</Tabs>

## 部署布局 {#choose-a-deployment-mode}

一个 Docker 镜像承载所有组件。一个 Helm chart 同时支持两种布局。Terraform 则部署独立的服务。

| 布局 | 运行内容 | Helm 取值 |
| --- | --- | --- |
| 单服务 | 推理、管理 API 和管理界面（Admin UI）一起运行在 4000 端口。 | `monolith.enabled: true` |
| 独立服务（默认） | 网关在 4000、后端在 4001、UI 在 3000，各自独立扩缩。 | `monolith.enabled: false` |
