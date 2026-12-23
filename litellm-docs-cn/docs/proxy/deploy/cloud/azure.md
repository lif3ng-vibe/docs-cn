---
title: Azure 参考架构
sidebar_label: Azure
description: 在 AKS 上部署 LiteLLM，配合私有 Application Gateway 前端、企业网络访问、私有端点和 NAT 出站流量。
---

import { CloudArchitecture } from '@site/src/components/CloudArchitecture';

# Azure

{/* keep-version-note */}

通过 VPN、ExpressRoute 或经批准的私有访问服务，把企业用户与应用程序接入进来。使用私有 DNS 和私有的 Application Gateway 前端。保持 AKS 与数据连接私有。NAT 网关承担发往提供商的出站调用。

## 在 AKS 上使用 Helm {#deploy-this-architecture}

使用 [Helm](../helm.md) 部署独立的网关、后端和 UI 服务。自行提供 VNet、私有 AKS 集群、Application Gateway、数据库、私有端点以及企业网络路由。

<CloudArchitecture cloud="azure-aks-micro" />

使用 Application Gateway v2，并在其专用子网中只配私有前端。把该子网委托给 `Microsoft.Network/applicationGateways`。允许企业客户端地址段访问私有前端上的 HTTPS。为网关主机名配置私有 DNS。参见[私有 Application Gateway 部署](https://learn.microsoft.com/en-us/azure/application-gateway/application-gateway-private-deployment)。

使用 AGIC v1.7 或更高版本，并在 LiteLLM Ingress 上设置 `appgw.ingress.kubernetes.io/use-private-ip: "true"`。当网关没有私有 IP 时，AGIC 会忽略该注解。AGIC 会把请求直接发送到 Pod 的私有 IP。按你的服务布局配置路由和健康探测。参见 [AGIC 私有 IP 配置](https://learn.microsoft.com/en-us/azure/application-gateway/ingress-controller-private-ip)。

把 NAT 网关关联到 AKS 子网，用于出站的公共 API 调用。让 PostgreSQL、Redis 以及可选的 Azure OpenAI 私有端点保持在各自的私有路径上。禁用这些数据服务的公共访问，并把它们的私有 DNS 区域链接到 VNet。

身份校验参见 [Microsoft Entra Application Proxy](../iap/overview.md#azure)。客户端证书参见[基于 mTLS 的客户端身份验证](../mtls.md)。副本数与发布策略参见[高可用](../ha/overview.md)。
