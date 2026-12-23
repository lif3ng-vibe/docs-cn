---
title: 蓝绿部署
sidebar_label: 蓝绿部署
description: 测试一套替代的 LiteLLM 部署，切换入站流量并排空旧版本；让数据库变更对两个版本都保持兼容。
---

# 蓝绿部署

{/* keep-version-note */}

蓝绿部署（blue/green）会在升级期间让两套完整的 LiteLLM 实例同时可用。蓝色（blue）服务当前版本；绿色（green）运行新版本并接收测试流量。绿色通过你的检查后，把新请求切到它，并排空蓝色。

```mermaid
flowchart LR
    Clients[Apps] --> Ingress[Traffic switch]
    Ingress -->|100% before| Blue[Blue: current]
    Ingress -.->|100% after| Green[Green: new]
    Tests[Private tests] --> Green
    Blue --> State[PostgreSQL + Redis]
    Green --> State
```

## 准备替换部署

用固定的镜像版本部署绿色。使用与蓝色相同的数据库、加密盐（encryption salt）、身份验证设置和区域级 Redis。使用不同的服务名或后端池，让入站能够分别选中每个版本。两套实例都使用生产状态；会创建密钥或修改配置的测试会影响这份共享状态。

为两套实例及其数据库连接规划容量。通过绿色的私有测试路由运行 `/health/readiness`、一个带身份验证的模型请求和一个流式请求。在晋升之前检查模型权限、提供商凭据、花费记录和所需的回调。

## 切换入站流量

这个 [Gateway API HTTPRoute](https://gateway-api.sigs.k8s.io/guides/user-guides/traffic-splitting/) 示例假设已存在名为 `litellm-ingress` 的 HTTPS `Gateway`，以及同一命名空间中的 `litellm-blue` 和 `litellm-green` Service。每个 Service 都暴露 4000 端口，且只选中自己的版本。先在 Gateway 上配置 TLS，并在 Pod 上配置就绪探针。

```yaml title="litellm-route.yaml"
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
        - name: litellm-blue
          port: 4000
          weight: 100
        - name: litellm-green
          port: 4000
          weight: 0
```

切换时，把蓝色的权重设为 `0`、绿色的权重设为 `100`，然后应用该路由。确认控制器接受了路由，且新请求到达绿色。在路由变更生效、蓝色上的请求结束之前，保持蓝色可用。如果不使用 Gateway API，可以用负载均衡器后端权重或 Service 选择器实现同样的模式。

## 排空既有请求

流量权重只控制新请求，不会移动已经打开的流。移除蓝色之前，等待它的活跃请求归零，或到达你设定的排空截止时间。先弄清你的入站控制器如何处理持久连接与后端摘除。

对于 600 秒级别的请求，要为路由变更和进程清理预留额外的关闭时间。把下面的片段合并进每个 Deployment 的 Pod 规格中，并用你的工作负载实测这些取值：

```yaml title="Deployment pod template fragment"
spec:
  template:
    spec:
      terminationGracePeriodSeconds: 650
      containers:
        - name: litellm
          env:
            - name: GRACEFUL_SHUTDOWN_TIMEOUT
              value: "610"
          readinessProbe:
            httpGet:
              path: /health/readiness
              port: 4000
          lifecycle:
            preStop:
              exec:
                command: ["sh", "-c", "sleep 10"]
```

Kubernetes 会把 `preStop` 钩子计入 Pod 的终止宽限期。这段 sleep 给端点变更留出生效时间，但不会排空请求。让应用服务器和入站的超时设置与这份关闭预算相匹配，并用一条接近最大时长的流来测试。参见 [Pod 终止](https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/#pod-termination)与[服务器调优](../../server_tuning.md#%E8%AE%A9%E9%87%8D%E5%90%AF%E6%97%A0%E6%84%9F%E8%BF%9B%E8%A1%8C)。

LiteLLM 还提供一个可选的[排空端点](../../health.md#%E5%85%B6%E4%BB%96%E5%81%A5%E5%BA%B7%E7%AB%AF%E7%82%B9)。启用后，设置 `DRAIN_ENDPOINT_TOKEN` 以要求 `X-Drain-Token` 请求头。把访问限制在内部调用方。

## 保持迁移兼容

对共享数据库只运行一个迁移任务，并在两套服务实例上都设置 `DISABLE_SCHEMA_UPDATE=true`。协调各 Helm release，避免它们各自启动互相竞争的迁移。参见[迁移](../../prod.md#run-migrations-from-the-helm-presync-hook)。

确认绿色完成迁移之后，蓝色仍然可以正常读写。遵循该版本的迁移流程，并在生产之前先对一份数据库副本测试回滚。

## 回滚

如果绿色在切换后失败，把新请求路由回蓝色。蓝色必须仍然可用，且与当前 schema 兼容。移除之前先排空绿色。恢复旧的数据库备份可能丢弃新的密钥、配置和花费记录，不要把它用于常规的流量回滚。要逐步迁移流量，请使用[金丝雀发布](./canary.md)。
