# ollama-docs-cn 增量同步进度（issue #14）

- 模式：git 站页级增量同步（sync-changes.json，基线 c1db5f9 → 0befa6ed）
- 页级口径：md/mdx；本批清单页级变更 24 = changed 13 + added 11，removed 页 0
- 站点内不译口径（沿用项目 README）：根 README.md、cmd/bench/README.md、llama/compat/README.md（不在站点树）、docs/api.md、docs/development.md（上游内部文档，站点树内保留英文）、examples.md、template.mdx、tools/
- docs.json：新增页导航接线（属 added 页交付的一部分）
- openapi.yaml：站点项目已确证为翻译对象（人类可读字段 + gen-endpoint-mdx 端点页源），按既有口径同步增量字段并译新 description
- 锚点约定：跨页链接用中文 slug（dist 实证）；中文标题 id 保留全角「？」后缀（dist 实证）；openapi 端点页标题 id 为字面路径（如 `/v1/audio/transcriptions`），非 slugger 折叠形

## 批次表

| 批 | 内容 | 状态 | commit |
|---|---|---|---|
| S1 | changed 页 8 个增量修订 + api.md/development.md 英文 verbatim 同步 + openapi.yaml（ChatStreamEvent 7 字段 + ShowResponse licenses）+ api/show.mdx licenses 行 | ✅ | 5be2a343 |
| S2 | added 页 11 个新译（capabilities/audio + cloud×5 + teams×5）+ docs.json 导航接线 | ✅ | e07ac8f1 |
| S3a | 构建排障 + rebuild.sh 加固（自嵌套防护/嵌套归一化/安全暂移）+ verify-hydration 判据校准 + 误删 dist/ 恢复 | ✅ | 17b32665 + df40ad3a + d1c5808f |
| S3b | 用户本地 runbook 执行 + 管线三处加固（0af03b51）+ dist-tmp 摘除跟踪（50d94c02）+ CI 预检 | ✅ | 0af03b51 + 50d94c02 + bff6d753 |
| S4 | 备选2 执行：CI 重试 6 轮全塌（字节一致）→ 对照实验 + 12 探针二分定位根因 → 毒源删除 → 健康轮重建 + dist 入库 + 锚点回修 4 处 + 终检全绿 + 收官 | ✅ | 见本轮 commit |

## 清单对账（页级）

- changed（站点页）：api/anthropic-compatibility、api/authentication、api/errors、api/openai-compatibility、capabilities/thinking、capabilities/web-search、cloud、faq —— S1
- changed（站点树内不译，verbatim 同步英文）：api.md、development.md —— S1
- changed（不在站点树，跳过）：根 README.md、cmd/bench/README.md、llama/compat/README.md
- changed（非页级，仅参考）：docs.json（S2 接线用）、openapi.yaml（S1 按既有翻译口径同步）
- added（站点页 11）：capabilities/audio、cloud/api、cloud/faq、cloud/model-lifecycle、cloud/models、cloud/usage、teams、teams/api-keys、teams/members、teams/settings、teams/usage —— S2
- removed：页级 0（5 个 removed 均为 svg/patch/go 非页级文件，站点树无引用，无需清理）

## 下一步（终态）

全部批次完成，STATUS=done。S1（源码修订）/ S2（新增页）/ S3（产物链）/ S4（根因修复+健康轮产物）全部入库；上线部署走 deploy-pages.yml 纯拷贝 dist。基线推进（upstreamSha/manifest/updatedAt）由 workflow 收尾步自动完成。

## S1 落地明细

- api/anthropic-compatibility.mdx：x-api-key 支持说明、tool_reference/defer_loading 支持项、disabled 思考回退、行为差异措辞（Ollama API 密钥）
- api/authentication.mdx：x-api-key 兼容说明 + 消息 API 链接
- api/openai-compatibility.mdx：GPT-OSS "none"→"low"（无法关闭思考）
- capabilities/thinking.mdx：think=false 最低档位回退说明
- capabilities/web-search.mdx：身份验证措辞
- api/errors.mdx：状态码 401/402/403/413/503 + Retry-After/499/队列段；signin_url 与结构化错误对象段；流式补 done:true 与 SSE 段（保留「错误消息」标题供入站锚点）
- cloud.mdx：按上游重构为概览 + CardGroup 分发页（sidebarTitle 概览）
- faq.mdx：title/sidebarTitle → 本地常见问题 + description + 云端 FAQ 指引；新增预发布安装、MLX 会话缓存节；MAX_QUEUE 节重写；NUM_PARALLEL 条目重写
- api/show.mdx：license 弃用说明 + licenses 行
- openapi.yaml：ChatStreamEvent +7 字段（对齐 generate.mdx 既有措辞）、ShowResponse licenses + deprecated、/api/show example 增 licenses
- api.md / development.md：上游英文 verbatim 同步（站点树内不译口径）
- 校验：openapi.yaml 解析 OK

## S2 落地明细

- 新译 11 页：capabilities/audio（音频转录）；cloud/api（创建 API 密钥）、cloud/models、cloud/usage、cloud/faq、cloud/model-lifecycle（Accordion 日期已中文化）；teams（概览）、teams/api-keys、teams/members、teams/settings、teams/usage
- docs.json 导航：快速开始组移除 /cloud；能力组插入 /capabilities/audio；新增「云端」「团队」两个组（位置与上游一致）
- 术语沿用 GLOSSARY + api/balance、api/cloud-usage 既有口径：credits=额度、included=内含、purchased=已购、balance=余额、plans=套餐、retirement=退役、admin=管理员、revoke=吊销
- 校验：docs.json 引用完整性 OK（missing=[]）

## S3a 构建排障实录（2026-12-13，含被证伪的假设）

1. **导出自嵌套（已证实，已修）**：工作树里存在 dist/ 时，mintlify export 把整个旧 dist 打进 export.zip（157 页 = 新 84 + 旧 73；11 月原始源码 worktree 导出同样 146 页）。rebuild.sh 修复：导出前 mv 暂移 dist/（**不删除**——dist/ 是入库部署产物，deploy-pages.yml 纯拷贝上线），成功后新产物顶替并清备份；解包后剔除混入的非内容文件。
2. **integrations/index 嵌套丢失（坏轮形态，非内容问题）**：坏轮轮次里 integrations/index.mdx 被导到 `integrations/index/index.html` 而非 `integrations/index.html`。rebuild.sh 已加归一化（上移一层/删冗余）。11 月原始源码在 CI 机房导出同样塌陷 → 与内容无关。
3. **「概览」sidebar 撞车假设（已证伪，已回退）**：曾把新页 sidebarTitle 改为 云端/团队 试消除 integrations/index（title=概览）丢失；原始源码对照实验证明丢失系坏轮所致（上游线上 3×Overview 共存正常），sidebarTitle 已恢复上游 Overview 语义（概览）。
4. **CI 机房系统性坏轮（当时定性为环境性——后被 S4 证伪）**：当时 9+ 轮导出（含 11 月原始源码对照轮）水合全部塌陷（mainW≈185，aside 缺失）；线上 11 月健康产物同判据 mainW=1616。verify-hydration 判据已按线上健康产物校准（mainW≥800 且 h1 中文；maple 主题 1920 视口无 aside 属正常）。
5. **事故与修复**：排障期间的 step-0 `rm -rf dist` 误删了 tracked 入库产物（1156 文件），df40ad3a 已从 master 完整恢复；rebuild.sh 已改为暂移语义防复发。

## S4 坏轮根因定位与修复（2026-12-13 下午，备选2 执行轮）

**根因：`_mintlify-assets/fonts.googleapis.com/` 下随 11 月构建入库的字体 CSS 缓存**——`fonts.family=system-ui` 在 Google Fonts 是 404，返回的 HTML 错误页（`Error 404 (Not Found)!!1`，1.6KB）被当 CSS 缓存入库；Mintlify 渲染器（12 月起）的字体打包器扫描项目内字体资产时误打包该副本 → flight 损坏 → 客户端装配静默卡死（水合塌陷 mainW 185）。11 月渲染器不扫描该资产 → 当时健康。

**证据链（全部只读实验，仓库工作树零接触）**：

1. 备选2 CI 重试 6 轮（加固版 rebuild.sh）：export 全绿（83 页/关键页 4/4/根页 187273B），水合 6/6 塌陷；**6 轮根页字节完全相同**（第 1 轮全渲染 4 分钟，第 2-6 轮命中渲染缓存 21 秒/轮）→ 同内容重试无效
2. EXP-A 控制组（同内容全新副本）：字节一致 + 塌陷 → 稳定复现
3. EXP-B 缓存击穿组（index.mdx 加不可见 MDX 注释，产物实测仅 +11B 空白）：渲染结果变了但仍塌陷 → **排除缓存投毒，新鲜渲染本身坏**（错峰路线随之失效）
4. EXP-C 版本档位组（mintlify@latest=4.3.167）：输出结构变了（根页 116955B vs 187273B）但仍塌陷；RAW（无后处理链）水合同塌 → **后处理链洗清、换版本档位无效**
5. 极简 Mintlify 站（2 页英文、同 CLI、匿名 export）此刻**健康**（mainW=1616）→ 匿名 export 档位无全局回归，**触发点在 ollama 项目内容/文件**
6. 官方 docs.ollama.com 与本站线上 11 月产物实测均健康（mainW=1616）→ Mintlify 生产托管管线正常，坏轮仅限 export 渲染档 × 本项目
7. 二分定位（骨架加法/全量减法 12 探针）：docs.json 配置轴洗清（fonts/styling/favicon/navbar/api/redirects 全剥仍塌）→ 内容轴洗清（2 页骨架剥到只剩 docs.json+2 页+package.json+styling.css 即健康）→ 锁定 `_mintlify-assets/` 目录（加回即塌）→ 隔离出 `fonts.googleapis.com/css2/…css` 单文件为毒源（仅图标 SVG 健康）

**修复（S4 commit）**：

- `git rm ollama-docs-cn/_mintlify-assets/fonts.googleapis.com/`（404 错误页缓存；dist 产物 HTML 的字体链接本就是 https 外链，线上由浏览器直连 Google，行为与线上健康站一致；cloudfront 图标 SVG 副本实测无害保留）
- rebuild.sh / inject-theme.mjs 补教训注释（严禁再次缓存字体 CSS 副本）
- 横向排查：全仓仅 ollama-docs-cn 存在 `_mintlify-assets/`，其他站无此毒物

**修复后终检（全绿）**：

- 重建健康轮：verify-hydration exit 0（mainW=1616，h1 快速开始）；cloud/teams/cloud/api/capabilities/audio/faq/api/errors/api/show 多页抽检全健康
- 锚点：未命中 5 处，**全部为 11 月基线既有**（gpu/modelfile×2 为未列入清单页面；anthropic-compatibility/quickstart → integrations/claude-code 的目标标题在上游快照中不存在），净新增 0
- 锚点回修 4 处（S1/S2 写入、当时只能对旧 dist 校验的引用，现按健康新 dist 实证 id 修正）：faq.mdx ×5（`#如何配置-ollama-服务器` → `…？`，含修复基线 3 处）、api/errors.mdx（`/faq#…最大请求数` → `…？`）、capabilities/audio.mdx（`#v1audiotranscriptions` → `#/v1/audio/transcriptions`，端点页标题 id 为字面路径，页面自身 TOC 同形态实证）、cloud.mdx（`/faq#如何禁用-ollama-的云端功能` → `/cloud/faq`，该问条上游快照 FAQ 中已不存在，改为指向云端 FAQ 页）
- 粗体：check-bold-literal 扫 83 页 CLEAN
- 产物：83 页 + pagefind zh 索引 + inject 资产 + prefix 86349 refs
- 校验对账：新 dist 未命中 5 处 vs 11 月基线 10 处（改善 4 处：cloud + faq×3）
