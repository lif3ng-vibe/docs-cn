---
title: "使用云服务商"
description: "把自托管的 n8n 部署到云服务商，包括 DigitalOcean、AWS、Azure 和 Google Cloud。"
---


把自托管的 n8n 部署到云服务商，包括 DigitalOcean、AWS、Azure 和 Google Cloud。

## 本节内容

用 Docker Compose 自托管：

* [DigitalOcean](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-digital-ocean/)：在 DigitalOcean droplet 上自托管 n8n，配真实域名和自动 HTTPS。
* [Heroku](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-heroku/)：在 Heroku 上自托管 n8n。
* [Hetzner Cloud](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-hetzner/)：在 Hetzner Cloud 服务器上自托管 n8n。

用 Google Cloud Run 自托管（可使用面向 Google Workspace 的 n8n 工作流工具，例如 Gmail 和 Drive）：

* [Google Cloud Run](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-google-cloud-run/)：在 Google Cloud Run 上自托管 n8n，这是一种无服务器容器运行时。

Kubernetes 环境的起点：

* [AWS](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws/)：在 Amazon Web Services 上配合 Postgres 和 Kubernetes 自托管 n8n。
* [AWS + Terraform](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/)：使用官方 Terraform 模块在 AWS 上部署生产级、高可用的 n8n 实例。
* [Azure](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-azure/)：在 Azure 上配合 Postgres 和 Kubernetes 自托管 n8n。
* [Azure + Terraform](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-azure-with-terraform/)：使用官方 Terraform 模块在 Azure Kubernetes Service 上以队列模式部署 n8n。
* [Google Cloud + Terraform](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-gcp-with-terraform/)：使用官方 Terraform 模块在 Google Kubernetes Engine 上以队列模式部署 n8n。
* [Google Kubernetes Engine（GKE）](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-google-kubernetes/)：在 Google Kubernetes Engine 上自托管 n8n。
* [OpenShift Local（CRC）](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-openshift-local-crc/)：在本地 OpenShift 集群上部署 n8n 用于测试，不产生云费用。

帮助你在其他平台上上手的配置指南：

* [Docker Compose](/deploy/host-n8n/install-options/use-a-cloud-provider/use-docker-compose/)：使用 Docker Compose 安装并运行 n8n。

## 相关资源

* [安装选项](/deploy/host-n8n/install-options/)
* [一行命令安装](/deploy/host-n8n/install-options/one-line-setup/)
* [使用 Docker Compose 安装](/deploy/host-n8n/install-options/install-using-docker-compose/)
* [使用 npm 安装](/deploy/host-n8n/install-options/install-with-npm/)
* [使用 Docker 安装](/deploy/host-n8n/install-options/install-with-docker/)
* [使用 Helm 安装](/deploy/host-n8n/install-options/install-with-helm/)
* [生产环境要求](/deploy/host-n8n/install-options/production-requirements/)
