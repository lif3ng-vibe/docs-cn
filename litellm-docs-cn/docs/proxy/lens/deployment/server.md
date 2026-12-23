---
title: "服务器上的 Docker Compose"
description: "在单台服务器上运行独立的 Lens 与 ClickHouse，配备持久化存储和 HTTPS。"
slug: "/proxy/lens/deployment/server"
---

# 服务器上的 Docker Compose

先安装 Docker 和 2.24 或更新版本的 Docker Compose，然后在服务器上运行 [v0.13.0 发行包](https://github.com/BerriAI/lens/releases/tag/v0.13.0)。它不需要 Git，按 digest 拉取已发布的镜像，并且可以在运行前先[校验](./releases.md#%E6%A0%A1%E9%AA%8C%E5%8F%91%E5%B8%83%E7%89%88%E6%9C%AC)：

```sh
curl -fLO https://github.com/BerriAI/lens/releases/download/v0.13.0/lens-install-0.13.0.tar.gz
tar xzf lens-install-0.13.0.tar.gz
cd lens-0.13.0
./start
```

脚本会在 `deploy/lens/.env` 中生成凭据，并连同 ClickHouse 一起启动 Lens。在 `/ui/` 页面展开 **Admin token**，粘贴该文件里 `LENS_ADMIN_TOKEN` 的值即可登录。用 `docker compose -f deploy/lens/compose.yaml down` 停止，用 `./start` 重启。解压出的发行包、环境文件和持久化卷都要保留

如需帮助配置已有部署，可以使用[让它替你完成部署](https://github.com/BerriAI/lens/blob/main/docs/setup-with-agent.md)。要把 Lens 服务接入现有网关，请参阅[将 Lens 接入你的网关](./litellm.md#docker-compose)

## 配置公网地址 {#1-configure-the-services}

把 `lens.example.com` 这类主机名指向你的服务器，并为它签发 TLS 证书。初始设置已经把 `LENS_PUBLIC_URL` 一行写进了 `deploy/lens/.env`。请编辑这一行，而不要另加一行：

```dotenv
LENS_PUBLIC_URL=https://lens.example.com
```

主机名替换为你自己的即可。该地址决定浏览器访问源（origin）、生成的追踪地址以及安全会话 Cookie。自动生成的管理员令牌和 ClickHouse 密码保持不变

## 应用配置 {#2-start-the-services}

在解压出的 `lens-0.13.0` 目录中执行：

```sh
docker compose -f deploy/lens/compose.yaml up -d --wait
```

启动脚本会把 Lens 绑定到 `127.0.0.1:4318`，并让 ClickHouse 留在内部网络。当反向代理运行在另一个容器或主机上时，请使用[部署网络设置](https://github.com/BerriAI/lens/blob/main/deploy/lens/README.md#configure-a-deployment)为它提供一个可访问的 Lens 内网地址

## 路由 HTTPS 流量 {#3-route-https-traffic}

将独立部署的 UI 与 API 路径转发给 Lens。本示例使用 HAProxy——与 [LiteLLM 网关示例](https://docs.litellm.ai/docs/proxy/deploy/ha/haproxy)相同的 L7 代理——运行在同一台主机上。HAProxy 从单个文件读取证书及其私钥，所以先把两者合并：

```sh
sudo mkdir -p /etc/haproxy/certs
sudo sh -c 'cat /etc/letsencrypt/live/lens.example.com/fullchain.pem \
  /etc/letsencrypt/live/lens.example.com/privkey.pem \
  > /etc/haproxy/certs/lens.example.com.pem'
sudo chmod 600 /etc/haproxy/certs/lens.example.com.pem
```

保存以下配置，并把证书路径中的主机名替换为你自己的：

```text title="/etc/haproxy/haproxy.cfg"
defaults
    mode http
    timeout connect 5s
    timeout client 300s
    timeout server 300s

frontend lens_https
    bind :443 ssl crt /etc/haproxy/certs/lens.example.com.pem
    http-request set-header X-Forwarded-Proto https
    option forwardfor
    default_backend lens

backend lens
    option httpchk GET /health/ready
    http-check expect status 200
    server lens 127.0.0.1:4318 check
```

用主机上的服务管理器检查并重载 HAProxy。在 systemd 主机上：

```sh
sudo haproxy -c -f /etc/haproxy/haproxy.cfg && sudo systemctl reload haproxy
```

放行 443 端口的入站 HTTPS 流量。数据库保持私有，并保留容器自带的文件系统、沙箱与资源配置

## 检查安装结果 {#4-check-the-installation}

使用你的主机名打开 `https://lens.example.com/ui/`，展开 **Admin token**，粘贴自动生成的管理员令牌。从智能体实际所在的网络环境完成[首条追踪检查](../deployment.md#check-the-installation)。如果已配置分析模型，在顶栏选择 **Developer**，打开 **Settings > Models & analysis**，然后选择 **Check configuration**。当模型和分析工作进程都就绪时，Lens 会显示 **Analysis is configured**

使用[备份并恢复 Lens](https://github.com/BerriAI/lens/blob/main/docs/backup.md)把数据、Keeper 状态、凭据和完全一致的镜像一并保留。备份应存放在这台服务器之外，并演练一次恢复。受支持的自管数据库拓扑是单台 ClickHouse 服务器；迁移到你自行运维的外部存储本身并不提供副本或自动故障转移。[ClickHouse Cloud](https://docs.litellm.ai/docs/proxy/lens/deployment/managed-clickhouse) 是受支持的托管选项
