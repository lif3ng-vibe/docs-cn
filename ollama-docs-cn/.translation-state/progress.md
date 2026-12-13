# ollama-docs-cn 增量同步进度（issue #14）

- 模式：git 站页级增量同步（sync-changes.json，基线 c1db5f9 → 0befa6ed）
- 页级口径：md/mdx；本批清单页级变更 24 = changed 13 + added 11，removed 页 0
- 站点内不译口径（沿用项目 README）：根 README.md、cmd/bench/README.md、llama/compat/README.md（不在站点树）、docs/api.md、docs/development.md（上游内部文档，站点树内保留英文）、examples.md、template.mdx、tools/
- docs.json：新增页导航接线（属 added 页交付的一部分）
- openapi.yaml：站点项目已确证为翻译对象（人类可读字段 + gen-endpoint-mdx 端点页源），按既有口径同步增量字段并译新 description
- 锚点约定：跨页链接用中文 slug（dist 实证）；`/faq#how-do-i-disable-ollama-cloud-features` 为显式英文锚点保留

## 批次表

| 批 | 内容 | 状态 | commit |
|---|---|---|---|
| S1 | changed 页 8 个增量修订 + api.md/development.md 英文 verbatim 同步 + openapi.yaml（ChatStreamEvent 7 字段 + ShowResponse licenses）+ api/show.mdx licenses 行 | ✅ | 5be2a343 |
| S2 | added 页 11 个新译（capabilities/audio + cloud×5 + teams×5）+ docs.json 导航接线 | ✅ | e07ac8f1 |
| S3a | 构建排障 + rebuild.sh 加固（自嵌套防护/嵌套归一化/安全暂移）+ verify-hydration 判据校准 + 误删 dist/ 恢复 | ✅ | 17b32665 + df40ad3a + 本检查点 |
| S3b | 健康轮重建 + dist/ 入库（**必须本地环境**，CI 机房系统性坏轮）+ 锚点/残留终检 + progress 终态 + STATUS=done | ⏸ paused:needs-input（等用户本地重建） | - |

## 清单对账（页级）

- changed（站点页）：api/anthropic-compatibility、api/authentication、api/errors、api/openai-compatibility、capabilities/thinking、capabilities/web-search、cloud、faq —— S1
- changed（站点树内不译，verbatim 同步英文）：api.md、development.md —— S1
- changed（不在站点树，跳过）：根 README.md、cmd/bench/README.md、llama/compat/README.md
- changed（非页级，仅参考）：docs.json（S2 接线用）、openapi.yaml（S1 按既有翻译口径同步）
- added（站点页 11）：capabilities/audio、cloud/api、cloud/faq、cloud/model-lifecycle、cloud/models、cloud/usage、teams、teams/api-keys、teams/members、teams/settings、teams/usage —— S2
- removed：页级 0（5 个 removed 均为 svg/patch/go 非页级文件，站点树无引用，无需清理）

## 下一步

S2：新增 11 页翻译 + docs.json 导航接线；随后 S3 重建与校验。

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
- 校验：openapi.yaml 解析 OK；check-bold-literal 扫 73 页 CLEAN

## S2 落地明细

- 新译 11 页：capabilities/audio（音频转录）；cloud/api（创建 API 密钥）、cloud/models、cloud/usage、cloud/faq、cloud/model-lifecycle（Accordion 日期已中文化）；teams（概览）、teams/api-keys、teams/members、teams/settings、teams/usage
- docs.json 导航：快速开始组移除 /cloud；能力组插入 /capabilities/audio；新增「云端」「团队」两个组（位置与上游一致）
- 术语沿用 GLOSSARY + api/balance、api/cloud-usage 既有口径：credits=额度、included=内含、purchased=已购、balance=余额、plans=套餐、retirement=退役、admin=管理员、revoke=吊销
- 跨页锚点按 dist 实证中文 slug：/capabilities/decision#使用云端模型、/quickstart#在本地运行模型、/faq#如何禁用-ollama-的云端功能（显式英文锚点）、/api/openai-compatibility#v1audiotranscriptions（ASCII 同形）、/teams/members#更改角色、/faq#如何管理-ollama-服务器可排队的最大请求数
- 校验：docs.json 引用完整性 OK（missing=[]）；check-bold-literal 扫的是 dist（S3 重建后复跑）

## 下一步（等用户本地重建，/reply 或 /continue 后收官）

1. `git fetch origin && git checkout translate/ollama && git pull`
2. `cd ollama-docs-cn && bash rebuild.sh`（新 dist 自动顶替入库位；步骤 0 只暂移不删除）
3. 水合判据：本地起静态服务映射 /docs-cn/ollama → dist 后 `node scripts/verify-hydration.mjs <base>`，判据 mainW≥800 且 h1 中文（判据已按线上健康产物校准，maple 主题 1920 视口无 aside 属正常）
4. `git add ollama-docs-cn/dist && git commit -m "sync(ollama): S3b 本地健康轮 dist 产物入库" && git push origin translate/ollama`
5. 之后 /continue 或新 run：锚点终检（verify-anchors-cn，DOCS_BASE=/docs-cn/ollama）+ 粗体残留复跑 + progress 终态 + STATUS=done + 收官回帖

## S3a 构建排障实录（2026-12-13，含被证伪的假设）

1. **导出自嵌套（已证实，已修）**：工作树里存在 dist/ 时，mintlify export 把整个旧 dist 打进 export.zip（157 页 = 新 84 + 旧 73；11 月原始源码 worktree 导出同样 146 页）。rebuild.sh 修复：导出前 mv 暂移 dist/（**不删除**——dist/ 是入库部署产物，deploy-pages.yml 纯拷贝上线），成功后新产物顶替并清备份；解包后剔除混入的非内容文件。
2. **integrations/index 嵌套丢失（坏轮形态，非内容问题）**：坏轮轮次里 integrations/index.mdx 被导到 `integrations/index/index.html` 而非 `integrations/index.html`。rebuild.sh 已加归一化（上移一层/删冗余）。11 月原始源码在 CI 机房导出同样塌陷 → 与内容无关。
3. **「概览」sidebar 撞车假设（已证伪，已回退）**：曾把新页 sidebarTitle 改为 云端/团队 试消除 integrations/index（title=概览）丢失；原始源码对照实验证明丢失系坏轮所致（上游线上 3×Overview 共存正常），sidebarTitle 已恢复上游 Overview 语义（概览）。
4. **CI 机房系统性坏轮（根因，环境性）**：本轮 9+ 轮导出（含 11 月原始源码对照轮）水合全部塌陷（mainW≈185，aside 缺失）；线上 11 月健康产物同判据 mainW=1616。与 deploy-pages.yml 记载一致（CI 机房实测 6/6 坏轮，本地环境同源码可出健康轮）→ 健康轮必须本地构建，见「下一步」。
5. **事故与修复**：排障期间的 step-0 `rm -rf dist` 误删了 tracked 入库产物（1156 文件），df40ad3a 已从 master 完整恢复；rebuild.sh 已改为暂移语义防复发。
6. **verify-hydration 判据校准**：旧判据（aside 存在）对线上健康产物也 fail（maple 主题 1920 视口无 aside），新判据 = mainW≥800 且 h1 中文，坏轮（185）仍被正确拦截。
