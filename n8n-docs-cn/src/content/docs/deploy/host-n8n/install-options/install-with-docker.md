---
title: "使用 Docker 安装"
---


:::caution
**本内容已过时。** 推荐的安装方式请参阅[使用 Docker Compose 安装](/deploy/host-n8n/install-options/install-using-docker-compose/)。
:::

## Docker 安装 <a id="docker-installation"></a>

对于大多数自托管需求，n8n 推荐使用 [Docker](https://www.docker.com/)。它提供干净、隔离的环境，避免操作系统和工具链的不兼容问题，并让数据库和环境管理更简单。

你也可以在 Docker 中配合 [Docker Compose](/deploy/host-n8n/install-options/use-a-cloud-provider/use-docker-compose/) 使用 n8n。各种架构的 Docker Compose 配置可以在 [n8n-hosting 仓库](https://github.com/n8n-io/n8n-hosting)中找到。

:::note
**自托管的知识前提**

自托管 n8n 需要一定的技术知识，包括：

* 搭建和配置服务器与容器
* 管理应用资源与扩展
* 保护服务器和应用的安全
* 配置 n8n

n8n 建议只有专家用户才自行托管。操作失误可能导致数据丢失、安全问题和服务中断。如果你没有管理服务器的经验，n8n 推荐使用 [n8n Cloud](https://n8n.io/cloud/)。
:::

你也可以跟着这个视频指南操作：

[▶ 嵌入视频 / 内容](https://www.youtube.com/embed/6ET3G7GiqZA?si=mwCKbtyLqNCRc2pa)

### 前提条件 <a id="prerequisites"></a>

继续之前，先安装 Docker：

* [Docker Desktop](https://docs.docker.com/get-docker/) 适用于 Mac、Windows 和 Linux。Docker Desktop 包含 Docker Engine 和 Docker Compose。
* [Docker Engine](https://docs.docker.com/engine/install/) 和 [Docker Compose](https://docs.docker.com/compose/install/linux/) 也以独立软件包的形式提供给 Linux。没有图形环境的 Linux 机器，或者你不想用 Docker Desktop UI 时，选这个。

:::note
**stable 与 beta 版本**

n8n 大多数周都会发布一个新的次版本。`stable` 版本面向生产使用。`beta` 是最新发布的版本，可能不稳定。报告问题请使用[论坛](https://community.n8n.io/c/questions/12)。

当前 `stable`：3.7.5 当前 `beta`：3.8.1
:::

### 启动 n8n <a id="starting-n8n"></a>

在终端中运行以下命令，把 `<YOUR_TIMEZONE>` 占位符替换为[你的时区](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones#List)：

```shell
docker volume create n8n_data

docker run -it --rm \
 --name n8n \
 -p 5678:5678 \
 -e GENERIC_TIMEZONE="<YOUR_TIMEZONE>" \
 -e TZ="<YOUR_TIMEZONE>" \
 -e N8N_ENFORCE_SETTINGS_FILE_PERMISSIONS=true \
 -v n8n_data:/home/node/.n8n \
 n8nio/n8n
```

这条命令会创建一个存储持久化数据的卷，下载所需的 n8n 镜像，并用以下设置启动容器：

* 映射并暴露宿主机上的 `5678` 端口。
* 设置容器的时区：
  * `TZ` 环境变量设置系统时区，控制 `date` 等脚本和命令的返回结果。
  * [`GENERIC_TIMEZONE` 环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/timezone-and-localization/)为定时类节点设置正确的时区，例如 [Schedule Trigger 节点](/integrations/builtin/core-nodes/n8n-nodes-base-scheduletrigger/)。
* 对 n8n 配置文件强制执行安全的文件权限。
* 把 `n8n_data` 卷挂载到 `/home/node/.n8n` 目录，让数据在容器重启后得以保留。

:::caution
**功能可用性**

`N8N_RUNNERS_ENABLED` 自 n8n 2.0 起已弃用，你不再需要设置它。n8n 1.x 仍然支持该变量，此时必须将其设为 `true` 才能启用任务运行器。
:::

运行起来后，打开 <http://localhost:5678> 即可访问 n8n。

### 配合 PostgreSQL 使用 <a id="using-with-postgresql"></a>

默认情况下，n8n 使用 SQLite 保存凭据[^1]、历史执行和工作流。n8n 也支持 PostgreSQL，可通过下文详述的环境变量进行配置。

:::note
**仍建议持久化 `.n8n` 目录**

使用 PostgreSQL 时，n8n 不再需要用 `.n8n` 目录存放 SQLite 数据库文件。但该目录还包含其他重要数据，例如加密密钥、实例日志和源码管理功能的资源。虽然其中一些要求可以绕过（例如设置 [`N8N_ENCRYPTION_KEY` 环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/deployment/)），但最好继续为该目录映射一个持久化卷，以避免潜在问题。
:::

要让 n8n 配合 PostgreSQL 使用，请执行以下命令，把占位符（以尖括号标示，例如 `<POSTGRES_USER>`）替换为你的实际值：

```shell
docker volume create n8n_data

docker run -it --rm \
 --name n8n \
 -p 5678:5678 \
 -e GENERIC_TIMEZONE="<YOUR_TIMEZONE>" \
 -e TZ="<YOUR_TIMEZONE>" \
 -e N8N_ENFORCE_SETTINGS_FILE_PERMISSIONS=true \
 -e DB_TYPE=postgresdb \
 -e DB_POSTGRESDB_DATABASE=<POSTGRES_DATABASE> \
 -e DB_POSTGRESDB_HOST=<POSTGRES_HOST> \
 -e DB_POSTGRESDB_PORT=<POSTGRES_PORT> \
 -e DB_POSTGRESDB_USER=<POSTGRES_USER> \
 -e DB_POSTGRESDB_SCHEMA=<POSTGRES_SCHEMA> \
 -e DB_POSTGRESDB_PASSWORD=<POSTGRES_PASSWORD> \
 -v n8n_data:/home/node/.n8n \
 n8nio/n8n
```

你可以在 [n8n hosting 仓库](https://github.com/n8n-io/n8n-hosting/tree/main/docker-compose/withPostgres)中找到一份完整的 PostgreSQL `docker-compose` 文件。

### 更新 <a id="updating"></a>

要更新 n8n，请在 Docker Desktop 中打开 **Images** 标签页，在上下文菜单中选择 **Pull** 下载最新的 n8n 镜像：

![Docker Desktop 的 Images 标签页，行上下文菜单打开且 Pull 可用](/img/3RvcC5wbmc-docker_desktop.png)

你也可以用命令行拉取最新版本或特定版本：

```shell
# 拉取最新（stable）版本 <a id="pull-latest-stable-version"></a>
docker pull n8nio/n8n

# 拉取特定版本 <a id="pull-specific-version"></a>
docker pull n8nio/n8n:1.81.0

# 拉取下一个（不稳定）版本 <a id="pull-next-unstable-version"></a>
docker pull n8nio/n8n:next
```

拉取更新后的镜像后，停止你的 n8n 容器并重新启动它。你也可以使用命令行。把下面命令中的 `<container_id>` 替换为你在第一条命令中找到的容器 ID：

```shell
# 找到你的容器 ID <a id="find-your-container-id"></a>
docker ps -a

# 停止 `<container_id>` 对应的容器 <a id="stop-the-container-with-the-lesscontaineridgreater"></a>
docker stop <container_id>

# 删除 `<container_id>` 对应的容器 <a id="remove-the-container-with-the-lesscontaineridgreater"></a>
docker rm <container_id>

# 启动容器 <a id="start-the-container"></a>
docker run --name=<container_name> [options] -d n8nio/n8n
```

#### 更新 Docker Compose <a id="updating-docker-compose"></a>

如果你用 Docker Compose 文件运行 n8n，请按以下步骤更新：

```sh
# 进入包含你的 docker compose 文件的目录 <a id="navigate-to-the-directory-containing-your-docker-compose-file"></a>
cd </path/to/your/compose/file/directory>

# 拉取最新版本 <a id="pull-latest-version"></a>
docker compose pull

# 停止并移除旧版本 <a id="stop-and-remove-older-version"></a>
docker compose down

# 启动容器 <a id="start-the-container"></a>
docker compose up -d
```

### n8n 隧道模式 <a id="n8n-with-tunnel"></a>

:::danger
仅用于本地开发和测试。在生产环境使用并不安全。
:::

:::caution
**开发工具**

隧道功能是一个面向本地开发的便利工具。其底层实现可能在 n8n 版本之间变化。
:::

观看使用 Cloudflare 或 ngrok 搭建隧道的视频指南：

[▶ 嵌入视频 / 内容](https://www.youtube.com/embed/O9dpO81dEQ0)

要让 GitHub 等外部服务的触发器节点使用 webhook，n8n 必须能从公网访问。n8n 提供了一个基于 [cloudflared](https://github.com/cloudflare/cloudflared) 的隧道服务，把来自公网的请求重定向到你的本地 n8n 实例。隧道要正常工作必须安装 Docker。

根据你运行 n8n 的方式，使用隧道有两种方法：

#### 完整栈 <a id="full-stack"></a>

这种方式把 n8n 和 cloudflared 一起运行在容器中。隧道 URL 会在启动时打印出来，一切自动接好：

```shell
pnpm stack --tunnel
```

#### 仅服务 <a id="services-only"></a>

如果你更想用 `pnpm dev` 或 `pnpm start` 在本地运行 n8n，可以把 cloudflared 作为独立服务启动：

```shell
# 终端 1：启动 cloudflared 隧道服务 <a id="terminal-1-start-the-cloudflared-tunnel-service"></a>
pnpm --filter n8n-containers services --services cloudflared

# 终端 2：在本地启动 n8n <a id="terminal-2-start-n8n-locally"></a>
pnpm dev
```

`services` 命令会：

1. 启动 cloudflared，指向 `host.docker.internal:5678`（你的本地 n8n）。
2. 从 cloudflared 的 metrics 端点获取公网隧道 URL。
3. 把 `WEBHOOK_URL` 和 `N8N_PROXY_HOPS=1` 写入 `packages/cli/bin/.env` 文件。
4. `pnpm dev` 和 `pnpm start` 会通过 dotenv 自动读取该 `.env`。

用完之后清理：

```shell
pnpm --filter n8n-containers services:clean
```

### 后续步骤 <a id="next-steps"></a>

* 在 [Docker 镜像](https://github.com/n8n-io/n8n/tree/master/docker/images/n8n)的 README 文件中了解更多 Docker 配置信息。
* 进一步了解 n8n 的[配置](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)和[扩展](/deploy/host-n8n/configure-n8n/scaling/)。
* 或者开始探索 n8n：试试[快速开始](/build-your-first-workflow/)。

## 相关资源

* [安装选项](/deploy/host-n8n/install-options/)
* [一行命令安装](/deploy/host-n8n/install-options/one-line-setup/)
* [使用 Docker Compose 安装](/deploy/host-n8n/install-options/install-using-docker-compose/)
* [使用 npm 安装](/deploy/host-n8n/install-options/install-with-npm/)
* [使用 Helm 安装](/deploy/host-n8n/install-options/install-with-helm/)
* [生产环境要求](/deploy/host-n8n/install-options/production-requirements/)
* [使用云服务商](/deploy/host-n8n/install-options/use-a-cloud-provider/)

[^1]: 在 n8n 中，凭据存储用于连接特定应用和服务的认证信息。用你的认证信息（用户名和密码、API 密钥、OAuth 密钥等）创建凭据后，就可以使用相应的应用节点与服务交互。
