---
title: "gstack 文档"
---


`docs/` 下的每个 Markdown 页面都按读者分组（**使用 gstack**、**运行编队**、
**维护 gstack**），并按 [Diataxis](/explanation-diataxis-in-gstack/) 类型
（`tutorial`、`how-to`、`reference`、`explanation`）标注。[README](/) 是简短的
前门，[skills.md](/skills/#skills-by-tier) 按层级列出每一个技能。

既有的文件路径保持原位，入站链接与 CLI 故障排查锚点因此永不断。新增顶层
`docs/*.md` 页面时，往下面对应的读者表里加一行（由 `test/docs-index.test.ts`
检查）。

## 使用 gstack

安装 gstack、运行技能、配置宿主、测试浏览器与 iOS 应用、连接记忆、排查各种
消息。

| 页面 | 类型 | 涵盖内容 |
|---|---|---|
| [教程：你与 gstack 的第一次冲刺](https://github.com/garrytan/gstack/blob/main/docs/tutorial-first-sprint.md) | 教程 | 从 `./setup`（默认 Core-10）一路走到 `/office-hours` → `/review` → `/qa` → `/gstack-ship` 的端到端演练。 |
| [教程：90 秒内为一个功能生成文档](/tutorial-document-generate/) | 教程 | `/document-generate` 的引导式演练，产出四象限文档集与覆盖图。 |
| [为什么是 gstack，以及我怎么用它](/why-gstack/) | 解释 | gstack 背后的故事、带保留意见的实测结果，以及技能如何映射到工程失败模式。 |
| [被我们删掉的技能：普通提示词赢了它们](/cut-skills/) | 参考 | 依评测证据删掉的技能（`/cso`、`/investigate`）、测试发现了什么（附保留意见），以及改用什么。 |
| [关于 LOC 之争](https://github.com/garrytan/gstack/blob/main/docs/ON_THE_LOC_CONTROVERSY.md) | 解释 | 一篇拆解 AI 辅助工程中代码行数之争的文章，以及这些数字到底度量了什么。 |
| [AI 研究与审计](https://github.com/garrytan/gstack/blob/main/docs/research/README.md) | 解释 | `docs/research/` 下的公开多 agent 工程轨迹汇编、工厂审计与实证 LLM 宿主调查。 |
| [安装细节](/install/) | 参考 | 安装要求、耗时、团队模式、`./setup` 注册的钩子、agent 宿主注册与安装求助。 |
| [Claude Code 插件](/claude-plugin/) | 操作指南 | 从 Claude Code 插件市场安装 gstack、把状态钉在常规根目录，以及原生插件打包为何继续延后。 |
| [在其他 agent 上运行 gstack](/hosts/) | 操作指南 | 在 Codex、Cursor、OpenCode、OpenClaw、Hermes 及其他编码 agent 上使用 gstack，附每宿主说明与模型层级。 |
| [支持层级](/support-tiers/) | 参考 | 完整支持（macOS、Linux、Claude、OpenAI）对照最小支持（Windows、Gemini），以及每层承诺什么。 |
| [技能深度指南](/skills/) | 参考 | 每个 gstack 技能的理念、工作流与示例，包括 review-bot 分诊。 |
| [每技能上下文账单](/context-bill/) | 参考 | 每个已发布顶层技能的被动 frontmatter、被调用正文、整轮 token（入口加每个章节与技能内参考）、10 轮与 25 轮缓存重读 token，以及对照朴素 Opus 计得的评测差值。 |
| [仓库 agent 文风账单（gstack-prose-bill）](https://github.com/garrytan/gstack/blob/main/docs/prose-bill.md) | 参考 | 度量任意仓库常驻、限定范围、按需与可选参考文档的 agent 文风体量，标记静态膨胀，并在 CI 里强制 token 预算。 |
| [发布与更新渠道](/releases/) | 参考 | 在 `stable` 与 `main` 之间选择、切换更新渠道、跨宿主升级 gstack（维护者的 release-cut 手册在 [`crew/docs/release-cut.md`](https://github.com/garrytan/gstack/blob/main/crew/docs/release-cut.md)）。 |
| [每周“三件变化”摘要](/weekly/) | 参考 | 用大白话周报 gstack 用户可见的变化，以及 `docs/weekly/` 的格式规则。 |
| [gstack 消息排查手册](/troubleshooting/) | 参考 | 常见问题速答、doctor 检查、安装、浏览器、Windows 与日常技能消息（crew、预门禁、ship-queue 与 field-wave 代码在 [`crew/docs/troubleshooting.md`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md)）。 |
| [/autoplan 发布守卫排查](https://github.com/garrytan/gstack/blob/main/docs/autoplan-guard-troubleshooting.md) | 操作指南 | 诊断并从 `/autoplan` 发布守卫的告警、拒绝与回退路径中恢复。 |
| [主动技能建议](https://github.com/garrytan/gstack/blob/main/docs/proactive.md) | 解释 | gstack 如何检测工作流阶段并建议匹配的技能，以及 `proactive` 设置如何控制它。 |
| [语音输入别名](/voice-input/) | 参考 | 各技能的语音转文字别名（`voice-triggers:`），以及 Claude Code 与其他宿主如何匹配它们。 |
| [技能门禁](https://github.com/garrytan/gstack/blob/main/docs/skill-gates.md) | 操作指南 | 为 `/plan-ceo-review` 与 `/autoplan` 启用可选的 Claude Code 强制钩子，并查看它们的标记。 |
| [技能路由与契约](/skill-routing-and-contracts/) | 参考 | 可选的技能路由钩子，以及默认技能契约钩子与危险命令钩子在 Claude Code 与 Codex 上如何工作。 |
| [gstack 把状态存在哪](https://github.com/garrytan/gstack/blob/main/docs/state-root.md) | 参考 | 状态根目录的优先级（`GSTACK_HOME`、`~/.gstack`）、里面有哪些文件，以及如何安全搬家。 |
| [隐私与遥测](/privacy/) | 参考 | gstack 发出哪些网络流量（遥测、更新检查、外部评审）、每个开关如何工作、什么留在本地。 |
| [模型策略](https://github.com/garrytan/gstack/blob/main/docs/model-policy.md) | 参考 | 按工作流角色推荐的模型层级、推理力度设置与配置优先级。 |
| [独立二进制工具](/standalone-binaries/) | 参考 | slash 命令之外的独立 `gstack-*` CLI（`gstack-pr-wait`、出站审计器、上下文账单、模型基准、台账、iOS 守护进程）。 |
| [design-lint](https://github.com/garrytan/gstack/blob/main/docs/design-lint.md) | 参考 | 免费、确定性的静态与渲染设计检查（`gstack-design-lint`）、CLI 旗标、层级、规则与豁免。 |
| [造点新东西（UI 循环）](https://github.com/garrytan/gstack/blob/main/docs/howto-build-something-new.md) | 操作指南 | 五步 UI 工作流：探索活的变体、加动效、用最坏数据压测、检查动效、保存品味规则。 |
| [为 /design-review --build 预览前端](https://github.com/garrytan/gstack/blob/main/docs/howto-preview-a-frontend.md) | 操作指南 | 用罐头 API 夹具跑回环预览，并记录一张 `gstack-design-build` 回执。 |
| [如何在文档中放图表（并导出为 PDF 之外的格式）](/howto-diagrams-and-formats/) | 操作指南 | 在 `/make-pdf` 与 `/diagram` 里嵌入离线 Mermaid 与 Excalidraw 图，并导出 PDF、HTML 或 DOCX。 |
| [如何在功能发布前为其撰写文档](/howto-document-a-shipped-feature/) | 操作指南 | 合并前用 `/document-release` 审计文档覆盖，用 `/document-generate` 补齐 Diataxis 空缺。 |
| [如何完成你的第一个生产部署](/howto-bring-up-a-first-deploy/) | 操作指南 | 当 `/setup-deploy` 发现什么都没部署时，走一遍第一次生产部署。 |
| [如何使用 GStack iOS 测试 iOS 应用](/howto-ios-testing-with-gstack/) | 操作指南 | 安装 Swift 调试桥、经 USB 连接 iPhone，运行 `/ios-qa` 与 iOS 伴侣 CLI。 |
| [把修复落进别人的仓库](https://github.com/garrytan/gstack/blob/main/docs/howto-land-a-fix-in-someone-elses-repo.md) | 操作指南 | 遵守维护者的规则、在本地跑他们的 CI 检查、保持小 diff、干净地回应评审意见。 |
| [组织一次真人试玩](https://github.com/garrytan/gstack/blob/main/docs/howto-run-human-playtests.md) | 操作指南 | 为游戏与首启应用画面设计并运行真人试玩，不带顺序偏差。 |
| [无网页时的 QA](/qa-without-a-webpage/) | 操作指南 | 对 CLI、API、后台任务、worker 与 webhook 跑 `/qa` 与 `/qa-only`，全程不开浏览器。 |
| [无头 E2E 与本地数字孪生](https://github.com/garrytan/gstack/blob/main/docs/digital-twin.md) | 操作指南 | 用 `/digital-twin` 构建带契约检查的本地 API 假件，以仅回环 URL 守卫运行 `bin/gstack-e2e-receipt`，并选择加入 `.gstack/e2e.json`。 |
| [CI 与 GitHub Actions 审计](https://github.com/garrytan/gstack/blob/main/docs/ci-audit.md) | 操作指南 | 用 `/ci-audit` 与 `bin/gstack-ci-audit` 离线审计 GitHub Actions 工作流、runner 定价、并发、CI 脚本与虚拟机默认项。 |
| [增量移植与重写编排](https://github.com/garrytan/gstack/blob/main/docs/port.md) | 操作指南 | 用 `/port` 与 `bin/gstack-port` 规划有上限的迁移切片、为切片 PR 设门禁、跟踪主干漂移、验证基线同步并运行隔离的变更审计。 |
| [QA 期限](https://github.com/garrytan/gstack/blob/main/docs/reference-qa-deadlines.md) | 参考 | 有界探索式 QA（`gstack-qa-deadline`）的命令接口、时间预算与退出行为。 |
| [站点技能（回退浏览器）](/domain-skills/) | 操作指南 | 在 gstack 的回退 `$B` 浏览器引擎里保存并复用逐站点 markdown 笔记与原始 CDP 逃生通道，跨会话可用。 |
| [远程浏览器访问](https://github.com/garrytan/gstack/blob/main/docs/REMOTE_BROWSER_ACCESS.md) | 操作指南 | 经 `/pair-agent` 把远程 agent 与活的 GStack Browser 会话配对，含连接流程与权限范围。 |
| [gstack 与 OpenClaw 的集成](/openclaw/) | 操作指南 | 把 gstack 技能与分发路由接进 OpenClaw 的 ACP 运行时。 |
| [GBrain 与 gstack：快速导览](/gbrain-quick-tour/) | 操作指南 | 用 `/setup-gbrain` 连接 GBrain 持久记忆的概览、信任层级与记忆同步。 |
| [用 GBrain 同步实现跨机器记忆](/gbrain-sync/) | 操作指南 | 经私有 git 仓库跨机器同步精选的 `~/.gstack/` 心得、规划与复盘。 |
| [gbrain-sync 错误速查](/gbrain-sync-errors/) | 参考 | 每条 `gstack-brain-*` 报错的原因与修法。 |
| [GBrain 写入面](https://github.com/garrytan/gstack/blob/main/docs/gbrain-write-surfaces.md) | 参考 | gstack 读写哪些 GBrain 页面，以及如何逐一验证。 |
| [纯 Markdown 笔记与 Owner Card](https://github.com/garrytan/gstack/blob/main/docs/plain-notes.md) | 操作指南 | 为没有记忆服务器的跨会话记忆搭一套 10 行 Owner Card 与朴素的 `notes/` 起步脚手架。 |
| [用 Memorable 做工作流记忆](/memorable-workflow-memory/) | 操作指南 | 连接可选的第三方 Memorable 回忆桥、其同意模型与移除步骤。 |
| [Shipped with gstack PR 回执页脚](/pr-receipt/) | 参考 | 可选的、绑定 head 的 PR 页脚（`pr_receipt_footer`）、每个检查徽章证明了什么，以及防泄漏守卫。 |
| [卸载](/uninstall/) | 操作指南 | 用卸载脚本或手动移除来干净卸载 gstack，不丢未保存的 git 工作。 |

仓库根目录另有：[README](/) · [浏览器指南与 `$B` 参考](/browser/) ·
[GBrain 搭配 gstack 使用（完整指南）](/gbrain-with-gstack/) ·
[Builder 心法](/ethos/) ·
[Changelog](https://github.com/garrytan/gstack/blob/main/CHANGELOG.md)。

## 运行编队

运作多 agent 工作流、ship 策略、评审收敛、预门禁、发布渠道、支出上限与
无人值守运行。

| 页面 | 类型 | 涵盖内容 |
|---|---|---|
| [运行 Captain 编队](/captain/) | 参考 | 指向 [`crew/docs/captain.md`](/crew-captain/) 与 [`crew/`](https://github.com/garrytan/gstack/blob/main/crew/README.md) 里的完整 Captain 手册。 |
| [没有 Capy 也在本地跑并行 agent 工人](/captain-without-capy/) | 操作指南 | 在 git worktree 里用 Claude Code 或 Codex CLI 安装并运行 `crew/bin/gstack-crew`，带权限、支出、超时、崩溃恢复与合并队列边界。 |
| [推荐工作流](/recommended-harness/) | 参考 | 指向 [`crew/docs/recommended-harness.md`](/crew-recommended-harness/) 里的从零到合并列车的 Capy 工作流指南。 |
| [在 Capy 云机器上安装 gstack](https://github.com/garrytan/gstack/blob/main/docs/capy-install.md) | 参考 | 面向云端工人机器的三层引导器、包装器与安装器架构。 |
| [仓库 ship 策略（`.gstack/ship-policy.json`）](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md) | 参考 | 合并队列、合并列车、changelog fragment 与发布戳的模式与操作。 |
| [评审策略](https://github.com/garrytan/gstack/blob/main/docs/review-policy.md) | 参考 | 规范的阻断底线、按 diff 类别分级的评审深度、收敛规则与发布回执。 |
| [预门禁（`.gstack/pregate.json`）](https://github.com/garrytan/gstack/blob/main/docs/pregate.md) | 参考 | 免费的预门禁检查：生成文件新鲜度、纯文档车道、CI carry 与凭据扫描。 |
| [编队排查](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md) | 参考 | Capy 编队、预门禁、ship-queue、回执、token 预算、无人值守产物与 field-wave 结果代码的速查表。 |
| [release-cut 手册](https://github.com/garrytan/gstack/blob/main/crew/docs/release-cut.md) | 参考 | 维护者手册：直接合并、`changelog.d/` fragment、release PR、每日检查、安全/回归切版、每周基准 hold 与回滚。 |
| [/gstack-ship token 预算与交接](https://github.com/garrytan/gstack/blob/main/docs/ship-budget.md) | 参考 | token 上限（`--token-cap`）、观察模式计量与全新上下文的分段交接。 |
| [无人值守运行：产物契约](https://github.com/garrytan/gstack/blob/main/docs/unattended.md) | 参考 | 由父 agent 或 CI 工作流驱动的 `GSTACK_SESSION_KIND=unattended` 运行的契约。 |
| [跨 agent 系统协作](https://github.com/garrytan/gstack/blob/main/docs/working-across-agent-systems.md) | 操作指南 | 在一个仓库上协调多个 agent 平台：每个边界一个发送者，回复走 PR。 |
| [在所有者上手前检查第一个版本](https://github.com/garrytan/gstack/blob/main/docs/first-use-check.md) | 操作指南 | 交接前用第二模型族在精确交付目标上验证首版（`gstack-first-use`），并在 UI 平台上过掉交接前的视觉与品味门禁（`gstack-first-use visual-gate`）。 |
| [选择页与选择 ID](https://github.com/garrytan/gstack/blob/main/docs/choice-pages.md) | 参考 | 构建并解析绑定选择 ID 的自包含决策选择器（`gstack-choice-page`、`gstack-owner-brief render --html`）。 |
| [写 pull request 与提交](https://github.com/garrytan/gstack/blob/main/docs/writing-prs.md) | 操作指南 | PR 标题、三行首屏摘要、提交与发布说明的大白话规则。 |
| [issue 分诊](https://github.com/garrytan/gstack/blob/main/docs/triage.md) | 操作指南 | 打开、搁置与关闭的 issue 状态、报告者的期待，以及 bot 身份评论的边界。 |
| [不稳定测试（`gstack-flaky`）](https://github.com/garrytan/gstack/blob/main/docs/flaky.md) | 操作指南 | 失败的 JUnit 测试重跑一次，把不稳定通过记入台账，并隔离持续不稳定者。 |
| [内嵌的上游代码](https://github.com/garrytan/gstack/blob/main/docs/vendored-code.md) | 操作指南 | 钉住并验证逐字节相同的第三方文件（`review_vendored`），让代码评审放心跳过内嵌代码。 |
| [搁置之前先写下来](https://github.com/garrytan/gstack/blob/main/docs/shelved-attempt.md) | 操作指南 | 关闭一个失败、无效或搁置的尝试之前必须写的短篇记录模板。 |
| [评测调用计划](https://github.com/garrytan/gstack/blob/main/docs/eval-calls.md) | 参考 | 在批准支出之前提交并定价付费门禁调用计划（`gstack-eval-plan price-gate`）。 |
| [评测模型规则（`.gstack/eval-models.json`）](https://github.com/garrytan/gstack/blob/main/docs/eval-models.md) | 参考 | 在付费评测命令之间强制执行的仓库允许/拒绝与模型族规则。 |

`crew/` 与 `capy/` 里另有：[gstack + Capy：软件工厂](/capy/) ·
[Capy 上的 gstack 概览](https://github.com/garrytan/gstack/blob/main/crew/README.md) ·
[运行 Captain 编队](/crew-captain/) · [推荐工作流](/crew-recommended-harness/) ·
[编队排查](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md) ·
[release-cut 手册](https://github.com/garrytan/gstack/blob/main/crew/docs/release-cut.md)。

## 维护 gstack

为 gstack 本身做贡献：仓库布局、宿主配置、浏览器内部实现、测试基础设施、
评测、配置组（loadout）与文档架构。

| 页面 | 类型 | 涵盖内容 |
|---|---|---|
| [项目结构](https://github.com/garrytan/gstack/blob/main/docs/PROJECT_STRUCTURE.md) | 参考 | 整个 gstack 仓库带注释的目录树。 |
| [贡献者参考](https://github.com/garrytan/gstack/blob/main/docs/CONTRIBUTOR_REFERENCE.md) | 参考 | 技能大小预算、出站回执、技能链接与归属，以及脱敏守卫规则。 |
| [CHANGELOG 与 VERSION 风格](https://github.com/garrytan/gstack/blob/main/docs/CHANGELOG_STYLE.md) | 操作指南 | 版本号不变量、`changelog.d/<branch-slug>.md` fragment 规则，以及面向用户的发布说明文风。 |
| [为 gstack 新增一个宿主](/adding-a-host/) | 操作指南 | 用声明式的 `hosts/` 配置系统新增并认证一个 AI 编码 agent 宿主。 |
| [浏览器、侧边栏与服务器内部](https://github.com/garrytan/gstack/blob/main/docs/BROWSER_INTERNALS.md) | 参考 | gstack 回退 `browse` 守护进程、GStack Browser 与 Chrome 侧边栏扩展的内部实现。 |
| [测试内部](https://github.com/garrytan/gstack/blob/main/docs/TESTING_INTERNALS.md) | 参考 | 密封 E2E 环境键、分片测试运行器、不稳定台账、变异报告与远程运行器。 |
| [测试组合](https://github.com/garrytan/gstack/blob/main/docs/TEST_PORTFOLIO.md) | 参考 | 覆盖单元、集成、检测器与 E2E 套件的覆盖归属图。 |
| [测试价值底线](https://github.com/garrytan/gstack/blob/main/docs/test-value-bar.md) | 解释 | 定义一个测试何时配得上自己位置的编写门禁与价值底线，以及什么算 prompt-byte 契约。 |
| [测试影响（带追踪的复用键）](https://github.com/garrytan/gstack/blob/main/docs/test-impact.md) | 参考 | 用于安全跳过未变更免费测试的追踪复用键（`scripts/test-impact.ts`）。 |
| [覆盖基准行为契约](https://github.com/garrytan/gstack/blob/main/docs/OVERLAY_BENCHMARK_CONTRACT.md) | 参考 | 付费模型覆盖基准夹具的行为契约 v4 与对比报告规则。 |
| [gstack 盘点](https://github.com/garrytan/gstack/blob/main/docs/inventory.md) | 参考 | 生成的清单：每个技能与共享部件、其每轮 token 负载与证据状态。 |
| [模块配置组](https://github.com/garrytan/gstack/blob/main/docs/loadouts.md) | 参考 | 模块配置组定义（`modules/loadouts.json`）、模型档位与更精简技能渲染的命令。 |
| [slop-scan 指南](https://github.com/garrytan/gstack/blob/main/docs/SLOP_SCAN.md) | 操作指南 | 哪些 `slop-scan` 发现要修，哪些有意为之的模式放它过去。 |
| [面向 agent 的错误消息](/agent-ready-errors/) | 参考 | 报错量规（`agent-ready-v1`），由 DX 评审打分，让无人值守的 agent 能直接处置失败。 |
| [AskUserQuestion 拆分规则](https://github.com/garrytan/gstack/blob/main/docs/askuserquestion-split.md) | 参考 | 干净拆分超过四个选项的问题的完整规格与实例。 |
| [AskUserQuestion 的非 ASCII / CJK 字符](https://github.com/garrytan/gstack/blob/main/docs/askuserquestion-cjk.md) | 解释 | 问题 JSON 里的非 ASCII 与 CJK 文本为何必须保持字面 UTF-8，而不用 `\uXXXX` 转义。 |
| [gstack 为什么用 Diataxis 组织文档（及文档站评估）](/explanation-diataxis-in-gstack/) | 解释 | `/document-release` 与 `/document-generate` 为何用 Diataxis，以及对托管文档站对照索引式 GitHub 文档的评估。 |

仓库根目录另有：[架构](/architecture/) · [参与贡献](/contributing/)。

### 子目录与归档

`docs/` 下有五个子目录，存放公开 AI 研究
（[`docs/research/`](https://github.com/garrytan/gstack/tree/main/docs/research)）、
评测记录、技术 spike、设计文档与历史归档（`test/docs-index.test.ts` 不要求
这些，以便波次归档与未来的子目录保持低摩擦）：

<details><summary><code>docs/evals/</code>——评测预注册、重放结果与检测器记录（15 页）</summary>

| 页面 | 类型 | 涵盖内容 |
|---|---|---|
| [一次普查变红](https://github.com/garrytan/gstack/blob/main/docs/evals/census-red.md) | 操作指南 | 诊断并解除评测普查红灯的手册。 |
| [E2E 检测器清单](https://github.com/garrytan/gstack/blob/main/docs/evals/detector-inventory.md) | 参考 | E2E 检测器通用的短语检查与结构化事件来源。 |
| [余量诊断（2026-10）](https://github.com/garrytan/gstack/blob/main/docs/evals/headroom-diagnosis-2026-10.md) | 参考 | 2026 年 10 月跨评测任务的基线上限与余量诊断。 |
| [工作流评审模型控制束（2026-10）](https://github.com/garrytan/gstack/blob/main/docs/evals/judge-controls-2026-10.md) | 参考 | 为工作流评审模型（judge）预注册的控制束。 |
| [工作流评审模型小样本（2026-10）](https://github.com/garrytan/gstack/blob/main/docs/evals/judge-low-samples-2026-10.md) | 参考 | 工作流评审模型的小样本分析。 |
| [particle-1 模型面板（2026-10）](https://github.com/garrytan/gstack/blob/main/docs/evals/particle-1-2026-10.md) | 参考 | `particle-1` 的 2026 年 10 月模型面板评测笔记。 |
| [PR 轮数预注册](https://github.com/garrytan/gstack/blob/main/docs/evals/pr-round-count-prereg.md) | 参考 | 对比限定范围复审读取器与完整评审轮的预注册。 |
| [PR 轮数结果](https://github.com/garrytan/gstack/blob/main/docs/evals/pr-round-count-results.md) | 参考 | 每 PR 评审轮的重放结果。 |
| [失控阻止器预注册](https://github.com/garrytan/gstack/blob/main/docs/evals/runaway-stopper-prereg.md) | 参考 | 测试 `/runaway-stopper` 能否减少失控支出的预注册草稿。 |
| [ship 指挥折叠预注册](https://github.com/garrytan/gstack/blob/main/docs/evals/ship-conductor-fold-prereg.md) | 参考 | 测试 `/gstack-ship` 是否需要指挥子 agent 的预注册。 |
| [ship 指挥折叠结果](https://github.com/garrytan/gstack/blob/main/docs/evals/ship-conductor-fold-results.md) | 参考 | `/gstack-ship` 指挥子 agent 评测的结果。 |
| [ship 评审面板对照朴素读取预注册](/evals-ship-panel-plain-reads-prereg/) | 参考 | 在同等支出下对比 `/gstack-ship` 评审面板与朴素读取的预注册。 |
| [ship 评审面板对照朴素读取结果](/evals-ship-panel-plain-reads-results/) | 参考 | 评审面板对照两次朴素读取与第二模型评审的结果。 |
| [判定行重放预注册](https://github.com/garrytan/gstack/blob/main/docs/evals/verdict-line-replay-prereg.md) | 参考 | 评审者判定行的无损性与合规性重放预注册。 |
| [判定行重放结果](https://github.com/garrytan/gstack/blob/main/docs/evals/verdict-line-replay-results.md) | 参考 | 评审者判定行重放的结果。 |

</details>

<details><summary><code>docs/spikes/</code>——技术 spike（2 页）</summary>

| 页面 | 类型 | 涵盖内容 |
|---|---|---|
| [Claude Code 钩子变异 spike](https://github.com/garrytan/gstack/blob/main/docs/spikes/claude-code-hook-mutation.md) | 解释 | 为调优规划而做的 Claude Code 钩子变异调查。 |
| [Codex 会话格式 spike](https://github.com/garrytan/gstack/blob/main/docs/spikes/codex-session-format.md) | 解释 | 为调优规划而做的 Codex 会话存储格式调查。 |

</details>

<details><summary><code>docs/designs/</code>——架构与功能设计文档（27 页）</summary>

| 页面 | 类型 | 涵盖内容 |
|---|---|---|
| [Browser-Skills v1](https://github.com/garrytan/gstack/blob/main/docs/designs/BROWSER_SKILLS_V1.md) | 解释 | 把重复浏览器流程固化下来的设计。 |
| [Bun 原生提示注入分类器](https://github.com/garrytan/gstack/blob/main/docs/designs/BUN_NATIVE_INFERENCE.md) | 解释 | 在 Bun 里做本地提示注入分类的研究计划。 |
| [Chrome 与 Chromium 之辨](https://github.com/garrytan/gstack/blob/main/docs/designs/CHROME_VS_CHROMIUM_EXPLORATION.md) | 解释 | gstack 的回退浏览器为何用 Playwright 内置的 Chromium。 |
| [代码智能提供者契约](https://github.com/garrytan/gstack/blob/main/docs/designs/CODE_INTELLIGENCE_PROVIDER_CONTRACT.md) | 参考 | 代码智能查询的提供者接口契约。 |
| [Chrome 侧边栏与 Conductor 集成](https://github.com/garrytan/gstack/blob/main/docs/designs/CONDUCTOR_CHROME_SIDEBAR_INTEGRATION.md) | 解释 | Chrome 侧边栏与 Conductor 之间的集成设计。 |
| [Conductor 会话流式 API 提案](https://github.com/garrytan/gstack/blob/main/docs/designs/CONDUCTOR_SESSION_API.md) | 解释 | Conductor 中流式会话状态的 API 提案。 |
| [Design Shotgun](https://github.com/garrytan/gstack/blob/main/docs/designs/DESIGN_SHOTGUN.md) | 解释 | 浏览器到 agent 视觉探索循环的设计。 |
| [Design Tools v1](https://github.com/garrytan/gstack/blob/main/docs/designs/DESIGN_TOOLS_V1.md) | 解释 | `design` 二进制与视觉生成工作流的设计。 |
| [修复 #1671 的 Profile 迁移](https://github.com/garrytan/gstack/blob/main/docs/designs/FIX_1671_PROFILE_MIGRATION.md) | 解释 | `/office-hours` 会话计数的根因与迁移设计。 |
| [GCompaction（已搁置）](https://github.com/garrytan/gstack/blob/main/docs/designs/GCOMPACTION.md) | 解释 | 已搁置的压缩设计与架构探索。 |
| [GStack Browser v0](https://github.com/garrytan/gstack/blob/main/docs/designs/GSTACK_BROWSER_V0.md) | 解释 | AI 原生开发浏览器的初始架构。 |
| [Capy 上的 gstack（第 2 期切换）](https://github.com/garrytan/gstack/blob/main/docs/designs/GSTACK_ON_CAPY.md) | 解释 | Capy 上编队 pull request 的成本分析与第 2 期切换设计。 |
| [诚实工作与门禁完整性](https://github.com/garrytan/gstack/blob/main/docs/designs/HONEST_WORK_GATE_INTEGRITY.md) | 解释 | 跨基础技能的诚实报告与门禁完整性设计。 |
| [无可挑剔的互操作](https://github.com/garrytan/gstack/blob/main/docs/designs/IMPECCABLE_INTEROP.md) | 解释 | 设计反模式目录、检测器与开放 `DESIGN.md` 格式的互操作记录。 |
| [ML 提示注入杀手](https://github.com/garrytan/gstack/blob/main/docs/designs/ML_PROMPT_INJECTION_KILLER.md) | 解释 | 分层 ML 提示注入检测的设计。 |
| [进度播报 v0](https://github.com/garrytan/gstack/blob/main/docs/designs/PACING_UPDATES_V0.md) | 解释 | 长运行中进度节奏更新的设计。 |
| [Plan Tuning v0](https://github.com/garrytan/gstack/blob/main/docs/designs/PLAN_TUNING_V0.md) | 解释 | `/plan-tune` 的初始设计。 |
| [Plan Tuning v1](https://github.com/garrytan/gstack/blob/main/docs/designs/PLAN_TUNING_V1.md) | 解释 | `/plan-tune` 的修订设计。 |
| [自学习基础设施 v0](https://github.com/garrytan/gstack/blob/main/docs/designs/SELF_LEARNING_V0.md) | 解释 | 跨会话项目心得的架构。 |
| [会话智能层](https://github.com/garrytan/gstack/blob/main/docs/designs/SESSION_INTELLIGENCE.md) | 解释 | 会话智能与遥测摘要的设计。 |
| [侧边栏消息流](https://github.com/garrytan/gstack/blob/main/docs/designs/SIDEBAR_MESSAGE_FLOW.md) | 参考 | Chrome 侧边栏扩展的消息流架构。 |
| [技能评测契约](https://github.com/garrytan/gstack/blob/main/docs/designs/SKILL_EVAL_CONTRACT.md) | 参考 | gstack 与共享技能评测框架之间的需求契约。 |
| [Slate 宿主集成](https://github.com/garrytan/gstack/blob/main/docs/designs/SLATE_HOST.md) | 解释 | Slate 宿主支持的研究与设计文档。 |
| [用于评审与发布的 slop-scan](https://github.com/garrytan/gstack/blob/main/docs/designs/SLOP_SCAN_FOR_REVIEW_SHIP.md) | 解释 | 把 `slop-scan` 检查接进 `/review` 与 `/gstack-ship` 的设计。 |
| [/sync-gbrain 批量摄取迁移](https://github.com/garrytan/gstack/blob/main/docs/designs/SYNC_GBRAIN_BATCH_INGEST.md) | 解释 | `/sync-gbrain` 批量摄取的迁移设计。 |
| [门禁 diff 校准](https://github.com/garrytan/gstack/blob/main/docs/designs/gate-diff-calibration.md) | 参考 | 50 个已合并 PR 上的工具盘点与校准。 |
| [gstack v2 计划](https://github.com/garrytan/gstack/blob/main/docs/designs/v2_PLAN.md) | 解释 | 让 gstack 作为有主见的技能包保持轻量的架构计划。 |

</details>

<details><summary><code>docs/archive/</code>——历史波次计划、评审记录与测试审计（20 页）</summary>

| 页面 | 类型 | 涵盖内容 |
|---|---|---|
| [测试审计 2026-09](https://github.com/garrytan/gstack/blob/main/docs/archive/test-audit-2026-09.md) | 参考 | 2026 年 9 月测试缩减与合并轮的证据日志。 |
| [测试、评测与 CI 审计——2026 年 10 月](https://github.com/garrytan/gstack/blob/main/docs/archive/test-audit-2026-10.md) | 参考 | 2026 年 10 月测试、评测与 CI 审计的证据日志与决策备忘。 |
| [修复波 2026-10-06](https://github.com/garrytan/gstack/blob/main/docs/archive/FIX_WAVE_2026_10_06.md) | 参考 | 2026 年 10 月 6 日修复波：macOS Codex 修复、shell 安全与诚实失败。 |
| [修复波 2026-10-12](https://github.com/garrytan/gstack/blob/main/docs/archive/FIX_WAVE_2026_10_12.md) | 参考 | 2026 年 10 月 12 日修复波：安装诚实性、无人值守 autoplan 与队列感知发布。 |
| [修复波 2026-10-15](https://github.com/garrytan/gstack/blob/main/docs/archive/FIX_WAVE_2026_10_15.md) | 参考 | 2026 年 10 月 15 日修复波：排定优先级的开放 PR 与 issue 修复。 |
| [跟进波 2026-10-07](https://github.com/garrytan/gstack/blob/main/docs/archive/FOLLOWUP_WAVE_2026_10_07.md) | 参考 | 2026 年 10 月 7 日跟进波：autoplan 兼容性、长会话与更安静的守卫。 |
| [现场波 2026-10-12](https://github.com/garrytan/gstack/blob/main/docs/archive/GSTACK_FIELD_WAVE_2026_10_12.md) | 参考 | 2026 年 10 月 12 日现场波：升级、可关闭的无人值守运行与规划到门禁的义务。 |
| [多 Agent 波 2026-10-10](https://github.com/garrytan/gstack/blob/main/docs/archive/MULTI_AGENT_WAVE_2026_10_10.md) | 参考 | 2026 年 10 月 10 日多 agent 可靠性与廉价优先门禁波。 |
| [可靠性跟进 2026-10](https://github.com/garrytan/gstack/blob/main/docs/archive/RELIABILITY_FOLLOWUPS_2026_10.md) | 参考 | 2026 年 10 月 4 日可靠性波：覆盖余量、评测判定与宿主缺口。 |
| [严重修复波 2026-10](https://github.com/garrytan/gstack/blob/main/docs/archive/SEVERE_FIX_WAVE_2026_10.md) | 参考 | 2026 年 10 月 3 日严重修复波：没有静默失败与完整宿主覆盖。 |
| [现场清单 2 计划（2026-10-16）](https://github.com/garrytan/gstack/blob/main/docs/archive/field-list-2-2026-10-16/PLAN.md) | 参考 | 2026 年 10 月 16 日的跨仓库需求计划。 |
| [现场清单 2 第二轮义务](https://github.com/garrytan/gstack/blob/main/docs/archive/field-list-2-2026-10-16/ROUND2-OBLIGATIONS.md) | 参考 | 现场清单 2 的第二轮评审发现与构建义务。 |
| [fork 移植残留报告（2026-09）](https://github.com/garrytan/gstack/blob/main/docs/archive/fork-port-residual-2026-09/REPORT.md) | 参考 | 上游 fork 残留提交的评估报告。 |
| [fork 移植残留来源（2026-09）](https://github.com/garrytan/gstack/blob/main/docs/archive/fork-port-residual-2026-09/SHAS.md) | 参考 | fork 移植残留审计的提交 SHA 来源表。 |
| [多 Agent 波评审：CEO 本模型](https://github.com/garrytan/gstack/blob/main/docs/archive/multi-agent-wave-2026-10-10/ceo-native.md) | 参考 | 2026 年 10 月 10 日波次的存档 CEO 本模型评审记录。 |
| [多 Agent 波评审：CEO 外部](https://github.com/garrytan/gstack/blob/main/docs/archive/multi-agent-wave-2026-10-10/ceo-outside.md) | 参考 | 2026 年 10 月 10 日波次的存档 CEO 外部声音评审记录。 |
| [多 Agent 波评审：DX 本模型](https://github.com/garrytan/gstack/blob/main/docs/archive/multi-agent-wave-2026-10-10/dx-native.md) | 参考 | 2026 年 10 月 10 日波次的存档 DX 本模型评审记录。 |
| [多 Agent 波评审：DX 外部](https://github.com/garrytan/gstack/blob/main/docs/archive/multi-agent-wave-2026-10-10/dx-outside.md) | 参考 | 2026 年 10 月 10 日波次的存档 DX 外部声音评审记录。 |
| [多 Agent 波评审：工程本模型](https://github.com/garrytan/gstack/blob/main/docs/archive/multi-agent-wave-2026-10-10/eng-native.md) | 参考 | 2026 年 10 月 10 日波次的存档工程本模型评审记录。 |
| [多 Agent 波评审：工程外部](https://github.com/garrytan/gstack/blob/main/docs/archive/multi-agent-wave-2026-10-10/eng-outside.md) | 参考 | 2026 年 10 月 10 日波次的存档工程外部声音评审记录。 |

</details>

## GBrain——你的编码 agent 的持久知识库

[GBrain](https://github.com/garrytan/gbrain) 是给 AI agent 的持久知识库——
你的 agent 在会话之间保有的记忆。跑 `/setup-gbrain` 走一条命令的安装路径，
读[快速导览](/gbrain-quick-tour/)了解四种安装路径与信任层级，或打开
[USING_GBRAIN_WITH_GSTACK.md](/gbrain-with-gstack/) 查每个旗标、辅助命令
与排查步骤。同步与报错细节在 [gbrain-sync.md](/gbrain-sync/) 与
[gbrain-sync-errors.md](/gbrain-sync-errors/)。

## Capy 上的 gstack

在 [Capy](https://capy.ai) 机器上，`./setup` 还会加载 gstack 的编队工具：
用 `/captain` 从一个控制器运行多条 agent 线程、一个让验证过的 pull request
落地的合并队列、绑定到已评审已测试 head 提交的回执，以及 `/gstack-ship` 与
`/autoplan` 的支出上限。它们位于
[crew/](https://github.com/garrytan/gstack/blob/main/crew/README.md)，只在
Capy 上加载，其他安装一概不变。

