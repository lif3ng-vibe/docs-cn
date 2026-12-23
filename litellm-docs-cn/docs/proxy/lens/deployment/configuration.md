---
title: "配置与故障排查"
description: "配置独立 Lens 的凭据、网络，以及可选的 LiteLLM 连接。"
slug: "/proxy/lens/deployment/configuration"
---

# 配置与故障排查

部署相关设置请以 [Lens 安装指南](https://github.com/BerriAI/lens/blob/main/deploy/lens/README.md) 为准。若要在已有项目中完成配置，[Set it up for me](https://github.com/BerriAI/lens/blob/main/docs/setup-with-agent.md) 提供了覆盖独立 Lens、网关连接与外部存储的提示词。

## 凭据

| 凭据 | 用途 |
| --- | --- |
| Lens 管理员令牌 | 登录独立 Lens 并管理其 API |
| Lens 追踪密钥 | 在分配的作用域内上传 Agent 遥测数据 |
| ClickHouse 凭据 | 让 Lens 初始化其存储并进行读写 |
| 分析或评估提供商密钥 | 让 Lens 调用已配置的提供商 |
| 网关服务与签名凭据 | 为可选的内部连接和受托身份提供认证 |
| LiteLLM 用户密钥或模型密钥 | 在网关既有的认证与模型规则下访问网关 |

独立版 starter 会在 `deploy/lens/.env` 中创建管理员令牌和数据库密码。[快速上手](./local.md)则会把它们写入下载的 `compose.yaml` 旁边的 `.env`。独立追踪安装需要这些凭据和一个追踪密钥。后台分析、Signals 与评估判分需要各自对应的模型或提供商配置。只有在连接 LiteLLM 时才需要网关连接密钥。

部署密钥务必保密，并与你的恢复材料一同保存。网关拥有自己的数据库和加密密钥，与 Lens 的 ClickHouse 存储相互独立。

## 发布端点 {#publish-trace-endpoint}

将 `LENS_PUBLIC_URL` 设置为浏览器访问的源（origin），例如 `https://lens.example.com`。starter 用它生成 UI、追踪地址和安全会话 Cookie。可以参照 [HTTPS 服务器示例](./server.md#3-route-https-traffic) 把独立版 UI 和 API 转发到 Lens 的 4318 端口。

如需单独的数据接入地址，可在 Lens 侧设置 `LITELLM_LENS_PUBLIC_URL`，或在 Helm chart 中设置 `ingestionUrl`。该地址默认使用 Lens 公共 URL。已有的路径前缀（如 `/lens-ingest`）要保留，并且不要带 `/v1/traces`，安装流程会自动补上这个后缀。

网关本身则单独使用 `LITELLM_LENS_URL` 建立私有连接，使用 `LITELLM_LENS_PUBLIC_URL` 作为浏览器与 Agent 使用的 Lens 地址。请从网关、浏览器和 Agent 实际所在的网络分别验证可达性。

在 Kubernetes 上，Lens 的 `publicUrl` 与网关的 `lens.publicUrl` 应使用可达的 HTTPS 源，并配置好 Ingress、DNS 与 TLS。网关的 `lens.url` 使用跨命名空间可达的 Lens Service 私有地址。端口转发只适合做初始健康检查，不能当作对外发布的端点。

## 在 Helm 中使用 Ingress {#dedicated-ingress}

独立的 Lens chart 在顶层提供 `publicUrl`、可选的 `ingestionUrl` 和 `ingress`。其 Ingress 可以承载独立版 UI 和 API。主机名、TLS 和 Ingress controller 的配置方法见[暴露 Lens](./kubernetes.md#ingress)。

LiteLLM chart 通过 `lens.enabled`、`lens.url`、`lens.publicUrl` 与 Secret 引用接入一个独立的 Lens 部署。参见[将 Lens 接入 LiteLLM](./litellm.md#helm)。该 chart 不接受 `lensWorker`，也不会部署 Lens 与 ClickHouse。

## 连接 Docker 网络 {#docker-network}

容器需要一个可达的服务地址。网关容器内的 `127.0.0.1` 指向它自身。请让 Lens 和网关加入同一个用户自定义网络（保留 Lens 原有的默认网络与存储网络），或者经由双方都能访问的另一个私有地址转发。

查看网关现有的网络配置（不做任何修改）：

```sh
docker inspect "<your-litellm-container>" --format '{{json .NetworkSettings.Networks}}'
```

共享网络的引用必须在两份 Compose 配置中都持久化，包括每次重建服务时保留网络覆盖设置。网关的私有 URL 请使用 Lens 的服务名和端口，例如 `http://lens:4318`。凭据与应用设置参见[将 Lens 接入 LiteLLM](./litellm.md)。

## 配置参考

| 配置项 | 服务 | 含义 |
| --- | --- | --- |
| `LENS_ADMIN_TOKEN` | Lens | 独立版管理员凭据 |
| `LENS_PUBLIC_URL` | Lens | 浏览器源，也是默认的数据接入地址 |
| `LITELLM_LENS_PUBLIC_URL` | Lens 与网关 | 在 Lens 侧，是向 Agent 公布的数据接入地址；在网关侧，是浏览器与 Agent 使用的 Lens 地址 |
| `LITELLM_LENS_URL` | 网关 | Lens 私有 API 的基础地址 |
| `LITELLM_LENS_SERVICE_TOKEN` | Lens 与网关 | 内部共享的服务凭据 |
| `LENS_GATEWAY_SECRET` | Lens 与网关 | 受托身份的共享签名凭据 |
| `CLICKHOUSE_URL`，或 host/user/password 相关配置 | Lens | ClickHouse HTTP 连接 |
| `CLICKHOUSE_DATABASE` | Lens | 所选数据库，独立 Lens 中默认为 `lens` |
| `AGENT_TRACING_RETENTION_DAYS` | Lens | 追踪记录保留时长，默认 14 天 |

已有的网关集成可以继续使用 `litellm` 这个 ClickHouse 数据库。请保留实际存放记录的数据库。服务端提供商配置参见[分析模型](https://github.com/BerriAI/lens/blob/main/docs/analysis.md)与 [Signals](https://github.com/BerriAI/lens/blob/main/docs/signals.md)。

## 可用性与扩缩容

独立 Lens 在接收请求之前会先初始化 ClickHouse 的 schema 和状态。缺少 Keeper 配置或权限不足都会导致无法就绪。参见[外部存储要求](./storage.md#external-clickhouse)。

多个 Lens 副本可以共享同一台受支持的 ClickHouse 服务器。Keeper 负责协调状态发布，但不会在服务器之间复制本地负载数据表。使用外部存储并不等于支持多服务器负载均衡或自动故障转移。

网关通过一条有界的异步队列转发遥测数据。Lens 不可用时，网关的常规推理照常进行，但遥测数据可能被延迟，或在重试和队列达到上限后被丢弃。Agent 侧导出器（exporter）有各自的重试机制。请针对你选定的部署方式和导出器实际验证故障期间的表现。

## 其他容器平台 {#other-container-platforms}

在托管的容器平台上，运行[版本与镜像](./releases.md#container-images)中已发布的镜像，并通过平台的私有配置提供 `LENS_ADMIN_TOKEN`、`LENS_PUBLIC_URL` 与 [ClickHouse 连接](./storage.md#external-clickhouse)。资源配置与沙箱设置请以发布版本中的 [Compose 配置](https://github.com/BerriAI/lens/blob/main/deploy/lens/compose.yaml)为参考。

请保留镜像的非 root 用户、只读文件系统、有界临时空间、裁剪后的 capabilities 和沙箱设置。服务端的分析运行时需要原生 Linux，并具备[计算沙箱](https://github.com/BerriAI/lens/blob/main/docs/sandbox.md)所需的 capabilities。

Lens 监听 4318 端口。`/health/live` 用于进程存活检查，`/health/ready` 用于就绪检查。

## 故障排查

全新安装 Helm chart 并使用捆绑 ClickHouse 时，Lens pod 会停留在 `Init` 状态，直到 ClickHouse 响应。使用自备 ClickHouse 时，Lens 会以 `Error: Storage(Storage(Transport))` 反复重启，直到连接成功。如果 ClickHouse 已 Ready 而上述状态仍在持续，请检查其 Service、凭据和日志。如果捆绑的 ClickHouse 一直处于 Pending，可用 `kubectl --namespace lens describe pvc` 检查其 PVC 与 StorageClass，把其中的 `lens` 替换为你的命名空间。持续存在的故障不要当作正常启动流程。

启动失败时，请检查 Docker 与服务日志。按[快速上手](./local.md)操作后，在存放已下载 `compose.yaml` 的文件夹中运行以下命令。最后一条命令用于检查就绪状态：

```sh
docker info
docker compose ps
docker compose logs --tail=100 lens clickhouse
curl --fail http://localhost:4318/health/ready
```

从解压后的发布包或 Lens 源码仓库运行时，请显式指定 Compose 文件：

```sh
docker compose -f deploy/lens/compose.yaml ps
docker compose -f deploy/lens/compose.yaml logs --tail=100 lens clickhouse
```

| 现象 | 检查要点 |
| --- | --- |
| Lens 未达到就绪状态就失败 | ClickHouse 连通性、KeeperMap 配置，以及 schema 和写入权限 |
| 网关报告 Lens 不可用 | 私有 API URL、服务凭据与签名凭据是否匹配、契约是否兼容，以及 Lens 是否就绪 |
| Agent 无法上传 | 接入地址是否可达、路径前缀是否保留，以及追踪密钥是否有效 |
| HTTPS 下独立版登录失败 | `LENS_PUBLIC_URL` 是否正确、HTTPS 转发信息是否完整，以及管理员令牌是否保留 |
| 未配置分析提供商 | 应用分析模型设置及其服务端凭据，重启后在 Developer 视图中检查 **Settings > Models & analysis** |
| 替换后找不到已保存的追踪记录 | 核对原始数据库、持久化卷以及当前用户的作用域 |

连接问题解决后，请完成[首条追踪记录检查](../deployment.md#check-the-installation)。健康检查通过并不代表存储数据或提供商访问正常。
