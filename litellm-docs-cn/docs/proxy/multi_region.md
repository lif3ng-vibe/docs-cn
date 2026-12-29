---
title: 多区域部署
sidebar_label: 概览
description: 在多个区域运行 LiteLLM，共享 PostgreSQL，各区域独立 Redis。选择路由策略，并演练从故障中恢复。
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 多区域部署

{/* keep-version-note */}

当用户需要就近的网关，或你的恢复方案要覆盖整个区域宕机的情况时，可以让 LiteLLM 运行在多个区域。各区域网关共用一个逻辑上的 PostgreSQL 数据库，并各配一个 Redis 实例。

同一区域内应对实例与可用区故障，先看[高可用](https://docs.litellm.ai/docs/proxy/deploy/ha/overview)。要为每个请求选择区域，用[路由](https://docs.litellm.ai/docs/proxy/deploy/multi_region/routing)。要为区域级故障与共享依赖故障制定预案，用[故障转移](https://docs.litellm.ai/docs/proxy/deploy/multi_region/failover)。

## 架构

```mermaid
flowchart LR
    Clients[Apps] --> Route[Global routing]
    subgraph A[Region A]
        IngressA[Ingress] --> GatewayA[LiteLLM replicas]
        GatewayA --> RedisA[(Redis A)]
        subgraph Data[Shared data]
            DB[(PostgreSQL writer)]
        end
        GatewayA --> DB
    end
    subgraph B[Region B]
        IngressB[Ingress] --> GatewayB[LiteLLM replicas]
        GatewayB --> RedisB[(Redis B)]
    end
    Route --> IngressA
    Route --> IngressB
    GatewayB -->|Private link| DB
```

PostgreSQL 保存共享的密钥、团队、用户、配置与花费记录。请使用高可用的数据库服务，所有区域网关都依赖它的可写主节点。

| 模式 | 正常情况下的请求路由 | 容量要求 |
| --- | --- | --- |
| 主主（active-active） | 两个区域都通过延迟、位置或加权策略承接请求。 | 接管流量的存活区域需要为这部分流量预留空闲容量。 |
| 主备（active-passive） | 区域 A 承接请求，区域 B 作为备节点待命。 | 为满足恢复时间要求，备节点容量与提供商访问须随时可用。 |

主备部署中要定期演练备节点，检查凭据是否过期、配额是否充足、配置是否缺失。

身份验证缓存、配置重载、只读副本延迟与批量花费写入都可能让更新在区域之间延迟生效。见[身份验证缓存](./caching_redis.md#%E8%99%9A%E6%8B%9F%E5%AF%86%E9%92%A5%E8%AE%A4%E8%AF%81%E7%BC%93%E5%AD%98redis)与[数据库只读副本](./db_read_replica.md)。

## 跨区域许可

只要所有区域共享同一个数据库，一份 LiteLLM 企业版许可即可覆盖整个多区域部署。每个实例都拿到并校验同一份 `LITELLM_LICENSE`。LiteLLM 依据共享数据库的许可上限来统计用户数与团队数。

| 拓扑 | 数据库数 | 企业版许可数 |
| --- | --- | --- |
| 共享数据库的多区域部署 | 一个逻辑数据库 | 整个部署一份 |
| 每个区域独立部署 | 每个部署一个 | 每个部署一份 |

这种共享数据库的设计在开源代理上即可使用。[全局控制平面（Global Control Plane）](./global_control_plane.md)则为相互独立的部署提供集中管理与报表。每个数据平面（data plane）各自持有密钥、团队、预算、数据库、Redis 与主密钥。控制平面服务需要企业版许可。

## 前提条件

| 配置项 | 要求 | 用途 |
| --- | --- | --- |
| `DATABASE_URL` | 同一个逻辑可写数据库 | 共享密钥、配置、花费记录与许可计数。 |
| `LITELLM_MASTER_KEY` | 同一个机密值 | 保证管理端身份验证一致。 |
| `LITELLM_SALT_KEY` | 同一个稳定不变的机密值 | 解密存于共享数据库中的凭据。发布过程中切勿更换。 |
| `LITELLM_LICENSE` | 使用企业版功能时需要同一份许可 | 激活共享部署的企业版功能。 |
| `DISABLE_SCHEMA_UPDATE` | 服务实例上设为 `true` | 共享 schema 由唯一一次统筹执行的迁移任务来更新。 |

各区域使用相同的发布版本与配置来源。为每个区域分别设置网络端点与提供商访问。共享的机密存入你的密钥管理器，并注入每个区域部署。

通过 [`general_settings.coordination_redis`](./coordination_redis.md) 为每个区域的 Redis 配置其本地副本，或者按区域设置 `REDIS_HOST`、`REDIS_PORT` 和 `REDIS_PASSWORD`；没有显式配置块时，代理会用这些变量构建协调 Redis 客户端。`router_settings` 与其他基于 Redis 的缓存设置也要指向区域 Redis。见[生产环境 Redis 配置](./prod.md#redis)。

:::important 区域级限制

各自独立的 Redis 实例不共享限流计数器。两个区域各自的 Redis 限额若是 100 RPM（每分钟请求数），合起来就可能放行 200 RPM。共享的 PostgreSQL 不会把这些计数器合并成全局限流。若要全局限额，需要跨区域设计并验证执行逻辑。共享 Redis 的部署则会引入跨区域延迟和一个共享依赖。此外，缓存与落盘间隔也会影响预算与花费记录的更新速度。

:::

区域级 Redis 还会为共享后台任务创建各自独立的所有权锁。跨区域的全库清理、预算重置与导出操作需要统筹协调。演练故障转移时，要确认每个任务由哪个区域接管。见[后台任务所有权](./prod.md#%E7%94%A8%E4%B8%93%E7%94%A8-worker-%E8%BF%90%E8%A1%8C%E5%90%8E%E5%8F%B0%E4%BB%BB%E5%8A%A1)。

## 部署步骤

### 1. 创建共享数据库

预置具备可用区冗余、备份和经过验证的主节点故障转移流程的 PostgreSQL。每次升级只通过 [Helm 迁移任务](https://docs.litellm.ai/docs/proxy/deploy/helm)或共享的部署流水线执行一次 schema 迁移。不要让每个区域各自发起迁移。

如果恢复方案需要，可在另一区域添加数据库副本。在[数据库恢复流程](https://docs.litellm.ai/docs/proxy/deploy/multi_region/failover)中写明如何提升副本并切换写入。

### 2. 打通区域间网络

为每个区域提供到共享数据库的私有网络路由，只放行必要的数据库连接。根据所用云平台，选择 [AWS VPC peering](https://docs.aws.amazon.com/vpc/latest/peering/what-is-vpc-peering.html)、[Google Cloud VPC](https://docs.cloud.google.com/vpc/docs/vpc) 或 [Azure VNet peering](https://learn.microsoft.com/en-us/azure/virtual-network/virtual-network-peering-overview)。确认托管数据库支持你的路由与 DNS 配置。

使用 TLS 并校验数据库服务器证书。在服务实例与迁移任务中挂载所需的 CA 证书包。见[数据库 TLS](./prod.md#%E6%A0%A1%E9%AA%8C%E6%95%B0%E6%8D%AE%E5%BA%93%E6%9C%8D%E5%8A%A1%E5%99%A8%E8%AF%81%E4%B9%A6%E8%87%AA%E5%AE%9A%E4%B9%89-ca%E5%A6%82-aws-rds)。跨区域的数据库调用会引入网络延迟，请从每个区域分别实测身份验证、管理操作与连接恢复的耗时。

### 3. 在各区域部署代理实例

用 [Helm](https://docs.litellm.ai/docs/proxy/deploy/helm) 或 [Terraform](https://docs.litellm.ai/docs/proxy/deploy/terraform) 部署区域负载均衡器与 LiteLLM 副本。次要区域的发布中要禁用迁移任务：在 Helm chart 中设置 `migrationJob.enabled: false`。所有服务实例都保持 `DISABLE_SCHEMA_UPDATE=true`。

通过部署所用的密钥管理器注入机密，并把 CA 挂载到 `/certs/db-ca.pem`。

<Tabs>
<TabItem value="primary" label="区域 A">

```bash
DATABASE_URL="postgresql://litellm:<password>@db-writer.internal:5432/litellm?sslmode=verify-full&sslrootcert=/certs/db-ca.pem"
LITELLM_MASTER_KEY="sk-<shared-master-key>"
LITELLM_SALT_KEY="<shared-stable-encryption-key>"
LITELLM_LICENSE="<shared-enterprise-license>"
DISABLE_SCHEMA_UPDATE="true"
REDIS_HOST="redis.region-a.internal"
REDIS_PORT="6379"
REDIS_PASSWORD="<region-a-redis-secret>"
```

</TabItem>
<TabItem value="secondary" label="区域 B">

```bash
# Same writable database and shared deployment secrets as Region A
DATABASE_URL="postgresql://litellm:<password>@db-writer.internal:5432/litellm?sslmode=verify-full&sslrootcert=/certs/db-ca.pem"
LITELLM_MASTER_KEY="sk-<shared-master-key>"
LITELLM_SALT_KEY="<shared-stable-encryption-key>"
LITELLM_LICENSE="<shared-enterprise-license>"
DISABLE_SCHEMA_UPDATE="true"
# Redis is regional
REDIS_HOST="redis.region-b.internal"
REDIS_PORT="6379"
REDIS_PASSWORD="<region-b-redis-secret>"
```

</TabItem>
</Tabs>

开源部署可省略 `LITELLM_LICENSE`。把 Redis 设置写入代理配置，并在服务要求时为 Redis 启用 TLS。

### 4. 可选：添加区域只读副本

若要降低数据库读取延迟，可把 `DATABASE_URL_READ_REPLICA` 指向本区域的读端点。写入仍走 `DATABASE_URL`。读端点同样要配置 TLS。

```bash
DATABASE_URL_READ_REPLICA="postgresql://litellm:<password>@db-reader.region-b.internal:5432/litellm?sslmode=verify-full&sslrootcert=/certs/db-ca.pem"
```

只读副本可能落后于主节点。在依赖副本之前，先验证新建密钥、吊销与预算变更的表现。[只读副本指南](./db_read_replica.md)说明了查询路由以及读端点故障时的行为。主节点故障时，只读副本不会自动升为主节点。

### 5. 把客户端路由到最近区域 {#5-route-clients-to-the-nearest-region}

给客户端一个统一的网关主机名，用 DNS 策略、全局 HTTP 负载均衡器或高可用代理来选择区域端点。AWS Route 53、Global Accelerator、Google Cloud 负载均衡、Azure Traffic Manager、Front Door 与 HAProxy 的示例见[路由](https://docs.litellm.ai/docs/proxy/deploy/multi_region/routing)。

健康检查要与故障期间打算提供的服务水平相匹配。仅有进程存活并不能证明该区域可以完成身份验证并服务请求。开启自动流量切换之前，先读[故障转移](https://docs.litellm.ai/docs/proxy/deploy/multi_region/failover)。

### 6. 验证

从一个区域创建虚拟密钥（virtual key），再通过另一个区域的端点用它发起模型请求。确认响应正常后，到 Admin UI 中查看花费记录。注意留出时间给已配置的缓存、花费写入以及可能存在的只读副本延迟。密钥创建步骤见[快速上手](./docker_quick_start.md#5-%E5%88%9B%E5%BB%BA%E8%99%9A%E6%8B%9F%E5%AF%86%E9%92%A5)。

依次模拟每个区域不可用，测试路由表现；再单独演练共享数据库故障——它可能同时影响两个区域。记录错误率、流式响应的完整度、恢复时间，以及存活区域所需的空闲容量。

## 可选：专用管理实例

可以把管理访问保留在一个私有主机名上，而由各区域网关负责服务模型请求。

<EnterpriseFeature>

`DISABLE_ADMIN_ENDPOINTS` 与 `DISABLE_LLM_API_ENDPOINTS` 是企业版功能。

</EnterpriseFeature>

设置以下环境变量：

<Tabs>
<TabItem value="admin" label="管理实例">

```bash
DISABLE_LLM_API_ENDPOINTS="true"
```

</TabItem>
<TabItem value="worker" label="区域服务实例">

```bash
DISABLE_ADMIN_UI="true"
DISABLE_ADMIN_ENDPOINTS="true"
```

</TabItem>
</Tabs>

`DISABLE_ADMIN_UI` 关闭 `/ui`。`DISABLE_ADMIN_ENDPOINTS` 关闭管理路由，但模型端点、健康检查与指标仍然可用。`DISABLE_LLM_API_ENDPOINTS` 关闭模型服务路由，但管理功能仍然可用。组件化的 [Helm 部署](https://docs.litellm.ai/docs/proxy/deploy/helm)同样会把网关、后端与 UI 服务分开。

## 常见问题

**需要多区域吗？** 单一区域内的副本与冗余数据服务即可覆盖实例与可用区故障。只有为满足特定的延迟或灾难恢复要求时才增加区域，并为新增的依赖做测试。

**主区域数据库故障怎么办？** 两个区域都可能失去依赖数据库的正常功能，仅靠网关故障转移解决不了。请使用[共享数据库恢复流程](https://docs.litellm.ai/docs/proxy/deploy/multi_region/failover)，并提前决定故障期间是否提供受限服务。

**各区域可以运行不同版本吗？** 只能在经过验证的升级窗口内，且两个版本都支持共享 schema 与配置时才可以。迁移只执行一次，升级完成后所有区域回到同一版本。见[蓝绿部署](https://docs.litellm.ai/docs/proxy/deploy/ha/blue_green)与[金丝雀发布](https://docs.litellm.ai/docs/proxy/deploy/ha/canary)。
