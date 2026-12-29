---
title: "部署到 Heroku"
---


本托管指南演示如何在 Heroku 上自托管 n8n。它使用：

* [Docker Compose](https://docs.docker.com/compose/) 用于创建并定义应用的各个组件及其协作方式。
* [Heroku 的 PostgreSQL 服务](https://devcenter.heroku.com/categories/heroku-postgres)承载 n8n 的数据存储。
* 一个 **Deploy to Heroku** 按钮，只需少量配置即可一键部署。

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

## 用部署模板创建 Heroku 项目 <a id="use-the-deployment-template-to-create-a-heroku-project"></a>

把 n8n 部署到 Heroku 最快的方式是使用 **Deploy to Heroku** 按钮：

[![部署](https://www.herokucdn.com/deploy/button.svg)](https://dashboard.heroku.com/new?template=https://github.com/n8n-io/n8n-heroku/tree/main)

这会打开 Heroku 的 **Create New App** 页面。为项目设置名称，并选择项目要部署到的区域。

### 配置环境变量 <a id="configure-environment-variables"></a>

Heroku 会预填 `app.json` 文件 `env` 部分定义的配置选项，该部分还为 n8n 使用的环境变量设定了默认值。

你可以按需修改这些值。以下值必须修改：

* **N8N\_ENCRYPTION\_KEY**，n8n 用它在保存到数据库前[加密用户账号信息](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/deployment/)。
* **WEBHOOK\_URL** 应与你创建的应用名称一致，确保 webhook 拥有正确的 URL。

### 部署 n8n <a id="deploy-n8n"></a>

选择 **Deploy app**。

Heroku 构建并部署应用后，会提供 **Manage App** 或 **View** 应用的链接。

:::note
**Heroku 与 DNS**

关于如何把你的域名连接到 Heroku 应用，请参阅 [Heroku 文档](https://devcenter.heroku.com/categories/networking-dns)。
:::

## 修改部署模板 <a id="changing-the-deployment-template"></a>

你可以 fork 该[仓库](https://github.com/n8n-io/n8n-heroku)并从你的 fork 部署，来修改部署模板。

### Dockerfile <a id="the-dockerfile"></a>

Dockerfile 默认拉取最新的 n8n 镜像。如果你想用别的版本或固定版本，请更新 `Dockerfile` 顶部一行中的镜像标签。

### Heroku 与端口暴露 <a id="heroku-and-exposing-ports"></a>

Heroku 不允许基于 Docker 的应用用 `EXPOSE` 命令定义暴露端口。Heroku 改为提供一个 `PORT` 环境变量，在应用运行时动态填充。`entrypoint.sh` 文件覆盖了默认的 Docker 镜像命令，改为使用 Heroku 提供的端口变量。之后你就可以在浏览器中通过 80 端口访问 n8n。

:::note
**Docker 在 Heroku 上的限制**

关于在 Heroku 上使用 Docker 的各项限制，请[阅读这篇指南](https://devcenter.heroku.com/articles/container-registry-and-runtime#unsupported-dockerfile-commands)。
:::

### 配置 Heroku <a id="configuring-heroku"></a>

`heroku.yml` 文件定义你要在 Heroku 上创建的应用。它由两部分组成：

* `setup` > `addons` 定义要使用的 Heroku 附加组件（addon）。本例中就是 PostgreSQL 数据库附加组件。
* `build` 部分定义 Heroku 如何构建应用。本例中它用 Docker buildpack 基于给定的 `Dockerfile` 构建一个 `web` 服务。

## 后续步骤 <a id="next-steps"></a>

* 进一步了解 n8n 的[配置](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)与[扩缩容](/deploy/host-n8n/configure-n8n/scaling/)。
* 或者开始探索 n8n 的用法：试试[快速开始](/build-your-first-workflow/)。

## 相关资源

* [使用云提供商](/deploy/host-n8n/install-options/use-a-cloud-provider/)
* [DigitalOcean](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-digital-ocean/)
* [Hetzner Cloud](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-hetzner/)
* [AWS](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws/)
* [Azure](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-azure/)
* [Google Cloud Run](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-google-cloud-run/)
* [Google Kubernetes Engine](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-google-kubernetes/)
* [OpenShift Local（CRC）](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-openshift-local-crc/)
* [使用 Docker Compose](/deploy/host-n8n/install-options/use-a-cloud-provider/use-docker-compose/)

