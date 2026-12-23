---
title: "Kubernetes"
description: "用一条 Helm 命令在 Kubernetes 上安装 Lens，再通过 ingress 控制器将其暴露出去。"
slug: "/proxy/lens/deployment/kubernetes"
---

# Kubernetes

## 前提条件

需要 Helm 3.8 或更新版本，以及一个带有默认 StorageClass 的集群；否则请设置 `clickhouse.storageClassName`

chart 会把 Lens 连同它自己的 ClickHouse 一起装到持久卷上，并自动生成凭据。你不需要创建任何 Secret，Lens 也不使用 PostgreSQL

## 安装 chart {#new-deployment}

```sh
helm upgrade --install lens oci://ghcr.io/berriai/charts/lens \
  --namespace lens --create-namespace \
  --wait --timeout 10m
```

Argo CD 等 GitOps 工具在没有集群访问权限的情况下渲染 chart，此时自动生成的凭据会在每次同步时发生变化。这类场景请使用[预置的 Secret](./storage.md#gitops)

首次启动时，Lens Pod 会停留在 `Init` 状态，直到内置的 ClickHouse 开始响应。如果使用你自己的 ClickHouse，Lens 会不断重启，直到连接成功。持续失败时，请进行[存储与启动诊断](./configuration.md#%E6%95%85%E9%9A%9C%E6%8E%92%E6%9F%A5)

## 暴露 Lens {#ingress}

将以下覆盖项保存为 `values.yaml`，并替换其中的主机名、你已安装控制器对应的 ingress class，以及存放该主机名证书的 TLS Secret

```yaml title="values.yaml"
publicUrl: https://lens.example.com
ingress:
  enabled: true
  className: <your-ingress-class>
  host: lens.example.com
  tls:
    - secretName: lens-tls
      hosts: [lens.example.com]
```

在安装命令后追加 `--values values.yaml` 再次运行。然后检查 Lens 是否就绪：

```sh
curl --fail https://lens.example.com/health/ready
```

## 登录

打开 `https://lens.example.com/ui/`，展开 **Admin token**，粘贴自动生成的管理员令牌。用以下命令读取令牌：

```sh
kubectl --namespace lens get secret lens-admin \
  -o jsonpath='{.data.admin-token}' | base64 --decode
```

接下来，[发送你的第一条追踪记录](../first-trace.md)

## 连接已有的 LiteLLM 网关 {#existing-deployment}

要让已在 Kubernetes 上运行的 LiteLLM 网关打开这份 Lens，请参照[将 Lens 接入你的网关](./litellm.md#helm)

## values.yaml 参考

全部配置项见[完整的 values.yaml](https://github.com/BerriAI/lens/blob/main/helm/lens/values.yaml)

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `publicUrl` | `""` | Lens 面向浏览器的访问源（origin），不含 `/ui/`。来自其他源的登录与保存请求都会被 Lens 拒绝。留空时，启用 ingress 则取 `ingress.host` 地址（设置了 `ingress.tls` 时为 `https`），否则为 `http://localhost:4318`。如果它与 `ingress.host` 指向不同的主机，安装会失败。 |
| `ingestionUrl` | `""` | Agent 发送追踪记录的目标地址。留空时使用 `publicUrl`。 |
| `ingress.enabled` | `false` | 创建 Ingress 资源。控制器需要另行安装。 |
| `ingress.className`、`ingress.host` | 均为 `""` | Ingress class 与主机名。启用 ingress 时主机名为必填。 |
| `ingress.annotations`、`ingress.tls` | `{}`、`[]` | 控制器配置以及 Kubernetes ingress TLS 条目。 |
| `service.type`、`service.nodePort` | `ClusterIP`、`null` | Service 类型。不用 ingress 时可改用 `NodePort` 或 `LoadBalancer` 访问 Lens，并把 `publicUrl` 设为浏览器打开的地址。 |
| `adminTokenSecret.name`、`.key` | `""`、`admin-token` | 存放管理员令牌的已有 Secret。name 留空时，chart 会生成 `lens-admin`。 |
| `gateway.enabled` | `false` | 允许来自 LiteLLM 网关的登录。参见[将 Lens 接入 LiteLLM](./litellm.md)。 |
| `gateway.secretName`、`serviceTokenSecret.name` | 均为 `""` | 存放两个网关连接值的已有 Secret。 |
| `clickhouse.storage`、`clickhouse.storageClassName` | `20Gi`、`null` | ClickHouse 卷的容量与 StorageClass。请按你的流量和保留时长设置容量。 |
| `clickhouseSecret.name`、`.key` | `""`、`url` | 存放[已有 ClickHouse](./storage.md) URL 的 Secret。设置后会替换内置实例。 |
| `retentionDays` | `14` | Lens 保留追踪数据的天数。 |
| `resources`、`clickhouse.resources` | CPU 请求 `100m`，内存请求 `256Mi` 与 `512Mi`，内存上限 `2Gi` 与 `4Gi` | Lens 与 ClickHouse 容器的资源配置。 |
| `extraEnv`、`extraEnvFrom` | 均为 `[]` | 额外的[环境配置](./configuration.md)，例如分析模型凭据。 |

## 升级

先[备份 ClickHouse](./storage.md)。然后用同一个 values 文件再次运行安装命令。Helm 会安装最新发布的 chart，并复用已生成的凭据和 ClickHouse 卷

想固定在某个 chart 版本上，请在安装命令中追加 `--version`，版本号从[版本与镜像](./releases.md)中选取
