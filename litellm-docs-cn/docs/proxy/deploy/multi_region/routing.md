---
title: 多区域路由
sidebar_label: 路由
description: 通过 DNS 或全局代理在多个区域之间路由 LiteLLM 请求。为延迟、流量权重和允许的区域选择合适的策略。
---

# 多区域路由

{/* keep-version-note */}

使用单一的网关域名。保留区域端点用于健康探测和受控测试。共享数据参见[多区域概述](../../multi_region.md)，健康策略与恢复参见[故障转移](./failover.md)。

## 选择路由层

```mermaid
flowchart TB
    subgraph DNS[DNS routing]
        direction LR
        Resolver[DNS lookup] -.-> Answer[Regional address]
        Answer -.-> ClientA[Client]
        ClientA --> RegionA[Regional ingress]
    end
    subgraph Proxy[Proxy routing]
        direction LR
        ClientB[Client] --> Global[Global proxy]
        Global --> A[Region A ingress]
        Global --> B[Region B ingress]
    end
    DNS ~~~ Proxy
```

递归解析器和客户端会缓存 DNS 应答，一条已建立的连接也可能比 DNS TTL 存活得更久。DNS 权重控制的是 DNS 返回各个地址的频率，而不是每个区域实际收到的请求占比。

全局代理处于请求路径之中，通过自身的路由策略选择源站。需要为其容量、TLS 和流式超时做好规划；如果由你自行管理，请部署冗余实例。

## 选择策略

| 策略 | 适用场景 | 启用前需要确认 |
| --- | --- | --- |
| 延迟或就近 | 用户分布在多个区域。 | 测量完整的请求路径，包括共享数据库与模型提供商带来的延迟。距离最近的网关并不总能最快完成请求。 |
| 加权 | 你想要可控的流量分布，或某个区域的渐进式上线。 | 核实实际流量与容量。连接复用和 DNS 缓存可能使观测到的分流比例失真。 |
| 优先级 | 一个区域承载流量，另一个区域作为待机。 | 保持待机区域健康、配置完整，且容量足以接管流量。 |
| 区域受限 | 请求必须停留在已批准的位置集合内。 | 除入口之外，还要把限制应用到故障转移目标、提供商、日志和数据存储。 |

仅靠基于位置的路由并不能强制实现数据驻留（data residency）。这种设计仍会把数据库操作发送到共享的写入节点。在选择区域之前，先确定提示词、响应、日志和元数据可以流向哪里。

## 实现示例

| 实现 | 路由层 | 适配方式 |
| --- | --- | --- |
| [AWS Route 53](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy.html) | DNS | 通过延迟、加权、地理位置和故障转移记录来选择区域端点。 |
| [AWS Global Accelerator](https://docs.aws.amazon.com/global-accelerator/latest/dg/about-endpoints.html) | 全球网络前端 | 静态地址把连接路由到 ALB、NLB 等受支持的区域端点。 |
| [Google Cloud global external Application Load Balancer](https://docs.cloud.google.com/load-balancing/docs/https) | HTTP 代理 | 一个前端即可触达多个区域的受支持后端。后端类型决定了可用的路由与健康控制。 |
| [Azure Traffic Manager](https://learn.microsoft.com/en-us/azure/traffic-manager/traffic-manager-routing-methods) | DNS | 通过性能、加权、地理或优先级策略来选择端点。 |
| [Azure Front Door](https://learn.microsoft.com/en-us/azure/frontdoor/routing-methods) | HTTP 代理 | 通过健康、优先级、延迟和权重来选择区域源站。权重只在其他设置下符合条件的源站之间生效。 |
| [HAProxy](https://www.haproxy.com/documentation/haproxy-configuration-tutorials/reliability/health-checks/) | 自托管代理 | 后端代表区域入口端点。使用健康检查以及加权或备份服务器。参见[故障转移示例](./failover.md#%E7%A4%BA%E4%BE%8B%E4%BD%BF%E7%94%A8-haproxy-%E7%9A%84%E4%B8%BB%E5%A4%87%E6%A8%A1%E5%BC%8F)。 |

对于 Cloud Run，无服务器 NEG 不支持普通的负载均衡器健康检查。请使用[受支持的无服务器健康与异常检测机制](https://docs.cloud.google.com/load-balancing/docs/negs/serverless-neg-concepts)，并在区域故障和依赖故障期间对它们进行测试。启用了 IAP 的后端服务无法使用异常检测（outlier detection）。

## 保持请求行为

把客户端的授权信息和请求体透传过路由层。配置从客户端到入口、以及跨区域代理到源站的 TLS。确认每个区域端点都接受共享域名和必需路径，包括模型 API 以及你暴露的任何管理路由。

保持响应流式开启，避免对整个响应做缓冲。在每一跳都设置空闲超时和请求超时，以支撑你的 API 行为。流式响应会留在其原始连接上，路由变更不会把它转移到另一个区域。

网络错误可能让请求结果处于未知状态。重放一次补全可能产生重复的输出或计费，重试一个管理请求可能重复一次变更。让应用自行决定是否重试失败的操作，不要对所有 POST 都启用代理重试。

## 验证路由

通过网关域名发送受控请求，并在区域入口日志或追踪记录中找到它们。先直接检查两个区域端点，再把实际流量与你的路由策略进行比对。测试一条长流、DNS 变更后的新连接，以及首选区域不可用时的请求。继续阅读[故障转移](./failover.md)了解健康策略与恢复流程。
