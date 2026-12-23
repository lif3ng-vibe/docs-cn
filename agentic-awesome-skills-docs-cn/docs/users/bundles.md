# Antigravity 技能包

> **按角色与专业水平组织的精选技能合集**。不知从哪里开始？从下面挑一个技能包，即可获得一套为你的角色精选的技能。

> 这些技能包是面向人类用户的精选起步推荐。`data/bundles.json` 中自动生成的技能包 ID 属于更宽泛的目录/工作流分组，不必与下方人工精选的技能包一一对应。

> **重要**：技能包是可安装的插件子集与激活预设，不是可调用的超级技能（比如 `@web-wizard` 或 `/essentials-bundle`）。请使用技能包中列出的各个技能、把技能包作为[专属市场插件](https://aaskills.tech/topics/antigravity-plugins/)安装，或者使用激活脚本，让你的 Antigravity 实际目录中只激活该技能包包含的技能。

> **插件兼容性**：根插件与技能包插件只发布 plugin-safe 技能。`Agent Plugins 1.0 portable` 表示该技能包还带有标准的根 `plugin.json`，以及扁平、可直接发现的 `skills/` 布局。如果某个技能包显示 `pending hardening` 或 `pending flat skill layout`，则其技能仍然存在于仓库中，但 AAS 尚未声明达成该打包目标。`Requires manual setup` 表示该技能包可以安装，但其中一个或多个技能在首次使用前需要显式的设置步骤。

## 快速开始

1. **安装精选技能或技能包插件**，参见 [GitHub 安装指南](getting-started.md#不通过-npm-安装与更新)。

2. **选择你的技能包**：根据你的角色或兴趣，从下方列表中挑选。

3. 在你的 AI 助手中**使用技能包插件或单个技能**：
   - Claude Code：安装对应的市场技能包插件，或调用 `>> /skill-name help me...`
   - Codex CLI / Codex 应用：在支持插件市场的地方安装对应的技能包插件，或调用 `Use skill-name...`
   - Agent Plugins 1.0 客户端：当状态标注为 `Agent Plugins 1.0 portable` 时，加载对应的 `plugins/agentic-bundle-*/` 目录
   - Cursor：在聊天中使用 `@skill-name`
   - Gemini CLI：`Use skill-name...`

如果你希望某个技能包表现为一个聚焦的激活子集，而不是完整安装，可以使用：

- macOS/Linux: `./scripts/activate-skills.sh --clear Essentials`
- macOS/Linux: `./scripts/activate-skills.sh --clear "Web Wizard"`
- Windows: `.\scripts\activate-skills.bat --clear Essentials`

---

## Essentials 与 Core

### 🚀 “Essentials”起步技能包

_面向所有人。请最先安装这组技能。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable

- [`concise-planning`](../../skills/concise-planning/)：始终从计划开始。
- [`test-driven-development`](../../skills/test-driven-development/)：通过红-绿-重构循环构建功能与修复。
- [`lint-and-validate`](../../skills/lint-and-validate/)：自动保持代码整洁。
- [`systematic-debugging`](../../skills/systematic-debugging/)：基于证据而非猜测进行调试。
- [`git-pushing`](../../skills/git-pushing/)：安全地保存你的工作。


---

## 🎮 游戏开发

### 🎮 “独立游戏开发”技能包

_适合用 AI 助手构建游戏。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable

- [`game-development/game-design`](../../skills/game-development/game-design/)：机制与循环。
- [`game-development/2d-games`](../../skills/game-development/2d-games/)：精灵与物理。
- [`game-development/3d-games`](../../skills/game-development/3d-games/)：模型与着色器。
- [`unity-developer`](../../skills/unity-developer/)：Unity 6 LTS 开发。
- [`godot-gdscript-patterns`](../../skills/godot-gdscript-patterns/)：Godot 4 GDScript 模式。
- [`game-development/game-audio`](../../skills/game-development/game-audio/)：设计音效、音乐系统与自适应游戏音频。
- [`algorithmic-art`](../../skills/algorithmic-art/)：用代码生成资源。


---

## 🐍 后端与编程语言

### 🦀 “系统编程”技能包

_面向底层与性能关键代码。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable

- [`rust-pro`](../../skills/rust-pro/)：Rust 1.75+ 与异步模式。
- [`go-concurrency-patterns`](../../skills/go-concurrency-patterns/)：精通 Go 并发。
- [`golang-pro`](../../skills/golang-pro/)：Go 开发专长。
- [`memory-safety-patterns`](../../skills/memory-safety-patterns/)：内存安全编程。
- [`cpp-pro`](../../skills/cpp-pro/)：现代 C++ 开发。


---

## ⭐ 专项产品插件

### 🌐 “AAS Web App Builder”插件

_面向交付现代 Web 应用的前端与全栈开发者。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable

- [`frontend-developer`](../../skills/frontend-developer/)：构建生产级 React 与 Next.js 界面。
- [`frontend-design`](../../skills/frontend-design/)：应用成熟的 UI 布局与视觉设计模式。
- [`react-best-practices`](../../skills/react-best-practices/)：优化 React 性能与可维护性。
- [`nextjs-app-router-patterns`](../../skills/nextjs-app-router-patterns/)：安全地使用 Next.js App Router 模式。
- [`browser-automation`](../../skills/browser-automation/)：通过观测浏览器状态和有界检查验证用户旅程。
- [`tailwind-patterns`](../../skills/tailwind-patterns/)：用 Tailwind CSS 模式高效编写样式。
- [`shadcn`](../../skills/shadcn/)：用 shadcn/ui 构建精致界面。
- [`form-cro`](../../skills/form-cro/)：提升表单转化率与可用性。
- [`seo-audit`](../../skills/seo-audit/)：审计技术 SEO 与可发现性。
- [`ui-a11y`](../../skills/ui-a11y/)：审计 WCAG、对比度、焦点、标签、动效与语义化 HTML。
- [`build-ui`](../../skills/build-ui/)：依据具体需求说明和现有项目约定实现选定的 UI。
- [`ui-states`](../../skills/ui-states/)：设计加载、空态、错误与成功状态，并提供无障碍反馈。
- [`frontend-api-integration-patterns`](../../skills/frontend-api-integration-patterns/)：以明确的状态、校验和错误处理将客户端 UI 连接到 API。
- [`react-patterns`](../../skills/react-patterns/)：现代 React 模式与原则。
- [`nextjs-best-practices`](../../skills/nextjs-best-practices/)：Next.js App Router 模式。
- [`accessibility-compliance-accessibility-audit`](../../skills/accessibility-compliance-accessibility-audit/)：审计 WCAG 问题并制定具体整改方案。
- [`typescript-expert`](../../skills/typescript-expert/)：精通 TypeScript 与高级类型。
- [`javascript-pro`](../../skills/javascript-pro/)：使用 ES6+ 的现代 JavaScript。
- [`nodejs-best-practices`](../../skills/nodejs-best-practices/)：Node.js 开发原则。

### 🎨 “AAS 产品设计工作室”插件

_面向希望做出更丰富 UI、品牌、作品集与视觉产品工作的构建者。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable

- [`ui-ux-pro-max`](../../skills/ui-ux-pro-max/)：运用高级 UI/UX 推理与设计系统。
- [`high-end-visual-design`](../../skills/high-end-visual-design/)：提升高端界面的视觉质感。
- [`frontend-design`](../../skills/frontend-design/)：应用成熟的 UI 布局与视觉设计模式。
- [`mobile-design`](../../skills/mobile-design/)：设计移动优先的交互模式。
- [`3d-web-experience`](../../skills/3d-web-experience/)：打造沉浸式 Three.js 网页体验。
- [`canvas-design`](../../skills/canvas-design/)：生成视觉素材、海报与图表。
- [`scroll-experience`](../../skills/scroll-experience/)：设计滚动驱动的网页体验。
- [`interactive-portfolio`](../../skills/interactive-portfolio/)：创建引人入胜的交互式作品集。
- [`ui-a11y`](../../skills/ui-a11y/)：审计 WCAG、对比度、焦点、标签、动效与语义化 HTML。
- [`ui-review`](../../skills/ui-review/)：审查 UI 质量、可用性与产品契合度。
- [`write-design-md`](../../skills/write-design-md/)：在设计文档中记录视觉决策与可复用的界面规则。
- [`ui-from-screenshot`](../../skills/ui-from-screenshot/)：将提供的截图转换为界面，并明确标注假设。
- [`ui-states`](../../skills/ui-states/)：设计加载、空态、错误与成功状态，并提供无障碍反馈。
- [`accessibility-compliance-accessibility-audit`](../../skills/accessibility-compliance-accessibility-audit/)：审计 WCAG 问题并制定具体整改方案。
- [`content-creator`](../../skills/content-creator/)：SEO 优化的博客文章。
- [`copy-editing`](../../skills/copy-editing/)：打磨你的文字。
- [`algorithmic-art`](../../skills/algorithmic-art/)：代码生成的杰作。

### 🛡️ “AAS 安全工程师”插件

_面向经授权的安全测试、审计与加固团队。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable

- [`ethical-hacking-methodology`](../../skills/ethical-hacking-methodology/)：遵循经授权的渗透测试方法论。
- [`burp-suite-testing`](../../skills/burp-suite-testing/)：用 Burp Suite 工作流测试 Web 应用。
- [`top-web-vulnerabilities`](../../skills/top-web-vulnerabilities/)：覆盖与 OWASP 对齐的漏洞类别。
- [`api-security-testing`](../../skills/api-security-testing/)：测试 REST 与 GraphQL API 安全性。
- [`linux-privilege-escalation`](../../skills/linux-privilege-escalation/)：评估 Linux 提权路径。
- [`cloud-penetration-testing`](../../skills/cloud-penetration-testing/)：评估 AWS、Azure 与 GCP 环境。
- [`security-auditor`](../../skills/security-auditor/)：执行全面的安全审计。
- [`vulnerability-scanner`](../../skills/vulnerability-scanner/)：分析并验证漏洞发现。
- [`sast-configuration`](../../skills/sast-configuration/)：配置静态应用安全测试。
- [`web-security-testing`](../../skills/web-security-testing/)：以防御视角测试 Web 应用安全。
- [`threat-modeling-expert`](../../skills/threat-modeling-expert/)：在主动评估之前梳理信任边界、威胁与缓解措施。
- [`skill-security-audit`](../../skills/skill-security-audit/)：检查智能体技能指令与随附文件中的不安全权限或数据流。

### 🔐 “AAS 安全应用构建器”插件

_希望在构建功能的同时内嵌安全的应用开发者。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable

- [`api-security-best-practices`](../../skills/api-security-best-practices/)：从一开始就设计安全的 API。
- [`auth-implementation-patterns`](../../skills/auth-implementation-patterns/)：安全地实现认证、会话、JWT 与 OAuth2。
- [`backend-security-coder`](../../skills/backend-security-coder/)：应用安全的后端编码实践。
- [`frontend-security-coder`](../../skills/frontend-security-coder/)：防范 XSS 与客户端安全缺陷。
- [`cc-skill-security-review`](../../skills/cc-skill-security-review/)：用安全清单审查功能。
- [`pci-compliance`](../../skills/pci-compliance/)：处理支付安全与 PCI 合规要求。
- [`sast-configuration`](../../skills/sast-configuration/)：配置静态应用安全测试。
- [`secrets-management`](../../skills/secrets-management/)：以最小权限和轮换管理应用与 CI/CD 密钥。
- [`django-access-review`](../../skills/django-access-review/)：审查 Django 访问控制与授权行为。
- [`security-requirement-extraction`](../../skills/security-requirement-extraction/)：将已识别的威胁转化为可测试的安全需求。
- [`threat-modeling-expert`](../../skills/threat-modeling-expert/)：在主动评估之前梳理信任边界、威胁与缓解措施。
- [`dependency-management-deps-audit`](../../skills/dependency-management-deps-audit/)：审计依赖漏洞、许可证与供应链风险。

### 📄 “AAS 文档与演示”插件

_面向创建、编辑、转换与自动化办公文档的用户。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable

- [`office-productivity`](../../skills/office-productivity/)：协调文档、电子表格与幻灯片工作流。
- [`pdf-conversion-router`](../../skills/pdf-conversion-router/)：选择高保真 PDF 转换路线。
- [`google-docs-automation`](../../skills/google-docs-automation/)：自动化 Google Docs 的创建与更新。
- [`google-sheets-automation`](../../skills/google-sheets-automation/)：自动化 Google Sheets 的读写。
- [`google-slides-automation`](../../skills/google-slides-automation/)：自动化 Google Slides 的更新。
- [`doc-coauthoring`](../../skills/doc-coauthoring/)：通过起草与读者评审完善文档结构。
- [`copy-editing`](../../skills/copy-editing/)：编辑所提供的内容，确保清晰、一致且有依据。

### 📊 “AAS 数据分析与商业智能”插件

_面向处理产品分析、SQL、仪表盘与实验的运营、分析师与构建者。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable

- [`analytics-tracking`](../../skills/analytics-tracking/)：搭建可靠的产品分析。
- [`analytics-product`](../../skills/analytics-product/)：建模产品分析与产品指标。
- [`sql-pro`](../../skills/sql-pro/)：用现代 SQL 查询和建模数据。
- [`postgres-best-practices`](../../skills/postgres-best-practices/)：优化 Postgres 模式与查询。
- [`data-quality-frameworks`](../../skills/data-quality-frameworks/)：验证数据集假设、数据契约与分析转换。
- [`dbt-transformation-patterns`](../../skills/dbt-transformation-patterns/)：构建 dbt 转换管道。
- [`claude-d3js-skill`](../../skills/claude-d3js-skill/)：创建自定义 D3 可视化。
- [`kpi-dashboard-design`](../../skills/kpi-dashboard-design/)：设计面向决策的仪表盘。
- [`ab-test-setup`](../../skills/ab-test-setup/)：规划并验证实验。
- [`business-analyst`](../../skills/business-analyst/)：分析业务背景、需求与权衡。
- [`sql-optimization-patterns`](../../skills/sql-optimization-patterns/)：在不改变指标语义的前提下审查分析查询性能。
- [`data-storytelling`](../../skills/data-storytelling/)：结合背景、不确定性与清晰的可视化解释已验证的分析结论。
- [`database-architect`](../../skills/database-architect/)：从零开始设计数据库。
- [`startup-metrics-framework`](../../skills/startup-metrics-framework/)：SaaS 指标与单元经济模型。
- [`startup-financial-modeling`](../../skills/startup-financial-modeling/)：3-5 年财务预测。
- [`market-sizing-analysis`](../../skills/market-sizing-analysis/)：TAM/SAM/SOM 测算。

### 🤖 “AAS 智能体与 MCP 构建器”插件

_面向构建智能体应用、MCP 工具、RAG 系统与评估回路的开发者。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable

- [`ai-agents-architect`](../../skills/ai-agents-architect/)：设计自主 AI 智能体系统。
- [`agent-evaluation`](../../skills/agent-evaluation/)：评估智能体的可靠性与性能。
- [`mcp-builder`](../../skills/mcp-builder/)：为智能体创建 MCP 接口。
- [`mcp-tool-developer`](../../skills/mcp-tool-developer/)：构建 MCP 服务器与工具。
- [`llm-app-patterns`](../../skills/llm-app-patterns/)：使用生产级 LLM 应用模式。
- [`rag-engineer`](../../skills/rag-engineer/)：构建检索增强生成系统。
- [`langgraph`](../../skills/langgraph/)：实现带状态的智能体工作流。
- [`langfuse`](../../skills/langfuse/)：追踪、评估并监控 LLM 应用。
- [`context-window-management`](../../skills/context-window-management/)：有效管理长上下文。
- [`prompt-engineering`](../../skills/prompt-engineering/)：设计高效的提示词与 LLM 交互模式。
- [`skill-security-audit`](../../skills/skill-security-audit/)：检查智能体技能指令与随附文件中的不安全权限或数据流。
- [`agent-harness-fault-injection`](../../skills/agent-harness-fault-injection/)：通过受控故障场景演练有界的智能体失败。
- [`agent-evaluation-reporting`](../../skills/agent-evaluation-reporting/)：报告观测到的智能体结果、局限与复现证据。
- [`agent-memory-systems`](../../skills/agent-memory-systems/)：为智能体设计持久的短期与长期记忆。
- [`rag-implementation`](../../skills/rag-implementation/)：检索增强生成。
- [`prompt-caching`](../../skills/prompt-caching/)：LLM 提示词的缓存策略。
- [`llm-evaluation`](../../skills/llm-evaluation/)：通过自动化与人工评估衡量 LLM 质量。

### 🧪 “AAS QA 与测试自动化”插件

_面向编写、调试与稳定测试套件的工程师和 QA 团队。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable · 需手动设置

- [`test-driven-development`](../../skills/test-driven-development/)：使用红-绿-重构开发循环。
- [`systematic-debugging`](../../skills/systematic-debugging/)：将失败追溯到根因。
- [`browser-automation`](../../skills/browser-automation/)：自动化浏览器以进行测试与抓取。
- [`e2e-testing-patterns`](../../skills/e2e-testing-patterns/)：构建可靠的端到端测试套件。
- [`playwright-skill`](../../skills/playwright-skill/)：使用 Playwright 进行浏览器测试自动化。_（需手动设置）_
- [`webapp-testing`](../../skills/webapp-testing/)：用 Playwright 测试本地 Web 应用。
- [`k6-load-testing`](../../skills/k6-load-testing/)：运行负载与可扩展性测试。
- [`test-fixing`](../../skills/test-fixing/)：系统性地修复失败的测试。
- [`code-review-checklist`](../../skills/code-review-checklist/)：在评审中捕捉常见缺陷。
- [`screen-reader-testing`](../../skills/screen-reader-testing/)：以屏幕阅读器预期测试界面。
- [`testing-patterns`](../../skills/testing-patterns/)：编写隔离的单元测试并正确等待异步结果。
- [`api-contract-testing`](../../skills/api-contract-testing/)：测试提供方与消费方的运行时契约、无效夹具与版本兼容性。
- [`python-testing-patterns`](../../skills/python-testing-patterns/)：构建 Python 夹具、参数化用例与异步回归测试。
- [`ci-cd-and-automation`](../../skills/ci-cd-and-automation/)：在 CI/CD 中一致地运行自动化测试门禁。

### ☁️ “AAS DevOps 与云”插件

_面向交付基础设施、部署与运维工作流的团队。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable

- [`docker-expert`](../../skills/docker-expert/)：干净地构建和运维容器。
- [`aws-serverless`](../../skills/aws-serverless/)：在 AWS 上交付无服务器工作负载。
- [`kubernetes-architect`](../../skills/kubernetes-architect/)：设计 Kubernetes 与 GitOps 系统。
- [`terraform-specialist`](../../skills/terraform-specialist/)：以代码方式管理基础设施。
- [`github-actions-templates`](../../skills/github-actions-templates/)：使用生产级 GitHub Actions 模式。
- [`environment-setup-guide`](../../skills/environment-setup-guide/)：标准化团队环境。
- [`deployment-procedures`](../../skills/deployment-procedures/)：安全地发布变更。
- [`bash-linux`](../../skills/bash-linux/)：高效使用 Linux shell 工作流。
- [`incident-responder`](../../skills/incident-responder/)：以清晰的流程响应事故。
- [`devops-troubleshooter`](../../skills/devops-troubleshooter/)：诊断基础设施与部署问题。
- [`secrets-management`](../../skills/secrets-management/)：在不暴露密钥值的前提下规划最小权限的密钥存储、访问与轮换。
- [`ci-cd-and-automation`](../../skills/ci-cd-and-automation/)：构建带自动化质量门禁的 CI/CD 管道。
- [`azd-deployment`](../../skills/azd-deployment/)：用 Azure Developer CLI 工作流交付 Azure 应用。
- [`azure-functions`](../../skills/azure-functions/)：用 Azure Functions 构建无服务器工作负载。
- [`azure-ai-openai-dotnet`](../../skills/azure-ai-openai-dotnet/)：从 .NET 应用使用 Azure OpenAI。
- [`azure-search-documents-py`](../../skills/azure-search-documents-py/)：在 Python 中构建搜索、混合搜索与索引。
- [`azure-identity-py`](../../skills/azure-identity-py/)：在 Python 服务中处理 Azure 认证流程。
- [`azure-monitor-opentelemetry-ts`](../../skills/azure-monitor-opentelemetry-ts/)：从 TypeScript 应用添加遥测与链路追踪。


---

## 🧩 专项产品插件（下一波）

### 📈 “AAS 营销、SEO 与增长”插件

_面向创作内容、搭建 SEO 体系、做实验与邮件营销的创始人和增长团队。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable

- [`content-creator`](../../skills/content-creator/)：创作兼顾 SEO 的营销内容。
- [`seo-audit`](../../skills/seo-audit/)：审计技术 SEO 与可发现性。
- [`seo-fundamentals`](../../skills/seo-fundamentals/)：应用长效的 SEO 原则。
- [`seo-content-planner`](../../skills/seo-content-planner/)：规划 SEO 内容集群与日历。
- [`programmatic-seo`](../../skills/programmatic-seo/)：创建可扩展的 SEO 页面系统。
- [`analytics-tracking`](../../skills/analytics-tracking/)：搭建可靠的产品分析。
- [`ab-test-setup`](../../skills/ab-test-setup/)：规划并验证实验。
- [`email-sequence`](../../skills/email-sequence/)：撰写自动化邮件营销序列。
- [`copywriting`](../../skills/copywriting/)：撰写以转化为导向的文案。
- [`schema-markup`](../../skills/schema-markup/)：添加结构化数据以提升搜索可见性。
- [`product-marketing-context`](../../skills/product-marketing-context/)：为渠道工作捕获已核实的受众、产品与定位输入。
- [`copy-editing`](../../skills/copy-editing/)：编辑所提供的内容，确保清晰、一致且有依据。
- [`content-strategy`](../../skills/content-strategy/)：排定受众相关内容的优先级并制定编辑计划。
- [`seo-content-writer`](../../skills/seo-content-writer/)：产出对齐搜索意图的内容草稿。
- [`seo-structure-architect`](../../skills/seo-structure-architect/)：改进层级、内链与站点结构。
- [`seo-cannibalization-detector`](../../skills/seo-cannibalization-detector/)：找出争夺同一意图的相互重叠页面。
- [`seo-content-auditor`](../../skills/seo-content-auditor/)：审计现有内容的质量与优化缺口。

### ⚙️ “AAS 自动化构建器”插件

_面向跨工具、数据存储与沟通平台设计可靠自动化的团队。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable

- [`workflow-automation`](../../skills/workflow-automation/)：设计持久可靠的自动化工作流。
- [`mcp-builder`](../../skills/mcp-builder/)：为智能体创建 MCP 接口。
- [`make-automation`](../../skills/make-automation/)：构建 Make/Integromat 自动化。
- [`zapier-make-patterns`](../../skills/zapier-make-patterns/)：设计 Zapier 与 Make 自动化模式。
- [`airtable-automation`](../../skills/airtable-automation/)：自动化 Airtable 数据与视图。
- [`notion-automation`](../../skills/notion-automation/)：自动化 Notion 页面与数据库。
- [`slack-automation`](../../skills/slack-automation/)：自动化 Slack 工作流。
- [`googlesheets-automation`](../../skills/googlesheets-automation/)：自动化 Google Sheets 操作。
- [`github-automation`](../../skills/github-automation/)：自动化 GitHub issue 与仓库事务。
- [`n8n-workflow-patterns`](../../skills/n8n-workflow-patterns/)：为 Webhook、同步、定时与 AI 智能体工作流选择经过验证的架构。
- [`api-integration`](../../skills/api-integration/)：以明确的边界设计 API 适配器与经过鉴权的 Webhook 处理。
- [`api-rate-limit-handler`](../../skills/api-rate-limit-handler/)：实现可安全重放的有界重试，并遵循提供方的等待提示。
- [`browser-automation`](../../skills/browser-automation/)：当服务没有合适 API 时，用浏览器自动化完成工作流。
- [`hubspot-automation`](../../skills/hubspot-automation/)：自动化联系人、公司、交易与工单。
- [`sendgrid-automation`](../../skills/sendgrid-automation/)：自动化邮件发送、联系人与模板。
- [`zendesk-automation`](../../skills/zendesk-automation/)：自动化支持工单与回复工作流。
- [`google-calendar-automation`](../../skills/google-calendar-automation/)：安排日程事件并管理空闲时段。
- [`outlook-calendar-automation`](../../skills/outlook-calendar-automation/)：自动化 Outlook 会议与邀请。
- [`stripe-automation`](../../skills/stripe-automation/)：自动化计费、发票与订阅。
- [`shopify-automation`](../../skills/shopify-automation/)：自动化商品、订单、客户与库存。

### 📡 “AAS 可观测性与事件响应”插件

_面向监控系统、排查生产问题与撰写复盘的工程团队。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable

- [`observability-engineer`](../../skills/observability-engineer/)：设计监控与可观测性系统。
- [`observability-and-instrumentation`](../../skills/observability-and-instrumentation/)：为生产代码植入有用的日志、指标、链路与告警。
- [`distributed-tracing`](../../skills/distributed-tracing/)：跨服务追踪请求。
- [`slo-implementation`](../../skills/slo-implementation/)：定义并运营服务级别目标。
- [`grafana-dashboards`](../../skills/grafana-dashboards/)：创建实用的 Grafana 仪表盘。
- [`performance-engineer`](../../skills/performance-engineer/)：诊断并改进应用性能。
- [`incident-responder`](../../skills/incident-responder/)：以清晰的流程响应事故。
- [`devops-troubleshooter`](../../skills/devops-troubleshooter/)：诊断基础设施与部署问题。
- [`postmortem-writing`](../../skills/postmortem-writing/)：撰写清晰的无指责复盘报告。
- [`langfuse`](../../skills/langfuse/)：追踪、评估并监控 LLM 应用。
- [`on-call-handoff-patterns`](../../skills/on-call-handoff-patterns/)：起草基于证据的值班交接，明确责任人与未解决风险。
- [`ai-sre-incident-response`](../../skills/ai-sre-incident-response/)：在延迟、成本与回退约束下调查 AI 服务事故。

### 🐍 “AAS Python 开发”插件

_面向构建 API、服务与测试的 Python 开发者。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable

- [`python-pro`](../../skills/python-pro/)：编写现代、地道的 Python。
- [`python-patterns`](../../skills/python-patterns/)：应用 Python 架构与设计模式。
- [`fastapi-pro`](../../skills/fastapi-pro/)：构建高性能 FastAPI 服务。
- [`fastapi-templates`](../../skills/fastapi-templates/)：快速启动生产就绪的 FastAPI 项目。
- [`django-pro`](../../skills/django-pro/)：构建健壮的 Django 应用。
- [`python-testing-patterns`](../../skills/python-testing-patterns/)：用 pytest 模式测试 Python 代码。
- [`async-python-patterns`](../../skills/async-python-patterns/)：安全地使用 asyncio 与异步 Python。
- [`api-design-principles`](../../skills/api-design-principles/)：设计清晰且可维护的 API。
- [`pydantic-models-py`](../../skills/pydantic-models-py/)：为 Python API 设计 Pydantic 模型。
- [`openapi-spec-generation`](../../skills/openapi-spec-generation/)：生成并维护 OpenAPI 规范。
- [`api-security-best-practices`](../../skills/api-security-best-practices/)：在服务边界应用鉴权、校验与安全检查。
- [`sql-optimization-patterns`](../../skills/sql-optimization-patterns/)：在不改变指标语义的前提下审查分析查询性能。
- [`api-rate-limit-handler`](../../skills/api-rate-limit-handler/)：实现可安全重放的有界重试，并遵循提供方的等待提示。

### 📱 “AAS 移动应用构建器”插件

_面向交付 Expo、React Native、Flutter 与 iOS 应用的移动团队。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable

- [`mobile-developer`](../../skills/mobile-developer/)：构建跨平台移动应用。
- [`react-native-architecture`](../../skills/react-native-architecture/)：组织生产级 React Native 应用结构。
- [`expo-api-routes`](../../skills/expo-api-routes/)：构建 Expo Router API 路由。
- [`expo-dev-client`](../../skills/expo-dev-client/)：创建 Expo 开发客户端。
- [`expo-cicd-workflows`](../../skills/expo-cicd-workflows/)：自动化 Expo 构建与发布。
- [`expo-deployment`](../../skills/expo-deployment/)：部署并发布 Expo 应用。
- [`flutter-expert`](../../skills/flutter-expert/)：构建 Flutter 多平台应用。
- [`ios-developer`](../../skills/ios-developer/)：用 Swift 开发 iOS 应用。
- [`app-store-optimization`](../../skills/app-store-optimization/)：提升 App Store 与 Play Store 曝光度。
- [`multi-platform-apps-multi-platform`](../../skills/multi-platform-apps-multi-platform/)：规划并构建多平台应用体验。
- [`ios-screens`](../../skills/ios-screens/)：沿用现有导航与 UI 约定构建原生 iOS 屏幕。
- [`frontend-api-integration-patterns`](../../skills/frontend-api-integration-patterns/)：以明确的状态、校验和错误处理将客户端 UI 连接到 API。
- [`expo-tailwind-setup`](../../skills/expo-tailwind-setup/)：在 Expo 应用中配置 Tailwind 与 NativeWind。
- [`hig-foundations`](../../skills/hig-foundations/)：学习 Apple 人机界面指南的核心内容。
- [`hig-patterns`](../../skills/hig-patterns/)：正确应用 Apple 交互与 UX 模式。
- [`hig-components-layout`](../../skills/hig-components-layout/)：用好 Apple 布局与导航组件。
- [`hig-inputs`](../../skills/hig-inputs/)：为手势、键盘、Pencil、焦点与手柄进行设计。
- [`hig-components-system`](../../skills/hig-components-system/)：用好小组件、实时活动与系统界面层。
- [`hig-platforms`](../../skills/hig-platforms/)：让体验适配 Apple 各设备家族。


---

## 🔧 专项技能包

### 🎯 “架构与领域建模”插件

_面向系统设计与技术决策。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable

- [`senior-architect`](../../skills/senior-architect/)：全面的软件架构。
- [`architecture-patterns`](../../skills/architecture-patterns/)：Clean Architecture、DDD、六边形架构。
- [`microservices-patterns`](../../skills/microservices-patterns/)：微服务架构。
- [`event-sourcing-architect`](../../skills/event-sourcing-architect/)：事件溯源与 CQRS。
- [`architecture-decision-records`](../../skills/architecture-decision-records/)：记录技术决策。
- [`domain-driven-design`](../../skills/domain-driven-design/)：将 DDD 工作从战略建模一路推进到实现模式。
- [`ddd-strategic-design`](../../skills/ddd-strategic-design/)：子域、限界上下文与统一语言。
- [`ddd-context-mapping`](../../skills/ddd-context-mapping/)：跨上下文集成与防腐边界。
- [`ddd-tactical-patterns`](../../skills/ddd-tactical-patterns/)：聚合、值对象、仓储与领域事件。
- [`cqrs-implementation`](../../skills/cqrs-implementation/)：读写模型分离。
- [`event-store-design`](../../skills/event-store-design/)：事件持久化与重放架构。
- [`saga-orchestration`](../../skills/saga-orchestration/)：跨上下文的长事务协调。
- [`projection-patterns`](../../skills/projection-patterns/)：从事件流构建物化读模型。

### 💳 “支付与服务集成”插件

_面向变现、支付与商业工作流。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable

- [`stripe-integration`](../../skills/stripe-integration/)：构建稳健的结账、订阅与 webhook 流程。
- [`paypal-integration`](../../skills/paypal-integration/)：集成 PayPal 支付与相关流程。
- [`plaid-fintech`](../../skills/plaid-fintech/)：关联银行账户并处理 ACH 相关用例。
- [`hubspot-integration`](../../skills/hubspot-integration/)：将 CRM 数据接入产品与营收工作流。
- [`algolia-search`](../../skills/algolia-search/)：为商业体验添加搜索与发现能力。
- [`monetization`](../../skills/monetization/)：精心设计定价与变现系统。
- [`api-integration`](../../skills/api-integration/)：设计服务契约、webhook 与集成管道。
- [`twilio-communications`](../../skills/twilio-communications/)：短信、语音、WhatsApp。

### 🏢 “Odoo ERP”技能包

_面向围绕基于 Odoo 的业务系统进行构建或运营的团队。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable

- [`odoo-module-developer`](../../skills/odoo-module-developer/)：干净地创建自定义 Odoo 模块。
- [`odoo-orm-expert`](../../skills/odoo-orm-expert/)：高效运用 Odoo ORM 模式并兼顾性能。
- [`odoo-sales-crm-expert`](../../skills/odoo-sales-crm-expert/)：优化销售管线、线索与预测。
- [`odoo-ecommerce-configurator`](../../skills/odoo-ecommerce-configurator/)：配置店面、目录与订单流程。
- [`odoo-performance-tuner`](../../skills/odoo-performance-tuner/)：诊断并优化缓慢的 Odoo 实例。
- [`odoo-security-rules`](../../skills/odoo-security-rules/)：应用安全的访问控制与规则设计。
- [`odoo-docker-deployment`](../../skills/odoo-docker-deployment/)：在基于 Docker 的环境中部署并运行 Odoo。

### 🧩 “Makepad 构建器”技能包

_面向用 Makepad 生态构建重 UI 应用的团队。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable

- [`makepad-basics`](../../skills/makepad-basics/)：从 Makepad 基础概念与心智模型入手。
- [`makepad-layout`](../../skills/makepad-layout/)：处理尺寸、流式布局、对齐与布局组合。
- [`makepad-widgets`](../../skills/makepad-widgets/)：用 Makepad 组件构建界面。
- [`makepad-event-action`](../../skills/makepad-event-action/)：正确接好交互与事件处理。
- [`makepad-shaders`](../../skills/makepad-shaders/)：创建 GPU 驱动的视觉效果与自定义绘制。
- [`makepad-deployment`](../../skills/makepad-deployment/)：打包并发布 Makepad 项目。


---

## 🧰 维护者与 OSS

### 🛠️ “OSS 维护者”技能包

_用于在公开仓库中交付干净的改动。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable

- [`commit`](../../skills/commit/)：高质量的约定式提交。
- [`create-branch`](../../skills/create-branch/)：提交前先创建安全的话题分支。
- [`create-pr`](../../skills/create-pr/)：创建 PR，并附上便于评审的上下文。
- [`pr-writer`](../../skills/pr-writer/)：撰写并发起结构化的 pull request。
- [`requesting-code-review`](../../skills/requesting-code-review/)：发起有针对性、高信息量的评审请求。
- [`receiving-code-review`](../../skills/receiving-code-review/)：以严谨的技术标准落实反馈。
- [`changelog-automation`](../../skills/changelog-automation/)：保持发布说明与变更日志一致。
- [`git-advanced-workflows`](../../skills/git-advanced-workflows/)：rebase、cherry-pick、bisect、故障恢复。
- [`documentation-templates`](../../skills/documentation-templates/)：统一文档与交接的标准。
- [`finishing-a-development-branch`](../../skills/finishing-a-development-branch/)：以经过验证的集成、合并与清理选项收尾一个分支。

### 🧱 “技能作者”技能包

_用于创建并维护高质量的 SKILL.md 资产。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable

- [`skill-creator`](../../skills/skill-creator/)：设计高效的新技能。
- [`effective-agent-skills`](../../skills/effective-agent-skills/)：设计可移植的触发条件、渐进式披露与安全的技能工作流。
- [`writing-skills`](../../skills/writing-skills/)：提升技能说明的清晰度与结构。
- [`documentation-generation-doc-generate`](../../skills/documentation-generation-doc-generate/)：生成可维护的技术文档。
- [`lint-and-validate`](../../skills/lint-and-validate/)：在编辑后校验质量。
- [`verification-before-completion`](../../skills/verification-before-completion/)：在宣称完成前确认改动。


---

## ⭐ 专项产品插件

### ♿ “AAS 无障碍与包容性体验”插件

_面向正在改进无障碍用户体验的设计、前端、QA 与产品团队。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable · 需手动设置

- [`accesslint-audit`](../../skills/accesslint-audit/)：用 AccessLint 工作流审计无障碍问题。
- [`accesslint-scan`](../../skills/accesslint-scan/)：扫描界面中的无障碍回归。
- [`screen-reader-testing`](../../skills/screen-reader-testing/)：按屏幕阅读器预期测试界面。
- [`accesslint-diff`](../../skills/accesslint-diff/)：在 diff 中评审无障碍变更与回归。
- [`fixing-accessibility`](../../skills/fixing-accessibility/)：修复产品 UI 中的无障碍问题。
- [`ui-a11y`](../../skills/ui-a11y/)：审计 WCAG、对比度、焦点、标签、动效与语义化 HTML。
- [`webapp-testing`](../../skills/webapp-testing/)：在此工作流中使用 webapp-testing。
- [`playwright-skill`](../../skills/playwright-skill/)：在此工作流中使用 playwright-skill。_（需手动设置）_
- [`wcag-audit-patterns`](../../skills/wcag-audit-patterns/)：将无障碍发现映射到具体条款，并以人工与工具双重方式验证修复。
- [`ui-states`](../../skills/ui-states/)：设计加载、空态、错误与成功状态，并提供无障碍反馈。

### 🔌 “AAS 后端与 API 平台”插件

_面向设计 API、契约、认证、安全、负载测试与可观测性的后端与平台团队。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable

- [`api-design-principles`](../../skills/api-design-principles/)：设计清晰且易维护的 API。
- [`api-patterns`](../../skills/api-patterns/)：选择 REST、GraphQL、tRPC 及各类 API 模式。
- [`openapi-spec-generation`](../../skills/openapi-spec-generation/)：生成并维护 OpenAPI 规范。
- [`api-documentation`](../../skills/api-documentation/)：面向用户与维护者撰写 API 文档。
- [`api-endpoint-builder`](../../skills/api-endpoint-builder/)：以合理的边界构建 API 端点。
- [`auth-implementation-patterns`](../../skills/auth-implementation-patterns/)：安全实现认证、会话、JWT 与 OAuth2。
- [`api-security-best-practices`](../../skills/api-security-best-practices/)：应用安全的 API 设计实践。
- [`backend-architect`](../../skills/backend-architect/)：设计后端服务与平台边界架构。
- [`k6-load-testing`](../../skills/k6-load-testing/)：运行 API 与服务负载测试。
- [`observability-engineer`](../../skills/observability-engineer/)：设计监控与可观测性体系。
- [`api-contract-testing`](../../skills/api-contract-testing/)：测试提供方与消费方的运行时契约、无效夹具与版本兼容性。
- [`api-rate-limit-handler`](../../skills/api-rate-limit-handler/)：实现尊重提供方等待提示的可重放、有上限的重试。
- [`deprecation-and-migration`](../../skills/deprecation-and-migration/)：规划消费方迁移，并经验证地移除废弃的 API 行为。
- [`senior-fullstack`](../../skills/senior-fullstack/)：完整的全栈开发指南。
- [`frontend-developer`](../../skills/frontend-developer/)：React 19+ 与 Next.js 15+ 专长。
- [`backend-dev-guidelines`](../../skills/backend-dev-guidelines/)：Node.js/Express/TypeScript 模式。
- [`database-design`](../../skills/database-design/)：模式设计与 ORM 选型。
- [`stripe-integration`](../../skills/stripe-integration/)：支付与订阅。
- [`e2e-testing-patterns`](../../skills/e2e-testing-patterns/)：用可靠的 E2E 测试验证关键用户旅程。

### 💸 “AAS SaaS 发布与营收”插件

_面向发布、定价、变现、度量并改进 SaaS 产品的创始人与产品团队。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable

- [`saas-mvp-launcher`](../../skills/saas-mvp-launcher/)：以务实的产品流程上线 SaaS MVP。
- [`micro-saas-launcher`](../../skills/micro-saas-launcher/)：规划并交付 micro-SaaS 产品。
- [`pricing-strategy`](../../skills/pricing-strategy/)：设计定价与打包策略。
- [`monetization`](../../skills/monetization/)：精心设计变现系统。
- [`stripe-integration`](../../skills/stripe-integration/)：集成 Stripe 支付与订阅。
- [`analytics-product`](../../skills/analytics-product/)：建模产品分析与产品指标。
- [`launch-strategy`](../../skills/launch-strategy/)：规划产品发布与进入市场（go-to-market）的步骤。
- [`referral-program`](../../skills/referral-program/)：设计推荐与增长回路。
- [`email-sequence`](../../skills/email-sequence/)：撰写自动化的生命周期邮件活动。
- [`seo-audit`](../../skills/seo-audit/)：审计技术 SEO 与可发现性。
- [`usage-based-pricing`](../../skills/usage-based-pricing/)：以经验证的输入建模用量计量、单位经济与成本上限。
- [`onboarding-cro`](../../skills/onboarding-cro/)：在保留验证与同意控制的前提下评审激活旅程。
- [`product-marketing-context`](../../skills/product-marketing-context/)：捕获经验证的受众、产品与定位输入，供渠道工作使用。
- [`product-manager-toolkit`](../../skills/product-manager-toolkit/)：RICE 优先级排序、PRD 模板。
- [`competitive-landscape`](../../skills/competitive-landscape/)：竞品分析。
- [`competitor-alternatives`](../../skills/competitor-alternatives/)：创建对比页面。
- [`copywriting`](../../skills/copywriting/)：能带来转化的营销文案。

### 🧠 “AAS AI 产品与评估运维”插件

_面向定义、度量并改进 AI 功能的产品经理、创始人与 AI 产品团队。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable

- [`ai-wrapper-product`](../../skills/ai-wrapper-product/)：以更清晰的价值塑造 AI 套壳产品。
- [`agent-evaluation`](../../skills/agent-evaluation/)：评估智能体的可靠性与性能。
- [`langfuse`](../../skills/langfuse/)：追踪、评估并监控 LLM 应用。
- [`llm-app-patterns`](../../skills/llm-app-patterns/)：运用生产级 LLM 应用模式。
- [`context-window-management`](../../skills/context-window-management/)：高效管理长上下文。
- [`kpi-dashboard-design`](../../skills/kpi-dashboard-design/)：设计面向决策的仪表盘。
- [`analytics-product`](../../skills/analytics-product/)：建模产品分析与产品指标。
- [`product-manager`](../../skills/product-manager/)：运用产品管理的判断力与规划方法。
- [`ab-test-setup`](../../skills/ab-test-setup/)：规划并验证实验。
- [`hugging-face-evaluation`](../../skills/hugging-face-evaluation/)：用 Hugging Face 工作流评估 AI 模型与数据集。
- [`advanced-evaluation`](../../skills/advanced-evaluation/)：设计评审 rubric、位置对调与经人工校准的评估。
- [`skill-security-audit`](../../skills/skill-security-audit/)：检查智能体技能指令与随附文件中的不安全权限或数据流。
- [`agent-evaluation-reporting`](../../skills/agent-evaluation-reporting/)：报告观察到的智能体结果、局限性与复现证据。


---

## 🧩 专项产品插件（下一波）

### 🛠️ “AAS 数据工程平台”插件

_面向构建管道、数仓、转换、嵌入与 RAG 就绪数据基础的数据与 AI 平台团队。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable

- [`data-engineer`](../../skills/data-engineer/)：设计并运营数据管道。
- [`airflow-dag-patterns`](../../skills/airflow-dag-patterns/)：构建可维护的 Airflow DAG。
- [`dbt-transformation-patterns`](../../skills/dbt-transformation-patterns/)：构建 dbt 转换管道。
- [`postgres-best-practices`](../../skills/postgres-best-practices/)：优化 Postgres 模式与查询。
- [`database-architect`](../../skills/database-architect/)：设计稳健的数据库结构。
- [`vector-database-engineer`](../../skills/vector-database-engineer/)：设计向量数据库系统。
- [`embedding-strategies`](../../skills/embedding-strategies/)：选择并运用嵌入策略。
- [`rag-engineer`](../../skills/rag-engineer/)：构建检索增强生成（RAG）系统。
- [`sql-pro`](../../skills/sql-pro/)：用现代 SQL 查询与建模数据。
- [`data-quality-frameworks`](../../skills/data-quality-frameworks/)：实现数据契约、校验、dbt 测试与质量监控。
- [`warehouse`](../../skills/warehouse/)：针对粒度、隐私与溯源评审只读的数仓分析。

### 🧾 “AAS 隐私与合规工程”插件

_面向构建重视隐私且合规敏感的 SaaS、AI、金融与云系统的团队。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable

- [`privacy-by-design`](../../skills/privacy-by-design/)：应用隐私优先设计（privacy by design）原则。
- [`gdpr-data-handling`](../../skills/gdpr-data-handling/)：安全处理 GDPR 敏感数据。
- [`pci-compliance`](../../skills/pci-compliance/)：处理支付安全与 PCI 合规要求。
- [`fsi-compliance-checker`](../../skills/fsi-compliance-checker/)：检查金融服务合规要求。
- [`cc-skill-security-review`](../../skills/cc-skill-security-review/)：用安全清单评审功能。
- [`data-privacy-controls`](../../skills/data-privacy-controls/)：起草空白控制登记表，标注责任人与未决的策略决策。

### 🌍 “AAS 本地化与国际增长”插件

_面向跨语言与市场拓展站点和产品的增长、内容与产品团队。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable

- [`i18n-localization`](../../skills/i18n-localization/)：对产品界面进行国际化与本地化。
- [`seo-hreflang`](../../skills/seo-hreflang/)：实现 hreflang 与国际化 SEO 信号。
- [`seo-fundamentals`](../../skills/seo-fundamentals/)：应用长效的 SEO 原则。
- [`seo-content-planner`](../../skills/seo-content-planner/)：规划 SEO 内容集群与内容日历。
- [`seo-content-writer`](../../skills/seo-content-writer/)：撰写面向搜索的内容草稿。
- [`schema-markup`](../../skills/schema-markup/)：添加结构化数据以提升搜索可见性。
- [`content-creator`](../../skills/content-creator/)：创建兼顾 SEO 的营销内容。
- [`copywriting`](../../skills/copywriting/)：撰写以转化为目标的文案。
- [`analytics-tracking`](../../skills/analytics-tracking/)：搭建可靠的产品分析。
- [`apify-market-research`](../../skills/apify-market-research/)：用 Apify 工作流调研市场与竞品。
- [`copy-editing`](../../skills/copy-editing/)：编辑既有内容，确保清晰、一致且有依据的表述。
- [`seo-content-refresher`](../../skills/seo-content-refresher/)：在不虚构新鲜度信号的前提下刷新经验证的本地化表述。


---

## 🎨 设计

### 🎨 设计系统工作流与创意工具

_面向构建 UI 系统、字体、产品视频与原创 logo 的团队。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable

- [`design-how-build-design-system`](../../skills/design-how-build-design-system/)：从既有应用中提取语义 token 与可复用组件，检查行为与视觉一致性，并验证一条试点流程。
- [`design-how-component-docs`](../../skills/design-how-component-docs/)：基于实现、stories 与真实调用点撰写一份组件条目，涵盖状态、行为与使用约束。
- [`design-how-design-system-boss`](../../skills/design-how-design-system-boss/)：将整站 UI 一致性请求分流到设计系统构建或采纳审计，再验证一条代表性流程。
- [`design-how-make-font`](../../skills/design-how-make-font/)：让一款可修改的开源字体拟合汇总的参考测量值，再验证字形覆盖、间距与 Web 分发。
- [`design-how-make-logo`](../../skills/design-how-make-logo/)：从 brief 出发发展原创标志与字标方向，比较易读性与相似度，并准备一份经评审的素材包。
- [`design-how-make-motion`](../../skills/design-how-make-motion/)：把已批准的产品故事转化为一条短片动效视频，附带时间表、评审剪辑与量化导出检查。
- [`design-how-migrate-design-system`](../../skills/design-how-migrate-design-system/)：在保持路由行为与渲染不变的前提下，以有界分波方式用既有设计系统审计或替换遗留 UI。
- [`design-how-token-mapping`](../../skills/design-how-token-mapping/)：产出从硬编码样式到语义设计 token 的只读映射，标注精确、近似、模糊与缺失的匹配。
- [`design-how-ui-review`](../../skills/design-how-ui-review/)：评审已渲染的屏幕或流程，并以证据排序可复现的可用性、无障碍与响应式缺陷。


---

## 🛠️ 开发

### 🛠️ 本地推理、T3 Code、Effect 与 vgpu

_面向对本地模型做基准测试，或在兼容的 T3 Code、Effect 与 WebGPU 项目中开发的开发者。_

**插件状态**：Codex plugin-safe · Claude plugin-safe · Agent Plugins 1.0 portable

- [`effect-smol-ai-docs`](../../skills/effect-smol-ai-docs/)：更新 Effect AI 文档来源，并验证生成的 LLMS.md、示例与覆盖范围。
- [`effect-smol-bundle-analysis`](../../skills/effect-smol-bundle-analysis/)：跨修订版本比较 Effect 构建产物（bundle）夹具，识别经验证的字节与构成变化。
- [`effect-smol-changesets`](../../skills/effect-smol-changesets/)：审计 Effect 包变更对消费方可见的影响，并记录相应的 changeset 与迁移说明。
- [`effect-smol-ci-maintenance`](../../skills/effect-smol-ci-maintenance/)：逐任务盘点触发条件、修订、权限与产物信任，评审或更新 Effect GitHub Actions。
- [`effect-smol-dependency-maintenance`](../../skills/effect-smol-dependency-maintenance/)：跨 manifest、lockfile 与受影响的验证矩阵同步 Effect 工作区依赖变更。
- [`effect-smol-effect-development`](../../skills/effect-smol-effect-development/)：依据有针对性的仓库 API 指引与版本匹配的运行时或类型检查，实现或评审 Effect 集成。
- [`effect-smol-jsdocs`](../../skills/effect-smol-jsdocs/)：对照声明、实现、调用点与 doctest 证据撰写或评审 Effect 公共 JSDoc。
- [`effect-smol-migration-guidance`](../../skills/effect-smol-migration-guidance/)：使 Effect v3 到 v4 的迁移标注与生成的指引始终对齐经验证的公共 API 替代方案。
- [`effect-smol-package-development`](../../skills/effect-smol-package-development/)：创建或移动 Effect 工作区包，同时检查注册、导出、生成的 barrel 与打包内容。
- [`effect-smol-performance-analysis`](../../skills/effect-smol-performance-analysis/)：用匹配的夹具与可重复的测量，比较 Effect 运行时性能或 TypeScript 检查器开销。
- [`effect-smol-test-development`](../../skills/effect-smol-test-development/)：为 Effect 运行时行为与公共类型推断补充聚焦的 Vitest 与 Tstyche 覆盖。
- [`effect-smol-vendored-assets`](../../skills/effect-smol-vendored-assets/)：以固定来源、保留声明、确定性生成与经验证的消费方影响，刷新 Effect 内置（vendored）资源。
- [`sybil-glm53-offload-setup`](../../skills/sybil-glm53-offload-setup/)：在单台受支持的 Linux NVIDIA 主机上选择、验证 GLM-5.3-Flash EXL3 offload 模式并做基准测试。
- [`sybil-inference-optimisation`](../../skills/sybil-inference-optimisation/)：以受控比较、资源限制与质量门槛，对照实测上限对本地 LLM 服务做基准测试与调优。
- [`sybil-local-studio-contribution-triage`](../../skills/sybil-local-studio-contribution-triage/)：在任何经授权的审核操作之前，依据固定的 T3 Code 政策与不可篡改的提交证据评估 PR 是否合格。
- [`sybil-local-studio-test-t3-app`](../../skills/sybil-local-studio-test-t3-app/)：通过其 Browser 面板，针对隔离的 checkout 状态验证 T3 Code Web 或桌面流程。
- [`sybil-local-studio-test-t3-mobile`](../../skills/sybil-local-studio-test-t3-mobile/)：通过其 Device 面板、隔离后端以及返回的目标专属控件验证 T3 Code 原生客户端。
- [`vercel-vgpu`](../../skills/vercel-vgpu/)：使用已安装的 vgpu 包与版本匹配的文档构建并剖析 WGSL 着色器与 WebGPU pass。

## 📚 如何使用技能包

### 1）按当前目标选择

- 需要立刻交付一个功能：`Essentials` + 一个领域包（`Web Wizard`、`Python Pro`、`DevOps & Cloud`）。
- 需要可靠性与加固：添加 `QA & Testing` + `Security Developer`。
- 需要产品增长：添加 `Startup Founder` 或 `Marketing & Growth`。

### 2）从 3-5 个技能开始，而非 20 个

为你当前的里程碑挑选最小集合。只有遇到真实缺口时再扩展。

### 3）一致地调用技能

- **Claude Code**：安装一个技能包插件，或使用 `>> /skill-name help me...`
- **Codex CLI**：在支持 marketplace 的客户端中安装技能包插件，或使用 `Use skill-name...`
- **Agent Plugins 客户端**：按客户端专属的安装流程加载可移植的技能包目录
- **Cursor**：在聊天中输入 `@skill-name`
- **Gemini CLI**：`Use skill-name...`

### 4）建立你的个人精选清单

保留一份高频技能的小清单，并跨任务复用，以减少上下文切换。

## 🧩 推荐技能包组合

### 上线一个 SaaS MVP（2 周）

`Essentials` + `Full-Stack Developer` + `QA & Testing` + `Startup Founder`

### 加固现有生产应用

`Essentials` + `Security Developer` + `DevOps & Cloud` + `Observability & Monitoring`

### 构建 AI 产品

`Essentials` + `Agent Architect` + `LLM Application Developer` + `Data Engineering`

### 提升流量与转化

`Web Wizard` + `Marketing & Growth` + `Data & Analytics`

### 发布并维护开源项目

`Essentials` + `OSS Maintainer` + `Architecture & Design`

---

## 学习路径

### 初级 → 中级 → 高级

**Web 开发**：

1. 起步：`Essentials` → `Web Wizard`
2. 进阶：`Full-Stack Developer` → `Architecture & Design`
3. 精通：`Observability & Monitoring` → `Security Developer`

**AI/ML**：

1. 起步：`Essentials` → `Agent Architect`
2. 进阶：`LLM Application Developer` → `Data Engineering`
3. 精通：高级 RAG 与智能体编排

**安全**：

1. 起步：`Essentials` → `Security Developer`
2. 进阶：`Security Engineer` → 高级渗透测试
3. 精通：红队战术与威胁建模

**开源维护**：

1. 起步：`Essentials` → `OSS Maintainer`
2. 进阶：`Architecture & Design` → `QA & Testing`
3. 精通：`Skill Author` + 发布自动化工作流

---

## 参与贡献

发现某个技能应当被收入技能包？想创建一个新的技能包？[提交 issue](https://github.com/sickn33/agentic-awesome-skills/issues) 或提交 PR！

---

## 相关文档

- [入门指南](getting-started.md)
- [完整技能目录](../../CATALOG.md)
- [贡献指南](../../CONTRIBUTING.md)

---

_最后更新：2026 年 6 月 | 技能总数：3,913+ | 技能包总数：32_
