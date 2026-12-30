---
title: "将 Lens 接入你的网关"
description: "将运行中的 Lens 服务连接到你的网关，并从 LiteLLM 侧边栏打开。"
slug: "/proxy/lens/deployment/litellm"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 将 Lens 接入你的网关 {#add-lens-to-litellm}

只需连接一次 Lens，用户就能用现有的登录和团队权限从 LiteLLM 侧边栏打开它。当他们的应用或编码智能体（coding agent）经由网关发送追踪记录时，Lens 会把会话归属到密钥对应的用户和团队，并把模型调用与网关的花费记录对应起来。[网关权限](https://docs.litellm.ai/docs/proxy/lens/rbac)

你需要一个运行中的 Lens 服务，并且能访问两个部署的设置。网关管理员会成为 Lens 管理员。要在仪表板中使用 Developer 和 Internal 视图，请使用 Lens 0.13.0 搭配 [LiteLLM v1.113.0](https://github.com/BerriAI/litellm/releases/tag/v1.113.0)，该版本会从你的 Lens 服务加载 UI。LiteLLM v1.111.1 内置的是旧版 Lens UI。你也可以直接打开 Lens 独立地址，使用你所安装的 Lens 版本提供的功能。{/* keep-version-note: The gateway and Lens builds differ in their embedded authentication support. */}

## 1. 获取 Lens 地址

如果 Lens 已经在运行，直接使用其现有 URL 并进入第 2 步。例如 Render 服务使用其公网 HTTPS URL。这里要填应用本身的 URL，而不是 Render 仪表板的 URL。

如果尚未安装 Lens，请先完成[独立部署快速上手](./local.md)、[服务器部署](./server.md)或 [Helm 部署](./kubernetes.md#new-deployment)，再回到本页。

确认 Lens 已就绪。将示例 URL 替换为你自己的：

```sh
curl --fail https://lens.example.com/health/ready
```

应返回 HTTP 200。网关也必须能访问到该服务。网关容器无法通过 `localhost` 访问位于另一容器或另一主机上的 Lens。

## 2. 创建两个连接密钥

如果 Lens 已经连接过某个网关，请复用现有的 `LITELLM_LENS_SERVICE_TOKEN` 和 `LENS_GATEWAY_SECRET`，不要在添加本次连接时轮换它们。

如果是新连接，请在私密终端中生成两个不同的密钥：

```sh
openssl rand -hex 32
openssl rand -hex 32
```

将第一个保存为 `LITELLM_LENS_SERVICE_TOKEN`，第二个保存为 `LENS_GATEWAY_SECRET`，存入你的密钥管理器（secret manager）。稍后要给两个服务提供同一对值。

| 值 | 用途 |
| --- | --- |
| `LITELLM_LENS_SERVICE_TOKEN` | 验证 LiteLLM 发往 Lens 的内部请求 |
| `LENS_GATEWAY_SECRET` | 让 Lens 能校验 LiteLLM 传来的用户身份 |

这两个密钥独立于 Lens 管理员令牌、Agent 追踪密钥和 LiteLLM 模型密钥。不要把它们的值提交进 Git、写入浏览器端代码或共享日志。

## 3. 将密钥添加到 Lens

在**现有的 Lens 服务**上添加以下环境变量：

```dotenv
LITELLM_LENS_SERVICE_TOKEN=YOUR_SERVICE_SECRET
LENS_GATEWAY_SECRET=YOUR_SIGNING_SECRET
```

将各占位符替换为第 2 步中生成的对应值，Lens 的其他设置保持不变。

<Tabs groupId="lens-host">
<TabItem value="render" label="Render">

在 Render 仪表板中打开你的 Lens 服务，选择 **Environment**，添加这两个变量，然后保存并重新部署。等待部署状态变为 **Live**。

</TabItem>
<TabItem value="compose" label="Docker Compose">

如果你是通过[快速上手](./local.md)启动的 Lens，请把这两个变量加入下载的 `compose.yaml` 旁边的 `.env`，然后在该目录执行：

```sh
docker compose up -d --wait
```

如果你运行的是[发行包](./server.md)，则改为加入 `deploy/lens/.env`，然后在 `lens-0.13.0` 目录执行：

```sh
docker compose -f deploy/lens/compose.yaml up -d --wait
```

</TabItem>
<TabItem value="other" label="Helm 或其他平台">

**Helm**：在 Lens 命名空间和网关命名空间各创建一个同时包含这两个值的 Secret。Secret 引用无法跨命名空间。将两个占位符替换为第 2 步中的值：

```sh
SERVICE_TOKEN=YOUR_SERVICE_SECRET
GATEWAY_SECRET=YOUR_SIGNING_SECRET
for namespace in lens litellm; do
  kubectl --namespace "$namespace" create secret generic lens-connection \
    --from-literal=service-token="$SERVICE_TOKEN" \
    --from-literal=gateway-secret="$GATEWAY_SECRET"
done
```

将以下值加入 Lens 的 `values.yaml`，然后再次运行它的[安装命令](./kubernetes.md#new-deployment)：

```yaml title="values.yaml"
gateway:
  enabled: true
  secretName: lens-connection
serviceTokenSecret:
  name: lens-connection
```

**其他平台**：通过 Lens 服务的环境设置为它添加这两个变量，然后重新部署

</TabItem>
</Tabs>

部署完成后，重复第 1 步的就绪检查。

## 4. 配置 LiteLLM

将以下变量添加到 LiteLLM 服务。如果采用网关与后端分离的部署方式，两个服务都要提供：

```dotenv
LITELLM_LENS_URL=https://lens.example.com
LITELLM_LENS_PUBLIC_URL=https://lens.example.com
LITELLM_LENS_SERVICE_TOKEN=YOUR_SERVICE_SECRET
LENS_GATEWAY_SECRET=YOUR_SIGNING_SECRET
```

填入你的 Lens URL 以及第 2 步中相同的两个密钥。两个 URL 都不要以 `/ui/` 或 `/v1/traces` 结尾。

`LITELLM_LENS_URL` 是网关实际调用的地址；`LITELLM_LENS_PUBLIC_URL` 是浏览器和 Agent 导出器使用的 Lens 地址。两者可以是同一个 HTTPS URL。如果前者使用内网地址，后者仍必须能被浏览器和 Agent 访问到。

在 Kubernetes 上，网关连接使用 Lens Service 的内网地址，导出器则使用可访问的 HTTPS 源（origin）

设置 `LITELLM_LENS_URL` 即会启用 Lens 连接，因此没有 `config.yaml` 的网关（例如 [Docker 快速上手](../../docker_quick_start.md)）无需其他改动。如果你的网关有 `config.yaml`，也可以在其中声明该存储，同时保留其模型列表和其他设置：

```yaml
general_settings:
  tracing:
    store:
      type: lens
```

通过你惯用的网关部署方式使配置生效

### Helm

[LiteLLM chart](https://docs.litellm.ai/docs/proxy/deploy/helm) 会通过它的 values 设置这四个变量。把以下内容加入网关的 `values.yaml`，保留其原有设置，然后升级 release。该 chart 不会安装 Lens：

```yaml title="values.yaml"
lens:
  enabled: true
  url: http://lens.lens.svc.cluster.local:4318
  publicUrl: https://lens.example.com
  gatewaySecret:
    name: lens-connection
  serviceTokenSecret:
    name: lens-connection
gateway:
  config:
    proxy_config:
      general_settings:
        tracing:
          store:
            type: lens
```

`lens.url` 是 Service 的内网地址，即 `http://<release>.<namespace>.svc.cluster.local:4318`；`lens.publicUrl` 是 Lens 的 ingress 地址

### Docker Compose

Lens 只在宿主机的 `127.0.0.1` 上发布 4318 端口，网关容器无法访问。当两者运行在同一台 Docker 主机上时，把网关接入 Lens 已创建的 `lens_default` 网络。这样网关容器就能通过 `http://lens:4318` 访问 Lens，而 Lens 的 Compose 文件无需改动。先确认该网络存在：

```sh
docker network inspect lens_default --format '{{.Name}}'
```

在网关的 Compose 目录中，把上述四个变量保存到 `lens-gateway.env`，并将 `LITELLM_LENS_URL` 设为 `http://lens:4318`。公开 URL 必须保持对 Agent 可访问。不要把该文件提交进 Git，并用 `chmod 600 lens-gateway.env` 限制访问权限。

在网关的 Compose 文件（例如 [Docker 快速上手](../../docker_quick_start.md)中的 `docker-compose.quickstart.yml`）里，为现有的网关服务加入该文件和该网络。保留其原有的 `env_file` 和 `networks` 条目，并保留 `default`，让网关仍能访问它的数据库：

```yaml
services:
  litellm:
    env_file:
      - lens-gateway.env
    networks: [default, lens]

networks:
  lens:
    name: lens_default
    external: true
```

如果网关在另一台主机上，或网络布局不同，请参阅 [Docker 网络](./configuration.md#docker-network)。

显式声明的 `environment` 条目会覆盖 `env_file`，请同步更新这四个变量的既有定义，确保二者一致。分离部署时，网关和后端/API 服务都要加入该文件。现有的数据库、卷和模型配置保持不变。

重建网关容器以加载配置。把 `litellm` 替换为你的服务名（`docker compose config --services` 会列出所有服务名）；如果后端是独立服务，也一并包含：

```sh
docker compose up -d --no-deps litellm
```

继续使用你惯用的 Compose 文件和项目参数。这一步会重启所选服务，可能中断正在处理的请求。然后继续进行下文的连接检查。

## 5. 在网关中打开 Lens

以网关管理员身份登录 LiteLLM 仪表板，在侧边栏中选择 **Lens**。你的网关会话会直接打开 Lens，新工作区在 Internal 视图的 **Overview** 页打开。在顶栏选择 **Developer**，即可按照 [Developer 视图指南](https://docs.litellm.ai/docs/proxy/lens/agent-development)查看你自己的智能体。

想看到第一条会话，请[接入编码智能体](../coding-agents.md)，并用它的网关密钥运行一个任务。在 **Demo data** 关闭的状态下打开 **Traces**。网关会把新的追踪记录归属到密钥对应的用户和团队，已有的独立部署追踪记录则保留原有归属。

### 在 Lens 登录页提供“使用 LiteLLM 登录” {#log-in-with-litellm}

直接打开 Lens 地址的人也可以用 LiteLLM 登录，并获得同样的网关权限。把浏览器访问网关所用的地址添加到 Lens 服务，然后重新部署 Lens：

```dotenv
LENS_GATEWAY_PUBLIC_URL=https://litellm.example.com
```

在 Lens Helm chart 上通过 `extraEnv` 设置它。网关的 `LITELLM_LENS_PUBLIC_URL` 必须是浏览器访问 Lens 所用的地址，因为登录完成后网关会把浏览器送回这里。之后，Lens 登录页上的 **Log in with LiteLLM** 会把用户带往网关完成登录。请使用支持 Lens 浏览器登录的网关构建，例如 [LiteLLM v1.113.0](https://github.com/BerriAI/litellm/releases/tag/v1.113.0)。{/* keep-version-note: The gateway build must implement the Lens sign-in flow. */}

通过网关正常发起一次模型请求，确认原有的模型连接依然可用。接入 Lens 不要求更改智能体使用的模型端点或模型密钥。

## 连接不上时的排查

| 现象 | 排查方向 |
| --- | --- |
| Lens 仍显示安装引导 | 确认四个网关变量都已注入正在运行的服务，再检查其版本。 |
| Lens 已配置但无法访问 | 检查 `/health/ready`、网关到 Lens 的网络连通性，以及两个密钥是否一致。 |
| 能打开 Lens 但看不到新追踪 | 如果智能体经网关发送遥测数据，检查它的 OTLP 端点是否为网关地址，以及是否携带了 LiteLLM 密钥。如果它直接发送到 Lens，检查公开的上报 URL，并改用追踪密钥。两个连接密钥都不能用于上传。 |
| 某个用户看不到已有追踪 | 检查追踪密钥的用户/团队范围，并用管理员账号检查工作区。 |

如需通过 API 检查连接状态，可使用 LiteLLM 管理员凭据调用网关上的 `GET /lens/service`。连接就绪时会返回 `connected: true`、`status.storage_ready: true`、`status.credentials_ready: true` 和 `status.public_contract: 1`。请妥善保管该凭据。在 LiteLLM Helm chart 上，请通过 ingress 或直接请求后端 Service 发送该请求；网关 Service 对该路径返回 404。

**可选**：如果需要针对你的部署环境调整这些步骤，可以把[现有 LiteLLM 接入提示词](https://github.com/BerriAI/lens/blob/main/docs/setup-with-agent.md#add-lens-to-existing-litellm)复制给你的编码智能体，告知它 Lens 已在运行并提供服务 URL。密钥请通过密钥管理器共享。
