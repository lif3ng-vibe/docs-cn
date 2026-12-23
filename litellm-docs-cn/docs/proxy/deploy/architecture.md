---
title: 参考架构
sidebar_label: 概览
toc_max_heading_level: 2
description: 选择云端部署方式，保护客户端访问，并规划 LiteLLM 的高可用、安全发布和多区域。
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 参考架构

{/* keep-version-note */}

覆盖云基础设施、客户端访问、可用性和容量的参考设计。

[对话](./chat.md)展示仪表板如何通过网关流式返回回复并存储会话。

## 选择主题 {#cloud-architectures}

<Tabs queryString="architecture">
<TabItem value="cloud" label="云部署" default>

### 选择你的基础设施

[云端部署](./cloud/overview.md)：[Azure](./cloud/azure.md)、[AWS](./cloud/aws.md) 和 [GCP](./cloud/gcp.md) 架构图，涵盖网络边界、入口、数据存储和到提供商的出站流量。

</TabItem>
<TabItem value="iap" label="身份感知代理">

### 在流量到达 LiteLLM 之前校验身份

[身份感知代理（Identity-Aware Proxy）](./iap/overview.md)：使用 [Cloudflare Access](./iap/overview.md#cloudflare)、[AWS ALB](./iap/overview.md#aws)、[Microsoft Entra Application Proxy](./iap/overview.md#azure) 或 [Google Cloud IAP](./iap/overview.md#gcp) 认证调用方。把已验证的身份转发给 LiteLLM，用于用户和团队权限判断。

</TabItem>
<TabItem value="mtls" label="mTLS">

### 要求客户端证书

[基于 mTLS 的客户端认证](./mtls.md)：在入口处校验客户端证书，并把工作负载身份转发给 LiteLLM。使用虚拟密钥（virtual key）管理模型访问和预算。包含负载均衡器和 API 网关的配置。

</TabItem>
<TabItem value="ha" label="高可用">

### 在故障和发布期间持续服务

在[高可用](./ha/overview.md)中规划副本数、可用区和数据存储的可用性。发布顺序遵循[升级指南](../upgrade_guide.md)。需要可控的切换用[蓝绿部署](./ha/blue_green.md)，需要渐进发布用[金丝雀部署](./ha/canary.md)。

用 [L7 代理配合 LiteLLM](./ha/haproxy.md) 处理流量突发：有界缓冲、按 worker 的准入控制和 KEDA 扩缩容。

多区域部署参见[多区域部署](../multi_region.md)、[路由](./multi_region/routing.md)和[故障转移](./multi_region/failover.md)。

</TabItem>
<TabItem value="control-plane" label="控制平面">

### 管理多个独立部署

[全局控制平面](../global_control_plane.md)为多个独立部署提供统一的管理 API，涵盖部署清单、用量报表和审计导出。每个数据平面都有自己的数据库、Redis、密钥和预算。参见 [AWS、Azure 和 GCP 架构](../global_control_plane/architecture.md)或现有的 [UI 部署选择器](../global_control_plane/legacy_ui.md)。

</TabItem>
</Tabs>
