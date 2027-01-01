---
title: "通过反向代理上 HTTPS"
description: "处于以下形态之一时整个跳过 TLS——安全预算花在别处更值。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/https-via-proxy.md"
---


> ai-memory 刻意**不**自己做 TLS 终结。本页是操作者指南：用成熟的 TLS 终结者（Caddy、Cloudflare Tunnel、nginx）挡在前面，让 token 与 `/web` cookie 在客户端与服务器之间加密传输。默认安装保持环回上的明文 HTTP——既有用户升级无需任何改动。

## 什么时候不需要这篇

处于以下形态之一时整个跳过 TLS——安全预算花在别处更值：

- **单用户、stdio MCP 传输。** `claude mcp add ai-memory -- ai-memory serve --transport stdio` 完全不碰网络。没有 TLS 可操心。
- **仅环回的 HTTP 服务器**、单用户、不从另一台机器访问 `/web`。`127.0.0.1:49374` 从宿主之外够不到；这里 TLS 保护不了任何内核环回边界没保护的东西。
- **本地开发 / 一次性实验。** 部署形态需要时再上 TLS；不要提前。

README 快速开始记录的单用户快乐路径就是这种情况。大多数 ai-memory 安装从不需要代理。

## 什么时候需要

以下任一条成立时，在 ai-memory 前面加一个 TLS 终结代理：

- **多用户模式开启**（至少存在一行用户记录；`[auth].token_pepper` 是凭据前提）。原生 `aim_` 键在客户端与服务器之间传输，局域网明文 HTTP 上可被嗅探。见[多用户归因](/users/)。
- **服务器绑定到环回之外**（`AI_MEMORY_BIND=0.0.0.0:49374` 或局域网可路由 IP）。网段里的任何人都能看到明文令牌流量与 `/web` cookie。
- **你从另一台机器访问 `/web`**。密码登录后设置的浏览器会话 cookie 在 HTTP 上裸奔。
- **你把 ai-memory 暴露到局域网之外。** Cloudflare Tunnel 或带 Let's Encrypt 的公网域名 Caddy 是家庭实验室操作者最常落地的两种模式。

ai-memory 默认拒绝无认证的非环回 HTTP。仅机器的 Bearer 部署仍可绑定带认证的明文 HTTP 并收到一条响亮警告，因为这些凭据仍可被嗅探。人类认证更严格：非环回监听器拒绝启动，除非设 `AI_MEMORY_AUTH__SECURE_COOKIE=true`——这是操作者发出的显式信号，表明面向浏览器的边缘由一个受信任的 HTTPS 代理掌管。唯一的例外是显式的 `serve --allow-insecure-human-auth` 逃生口（环境变量 `AI_MEMORY_ALLOW_INSECURE_HUMAN_AUTH=true`），供明知并接受在私有局域网上明文传输密码、凭据、会话 cookie 与记忆数据的操作者使用。该选项默认禁用、不绕过无认证暴露守卫，并打印无条件警告。

## 选一条路

| 路径 | 最适合 | 外部需要什么 |
|---|---|---|
| **Caddy + 公网域名 + Let's Encrypt** | 有域名且 80/443 端口可从互联网到达的操作者（大多数在转发路由器后面的家庭实验室）。 | 指向你 IP 的 DNS A/AAAA 记录。 |
| **Caddy + 内部 CA（仅局域网）** | 仅局域网多用户、无公网暴露。每台客户端机器要一次性信任 Caddy 的根证书。 | 每客户端一次性根证书安装。 |
| **Cloudflare Tunnel** | 「我不想在路由器上开端口」——仅出站隧道，TLS 在 Cloudflare 边缘终结。 | 一个 Cloudflare 账号（免费层可用）+ 一个托管在 Cloudflare 的域名。 |
| **外部证书文件（Caddy 或 nginx）** | 你已有向服务发证书的公司或家庭实验室 CA。 | 证书/私钥文件，随你的环境怎么产出。 |
| **nginx** | 你已经为其他服务跑着 nginx、想用一种配置语言。 | 与 Caddy 相同：域名或文件。 |

`docker/` 里的 compose 模板可直接复制：

- [`docker/compose.tls.caddy.yml`](https://github.com/akitaonrails/ai-memory/blob/main/docker/compose.tls.caddy.yml)——Caddy 前置，LE 与内部 CA 两个变体都在文件里注释。
- [`docker/compose.tls.cloudflared.yml`](https://github.com/akitaonrails/ai-memory/blob/main/docker/compose.tls.cloudflared.yml)——Cloudflare Tunnel 伴生容器，零开放端口。

下面各节逐条走。

---

## 路径 1——Caddy + 公网域名 + Let's Encrypt

有域名且 80/443 可达时最干净的路径。Caddy 自动签发 + 自动续期 Let's Encrypt，首次启动后无需操作者介入。

### Compose 模板

把 `docker/compose.tls.caddy.yml` 拷进你的部署目录。它把 ai-memory 镜像钉在随附发布所带的那个版本上；要升级，改标签并跑 `docker compose up -d`。相关块：

```yaml
services:
  ai-memory:
    image: akitaonrails/ai-memory:<version>
    container_name: ai-memory
    restart: unless-stopped
    expose:
      - "49374"          # 仅内部——Caddy 经 docker 网络够到它
    volumes:
      - ai-memory-data:/data
    env_file:
      - .env.production  # AI_MEMORY_AUTH_TOKEN + AI_MEMORY_ALLOWED_HOSTS + 你的 LLM 提供方凭据

  caddy:
    image: caddy:2-alpine
    container_name: ai-memory-caddy
    restart: unless-stopped
    ports:
      - "80:80"           # 供 Let's Encrypt HTTP-01 挑战
      - "443:443"         # 你的客户端唯一触碰的端口
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile:ro
      - caddy-data:/data
      - caddy-config:/config

volumes:
  ai-memory-data:
    name: ai-memory-data
  caddy-data:           # 证书 + ACME 账户键住这里。备份它。
  caddy-config:
```

### Caddyfile

完整的 Caddyfile 就三行：

```caddyfile
memory.example.com {
    reverse_proxy ai-memory:49374
}
```

Caddy 会：

1. 首次请求该主机名时解 HTTP-01 ACME 挑战。
2. 签发 Let's Encrypt 证书。
3. 到期前 30 天自动续期。
4. 原样转发 `Authorization: Bearer ...` 头（及你的认证流）。
5. 自动设置 `X-Forwarded-Proto: https` 与 `X-Forwarded-For: <client-ip>`。

### ai-memory 的 `.env.production` 调整

```bash
AI_MEMORY_AUTH_TOKEN=...long-random-token-from-generate-auth-token...
AI_MEMORY_AUTH__SECURE_COOKIE=true
AI_MEMORY_ALLOWED_HOSTS=memory.example.com,localhost,127.0.0.1
AI_MEMORY_BIND=0.0.0.0:49374
```

`AI_MEMORY_ALLOWED_HOSTS` 必须含公网主机名，否则 ai-memory 的 DNS rebinding 守卫会拒绝 Caddy 转发的请求。

### 挂在子路径下

ai-memory 与其他应用共享主机名时，代理时保留前缀并告诉 ai-memory：

```bash
AI_MEMORY_BASE_PATH=/wiki
```

也可以在 `config.toml` 里设 `base_path = "/wiki"`；服务器与瘦客户端命令都读它。对 `serve` 而言，`--base-path` 覆盖 `AI_MEMORY_BASE_PATH`，后者又覆盖文件。显式空值或 `/` 选中宿主根，即使文件里写的是一个前缀。

```caddyfile
memory.example.com {
    handle /wiki/* {
        reverse_proxy ai-memory:49374
    }
}
```

这个部署**不要**用 `handle_path /wiki/*`：它会在转发前剥掉 `/wiki`，而 ai-memory 刻意把所有路由放在配置的前缀之下。用上面的例子，客户端这样接：

```bash
ai-memory install-mcp   --client claude-code --apply \
    --server-url "https://memory.example.com/wiki/mcp" --auth-token "$AI_MEMORY_AUTH_TOKEN"
ai-memory install-hooks --agent  claude-code --apply \
    --server-url "https://memory.example.com/wiki" --auth-token "$AI_MEMORY_AUTH_TOKEN"
```

Web 面随后在 `https://memory.example.com/wiki/web`；想让内置浏览器或自定义 `--web-ui-dir` SPA 直接在 `https://memory.example.com/wiki` 上，加 `AI_MEMORY_WEB_SLUG=/`。人类控制台登录需要自定义 SPA；内置的服务器渲染 wiki 仍是受保护的数据，而非认证页面。

**两个标志的安全规则。** `AI_MEMORY_BASE_PATH` 与 `AI_MEMORY_WEB_SLUG` 走同一个归一化器。段必须是 RFC 3986 非保留字符（`[A-Za-z0-9-._~]`）。点段（`.` / `..`）被拒——它们在段边界上意味着「当前」和「父级」，接受它们会让一个打字错误把前缀变成目录穿越。非保留集合之外的任何东西回退根挂载，启动日志说明原因。`{base_path}{web_slug}/` 的尾斜杠重定向在去规范形式的路上保留查询串。

### MCP 客户端配置（以 Claude Code 为例——其他同形）

```bash
ai-memory install-mcp   --client claude-code --apply \
    --server-url "https://memory.example.com/mcp" --auth-token "$AI_MEMORY_AUTH_TOKEN"
ai-memory install-hooks --agent  claude-code --apply \
    --server-url "https://memory.example.com" --auth-token "$AI_MEMORY_AUTH_TOKEN"
```

`https://` 打开，token 走 `Authorization: Bearer`，Caddy 的证书被浏览器/curl/MCP 客户端处处信任——因为 Let's Encrypt 在每个系统信任库里。

### 哪里会出问题

- **80 端口从互联网够不到** → ACME 失败。症状：Caddy 日志出现 `Get "https://acme-v02.api.letsencrypt.org/...": ...` 错误。修复：从路由器把 80 与 443 转发到 Caddy 宿主，或换 Cloudflare Tunnel（路径 3），它不需要开放端口。
- **DNS 尚未传播** → 首次签发以 `unauthorized: ...DNS name does not have any address` 失败。修复：等待，或检查 A 记录指向你的公网 IP。
- **数月后证书续期静默失败** → Caddy 记了失败日志但你不看。修复：订阅 `journalctl -u docker-compose@... | grep -i 'renew\|error'` 或给 Caddy 挂健康检查。

---

## 路径 2——带内部 CA 的 Caddy（仅局域网）

你没有公网域名、或不想向互联网暴露任何东西。Caddy 的内部 CA 生成一个逐服务器根证书，操作者**一次性**装进每台客户端机器的 OS 信任库。与路径 1 同样的线上形态，无互联网依赖、无端口转发。

### Caddyfile

```caddyfile
{
    local_certs   # 告诉 Caddy 用内部 CA 而非 LE
}

homelab.local, 192.168.1.50 {
    reverse_proxy ai-memory:49374
}
```

把客户端会用到的每个名字 + IP（浏览器、MCP 客户端、curl）都列进站点地址。Caddy 会把它们全部放进证书的 SAN。

### 信任安装步骤（承重的那步）

Caddy 的根证书在卷内的 `<caddy-data>/caddy/pki/authorities/local/root.crt`。提取一次：

```bash
docker compose exec caddy cat /data/caddy/pki/authorities/local/root.crt > caddy-root.crt
```

然后装进每个客户端 OS 的信任库：

| OS | 命令 |
|---|---|
| macOS | `sudo security add-trusted-cert -d -r trustRoot -k /Library/Keychains/System.keychain caddy-root.crt` |
| Linux（Debian/Ubuntu） | `sudo cp caddy-root.crt /usr/local/share/ca-certificates/ && sudo update-ca-certificates` |
| Linux（Arch/openSUSE） | `sudo trust anchor --store caddy-root.crt` |
| Windows | `certutil -addstore -f "Root" caddy-root.crt`（管理员 PowerShell） |
| iOS / Android | 把文件邮件发到设备、打开、在 设置 → 通用 → VPN 与设备管理 安装为描述文件。然后**还要**在 设置 → 通用 → 关于本机 → 证书信任设置 里显式信任它。 |

**警告**：某台客户端跳过信任安装，那台客户端要么拒绝 TLS 连接（MCP 客户端、curl），要么把操作者训练成无脑点掉警告（浏览器）。后一种情况下**你既没有 HTTP 的透明、也没有 HTTPS 的保护**，只有一张让所有人更不安全的安全表演证书。在你连接的每台客户端机器上装根证书，或者改用路径 1 / 路径 3。

### 与路径 1 相同的 `.env` + 客户端配置形态

把 `https://homelab.local`（或你设置的任意 SAN）替换公网域名。其余完全一致。

---

## 路径 3——Cloudflare Tunnel

Cloudflare 的 `cloudflared` 守护进程建立一条仅出站的隧道到 Cloudflare 边缘。**路由器上零开放端口**、不需要公网 IP、TLS 用他们的证书在 Cloudflare 边缘终结。与家庭实验室多用户场景特别搭，因为信任故事是「Cloudflare 就是 CA」：处处被信任、没有逐客户端的安装步骤。

### 一次性 Cloudflare 设置

1. 有一个托管在 Cloudflare 的域名（注册商可在别处；DNS 必须在 Cloudflare）。
2. 在 Cloudflare 仪表盘，进 **Zero Trust → Networks → Tunnels** → **Create a tunnel** → 命名 `ai-memory-homelab`（随便）→ 保存。
3. Cloudflare 给你一长串 token。存好，compose 文件要用。
4. 给隧道加一个公网主机名：`memory.example.com` → 服务 `http://ai-memory:49374`。保存。
5. （可选但推荐）把主机名包进一个 **Cloudflare Access** 应用。Cloudflare 的零信任 SSO 坐在隧道前面，你在 ai-memory 的 bearer token **之上**再得一层经 Google/GitHub 等的人类认证。

### Compose 模板

拷贝 `docker/compose.tls.cloudflared.yml`。与 Caddy 模板一样，它把 ai-memory 镜像钉在一个发布标签上。相关块：

```yaml
services:
  ai-memory:
    image: akitaonrails/ai-memory:<version>
    container_name: ai-memory
    restart: unless-stopped
    expose:
      - "49374"          # 隧道经 docker 网络够到它——无宿主端口
    volumes:
      - ai-memory-data:/data
    env_file:
      - .env.production

  cloudflared:
    image: cloudflare/cloudflared:latest
    container_name: ai-memory-tunnel
    restart: unless-stopped
    command: tunnel --no-autoupdate run
    environment:
      - TUNNEL_TOKEN=${CLOUDFLARE_TUNNEL_TOKEN}

volumes:
  ai-memory-data:
    name: ai-memory-data
```

`CLOUDFLARE_TUNNEL_TOKEN` 放进你的 `.env`（或 compose env）。宿主上不暴露任何端口。除上面的仪表盘步骤外无需 DNS 配置（Cloudflare 自动管理 CNAME）。

### ai-memory 的 `.env.production` 调整

```bash
AI_MEMORY_AUTH_TOKEN=...long-random-token...
AI_MEMORY_AUTH__SECURE_COOKIE=true
AI_MEMORY_ALLOWED_HOSTS=memory.example.com,localhost,127.0.0.1
AI_MEMORY_BIND=0.0.0.0:49374
CLOUDFLARE_TUNNEL_TOKEN=eyJ...long-base64-from-the-cf-dashboard...
```

### 客户端配置

与路径 1 相同：

```bash
ai-memory install-mcp   --client claude-code --apply \
    --server-url "https://memory.example.com/mcp" --auth-token "$AI_MEMORY_AUTH_TOKEN"
```

### 哪里会出问题

- **token 泄漏。** 任何拿到 `CLOUDFLARE_TUNNEL_TOKEN` 的人都能为你的主机名跑一条隧道。env 文件保持 `0600`、不提交。
- **隧道掉了 + cf 缓存了旧 DNS** → 重启后 Cloudflare 返回 502 几分钟。通常自愈。
- **Access 策略与 bearer 认证混淆。** Cloudflare Access（可选的 SSO 层）与 ai-memory 的 bearer token 是独立的两层。两层都跑、都要过。Access 挡掉的请求，ai-memory 根本见不到。

---

## 路径 4——外部证书文件（Caddy 或 nginx）

你已有向服务发证书的 CA（公司 PKI、家庭实验室 Vault，任何）。你不想让 Caddy 自己签。

### Caddyfile

```caddyfile
memory.example.com {
    tls /etc/caddy/certs/memory.crt /etc/caddy/certs/memory.key
    reverse_proxy ai-memory:49374
}
```

挂载证书 + 私钥：

```yaml
services:
  caddy:
    # ……其余同路径 1……
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile:ro
      - /your/cert/path:/etc/caddy/certs:ro   # 证书目录
      - caddy-data:/data
```

文件变化时 Caddy 热重载证书。无需 reload。

### nginx 等价物

```nginx
server {
    listen 443 ssl http2;
    server_name memory.example.com;

    ssl_certificate     /etc/nginx/certs/memory.crt;
    ssl_certificate_key /etc/nginx/certs/memory.key;

    location / {
        proxy_pass http://ai-memory:49374;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        # MCP Streamable HTTP 传输是请求-响应；分块
        # 请求体与 SSE 都依赖下面两行。
        proxy_http_version 1.1;
        proxy_set_header Connection "";
    }
}
```

MCP 的 Streamable HTTP 传输要正确流式传输，`proxy_http_version 1.1` 加空 `Connection` 是必需的。

每个 nginx 块——包括纯 HTTP 的块——都要保留 `Host` 与 `X-Forwarded-For` 两行。没有它们，nginx 会把上游地址当作 `Host` 发送、且不带任何转发头，于是不带 bearer token 运行的服务器无从分辨请求来自代理，会把它当本地客户端对待（浏览器请求的注意事项见 [`security.md`](/security/)）。

---

## 原生（非 Docker）Caddy

从源码 / AUR / `cargo run` 跑 ai-memory、不带 Docker 的操作者：

```caddyfile
memory.example.com {
    reverse_proxy 127.0.0.1:49374
}
```

原生装 Caddy（`brew install caddy` / `pacman -S caddy` / `apt install caddy`），把 Caddyfile 放 OS 规范路径（Linux 上 `/etc/caddy/Caddyfile`、macOS 上 `/opt/homebrew/etc/Caddyfile`），然后 `systemctl enable --now caddy` / `brew services start caddy`。其余（LE、内部 CA、外部证书）与上面 Docker 路径一样——Caddy 不在乎自己在容器边界的哪一侧。

Cloudflare Tunnel：`cloudflared service install ${CLOUDFLARE_TUNNEL_TOKEN}` 在 Linux 上装并以 systemd 服务启动隧道、macOS 上装成 LaunchDaemon。与 Docker 变体同形。

---

## 长请求：`bootstrap` 与代理空闲超时

在大仓库上跑 `ai-memory bootstrap` 会在**整个多分块运行期间保持一条 POST 打开**（常见 20 分钟以上），期间服务器在做 LLM 调用，线上没有任何字节流动。挡在服务器前面、带默认空闲/读取超时的反向代理会切断这条连接（`Connection reset by peer`），整次运行随之丢失。

经代理跑 `bootstrap` 时，把 ai-memory 路由的上游读/写超时调大或禁用。

**Caddy**：在 `reverse_proxy` 上禁用后端读/写超时：

```caddyfile
memory.example.com {
    reverse_proxy ai-memory:49374 {
        transport http {
            read_timeout 0
            write_timeout 0
        }
    }
}
```

**nginx**：把 `proxy_read_timeout` / `proxy_send_timeout`（默认 60s）调到远超你最长的一次运行：

```nginx
location / {
    proxy_pass http://127.0.0.1:49374;
    proxy_read_timeout 3600s;
    proxy_send_timeout 3600s;
    # 加上上面 nginx 模板里的 http/1.1 与 Connection "" 两行
}
```

这只对长时间持有的 `bootstrap` POST 要紧；普通的 MCP 与 `/api/v1` 请求都很短、不受影响。（今天真正失败的分块仍会丢掉整次运行。持久进度/`--resume` 的问题另行跟踪，见 #614。）

---

## 出站 LLM 调用在 TLS 检查型防火墙后失败

上面的各条路径讲的是客户端信任 *ai-memory 的*证书。本节讲相反的情况：ai-memory 信任一个上游拦截器，让它自己的出站 LLM/嵌入调用得以成功。

**症状**：整编、lint 或嵌入失败，日志里对你 LLM/嵌入提供方的调用显示 `invalid peer certificate: UnknownIssuer`。你的网络上跑着一个 HTTPS 检查型代理（公司 MITM 设备、带检查功能的杀毒软件、Zscaler/Netskope 风格的网关），它用一个容器不信任的私有拦截根重签 TLS。

**为什么会发生**：ai-memory 的 HTTP 客户端（reqwest + rustls，以 `rustls-tls-native-roots` 构建）信任的是**操作系统**证书库，而不是打包的根列表。它读取容器的 `/etc/ssl/certs`，并遵从 `SSL_CERT_FILE` / `SSL_CERT_DIR`。原版镜像只带公共的 Debian 根，所以拦截根是未知的。你在宿主上跑 `curl` 可能成功，因为宿主已经信任那个根；容器没有。

**修复**：给容器一个包含拦截根的 CA 包（CA bundle）。

1. 导出你的网关呈现的那个拦截根（在一台受信任的主机上做），或者更好的做法是找你的 IT 团队要——他们才是权威来源：

   ```bash
   openssl s_client -showcerts -connect api.openai.com:443 </dev/null 2>/dev/null \
     | openssl x509 -outform PEM > corp-root.crt
   ```

2. 构建一个合并包 = 容器的公共根**加上**你的根。`SSL_CERT_FILE` 是*替换*默认文件，所以它必须同时包含两者：

   ```bash
   docker run --rm --entrypoint cat ai-memory:latest \
     /etc/ssl/certs/ca-certificates.crt > ca-bundle.crt
   cat corp-root.crt >> ca-bundle.crt
   ```

3. 挂载它并让容器指向它。两种选项都行：

   ```yaml
   # docker-compose.yml——选项 A：SSL_CERT_FILE
   services:
     ai-memory:
       volumes:
         - ./ca-bundle.crt:/etc/ai-memory/ca-bundle.crt:ro
       environment:
         SSL_CERT_FILE: /etc/ai-memory/ca-bundle.crt
   ```
   ```yaml
   # 选项 B：覆盖默认路径，无需环境变量
       volumes:
         - ./ca-bundle.crt:/etc/ssl/certs/ca-certificates.crt:ro
   ```

4. 重建容器（`docker compose up -d`）。信任库在进程启动时读取，所以运行中的容器必须重启才能拿到改动。

**注意**：
- 把 `SSL_CERT_FILE` 指向*合并后的*包，绝不要只指向拦截根；那样会丢掉全部公共根，破坏其他所有 TLS。
- 原生（非 Docker）安装：把根装进 OS 信任库（路径 2 信任安装表里的命令对任何根都适用），或设 `SSL_CERT_FILE` / `SSL_CERT_DIR`。客户端在每个 OS 上都遵从这两者，Windows 与 macOS 也在内，且它们在那里同样是替换 OS 信任库，所以上面的合并包规则仍然适用。
- `ai-memory mcp-bridge` 是例外：在 Windows 与 macOS 上它忽略 `SSL_CERT_FILE` / `SSL_CERT_DIR`，所以桥必须信任的根得装进 OS 信任库。见下面的桥接一节。
- 本地安全套件还可能破坏它拦截的响应，明文 `http://` 上也不例外，而且任何根证书都修不了这个。见 [Windows 的「改写 AI 工具流量的安全套件」](/windows/#改写-ai-工具流量的安全套件)。

---

## ai-memory 为支持代理后面做了什么

没什么特别的——服务器刻意不在响应里生成绝对 URL，所以前面是 `https://` 还是 `http://` 无所谓。bearer token 中间件直接从请求读 `Authorization`，代理逐字转发。`/api/v1` 的 ETag 由与请求无关的字段计算。

经 HTTPS 访问 `/web` 时，设 `AI_MEMORY_AUTH__SECURE_COOKIE=true`（或 `[auth] secure_cookie = true`）。这把 `ai_memory_session` cookie 标记 `Secure`；它始终 `HttpOnly`、`SameSite=Strict`、`Path=/`。ai-memory 刻意**不**从 `X-Forwarded-Proto` 或任何其他代理头推断 HTTPS。关闭公网主机名的直接 HTTP 访问，或把它重定向到 HTTPS。非环回监听器上的人类认证没有这个设置就不会启动。它默认保持 false，只是让直接的环回冒烟/开发能用明文 HTTP。

唯一要留心的：**`AI_MEMORY_ALLOWED_HOSTS` 必须含公网主机名**，不只是 `localhost`。主机允许列表中间件在任何头改写之前运行，所以它看到的是代理转发的 `Host: memory.example.com`，不含就会拒绝。

### 客户端直连，从不走正向代理

钩子（原生、shell、PowerShell 7 与 TypeScript 集成）和 `ai-memory mcp-bridge` 忽略 `HTTP_PROXY`、`HTTPS_PROXY` 与 `ALL_PROXY`，所以导出过滤代理的沙箱吞不掉它们的请求。因此，客户端机器只能经出站正向代理才够得到的服务器，它们同样够不到。给服务器一个客户端能直接够到的地址，比如网络边缘上的反向代理，或路径 3 那样的隧道。

## 别把安全缺口糊弄过去

三件要主动避免的事：

1. **不要禁用允许主机守卫。** 它是 DNS rebinding 防御；因为代理「应该会」过滤就删掉它，正是那种「别的层会处理」的、会出货 bug 的假设。加上公网主机名；不要放宽成 `*`。
2. **不要跳过路径 2 的信任安装。** 诱惑是加 `-k`（curl）或 `--insecure`（支持的 MCP 客户端）「先跑起来」。一旦这么干，你就有了一张安全表演证书：没有认证的 TLS，比带 bearer 的 HTTP 更糟——因为它看起来安全、其实不安全。
3. **不要带 `--no-tls-verify` 跑 cloudflared。** Cloudflare 的隧道守护进程默认校验 ai-memory 的证书，这没问题，因为 ai-memory 在 docker 网络内部就是明文 HTTP。别覆盖那个标志；你想覆盖它，多半是别的东西配错了。

这些路都走不干净的话，让 ai-memory 只绑环回，或用你已经信任的代理挡在前面。给操作者错误心智模型的配置——看起来安全而实际不安全——比两者都糟。

## 会话感知 MCP 桥接与 HTTPS

`ai-memory mcp-bridge` 能到达 `https://` 服务器 URL。更早的发布做不到：它的传输拉进了第二个没有编译 TLS 后端的 `reqwest`，所以任何非 `http` scheme 在尝试连接之前就被拒绝。如果你按上文所述用一个 TLS 终结代理挡在 ai-memory 前面，把桥直接指向代理后的 `https://` URL；不需要在每台客户端机器上再架一个本地代理。

桥用平台证书校验器，所以它信任的根与操作系统相同。OS 不信任的证书（自签名的，或还没装进系统信任库的私有 CA）会被拒绝。在 Windows 与 macOS 上桥直接询问 OS、忽略 `SSL_CERT_FILE` / `SSL_CERT_DIR`；在 Linux 上它遵从这两者，主客户端在所有平台上都是如此。因此，只经 `SSL_CERT_FILE` 提供的根能到达 Windows 与 macOS 上的提供方调用与 `ai-memory` CLI，但到不了桥。
