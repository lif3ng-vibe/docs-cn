# claude-mem 增量同步 progress

- **模式**：git（源码站 md 增量）· OVER_THRESHOLD=1 · DEPLOY_MODE=auto · issue #22
- **基线**：thedotmack/claude-mem@`eccb15e755467a4e0697f168dd0123a6d24b2aca` → `625676632d8b305b1665956a1adbfb6e18eb22a1`（本地 49 页集合与基线 SHA 逐文件对账一致，2026-12-18 核验）
- **变更规模**：站点源码树（上游 `docs/public/`）mdx 页 **98**（added 54 / modified 42 / removed 2）+ docs.json（导航 +2 组「Grok Build Integration」「Gemini CLI Integration」「Agent Frameworks」条目 29、redirects +2）+ 图片 4（logo dark/light 更新、claude-mem-logo-mark.svg 与 cloud-sync-bees.gif 新增）。同步后站点 49 → **101 页**
- **清单外文件**：仓库内其余 ~4828 个变更文件（skills/、src/、commands/、.github/ 等）非站点源码，不在翻译口径，一个字不动
- **术语**：无新增约定，沿用本目录 GLOSSARY.md（Mintlify MDX 组件翻译规范）
- **Top churn（modified 页）**：usage/openai-compatible-provider +831/−23、configuration +641/−133、telemetry +267/−12、troubleshooting +169/−162（整页重写级）、development +129/−98、hosted-server +174/−19、cloud-sync +158/−28、progressive-disclosure +148/−2、installation +136/−17、hooks-architecture +120/−36

## 页级口径

- `docs/public/**/*.mdx` = 译页；上游 docs.json = 导航结构（保留中文标题、跟随上游分组，**新增条目随各内容批合并**，保证每批 `mintlify validate` 绿；B8 终检按上游 docs.json 全量对账收口）
- 非 md 图片资源（webp/svg/gif）原样同步保镜像一致
- removed 页跟随上游删除（含 .anchor-maps 与 docs.json 条目清理），并照搬上游 redirects
- 构建配方（项目 README）：`npm ci` → `npx mintlify validate` → `npx mintlify export --disable-openapi` → `node scripts/prefix-dist.mjs`；导出前必须清理项目根 dist/ 与旧 export.zip

## 批次表

| 批 | 内容 | 页数 | 状态 |
|---|---|---|---|
| B1 | 骨架批：removed 2 页（branches.mdx、architecture/pm2-to-bun-migration.mdx，删文件 + .anchor-maps + docs.json 条目）+ 上游 redirects 2 条照搬 + 图片 4 个同步 + validate 绿 | 0 译页 | ✅ |
| B2 | 根部核心文档 modified：introduction / installation / configuration / modes / telemetry / development / troubleshooting / platform-integration / progressive-disclosure + 新页 auto-update（configuration~telemetry churn 重） | 10 | ✅ |
| B3 | usage/ 全目录：modified 13（openai-compatible-provider 全站最大单页 +831）+ added 4（backups / import-providers / my-work / teambrain） | 17 | ✅ |
| B4 | architecture/ 深度页：architecture/ 5 modified + 根部 architecture-evolution / hooks-architecture / file-read-gate / hosted-server / cloud-sync | 10 | ✅ |
| B5 | Agent Frameworks 新组 20 页：ag2 / agno / autogen / claude-agent-sdk / crewai / dify / elizaos / google-adk / haystack / langgraph / llamaindex / microsoft-agent-framework / n8n / openai-agents / pipecat / pydantic-ai / smolagents / strands-agents / vercel-ai-sdk / vercel-chat | 20 | ✅ |
| B6 | 其余新 integration/导出迁移 27 页：aider / amp / atomcode / cline / contextforge / copilot-vscode / devin / eve / agrasandhany / hermes / hermes-desktop / hindsight-export / junie / kilo / kiro / mcode / muse-code / obsidian / omo-native / openhands-agent-canvas / qoder / screenpipe / zcode / zed / notion-export / gbrain-export / gbrain-import | 27 | ✅ |
| B7 | 小目录与杂项：gemini-cli/setup、grok-build/index（新目录 2）+ cursor/ 3 + grok-bot/index + antigravity-cli/setup + configuration/litellm-gateway + kimi-integration / openclaw-integration / t3code-integration / cmem-pro-headless | 12 | ✅ |
| B8 | 终检：docs.json 与上游全量对账收口 + validate/export/prefix 全链构建演练 + 锚点核对（verify-anchors-cn）+ residue + CJK 粗体闭合 + README 页数/快照刷新 + progress 对齐 + STATUS=done | 0 | ✅ |

## 已完成

- [x] 变更清点 + 基线对账（本地页集合 == 上游 `eccb15e7` docs/public，49 页吻合）+ 分批方案回帖（用户已 `/reply 按此方案执行`，2026-12-18）
- [x] B1 骨架批（2026-12-18）：删 branches.mdx、architecture/pm2-to-bun-migration.mdx 及各自 .anchor-maps；docs.json 删 2 条目 + 加上游 redirects（/branches→/development、/architecture/pm2-to-bun-migration→/architecture-evolution）；同步图片 4（logo dark/light 更新、claude-mem-logo-mark.svg、cloud-sync-bees.gif 新增）；剩余 49 页对 removed 页零引用（grep 核验）；`npm ci` + `mintlify validate` 绿。翻译源 SHA 定为 `5cbaaa19`（json currentSha，与方案目标 `62567663` 的 docs/public 零差异，仅 4 个非站点源码文件不同）

- [x] B2 根部核心 10 页（2026-12-18）：introduction（描述/开篇两段/30 语言/本地向量索引/系统要求）、installation（+4 新节：AI 代装/hooks 接入/Codex/验证 harness 连接）、configuration（大改：设置文件 +5 小节、核心设置表重建、新增 15+ 节、删 Observation TV 节；锚点映射 +26/−8/留 47）、modes（+5 锚点：项目级模式/GStack/群聊/GBrain）、telemetry（+204/−13，14 新事件、功能覆盖节）、development（三节整节重译，branches 引用随上游清除）、troubleshooting（整页重写级，64 行映射重造）、platform-integration（40 行定点增量 + 补齐旧缺口）、progressive-disclosure（+3 锚点）、auto-update 新页（165 行 + docs.json 条目）。validate 绿。跨页锚点回修 2 条（troubleshooting→configuration 启动器节、configuration→progressive-disclosure 原始证据节）；configuration 尚余 5 条英文锚点待 B3/B4 目标页落地后回改（quota-fallback ×2、openrouter/openai-compat observation-batching、file-read-gate#line-anchors）

- [x] B3 usage/ 全目录 17 页（2026-12-18）：openai-compatible-provider（+30 节，锚点 +30）、manual-recovery（461→154 行大删节，映射 34→17）、quota-fallback（+2 新节）、export-import（+1 节）、auto-redaction（内置模式表 11→42 行 + 通用模式节）、search-tools（Smart/Dumb 定译「智能/朴素检索」）、private-tags（+显式保存节）、openrouter-provider（默认模型换 muse-ember + 观察记录批处理节）、memory-ingest / folder-context / getting-started / claude-desktop / multi-key-rotation 微量增量，新页 backups / import-providers / my-work / teambrain 全译，docs.json +4 条目。validate 绿。configuration 待回改锚点已全部清零（progressive-disclosure / quota-fallback ×2 / openrouter+openai-compat observation-batching 全部回改为中文锚点）

- [x] B4 架构深度页 10 页（2026-12-18）：hosted-server（+5 新节，锚点 +5）、cloud-sync（+2 节，含「两台电脑上的既有历史」）、hooks-architecture（+「每个 Hook 的启动方式」节，my-work#交付物/troubleshooting 跨页锚点改写）、worker-service（处理端点两节重写，+会话缓冲区拆除）、architecture/hooks（exec 形式配置 JSON、本地向量索引）、file-read-gate（+行锚点节，configuration 入站锚点已回改 `#行锚点`）、search-architecture/overview/database（Chroma→本地向量索引、迁移链 SessionStore.ts、Migration 078/079）、architecture-evolution（token 比例表述更新）。validate 绿

- [x] B5 智能体框架新组 20 页（2026-12-18）：4 个子代理 × 5 页模板批全译 + 各自锚点映射；docs.json 新增「智能体框架」组（icon robot，20 条目按上游顺序，位于配置与开发之后、托管服务之前）；批内术语 sweep：handoff 统一「交接」（crewai/llamaindex 两页 交接信息→交接）、attribution 统一「归属」（google-adk 归因→归属）

- [x] B6 integration/导出迁移 27 页（2026-12-18）：6 个子代理批（C1 aider/amp/atomcode/cline/contextforge、C2 copilot-vscode/devin/eve/agrasandhany/hermes、C3 hermes-desktop/junie/kilo/kiro/mcode、C4 muse-code/obsidian/omo-native/openhands-agent-canvas/qoder、C5 screenpipe/zcode/zed/notion-export/hindsight-export/gbrain-export/gbrain-import）全译 + 锚点映射；docs.json「配置与开发」组按上游精确顺序 +27 条目；修复 B6-C1 两处 MDX 兼容问题（aider description YAML 冒号加引号、amp autolink→markdown 链接），后续批 prompt 已带此教训。validate 绿

- [x] B7 小目录杂项 12 页（2026-12-18）：新页 gemini-cli/setup（4 节）、grok-build/index（9 节）全译；antigravity-cli/setup 大改（事件表换新事件集、删 3 节，映射 −4/改 2）、openclaw（事件生命周期重写、配置加 entries 包裹）、cursor/index（+自动召回节，映射 +2）、grok-bot（+bot-status 段与 Grok Build 介绍段）、cursor/gemini-setup（限流键换 RATE_LIMITING_ENABLED）、cursor/openrouter-setup（Base URL 解析段重写补 http 私有目的地规则）、litellm-gateway（Chroma→本地向量索引）、kimi（ASCII 图删 complete 行）、t3code（两段增补）、cmem-pro-headless（三阶段重写）——后六页主控 inline 完成。docs.json +2 新组（Grok Build 集成、Gemini CLI 集成，跟随上游位置）。validate 绿

- [x] B8 终检（2026-12-18）：docs.json 与上游 `5cbaaa19` 全量对账——101=101 页、集合零差、11 组一一对应、顺序零错位、redirects 2 条就位；`mintlify validate` 绿；export 演练全链通过（export.zip 26MB 正常体量 → 解包 dist → prefix-dist 改写 16528 处引用）；verify-anchors-cn：102 页 18548 个真实 heading id，仅 2 处未命中——eve-integration 页内链接缺「、」已修复（与 dist id 逐字核对），usage/auto-redaction 为校验脚本对实体转义锚点的误报（dist id 与 TOC href 实际配对，浏览器可命中，不改源）；residue 命中均为代码块/保留 UI 标签/引语等预期项；dist 粗体闭合扫描 0 违规；术语 sweep 落地（焦点领域统一「焦点领域」、stall pacer 统一「调步器」系、quota guard/usage guard 保留上游两词区分）并回写 GLOSSARY 终检批次表；README 页数 49→101、快照刷到 `5cbaaa19`

## 终态

- 同步完成：站点 49 → **101 页**（54 新增、42 更新、2 删除 + redirects 2 + 图片 4 + docs.json 11 组全量对齐），翻译源 upstream@`5cbaaa1937c933dd668c1fca0db129c4b8d7e329`
- 批次：B1 骨架（db39fc84）→ B2 根部核心 10（9faa93e0）→ B3 usage 17（6c31449e）→ B4 架构 10（8caada0b）→ B5 智能体框架 20（3b4340bd）→ B6 集成/导出 27（f6c7da17）→ B7 小目录 12（dda252fa）→ B8 终检（本提交）
- 已知遗留（不影响构建与部署）：usage/gemini-provider.mdx 清单外页，其「配额回退需主动开启」表述与新默认 `claude` 的事实不一致（上游未改该页，增量纪律不碰）；如需对齐请后续 /reply 授权
- 基线推进（upstreamSha/manifest/updatedAt）由 workflow 收尾步自动完成
