---
title: "设置应用"
description: "在自托管的 n8n 上设置 n8n 应用：启用 apps 模块、为应用提供独立域名，并为该域名配置 DNS 和 TLS。"
---


在自托管的 n8n 上设置 n8n 应用：启用 apps 模块、为应用提供独立域名，并为该域名配置 DNS 和 TLS。

在自托管的 n8n 上设置应用，你需要启用 `apps` 模块，并为应用提供一个独立域名，每个应用在其中获得自己的子域名。

:::note
**功能可用性**

应用适用于：

* **n8n Cloud**：Starter、Pro
* **自托管**：所有版本

n8n Cloud Enterprise 不提供应用。应用自 n8n 3.7.0 起可用。
:::

:::note
**预览状态**

应用目前处于预览（Preview）阶段，未来版本可能变化。请勿在生产中依赖它。预览的含义请参阅 [理解功能可用性](/administer/understand-feature-availability/#feature-maturity-preview-ga-deprecated-and-removed)。
:::

:::note
**企业就绪度有限**

应用的企业就绪度有限。它们部分支持以下企业版能力：

* **SSO**
* **RBAC 与项目范围限定**
* **队列模式与多 main**

其他企业版能力要么不适用于应用，要么应用尚不支持。企业版能力完整列表请参阅 [理解功能可用性](/administer/understand-feature-availability/#enterprise-capabilities)。
:::

## 应用需要什么

n8n 应用（app）是由 n8n Assistant 构建、由 n8n 提供服务的小型 Web 应用。应用是什么、大家怎么用它，请参阅 [构建应用](/build/build-apps/)。

每个自托管应用部署都需要四样东西：

* **带沙箱的 n8n Assistant**：n8n Assistant 编写应用，n8n 在 n8n Assistant 所用的同一个沙箱中构建它。
* **`apps` 模块**：默认关闭。
* **应用专用的独立域名**：每个应用在父域名下获得自己的子域名，例如 `sales.apps.example.net`。
* **该域名的 DNS 和 TLS**：一条通配符 DNS 记录和一张通配符证书，让每个应用子域名都能到达 n8n。n8n 建议为此使用反向代理。

域名是这套配置的核心。想先在自己的电脑上试用应用，可以使用[在本地试用应用](#在本地试用应用)，无需 DNS 或证书。

### 开始之前

请确保具备：

* n8n 3.7.0 或更高版本。
* 能为 n8n 实例配置环境变量。
* 已设置好带可用沙箱的 n8n Assistant。按 [设置 n8n Assistant](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/) 操作，并确认 n8n Assistant 能回复后再继续。企业版上 n8n Assistant 默认关闭，实例拥有者或管理员可以在**实例设置** > **Assistant** 中打开。
* 生产环境：一个你掌控的域名，以及为它获取通配符 TLS 证书的途径。n8n 还建议在 n8n 前面放一个反向代理。

## 应用地址的工作方式

你用 `N8N_APPS_BASE_URL` 为应用设置父 URL，例如 `https://apps.example.net`。n8n 在其下为每个应用提供两个地址：

| 地址                            | 示例                                       | 用途                                    |
| ------------------------------- | ----------------------------------------- | --------------------------------------- |
| `<namespace>.<parent>`          | `https://sales.apps.example.net`          | 人们打开的已发布应用                    |
| `<namespace>--preview.<parent>` | `https://sales--preview.apps.example.net` | 编辑器中应用的**预览**标签页            |

命名空间是**应用 URL**中由应用构建者选择的部分。两个地址都在父地址下一层，因此一条针对 `*.apps.example.net` 的通配符 DNS 记录和一张通配符证书就能覆盖所有应用。

父 URL 必须遵循以下规则：

* 是带 `https://` 或 `http://` 的完整 URL，端口可选。
* 不含路径、查询、片段、用户名或密码。
* 使用主机名，而不是 IP 地址。
* 与 n8n 编辑器和 Webhook 主机相互独立。例如 n8n 在 `n8n.example.com` 时，可以用 `apps.example.net`。不要用 `example.com`，因为 `n8n.example.com` 是它的子域名之一。

n8n 会把发往父主机及其子域名的所有请求都当作应用请求处理。不要在父域名下提供其他任何服务。

## 为生产环境配置应用

以下步骤中，n8n 使用 `n8n.example.com`，应用父域名为 `apps.example.net`。请换成你自己的域名。

### 步骤 1：创建通配符 DNS 记录

把 `*.apps.example.net` 指向与 `n8n.example.com` 相同的服务器。例如这样一条 DNS 记录：

```
*.apps.example.net.	300	IN	CNAME	n8n.example.com.
```

检查测试子域名能否解析：

```bash
dig +short test.apps.example.net
```

### 步骤 2：获取通配符 TLS 证书

为 `*.apps.example.net` 获取证书。Let's Encrypt 的通配符证书需要 DNS-01 验证，因此请使用支持你的 DNS 服务商的证书工具或代理。n8n 如何使用证书请参阅[配置 SSL](/deploy/host-n8n/configure-n8n/security/set-up-ssl/)。

生产环境使用 HTTPS。走 HTTPS 时，n8n 会把应用 cookie 标记为安全，并允许编辑器在框架中展示应用预览。走 HTTP 时预览可能无法工作。

### 步骤 3：把应用子域名交给 n8n

发往 `*.apps.example.net` 的请求必须带着原始主机名、通过与编辑器相同的端口到达 n8n。n8n 读取主机名来决定提供哪个应用。

n8n 建议为此使用反向代理。设置方法参阅[为应用使用反向代理](#为应用使用反向代理推荐)。也可以[不用反向代理提供应用服务](#不用反向代理提供应用服务)。

设置完成后，检查测试子域名能否通过 HTTPS 到达 n8n：

```bash
curl -I https://test.apps.example.net
```

只要返回了任何 HTTP 响应，就说明 DNS、证书和到 n8n 的路由都正常。如果 `curl` 报证书错误，请检查[步骤 2](#步骤-2获取通配符-tls-证书)获取的证书是否覆盖 `*.apps.example.net`，以及反向代理或 n8n 是否使用了它。

### 步骤 4：启用 apps 模块

在 n8n 实例上设置以下环境变量：

```bash
# 加载 apps 模块，默认关闭
N8N_ENABLED_MODULES=apps

# 应用子域名的父 URL
N8N_APPS_BASE_URL=https://apps.example.net

# n8n 前面的反向代理层数。只有使用反向代理时才设置
N8N_PROXY_HOPS=1
```

| 变量                  | 说明                                                                                                                                         |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_ENABLED_MODULES` | 必须包含 `apps`。如果已经列了其他模块，把 `apps` 加进逗号分隔的列表，例如 `instance-ai,apps`。                                               |
| `N8N_APPS_BASE_URL`   | 应用子域名的父 URL。`apps` 模块开启时必填，没有它 n8n 无法启动。                                                                             |
| `N8N_PROXY_HOPS`      | n8n 前面的反向代理层数。只在反向代理后面设置，这样 n8n 才能从代理读取应用主机名和客户端地址。                                                |

Docker Compose 示例：

```yaml
services:
  n8n:
    image: n8nio/n8n
    environment:
      N8N_ENABLED_MODULES: apps
      N8N_APPS_BASE_URL: https://apps.example.net
      # 只在反向代理后面设置
      N8N_PROXY_HOPS: '1'
```

重启 n8n。模块加载后，n8n 日志会显示 `The apps module is experimental.`

### 步骤 5：检查应用是否正常

1. 在项目中打开 n8n Assistant，让它构建一个小应用，例如"构建一个显示计数器的应用，带一个可以增加它的按钮"。
2. 应用就绪后，打开它的**预览**标签页，确认应用能加载。
3. 发布应用，然后在新的浏览器标签页打开它的地址，例如 `https://counter.apps.example.net`。n8n 要求登录时请登录。

这些步骤的详细说明请参阅 [创建和编辑应用](/build/build-apps/create-and-edit-an-app/)与[发布和共享应用](/build/build-apps/publish-and-share-an-app/)。

## 为应用使用反向代理（推荐）

应用并不强制要求反向代理，但 n8n 建议生产环境使用。反向代理可以：

* 代管 `*.apps.example.net` 的 TLS 和证书续期，n8n 无需操心。
* 让 n8n 和应用都走 443 端口，而 n8n 继续监听自己的端口。
* 把每位访问者的地址传给 n8n，速率限制因此能按访问者分别计算。

反向代理需要配置为：

* 把发往 `*.apps.example.net` 的请求发送到 n8n，与编辑器同一端口。
* 传递原始的 `Host` 请求头，或设置 `X-Forwarded-Host`。
* 不缓冲流式响应。应用中的智能体回复以服务器发送事件（SSE）流式返回。n8n 会发送 `X-Accel-Buffering: no`，它在 nginx 中会关闭缓冲。其他代理请查一下如何关闭响应缓冲。

然后把 `N8N_PROXY_HOPS` 设为 n8n 前面的代理层数。只有一层反向代理时设为 `1`。此后 n8n 会信任 `X-Forwarded-Host` 以及来自 `X-Forwarded-For` 的客户端地址。应用速率限制按每个客户端地址统计请求，没有这个设置时，所有访问者都共享代理的地址和它的限额。

nginx server 块示例：

```nginx
server {
	listen 443 ssl;
	server_name *.apps.example.net;

	ssl_certificate /etc/letsencrypt/live/apps.example.net/fullchain.pem;
	ssl_certificate_key /etc/letsencrypt/live/apps.example.net/privkey.pem;
	ssl_protocols TLSv1.2 TLSv1.3;

	location / {
		# 把应用请求发给 n8n，与编辑器同一端口
		proxy_pass http://localhost:5678;
		proxy_http_version 1.1;

		# 传递初始请求的信息。n8n 用主机名决定提供哪个应用
		proxy_set_header Host $host;
		proxy_set_header X-Forwarded-Host $host;
		proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
		proxy_set_header X-Forwarded-Proto $scheme;
	}
}
```

n8n 反向代理配置的其余部分请参阅 [用反向代理配置 n8n Webhook](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/configure-webhook-urls-with-reverse-proxy/)。

### 不用反向代理提供应用服务

n8n 可以用 `N8N_SSL_CERT` 和 `N8N_SSL_KEY` 自己提供 HTTPS。参阅[配置 SSL](/deploy/host-n8n/configure-n8n/security/set-up-ssl/)。对应用而言：

* 证书必须同时覆盖你的 n8n 主机和 `*.apps.example.net`。
* n8n 必须监听 443 端口。否则应用地址会带上端口，例如 `https://sales.apps.example.net:5678`，`N8N_APPS_BASE_URL` 也必须带上端口。
* 证书续期由你自己完成，每次续期后重启 n8n。
* 不要设置 `N8N_PROXY_HOPS`。

## 在本地试用应用

开发和测试时，你可以在自己的电脑上运行应用，无需 DNS 或证书。浏览器会把所有 `*.localhost` 地址发到你自己的电脑，因此 n8n 可以运行在 `n8n.localhost`，应用可以运行在 `http://sales.apps.localhost:5678` 这类地址。

这配合[一行式安装命令](/deploy/host-n8n/install-options/one-line-setup/)和 [Docker Compose 指南](/deploy/host-n8n/install-options/install-using-docker-compose/)使用，它们会运行 n8n Assistant 所需的沙箱服务。

1. 把这些变量加进你的 `.env` 文件。一行式安装命令已经设置过沙箱变量，如果你的 `.env` 里已有就跳过：

   ```bash
   # 你的 n8n 实例地址
   N8N_WEBHOOK_URL=http://n8n.localhost:5678

   # 开启 n8n 构建应用所用的内置沙箱
   N8N_INSTANCE_AI_SANDBOX_ENABLED=true
   N8N_SANDBOX_SERVICE_URL=http://sandbox-api:8080

   # 加载 apps 模块并设置应用子域名的父 URL
   N8N_ENABLED_MODULES=apps
   N8N_APPS_BASE_URL=http://apps.localhost:5678
   ```
2. 重启 n8n。
3. 用 `http://n8n.localhost:5678` 打开 n8n，而不是 `http://localhost:5678`。登录应用时 n8n 会把你带回它自己的地址，编辑器用别的地址就得登录两次。
4. [检查应用是否正常](#步骤-5检查应用是否正常)，应用地址用 `http://<namespace>.apps.localhost:5678`。

使用与 n8n 编辑器相同的端口。这套配置走 HTTP，不适用于生产环境。

## n8n 把应用存放在哪里

n8n 把应用源码和构建产物存放在执行数据的同一位置，由 `N8N_EXECUTION_DATA_STORAGE_MODE` 决定：

| 模式                 | 应用文件存放位置                                           |
| -------------------- | ---------------------------------------------------------- |
| `database`（默认）   | n8n 数据库                                                 |
| `filesystem`         | n8n 存储目录                                               |
| `s3`                 | 你的 S3 桶，位于 `apps/artifacts/` 下                      |
| `azure`              | 你的 Azure Blob Storage 容器，位于 `apps/artifacts/` 下    |

模式为 `s3` 或 `azure` 且 n8n 连不上存储时，n8n 无法启动。配置 S3 或 Azure 请参阅 [外部数据存储环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/external-data-storage/)。

默认情况下，应用在整个实例上最多可用 1 GB 存储。n8n 会为每个应用保留最近的 20 个版本和 5 个构建产物，以及仍在使用中的版本。这些限制可以用 [Apps 环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/apps/)中的变量调整。

## 应用构建的沙箱要求

n8n 在 n8n Assistant 所用的沙箱中构建每个应用，使用 n8n 沙箱服务或 Daytona。如何选择和设置沙箱请参阅 [设置 n8n Assistant](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/#选择你的部署方式)。

应用构建还需要：

* 沙箱已开启，即 `N8N_INSTANCE_AI_SANDBOX_ENABLED` 设为 `true`。未设置该变量时，也可以改在**实例设置** > **Assistant** 中开启沙箱。设置了变量时，它优先于该设置。
* 沙箱镜像中有 Node.js 22.12 或更高版本以及 npm 10 或更高版本。标准沙箱镜像已自带。
* 沙箱能访问 npm 仓库。每次构建都用 `npm ci` 安装应用依赖。气隙（air-gapped）环境请让沙箱能访问内部 npm 仓库镜像。

一次构建最长可能需要 10 分钟。该上限可用 `N8N_APPS_BUILD_TIMEOUT_MS` 调整。

## 限制与调优

n8n 会限制应用能给实例带来多大的负载。默认值适合大多数实例。主要限制有：

| 变量                                        | 默认值  | 限制内容                                                         |
| ------------------------------------------- | ------- | ---------------------------------------------------------------- |
| `N8N_APPS_API_MAX_CONCURRENT_RUNS`          | `20`    | 应用启动且同时运行的工作流运行数                                 |
| `N8N_APPS_AGENT_MAX_CONCURRENT_TURNS`       | `20`    | 所有应用中同时进行中的智能体回复数                               |
| `N8N_APPS_AGENT_TURNS_PER_VISITOR_PER_HOUR` | `100`   | 每个人在每个应用中每小时发给智能体的消息数                       |
| `N8N_APPS_API_RATE_LIMIT`                   | `120`   | 每个客户端地址对每条路由每分钟的应用请求数                       |

完整列表（包括构建、存储和登录限制）见 [Apps 环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/apps/)。用户使用应用时会遇到的限制请参阅[应用限制与故障排查](/build/build-apps/app-limits-and-troubleshooting/)。

在[队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)下，n8n 只在 main 实例上提供和构建应用。多 main 部署中，每个 main 实例独立应用这些限制。例如两个 main 实例加默认设置时，应用在整个实例上最多可同时运行 40 个工作流。

## 禁用应用

要关闭应用，从 `N8N_ENABLED_MODULES` 中移除 `apps`，并移除 `N8N_APPS_BASE_URL`，然后重启 n8n。如果 `N8N_ENABLED_MODULES` 还列着其他模块，请保留。

n8n 停止提供应用服务，项目中的**应用**标签页会消失。禁用模块时 n8n 不会删除应用。

## 故障排查

如果应用不出现或不能正常工作，请在下面对照你看到的现象，按对应的办法处理。

### n8n 无法启动

* 日志显示 `Set N8N_APPS_BASE_URL before enabling the apps module.`：设置 `N8N_APPS_BASE_URL`，或从 `N8N_ENABLED_MODULES` 中移除 `apps`。
* 日志显示 `Set N8N_APPS_BASE_URL to a separate parent URL without a path, query, or fragment.`：对照[应用地址的工作方式](#应用地址的工作方式)中的规则检查 URL。最常见的原因是父域名包含了你的 n8n 主机，例如 n8n 在 `n8n.example.com` 时用了 `https://example.com`。
* `N8N_EXECUTION_DATA_STORAGE_MODE` 为 `s3` 或 `azure` 且 n8n 连不上存储：检查 [外部数据存储环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/external-data-storage/)中的存储设置。

### 项目中不出现应用

* 重启后 n8n 日志没有显示 `The apps module is experimental.`：`apps` 模块没有加载。把 `apps` 加进 `N8N_ENABLED_MODULES`。

### 构建失败

* 应用编辑器显示 `Configure a sandbox provider to build apps.`：设置并开启沙箱。把 `N8N_INSTANCE_AI_SANDBOX_ENABLED` 设为 `true`；未设置该变量时，改在**实例设置** > **Assistant** 中开启沙箱。参阅[设置 n8n Assistant](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/#选择你的部署方式)。
* 构建错误提示 `App builds need Node.js 22.12 or later and npm 10 or later.`：改用版本更新的沙箱镜像。
* 构建在安装依赖时失败：检查沙箱能否访问 npm 仓库。
* 构建超时：调大 `N8N_APPS_BUILD_TIMEOUT_MS`。

### 应用地址无法加载

* `dig +short <namespace>.apps.example.net` 没有输出：按[创建通配符 DNS 记录](#步骤-1创建通配符-dns-记录)创建通配符 DNS 记录。
* 浏览器显示证书错误：为 `*.apps.example.net` 获取证书。仅覆盖 `apps.example.net` 的证书不包含应用地址。
* 你用了反向代理，应用地址仍无法加载：确认代理把 `*.apps.example.net` 转发给 n8n，并保留原始 `Host` 请求头。
* 你的反向代理设置 `X-Forwarded-Host` 而不是保留 `Host`，应用地址无法加载：把 `N8N_PROXY_HOPS` 设为 n8n 前面的代理层数。

### 预览在编辑器中无法加载，或登录循环

* `N8N_APPS_BASE_URL` 用了 `http://`：改用 `https://`。预览在与编辑器不同域名的框架中运行，走 HTTP 时浏览器可能拦截框架所需的 cookie。
* 浏览器控制台显示内容安全策略错误：如果你通过 `N8N_CONTENT_SECURITY_POLICY` 或反向代理为 n8n 编辑器设置了策略，请允许它在框架中展示 `https://*.apps.example.net`。例如在策略中加入 `frame-src 'self' https://*.apps.example.net`。

## 相关资源

* [配置 n8n](/deploy/host-n8n/configure-n8n/)
* [设置 n8n Assistant](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/)
* [Apps 环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/apps/)
* [构建应用](/build/build-apps/)
