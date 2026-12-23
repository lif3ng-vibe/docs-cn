---
title: 金丝雀发布
sidebar_label: 金丝雀发布
description: 把一小部分 LiteLLM 请求发给新版本，与稳定版本对比表现，然后晋升或回滚。
---

# 金丝雀发布

{/* keep-version-note */}

金丝雀发布（canary release）会把一小部分新请求发给新的 LiteLLM 版本，其余请求仍由稳定版本服务。在真实流量下对比两者的表现，然后提高金丝雀的份额，或把它降回零。

```mermaid
flowchart LR
    Clients[Apps] --> Ingress[Traffic split]
    Ingress -->|95%| Stable[Stable]
    Ingress -->|5%| Canary[Canary]
    Stable --> State[PostgreSQL + Redis]
    Canary --> State
```

选择一个既能覆盖你正常流量构成、又不超出金丝雀容量的份额。5% 的请求份额在 token 数、并发流或提供商成本上的占用可能高于也可能低于 5%。

## 准备可对比的版本

把稳定版和金丝雀部署在不同的 Service 或后端池之后。使用相同的模型别名、身份验证策略、数据库、加密盐和区域级 Redis；只有当测试需要时才改动这些。两个镜像都固定版本。按版本给日志、指标和追踪记录打标，便于对比结果。

在开放生产流量之前，先跑一遍私有的冒烟测试。内容包括一个虚拟密钥（virtual key）请求、一条流、一个被拒绝的请求，以及你的应用程序所需的回调。提供商延迟会有波动；测试网关变更时，请对比同一模型和同一请求类型。

## 设置流量切分

这个示例使用 [Gateway API 加权后端](https://gateway-api.sigs.k8s.io/guides/user-guides/traffic-splitting/)。它假设已存在名为 `litellm-ingress` 的 HTTPS `Gateway`，以及同一命名空间中独立的 `litellm-stable` 和 `litellm-canary` Service。在挂上路由之前，先配置 Pod 就绪探针和 Gateway 的 TLS 监听器。

```yaml title="litellm-canary-route.yaml"
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: litellm
spec:
  parentRefs:
    - name: litellm-ingress
  hostnames:
    - llm.example.com
  rules:
    - backendRefs:
        - name: litellm-stable
          port: 4000
          weight: 95
        - name: litellm-canary
          port: 4000
          weight: 5
```

权重是相对值。实际流量取决于样本量、连接复用和会话亲和性。在对比金丝雀指标之前，先核实实际的切分比例。要把特定团队的流量路由出去，请使用受信任的入站规则，不要通过客户端可以自行设置的公共请求头来授权访问。

## 晋升金丝雀

在发布之前，先记录稳定版本的错误率和延迟。为金丝雀设定可接受的阈值。监控身份验证失败、网关错误、首 token 时间、已完成的流、队列深度和数据库连接。检查花费记录和回调投递情况。参见 [Prometheus 指标](../../prometheus.md)。

一个示例节奏是 `5% → 25% → 50% → 100%`。每一步都要等足量的请求和长流完成再继续。当金丝雀超出你的阈值时，停止或回退发布。在下一次提高流量之前，给自动扩缩留出扩容时间。

对生产 LLM 请求做镜像（mirroring）会把调用发给提供商两次，成本翻倍，并重复产生副作用。请使用受控的测试请求，或能把这些影响计入的回放流程。

## 保护共享状态与流

两个版本写入同一个数据库。迁移只运行一次，并在服务实例上保持 `DISABLE_SCHEMA_UPDATE=true`。确认两个版本都支持迁移后的 schema。金丝雀的流量份额再小，也限制不了破坏性迁移或共享配置变更的影响范围。参见[迁移兼容](./blue_green.md#%E4%BF%9D%E6%8C%81%E8%BF%81%E7%A7%BB%E5%85%BC%E5%AE%B9)。

让每条活跃流保持在接收它的那个版本上。晋升或回滚时，只为新请求调整权重，然后排空你打算移除的版本。在那些请求完成或达到你记录在案的截止时间之前，保持其副本运行。把超时设置覆盖到这段时间。参考[排空示例](./blue_green.md#%E6%8E%92%E7%A9%BA%E6%97%A2%E6%9C%89%E8%AF%B7%E6%B1%82)。

## 回滚

把金丝雀的权重设为 `0`，把稳定版恢复到 `100`。确认新请求到达稳定版。保存金丝雀的日志和指标，移除之前先排空它的既有请求。稳定版本必须仍然支持共享的数据库 schema。调整路由不会回滚迁移。要在一次流量切换之前测试整套替换版本，请使用[蓝绿部署](./blue_green.md)。
