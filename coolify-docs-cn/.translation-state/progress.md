# coolify 增量同步 progress

- **模式**：git（源码站 md 增量）· OVER_THRESHOLD=1 · DEPLOY_MODE=auto · issue #21
- **基线**：coollabsio/coolify-docs@`7494fb3b484a00f17d3f99e27d239e3328265e94`（上一快照 2026-10-24 / 翻译完成 2026-10-27）
- **变更规模**：md/mdx 页面 **364**（added 55 / changed 309）+ 非 md 文件 107（代码/配置/图片，仅参考不译）+ removed 2
- **术语**：无新增约定，沿用仓库根 GLOSSARY.md

## 页级口径

- `content/docs/**/*.mdx` = 译页；`meta.json` = 导航结构（保留中文标题、跟随上游结构，归入对应目录批）
- CLI `command-reference/commands/**` = 生成器产物：更新 `scripts/fixtures/coolify-cli-llms-full.txt` 语料（翻译 Description 行）→ `bun run generate:cli-reference` 再生，不逐页手翻
- 非 md 代码/配置原样同步保构建，**守护本地差异 7 项**（README「与上游的差异」表：site.shared.ts/vite.config base、生成器 catalog env、postbuild CJK 字体、carbon-ads 禁用、__root i18n/404、images base 前缀）
- removed：`content/docs/cli/command-reference/commands/config.mdx`（页，被 config/ 组 15 页替代）、`atlas.json`（非页文件）→ B0 删除

## 批次表

| 批 | 内容 | 页数 | 状态 |
|---|---|---|---|
| B0 | 底座：非 md 同步（守本地差异）+ CLI fixture 语料中文化 + 再生 + 删 config.mdx/atlas.json + 带 base 构建演练 | CLI 36 | ✅ |
| B1 | 新页批（非 CLI added 29）：services 12 / core 11 / applications 2 / mcp 1 / kb 1 / troubleshoot 2 | 29 | ✅ |
| B2 | services 变更批（changed 97，单页轻量） | 97 | ✅（实际 106 页：上游真实变更面比清单口径多 9 页，全部处理） |
| B3 | core 变更批（changed 73 + 相关 meta.json） | 73 | ✅（实际 84 页：按上游真实 diff 重算，meta.json 已随 B1 处理；B3a–B3e 五个子批全部落位） |
| B4 | applications 变更 35 + api 7 + 根级入门 5（+ meta.json） | 47 | ✅（实际 48：applications/meta.json 收录 smart-scan；B4a 微改 16 + 传送带 32） |
| B5 | databases 19 + troubleshoot 12 + integrations 6 | 37 | ✅（实际 34：按上游真实 diff，mariadb 零改动核对；B5a 微改 9 + 传送带 25） |
| B6 | mcp 21 + knowledge-base 2 + contribute 3 | 26 | ✅（实际 27：B6a 微改 10 + 传送带 17） |
| B7 | 终检：residue / CJK 粗体闭合扫描 + 全量带 base 构建 + progress 对齐 + STATUS=done | 0 | ✅（见下方收官记录） |

## 已完成

- [x] 变更清点 + 分批方案回帖（用户已 `/reply 按此方案执行`，2026-12-17）
- [x] B0（2026-12-17）：基线勘误——本地树真实基线为上游 `19259afb`（sites.json 记录的 `7494fb3b` 即上游 HEAD，变更清单 `19259afb→7494fb3b` 核验 471 文件吻合）；非页面文件全部同步（28 个纯上游 + 6 个合并守护：vite base / package name / CLI 生成器中文模板+catalog env / postbuild CJK 字体+SKIP_OG / team-page 图片前缀 / openapi.json 直接取上游）；CLI fixture 语料 `f62da103→27ec179`（复用 1220 行翻译 + 新译 61 行：config 组 14 命令、app/database/server metrics、app/service traffic、`deploy [folder]` 签名改造）；再生 CLI 参考 318 页（+21 页：config/ 15、metrics/traffic/deploy-overview 6；config.mdx 随再生删除）；删 atlas.json；带 base 构建演练绿（新页入 sitemap、旧 config 页出 sitemap、内链/canonical 全带 /docs-cn/coolify/ 前缀、zh-CN）

- [x] B1（2026-12-17）：非 CLI 新页 29 页全部翻译落盘（services 12：airbyte/classroomio/dograh/hi-events/mcphub/monica/opensearch/orbit/owlee/simstudio/superplane/zammad；core 11：canvas-views/container-file-browser/servers/security/server-transfer/proxy maintenance-and-error-pages/traefik certificate-resolver/log-drains cloudwatch/s3 sftp-ftps-webdav/passkeys/image-scanning/team set-member-access；applications 2：builds smart-scan/workerd；mcp 1：image-scanning（自译）；kb 1：secure-your-server；troubleshoot 2：payload-too-large/wrong-client-ip）；12 个目录 meta.json 按上游结构合并（slug 插入 + 新分隔符「---使用 Coolify---」）；generate:services 再生（281→293 服务，新分类「教育」）；残留扫描过（UI 术语括注模式合规、og.description 保留英文系既有惯例）；CJK 半角标点机械扫描 0 命中；带 base 构建演练绿（新页全部入产物与 sitemap）

- [x] B2（2026-12-17）：services 变更批 **106 页**全部落盘（12 微改页手工定点；1 漏译页 vikunja 整页自译；21 存量低译页整页重译：wordpress/wikijs/windmill/rybbit/rocketchat/redmine/termix/twenty/getoutline/glitchtip/plunk/esphome/cap-captcha/openwa/homarr/netbird-client/cloudbeaver/chaskiq/odoo/activepieces；其余 73 页按上游 diff 定点更新）。上游动作：**36 个一键模板重新上架**（wordpress/appwrite/drupal/dify/bookstack/castopod/…）+ booklore/chaskiq/osticket 停用或移除 + 多页新增「升级到 X」小节 + UI 按钮改名 Pull Latest Images & Restart→Pull latest and restart（3 页）+ how-services-work/index 按钮新文案。generate:services 再生（293→329 服务）。终检：CJK 半角标点 5 页命中已规一化为全角；带 base 构建演练绿（BUILD_EXIT=0）

- [x] B3a（2026-12-17，130f5ce8）：B3 实际页面数按上游真实 diff 修正为 **84 页**（progress.md 初版估 73）；17 页微改批手工定点完成（S3 Storage→Storage 改名 3 页、log-drains 过滤器描述精化 2 页、新增段落 6 页、UI 路径/版本 4 页、wildcard-certs 本地已版本无关写法免改）；发现并修正 3 处英文锚点引用为站内中文 slug（ssh-host-key→ssh-主机密钥 等）；application-networking 死链开始迁移 compose-网络

- [x] B3b–B3d（2026-12-17，a8169f15 / 1fb1a5da / 4a670fa0）：子代理传送带（并发 ≤2、一代理一页）逐页按上游 diff 定点更新 59 页；跨页锚点钉死机制贯穿（端点要求/要求双因素认证/重复失败后自动停用/更新前备份/选择密码哈希/compose-网络/公网-ip-地址/ssh-主机密钥）；3 页接入新动图组件（PublicTrafficScene/DeploymentScene/SentinelScene/StorageScene）；discord 页 10 张新截图带 /docs-cn/coolify 前缀引用

- [x] B3e（2026-12-17）：最后 8 页落位（payload-reference 496→718 行、instance-settings 734→775 行、custom-fluent-bit、api-tokens、events、email、discord、roles-and-permissions 等 heavy 页）；instance-settings/email 按跨页锚点需要保留英文小节标题（#email-delivery/#notification-sender/#file-downloads）

- [x] B3 终检（2026-12-17）：84 页全量 residue 扫描（仅文档化假阳性命中）；CJK 半角标点规一化——修复自研脚本两处缺陷（fence 误判致覆盖残缺、CJK 类过宽致 `)+全角标点` 断链）后，按「邻接收窄为纯汉字 → 混合括号对/断链修复」管线完成 538 行归一；终态：断链 0、混杂括号对 0、标点工件 0；旧未改动段落半角标点一并规一（B2 同口径）

- [x] B4（2026-12-17/18，c598e0fc / b76b55ce / 7b2ce698 / 收官提交）：48 页全部落位。B4a 微改 16（Smart Scan 提示段 ×3、Forgejo webhook、镜像名唯一性 Callout、meta.json 收录 smart-scan、API /api/v1/team 端点迁移、root 令牌 delete 口径 ×3）；传送带 32 页（api 组 7 页全面对齐 delete 权限/访问范围/Allowed IPs/失败请求限额、deploy-keys SSH 主机密钥节、preview-deployments 8 处含 Docker Compose 预览名称节、advanced 16 hunk + 14 个 span id 字节保留、docker-compose 7 hunk + 主机路径中的变量节、gitea 整页重写 Gitea and Forgejo、start-with-self-hosted 15 处、health-checks 关系反转、rolling-updates RollingUpdateScene + drain time）。跨页锚点钉死 6 处全部闭环（设置 Gitea App/设置 GitLab App/使用 HTTPS 凭据/主机路径中的变量/docker-compose-预览名称/cancel-older-webhook-deployments span）；自动部署→advanced 锚点引用改用显式 span id。终检：断链 0、混杂括号对 0、标点工件 0、residue 仅文档化假阳性

- [x] B5（2026-12-18，e868fc96 / 收官提交）：34 页全部落位。B5a 微改 9（Import backup 大小写口径全站统一、ClickHouse 26.8 默认镜像、维护模式/503 排查段、端口 8000 会话 Cookie Callout、Redis/Valkey 9 默认、日志中的环境值节）；传送带 25 页（databases 组 15：redis 整页 Valkey 化 + 清空所有数据、backups 13 节对齐含 BackupScene 动图与多目标、restore 入口改 Backups 页对话框、index/choose-a-database/clickhouse/mysql/mongodb/sqlite/postgresql/dragonfly/keydb/operations 组；troubleshoot 组 6：connection-issues 重试节、install-script-failed Docker Hub 口径、validation-issues 3 Accordion、lets-encrypt 面板化删除证书、cert-resolver 新节、dashboard 两页 Callout；integrations 组 4：dns-management 8 处含 API/MCP 管理、tunnels 三页 host 网络口径）。跨页锚点闭环：探测的连接方式 / 清空-rediskeydb-或-dragonfly / 已删除数据库的备份 / 纯-http-下的会话-cookie / 公网-ip-地址 / 配置-coolify-dns-验证 / ssh-握手重试。终检：断链 0、混杂括号对 0、标点工件 0

- [x] B6（2026-12-18，a5de121f / 收官提交）：27 页全部落位。B6a 微改 10（MCP meta.json 收录 image-scanning、teams 新增审计/通知工具行、PHP 公告更新指引、530K 用户数、claude-code/cursor 三权限口径、service 模板 ZoomImage、overview 自托管 Callout、what-is-mcp IP 限制口径）；传送带 17（capabilities 组 11 页统一「管理 XX」节 + 操作表句式 + confirm 口径、setup 13 处含自托管默认关闭、how-mcp-works 令牌作用域/Allowed IPs、security 审慎批准变更节、troubleshooting 404/403/401 矩阵、php-advisory 更新指引）。终检：断链 0、混杂括号对 0、标点工件 0

- [x] B7（2026-12-18）：终检收官。① 覆盖对账：200 个上游变更文件 = 198 页同步落位 + cli 7 页/traefik wildcard-certs 经核验等价（CLI 语料再生/版本无关写法）+ mariadb 零改动核对；removed 2 项（atlas.json、cli commands/config.mdx）已随 B0 处理完毕。② 全树扫描：断链 0、混杂括号对 0、JSON 全部有效、混合引号 0。③ CJK 粗体闭合终检：dist 字面 `**` 27 文件 → 修复（句读/括注移出 125 处保守模式 + 四星合并行 8 处手工重构 + `**数据库：**` 批量 12 文件）→ 重建后 **0**；JSX 属性弯引号（description=“…”）14 文件修复。修复含少量清单外页面的纯语法修复（不改译文语义），已在 issue 回帖披露。④ 带 base 构建演练：bun install --frozen-lockfile + bun run build 全绿（exit=0），产物 sitemap 1339 URL、新页全部收录、旧 config 页已移除、内链/canonical 带 /docs-cn/coolify/ 前缀、lang=zh-CN、锚点中文 slug 生效（探测的连接方式/清空-rediskeydb-或-dragonfly 等跨页锚点全部可解析）。⑤ 批次对账：B0–B7 与 git log 逐批对齐，批次表无未完成标记。

## 收官

增量同步全部完成：364 页变更面（added 55 / changed 309）+ CLI 语料再生 + removed 2 项，七批全部提交推送。基线推进（upstreamSha/manifest/updatedAt）由 workflow 收尾步自动完成。
