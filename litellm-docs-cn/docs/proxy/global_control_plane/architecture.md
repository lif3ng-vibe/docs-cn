---
title: 全局控制平面参考架构
sidebar_label: 参考架构
toc_max_heading_level: 2
description: 将私有 LiteLLM 控制平面连接到 AWS、Azure、GCP 或本地数据中心中的区域数据平面。
---

import { GlobalControlPlaneArchitecture } from '@site/src/components/GlobalControlPlaneArchitecture';

# 参考架构

{/* keep-version-note */}

## 概述

将控制平面部署在管理网络中，并通过专用 HTTPS 连接到每个数据平面。企业运维人员使用控制平面端点，应用程序使用各自区域的推理端点。

控制平面使用专用的 PostgreSQL 和 Redis 来保存[运行时配置](./configuration.md#%E8%BF%90%E8%A1%8C%E6%97%B6%E9%85%8D%E7%BD%AE)。每个数据平面保留自己的存储。

服务设置参见[配置](./configuration.md)。各数据平面的副本数、可用区与模型提供商连接，参见[云端部署指南](../deploy/cloud/overview.md)。

对于 [OIDC 令牌交换](./configuration.md#data-plane-jwt-authentication)，需要允许控制平面和每个数据平面出站访问 IdP 的 HTTPS。令牌交换由控制平面完成，每个数据平面会获取 IdP 的签名密钥，并使用自己的 JWT 配置校验交换得到的令牌。

## AWS

<GlobalControlPlaneArchitecture cloud="aws" />

管理流量请使用[跨区域 VPC 对等连接](https://docs.aws.amazon.com/vpc/latest/peering/what-is-vpc-peering.html)，并添加两侧的路由和安全组规则。对等连接不具有传递性，因此需要为企业网络单独打通到每个所需网络的连接。参见[对等连接的路由与限制](https://docs.aws.amazon.com/vpc/latest/peering/vpc-peering-basics.html)。

## Azure

<GlobalControlPlaneArchitecture cloud="azure" />

使用带专用侦听器的 Application Gateway v2 [私有部署](https://learn.microsoft.com/en-us/azure/application-gateway/application-gateway-private-deployment)。[全局 VNet 对等连接](https://learn.microsoft.com/en-us/azure/virtual-network/virtual-network-peering-overview)用于连接各区域网络，并在对等网络之间配置专用 DNS 解析。

## GCP

<GlobalControlPlaneArchitecture cloud="gcp" />

GCP 的 [VPC 网络是全局的，子网是区域性的](https://docs.cloud.google.com/vpc/docs/vpc)。[VPC 网络对等连接](https://docs.cloud.google.com/vpc/docs/vpc-peering)用于连接相互独立的网络。跨区域管理流量请配置[区域内部负载均衡器的全局访问](https://docs.cloud.google.com/load-balancing/docs/l7-internal/setting-up-l7-internal#enable-global-access)。

## 混合云

通过 AWS 上的一个控制平面，同时管理一个 AWS 数据平面和一个本地（on-premises）数据平面。应用程序使用自己所在区域或数据中心的数据平面。

<GlobalControlPlaneArchitecture cloud="hybrid" />

管理 VPC 的 VPN 无法通过 VPC 对等连接为企业提供对 AWS 数据平面的访问，参见[对等连接的限制](https://docs.aws.amazon.com/vpc/latest/peering/vpc-peering-basics.html#vpc-peering-limitations)。可以改用[带专用虚拟接口的 Direct Connect](https://docs.aws.amazon.com/directconnect/latest/UserGuide/WorkingWithVirtualInterfaces.html) 替代 VPN。
