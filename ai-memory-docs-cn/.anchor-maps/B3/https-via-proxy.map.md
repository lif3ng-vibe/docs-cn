# B3 锚点映射——https-via-proxy.md（上游 77e8907 → 29d4950）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 Astro/github-slugger slug：CJK 保留、拉丁小写、空格转 -、全角标点去除；slug 规则与 B2 批次一致）。
上游 diff +204/−42：新增 ## 节 3 个（Long-running requests、Outbound LLM calls fail behind a TLS-inspecting firewall、The session-aware MCP bridge and HTTPS）、### 节 1 个（Clients connect directly, never through a forward proxy）；删除节 0 个；既有 26 个 ##/### 节标题全部不变，按段增量合并。中文页 468 行（原 368 行）。
本页新增节的中文锚点：`#长请求bootstrap-与代理空闲超时`、`#出站-llm-调用在-tls-检查型防火墙后失败`、`#客户端直连从不走正向代理`、`#会话感知-mcp-桥接与-https`。
deploy.md（B3 已落地）故障排查区现指向 `/https-via-proxy/`（不带锚点，见其 map.md 尾注），同步后可补：`](/https-via-proxy/#出站-llm-调用在-tls-检查型防火墙后失败)`。
本页被既有页引用的锚点：`#挂在子路径下`（deploy.md、install.md、usage.md 各引用，标题未动、锚点不变）。

## When you don't need this | 什么时候不需要这篇 | 什么时候不需要这篇
## When you do need this | 什么时候需要 | 什么时候需要
## Pick a path | 选一条路 | 选一条路
## Path 1 — Caddy + public domain + Let's Encrypt | 路径 1——Caddy + 公网域名 + Let's Encrypt | 路径-1caddy--公网域名--lets-encrypt
### Compose template | Compose 模板 | compose-模板
### Caddyfile | Caddyfile | caddyfile
### ai-memory `.env.production` adjustments | ai-memory 的 `.env.production` 调整 | ai-memory-的-envproduction-调整
### Hosting under a subpath | 挂在子路径下 | 挂在子路径下
### MCP client config (Claude Code shown — others follow the same shape) | MCP 客户端配置（以 Claude Code 为例——其他同形） | mcp-客户端配置以-claude-code-为例其他同形
### What can go wrong | 哪里会出问题 | 哪里会出问题
## Path 2 — Caddy with internal CA (LAN-only) | 路径 2——带内部 CA 的 Caddy（仅局域网） | 路径-2带内部-ca-的-caddy仅局域网
### Caddyfile | Caddyfile | caddyfile
### The trust-install step (the load-bearing one) | 信任安装步骤（承重的那步） | 信任安装步骤承重的那步
### Same `.env` + client config shape as Path 1 | 与路径 1 相同的 `.env` + 客户端配置形态 | 与路径-1-相同的-env--客户端配置形态
## Path 3 — Cloudflare Tunnel | 路径 3——Cloudflare Tunnel | 路径-3cloudflare-tunnel
### One-time Cloudflare setup | 一次性 Cloudflare 设置 | 一次性-cloudflare-设置
### Compose template | Compose 模板 | compose-模板
### ai-memory `.env.production` adjustments | ai-memory 的 `.env.production` 调整 | ai-memory-的-envproduction-调整
### Client config | 客户端配置 | 客户端配置
### What can go wrong | 哪里会出问题 | 哪里会出问题
## Path 4 — External cert files (Caddy or nginx) | 路径 4——外部证书文件（Caddy 或 nginx） | 路径-4外部证书文件caddy-或-nginx
### Caddyfile | Caddyfile | caddyfile
### nginx equivalent | nginx 等价物 | nginx-等价物
## Native (non-Docker) Caddy | 原生（非 Docker）Caddy | 原生非-dockercaddy
## Long-running requests: `bootstrap` and proxy idle timeouts | 长请求：`bootstrap` 与代理空闲超时 | 长请求bootstrap-与代理空闲超时
## Outbound LLM calls fail behind a TLS-inspecting firewall | 出站 LLM 调用在 TLS 检查型防火墙后失败 | 出站-llm-调用在-tls-检查型防火墙后失败
## What ai-memory does to support being behind a proxy | ai-memory 为支持代理后面做了什么 | ai-memory-为支持代理后面做了什么
### Clients connect directly, never through a forward proxy | 客户端直连，从不走正向代理 | 客户端直连从不走正向代理
## Don't paper over the security gap | 别把安全缺口糊弄过去 | 别把安全缺口糊弄过去
## The session-aware MCP bridge and HTTPS | 会话感知 MCP 桥接与 HTTPS | 会话感知-mcp-桥接与-https
