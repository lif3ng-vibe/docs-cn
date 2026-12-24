---
title: "部署到 Digital Ocean"
---


本托管指南演示如何在 DigitalOcean Droplet 上自托管 n8n，并配上真实域名和自动 HTTPS。它使用：

* [Caddy](https://caddyserver.com)（一个反向代理）让互联网可以访问 Droplet。Caddy 还会为你的 n8n 实例自动创建并管理 SSL/TLS 证书。
* [Docker Compose](https://docs.docker.com/compose/) 用于创建并定义应用的各个组件及其协作方式。

n8n 启动运行后，最后一节是可选内容，介绍如何添加 n8n Assistant。

:::note
**自托管知识前置条件**

自托管 n8n 需要一定的技术知识，包括：

* 搭建和配置服务器与容器
* 管理应用资源与扩缩容
* 保护服务器与应用安全
* 配置 n8n

n8n 建议只有专家用户才自行托管。操作失误可能导致数据丢失、安全问题与停机。如果你没有管理服务器的经验，n8n 推荐 [n8n Cloud](https://n8n.io/cloud/)。
:::

:::note
**稳定版与 Beta 版**

n8n 大多数周都会发布新的次版本。`stable` 版本面向生产使用；`beta` 是最新的发布版本，可能不稳定。如需报告问题，请使用[论坛](https://community.n8n.io/c/questions/12)。

当前 `stable`：3.7.5 当前 `beta`：3.8.1
:::

## 创建 Droplet <a id="create-a-droplet"></a>

1. [登录](https://cloud.digitalocean.com/login) DigitalOcean。
2. 选择要承载 Droplet 的项目，或[新建一个项目](https://docs.digitalocean.com/products/projects/how-to/create/)。
3. 在你的项目中，从 **Manage** 菜单选择 **Droplets**。
4. 使用 **Marketplace** 标签页上提供的 [Docker 镜像](https://marketplace.digitalocean.com/apps/docker)[创建新的 Droplet](https://docs.digitalocean.com/products/droplets/how-to/create/)。

:::note
**Droplet 资源**

创建 Droplet 时，DigitalOcean 会让你选择套餐。对大多数使用量来说，基础共享 CPU 套餐就足够了。
:::

:::note
**SSH 密钥还是密码**

DigitalOcean 允许你在 SSH 密钥和密码认证之间选择。SSH 密钥被认为更安全。
:::

## 登录 Droplet 并创建新用户 <a id="log-in-to-your-droplet-and-create-new-user"></a>

本指南余下的部分要求你用终端通过 SSH 登录 Droplet。更多信息请参阅[如何用 SSH 连接 Droplet](https://docs.digitalocean.com/products/droplets/how-to/connect-with-ssh/)。

你应该创建一个新用户，避免一直用 root 用户工作：

1. 以 root 身份登录。
2. 创建一个新用户：

   ```shell
   adduser <username>
   ```
3. 按 CLI 中的提示完成用户创建。
4. 给新用户授予管理员权限：

   ```shell
   usermod -aG sudo <username>
   ```

   现在你可以在命令前加 `sudo`，以超级用户权限运行命令。
5. 按步骤为新用户设置 SSH：[添加公钥认证](https://www.digitalocean.com/community/tutorials/initial-server-setup-with-ubuntu-14-04#step-four-add-public-key-authentication-recommended)。
6. 退出 Droplet 登录。
7. 用新用户通过 SSH 重新登录。

## 克隆配置仓库 <a id="clone-configuration-repository"></a>

Docker Compose、n8n 和 Caddy 需要一系列文件夹和配置文件。你可以从[这个仓库](https://github.com/n8n-io/n8n-docker-caddy)把它们克隆到 Droplet 上已登录用户的主目录。下面的步骤会说明要改哪个文件、怎么改。

用以下命令克隆仓库：

```shell
git clone https://github.com/n8n-io/n8n-docker-caddy.git
```

然后切换到克隆下来的仓库根目录：

```shell
cd n8n-docker-caddy
```

## 默认文件夹与文件 <a id="default-folders-and-files"></a>

宿主操作系统（DigitalOcean Droplet）会把你创建的两个文件夹复制到 Docker 容器中，使其对 Docker 可用。这两个文件夹是：

* `caddy_config`：存放 Caddy 的配置文件。
* `local_files`:存放你用 n8n 上传或添加的文件的文件夹。

### 创建 Docker 卷 <a id="create-docker-volumes"></a>

为了让 Caddy 缓存在重启之间保留并加快启动速度，创建一个 Docker 会在重启之间复用的 [Docker 卷](https://docs.docker.com/storage/volumes/)：

```shell
sudo docker volume create caddy_data
```

为 n8n 数据创建一个 Docker 卷：

```shell
sudo docker volume create n8n_data
```

## 设置 DNS <a id="set-up-dns"></a>

n8n 通常运行在一个子域名上。在你的域名服务商处为该子域名创建 DNS 记录，并指向 Droplet 的 IP 地址。具体步骤取决于你的 DNS 服务商，但通常你需要为 n8n 子域名创建一条新的 "A" 记录。DigitalOcean 提供了 [DNS 术语、组件与概念入门](https://www.digitalocean.com/community/tutorials/an-introduction-to-dns-terminology-components-and-concepts)。

## 开放端口 <a id="open-ports"></a>

n8n 作为 Web 应用运行，因此 Droplet 需要放行入站流量：非加密流量走端口 80，加密流量走端口 443。

运行以下两条命令，在 Droplet 的防火墙中开放这些端口：

```shell
sudo ufw allow 80
sudo ufw allow 443
```

## 配置 n8n <a id="configure-n8n"></a>

n8n 需要设置一些环境变量，传递给 Docker 容器中运行的应用。示例 `.env` 文件包含若干占位符，你需要用自己的取值替换。

用以下命令打开文件：

```shell
nano .env
```

文件里有内联注释，帮你判断要改什么。

关于 n8n 环境变量的详细信息，请参阅[环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)。

## Docker Compose 文件 <a id="the-docker-compose-file"></a>

Docker Compose 文件（`docker-compose.yml`）定义应用所需的服务，这里就是 Caddy 和 n8n。没有单独的数据库服务——n8n 默认使用内置的 SQLite 数据库。

* Caddy 的 service 定义声明了它使用的端口，以及要复制到容器中的本地卷。
* n8n 的 service 定义声明了它使用的端口、n8n 运行所需的环境变量（部分定义在 `.env` 文件中），以及要复制到容器中的卷。

Docker Compose 文件使用 `.env` 文件中设置的环境变量，所以你不需要改动它的内容；想看一眼的话，运行以下命令：

```shell
nano docker-compose.yml
```

## 配置 Caddy <a id="configure-caddy"></a>

Caddy 需要知道它要服务哪些域名，以及向外部世界暴露哪个端口。编辑 `caddy_config` 文件夹中的 `Caddyfile`。

```shell
nano caddy_config/Caddyfile
```

把占位域名改成你自己的。如果你按前面的步骤把子域名命名为 n8n，那么完整域名类似 `n8n.example.com`。`reverse_proxy` 设置中的 `n8n` 告诉 Caddy 使用 `docker-compose.yml` 文件中定义的 service 定义：

```
n8n.<domain>.<suffix> {
    reverse_proxy n8n:5678 {
      flush_interval -1
    }
}
```

如果你要用 `automate.example.com`，`Caddyfile` 可能是这样：

```
automate.example.com {
    reverse_proxy n8n:5678 {
      flush_interval -1
    }
}
```

## 启动 Docker Compose <a id="start-docker-compose"></a>

用以下命令启动 n8n 和 Caddy：

```shell
sudo docker compose up -d
```

这可能需要几分钟。

## 测试你的部署 <a id="test-your-setup"></a>

在浏览器中打开由前面定义的子域名和域名组成的 URL。首次打开时，n8n 会提示你创建所有者账号。

## 停止 n8n 和 Caddy <a id="stop-n8n-and-caddy"></a>

你可以用以下命令停止 n8n 和 Caddy：

```shell
sudo docker compose stop
```

## 可选：添加 n8n Assistant <a id="optional-add-n8n-assistant"></a>

n8n Assistant 需要一个沙箱来运行代码。你可以把 [Docker Compose 指南](/deploy/host-n8n/install-options/install-using-docker-compose/)中使用的同一套沙箱栈加到这套部署里。开始之前有几点值得注意：

* 这个沙箱只用于开发和测试。下面的栈使用 n8n 自带的沙箱（`n8n-sandbox`），其 runner 以 `privileged: true` 运行，隔离性较弱。由于带公网域名的 DigitalOcean Droplet 往往就是真实部署，不要把这个栈用于生产环境。不要在这台 Droplet 上运行任何其他东西。如果你需要在单台 Linux VM 上获得隔离更强的沙箱，可以[在 VM 上安装 Sysbox](https://github.com/n8n-io/n8n-sandbox-service/blob/main/docs/quickstart-linux.md)，并按其步骤用 Sysbox 而不是 `privileged: true` 来运行 runner。本指南的 Compose 文件不包含这些改动。其他生产方案请参阅[设置 n8n Assistant](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/)。
* **必要时先扩容**。 沙箱 runner 使用 Docker-in-Docker，比单独跑 n8n 需要更多余量。请确保至少配置 4 GB 内存 / 2 vCPU。
* **无需改动网络**。 Caddy 只代理 n8n 本身；沙箱服务保持在 Compose 网络内部，不需要 DNS、防火墙或 Caddyfile 的任何改动。

1. 把沙箱密钥加进 `.env`，与已有变量放在一起：

   ```
   # Sandbox service secrets — pick your own values
   SANDBOX_API_KEYS=change-me-api-key
   SANDBOX_API_RUNNER_REGISTRATION_TOKEN=change-me-registration-token
   SANDBOX_API_RUNNER_API_KEY=change-me-runner-key

   # Web search: secret for the bundled SearXNG instance — pick your own value
   SEARXNG_SECRET=change-me-searxng-secret
   ```
2. 在其他配置文件旁边创建一个 `searxng-settings.yml` 文件（原版 SearXNG 镜像只提供 HTML 输出；这一步会打开 n8n 网络搜索所需的 JSON API）：

   ```yaml
   use_default_settings: true
   search:
     formats:
       - html
       - json
   ```
3. 打开 `docker-compose.yml`，在已有的 `caddy` 和 `n8n` 服务旁边加上沙箱与搜索服务：

   ```yaml
   volumes:
     sandbox-tls:

   services:
     sandbox-certs:
       image: ghcr.io/n8n-io/n8n-sandbox-service-api:latest
       user: '0:0'
       entrypoint: ['sh', '-c']
       command:
         - >
           bootstrap-mtls.sh --out-dir /tls --api-san sandbox-api
           --control-san-prefix sandbox-runner &&
           chown -R sandbox-api:sandbox-api /tls/api
       environment:
         NUM_RUNNERS: '1'
       volumes:
         - sandbox-tls:/tls

     sandbox-api:
       image: ghcr.io/n8n-io/n8n-sandbox-service-api:latest
       depends_on:
         sandbox-certs:
           condition: service_completed_successfully
       environment:
         SANDBOX_API_KEYS: ${SANDBOX_API_KEYS}
         SANDBOX_API_RUNNER_REGISTRATION_TOKEN: ${SANDBOX_API_RUNNER_REGISTRATION_TOKEN}
         SANDBOX_API_RUNNER_API_KEY: ${SANDBOX_API_RUNNER_API_KEY}
         SANDBOX_API_GRPC_TLS_CERT_FILE: /tls/api/grpc-server.crt
         SANDBOX_API_GRPC_TLS_KEY_FILE: /tls/api/grpc-server.key
         SANDBOX_API_GRPC_TLS_CLIENT_CA_FILE: /tls/api/ca.crt
         SANDBOX_API_RUNNER_CONTROL_GRPC_TLS_CA_FILE: /tls/api/ca.crt
         SANDBOX_API_RUNNER_CONTROL_GRPC_TLS_CERT_FILE: /tls/api/control-grpc-api-client.crt
         SANDBOX_API_RUNNER_CONTROL_GRPC_TLS_KEY_FILE: /tls/api/control-grpc-api-client.key
         SANDBOX_API_RUNNER_CONTROL_GRPC_TLS_SERVER_NAME: sandbox-runner-1
       volumes:
         - sandbox-tls:/tls:ro
       healthcheck:
         test: ["CMD", "wget", "-qO-", "http://localhost:8080/healthz"]
         interval: 5s
         timeout: 3s
         retries: 5
         start_period: 10s
       # Never publish 8080/9090 — Caddy never routes to this service, and it shouldn't.

     sandbox-runner-1:
       image: ghcr.io/n8n-io/n8n-sandbox-service-runner-dind:latest
       privileged: true
       depends_on:
         sandbox-api:
           condition: service_healthy
       environment:
         SANDBOX_RUNNER_API_KEYS: ${SANDBOX_API_RUNNER_API_KEY}
         SANDBOX_RUNNER_REGISTRATION_TOKEN: ${SANDBOX_API_RUNNER_REGISTRATION_TOKEN}
         SANDBOX_RUNNER_API_GRPC_ADDR: sandbox-api:9090
         SANDBOX_RUNNER_HTTP_BASE_URL: http://sandbox-runner-1:8080
         SANDBOX_RUNNER_CONTROL_GRPC_LISTEN_ADDR: ':9091'
         SANDBOX_RUNNER_CONTROL_GRPC_ADVERTISE_ADDR: sandbox-runner-1:9091
         SANDBOX_RUNNER_ID: runner-1
         SANDBOX_RUNNER_DOCKER_SANDBOX_IMAGE: ghcr.io/n8n-io/n8n-sandbox-service-sandbox:latest
         SANDBOX_RUNNER_REGISTRATION_GRPC_CA_FILE: /tls/runner/ca.crt
         SANDBOX_RUNNER_REGISTRATION_GRPC_CERT_FILE: /tls/runner/grpc-client.crt
         SANDBOX_RUNNER_REGISTRATION_GRPC_KEY_FILE: /tls/runner/grpc-client.key
         SANDBOX_RUNNER_REGISTRATION_GRPC_SERVER_NAME: sandbox-api
         SANDBOX_RUNNER_CONTROL_GRPC_TLS_CERT_FILE: /tls/runner/control-grpc-server.crt
         SANDBOX_RUNNER_CONTROL_GRPC_TLS_KEY_FILE: /tls/runner/control-grpc-server.key
         SANDBOX_RUNNER_CONTROL_GRPC_TLS_CLIENT_CA_FILE: /tls/runner/ca.crt
       volumes:
         - sandbox-tls:/tls:ro
       # Never expose this container's ports publicly — it runs privileged Docker-in-Docker.

     searxng:
       image: ghcr.io/searxng/searxng:latest
       environment:
         SEARXNG_SECRET: ${SEARXNG_SECRET}
       volumes:
         - ./searxng-settings.yml:/etc/searxng/settings.yml:ro
       # Internal-only: n8n reaches it by service name. Never publish its port, and don't route Caddy to it.
   ```
4. 把对应的沙箱变量加进已有 `n8n` 服务的 `environment` 块：

   ```yaml
   environment:
    # ...your existing N8N_HOST, N8N_PORT, etc. stay as they are
    - N8N_ENABLED_MODULES=instance-ai
    - N8N_INSTANCE_AI_SANDBOX_ENABLED=true
    - N8N_INSTANCE_AI_SANDBOX_PROVIDER=n8n-sandbox
    - N8N_SANDBOX_SERVICE_URL=http://sandbox-api:8080
    - N8N_SANDBOX_SERVICE_API_KEY=${SANDBOX_API_KEYS}
    - N8N_INSTANCE_AI_SEARXNG_URL=http://searxng:8080
   depends_on:
    sandbox-api:
      condition: service_healthy
   ```
5. 重启全部服务，让新服务加载改动：

   ```bash
   sudo docker compose up -d
   ```
6. 添加你的模型 API 密钥。完整说明（包括如何选择模型提供方）请参阅[设置 n8n Assistant](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/)。网络搜索通过上面的内置 SearXNG 服务开箱即用；如果你更想用 Brave Search，也可以改填 Brave Search 的密钥。

:::caution
在把这个 Droplet 暴露到互联网之前，请把 `.env` 里的 `change-me-...` 占位符换成你自己的唯一密钥。`sandbox-runner-1` 以特权方式运行 Docker-in-Docker。绝不要发布它的端口，也不要把 Caddy 路由到它。
:::

## 更新 <a id="updating"></a>

如果你用 Docker Compose 文件运行 n8n，按以下步骤更新 n8n：

```sh
# 切换到包含 docker compose 文件的目录 <a id="navigate-to-the-directory-containing-your-docker-compose-file"></a>
cd </path/to/your/compose/file/directory>

# 拉取最新版本 <a id="pull-latest-version"></a>
docker compose pull

# 停止并移除旧版本 <a id="stop-and-remove-older-version"></a>
docker compose down

# 启动容器 <a id="start-the-container"></a>
docker compose up -d
```

## 后续步骤 <a id="next-steps"></a>

* 进一步了解 n8n 的[配置](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)与[扩缩容](/deploy/host-n8n/configure-n8n/scaling/)。
* 或者开始探索 n8n 的用法：试试[快速开始](/build-your-first-workflow/)。

## 相关资源

* [使用云提供商](/deploy/host-n8n/install-options/use-a-cloud-provider/)
* [Heroku](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-heroku/)
* [Hetzner Cloud](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-hetzner/)
* [AWS](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws/)
* [Azure](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-azure/)
* [Google Cloud Run](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-google-cloud-run/)
* [Google Kubernetes Engine](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-google-kubernetes/)
* [OpenShift Local（CRC）](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-openshift-local-crc/)
* [使用 Docker Compose](/deploy/host-n8n/install-options/use-a-cloud-provider/use-docker-compose/)

