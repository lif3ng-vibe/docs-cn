---
title: "安全"
description: "完整安全模型：新安装默认要求 bearer token，未鉴权的非环回 HTTP 一律失败即拒绝，另含环回默认安装的加固、fetch 元数据防线、OIDC 钩子鉴权与多用户归因。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/security.md"
---

> 完整的安全模型。从 README 首页迁出；README 保留一份摘要。

新安装要求一个 bearer token。在全新数据目录上运行 `ai-memory init` 会把一个随机的 root bearer 写入 `<data_dir>/auth-tokens/default`（仅所有者可读），并记录 `[auth].bearer_token_file`；此后服务器对除 `/healthz` 之外的每条路由都拒绝无 token 的请求。钩子、CLI 与 `ai-memory mcp-bridge` 的 stdio 桥从数据目录读取它，因此 token 永远不会被贴进智能体外壳（harness）配置，也不会出现在命令行上。Claude Code 与 Meta Muse Code 运行会话感知桥（session-aware bridge），Codex、Prime Agent 与 Factory Droid 以 `$AI_MEMORY_AUTH_TOKEN` 引用该 token，`install-mcp` 支持的所有其他 MCP 客户端则以 `ai-memory mcp-bridge --no-session-id` 作为本地 stdio 服务器运行。只接受 HTTP 条目的 ZCode 是例外，需要手工添加条目。

在此默认值之前创建的安装保持其仅环回（`127.0.0.1:49374`）、无鉴权的行为。这对网络而言是安全的，但每个本地进程和浏览器页面都能访问服务器。`ai-memory status` 与 `ai-memory doctor` 会显示 `auth: none (loopback)`，并给出修复方法 `ai-memory auth enable`：它会铸造 token、写入配置、把 token 发给钩子，并为指向本服务器的每个 MCP 客户端重新注册。之后请重启服务器。

未鉴权的非环回 HTTP 现在失败即拒绝（fail-closed）。设置 `AI_MEMORY_AUTH_TOKEN` 或绑定环回；`--allow-insecure-no-auth` 是一个有意为之、仅适用于纯 HTTP 的危险例外。鉴权并不加密 bearer token：局域网或远程访问请使用[通过反向代理上 HTTPS](/https-via-proxy/) 一文里现成的 [Caddy](https://github.com/akitaonrails/ai-memory/blob/main/docker/compose.tls.caddy.yml) 或 [Cloudflare Tunnel](https://github.com/akitaonrails/ai-memory/blob/main/docker/compose.tls.cloudflared.yml) 模板。

当服务器暴露在环回之外、本机上存在不可信的本地进程，或数据目录保存着敏感项目历史时，启用 bearer 鉴权：

```bash
TOKEN=$(ai-memory generate-auth-token)

docker run -d --name ai-memory \
    --restart unless-stopped \
    -p 0.0.0.0:49374:49374 \
    -v ai-memory-data:/data \
    -e AI_MEMORY_AUTH_TOKEN="$TOKEN" \
    -e AI_MEMORY_ALLOWED_HOSTS="<server-ip>,localhost,127.0.0.1" \
    akitaonrails/ai-memory:latest

ai-memory install-mcp   --client claude-code --apply \
    --server-url "http://<server-ip>:49374/mcp" --auth-token "$TOKEN"
ai-memory install-hooks --agent  claude-code --apply \
    --server-url "http://<server-ip>:49374" --auth-token "$TOKEN"
```

当用户完全不应看到彼此的项目时，运行各自独立的服务器。一台机器仍然可以为多个服务器捕获：用 `ai-memory server add` 把每个服务器注册为一个具名 profile，并让每个仓库的 `.ai-memory.toml` 用 `server = "<name>"` 选用其一。标记文件（marker file）永不保存 URL 或 token，一个 profile 可以限制在它所服务的目录内，而一个解析失败的选用会丢弃事件，而不是把它发给另一台服务器。参见 [`marker-file.md`](/marker-file/#把捕获路由到另一台服务器server)。

Bearer 鉴权保护 `/mcp`、`/hook`、`/handoff`、`/workstream/*`，以及 `/admin/*` 与 `/api/v1/*` 的机器调用。人类在 `POST /auth/login` 登录；控制台使用 `HttpOnly` 会话 cookie 加 CSRF，而不是 `localStorage` 里的 Bearer。`/web` 上的自定义 SPA HTML 是公开静态资源。当人类鉴权监听在环回之外时，必须设置 `AI_MEMORY_AUTH__SECURE_COOKIE=true`，它同时表明浏览器一侧的边缘由受信任的 HTTPS 反向代理持有。它使会话 cookie 仅在 HTTPS 下有效。请关闭或重定向指向该主机名的直接 HTTP 访问。非环回绑定还应设置 `AI_MEMORY_ALLOWED_HOSTS`，以防范 DNS rebinding。

对于操作者有意接受明文传输的私有局域网，`serve --allow-insecure-human-auth`（环境变量 `AI_MEMORY_ALLOW_INSECURE_HUMAN_AUTH=true`）允许非环回监听搭配一个 Non-Secure 的人类会话 cookie。该例外默认关闭，并会在启动时无条件打印警告。它不会削弱密码校验、会话或 API-key 授权、CSRF、限流、Host 允许列表，以及那个独立的未鉴权暴露守卫。它也不提供任何加密：任何能观察或篡改局域网流量的对端都可以窃取密码、Bearer/API 凭据、会话 cookie 与记忆数据。请优先选择 HTTPS 代理路径。该选项不改变任何已存储的用户、密码、会话或 API-key 状态；移除它即恢复启动拒绝。

对官方 Docker 镜像，用环境变量形式可以避免替换其默认的 `serve` 命令：

```bash
docker run -d --name ai-memory \
    -p 192.168.1.100:49374:49374 \
    -v ai-memory-data:/data \
    -e AI_MEMORY_ALLOW_INSECURE_HUMAN_AUTH=true \
    -e AI_MEMORY_ALLOWED_HOSTS="192.168.1.100,localhost,127.0.0.1" \
    akitaonrails/ai-memory:latest
```

没有 token 时（环回默认值），浏览器里打开的一个网页仍然可以指向 `127.0.0.1:49374`。服务器在机器路由与管理路由上拒绝这些请求：被浏览器标记为跨站（`Sec-Fetch-Site`）的请求，或 `Origin` 不是服务器自身主机名的请求，都会得到 403。任何不是脚本 `fetch()` 调用的浏览器请求（`Sec-Fetch-Dest` 不是 `empty`）同样如此：链接、图片或导航即使来自服务器自己的页面或另一个应用，也会被拒绝。钩子、CLI 与 MCP 客户端从不发送这些头，Web UI 自己的管理调用使用 `fetch()`。

浏览器只在发往 `localhost`、`*.localhost`、`127.0.0.0/8` 与 `[::1]` 时才会随纯 HTTP 发送这些 fetch 元数据。当一个未鉴权服务器经由 `Host` 允许列表中的任何其他名字被访问时（`--allow-insecure-no-auth` 下的局域网地址或名字，或 Docker 镜像默认列表里的 `host.docker.internal`），图片请求既不带 fetch 元数据也不带 `Origin`。在这种情况下，会话启动时的交接（handoff）fetch——唯一会改变状态的 `GET`——还必须带上 `X-AI-Memory-Client` 头，每个 ai-memory 钩子、CLI 命令与生成的集成都发送它；网页无法在不开 CORS 预检的情况下添加这个头，而这些路由从不回答预检。在该头出现之前部署的钩子在这样的服务器上会得到 403，直到你重新运行 `ai-memory install-hooks`（或 `ai-memory upgrade`）；在环回主机上它们照常工作。携带代理转发头的请求（`Forwarded`、`X-Forwarded-For`、`X-Forwarded-Host`、`X-Forwarded-Proto`、`X-Forwarded-Server`、`X-Forwarded-Port`、`X-Original-Forwarded-For`、`X-Real-IP`、`X-Client-IP`、`CF-Connecting-IP`、`True-Client-IP` 或 `Via`）在此按非环回处理，即使其 `Host` 是环回地址——因为纯 HTTP 反向代理可能把 `Host` 改写成它转发到的地址，而代理背后的浏览器看到的却是一个非环回来源。ai-memory 自己的客户端直连，不带这些头。但服务器看不见沉默的代理：nginx 默认的 `proxy_pass` 会把 `Host` 改写为上游地址，且不加 `Forwarded`、`X-Forwarded-*` 或 `Via` 头，于是它的请求看起来像一个本地客户端。因此，架在未鉴权服务器前面的纯 HTTP 代理必须添加 `X-Forwarded-For`（`proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;`）或保留浏览器的主机名（`proxy_set_header Host $host;`，这还需要把该名字放进 `Host` 允许列表）。更好的做法是在代理处终结 TLS，或设置 bearer token。即使对环回也不发送 fetch 元数据的浏览器（16.4 之前的 Safari）在这里只受 `Origin` 检查约束，而图片或链接不会触发该检查；这类浏览器请设置 bearer token。`Host` 允许列表拒绝 DNS rebinding 主机名，仅收 JSON 的路由拒绝浏览器无需 CORS 预检就能发送的内容类型。公开登录路由（`POST /auth/login`、`POST /auth/recovery`）也只接受 `application/json` 请求体，所以其他站点上的页面无法让你的浏览器登录或尝试密码。Web UI 渲染的 wiki 页面里的图片只允许使用留在 UI 内部的相对路径，因此查看一个已存储的页面也不会让你的浏览器调用那些路由。

繁忙的共享钩子服务器还可以设置 `AI_MEMORY_HOOK_RATE_PER_SEC`（每个行为者/会话来源每秒的 token 数）与可选的 `AI_MEMORY_HOOK_RATE_BURST`，在不阻塞无关钩子来源的前提下约束失控的单个会话。不设置或设为 `0` 表示限流器关闭。

要让服务器无论客户端发什么都绝不存储特定的工具调用，把它们列进 `[ingest]`：`drop_tool_use_id_prefixes`（例如 `["toolu_plugin_"]`，Claude Code 给插件工具调用的 id 前缀）与 `drop_tool_names`（精确名称）。id 与名称读自各智能体外壳自己的字段，例如 OpenCode 的 `callID`。匹配的 PreToolUse 或 PostToolUse 事件会在被净化（sanitized）、限流或存储之前先被确认并丢弃。这些清单作用于服务器上的每个项目。

对于共享服务器上每个开发者都应认证自己钩子写入的情形，原生 Claude Code 钩子可以使用存储的 OIDC device token，而不是内嵌一个共享静态 token：

```bash
ai-memory auth login oidc-device \
    --issuer "https://issuer.example.com/realms/team" \
    --client-id "ai-memory-cli"

ai-memory install-hooks --agent claude-code --apply \
    --server-url "http://<server-ip>:49374"
```

OIDC 钩子鉴权要求原生的 `ai-memory hook ...` 命令路径。在 Linux 与 macOS 上，原生安装与 Docker 包装器默认都使用那个经校验和验证的原生宿主二进制；旧式 shell 或 PowerShell 兼容钩子（`AI_MEMORY_HOOK_PLATFORM=posix|windows`）不读取存储的 OIDC token。`ai-memory status` 与 `ai-memory search` 这类瘦客户端（thin CLI）HTTP 命令在未配置静态 `AI_MEMORY_AUTH_TOKEN` / `[auth].bearer_token` 时，也会使用存储的 OIDC access token；静态 bearer 存在时仍然优先。这是为感知 OIDC 的网关/桥准备的；ai-memory 服务器自身的鉴权仍然接受静态 root bearer / DB 用户 token，而 `/admin/*` 仍仅 root 可用，除非网关把已接受的 OIDC 鉴权翻译成 ai-memory 认可的上游鉴权。

OIDC/Keycloak 的 session id 是登录提供方的会话，不是 ai-memory 的智能体会话。依赖 `[auto_scope]` 会话隔离的共享服务器仍需要显式的 `workspace` + `project` / `scopes`，或一座在 MCP 请求上转发真实生命周期钩子（lifecycle hook）session id 的桥。

**HTTPS**：ai-memory 刻意不由自身终结 TLS；在它前面放一个经过充分测试的反向代理。[通过反向代理上 HTTPS](/https-via-proxy/) 是部署指南，附有可直接复制的 docker compose 模板：[`docker/compose.tls.caddy.yml`](https://github.com/akitaonrails/ai-memory/blob/main/docker/compose.tls.caddy.yml)（Caddy，Let's Encrypt 或内部 CA）与 [`docker/compose.tls.cloudflared.yml`](https://github.com/akitaonrails/ai-memory/blob/main/docker/compose.tls.cloudflared.yml)（Cloudflare Tunnel，不开端口）。一旦开启多用户或绑定到环回之外，推荐使用其中之一。快速开始的默认形态（环回上的单用户）不需要 TLS；指南里明确说明了这一点，免得你添加用不上的配置。

**多用户归因（attribution）（v0.8，可选）与人类登录**：当不止一个人共享一台服务器时，ai-memory 把每次写入归因到一个具名用户。人类用用户名/密码登录；智能体与 CLI 使用 `Authorization: Bearer`（root 自动化用 `AI_MEMORY_AUTH_TOKEN`，或用 `ai-memory api-key add` 得到的 `aim_` key）。数据保持单租户，也没有逐页 RBAC，不过一个项目可以被**限制**，只有 root、其创建者以及拿到显式授权（grant）的用户能访问它（参见[逐项目授权](https://github.com/akitaonrails/ai-memory/blob/main/docs/design-per-project-authz.md)）。DB 用户鉴权需要 `[auth].token_pepper`，但真正立刻把每个 `/admin/*` 端点切换为仅 root 可用的，是第一行用户记录的创建，包括 status/search/read-page 与用户管理路由。`ai-memory init` 会为新安装生成 pepper，但在添加用户之前不改变单用户行为。SSO 网关也可以改用专用的 `[auth].actor_proxy_bearer_token` 与受信任的 `X-Memory-Actor-*` 头；它的凭据有意与 root bearer 分开，因此缺失的身份无法变成 root。完整演练与四级鉴权阶梯见 [`docs/users.md`](/users/)。

bearer 鉴权、主机允许列表与 TLS/反向代理选项的完整家庭实验室（homelab）模式见 [`docs/deploy.md`](/deploy/)。
