# ai-memory 中文文档术语表（翻译统一口径）

## 不译名单（保留英文原词）

| 英文 | 处理 |
|---|---|
| ai-memory | 产品名不译 |
| Claude Code、Codex、Cursor、Gemini CLI、OpenCode、Devin CLI、Kiro CLI、OMP/Oh My Pi、Pi、Crush、Kimi Code、Command Code、Antigravity CLI、Grok Build CLI、OpenClaw、Swival、Zero、Hermes Agent、Zed、VS Code Copilot、Claude Desktop | 智能体 CLI 产品名不译 |
| MCP（Model Context Protocol） | 不译 |
| SQLite、FTS5、Docker、git、Obsidian、rsync、Ollama、OpenRouter、systemd、AUR | 产品名不译 |
| Rust、cargo、tokio、refinery | 技术名不译 |
| `write_note`、`memory_search`、`memory_query`、`memory_consolidate`、`memory_handoff_accept`、`memory_feedback`、`memory_write_proposal` 等 MCP 工具名 | 不译 |
| `install-mcp`、`install-hooks`、`finalize-session`、`serve`、`run`、`completions`、`hook`、`hook-drain` 等 CLI 子命令 | 不译 |
| `AI_MEMORY_*` 等环境变量、`.ai-memory.toml`、`ai-memory.toml` | 不译 |
| SessionStart、SessionEnd、UserPromptSubmit、PostToolUse、PreInvocation、PostCompaction、Stop 等钩子事件名 | 不译（PascalCase 事件名） |
| `concepts/`、`decisions/`、`gotchas/`、`procedures/`、`_rules/`、`sessions/`、`log.md` 等 wiki 目录/文件名 | 不译 |
| token、embedding（键名/取值/参数不译；行文可作「嵌入」） | 不译（行文用「嵌入」） |
| RRF、TLS、OAuth、OIDC、SSE、stdio、HTTP、JSON、TOML | 不译 |
| launchd、LaunchAgent、plist、launchctl、Full Disk Access | macOS 专有名不译 |
| dry run（`--dry-run` 等） | 不译 |
| scratch workspace、streamable HTTP、rollout（Codex 术语）、originator、fail open | 不译 |
| OKF | 不译（产品概念名） |
| Karpathy-style LLM wiki | 译作「Karpathy 式 LLM wiki」；wiki 一词不译（见下） |

## 译名（英文 → 中文）

| 英文 | 中文 |
|---|---|
| wiki | **不译**（wiki 即产品核心概念，全站保留英文小写 wiki；「wiki 页面」=wiki page） |
| handoff | 交接（handoff）；`Handoff` 行/数据结构语境可保留 |
| ledger | 台账（ledger） |
| observation | 观察（observation）；`ObservationKind` 不译 |
| capture | 捕获 |
| sanitized / sanitizer | 净化后的 / 净化器（sanitizer） |
| consolidation / consolidate | 整编（consolidation）／整编（consolidate）；`memory_consolidate` 不译 |
| workstream | 工作流（workstream）；managed workstream = 托管工作流（managed workstream） |
| harness | 智能体外壳（harness）；指 agent harness 时统一此译名 |
| lifecycle hook | 生命周期钩子（lifecycle hook） |
| admission webhook | 准入 webhook（admission webhook） |
| marker file | 标记文件（marker file） |
| compaction | 压缩（compaction）；指上下文压缩 |
| supersession | 新版本取代（supersession）；「就地版本化：新页取代旧页」 |
| episodic | 情节性的（episodic）；episodic pages = 情节性页面 |
| semantic | 语义的 |
| retrieval | 检索 |
| salience | 显著度（salience） |
| pending-writes audit trail | 待写入审计轨迹（pending-writes audit trail） |
| auto-improvement | 自动改进（auto-improvement） |
| auto-scope / `[auto_scope]` | auto-scope 不译（配置节名），行文可称「自动作用域隔离」 |
| finalize | 收尾；`finalize-session` 不译，行文称「会话收尾」 |
| homelab | 家庭实验室（homelab） |
| bearer token | bearer token 不译（或「Bearer 令牌」） |
| idempotency key | 幂等键（idempotency key） |
| spool / spooling | 暂存（spool） |
| drain | 排放；`hook-drain` 不译 |
| watermark | 水位线（watermark） |
| handoff injection | 交接注入 |
| quick start | 快速开始 |
| support matrix | 支持矩阵 |
| prior art | 先前技术（prior art）/先行项目 |
| pain-point | 痛点 |
| gotcha | gotcha 不译（wiki 目录名）；行文可称「坑点」 |
| entity | 实体 |
| wikilink | wikilink 不译 |
| frontmatter | frontmatter 不译 |
| sandbox / unsandboxed | 沙箱 / 非沙箱 |
| AUR（Arch User Repository） | 不译 |
| native（binary/commands） | 原生（二进制/命令） |
| cross-harness | 跨外壳（cross-harness） |
| opt-in / opt-out | 选择启用／选择退出 |
| double opt-in | 双重选择启用 |
| review-gated | 评审门控的 |
| at-least-once | 至少一次（at-least-once） |
| boundary（token/context） | 边界；turn boundary = 回合边界 |
| visible-event ledger | 可见事件台账（visible-event ledger） |
| capture exclusion | 捕获排除（capture exclusion） |
| trust boundary | 信任边界 |
| proposal | 提案 |
| staging / staged | 暂存（staging） |
| routing snippet | 路由片段（routing snippet） |
| Agent Skills | 智能体技能（Agent Skills） |
| provider（LLM/embedding） | 提供方（provider） |
| tier | 层级 |
| kv / KV store | KV 存储 |
| catch-up | 补跑（catch-up） |
| parking lot | 停车场（暂存待办清单，parking lot） |
| static client | 静态客户端（static client） |
| transcript backfill | 转录补跑（transcript backfill） |
| marketplace plugin | 市场插件（marketplace plugin） |
| first-turn rule | 首回合规则（first-turn rule） |
| checkpoint（回合检查点语境） | 回合检查点（checkpoint）；git checkpoint 语境仍译「检查点」 |
| flavor marker | 风味标记（flavor marker） |
| actor session | 行为者会话（actor session） |
| drainer | 排放器（drainer） |
| marketplace | 插件市场（marketplace） |
| menu bar app | 菜单栏应用（menu bar app） |
| break-glass | 破窗恢复（break-glass） |
| cloud thread | 云端线程（cloud thread） |
| session store | 会话存储（session store） |
| plan digest | 不译（保留英文） |
| claim-once | 认领一次（claim-once） |
| dream | 做梦（dream） |
| profile（跨项目语境） | 画像（profile） |
| lease | 租约（lease） |
| projection | 投影（projection） |
| origin trust class | 来源信任类别（origin trust class） |
| redaction | 脱敏（redaction） |
| mutation probe | 变异探针（mutation probe） |
| believe-strength | 信念强度（belief-strength） |
| dossier | 卷宗（dossier） |
| auto-wire | 自动接线（auto-wire） |
| attach | 挂接（attach） |
| recovery journal | 恢复日志（recovery journal） |
| degraded launch | 降级启动（degraded launch） |
| force-unlock | 强制解锁（force-unlock） |
| handoff baton | 交接接力棒（baton） |
| cross-encoder | 交叉编码器（cross-encoder） |
| tier-down | 降层（tier-down） |
| circuit breaker | 熔断器（circuit breaker） |
| experience pass | 经验环节（experience pass） |
| harvest | 采收（harvest） |
| lineage | 谱系（lineage） |
| post-compaction anchor | 压缩后锚点（post-compaction anchor） |
| compaction recap | 压缩回顾（compaction recap） |
| inbox / outbox | 收件箱 / 发件箱（inbox / outbox） |
| enqueue | 入队（enqueue） |
| hybrid ranker | 混合排序器（hybrid ranker） |
| recall trace | 召回轨迹（recall trace） |
| grant | 授权（grant） |
| cursor（分页语境） | 游标（cursor） |
| unified diff | 统一 diff（unified diff） |
| wire name | 传输名（wire name） |
| bootstrap | 引导（bootstrap） |
| service wrapper | 服务包装器（service wrapper） |
| logon entry | 登录项（logon entry） |
| job object | 作业对象（job object） |
| rename-aside | 改名让位（rename-aside） |
| junction | 目录联接（junction） |
| fire-and-forget | 即发即忘（fire-and-forget） |
| dubious ownership | 可疑属主（dubious ownership） |
| managed launch | 托管启动（managed launch） |
| relay | 中继（relay） |
| orchestrator | 编排器（orchestrator） |
| three-way comparison | 三方比较（three-way comparison） |
| page family | 页面族（page family） |
| clean-room | 净室实现（clean-room） |
| trusted publishing | 受信任发布（trusted publishing） |
| version skew | 版本偏差（version skew） |
| receipt | 回执（receipt） |
| management console | 管理控制台（management console） |
| web session | Web 会话（web session） |
| native API key | 原生 API key（native API key） |
| access mode | 访问模式（access mode） |
| last-write-wins | 后写胜出（last-write-wins） |
| choke point | 收口点（choke point） |
| session-less bridge | 无会话桥（session-less bridge） |
| thin CLI | 瘦客户端（thin CLI） |
| ingest key | 摄取键（ingest key） |
| read-side fallback slot | 读侧回退槽位（read-side fallback slot） |
| retention sweep | 保留清理（retention sweep） |
| backpressure | 背压（backpressure） |
| session-aware bridge | 会话感知桥（session-aware bridge） |
| abandoned-session sweep | 废弃会话清扫（abandoned-session sweep） |
| on-start brief | 启动简报（on-start brief） |
| envelope reserve | 信封预留（envelope reserve） |
| invocation digest | 调用摘要（invocation digest） |
| reranker | 重排器（reranker） |
| tombstone | 墓碑（tombstone） |
| ownerless | 无所有者（ownerless） |
| folksonomy | 民间分类法（folksonomy） |
| environment label | 环境标签（environment label） |
| pop（消息出队） | 弹出（pop） |
| bi-temporal-lite | 双时态精简版（bi-temporal-lite） |
| bundle | 包（bundle） |
| reconcile | 对账（reconcile） |
| conformance | 一致性（conformance） |
| embedder | 嵌入器（embedder） |
| reasoning effort | 推理力度（reasoning effort） |
| wire API | 线协议（wire API） |
| page authority | 页面权威度（page authority） |
| pin | 置顶（pin） |
| forget-sweep | 遗忘清扫（forget-sweep） |
| half-life | 半衰期（half-life） |
| attribution | 归因（attribution） |
| guard | 守卫（guard） |
| adversarial test | 对抗性测试（adversarial test） |
| coverage | 覆盖度（coverage） |
| fail-closed | 失败即拒绝（fail-closed） |
| bite | 咬合（bite） |
| provenance | 出处（provenance） |
| boundary map | 边界地图（boundary map） |
| eval gate | 评测门（eval gate） |
| rejection buffer | 拒绝缓冲（rejection buffer） |
| preflight | 预检（preflight） |
| front door | 前门（front door） |
| camp | 阵营（camp） |
| proxy fan-in | 代理扇入（proxy fan-in） |
| peer | 对端（peer） |
| theory-of-mind | 心智理论（theory-of-mind） |
| sleep-time compute | 睡眠时间计算（sleep-time compute） |
| surprisal | 惊讶度（surprisal） |
| ground truth | 真值来源（ground truth） |
| mental model | 心智模型（mental model） |
| disposition traits | 处置特质（disposition traits） |
| checksum-pinned | 校验和钉住（checksum-pinned） |
| progressive enhancement | 渐进增强（progressive enhancement） |
| paraphrase recall | 释义召回（paraphrase recall） |
| contention probe | 争用探针（contention probe） |
| prompt surface | 提示面（prompt surface） |
| trust review | 信任评审（trust review） |
| shim | 垫片（shim） |
| affordance | 示能（affordance） |
| live descriptor | 活跃描述符（live descriptor） |
| connectors | 连接器（connectors） |
| tray | 托盘（tray） |
| primitives | 原语（primitives） |
| soft fill / soft tier | 衬底填充 / 衬底层 |
| vivid | 鲜明（vivid） |
| capture-to-recall rule | 捕获到召回分隔线 |
| spill ceiling | 溢出上限（spill ceiling） |
| kicker | kicker（不译，版式术语） |
| flake | 抖动（flake） |
| entrenchment | 固化（entrenchment） |
| keep-token | 保留 token（keep-token） |
| copy-on-write | 写时复制（copy-on-write） |
| fail safe | 失效安全（fail safe） |
| verbatim residue | 逐字残留（verbatim residue） |
| extractive | 抽取式（extractive） |
| launcher | 启动器（launcher） |
| allowlist | 允许清单（allowlist） |
| coverage-first | 覆盖优先（coverage-first） |
| branded type | 品牌化类型（branded type） |
| directory index | 目录索引（directory index） |
| spike | 探针（spike） |
| reviewer（auto-improve 语境） | 评审器（reviewer） |
| judge（评测语境） | 评审器（judge） |
| source of truth | 事实来源（source of truth） |
| auth ladder | 认证阶梯（auth ladder） |
| fleet | 机队（fleet） |
| observer | 观察者（observer） |
| eval harness | 评测框架（eval harness） |
| air-gap | 气隙（air-gap） |
| auth posture | 认证姿态（auth posture） |

## 排版与风格

- 中文全角标点（，。：；？！、（）""——）；中英文/数字之间一个半角空格。
- 引号统一用「」（现网 36+ 页实际口径；初版写 "" 系笔误）；破折号——不带空格。
- 代码块、命令、配置键、路径、报错原文不译；cli 命令清单的 `#` 注释要译。
- 表格中 Method/命令/取值列保留原文，表头与说明列翻译。
- frontmatter title/description 翻译（description 一句话保持一句话）。
- 标题译成中文后，页内 `#锚点` 链接重算（github-slugger：CJK 保留、空格转连字符、去除标点）。
