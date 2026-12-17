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
| B3 | core 变更批（changed 73 + 相关 meta.json） | 73 | ⬜ |
| B4 | applications 变更 35 + api 7 + 根级入门 5（+ meta.json） | 47 | ⬜ |
| B5 | databases 19 + troubleshoot 12 + integrations 6 | 37 | ⬜ |
| B6 | mcp 21 + knowledge-base 2 + contribute 3 | 26 | ⬜ |
| B7 | 终检：residue / CJK 粗体闭合扫描 + 全量带 base 构建 + progress 对齐 + STATUS=done | 0 | ⬜ |

## 已完成

- [x] 变更清点 + 分批方案回帖（用户已 `/reply 按此方案执行`，2026-12-17）
- [x] B0（2026-12-17）：基线勘误——本地树真实基线为上游 `19259afb`（sites.json 记录的 `7494fb3b` 即上游 HEAD，变更清单 `19259afb→7494fb3b` 核验 471 文件吻合）；非页面文件全部同步（28 个纯上游 + 6 个合并守护：vite base / package name / CLI 生成器中文模板+catalog env / postbuild CJK 字体+SKIP_OG / team-page 图片前缀 / openapi.json 直接取上游）；CLI fixture 语料 `f62da103→27ec179`（复用 1220 行翻译 + 新译 61 行：config 组 14 命令、app/database/server metrics、app/service traffic、`deploy [folder]` 签名改造）；再生 CLI 参考 318 页（+21 页：config/ 15、metrics/traffic/deploy-overview 6；config.mdx 随再生删除）；删 atlas.json；带 base 构建演练绿（新页入 sitemap、旧 config 页出 sitemap、内链/canonical 全带 /docs-cn/coolify/ 前缀、zh-CN）

- [x] B1（2026-12-17）：非 CLI 新页 29 页全部翻译落盘（services 12：airbyte/classroomio/dograh/hi-events/mcphub/monica/opensearch/orbit/owlee/simstudio/superplane/zammad；core 11：canvas-views/container-file-browser/servers/security/server-transfer/proxy maintenance-and-error-pages/traefik certificate-resolver/log-drains cloudwatch/s3 sftp-ftps-webdav/passkeys/image-scanning/team set-member-access；applications 2：builds smart-scan/workerd；mcp 1：image-scanning（自译）；kb 1：secure-your-server；troubleshoot 2：payload-too-large/wrong-client-ip）；12 个目录 meta.json 按上游结构合并（slug 插入 + 新分隔符「---使用 Coolify---」）；generate:services 再生（281→293 服务，新分类「教育」）；残留扫描过（UI 术语括注模式合规、og.description 保留英文系既有惯例）；CJK 半角标点机械扫描 0 命中；带 base 构建演练绿（新页全部入产物与 sitemap）

- [x] B2（2026-12-17）：services 变更批 **106 页**全部落盘（12 微改页手工定点；1 漏译页 vikunja 整页自译；21 存量低译页整页重译：wordpress/wikijs/windmill/rybbit/rocketchat/redmine/termix/twenty/getoutline/glitchtip/plunk/esphome/cap-captcha/openwa/homarr/netbird-client/cloudbeaver/chaskiq/odoo/activepieces；其余 73 页按上游 diff 定点更新）。上游动作：**36 个一键模板重新上架**（wordpress/appwrite/drupal/dify/bookstack/castopod/…）+ booklore/chaskiq/osticket 停用或移除 + 多页新增「升级到 X」小节 + UI 按钮改名 Pull Latest Images & Restart→Pull latest and restart（3 页）+ how-services-work/index 按钮新文案。generate:services 再生（293→329 服务）。终检：CJK 半角标点 5 页命中已规一化为全角；带 base 构建演练绿（BUILD_EXIT=0）

- [x] B3a（2026-12-17，130f5ce8）：B3 实际页面数按上游真实 diff 修正为 **84 页**（progress.md 初版估 73）；17 页微改批手工定点完成（S3 Storage→Storage 改名 3 页、log-drains 过滤器描述精化 2 页、新增段落 6 页、UI 路径/版本 4 页、wildcard-certs 本地已版本无关写法免改）；发现并修正 3 处英文锚点引用为站内中文 slug（ssh-host-key→ssh-主机密钥 等）；application-networking 死链开始迁移 compose-网络

- [x] B3b（2026-12-17，进行中→已提交）：子代理传送带（并发 ≤2）逐页按上游 diff 定点更新；已落 16 页：tags/overview、dns、domains、traefik/update、s3/neon、auth/profile、non-root-user、destinations/manage（含死链锚点修正）、scheduled-tasks/execution-history、monitoring/overview、build-servers、how-coolify-works（新增 PublicTrafficScene 动图引用）、github-actions-runners、automated-docker-cleanup、tags/deploy-by-tag、storage-mounts/volume-mounts（新增「修改卷名称」节）

## 下一步

B3 core 变更批（73 页 + 相关 meta.json）→ B4…B7 按批推进；每批 commit + push + issue 回帖进度。
