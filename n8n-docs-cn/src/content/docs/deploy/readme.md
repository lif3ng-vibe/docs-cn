---
title: "部署"
description: "在 n8n Cloud 上部署 n8n 或自行托管，并找到安装、配置和维护实例的指南。"
---


在 n8n Cloud 上部署 n8n 或自行托管，并找到安装、配置和维护实例的指南。

n8n 提供两种不同的部署方式。[n8n Cloud](/deploy/use-n8n-cloud/) 由 n8n 托管运行实例，可快速完成搭建；[自托管 n8n](/deploy/host-n8n/) 则让你在自己的机器或基础设施上运行 n8n。

**部署**文档帮助你在任意一种模式下部署、配置、加固和维护 n8n。

<table data-view="cards"><thead><tr><th>部署选项</th><th data-card-target data-type="content-ref">前往章节</th></tr></thead><tbody><tr><td><strong>使用 n8n Cloud</strong><br>由 n8n 托管。快速上手，运维工作量更少。</td><td><a href="/deploy/use-n8n-cloud/">使用 n8n Cloud</a></td></tr><tr><td><strong>自托管 n8n</strong><br>使用 Docker、npm、Docker Compose 或受支持的平台自行运行 n8n。</td><td><a href="/deploy/host-n8n/">自托管 n8n</a></td></tr></tbody></table>

### 对比部署选项

下面是各选项的概览。如果你还在犹豫，请参阅[选择适合你的 n8n](/choose-how-to-use-n8n/) 获取更多指引。

#### 使用 n8n Cloud

n8n Cloud 是托管选项，实例由 n8n 替你运行。

如果你想做到以下几点，请选择 n8n Cloud：

* 快速开始，尽量少做配置
* 减少基础设施和维护工作
* 使用 Cloud 专属的管理与配置工具

[使用 n8n Cloud](/deploy/use-n8n-cloud/)

#### 自托管 n8n

自托管让你掌控 n8n 的运行方式以及环境的管理方式。

如果你想做到以下几点，请选择自托管：

* 在自己的基础设施上运行 n8n
* 精细控制升级、配置与安全
* 针对自定义扩缩容或平台需求进行设计

:::tip
**想立刻体验自托管？**

```bash
curl -fsSL https://get.n8n.io | sh
```

需要 Linux 或 macOS 上的 Docker（Windows 上为 WSL）。一步完成 n8n 本地搭建。详情参见[一行命令安装指南](/deploy/host-n8n/install-options/one-line-setup/)。
:::

<table data-view="cards"><thead><tr><th>自托管主题</th><th data-card-target data-type="content-ref">打开</th></tr></thead><tbody><tr><td><strong>自托管 n8n 概览</strong><br>从自托管主页面开始。</td><td><a href="/deploy/host-n8n/">自托管 n8n</a></td></tr><tr><td><strong>安装选项</strong><br>使用 Docker、npm、Docker Compose 或云服务商搭建 n8n。</td><td><a href="/deploy/host-n8n/install-options/">安装选项</a></td></tr><tr><td><strong>配置 n8n</strong><br>管理数据库、环境变量、用户、许可证和安全设置。</td><td><a href="/deploy/host-n8n/configure-n8n/">配置 n8n</a></td></tr><tr><td><strong>保持 n8n 运行</strong><br>监控、记录日志、追踪并更新你的实例。</td><td><a href="/deploy/host-n8n/keep-n8n-running/">保持 n8n 运行</a></td></tr><tr><td><strong>了解架构</strong><br>了解 n8n 的工作原理及其数据库结构。</td><td><a href="/deploy/host-n8n/understand-the-architecture/">了解架构</a></td></tr></tbody></table>

[自托管 n8n](/deploy/host-n8n/)
