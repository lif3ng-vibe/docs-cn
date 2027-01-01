# B3 锚点映射——deploy.md（上游 77e8907 → 29d4950）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 Astro/github-slugger slug：CJK 保留、拉丁小写、空格转 -、全角标点去除；已用项目内 github-slugger 实测）。
上游 diff +314/−35：新增 ## 节 3 个（TrueNAS、共用一台服务器、回收磁盘空间）、### 节 4 个，删除节 0 个；既有节标题全部不变，按段增量合并。中文页 348 行（原 194 行）。
本页自锚链接（站内引用用）：`#备份`（TrueNAS 一节引用）、`#安全bearer-token-认证--加密传输`（回收磁盘空间一节引用）。
跨页链接：`/install/#arch-linux-原生包aur`、`/#支持矩阵`、`/https-via-proxy/`（×2）、`/https-via-proxy/#挂在子路径下`、`/migration-2-0/`、`/backup/`、`/auto-scope/`、`/users/#为团队运行`、`/lifecycle-ops/`；清单外目标走上游 GitHub blob 绝对链接（`docker/compose.tls.caddy.yml`、`docker/compose.tls.cloudflared.yml`、`docs/examples/backup/README.md`）。
注意：上游 29d4950 的 https-via-proxy.md 新增了 "Outbound LLM calls fail behind a TLS-inspecting firewall" 一节，中文 https-via-proxy 尚未同步该节，故本页故障排查的对应链接暂指向 `/https-via-proxy/`（不带锚点），待该页同步后可补 `#中文锚点`。

## What gets committed vs. what stays local | 哪些进 git，哪些留在本地 | 哪些进-git哪些留在本地
## First-time setup (one-time) | 首次设置（一次性） | 首次设置一次性
## TrueNAS SCALE and other NAS hosts | TrueNAS SCALE 及其他 NAS 宿主 | truenas-scale-及其他-nas-宿主
## Security - bearer-token auth + encrypted transport | 安全——bearer token 认证 + 加密传输 | 安全bearer-token-认证--加密传输
## Routine deploys | 日常部署 | 日常部署
## Updating API keys | 更新 API key | 更新-api-key
## LLM provider choices | LLM 提供方选择 | llm-提供方选择
## Backups | 备份 | 备份
## Sharing one server between people or harnesses | 在人与人或多个智能体外壳之间共用一台服务器 | 在人与人或多个智能体外壳之间共用一台服务器
### How much load one server absorbs | 一台服务器能承受多少负载 | 一台服务器能承受多少负载
### Bounding Tokio runtime threads | 限制 Tokio 运行时线程数 | 限制-tokio-运行时线程数
## Reclaiming disk space | 回收磁盘空间 | 回收磁盘空间
### Do not schedule an unconditional nightly VACUUM | 不要安排无条件的每夜 VACUUM | 不要安排无条件的每夜-vacuum
### What compaction does not do | 压缩不会做的事 | 压缩不会做的事
## Rolling back | 回滚 | 回滚
## Watching logs | 看日志 | 看日志
## Troubleshooting | 故障排查 | 故障排查
