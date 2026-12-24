---
title: "一行命令安装"
description: "使用一行命令从命令行安装 n8n。"
---


使用一行命令从命令行安装 n8n。

## 本指南面向谁

本指南用一条命令搭建一个全新的 n8n 实例，取代旧的 `npm install n8n` / `npx n8n` 方式（后者从 n8n 3.0 起已不可用）。无论你以前用没用过 Docker，这都是让 n8n 跑起来的最快方式。

它面向全新安装，不用于改造现有环境：

* **已经在用自己的 Docker Compose 文件自托管**？ 你不必切换到这个脚本，但可以从 [Docker Compose 搭建流程](/deploy/host-n8n/install-options/install-using-docker-compose/)中汲取灵感。
* **当前用 npm 安装 n8n**？ 从 n8n 3.0 起，n8n 只通过 Docker 分发。你现有的 npm 安装暂时还能继续用，但新的安装（以及未来的升级）应改用这种方式。

## 开始前的准备

这种方式使用 Docker——一个把 n8n 装在自包含软件包里运行的工具，你不需要自己安装或配置其他任何东西。如果你还没有 Docker：

* 安装 [Docker](https://docs.docker.com/get-docker/)。其中包含 Docker Compose，安装命令也需要它。

使用本指南不需要你懂 Docker；只要装好并让它在后台运行即可。

:::note
一行安装命令专门要求 `docker compose` v2 插件（不是较旧的独立 `docker-compose` 二进制文件），并会检查 Docker 守护进程是否在运行。如果你使用 Podman、Colima 或其他兼容 Docker 的引擎，请安装带 compose 插件的 `docker` CLI，并把 `DOCKER_HOST` 指向它们的 socket。
:::

观看覆盖这套安装过程的视频指南——从安装 Docker 到[启用 n8n Assistant](#可选启用-n8n-assistant)：

[▶ 嵌入视频 / 内容](https://www.youtube.com/embed/t5RBVTby9EU)

## 运行命令

打开终端并运行：

```bash
curl -fsSL https://get.n8n.io | sh
```

它会替你做完一切：

1. 检查 Docker 是否已安装并正在运行，如果没有，告诉你怎么修。
2. 在当前目录创建一个名为 `n8n` 的新文件夹来容纳所有内容。
3. 写入 n8n 运行所需的配置文件。
4. 下载 n8n 并启动它。

多次运行是安全的。如果该文件夹里已经装好 n8n，命令只会告诉你它已经存在，不会改动任何东西。

成功运行的样子如下：

```
$ curl -fsSL https://get.n8n.io | sh

✓ Docker found (24.0.6)
✓ Docker Compose found (v2.24.0)
✓ Created ./n8n/compose.yml
✓ Created ./n8n/searxng-settings.yml
✓ Created ./n8n/.env (unique secrets generated)
Pulling images and starting (this can take a few minutes on first run)...
✓ Started n8n 2.32.0 and sandbox services

n8n is running at: http://localhost:5678
Data stored in:    ./n8n (Docker volume: n8n-data)
Config files:      ./n8n/compose.yml, ./n8n/.env

To stop:      docker compose -f ./n8n/compose.yml down
To upgrade:   curl -fsSL https://get.n8n.io | sh -s -- --upgrade
To uninstall: docker compose -f ./n8n/compose.yml down -v   # -v DELETES all n8n data
              rm -rf ./n8n
```

:::caution
n8n 第一次启动需要一点时间才能完全就绪。命令会等待，并在就绪后才打印 URL。如果页面没有立即加载出来，稍等片刻再刷新。
:::

## 默认包含什么

运行这条命令会自动搭建以下所有内容，无需额外安装：

| 组件                               | 用途                                                                                                                                                                                                                                                                                                              |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **n8n**                            | 工作流编辑器本身，运行在 `http://localhost:5678`。                                                                                                                                                                                                                                                                |
| **内置数据库**                     | 存储你的工作流、凭据和执行历史。它是 [SQLite](https://www.sqlite.org/)，一个存在于单个文件中的轻量级数据库。你不需要安装或管理单独的数据库服务器。                                                                                                                                                                |
| **n8n Assistant 支持服务**         | 一个安全运行 n8n Assistant 所写代码的沙箱，以及一个内置搜索工具，让它能在网上查询资料。它们会随 n8n 自动启动，但在使用 n8n Assistant 之前，你仍需配置一个模型提供方。参见[启用 n8n Assistant](#可选启用-n8n-assistant)                                                                                              |

如果你是为团队或生产环境搭建 n8n，请考虑用 Postgres 这样更健壮的数据库，而不是内置的默认选项。相关配置参见[使用 Docker Compose 安装](/deploy/host-n8n/install-options/install-using-docker-compose/)。

:::caution
捆绑的沙箱面向开发和测试，不面向生产。它的 runner（`sandbox-runner-1`）以 `privileged: true` 和 Docker-in-Docker 方式运行，隔离能力较弱。如果代码逃逸出沙箱，它能触达宿主机，因此要把 runner 等同于宿主机的 root 对待。

请把这套环境运行在专用的机器或 VM 上，不要与其他任何东西混用，并且绝不把它暴露到互联网。生产环境参见[设置 n8n Assistant](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/)。其中描述的自托管选项是带 Sysbox runner 的 n8n sandbox service，最好部署在 Kubernetes 上。托管选项是 Daytona，一个会接收你的工作流数据的第三方服务。
:::

## 可选：启用 n8n Assistant

没有 n8n Assistant，n8n 也能完整运行；它是一个可选项。n8n 运行起来后，最简单的开启方式是在 **Instance settings** > **Assistant** 中添加你的模型 API 密钥。想在登录前就配置好？改为编辑 `.env`：

1. 打开命令创建的 `.env` 文件（默认在 `./n8n/.env`）。
2. 把你的 AI 提供方密钥加到 `N8N_INSTANCE_AI_MODEL_API_KEY` 这一行。
3. 重启 n8n：`docker compose -f ./n8n/compose.yml up -d`

在自托管的 Business 和企业版套餐上，请使用 n8n 3.6.0 或更高版本。如果 n8n Assistant 处于禁用状态，实例所有者或管理员可以[启用它](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/#启用-n8n-assistant)。

完整的设置步骤（包括受支持的提供方）见[设置 n8n Assistant](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/)。

默认情况下，n8n Assistant 的网络搜索通过内置搜索工具运行，无需任何设置。如果你更想用 Brave Search，把你的 Brave API 密钥加到同一个 `.env` 文件的 `INSTANCE_AI_BRAVE_SEARCH_API_KEY` 中。一旦设置，它会自动启用。

:::note
你不需要为这些服务开放任何额外端口或做任何配置。只有 n8n 本身（端口 `5678`）能从你机器外部访问，其余所有内容默认保持私有。
:::

## 日常命令

| 要做的事                       | 运行命令                                                          |
| ------------------------------ | ----------------------------------------------------------------- |
| 停止 n8n                       | `docker compose -f ./n8n/compose.yml down`                        |
| 再次启动                       | `docker compose -f ./n8n/compose.yml up -d`                       |
| 升级到最新版本                 | `curl -fsSL https://get.n8n.io \| sh -s -- --upgrade`             |
| 移除 n8n 并删除其数据          | `docker compose -f ./n8n/compose.yml down -v` 然后 `rm -rf ./n8n` |

### 升级会改动什么

升级命令会把 n8n 和捆绑的沙箱服务都更新到更新的版本。它只修改 `.env` 中的两行：`N8N_VERSION` 和 `N8N_SANDBOX_VERSION`。你的数据、密钥和其他设置保持不变。

如果你是在沙箱版本号移入 `.env` 之前安装的，你的 `compose.yml` 里仍是固定的沙箱镜像标签。第一次升级会把这些镜像行改写为使用 `N8N_SANDBOX_VERSION`，把沙箱 runner 地址（`SANDBOX_RUNNER_HTTP_BASE_URL`）从 `http://` 切换到 `https://`，并打印一条说明。`compose.yml` 的其他内容不变，你做过的修改都会保留。

## 标志（需要更多控制时）

把它们加到安装命令末尾可以改变其行为：

| 标志         | 作用                                                                                                                                                                                                                                                                                                                                                   |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `--version`  | 单独使用时，显示脚本的版本号以及它将安装的最新 n8n 版本。后跟版本号（例如 `--version 2.31.4`）时，安装或升级到该特定版本。                                                                                                                                                             |
| `--no-start` | 只生成配置文件，暂不启动 n8n。                                                                                                                                                                                                                                                                                                                         |
| `--upgrade`  | 把现有安装升级到更新的 n8n 版本及匹配的沙箱服务版本。只更新 `.env` 中的版本行，对于较旧的安装还会更新 `compose.yml` 中的沙箱镜像行和 runner 地址。参见[升级会改动什么](#升级会改动什么)。你的数据、设置和其他自定义内容不会被动过。                                                                                                                |
| `--help`     | 显示所有可用选项。                                                                                                                                                                                                                                                                                                                                     |

## 不想直接运行来自互联网的脚本？

你可以先下载并阅读它，然后自己运行：

```bash
curl -fsSL https://get.n8n.io -o get-n8n.sh
less get-n8n.sh   # review it
sh get-n8n.sh
```

## Windows 用户

一行安装命令需要一个能理解 shell 脚本的终端，而标准的 Windows 命令提示符或 PowerShell 都不行。请改为在以下环境中运行：

* **WSL**（Windows Subsystem for Linux），并开启 Docker Desktop 的 WSL2 集成。
* **Git Bash**（随 [Git for Windows](https://git-scm.com/downloads/win) 一起安装），在 Docker Desktop 运行时也能执行 POSIX shell 脚本，但 n8n 尚未对一行安装命令做端到端验证。除非你已确认 Git Bash 适用于你的环境，否则请坚持使用 WSL。

## 相关资源

* [安装选项](/deploy/host-n8n/install-options/)
* [使用 Docker Compose 安装](/deploy/host-n8n/install-options/install-using-docker-compose/)
* [使用 npm 安装](/deploy/host-n8n/install-options/install-with-npm/)
* [使用 Docker 安装](/deploy/host-n8n/install-options/install-with-docker/)
* [使用 Helm 安装](/deploy/host-n8n/install-options/install-with-helm/)
* [生产环境要求](/deploy/host-n8n/install-options/production-requirements/)
* [使用云服务商](/deploy/host-n8n/install-options/use-a-cloud-provider/)
