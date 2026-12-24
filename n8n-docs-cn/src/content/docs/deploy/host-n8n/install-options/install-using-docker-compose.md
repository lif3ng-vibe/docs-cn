---
title: "使用 Docker Compose 安装"
description: "为自托管的 n8n 搭建 Docker Compose 环境，包括 n8n Assistant 所需的沙箱栈。"
---


为自托管的 n8n 搭建 Docker Compose 环境，包括 n8n Assistant 所需的沙箱栈。

## 本指南面向谁

本指南带你亲手搭建自己的 Docker Compose 环境，包括为 n8n Assistant 提供支持的沙箱栈。如果你想要完全掌控配置，或者需要把 n8n 并入现有的 Compose 项目，就用它。

这套配置中的沙箱面向开发和测试，不适合生产环境。生产环境的沙箱选项参见[设置 n8n Assistant](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/)。

如果你只是想快速跑起 n8n（以及 n8n Assistant）、不想自己写任何文件，请改用[一行命令安装](/deploy/host-n8n/install-options/one-line-setup/)，它会自动完成下面的一切。

## 开始前的准备

* Docker Engine 和 Docker Compose v2。运行 `docker compose version` 检查。
* 至少 4 GB 内存和 2 个 vCPU。运行 AI 生成代码的沙箱（`sandbox-runner-1`）使用 Docker-in-Docker，比普通容器需要更多余量。

:::caution
`sandbox-runner-1` 以 `privileged: true` 和 Docker-in-Docker 方式运行。这是一种弱隔离：逃逸出沙箱的代码可以触达宿主机。请把这套环境运行在专用的主机或 VM 上，不要与其他任何东西混用。
:::

:::note
**Windows 用户**：请使用 WSL，配合 Docker Desktop（WSL2 后端）或直接安装在 Linux 发行版里的 Docker Engine。项目文件夹要放在 WSL 文件系统内（例如 `~/n8n`），不要放在 `/mnt/c/...` 之下。跨这一边界的绑定挂载很慢，还可能引发权限问题。
:::

## 第 1 步：创建项目文件夹

```bash
mkdir n8n && cd n8n
```

## 第 2 步：创建 `.env`

这个文件存放要运行的版本号，以及沙箱服务之间互相通信所用的密钥。创建一个名为 `.env` 的文件，把占位符换成你自己的值，并确保它不进入版本控制。

```
# n8n 版本 - 从 https://github.com/n8n-io/n8n/releases 获取最新稳定版的版本号
N8N_VERSION=change-me-version-number

# 沙箱服务版本 - API、runner 和 sandbox 镜像共用同一个发布版本。
# 从 https://github.com/n8n-io/n8n-sandbox-service/releases 获取最新稳定 "service" 发布的版本号（不要用 staging 预发布版）
N8N_SANDBOX_VERSION=change-me-sandbox-version-number

# n8n 任务运行器认证。使用你自己生成的随机密钥。
N8N_RUNNERS_AUTH_TOKEN=change-me-runner-auth-token

# 沙箱服务密钥——自己取值
SANDBOX_API_KEYS=change-me-api-key
SANDBOX_RUNNER_REGISTRATION_TOKEN=change-me-registration-token
SANDBOX_API_RUNNER_REGISTRATION_TOKEN=change-me-registration-token
SANDBOX_RUNNER_API_KEYS=change-me-runner-key

# 必须与上面 SANDBOX_API_KEYS 中的某个值一致——这是 n8n 向沙箱认证的方式
N8N_SANDBOX_SERVICE_API_KEY=change-me-api-key

# 网络搜索：内置 SearXNG 实例的密钥——自己取值
SEARXNG_SECRET=change-me-searxng-secret
N8N_INSTANCE_AI_SEARXNG_URL=http://searxng:8080
```

暂时还不需要 AI 提供方的密钥；等一切跑起来之后，参见下文[启用 n8n Assistant](#可选启用-n8n-assistant)。

## 第 3 步：创建 `searxng-settings.yml`

原版 SearXNG 镜像只提供 HTML；n8n 的网络搜索需要它的 JSON API，这个文件就是用来开启它的。

```yaml
use_default_settings: true
search:
  formats:
    - html
    - json
```

## 第 4 步：创建 `compose.yml`

它定义你要搭建的每一个服务：n8n 本身、让 n8n Assistant 安全运行代码的沙箱栈，以及用于网络搜索的 SearXNG。

[📄 get-n8n-compose.yml（GitHub 上的源文件）](https://github.com/n8n-io/n8n/blob/master/docker/get-n8n-compose.yml)

## 你刚刚搭建了什么

| 组件                 | 用途                                                                                               |
| -------------------- | -------------------------------------------------------------------------------------------------- |
| **n8n**              | 工作流编辑器本身，访问地址为 `http://localhost:5678`。                                             |
| **sandbox-certs**    | 只运行一次，生成其他沙箱服务所需的 TLS 证书，然后退出。                                            |
| **sandbox-api**      | n8n Assistant 需要运行代码时，n8n 与之通信的控制平面。                                             |
| **sandbox-runner-1** | 真正干活的部分；一个特权的 Docker-in-Docker 容器，负责创建并运行沙箱。                             |
| **searxng**          | 为 n8n Assistant 内置的网络搜索后端。                                                              |

这里捆绑的是 n8n 自带的沙箱（`n8n-sandbox`），仅用于开发和测试。它的 runner 是特权的，因此隔离能力较弱。对于生产实例，n8n 推荐使用带 Sysbox runner 的 n8n sandbox service，最好部署在 Kubernetes 上。如果第三方会处理你的工作流数据，Daytona 是一个托管式替代方案。各个选项的配置方法参见[设置 n8n Assistant](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/)。

这里没有定义数据库服务。n8n 会回退到内置的 SQLite 数据库。`get-n8n-compose.yml` 中的 `n8n-data` 卷存放数据库和 n8n 的加密密钥，因此你的数据可以在重启和容器重建后保留。生产实例请换成 Postgres，参见下文[用 PostgreSQL 替代 SQLite](#可选用-postgresql-替代-sqlite)。

## 第 5 步：启动所有服务

```bash
docker compose up -d
docker compose ps
```

等待 `sandbox-api` 显示 `healthy`；随后 `sandbox-runner-1` 和 `n8n` 会自动启动。

## 第 6 步：验证是否正常

```bash
# n8n 可以访问 sandbox-api
docker compose exec n8n wget -qO- http://sandbox-api:8080/healthz

# runner 已向 API 注册
docker compose logs sandbox-api | grep -i runner

# n8n 已启动
curl -sf http://localhost:5678/healthz
```

用浏览器打开 `http://localhost:5678` 即可启动 n8n。

## 可选：启用 n8n Assistant

以上内容运行的是完整的沙箱栈。要使用 n8n Assistant，还需要配置一个模型提供方。打开 **Instance settings** > **Assistant**，在那里添加你的模型 API 密钥。如果想在首次登录前就配置好，可以使用 `.env`：

1. 把你的 AI 提供方密钥加入 `.env`：

   ```
   N8N_INSTANCE_AI_MODEL_API_KEY=sk-ant-xxx
   ```
2. 重启 n8n 让它读取变更：

   ```bash
   docker compose up -d n8n
   ```

在自托管的 Business 和企业版套餐上，请使用 n8n 3.6.0 或更高版本。如果 n8n Assistant 处于禁用状态，实例所有者或管理员可以[启用它](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/#启用-n8n-assistant)。

网络搜索默认通过内置的 SearXNG 服务运行。如果你更想用 Brave Search，可以在 UI 里设置，或把你的 Brave API 密钥加入 `.env`；一旦设置，它会优先于 SearXNG：

```
INSTANCE_AI_BRAVE_SEARCH_API_KEY=BSA-xxx
```

完整的设置步骤（包括受支持的模型提供方）见[设置 n8n Assistant](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/)。

## 可选：用 PostgreSQL 替代 SQLite

SQLite 用于试水完全没问题，但对于要服务较多用户、或要全天候运行大量工作流的生产实例，请改用 Postgres。

1. 把 Postgres 凭据加入 `.env`，与沙箱密钥放在一起：

   ```
   POSTGRES_USER=change-me-user
   POSTGRES_PASSWORD=change-me-password
   POSTGRES_DB=n8n
   ```
2. 向 `compose.yml` 添加一个 `postgres` 服务，并为它的数据添加一个卷：

   ```yaml
   volumes:
     db-storage:

   services:
     postgres:
       image: postgres:18
       restart: always
       environment:
         POSTGRES_USER: ${POSTGRES_USER}
         POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
         POSTGRES_DB: ${POSTGRES_DB}
         PGDATA: /var/lib/postgresql/data
       volumes:
         - db-storage:/var/lib/postgresql/data
       healthcheck:
         test: ["CMD-SHELL", "pg_isready -h localhost -U ${POSTGRES_USER} -d ${POSTGRES_DB}"]
         interval: 5s
         timeout: 5s
         retries: 10
   ```

   <div data-gb-custom-block data-tag="hint" data-style="warning" class="hint hint-warning"><p>Postgres 18 改变了默认的数据存储位置。设置 `PGDATA` 可以让它留在与早期版本相同的文件夹里，卷挂载保持不变。不要删除这一行：否则 Postgres 18 会写到卷没有覆盖的位置，你的数据库启动后会是空的。</p></div>

   <div data-gb-custom-block data-tag="hint" data-style="warning" class="hint hint-warning"><p>已经在运行旧版 Postgres？直接跳到 18 属于大版本升级，Postgres 无法打开由更早大版本写入的数据目录。在现有环境上直接改镜像标签会以 `database files are incompatible with server` 失败。你的数据不会丢。先用 `pg_dumpall` 备份，然后按照官方的 [PostgreSQL 升级指南](https://www.postgresql.org/docs/18/upgrading.html)操作。</p></div>
3. 把以下配置加入 n8n 服务的 environment 块，让它也等待 Postgres 就绪：

   ```yaml
   environment:
         # 你已有的 N8N_ENABLED_MODULES、N8N_INSTANCE_AI_* 设置保持不变
         DB_TYPE: postgresdb
         DB_POSTGRESDB_HOST: postgres
         DB_POSTGRESDB_PORT: '5432'
         DB_POSTGRESDB_DATABASE: ${POSTGRES_DB}
         DB_POSTGRESDB_USER: ${POSTGRES_USER}
         DB_POSTGRESDB_PASSWORD: ${POSTGRES_PASSWORD}
     depends_on:
       sandbox-api:
         condition: service_healthy
       postgres:
         condition: service_healthy
   ```
4. 重启所有服务：

   ```bash
   docker compose up -d
   ```

   n8n 会在启动时自行迁移到新的 Postgres 数据库。现有的 SQLite 数据不会自动迁移过来。这套配置面向全新实例，不适用于就地迁移。

   <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p>想要更加固的配置，例如专用的非 root Postgres 用户和外部任务运行器，参见 n8n hosting 仓库中的 [`withPostgres` 示例](https://github.com/n8n-io/n8n-hosting/tree/main/docker-compose/withPostgres)。</p></div>

## 故障排查

| 症状                                                                    | 可能原因                                                                                                                                                                                                                                                                                                                                                  |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sandbox-api` 或 `sandbox-runner-1` 启动失败，证书报错                  | `sandbox-certs` 没有执行完成。检查 `docker compose logs sandbox-certs`。                                                                                                                                                                                                                                                                                  |
| `sandbox-api` 一直不变成 `healthy`                                      | 查看它的日志；同时确认该镜像里确实存在 `wget`。                                                                                                                                                                                                                                                                                                           |
| `sandbox-runner-1` 启动时崩溃循环，报 `... must be set` 错误            | 缺少必需的环境变量，最常见的是 `SANDBOX_RUNNER_API_KEYS`、`SANDBOX_RUNNER_REGISTRATION_TOKEN` 或 `SANDBOX_API_RUNNER_REGISTRATION_TOKEN`。要查看 runner 要求的全部环境变量，可在 runner 容器内运行 `strings /usr/local/bin/sandbox-runner \| grep -oE 'SANDBOX_[A-Z_]+ must be set'`。                                                                |
| runner 一直未向 API 注册                                                | `SANDBOX_RUNNER_REGISTRATION_TOKEN`/`SANDBOX_API_RUNNER_REGISTRATION_TOKEN` 不匹配，或 `SANDBOX_RUNNER_API_GRPC_ADDR` 配错了。                                                                                                                                                                                                                            |
| n8n 的沙箱调用失败                                                      | `.env` 中的沙箱 URL/密钥与 `sandbox-api` 的地址或 `SANDBOX_API_KEYS` 不匹配。                                                                                                                                                                                                                                                                             |
| Linux 上正常，WSL 上失败                                                | 通常是绑定挂载路径问题。把项目放在 WSL 文件系统内，不要放在 `/mnt/c/...`。                                                                                                                                                                                                                                                                                |

## 安全清单

* `sandbox-runner-1`（`privileged: true`，Docker-in-Docker）绝不暴露到公共互联网。把它等同于宿主机的 root 权限对待。
* 同一台主机或 VM 上不要运行 Compose 栈之外的任何东西。如果代码逃逸出沙箱，它能触达该主机上的一切。
* 这套环境不是你的生产沙箱。生产环境请使用带 Sysbox runner 的 n8n sandbox service，最好部署在 Kubernetes 上。如果第三方会处理你的工作流数据，Daytona 是一个托管式替代方案。参见[设置 n8n Assistant](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/)。
* 云防火墙上只开放 n8n 的端口。
* `SANDBOX_API_KEYS`、注册令牌和 runner 密钥都要唯一，不能保留 `change-me-...` 占位值，并定期轮换。
* `sandbox-api` 和 `sandbox-runner-1` **不要**使用 `env_file: .env`。每个容器只在 `environment` 块中显式获得它需要的特定变量。模型 API 密钥、Brave 密钥、Postgres 密码和 n8n 加密密钥都绝不进入沙箱容器。
* `sandbox-tls` 卷下的 mTLS 密钥（包括根 CA 密钥）权限锁定为 `0600`，且只归需要它们的服务所有（`sandbox-api` 拥有自己的密钥；runner 的密钥和 CA 密钥归 root）。任何一个都不能全局可读。
* 你有重新生成 `sandbox-tls` 卷的计划。`sandbox-certs` 生成的证书不会自动续期。

## 服务架构

```mermaid
flowchart LR
    subgraph compose["docker-compose.yml (one project)"]
        n8n["n8n"]
        certs["sandbox-certs<br/>(runs once, then exits)"]
        api["sandbox-api"]
        runner["sandbox-runner-1<br/>(privileged, DinD)"]
        sandboxes["sandbox containers<br/>(per execution)"]

        certs -.->|TLS certs| api
        certs -.->|TLS certs| runner
        n8n -->|HTTP :8080| api
        api -->|control gRPC| runner
        runner --> sandboxes
    end

    classDef oneshot fill:#eee,stroke:#999,stroke-dasharray: 3 3;
    class certs oneshot
```

n8n 把代码执行请求发给 `sandbox-api`，后者交给 `sandbox-runner-1`，由它创建并运行实际的沙箱容器。`sandbox-runner-1` 是其中的特权组件。在生产环境中，Kubernetes 上的 Sysbox runner 会取代它。`sandbox-certs` 在启动时运行一次，生成另外两者所需的 TLS 证书，然后退出；其他一切都要等它完成。

## 相关资源

* [安装选项](/deploy/host-n8n/install-options/)
* [一行命令安装](/deploy/host-n8n/install-options/one-line-setup/)
* [使用 npm 安装](/deploy/host-n8n/install-options/install-with-npm/)
* [使用 Docker 安装](/deploy/host-n8n/install-options/install-with-docker/)
* [使用 Helm 安装](/deploy/host-n8n/install-options/install-with-helm/)
* [生产环境要求](/deploy/host-n8n/install-options/production-requirements/)
* [使用云服务商](/deploy/host-n8n/install-options/use-a-cloud-provider/)
* [设置 n8n Assistant](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/)
