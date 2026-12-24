---
title: "使用 npm 安装"
---


:::caution
**功能可用性**

n8n 3.0 及更高版本不再发布到 npm。npm 上的 `n8n` 包停留在最后一个 2.x 版本，因此本页的命令安装的是 n8n 2.x。要运行 n8n 3.0 或更高版本，请使用[一行命令安装](/deploy/host-n8n/install-options/one-line-setup/)或其他[基于 Docker 的安装方式](/deploy/host-n8n/install-options/install-using-docker-compose/)。
:::

:::note
**n8n Assistant 不可用**

使用 npm 安装方式时，n8n Assistant 不可用。
:::

npm 是在本地机器上快速上手 n8n 的方式。你必须已安装 [Node.js](https://nodejs.org/en/)。n8n 要求 Node.js 版本在 20.19 到 24.x 之间（含两端）。

### 用 npx 试用 n8n <a id="try-n8n-with-npx"></a>

你可以用 npx 在不安装的情况下试用 n8n。

在终端中运行：

```bash
npx n8n
```

这条命令会下载启动 n8n 所需的一切。然后打开 <http://localhost:5678> 即可访问 n8n 并开始构建工作流。

### 用 npm 全局安装 <a id="install-globally-with-npm"></a>

要全局安装 n8n，使用 npm：

```bash
npm install n8n -g
```

要安装或更新到特定版本的 n8n，用 `@` 语法指定版本。例如：

```bash
npm install -g n8n@0.126.1
```

要安装 `next` 版本：

```bash
npm install -g n8n@next
```

安装完成后，运行以下命令启动 n8n：

```bash
n8n
# 或 <a id="or"></a>
n8n start
```

#### 后续步骤 <a id="next-steps"></a>

通过[快速开始](/build-your-first-workflow/)试用 n8n。

### 更新 <a id="updating"></a>

要把你的 n8n 实例更新到 `latest` 版本，运行：

```bash
npm update -g n8n
```

要安装 `next` 版本：

```bash
npm install -g n8n@next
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

:::note
**需要 Docker**

隧道使用 cloudflared，它以 Docker 容器方式运行。即使你通过 npm 运行 n8n，也要确保机器上安装了 [Docker](https://docs.docker.com/get-docker/)。
:::

对于 npm 安装，请使用**仅服务**方式。先把 cloudflared 作为独立服务启动，再在本地运行 n8n：

```bash
# 终端 1：启动 cloudflared 隧道服务 <a id="terminal-1-start-the-cloudflared-tunnel-service"></a>
pnpm --filter n8n-containers services --services cloudflared

# 终端 2：在本地启动 n8n <a id="terminal-2-start-n8n-locally"></a>
pnpm dev
```

`services` 命令会启动 cloudflared、获取公网隧道 URL，并把 `WEBHOOK_URL` 和 `N8N_PROXY_HOPS=1` 写入 `packages/cli/bin/.env` 文件。n8n 会在启动时自动读取这个 `.env`。

用完之后清理：

```bash
pnpm --filter n8n-containers services:clean
```

完整栈方式（n8n 和 cloudflared 都运行在容器中）参见 [Docker 隧道配置](/deploy/host-n8n/install-options/install-with-docker/#n8n-with-tunnel)。

### 回退一次升级 <a id="reverting-an-upgrade"></a>

安装你想退回的旧版本。

如果这次升级涉及数据库迁移：

1. 查看功能文档和发布说明，确认是否需要手动做任何改动。
2. 在当前版本上运行 `n8n db:revert` 来回滚数据库。如果要回退的数据库迁移不止一个，需要重复执行这个过程。

### Windows 故障排查 <a id="windows-troubleshooting"></a>

如果你在 Windows 上运行 n8n 遇到问题，请检查你的 Node.js 环境配置。按照 Microsoft 的指南[在 Windows 上安装 NodeJS](https://learn.microsoft.com/en-us/windows/dev-environment/javascript/nodejs-on-windows)。

### 相关资源 <a id="related-resources"></a>

* [安装选项](/deploy/host-n8n/install-options/)
* [一行命令安装](/deploy/host-n8n/install-options/one-line-setup/)
* [使用 Docker Compose 安装](/deploy/host-n8n/install-options/install-using-docker-compose/)
* [使用 Docker 安装](/deploy/host-n8n/install-options/install-with-docker/)
* [使用 Helm 安装](/deploy/host-n8n/install-options/install-with-helm/)
* [生产环境要求](/deploy/host-n8n/install-options/production-requirements/)
* [使用云服务商](/deploy/host-n8n/install-options/use-a-cloud-provider/)
