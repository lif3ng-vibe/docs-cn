---
title: GCP 参考架构
sidebar_label: GCP
description: 在 Cloud Run 或 GKE 上部署 LiteLLM，配合内部负载均衡器、企业网络访问、私有数据存储和 NAT 出站流量。
---

import { CloudArchitecture } from '@site/src/components/CloudArchitecture';

# GCP

{/* keep-version-note */}

通过 Cloud VPN、Interconnect 或经批准的私有访问服务，把企业用户与应用程序接入进来。使用私有 DNS 和区域内部 Application Load Balancer。

创建一个私有前端子网，以及一个用途为 `REGIONAL_MANAGED_PROXY`、角色为 `ACTIVE` 的独立代理专用子网。从前端子网中分配前端 IP。参见[内部负载均衡器搭建](https://docs.cloud.google.com/load-balancing/docs/l7-internal/setting-up-l7-internal-serverless)。

企业 VPN 隧道或 Interconnect 附件必须与负载均衡器在同一区域连接，除非你启用了全局访问（global access）。为前端 IP 添加私有 DNS 和路由。参见[内部负载均衡器的客户端访问](https://docs.cloud.google.com/load-balancing/docs/l7-internal#client-access)。

## 在 Cloud Run 上使用 Terraform

使用 [Terraform on GCP](../terraform.md#gcp) 部署。

<CloudArchitecture cloud="gcp-cloud-run" />

### 私有入站流量 {#cloud-run-module-changes}

源模块创建的是全局外部负载均衡器。它没有用于选择内部前端的输入项。部署前请对模块做以下修改：

| 源模块位置 | 必需的修改 |
| --- | --- |
| [load_balancer.tf](https://github.com/BerriAI/litellm/blob/f52f26d9c636038c6e3609cc7d17cf625d434c3e/terraform/litellm/gcp/load_balancer.tf) | 用区域内部地址替换全局地址。改用 `google_compute_region_backend_service`、`google_compute_region_url_map`、`google_compute_region_target_https_proxy` 和 `google_compute_forwarding_rule`。把后端服务和转发规则设为 `INTERNAL_MANAGED`。为转发规则设置网络、子网、私有 IP 和 443 端口。保留全部三个 serverless NEG 和既有的路径路由。 |
| TLS 证书 | 把全局托管证书替换为受支持的区域证书。使用区域级 Compute Engine SSL 证书或区域级 Certificate Manager 证书。 |
| [network.tf](https://github.com/BerriAI/litellm/blob/f52f26d9c636038c6e3609cc7d17cf625d434c3e/terraform/litellm/gcp/network.tf) | 添加前端子网和代理专用子网、企业网络路由以及私有 DNS。为 VPC connector 子网创建 Cloud Router 和 Cloud NAT。 |
| [cloudrun.tf](https://github.com/BerriAI/litellm/blob/f52f26d9c636038c6e3609cc7d17cf625d434c3e/terraform/litellm/gcp/cloudrun.tf) | 把全部三个服务都设为 `INGRESS_TRAFFIC_INTERNAL_ONLY`。为网关、后端和迁移任务把 connector 出站设为 `ALL_TRAFFIC`。移除未使用的公共域名映射。 |
| [outputs.tf](https://github.com/BerriAI/litellm/blob/f52f26d9c636038c6e3609cc7d17cf625d434c3e/terraform/litellm/gcp/outputs.tf) | 更新 `lb_ip` 和 `lb_url`，改用区域内部地址。 |

移除旧的公共转发规则和地址。Cloud Run 保持在客户子网之外。入站的 serverless NEG 路径不会经过出站 VPC connector。参见 [Cloud Run ingress](https://docs.cloud.google.com/run/docs/securing/ingress) 与[区域级 TLS 支持](https://docs.cloud.google.com/load-balancing/docs/l7-internal#ssl-certificates)。

如果使用 IAP，请把 Cloud Run Invoker 角色授予 IAP 服务代理，并移除模块中的 `allUsers` invoker 授权。保持 Invoker IAM 检查启用。在负载均衡器上或直接在 Cloud Run 上配置 IAP，但两者只能取其一。参见 [Google Cloud IAP](../iap/overview.md#gcp)。

## 在 GKE 上使用 Helm {#gke-with-helm}

使用 [Helm](../helm.md) 部署独立的网关、后端和 UI 服务。

<CloudArchitecture cloud="gcp-gke-micro" />

创建私有 GKE 集群和上述网络资源。使用 `gce-internal` Ingress 或 `gke-l7-rilb` GatewayClass。允许来自代理专用子网和必需健康检查地址段的流量访问 Pod 后端。为网关、后端和 UI 配置路由。保持集群端点私有。参见 [GKE 内部 Ingress](https://docs.cloud.google.com/kubernetes-engine/docs/how-to/internal-load-balance-ingress) 与 [Gateway 搭建](https://docs.cloud.google.com/kubernetes-engine/docs/how-to/deploying-gateways)。

对需要访问公共模型 API 或镜像仓库的节点与 Pod 地址段，使用 Cloud NAT。为 Cloud SQL 和 Memorystore 保留 Private Services Access。Terraform 模块的 `create_runtime = false` 模式可以在不部署 Cloud Run 和公共负载均衡器的情况下创建数据存储。

客户端证书参见[基于 mTLS 的客户端身份验证](../mtls.md)。副本数与发布策略参见[高可用](../ha/overview.md)。
