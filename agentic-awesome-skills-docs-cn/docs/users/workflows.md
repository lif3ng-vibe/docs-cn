# Antigravity 工作流

> 以更低摩擦编排多个技能的工作流操作手册。

> 请先阅读 [GitHub 安装指南](getting-started.md#不通过-npm-安装与更新)。对于下方的安装器命令，先[准备源码检出](getting-started.md#使用-github-检出中的安装器)。

## 什么是工作流？

工作流是一条有引导、按步骤执行的路径，把多个技能组合起来达成一个具体成果。

- **技能包**告诉你哪些技能与某个角色相关。
- **工作流**告诉你如何按顺序使用这些技能来完成一个真实目标。

如果说技能包是你的工具箱，那么工作流就是你的执行手册。

---

## 如何使用工作流

1. 挑一个与你当前目标匹配的工作流，并审阅其中列出的技能及其安装配置说明。
2. 只安装你选定的技能。例如，先用 `node "$AAS_SOURCE/tools/bin/install.js" --tag v22.0.0 --codex --skills concise-planning,verification-before-completion --dry-run` 预览一次 Codex 安装，检查目标位置与文件清单，然后去掉 `--dry-run` 重新执行以完成安装。把示例 ID 替换为你的选择；裸安装必须显式指定选择。
3. 按顺序执行各步骤，并在每一步调用所列技能。
4. 保留每一步的输出产物（计划、决策、测试、验证证据）。

需要更广的覆盖时，你可以把工作流与 [bundles.md](bundles.md) 中的技能包组合使用。

[从选择到使用的示例](../../README.md#from-selection-to-use)连接了本地 MCP（Model Context Protocol，MCP）发现、经审阅的确切 ID、可选的 Core 产物以及受支持的直接安装器预览。Core 计划仍然是待审阅的产物；直接安装器会在经授权的安装之前预览它自己的改动。

## 已收录的实战案例

- [Workbench 导入 QA](../examples/workflows/workbench-qa/README.md)：真实的 MCP 选择、23 项组件/解析器检查，以及一份一致的 CLI 计划。浏览器覆盖范围限制是明确写出的。
- [技能包读取安全评审](../examples/workflows/bundle-security/README.md)：划定了范围的信任边界、七项已执行的遏制/完整性检查，以及真实的选择/计划证据。

- [MCP 搜索合约评审](../examples/workflows/mcp-contract/README.md)：实际的
  Codex MCP 选择、七个技能构成的不可变计划、36 次已记录的调用和五项
  可复现的源码检查。本案例在既有「构建 AI 智能体系统」工作流的基础上展开。

每个案例都把已观测到的检查与未经测试的生产或模型性能声明区分开来。新案例必须保留其确切的输入修订版本与原始证据。

---

## 工作流：发布一个 SaaS MVP

构建并发布一个精简但有生产意识（production-minded）的 SaaS 产品。

**相关技能包**：`Essentials`、`Full-Stack Developer`、`QA & Testing`、`DevOps & Cloud`

### 前置条件

- 本地仓库与运行时已配置。
- 明确的用户问题与 MVP 范围。
- 已选定基础部署目标。

### 执行步骤

1. **界定范围**
   - **目标**：界定 MVP 边界与验收标准。
   - **技能**：[`@brainstorming`](../../skills/brainstorming/)、[`@concise-planning`](../../skills/concise-planning/)、[`@writing-plans`](../../skills/writing-plans/)
   - **提示词示例**：`Use @concise-planning to define milestones and acceptance criteria for my SaaS MVP.`

2. **构建后端与 API**
   - **目标**：实现核心实体、API 与认证基线。
   - **技能**：[`@backend-dev-guidelines`](../../skills/backend-dev-guidelines/)、[`@api-patterns`](../../skills/api-patterns/)、[`@database-design`](../../skills/database-design/)
   - **提示词示例**：`Use @backend-dev-guidelines to create APIs and services for the billing domain.`

3. **构建前端**
   - **目标**：以清晰的 UX 状态交付核心用户流程。
   - **技能**：[`@frontend-developer`](../../skills/frontend-developer/)、[`@react-patterns`](../../skills/react-patterns/)、[`@frontend-design`](../../skills/frontend-design/)
   - **提示词示例**：`Use @frontend-developer to implement onboarding, the empty state, and the initial dashboard.`

4. **测试与验证**
   - **目标**：在发布前覆盖关键用户旅程。
   - **技能**：[`@test-driven-development`](../../skills/test-driven-development/)、[`@browser-automation`](../../skills/browser-automation/)、`@go-playwright`（可选，Go 技术栈）
   - **提示词示例**：`Use @browser-automation to create E2E tests for the signup and checkout flows.`
   - **Go 说明**：如果 QA 项目与工具链使用 Go，优先选用 `@go-playwright`。

5. **安全发布**
   - **目标**：带着可观测性与回滚计划发布。
   - **技能**：[`@deployment-procedures`](../../skills/deployment-procedures/)、[`@observability-engineer`](../../skills/observability-engineer/)
   - **提示词示例**：`Use @deployment-procedures for a release checklist with rollback steps.`

---

## 工作流：Web 应用安全审计

从范围界定到整改验证，执行一次聚焦的安全评审。

**相关技能包**：`Security Engineer`、`Security Developer`、`Observability & Monitoring`

### 前置条件

- 已获得明确的测试授权。
- 已记录范围内的目标。
- 可获取日志与环境细节。

### 执行步骤

1. **界定范围与威胁模型**
   - **目标**：识别资产、信任边界与攻击路径。
   - **技能**：[`@ethical-hacking-methodology`](../../skills/ethical-hacking-methodology/)、[`@threat-modeling-expert`](../../skills/threat-modeling-expert/)、[`@attack-tree-construction`](../../skills/attack-tree-construction/)
   - **提示词示例**：`Use @threat-modeling-expert to map critical assets and trust boundaries for my web app.`

2. **审阅认证与访问控制**
   - **目标**：发现账号接管与授权缺陷。
   - **技能**：[`@broken-authentication`](../../skills/broken-authentication/)、[`@auth-implementation-patterns`](../../skills/auth-implementation-patterns/)、[`@idor-testing`](../../skills/idor-testing/)
   - **提示词示例**：`Use @idor-testing to verify unauthorized access on multitenant endpoints.`

3. **评估 API 与输入安全**
   - **目标**：揭示高影响的 API 与注入类漏洞。
   - **技能**：[`@api-security-best-practices`](../../skills/api-security-best-practices/)、[`@api-fuzzing-bug-bounty`](../../skills/api-fuzzing-bug-bounty/)、[`@top-web-vulnerabilities`](../../skills/top-web-vulnerabilities/)
   - **提示词示例**：`Use @api-security-best-practices to audit auth, billing, and admin endpoints.`

4. **加固与验证**
   - **目标**：把发现转化为修复，并验证缓解证据。
   - **技能**：[`@security-auditor`](../../skills/security-auditor/)、[`@sast-configuration`](../../skills/sast-configuration/)、[`@verification-before-completion`](../../skills/verification-before-completion/)
   - **提示词示例**：`Use @verification-before-completion to prove that the mitigations are effective.`

---

## 工作流：构建 AI 智能体系统

设计并交付一个具备可度量可靠性的生产级智能体。

**相关技能包**：`Agent Architect`、`LLM Application Developer`、`Data Engineering`

### 前置条件

- 有可度量结果的聚焦用例。
- 可访问模型提供商与可观测性工具。
- 具备初始数据集或知识语料。

### 执行步骤

1. **界定目标行为与 KPI**
   - **目标**：设定质量、延迟与失败阈值。
   - **技能**：[`@ai-agents-architect`](../../skills/ai-agents-architect/)、[`@agent-evaluation`](../../skills/agent-evaluation/)、[`@product-manager-toolkit`](../../skills/product-manager-toolkit/)
   - **提示词示例**：`Use @agent-evaluation to define benchmarks and success criteria for my agent.`

2. **设计检索与记忆**
   - **目标**：构建可靠的检索与上下文架构。
   - **技能**：[`@llm-app-patterns`](../../skills/llm-app-patterns/)、[`@rag-implementation`](../../skills/rag-implementation/)、[`@vector-database-engineer`](../../skills/vector-database-engineer/)
   - **提示词示例**：`Use @rag-implementation to design chunking, embedding, and retrieval pipelines.`

3. **实现编排**
   - **目标**：实现确定性的编排与工具边界。
   - **技能**：[`@langgraph`](../../skills/langgraph/)、[`@mcp-builder`](../../skills/mcp-builder/)、[`@workflow-automation`](../../skills/workflow-automation/)
   - **提示词示例**：`Use @langgraph to implement the agent graph with fallbacks and human-in-the-loop flows.`

4. **评估与迭代**
   - **目标**：用结构化循环改进薄弱点。
   - **技能**：[`@agent-evaluation`](../../skills/agent-evaluation/)、[`@langfuse`](../../skills/langfuse/)、[`@kaizen`](../../skills/kaizen/)
   - **提示词示例**：`Use @kaizen to prioritize fixes for the failure modes identified by testing.`

---

## 工作流：QA 与浏览器自动化

创建有韧性的浏览器自动化，在 CI 中获得确定性的执行。

**相关技能包**：`QA & Testing`、`Full-Stack Developer`

### 前置条件

- 具备测试环境与稳定的凭据。
- 已识别关键用户旅程。
- 具备 CI 流水线。

### 执行步骤

1. **准备测试策略**
   - **目标**：界定用户旅程、夹具与执行环境。
   - **技能**：[`@e2e-testing-patterns`](../../skills/e2e-testing-patterns/)、[`@test-driven-development`](../../skills/test-driven-development/)
   - **提示词示例**：`Use @e2e-testing-patterns to define a minimal but high-impact E2E suite.`

2. **实现浏览器测试**
   - **目标**：用稳定选择器构建健壮的测试覆盖。
   - **技能**：[`@browser-automation`](../../skills/browser-automation/)、`@go-playwright`（可选，Go 技术栈）
   - **提示词示例**：`Use @go-playwright to implement browser automation in a Go project.`

3. **分诊与加固**
   - **目标**：消除不稳定（flaky）行为，强制可重复性。
   - **技能**：[`@systematic-debugging`](../../skills/systematic-debugging/)、[`@test-fixing`](../../skills/test-fixing/)、[`@verification-before-completion`](../../skills/verification-before-completion/)
   - **提示词示例**：`Use @systematic-debugging to classify and resolve flaky behavior in CI.`

---

## 工作流：设计 DDD 核心域

连贯地为复杂领域建模，只在有充分理由之处实现战术与事件化模式。

**相关技能包**：`Architecture & Design`、`DDD & Evented Architecture`

### 前置条件

- 能接触到至少一位领域专家或产品负责人代理人。
- 可获取当前系统上下文与集成全景。
- 已就业务目标与关键领域成果达成一致。

### 执行步骤

1. **评估 DDD 适配度与范围**
   - **目标**：判断完整 DDD、部分 DDD 还是简单模块化架构更为合适。
   - **技能**：[`@domain-driven-design`](../../skills/domain-driven-design/)、[`@architecture-decision-records`](../../skills/architecture-decision-records/)
   - **提示词示例**：`Use @domain-driven-design to evaluate if full DDD is justified for our billing and fulfillment platform.`

2. **建立战略模型**
   - **目标**：界定子域、限界上下文与统一语言。
   - **技能**：[`@ddd-strategic-design`](../../skills/ddd-strategic-design/)
   - **提示词示例**：`Use @ddd-strategic-design to classify subdomains and propose bounded contexts with ownership.`

3. **映射上下文关系**
   - **目标**：界定上游/下游合约与防腐边界。
   - **技能**：[`@ddd-context-mapping`](../../skills/ddd-context-mapping/)
   - **提示词示例**：`Use @ddd-context-mapping to model Checkout, Billing, and Inventory interactions with clear contract ownership.`

4. **实现战术模型**
   - **目标**：用聚合、值对象与领域事件编码不变量。
   - **技能**：[`@ddd-tactical-patterns`](../../skills/ddd-tactical-patterns/)、[`@test-driven-development`](../../skills/test-driven-development/)
   - **提示词示例**：`Use @ddd-tactical-patterns to design aggregates and invariants for order lifecycle transitions.`

5. **有选择地采用事件化模式**
   - **目标**：只在复杂度与规模需要之处应用 CQRS、事件存储、投影与 Saga。
   - **技能**：[`@cqrs-implementation`](../../skills/cqrs-implementation/)、[`@event-store-design`](../../skills/event-store-design/)、[`@projection-patterns`](../../skills/projection-patterns/)、[`@saga-orchestration`](../../skills/saga-orchestration/)
   - **提示词示例**：`Use @cqrs-implementation and @projection-patterns to scale read-side reporting without compromising domain invariants.`

---

## 机器可读的工作流

面向工具链与自动化场景，工作流元数据见 [data/workflows.json](../../data/workflows.json)。
