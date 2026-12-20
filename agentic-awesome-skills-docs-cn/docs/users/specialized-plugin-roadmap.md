# 专项插件：范围与审阅

仓库目前定义了 **21 个专项插件**，每个插件都控制在 5–20 个不同技能以内。这些是面向具体工作的精选指令技能包。它们不会安装服务账号、浏览器、云基础设施或需认证的连接器，也不要求在每项任务中都用上所包含的每个框架。

## 覆盖范围扩展 — 2026-10-13

刷新后的组成包含 6–13 个技能，新增项按缺失的工作流选取，而非追求数量一致。目录盘点覆盖了 2,687 个条目；人工内容评审覆盖了选定的新增集合与已修复的技能树，并非库中的每一个技能。既有插件 ID 与成员保持稳定。全部新增项、被排除的候选与验证范围见[评审与前后组成对比](../maintainers/specialized-plugin-expansion-review-2026-10-13.md)。

## 权威定义

- `data/specialized-plugin-candidates.json` 选择专项插件成员并记录编辑入围清单。
- `data/editorial-bundles.json` 维护可安装的技能列表、描述、目标受众、限制与起步提示词。
- 规范技能 ID 与兼容性会对照 `skills_index.json` 进行检查。
- `npm run bundles:sync` 生成插件文件夹、两个宿主市场、可移植清单与技能包文档。生成内容相关的变更归入受保护的规范同步 PR。
- 网页读取这些源定义。其计数、预渲染元数据与实时校验器必须一致；不要另外维护一份手写的网页列表。

源定义、生成的插件清单与已发布的发布版本是相互独立的状态。更新这份入围清单既不会发布新版本，也不会更新已安装的副本。参见[插件安装指南](plugins.md)。

## 历史产品范围 — 2026-09-05

本轮对照当前含 2,113 个条目的目录检查了这 21 个组成，并打磨了它们的描述、起步任务简报与相邻产品边界。这是一次编辑与打包层面的评审，并不证明每个包含的流程都已在每种环境中成功执行过。内部层级标签是历史优先级排序，而非可靠性等级。

| 插件 | 技能数 | 预期结果 |
| --- | ---: | --- |
| AAS Web App Builder | 10 | 实现一条 React/Next.js 用户旅程，包含响应式 UI、无障碍检查与浏览器验证。 |
| AAS Product Design Studio | 10 | 将产品简报转化为连贯的视觉方向、响应式界面与可执行的设计评审。 |
| AAS Security Engineer | 10 | 评估已明确授权的目标，产出可复现的发现、修复优先级与复测步骤。 |
| AAS Secure App Builder | 9 | 实现身份验证、访问控制与数据保护，配合负向测试与聚焦的安全评审。 |
| AAS Documents & Presentations | 9 | 生成可编辑的办公文件与 PDF，包含内容检查与渲染输出评审。 |
| AAS Data Analytics | 10 | 校验源数据、编写分析查询，并产出定义可追溯的仪表盘或实验结果解读。 |
| AAS Agent & MCP Builder | 10 | 构建有边界的智能体或 MCP（Model Context Protocol，MCP）工具，具有明确的接口、失败处理与行为评估。 |
| AAS QA & Test Automation | 10 | 复现故障、补充有意义的回归覆盖，并稳定浏览器或服务测试。 |
| AAS DevOps & Cloud | 10 | 准备基础设施与交付变更，包含验证、回滚步骤与明确的部署边界。 |
| AAS Marketing, SEO & Growth | 10 | 基于所提供的受众、产品与搜索证据，制定获客计划与渠道素材。 |
| AAS Automation Builder | 10 | 设计一个自动化流程，具有明确的触发器、映射、重试与可审查的测试运行。 |
| AAS Observability IR | 10 | 将日志、指标与追踪关联到事件诊断、恢复检查与有记录的后续跟进。 |
| AAS Python API Builder | 10 | 实现 Python 服务端点，包含模式校验、异步边界与自动化测试。 |
| AAS Mobile App Builder | 10 | 在选定技术栈中实现移动端功能，并准备特定平台的构建与发布检查。 |
| AAS Accessibility & Inclusive UX | 8 | 通过适合该界面的键盘、自动化与屏幕阅读器检查，发现并修复无障碍障碍。 |
| AAS API Platform Builder | 10 | 跨语言定义并实现 API 契约、授权、文档与服务验证。 |
| AAS SaaS Launch & Revenue | 10 | 将 MVP 范围、定价、支付与发布素材串联为一次具体的发布就绪评审。 |
| AAS AI Product & Evaluation Ops | 10 | 定义 AI 功能的成功标准、代表性评估用例与可直接支撑决策的错误分析。 |
| AAS Data Engineering Platform | 10 | 构建摄取与转换流水线，包含数据契约、质量检查与恢复规划。 |
| AAS Privacy & Compliance Engineering | 5 | 为一次范围受限的隐私或合规评审，将数据流映射到工程控制措施与证据缺口。 |
| AAS Localization & International Growth | 10 | 准备具备区域设置意识的界面与内容，包含语言、路由与国际 SEO 检查。 |

## 组成变更

- **Web App Builder**：将 `nextjs-best-practices` 替换为 `browser-automation`。React 性能与 App Router 指南保留；技能包现在包含对已实现用户旅程的验证。
- **Data Analytics**：将 `database-architect` 替换为 `data-quality-frameworks`。数据库平台架构保留在 Data Engineering Platform 中；分析类用户获得针对数据假设、契约与转换的检查。
- **Privacy & Compliance Engineering**：移除宽泛的 `security-audit` 测试工作流。剩余的五个技能覆盖隐私设计（privacy by design）、数据处理、范围受限的合规与防御性评审。正式认证与法律建议仍在其范围之外。
- **Secure App Builder**：在组成评审期间移除了 `security-and-hardening`，因为其检查清单当时缺失。其余九个技能仍覆盖 API、后端/前端、身份验证、SAST、密钥与访问评审。后续跟进已修复规范的检查清单；九技能精选组成保持不变。
- 全部 21 个插件 ID 保持稳定。被移除的技能包成员仍是规范技能，仍可单独选用。

## 相关插件之间的选择

| 决策 | 选择 |
| --- | --- |
| 实现 Web 用户旅程 / 开发视觉方向 | Web App Builder / Product Design Studio |
| 实现防御性控制 / 开展一次已获授权的安全评估 | Secure App Builder / Security Engineer |
| 解读业务数据 / 构建生产级摄取与转换 | Data Analytics / Data Engineering Platform |
| 构建智能体或 MCP 工具 / 决定如何评估 AI 功能 | Agent & MCP Builder / AI Product & Evaluation Ops |
| 实现 Python 服务 / 设计框架中立的 API 契约 | Python API Builder / API Platform Builder |
| 准备部署 / 诊断运维事件 | DevOps & Cloud / Observability IR |
| 准备定价、支付与发布就绪 / 产出获客素材 | SaaS Launch & Revenue / Marketing, SEO & Growth |

## 使用与验证

安装前先查看完整的包含技能列表。第一个起步提示词指定了输入与交付物；请根据实际项目与可用工具加以调整。对于多框架插件，请使用项目现有的技术栈，而不是安装全部备选框架。对于 Google Workspace、基于 Composio 的自动化、云工具与模型提供商，需先配置另行要求的访问权限，再进行实际操作。

在结果中审阅范围、实际执行的检查与未覆盖之处。浏览器检查不能证明全部无障碍要求，评估计划不等于已完成的评估，控制清单也不构成法律认证。发布、发送消息、主动安全测试与生产环境变更都需要适用于该任务的授权。

## 维护者验证

运行技能校验、引用校验、文档安全检查、专项插件源码/打包回归、技能包生成/检查，以及 Web 测试与构建。验证网页成员完整性、展开的技能链接、范围/简报可见性、筛选功能与发布相关链接。拒绝实时校验器夹具中的过期计数，并在任何单独批准的部署之前检查构建产物中 `/plugins/` 的标题与 JSON-LD。

## 已解决的技能内容问题 — 后续跟进

对所选技能入口中显式的本地 `references/` 与 `resources/` 链接进行扫描后，发现 23 个技能共存在 30 个不同的缺失目标。这些是既有的内容缺陷，并非技能包生成引入的文件缺失。后续跟进补齐了全部 30 个目标以及先前所选的加固检查清单，并用实际的内联流程或可用集成工作流替换了缺乏支撑的模板/脚本承诺。回归检查现在会检查每个所选入口中以正文形式声明的资源、引用、资产与脚本，并在专项分发中校验资源字节。代码块中的应用路径被排除在外，因为它们可能属于目标项目；这并不声称每个示例都已在真实服务上运行过。

| 技能 | 缺失目标 |
| --- | --- |
| `backend-security-coder` | `resources/implementation-playbook.md` |
| `business-analyst` | `resources/implementation-playbook.md` |
| `devops-troubleshooter` | `resources/implementation-playbook.md` |
| `distributed-tracing` | `references/jaeger-setup.md`, `resources/implementation-playbook.md`, `references/instrumentation.md` |
| `django-pro` | `resources/implementation-playbook.md` |
| `embedding-strategies` | `resources/implementation-playbook.md` |
| `fastapi-pro` | `resources/implementation-playbook.md` |
| `frontend-security-coder` | `resources/implementation-playbook.md` |
| `github-actions-templates` | `references/common-workflows.md`, `resources/implementation-playbook.md` |
| `grafana-dashboards` | `references/dashboard-design.md`, `resources/implementation-playbook.md` |
| `incident-responder` | `resources/implementation-playbook.md` |
| `ios-developer` | `resources/implementation-playbook.md` |
| `kpi-dashboard-design` | `resources/implementation-playbook.md` |
| `mobile-developer` | `resources/implementation-playbook.md` |
| `multi-platform-apps-multi-platform` | `resources/implementation-playbook.md` |
| `observability-and-instrumentation` | `references/observability-checklist.md` |
| `pci-compliance` | `resources/implementation-playbook.md` |
| `postmortem-writing` | `resources/implementation-playbook.md` |
| `secrets-management` | `references/github-secrets.md`, `references/vault-setup.md` |
| `seo-content-planner` | `resources/implementation-playbook.md` |
| `seo-content-writer` | `resources/implementation-playbook.md` |
| `slo-implementation` | `references/slo-definitions.md`, `resources/implementation-playbook.md`, `references/error-budget.md` |
| `vector-database-engineer` | `resources/implementation-playbook.md` |

### 后续验证范围

将同一扫描扩展到以正文形式声明的资产与脚本后，发现 28 个技能入口共 51 个缺失目标（含原有的 30 个）。现在全部目标均已补齐，或替换为实际的内联/可用工具工作流。新增的配套文档为本地撰写的流程，并非声称恢复了上游文件。

- 新增了 21 个面向具体任务的实施手册、10 份检查清单/参考指南，以及可执行的规范化 KPI 查询示例。
- 用使用实际可用集成与回读检查的工作流，替换了不存在的 Google Docs/Sheets/Slides 客户端与 OAuth 相关声明。
- 修正了不终止/过大的分块、隐式嵌入前缀失效、群组分母、获客支出相乘以及缺失的 SLO 记录规则；用离线回归测试覆盖了纯行为逻辑。
- 重写了密钥处理与支付控制指南，移除了密钥日志记录与缺乏支撑的合规/效用声明。更新了追踪与 CI 模式，以避免过时或凭空虚构的可运行安装配置。
- 修复了先前被移除的加固技能的检查清单，且未再次改动精选插件组成。
- 本次修复不包含发布版本、真实服务操作、账号配置或部署。
