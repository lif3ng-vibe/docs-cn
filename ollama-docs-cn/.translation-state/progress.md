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
| S1 | changed 页 8 个增量修订 + api.md/development.md 英文 verbatim 同步 + openapi.yaml（ChatStreamEvent 7 字段 + ShowResponse licenses）+ api/show.mdx licenses 行 | ✅ | （S3 收官回填） |
| S2 | added 页 11 个新译（capabilities/audio + cloud×5 + teams×5）+ docs.json 导航接线 | ✅ | （S3 收官回填） |
| S3 | rebuild.sh 全链重建 + 带前缀构建演练 + verify-anchors-cn + 残留/粗体检查 + progress.md 终态 + STATUS=done | ⬜ | - |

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

## 下一步

S3 重建进行中（b3wh53c0l）。

## S3 构建排障实录（2026-12-13）

1. **导出自嵌套**：上轮构建留下的 `dist/` 未清理 → mintlify export 把整个旧 dist 打进 export.zip（157 页 = 新 84 + 旧 73）。修法：rebuild.sh 增加步骤 0 预清理 dist/，解包后剔除混入的非内容文件（dist/scripts/rebuild.sh/package*.json）。
2. **「概览」sidebar 撞车丢页**：本地 mintlify CLI 4.2.994 导出在 sidebar 标签「概览」×3（integrations/index 的 title=概览 + 新 cloud/teams 的 sidebarTitle=概览）时，确定性丢弃 integrations/index.html（5 轮导出均缺，3/4 关键页）。integrations/index.mdx 不在同步清单不可动 → 改新页 sidebarTitle：cloud.mdx=云端、teams.mdx=团队（与上游 Overview 语义偏差已记录，本地渲染器约束所致）。
3. 期望重建终态：84 页、4/4 关键页。
