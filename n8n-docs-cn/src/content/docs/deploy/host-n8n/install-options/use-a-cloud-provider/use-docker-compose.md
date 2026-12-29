---
title: "使用 Docker Compose"
description: "使用 Docker Compose 安装并运行 n8n"
---


使用 Docker Compose 安装并运行 n8n

这些说明介绍如何用 Docker Compose 在 Linux 服务器上运行 n8n。

如果你已经安装了 Docker 和 Docker Compose，可以直接从[第 3 步](#3-dns-setup)开始。

你可以在 [n8n-hosting 仓库](https://github.com/n8n-io/n8n-hosting)中找到适用于各种架构的 Docker Compose 配置。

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

## 1. 安装 Docker 与 Docker Compose <a id="id-1-install-docker-and-docker-compose"></a>

Docker 和 Docker Compose 的安装方式取决于你的 Linux 发行版。各组件的具体安装说明见以下链接：

* [Docker Engine](https://docs.docker.com/engine/install/)
* [Docker Compose](https://docs.docker.com/compose/install/linux/)

按安装说明操作后，输入以下命令验证 Docker 和 Docker Compose 可用：

```shell
docker --version
docker compose version
```

## 2. 可选：非 root 用户访问 <a id="id-2-optional-non-root-user-access"></a>

你可以选择授予用户无需 `sudo` 命令即可运行 Docker 的权限。

要给你当前登录的用户授予权限（假设该用户有 `sudo` 权限），运行：

```shell
sudo usermod -aG docker ${USER}
# 在不改变主用户组的情况下，把 `docker` 组成员身份注册到当前会话 <a id="register-the-docker-group-membership-with-current-session-without-changing-your-primary-group"></a>
exec sg docker newgrp
```

要给其他用户授权，输入以下内容，并把 `<USER_TO_RUN_DOCKER>` 替换成相应的用户名：

```shell
sudo usermod -aG docker <USER_TO_RUN_DOCKER>
```

你需要在该用户已有的任意会话中运行 `exec sg docker newgrp`，它才能获得新的组权限。

你可以输入以下命令，验证当前会话是否已识别 `docker` 组：

```shell
groups
```

## 3. DNS 设置 <a id="id-3-dns-setup"></a>

要把 n8n 托管到互联网或内网上，请创建一个指向你服务器的专用子域名。

添加一条 A 记录，把子域名路由到相应地址：

| 记录类型 | 名称                              | 目标地址                   |
| -------- | --------------------------------- | -------------------------- |
| A        | `n8n`（或你想要的子域名）         | `<your_server_IP_address>` |

## 4. 创建 `.env` 文件 <a id="id-4-create-an-env-file"></a>

创建一个项目目录来存放 n8n 的环境配置和 Docker Compose 文件，并进入其中：

```shell
mkdir n8n-compose
cd n8n-compose
```

在 `n8n-compose` 目录中，创建一个 `.env` 文件来自定义你的 n8n 实例信息。改成你自己的信息：

```shell
# DOMAIN_NAME 和 SUBDOMAIN 一起决定 n8n 可以从哪里访问 <a id="domainname-and-subdomain-together-determine-where-n8n-will-be-reachable-from"></a>
# 要服务的顶级域名 <a id="the-top-level-domain-to-serve-from"></a>
DOMAIN_NAME=example.com

# 要服务的子域名 <a id="the-subdomain-to-serve-from"></a>
SUBDOMAIN=n8n

# 上面的示例会把 n8n 服务在: https://n8n.example.com <a id="the-above-example-serve-n8n-at-httpsn8nexamplecom"></a>

# 可选的时区设置，Cron 和其他定时节点会用到 <a id="optional-timezone-to-set-which-gets-used-by-cron-and-other-scheduling-nodes"></a>
# 不设置时默认为纽约 <a id="new-york-is-the-default-value-if-not-set"></a>
GENERIC_TIMEZONE=Europe/Berlin

# 用于创建 TLS/SSL 证书的邮箱地址 <a id="the-email-address-to-use-for-the-tlsssl-certificate-creation"></a>
SSL_EMAIL=user@example.com
```

## 5. 创建本地文件目录 <a id="id-5-create-local-files-directory"></a>

在你的项目目录中，创建一个名为 `local-files` 的目录，用于在 n8n 实例和宿主系统之间共享文件（例如使用 [Read/Write Files from Disk 节点](/integrations/builtin/core-nodes/n8n-nodes-base-readwritefile/)）：

```shell
mkdir local-files
```

下面的 Docker Compose 文件可以自动创建这个目录，但手动创建可以确保目录的属主和权限设置正确。

## 6. 创建 Docker Compose 文件 <a id="id-6-create-docker-compose-file"></a>

创建一个 `compose.yaml` 文件，把以下内容粘贴进去：

```yaml
services:
  traefik:
    image: "traefik"
    restart: always
    command:
      - "--api.insecure=true"
      - "--providers.docker=true"
      - "--providers.docker.exposedbydefault=false"
      - "--entrypoints.web.address=:80"
      - "--entrypoints.web.http.redirections.entryPoint.to=websecure"
      - "--entrypoints.web.http.redirections.entrypoint.scheme=https"
      - "--entrypoints.websecure.address=:443"
      - "--certificatesresolvers.mytlschallenge.acme.tlschallenge=true"
      - "--certificatesresolvers.mytlschallenge.acme.email=${SSL_EMAIL}"
      - "--certificatesresolvers.mytlschallenge.acme.storage=/letsencrypt/acme.json"
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - traefik_data:/letsencrypt
      - /var/run/docker.sock:/var/run/docker.sock:ro

  n8n:
    image: n8nio/n8n
    restart: always
    ports:
      - "127.0.0.1:5678:5678"
    labels:
      - traefik.enable=true
      - traefik.http.routers.n8n.rule=Host(`${SUBDOMAIN}.${DOMAIN_NAME}`)
      - traefik.http.routers.n8n.tls=true
      - traefik.http.routers.n8n.entrypoints=web,websecure
      - traefik.http.routers.n8n.tls.certresolver=mytlschallenge
      - traefik.http.middlewares.n8n.headers.SSLRedirect=true
      - traefik.http.middlewares.n8n.headers.STSSeconds=315360000
      - traefik.http.middlewares.n8n.headers.browserXSSFilter=true
      - traefik.http.middlewares.n8n.headers.contentTypeNosniff=true
      - traefik.http.middlewares.n8n.headers.forceSTSHeader=true
      - traefik.http.middlewares.n8n.headers.SSLHost=${DOMAIN_NAME}
      - traefik.http.middlewares.n8n.headers.STSIncludeSubdomains=true
      - traefik.http.middlewares.n8n.headers.STSPreload=true
      - traefik.http.routers.n8n.middlewares=n8n@docker
    environment:
      - N8N_ENFORCE_SETTINGS_FILE_PERMISSIONS=true
      - N8N_HOST=${SUBDOMAIN}.${DOMAIN_NAME}
      - N8N_PORT=5678
      - N8N_PROTOCOL=https  
      - NODE_ENV=production
      - N8N_WEBHOOK_URL=https://${SUBDOMAIN}.${DOMAIN_NAME}/
      - GENERIC_TIMEZONE=${GENERIC_TIMEZONE}
      - TZ=${GENERIC_TIMEZONE}
      - N8N_RESTRICT_FILE_ACCESS_TO=/files
    volumes:
      - n8n_data:/home/node/.n8n
      - ./local-files:/files

volumes:
  n8n_data:
  traefik_data:
```

`N8N_WEBHOOK_URL` 从 n8n 2.30.0 起可用；更早的版本请使用 `WEBHOOK_URL`。

上面的 Docker Compose 文件配置了两个容器：一个运行 n8n，另一个运行 [Traefik](https://github.com/traefik/traefik)——一个应用代理，用于管理 TLS/SSL 证书和处理路由。

它还会创建并挂载两个 [Docker 卷](https://docs.docker.com/engine/storage/volumes/)，并挂载你之前创建的 `local-files` 目录：

| 名称            | 类型                                                        | 容器内挂载点      | 说明                                                                                                                                |
| --------------- | ----------------------------------------------------------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `n8n_data`      | [卷](https://docs.docker.com/engine/storage/volumes/)       | `/home/node/.n8n` | n8n 保存其 SQLite 数据库文件和加密密钥的位置。                                                                                      |
| `traefik_data`  | [卷](https://docs.docker.com/engine/storage/volumes/)       | `/letsencrypt`    | Traefik 保存 TLS/SSL 证书数据的位置。                                                                                               |
| `./local-files` | [绑定挂载](https://docs.docker.com/engine/storage/bind-mounts/) | `/files`          | 在 n8n 实例和宿主机之间共享的本地目录。在 n8n 中使用 `/files` 路径即可读写这个目录。                                                 |

## 7. 启动 Docker Compose <a id="id-7-start-docker-compose"></a>

输入以下命令启动 n8n：

```shell
sudo docker compose up -d
```

要停止容器，输入：

```shell
sudo docker compose stop
```

## 8. 完成 <a id="id-8-done"></a>

现在你可以用 `.env` 文件配置中定义的子域名 + 域名组合访问 n8n。按上面的示例，结果是 `https://n8n.example.com`。

n8n 只能通过加密的 HTTPS 访问，不支持纯 HTTP。

如果无法访问你的实例，请检查服务器的防火墙设置和你的 DNS 配置。

## 后续步骤 <a id="next-steps"></a>

* 进一步了解 n8n 的[配置](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)与[扩缩容](/deploy/host-n8n/configure-n8n/scaling/)。
* 或者开始探索 n8n 的用法：试试[快速开始](/build-your-first-workflow/)。

## 相关资源

* [使用云提供商](/deploy/host-n8n/install-options/use-a-cloud-provider/)
* [DigitalOcean](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-digital-ocean/)
* [Heroku](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-heroku/)
* [Hetzner Cloud](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-hetzner/)
* [AWS](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws/)
* [Azure](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-azure/)
* [Google Cloud Run](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-google-cloud-run/)
* [Google Kubernetes Engine](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-google-kubernetes/)
* [OpenShift Local（CRC）](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-openshift-local-crc/)

