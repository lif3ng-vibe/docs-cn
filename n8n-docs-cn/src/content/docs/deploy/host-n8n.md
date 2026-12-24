---
title: "托管 n8n"
description: "访问 n8n 托管文档与指南，设置和管理自托管（self-hosted）的 n8n 实例。"
---


访问 n8n 托管文档与指南，设置和管理自托管的 n8n 实例。

你可以在自己的基础设施、本地环境或私有云中自托管 n8n，支持 Docker Compose、一行命令安装等多种部署方式。不确定自托管是否适合你？请参阅[选择 n8n 的使用方式](/choose-how-to-use-n8n/)。

:::tip
**不想读文档？直接运行这条命令：**

```bash
curl -fsSL https://get.n8n.io | sh
```

需要 Linux 或 macOS（Windows 上为 WSL）安装有 Docker。一步完成本地 n8n 搭建。想了解它具体做了什么，请参阅[一行命令安装指南](/deploy/host-n8n/install-options/one-line-setup/)，或继续阅读以对比所有安装方式。
:::

所有自托管安装使用的都是同一核心产品。没有许可证密钥时，n8n 以免费的社区版（Community edition）运行。添加 Business 或 Enterprise 许可证密钥即可启用相应版本。各自托管版本之间的差异请参阅[版本对比](/deploy/host-n8n/community-edition-features/)。Enterprise 落地指南请参阅 [Enterprise Hub](/enterprise-hub/)。

## 本节内容

* [安装选项](/deploy/host-n8n/install-options/)：使用 Docker、npm、Docker Compose 或云服务商搭建 n8n。
* [配置 n8n](/deploy/host-n8n/configure-n8n/)：管理数据库、环境变量、用户、许可证和安全设置。
* [保持 n8n 运行](/deploy/host-n8n/keep-n8n-running/)：监控、记录日志、追踪并更新你的实例。
* [了解架构](/deploy/host-n8n/understand-the-architecture/)：了解 n8n 的工作原理及其数据库结构。
* [作为 OEM 集成部署](/deploy/host-n8n/deploy-as-an-oem-integration/)：把 n8n 的界面嵌入你自己产品的 UI 中。
* [使用 AI starter kit 部署](/deploy/host-n8n/deploy-with-the-ai-starter-kit/)：使用 n8n 精选的自托管 AI Starter Kit。
* [版本对比](/deploy/host-n8n/community-edition-features/)：对比自托管的 Community、Business 和 Enterprise 版本。

## 选择你的安装方式 <a id="choose-your-installation-method"></a>

选择最符合你的技术需求和基础设施的安装方式：

* **一行命令安装**

  **最适合：** 快速搭建，配置极少。

  **要求：** 已安装 curl 的 Linux 或 macOS 系统。

  自动化安装脚本，帮你处理所有依赖和配置。

  [一行命令安装指南](/deploy/host-n8n/install-options/one-line-setup/)
* **Docker Compose**

  **最适合：** 带数据库和附加服务的生产环境部署。

  **要求：** 系统中已安装 Docker 和 Docker Compose。

  多容器配置，适合需要持久化数据和可扩展性的稳健部署。

  [Docker Compose 指南](/deploy/host-n8n/install-options/install-using-docker-compose/)
* **AWS**

  使用 EC2、ECS 或其他 AWS 服务部署到 Amazon Web Services。

  [AWS 搭建指南](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws/)
* **Azure**

  使用容器实例或虚拟机将 n8n 托管在 Microsoft Azure 上。

  [Azure 搭建指南](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-azure/)
* **Google Cloud**

  使用 Cloud Run 或 Kubernetes Engine 在 Google Cloud 上运行 n8n。

  [Google Cloud Run](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-google-cloud-run/) | [Kubernetes Engine](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-google-kubernetes/)
* **DigitalOcean**

  基于 droplet 的简单托管，适合中小型部署。

  [DigitalOcean 搭建指南](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-digital-ocean/)
* **Hetzner**

  高性价比的欧洲托管选项，性能出色。

  [Hetzner 搭建指南](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-hetzner/)
* **Heroku**

  平台即服务选项，配置极少、部署迅速。

  [Heroku 搭建指南](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-heroku/)
* **OpenShift**

  面向容器化应用的企业级 Kubernetes 平台。

  [OpenShift 搭建指南](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-openshift-local-crc/)
* **npm**

  **最适合：** 本地开发或测试。

  **要求：** 系统中已安装 Node.js。

  自 n8n 3.0 起 npm 安装已被弃用。建议改用 Docker Compose 或一行命令安装。

  直接使用 Node Package Manager 安装 n8n。搭建迅速，但需要你自己管理 Node.js 版本和依赖。

  [npm 安装指南](/deploy/host-n8n/install-options/install-with-npm/)

## 相关资源

* [部署](/deploy/readme/)
* [使用 n8n Cloud](/deploy/use-n8n-cloud/)
