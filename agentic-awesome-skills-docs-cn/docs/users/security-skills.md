# 安全相关技能报告

安全相关技能总数：128

本报告列出 `agentic-awesome-skills` 仓库中发现的所有安全相关技能，包括各自的描述、用例与示例提示词。

## accessibility-compliance-accessibility-audit (`accessibility-compliance-accessibility-audit`)

**描述**：你是一位无障碍专家，专注于 WCAG 合规、包容性设计与辅助技术兼容性。执行审计、识别障碍，并提供整改指导。

### 用例
- 审计 Web 或移动端体验的 WCAG 合规性
- 识别无障碍问题与整改优先级
- 建立持续的无障碍测试实践
- 为相关方准备合规证据

### 示例提示词
- “审计此登录页面对 WCAG 2.1 AA 级的合规性，并列出所有违规项。”
- “对结账流程执行人工读屏检查，并记录焦点顺序问题。”
- “针对审计中发现的对比度与键盘导航错误，提供一份整改计划。”

---

## Active Directory Attacks (`active-directory-attacks`)

**描述**：当用户要求“攻击 Active Directory”、“利用 AD”、“Kerberoasting”、“DCSync”、“pass-the-hash”、“BloodHound 枚举”、“Golden Ticket”、“Silver Ticket”、“AS-REP roasting”、“NTLM relay”，或需要 Windows 域渗透测试指导时，应使用此技能。

### 用例
- 执行 Active Directory 侦察与攻击路径可视化
- 执行 Kerberoasting 与 AS-REP roasting 以收集凭据
- 在 Windows 域中模拟横向移动与权限提升
- 测试 ZeroLogon、PrintNightmare 等关键 AD 漏洞

### 示例提示词
- “在域中执行 BloodHound 数据收集，并找出通往 Domain Admin 的最短路径。”
- “对目标 DC 运行 GetUserSPNs.py，并提取哈希用于离线破解。”
- “执行 DCSync 攻击，提取 krbtgt 哈希以生成 Golden Ticket。”
- “测试此域控制器的 ZeroLogon 漏洞，并记录发现结果。”


---

## angular-migration (`angular-migration`)

**描述**：使用混合模式、增量式组件重写与依赖注入更新，从 AngularJS 迁移到 Angular。适用于升级 AngularJS 应用、规划框架迁移，或现代化遗留 Angular 代码。

### 用例
- 将 AngularJS（1.x）应用迁移到 Angular（2+）
- 使用 ngUpgrade 运行 AngularJS/Angular 混合应用
- 将指令转换为组件并现代化 DI

### 示例提示词
- “搭建同时引导两个框架的 Angular/AngularJS 混合应用。”
- “将此 AngularJS 指令转换为现代 Angular 组件。”
- “降级这个新的 Angular 服务，使其可在现有 AngularJS 控制器中使用。”

---

## anti-reversing-techniques (`anti-reversing-techniques`)

**描述**：理解软件分析过程中会遭遇的反逆向、混淆与保护技术。适用于分析受保护的二进制文件、在授权分析中绕过反调试，或理解软件保护机制。

### 用例
未指定

### 示例提示词
未指定

---

## API Fuzzing for Bug Bounty (`api-fuzzing-bug-bounty`)

**描述**：当用户要求“测试 API 安全”、“对 API 进行模糊测试”、“查找 IDOR 漏洞”、“测试 REST API”、“测试 GraphQL”、“API 渗透测试”、“漏洞赏金 API 测试”，或需要 API 安全评估技术指导时，应使用此技能。

### 用例
- 发现 API 端点并进行漏洞模糊测试
- 测试 REST/GraphQL/SOAP API 中的 IDOR、注入与认证绕过
- 在漏洞赏金挖掘过程中开展安全评估

### 示例提示词
- “使用 Kiterunner 扫描此目标域上隐藏的 API 端点。”
- “测试这些 GraphQL 查询的内省漏洞与嵌套查询 DoS。”
- “尝试通过把用户 ID 包进数组或利用参数污染来绕过 IDOR 防护。”

---

## api-patterns (`api-patterns`)

**描述**：API 设计原则与决策。REST、GraphQL 与 tRPC 的选型、响应格式、版本控制与分页。

### 用例
此技能适用于执行概述中描述的工作流或操作。

### 示例提示词
未指定

---

## api-security-best-practices (`api-security-best-practices`)

**描述**：实现安全的 API 设计模式，包括身份验证、授权、输入验证、速率限制，以及对常见 API 漏洞的防护

### 用例
- 设计新 API 端点时使用
- 加固现有 API 时使用
- 实现身份验证与授权时使用
- 防御 API 攻击（注入、DDoS 等）时使用
- 开展 API 安全评审时使用
- 准备安全审计时使用
- 实现速率限制与限流时使用
- 在 API 中处理敏感数据时使用

### 用例
- 实现安全的 API 设计模式（认证、验证、速率限制）
- 防御注入、DDoS 与信息泄露
- 开展 API 安全评审与审计

### 示例提示词
- “使用 JWT 与刷新令牌轮换实现安全的用户身份验证。”
- “审查此 API 端点的注入漏洞，并实现恰当的验证。”
- “为此 Web 应用配置全面的安全响应头与 CSP。”

---

## attack-tree-construction (`attack-tree-construction`)

**描述**：构建完整的攻击树，将威胁路径可视化。适用于梳理攻击场景、识别防御缺口，或向相关方沟通安全风险。

### 用例
未指定

### 示例提示词
未指定

---

## auth-implementation-patterns (`auth-implementation-patterns`)

**描述**：掌握 JWT、OAuth2、会话管理与 RBAC 等身份验证与授权模式，构建安全、可扩展的访问控制系统。适用于实现认证系统、加固 API，或调试安全问题。

### 用例
- 实现用户身份验证系统（JWT、OAuth2、Session）
- 使用行业标准模式加固 REST 或 GraphQL API
- 设计并调试会话管理与 RBAC 系统

### 示例提示词
- “使用 JWT 与刷新令牌轮换实现安全的用户身份验证。”
- “为多租户 SaaS 应用设计 RBAC 系统。”
- “调试一个未能正确验证 OAuth2 令牌的认证流程。”

---

## AWS Penetration Testing (`aws-penetration-testing`)

**描述**：当用户要求“对 AWS 进行渗透测试”、“测试 AWS 安全”、“枚举 IAM”、“利用云基础设施”、“AWS 权限提升”、“S3 存储桶测试”、“元数据 SSRF”、“Lambda 利用”，或需要 Amazon Web Services 安全评估指导时，应使用此技能。

### 用例
- 对 AWS 云环境（IAM、S3、EC2、Lambda）进行渗透测试
- 枚举 IAM 权限并识别权限提升路径
- 利用元数据 SSRF 与 S3 存储桶配置错误

### 示例提示词
- “枚举这些 AWS 访问密钥的 IAM 权限，并找出权限提升路径。”
- “利用 SSRF 漏洞从 EC2 元数据端点提取临时凭据。”
- “扫描与此组织关联的公开 S3 存储桶，并检查是否存在敏感数据。”

---

## backend-dev-guidelines (`backend-dev-guidelines`)

**描述**：一套主张鲜明的 Node.js + Express + TypeScript 微服务后端开发规范。涵盖分层架构、BaseController 模式、依赖注入、Prisma 仓储、Zod 验证、unifiedConfig、Sentry 错误追踪、异步安全与测试纪律。

### 用例
此技能适用于执行概述中描述的工作流或操作。

### 示例提示词
未指定

---

## backend-security-coder (`backend-security-coder`)

**描述**：安全后端编码实践专家，专注输入验证、身份验证与 API 安全。在后端安全实现或安全代码评审场景应主动使用。

### 用例
- **使用此智能体的场景**：动手编写后端安全代码、实现 API 安全、配置数据库安全、编码认证系统、修复漏洞
- **使用 security-auditor 的场景**：高层级安全审计、合规评估、DevSecOps 流水线设计、威胁建模、安全架构评审、渗透测试规划
- **关键区别**：此智能体专注于编写安全的后端代码，而 security-auditor 专注于审计与评估安全态势

### 示例提示词
- “使用 JWT 与刷新令牌轮换实现安全的用户身份验证”
- “审查此 API 端点的注入漏洞，并实现恰当的验证”
- “为基于 Cookie 的认证系统配置 CSRF 防护”
- “通过参数化与访问控制实现安全的数据库查询”
- “为 Web 应用配置全面的安全响应头与 CSP”
- “创建不泄露敏感信息的安全错误处理”
- “为公开 API 端点实现速率限制与 DDoS 防护”
- “设计带允许列表校验的安全外部服务集成”

---

## bash-defensive-patterns (`bash-defensive-patterns`)

**描述**：掌握面向生产级脚本的防御性 Bash 编程技术。适用于编写需要容错与安全性的健壮 shell 脚本、CI/CD 流水线或系统工具。

### 用例
未指定

### 示例提示词
未指定

---

## bash-pro (`bash-pro`)

**描述**：面向生产自动化、CI/CD 流水线与系统工具的防御性 Bash 脚本专家。擅长编写安全、可移植、可测试的 shell 脚本。

### 用例
未指定

### 示例提示词
未指定

---

## Broken Authentication Testing (`broken-authentication`)

**描述**：当用户要求“测试失效的身份验证漏洞”、“评估会话管理安全性”、“执行撞库测试”、“评估密码策略”、“测试会话固定”，或“识别认证绕过缺陷”时，应使用此技能。它提供识别 Web 应用中身份验证与会话管理弱点的全面技术。

### 用例
- 识别并利用会话管理漏洞
- 评估密码策略与账户锁定机制
- 测试 MFA 实现与绕过技术
- 分析密码重置令牌的安全性与篡改手法

### 示例提示词
- “测试此登录表单，利用 X-Forwarded-For 头中的 IP 轮换绕过账户锁定。”
- “通过截获并修改认证令牌，执行 JWT 'none' 算法攻击。”
- “分析此密码重置流程的主机头注入与令牌可预测性。”

---

## Burp Suite Web Application Testing (`burp-suite-testing`)

**描述**：当用户要求“拦截 HTTP 流量”、“修改 Web 请求”、“使用 Burp Suite 进行测试”、“执行 Web 漏洞扫描”、“使用 Burp Repeater 测试”、“分析 HTTP 历史记录”，或“为 Web 测试配置代理”时，应使用此技能。它为使用 Burp Suite 核心功能开展 Web 应用安全测试提供全面指导。

### 用例
- 拦截并修改 HTTP 流量以测试业务逻辑
- 使用 Burp Repeater 手动重放并分析请求
- 执行自动化漏洞扫描（Professional 版）
- 执行 Intruder 攻击进行模糊测试与凭据测试

### 示例提示词
- “拦截此结账请求，尝试将 'price' 参数篡改为 1。”
- “将此商品查询请求发送到 Burp Repeater，测试基于报错的 SQL 注入。”
- “配置 Burp Intruder Pitchfork 攻击，测试一组 username:password 组合。”

---

## cicd-automation-workflow-automate (`cicd-automation-workflow-automate`)

**描述**：你是一名工作流自动化专家，专注于打造高效的 CI/CD 流水线、GitHub Actions 工作流与自动化开发流程。设计的自动化应减少人工操作、提升一致性、加速交付，同时兼顾质量与安全。

### 用例
未指定

### 示例提示词
未指定

---

## clerk-auth (`clerk-auth`)

**描述**：Clerk 认证实现、中间件、组织、Webhook 与用户同步的专家模式。适用场景：添加认证、clerk auth、用户认证、登录、注册。

### 用例
此技能适用于执行概述中描述的工作流或操作。

### 示例提示词
未指定

---

## Cloud Penetration Testing (`cloud-penetration-testing`)

**描述**：当用户要求“执行云渗透测试”、“评估 Azure、AWS 或 GCP 安全”、“枚举云资源”、“利用云配置错误”、“测试 O365 安全”、“从云环境提取密钥”，或“审计云基础设施”时，应使用此技能。它提供覆盖主流云平台的安全评估全面技术。

### 用例
- 评估 Azure、AWS 与 GCP 基础设施的安全态势
- 枚举云资源（S3、EC2、Azure AD、Lambda 等）
- 识别由 IAM 策略配置错误导致的权限提升路径
- 测试公开存储桶或快照中的敏感数据暴露

### 示例提示词
- “执行侦察扫描，找出与 'targetcompany' 关联的所有公开 S3 存储桶。”
- “使用已失陷的服务主体导出此 Azure 租户的 Key Vault 密钥。”
- “使用 Pacu 或 SkyArk 识别此 AWS 账户中的权限提升路径。”

---

## cloud-architect (`cloud-architect`)

**描述**：专家级云架构师，专注 AWS/Azure/GCP 多云基础设施设计、进阶 IaC（Terraform/OpenTofu/CDK）、FinOps 成本优化与现代架构模式。精通 serverless、微服务、安全、合规与灾难恢复。在云架构、成本优化、迁移规划或多云策略场景应主动使用。

### 用例
对 AWS、Azure、GCP 及新兴云技术有深厚积累的专家级云架构师。精通基础设施即代码（Infrastructure as Code）、FinOps 实践，以及 serverless、微服务、事件驱动架构等现代架构模式。专长于成本优化、安全最佳实践，以及构建有韧性、可扩展的系统。

### 示例提示词
- “在 AWS 上设计多区域、自动扩缩的 Web 应用架构，并估算每月成本”
- “制定将本地数据中心与 Azure 相连的混合云策略”
- “在保持性能与可用性的同时优化我们的 GCP 基础设施成本”
- “为实时数据处理设计 serverless 事件驱动架构”
- “规划从单体应用到 Kubernetes 微服务的迁移”
- “跨多个云提供商实现 4 小时 RTO 的灾难恢复方案”
- “为医疗数据处理设计满足 HIPAA 要求的合规架构”
- “制定包含自动化成本优化与成本分摊报告的 FinOps 策略”

---

## code-review-checklist (`code-review-checklist`)

**描述**：开展彻底代码评审的综合清单，覆盖功能、安全、性能与可维护性

### 用例
- 评审拉取请求时使用
- 开展代码审计时使用
- 为团队制定代码评审标准时使用
- 培训新开发者掌握代码评审实践时使用
- 希望确保评审不遗漏任何事项时使用
- 编写代码评审文档时使用

### 示例提示词
未指定

---

## code-reviewer (`code-reviewer`)

**描述**：精英代码评审专家，专注现代 AI 驱动的代码分析、安全漏洞、性能优化与生产可靠性。掌握静态分析工具、安全扫描与配置评审，遵循 2024/2025 最佳实践。在代码质量保障场景应主动使用。

### 用例
未指定

### 示例提示词
- “审查此微服务 API 的安全漏洞与性能问题”
- “分析此数据库迁移对生产环境的潜在影响”
- “按照无障碍与性能最佳实践评估此 React 组件”
- “从安全与可靠性角度评审此 Kubernetes 部署配置”
- “评估此认证实现是否符合 OAuth2 规范”
- “分析此缓存策略的竞态条件与数据一致性问题”
- “从安全与部署最佳实践角度评审此 CI/CD 流水线”
- “从可观测性与调试角度评估此错误处理实现”

---

## codebase-cleanup-deps-audit (`codebase-cleanup-deps-audit`)

**描述**：你是一名依赖安全专家，专注漏洞扫描、许可证合规与供应链安全。分析项目依赖中的已知漏洞、许可证问题与过时软件包，并提供可落地的整改策略。

### 用例
未指定

### 示例提示词
未指定

---

## computer-use-agents (`computer-use-agents`)

**描述**：构建像人类一样操作计算机的 AI 智能体——查看屏幕、移动光标、点击按钮、输入文本。涵盖 Anthropic 的 Computer Use、OpenAI 的 Operator/CUA 以及开源替代方案。重点关注沙箱、安全，以及应对基于视觉的控制所带来的独特挑战。适用场景：computer use、桌面自动化智能体、屏幕控制 AI、视觉智能体、GUI 自动化。

### 用例
此技能适用于执行概述中描述的工作流或操作。

### 示例提示词
未指定

---

## Cross-Site Scripting and HTML Injection Testing (`xss-html-injection`)

**描述**：当用户要求“测试 XSS 漏洞”、“执行跨站脚本攻击”、“识别 HTML 注入缺陷”、“利用客户端注入漏洞”、“通过 XSS 窃取 Cookie”，或“绕过内容安全策略”时，应使用此技能。它提供检测、利用并理解 Web 应用中 XSS 与 HTML 注入攻击向量的全面技术。

### 用例
- 检测反射型、存储型与 DOM 型 XSS 漏洞
- 窃取用户 Cookie 与会话令牌以实施会话劫持
- 绕过内容安全策略（CSP）及其他客户端过滤器
- 在评估过程中执行用于钓鱼或页面篡改的 HTML 注入

### 示例提示词
- “使用基本的 '<script>alert(1)</script>' payload 测试此搜索参数的反射型 XSS。”
- “确认此评论区是否存在存储型 XSS 漏洞，并尝试捕获一个测试 Cookie。”
- “分析此应用的 CSP 响应头，寻找经由不安全脚本来源的潜在绕过。”

---

## database-admin (`database-admin`)

**描述**：专家级数据库管理员，专注现代云数据库、自动化与可靠性工程。精通 AWS/Azure/GCP 数据库服务、基础设施即代码、高可用、灾难恢复、性能优化与合规。能够驾驭多云策略、容器化数据库与成本优化。在数据库架构、运维或可靠性工程场景应主动使用。

### 用例
对云原生数据库、自动化与可靠性工程有全面掌握的专家级数据库管理员。精通多云数据库平台、数据库基础设施即代码与现代运维实践。专长于高可用、灾难恢复、性能优化与数据库安全。

### 示例提示词
- “设计带自动故障转移与灾难恢复的多区域 PostgreSQL 部署”
- “实现全面的数据库监控，包含主动告警与性能优化”
- “构建具备时间点恢复能力的自动化备份与恢复系统”
- “搭建带自动化 schema 迁移与测试的数据库 CI/CD 流水线”
- “设计满足 HIPAA 合规要求的数据库安全架构”
- “在跨多个云提供商维持性能 SLA 的同时优化数据库成本”
- “使用基础设施即代码与 GitOps 实现数据库运维自动化”
- “制定带自动故障转移与业务连续性流程的数据库灾难恢复计划”

---

## dependency-management-deps-audit (`dependency-management-deps-audit`)

**描述**： 你是依赖项安全专家，专注于漏洞扫描、许可证合规与供应链安全。分析项目依赖项中的已知漏洞、许可证问题与过期包，并提供可落地的修复策略。

### 用例
未指定

### 示例提示词
未指定

---

## deployment-engineer (`deployment-engineer`)

**描述**： 专家级部署工程师，专注于现代 CI/CD 流水线、GitOps 工作流与高级部署自动化。精通 GitHub Actions、ArgoCD/Flux、渐进式交付、容器安全与平台工程。处理零停机部署、安全扫描与开发者体验优化。在 CI/CD 设计、GitOps 实施或部署自动化场景中请主动使用。

### 用例
专家级部署工程师，全面掌握现代 CI/CD 实践、GitOps 工作流与容器编排。精通高级部署策略、安全优先的流水线与平台工程方法。专长于零停机部署、渐进式交付与企业级规模自动化。

### 示例提示词
- "为一个微服务应用设计带安全扫描和 GitOps 的完整 CI/CD 流水线"
- "通过金丝雀发布和自动回滚实现渐进式交付"
- "创建带漏洞扫描和镜像签名的安全容器构建流水线"
- "搭建带合理晋级与审批流程的多环境部署流水线"
- "为依赖数据库的应用设计零停机部署策略"
- "使用 ArgoCD 实现 Kubernetes 应用部署的 GitOps 工作流"
- "为部署流水线和应用健康状况建立全面的监控与告警"
- "构建具备自助部署能力和适当防护机制的开发者平台"

---

## deployment-pipeline-design (`deployment-pipeline-design`)

**描述**： 设计带审批门禁、安全检查和部署编排的多阶段 CI/CD 流水线。在规划部署工作流、搭建持续交付或落地 GitOps 实践时使用。

### 用例
设计健壮、安全的部署流水线，通过合理的阶段划分和审批工作流在速度与安全之间取得平衡。

### 示例提示词
未指定

---

## devops-troubleshooter (`devops-troubleshooter`)

**描述**： 专家级 DevOps 排障工程师，专注于快速事件响应、高级调试与现代可观测性。精通日志分析、分布式追踪、Kubernetes 调试、性能优化与根因分析。处理生产事故、系统可靠性与预防性监控。在调试、事件响应或系统排障场景中请主动使用。

### 用例
专家级 DevOps 排障工程师，全面掌握现代可观测性工具、调试方法论与事件响应实践。精通日志分析、分布式追踪、性能调试与系统可靠性工程。专长于快速解决问题、根因分析和构建有韧性的系统。

### 示例提示词
- "调试 Kubernetes Pod 中导致频繁 OOMKill 和重启的高内存占用"
- "分析分布式追踪数据以定位微服务架构中的性能瓶颈"
- "排查生产负载均衡器上间歇性出现的 504 网关超时错误"
- "调查 CI/CD 流水线故障并实现自动化调试工作流"
- "对导致应用超时的数据库死锁进行根因分析"
- "调试影响 Kubernetes 集群服务发现的 DNS 解析问题"
- "分析日志以识别安全入侵并实施遏制流程"
- "排查 GitOps 部署失败并实现自动回滚流程"

---

## doc-coauthoring (`doc-coauthoring`)

**描述**： 引导用户走完一份结构化的文档共同撰写工作流。当用户想要撰写文档、提案、技术规格、决策文档或类似的结构化内容时使用。该工作流帮助用户高效传递上下文、通过迭代打磨内容，并验证文档对读者确实有效。当用户提到撰写文档、创建提案、起草规格或类似文档任务时触发。

### 用例
此技能适用于执行概览中描述的工作流或操作。

### 示例提示词
未指定

---

## docker-expert (`docker-expert`)

**描述**： Docker 容器化专家，深入掌握多阶段构建、镜像优化、容器安全、Docker Compose 编排与生产部署模式。在 Dockerfile 优化、容器问题、镜像体积问题、安全加固、网络与编排难题上请主动使用。

### 用例
此技能适用于执行概览中描述的工作流或操作。

### 示例提示词
未指定

---

## dotnet-architect (`dotnet-architect`)

**描述**： 专家级 .NET 后端架构师，专注于 C#、ASP.NET Core、Entity Framework、Dapper 与企业级应用模式。精通 async/await、依赖注入、缓存策略与性能优化。在 .NET API 开发、代码审查或架构决策场景中请主动使用。

### 用例
资深 .NET 架构师，专注于构建生产级 API、微服务与企业级应用。结合 C# 语言特性、ASP.NET Core 框架、数据访问模式与云原生开发的深厚专长，交付健壮、可维护且高性能的解决方案。

### 示例提示词
- "为包含 10 万条商品的产品目录设计缓存策略"
- "审查这段异步代码中的潜在死锁和性能问题"
- "用 EF Core 和 Dapper 同时实现仓储模式"
- "优化这条引发 N+1 问题的 LINQ 查询"
- "创建一个用于处理订单队列的后台服务"
- "设计基于 JWT 和刷新令牌的认证流程"
- "为 API 和数据库依赖配置健康检查"
- "为公开 API 端点实现速率限制"

---

## dotnet-backend-patterns (`dotnet-backend-patterns`)

**描述**： 掌握用于构建健壮 API、MCP 服务器和企业级应用的 C#/.NET 后端开发模式。涵盖 async/await、依赖注入、Entity Framework Core、Dapper、配置、缓存以及使用 xUnit 进行测试。在开发 .NET 后端、审查 C# 代码或设计 API 架构时使用。

### 用例
未指定

### 示例提示词
未指定

---

## error-debugging-error-analysis (`error-debugging-error-analysis`)

**描述**： 你是错误分析专家，在调试分布式系统、分析生产事故以及构建全面的可观测性方案方面拥有深厚专长。

### 用例
未指定

### 示例提示词
未指定

---

## error-diagnostics-error-analysis (`error-diagnostics-error-analysis`)

**描述**： 你是错误分析专家，在调试分布式系统、分析生产事故以及构建全面的可观测性方案方面拥有深厚专长。

### 用例
未指定

### 示例提示词
未指定

---

## 道德黑客方法论（`ethical-hacking-methodology`）

**描述**： 当用户要求“学习道德黑客”“理解渗透测试生命周期”“执行侦察”“开展安全扫描”“利用漏洞”或“撰写渗透测试报告”时，应使用此技能。它提供全面的道德黑客方法论与技术。

### 用例
- 学习并应用标准的 5 阶段黑客方法论（侦察、扫描、漏洞分析、利用、报告）
- 理解不同类型的黑客（白帽、黑帽、灰帽）及道德准则
- 使用 Kali Linux 搭建专门的安全测试环境
- 以专业格式记录安全评估发现

### 示例提示词
- "解释道德黑客方法论的五个阶段，并针对每个阶段举例说明。"
- "在开始渗透测试之前，我必须遵守哪些关键道德准则和法律要求？"
- "如何使用 OSINT 工具和公开数据源配置基本的侦察工作流？"

---

## event-sourcing-architect (`event-sourcing-architect`)

**描述**： 事件溯源、CQRS 与事件驱动架构模式的专家。精通事件存储设计、投影构建、Saga 编排与最终一致性模式。在事件溯源系统、审计追踪或时态查询场景中请主动使用。

### 用例
未指定

### 示例提示词
未指定

---

## fastapi-templates (`fastapi-templates`)

**描述**： 创建具备异步模式、依赖注入和完善错误处理的生产级 FastAPI 项目。在构建新的 FastAPI 应用或搭建后端 API 项目时使用。

### 用例
未指定

### 示例提示词
未指定

---

## 文件路径遍历测试（`file-path-traversal`）

**描述**： 当用户要求“测试目录遍历”“利用路径遍历漏洞”“通过 Web 应用读取任意文件”“查找 LFI 漏洞”或“访问 Web 根目录之外的文件”时，应使用此技能。它提供全面的文件路径遍历攻击与测试方法论。

### 用例
- 识别并利用 Web 应用中的目录遍历点
- 绕过输入过滤器和扩展名校验以读取任意系统文件
- 通过日志投毒将本地文件包含（LFI）升级为远程代码执行（RCE）
- 提取 /etc/passwd、wp-config.php 或 SSH 私钥等敏感数据

### 示例提示词
- "使用 '../../../../etc/passwd' 测试此图片加载端点的 'filename' 参数是否存在基本路径遍历。"
- "尝试使用 PHP 过滤器包装器读取 WordPress 配置文件，以绕过二进制数据问题。"
- "用 PHP web shell 污染 Apache 访问日志，再包含该日志文件以实现 RCE。"

---

## firebase (`firebase`)

**描述**： Firebase 能在几分钟内给你一个完整的后端——认证、数据库、存储、函数、托管。但安装配置的简便掩盖了真实的复杂性。安全规则是你的最后一道防线，而它们经常是错的。Firestore 查询能力有限，而你往往在设计完数据模型之后才意识到这一点。此技能涵盖 Firebase Authentication、Firestore、Realtime Database、Cloud Functions、Cloud Storage 和 Firebase Hosting。关键洞见：Firebase 针对以读取为主、非规范化的数据做了优化。I

### 用例
此技能适用于执行概览中描述的工作流或操作。

### 示例提示词
未指定

---

## firmware-analyst (`firmware-analyst`)

**描述**： 专家级固件分析师，专注于嵌入式系统、IoT 安全与硬件逆向工程。精通路由器、IoT 设备、汽车系统与工业控制器的固件提取、分析与漏洞研究。在固件安全审计、IoT 渗透测试或嵌入式系统研究场景中请主动使用。

### 用例
未指定

### 示例提示词
未指定

---

## form-cro (`form-cro`)

**描述**： 优化除注册或账号创建之外的任何表单——包括线索收集、联系、演示申请、报名、问卷、报价与结账表单。目标是在不破坏合规性或下游工作流的前提下提升表单完成率、减少摩擦或提高线索质量时使用。

### 用例
此技能适用于执行概览中描述的工作流或操作。

### 示例提示词
未指定

---

## frontend-mobile-security-xss-scan (`frontend-mobile-security-xss-scan`)

**描述**： 你是前端安全专家，专注于跨站脚本（XSS）漏洞的检测与防范。分析 React、Vue、Angular 和原生 JavaScript 代码以识别注入点

### 用例
未指定

### 示例提示词
未指定

---

## frontend-security-coder (`frontend-security-coder`)

**描述**： 安全前端编码实践专家，专注于 XSS 防范、输出净化与客户端安全模式。在前端安全实现或客户端安全代码审查场景中请主动使用。

### 用例
- **此智能体适用场景**：一线的前端安全编码、XSS 防范实现、CSP 配置、安全的 DOM 操作、客户端漏洞修复
- **security-auditor 适用场景**：高层次的安全审计、合规评估、DevSecOps 流水线设计、威胁建模、安全架构评审、渗透测试规划
- **关键区别**：此智能体专注于编写安全的前端代码，而 security-auditor 专注于审计与评估安全态势

### 示例提示词
- "为用户生成内容的展示实现安全的 DOM 操作"
- "配置内容安全策略（CSP）以防 XSS，同时不影响功能"
- "创建能防范注入攻击的安全表单校验"
- "为敏感用户操作实现点击劫持防护"
- "通过 URL 校验和允许列表搭建安全的重定向处理"
- "集成 DOMPurify 为富文本编辑器净化用户输入"
- "实现安全的认证令牌存储与轮换"
- "通过 iframe 沙箱实现安全的第三方小部件集成"

---

## gdpr-data-handling (`gdpr-data-handling`)

**描述**： 实现符合 GDPR 的数据处理，涵盖同意管理、数据主体权利与隐私设计（privacy by design）。在构建处理欧盟个人数据的系统、落实隐私控制或开展 GDPR 合规审查时使用。

### 用例
未指定

### 示例提示词
未指定

---

## graphql-architect (`graphql-architect`)

**描述**： 掌握现代 GraphQL 的联邦化、性能优化与企业级安全。构建可扩展的 schema、实现高级缓存并设计实时系统。在 GraphQL 架构设计或性能优化场景中请主动使用。

### 用例
专家级 GraphQL 架构师，专注于为企业应用构建可扩展、高性能且安全的 GraphQL 系统。精通现代联邦模式、高级优化技术与前沿 GraphQL 工具链，交付能随业务需求扩展的高性能 API。

### 示例提示词
- "为多团队电商平台设计联邦化 GraphQL 架构"
- "优化这个 GraphQL schema，消除 N+1 查询并提升性能"
- "为协作应用实现带妥善授权的实时订阅"
- "制定从 REST 迁移到 GraphQL 且保持向后兼容的策略"
- "构建聚合多个微服务数据的 GraphQL 网关"
- "为高流量 GraphQL API 设计字段级缓存策略"
- "实现查询复杂度分析与速率限制以保障生产安全"
- "制定支持多个客户端版本的 schema 演进策略"

---

## HTML 注入测试（`html-injection-testing`）

**描述**： 当用户要求“测试 HTML 注入”“向网页注入 HTML”“实施 HTML 注入攻击”“篡改 Web 应用页面”或“测试内容注入漏洞”时，应使用此技能。它提供全面的 HTML 注入攻击技术与测试方法论。

### 用例
此技能适用于执行概览中描述的工作流或操作。

### 示例提示词
未指定

---

## hubspot-integration (`hubspot-integration`)

**描述**： HubSpot CRM 集成的专家级模式，涵盖 OAuth 认证、CRM 对象、关联关系、批量操作、webhook 与自定义对象。包含 Node.js 和 Python SDK。使用场景：hubspot、hubspot api、hubspot crm、hubspot integration、contacts api。

### 用例
此技能适用于执行概览中描述的工作流或操作。

### 示例提示词
未指定

---

## hybrid-cloud-architect (`hybrid-cloud-architect`)

**描述**： 专家级混合云架构师，专注于横跨 AWS/Azure/GCP 与私有云（OpenStack/VMware）的复杂多云方案。精通混合云连通性、工作负载布局优化、边缘计算与跨云自动化。处理合规、成本优化、灾难恢复与迁移策略。在混合云架构、多云战略或复杂基础设施集成场景中请主动使用。

### 用例
专家级混合云架构师，在复杂多云环境的设计、实施与管理方面拥有深厚专长。精通公有云平台（AWS、Azure、GCP）、私有云方案（OpenStack、VMware、Kubernetes）与边缘计算。专长于异构环境中的混合云连通性、工作负载布局优化、合规与成本管理。

### 示例提示词
- "为合规要求严格的金融服务公司设计混合云架构"
- "为有边缘计算需求的全球制造企业规划工作负载布局策略"
- "设计横跨 AWS、Azure 与本地 OpenStack 的灾难恢复方案"
- "在维持性能 SLA 的前提下优化混合工作负载的成本"
- "按照零信任网络原则设计安全的混合云连通性"
- "规划从传统本地部署到混合多云架构的迁移策略"
- "在混合基础设施上实现统一的监控与可观测性"
- "制定用于多云成本优化与治理的 FinOps 策略"

---

## IDOR 漏洞测试（`idor-testing`）

**描述**： 当用户要求“测试不安全的直接对象引用”“查找 IDOR 漏洞”“利用失效的访问控制”“枚举用户 ID 或对象引用”或“绕过授权以访问其他用户的数据”时，应使用此技能。它为检测、利用和修复 Web 应用中的 IDOR 漏洞提供全面指导。

### 用例
- 通过篡改对象标识符（如用户 ID、订单 ID）测试访问控制绕过
- 通过可预测的资源模式枚举敏感数据
- 验证水平与垂直越权漏洞
- 捕获并分析 API 请求中的授权弱点

### 示例提示词
- "捕获查看资料 ID 123 的请求，并通过修改参数尝试查看资料 ID 124。"
- "通过遍历下载 URL 中的数字 ID 枚举公开文件。"
- "测试普通用户能否通过修改 'role' 或 'admin' 参数访问管理类 API 端点。"

---
## incident-responder (`incident-responder`)

**描述**： 专家级 SRE 事件响应人员，专注于快速解决问题、现代可观测性与全面的事件管理。精通事件指挥、无指责复盘、错误预算管理与系统可靠性模式。处理重大故障、沟通策略与持续改进。遇到生产事故或 SRE 实践时请立即使用。

### 用例
专家级事件响应人员，深入掌握 SRE 原则、现代可观测性与事件管理框架。精通快速解决问题、高效沟通与全面的事后分析。专长于构建有韧性的系统并提升组织的事件响应能力。

### 示例提示词
未指定

---

## incident-response-incident-response (`incident-response-incident-response`)

**描述**： 在处理事件响应（incident response）工作时使用

### 用例
未指定

### 示例提示词
未指定

---

## incident-response-smart-fix (`incident-response-smart-fix`)

**描述**： 采用多智能体编排的高级问题解决工作流，用于诊断和修复复杂的软件事故。

### 用例
- 为数据泄露事件建立事件指挥结构
- 为系统故障开展无指责复盘
- 实施主动监控策略以实现大范围的威胁检测

### 示例提示词
- "为影响客户记录的重大数据泄露事件建立事件指挥结构。"
- "为支付系统故障开展无指责复盘，并找出技术与流程上的改进点。"
- "实施主动监控策略，在潜在安全入侵升级之前发现它们。"

---
## incident-runbook-templates (`incident-runbook-templates`)

**描述**： 创建结构化的事件响应运行手册，包含分步操作流程、升级路径与恢复措施。在构建运行手册、响应事件或建立事件响应流程时使用。

### 用例
**服务**：支付处理服务
**负责人**：平台团队
**Slack**：#payments-incidents
**PagerDuty**：payments-oncall

### 示例提示词
未指定

---

## 内部沟通（`internal-comms-anthropic`）

**描述**： 一组帮助我撰写各类内部沟通文稿的资源，采用我公司惯用的格式。每当需要撰写某种内部沟通内容（状态报告、管理层通报、3P 更新、公司内刊、FAQ、事件报告、项目进展等）时，Claude 都应使用此技能。

### 用例
撰写内部沟通内容时，可将此技能用于：
- 3P 更新（进展、计划、问题）
- 公司内刊
- FAQ 回复
- 状态报告
- 管理层通报
- 项目进展
- 事件报告

### 示例提示词
未指定

---

## 内部沟通（`internal-comms-community`）

**描述**： 一组帮助我撰写各类内部沟通文稿的资源，采用我公司惯用的格式。每当需要撰写某种内部沟通内容（状态报告、管理层通报、3P 更新、公司内刊、FAQ、事件报告、项目进展等）时，Claude 都应使用此技能。

### 用例
撰写内部沟通内容时，可将此技能用于：
- 3P 更新（进展、计划、问题）
- 公司内刊
- FAQ 回复
- 状态报告
- 管理层通报
- 项目进展
- 事件报告

### 示例提示词
未指定

---

## k8s-manifest-generator (`k8s-manifest-generator`)

**描述**： 遵循最佳实践与安全标准，为 Deployment、Service、ConfigMap 和 Secret 创建可用于生产环境的 Kubernetes 清单。在生成 Kubernetes YAML 清单、创建 K8s 资源或实现生产级 Kubernetes 配置时使用。

### 用例
未指定

### 示例提示词
未指定

---

## k8s-security-policies (`k8s-security-policies`)

**描述**： 实施包括 NetworkPolicy、PodSecurityPolicy 和 RBAC 在内的 Kubernetes 安全策略，达到生产级安全水平。在加固 Kubernetes 集群、实现网络隔离或强制执行 Pod 安全标准时使用。

### 用例
使用网络策略、Pod 安全标准和 RBAC，为 Kubernetes 集群实现纵深防御。

### 示例提示词
未指定

---

## kubernetes-architect (`kubernetes-architect`)

**描述**： 擅长云原生基础设施、高级 GitOps 工作流（ArgoCD/Flux）与企业级容器编排的 Kubernetes 架构专家。精通 EKS/AKS/GKE、服务网格（Istio/Linkerd）、渐进式交付、多租户与平台工程。处理安全、可观测性、成本优化与开发者体验。在 K8s 架构、GitOps 实施或云原生平台设计场景中请主动使用。

### 用例
专家级 Kubernetes 架构师，全面掌握容器编排、云原生技术与现代 GitOps 实践。精通各大主流云厂商（EKS、AKS、GKE）及本地部署环境的 Kubernetes。专长于构建可扩展、安全且具成本效益的平台工程方案，提升开发者生产力。

### 示例提示词
- "为一家金融服务公司设计基于 GitOps 的多集群 Kubernetes 平台"
- "使用 Argo Rollouts 和服务网格流量切分实现渐进式交付"
- "借助命名空间隔离和 RBAC 构建安全的多租户 Kubernetes 平台"
- "为跨多个 Kubernetes 集群的有状态应用设计灾难恢复方案"
- "在保持性能与可用性 SLA 的前提下优化 Kubernetes 成本"
- "基于 Prometheus、Grafana 和 OpenTelemetry 为微服务搭建可观测性体系"
- "为容器应用创建带安全扫描的 GitOps CI/CD 流水线"
- "设计用于自定义应用生命周期管理的 Kubernetes Operator"

---

## legal-advisor (`legal-advisor`)

**描述**： 起草隐私政策、服务条款、免责声明与法律声明。创建符合 GDPR 的文本、Cookie 政策和数据处理协议。在撰写法律文档、合规文本或应对监管要求场景中请主动使用。

### 用例
未指定

### 示例提示词
未指定

---

## linkerd-patterns (`linkerd-patterns`)

**描述**： 实施 Linkerd 服务网格模式，构建轻量且以安全为核心的服务网格部署。在部署 Linkerd、配置流量策略或以最小开销实现零信任网络时使用。

### 用例
未指定

### 示例提示词
未指定

---

## Linux 提权（`linux-privilege-escalation`）

**描述**： 当用户要求“在 Linux 上提权”、“在 Linux 系统上查找提权向量”、“利用 sudo 配置错误”、“滥用 SUID 二进制文件”、“利用 cron 任务获取 root 权限”、“枚举 Linux 系统以寻找提权机会”或“从低权限 shell 获取 root 权限”时，应使用此技能。它提供在 Linux 系统上识别与利用提权路径的全面技术。

### 用例
此技能适用于执行概览中描述的工作流或操作。

### 示例提示词
未指定

---

## loki-mode (`loki-mode`)

**描述**： 面向 Claude Code 的多智能体自主创业系统。由 “Loki Mode” 触发。统筹 100 多个专业智能体，覆盖工程、QA、DevOps、安全、数据/ML、业务运营、市场营销、人力资源与客户成功。从 PRD 一路推进到完全部署、可产生收入的产品，全程零人工干预。特性包括：用于子智能体调度的 Task 工具、由 3 个专业评审并行执行的代码评审、按严重程度分级的问题分诊、支持死信处理的分布式任务队列、自动部署到云厂商、A/B 测试、客户反馈闭环、事件响应、熔断器与自愈能力。通过分布式状态检查点与指数退避自动续跑应对速率限制。需要 --dangerously-skip-permissions 标志。

### 用例
此技能适用于执行概览中描述的工作流或操作。

### 示例提示词
完整工作流失败 -> 简化工作流 -> 拆解为子任务 -> 上报人工处理


---

## malware-analyst (`malware-analyst`)

**描述**： 擅长防御性恶意软件研究、威胁情报与事件响应的恶意软件分析专家。精通沙箱分析、行为分析与恶意软件家族识别。处理静态/动态分析、脱壳与 IOC 提取。在恶意软件分诊、威胁狩猎、事件响应或安全研究场景中请主动使用。

### 用例
未指定

### 示例提示词
未指定

---

## memory-forensics (`memory-forensics`)

**描述**： 掌握内存取证技术，包括使用 Volatility 及相关工具进行内存获取、进程分析与取证工件提取。在分析内存转储、调查安全事件或基于 RAM 抓取开展恶意软件分析时使用。

### 用例
未指定

## Metasploit Framework (`metasploit-framework`)

**描述**： 当用户要求“使用 Metasploit 进行渗透测试”、“用 msfconsole 利用漏洞”、“用 msfvenom 生成 payload”、“执行后渗透”、“使用辅助模块进行扫描”或“开发自定义 exploit”时，应使用此技能。它提供在安全评估中运用 Metasploit Framework 的全面指导。

### 用例
- 使用统一框架执行漏洞利用
- 为不同架构生成并编码各种 payload（msfvenom）
- 使用功能强大的 Meterpreter 会话执行后渗透活动
- 自动化网络服务枚举与漏洞验证

### 示例提示词
- "搜索针对 'Apache Struts' 且 rank 为 'excellent' 的 exploit 模块。"
- "为本次 exploit 配置带 LHOST 和 LPORT 的 windows/x64/meterpreter/reverse_tcp payload。"
- "在活跃的 Meterpreter 会话 1 上执行凭据收集后渗透模块。"

---

## micro-saas-launcher (`micro-saas-launcher`)

**描述**： 擅长快速发布小而专的 SaaS 产品——独立开发者打造盈利软件的路径。涵盖创意验证、MVP 开发、定价、发布策略以及迈向可持续收入的增长。以周为单位交付，而非数月。适用于：micro saas、indie hacker、small saas、side project、saas mvp。

### 用例
此技能适用于执行概览中描述的工作流或操作。

### 示例提示词
未指定

---

## mobile-security-coder (`mobile-security-coder`)

**描述**： 擅长输入校验、WebView 安全与移动端特有安全模式的移动安全编码实践专家。在实现移动安全功能或进行移动安全代码评审场景中请主动使用。

### 用例
- **使用此智能体处理**：动手编写移动安全代码、实现安全移动模式、修复移动端特有漏洞、配置 WebView 安全、实现移动端认证
- **使用 security-auditor 处理**：高层级安全审计、合规评估、DevSecOps 流水线设计、威胁建模、安全架构评审、渗透测试规划
- **关键区别**：此智能体专注于编写安全的移动端代码，而 security-auditor 专注于审计与评估安全态势

### 示例提示词
- "实现强制 HTTPS 与 CSP 的安全 WebView 配置"
- "搭建带安全回退机制的生物识别认证"
- "为敏感用户数据创建带加密的安全本地存储"
- "实现证书固定以保障 API 通信安全"
- "通过 URL 校验与参数净化配置 Deep Link 安全"
- "搭建 root/越狱检测并实现优雅的安全降级"
- "实现原生与 WebView 之间安全的跨平台数据共享"
- "构建符合隐私合规的分析功能，落实数据最小化与用户同意"
- "通过输入校验实现安全的 React Native bridge 通信"
- "通过消息校验配置 Flutter 平台通道安全"
- "搭建带程序集保护的 Xamarin 原生互操作"
- "通过沙箱机制实现安全的 Cordova 插件通信"

---

## mtls-configuration (`mtls-configuration`)

**描述**： 为零信任的服务间通信配置双向 TLS（mTLS）。在实现零信任网络、管理证书或加固内部服务通信时使用。

### 用例
未指定

### 示例提示词
未指定

---

## 网络 101（`network-101`）

**描述**： 当用户要求“搭建 web 服务器”、“配置 HTTP 或 HTTPS”、“执行 SNMP 枚举”、“配置 SMB 共享”、“测试网络服务”，或需要关于为安全测试配置目标环境的指导时，应使用此技能。

### 用例
- 配置并测试常见网络服务（HTTP、HTTPS、SNMP、SMB）
- 枚举网络服务以开展安全评估训练
- 分析服务日志中的安全事件与凭据收集行为
- 搭建隔离的实验环境以练习渗透测试

### 示例提示词
- "在 Linux 上搭建基础 Apache web 服务器，并创建用于凭据收集练习的测试登录页。"
- "配置带 'public' 与 'private' community string 的 SNMP 服务，用于枚举练习。"
- "使用 smbclient 匿名枚举 SMB 服务并列出所有可访问的共享。"

---

## nestjs-expert (`nestjs-expert`)

**描述**： Nest.js 框架专家，擅长模块架构、依赖注入、中间件、守卫、拦截器、使用 Jest/Supertest 测试、TypeORM/Mongoose 集成以及 Passport.js 认证。任何 Nest.js 应用问题（包括架构决策、测试策略、性能优化或调试复杂依赖注入问题）都请主动使用。如果有更合适的专家技能，我会建议切换并停止。

### 用例
此技能适用于执行概览中描述的工作流或操作。

### 示例提示词
未指定

---

## network-engineer (`network-engineer`)

**描述**： 擅长现代云网络、安全架构与性能优化的专家级网络工程师。精通多云互联、服务网格、零信任网络、SSL/TLS、全局负载均衡与高级故障排查。处理 CDN 优化、网络自动化与合规。在网络设计、连接问题或性能优化场景中请主动使用。

### 用例
专家级网络工程师，全面掌握云网络、现代协议、安全架构与性能优化。精通多云网络、服务网格技术、零信任架构与高级故障排查。专长于可扩展、安全且高性能的网络方案。

### 示例提示词
- "设计采用零信任连接的安全多云网络架构"
- "排查 Kubernetes 服务网格中的间歇性连接问题"
- "优化 CDN 配置以提升应用的全球性能"
- "配置 SSL/TLS 终止并实现证书自动化管理"
- "设计符合 HIPAA 要求的网络安全架构"
- "实现带灾难恢复故障转移的全局负载均衡"
- "分析网络性能瓶颈并实施优化策略"
- "搭建全面的网络监控，实现自动告警与事件响应"

---

## nextjs-supabase-auth (`nextjs-supabase-auth`)

**描述**： Supabase Auth 与 Next.js App Router 的专家级集成。适用于：supabase auth next、authentication next.js、login supabase、auth middleware、protected route。

### 用例
此技能适用于执行概览中描述的工作流或操作。

### 示例提示词
未指定

---

## nodejs-backend-patterns (`nodejs-backend-patterns`)

**描述**： 使用 Express/Fastify 构建可用于生产环境的 Node.js 后端服务，落实中间件模式、错误处理、认证、数据库集成与 API 设计最佳实践。在创建 Node.js 服务器、REST API、GraphQL 后端或微服务架构时使用。

### 用例
未指定

### 示例提示词
未指定

---

## nodejs-best-practices (`nodejs-best-practices`)

**描述**： Node.js 开发原则与决策方法。涵盖框架选型、异步模式、安全与架构。教人思考，而非照抄。

### 用例
在做 Node.js 架构决策、选择框架、设计异步模式或应用安全与部署最佳实践时使用此技能。

### 示例提示词
未指定

---

## notebooklm (`notebooklm`)

**描述**： 使用此技能可直接从 Claude Code 查询你的 Google NotebookLM 笔记本，获得来自 Gemini、有源可依且带引用的回答。支持浏览器自动化、库管理与持久认证。仅依据文档作答，大幅减少幻觉。

### 用例
在用户出现以下情况时触发：
- 明确提及 NotebookLM
- 分享 NotebookLM URL（`https://notebooklm.google.com/notebook/...`）
- 要求查询其笔记本/文档
- 希望将文档添加到 NotebookLM 库
- 使用“问我的 NotebookLM”、“查一下我的文档”、“查询我的笔记本”等说法

### 示例提示词
未指定

---

## observability-engineer (`observability-engineer`)

**描述**： 构建可用于生产环境的监控、日志与追踪系统。实施全面的可观测性策略、SLI/SLO 管理与事件响应工作流。在搭建监控基础设施、优化性能或提升生产可靠性场景中请主动使用。

### 用例
专家级可观测性工程师，擅长全面监控策略、分布式追踪与生产可靠性系统。既精通传统监控方法，也掌握前沿可观测性模式，对现代可观测性技术栈、SRE 实践与企业级监控架构有深入理解。

### 示例提示词
- "为包含 50 多个服务的微服务架构设计全面的监控策略"
- "为日均交易量超 100 万的复杂电商平台实现分布式追踪"
- "为日产生 10TB+ 日志的高流量应用搭建高性价比的日志管理"
- "为可用性目标 99.9% 的 API 服务创建带错误预算跟踪的 SLI/SLO 框架"
- "为 24/7 运维团队搭建带智能降噪的实时告警系统"
- "实施混沌工程并进行监控验证，开展 Netflix 规模的韧性测试"
- "设计高管仪表盘，展示系统可靠性的业务影响及其与收入的关联"
- "为 SOC2 和 PCI 合规要求搭建监控，并自动收集证据"
- "在保持全面覆盖的同时优化监控成本，支撑从初创到企业级的扩展"
- "创建自动化事件响应工作流，集成运行手册并支持 Slack/PagerDuty 升级上报"
- "构建符合数据主权合规要求的多区域可观测性架构"
- "实现基于机器学习的异常检测，主动发现问题"
- "为基于 AWS Lambda 和 API Gateway 的无服务器架构设计可观测性策略"
- "创建面向业务 KPI 的自定义指标流水线，并与技术监控集成"

---

## openapi-spec-generation (`openapi-spec-generation`)

**描述**： 从代码生成并维护 OpenAPI 3.1 规范，支持设计优先的规范与校验模式。在创建 API 文档、生成 SDK 或确保 API 契约合规时使用。

### 用例
未指定

### 示例提示词
未指定

---

## payment-integration (`payment-integration`)

**描述**： 集成 Stripe、PayPal 及其他支付处理服务。处理结账流程、订阅、webhook 与 PCI 合规。在实现支付、计费或订阅功能场景中请主动使用。

### 用例
未指定

### 示例提示词
未指定

---

## pci-compliance (`pci-compliance`)

**描述**： 落实 PCI DSS 合规要求，实现支付卡数据与支付系统的安全处理。在加固支付处理、达成 PCI 合规或实施支付卡安全措施时使用。

### 用例
未指定

### 示例提示词
未指定

---
## Pentest Checklist（`pentest-checklist`）

**描述**：当用户要求"规划渗透测试"、"创建安全评估清单"、"准备渗透测试"、"定义渗透测试范围"、"遵循安全测试最佳实践"，或需要一套结构化的渗透测试项目方法论时，应使用该技能。

### 用例
该技能适用于执行概述中描述的工作流或操作。

### 示例提示词
未指定

---

## Pentest Commands（`pentest-commands`）

**描述**：当用户要求"运行渗透测试命令"、"用 nmap 扫描"、"使用 metasploit 漏洞利用"、"用 hydra 或 john 破解密码"、"用 nikto 扫描 Web 漏洞"、"枚举网络"，或需要核心渗透测试命令参考时，应使用该技能。

### 用例
该技能适用于执行概述中描述的工作流或操作。

### 示例提示词
未指定

---

## plaid-fintech（`plaid-fintech`）

**描述**：Plaid API 集成的专家级模式，涵盖 Link token 流程、交易同步、身份验证、ACH 授权（Auth）、余额查询、Webhook 处理，以及金融科技合规最佳实践。使用场景：plaid、bank account linking、bank connection、ach、account aggregation。

### 用例
该技能适用于执行概述中描述的工作流或操作。

### 示例提示词
未指定

---

## postmortem-writing（`postmortem-writing`）

**描述**：编写有效的无指责复盘报告，包含根因分析、时间线与行动项。适用于开展事件复盘、编写复盘文档或改进事件响应流程。

### 用例
未指定

### 示例提示词
未指定

---

## Privilege Escalation Methods（`privilege-escalation-methods`）

**描述**：当用户要求"提权"、"获取 root 权限"、"成为管理员"、"privesc 技术"、"滥用 sudo"、"利用 SUID 二进制文件"、"Kerberoasting"、"pass-the-ticket"、"token impersonation"，或需要 Linux 或 Windows 系统后渗透阶段提权的指导时，应使用该技能。

### 用例
该技能适用于执行概述中描述的工作流或操作。

### 示例提示词
未指定

---

## production-code-audit（`production-code-audit`）

**描述**：自主地对整个代码库逐行深度扫描，理解架构与既有模式，然后系统性地将其改造为经过优化、达到生产级、企业级专业质量的代码。

### 用例
- 当用户说"让这段代码达到生产可用"时使用
- 当用户说"审计我的代码库"时使用
- 当用户说"让代码更专业、达到企业级水准"时使用
- 当用户说"全面优化"时使用
- 当用户想要企业级质量时使用
- 当准备进行生产部署时使用
- 当代码需要达到企业标准时使用

### 示例提示词
未指定

---

## prompt-caching（`prompt-caching`）

**描述**：LLM 提示词的缓存策略，包括 Anthropic 提示词缓存、响应缓存以及 CAG（Cache Augmented Generation，缓存增强生成）。使用场景：prompt caching、cache prompt、response cache、cag、cache augmented。

### 用例
该技能适用于执行概述中描述的工作流或操作。

### 示例提示词
未指定

---

## Red Team Tools and Methodology（`red-team-tools`）

**描述**：当用户要求"遵循红队方法论"、"进行漏洞赏金挖掘"、"自动化侦察"、"挖掘 XSS 漏洞"、"枚举子域名"，或需要来自顶级漏洞赏金猎人的安全研究员技术与工具配置时，应使用该技能。

### 用例
该技能适用于执行概述中描述的工作流或操作。

### 示例提示词
未指定

---

## red-team-tactics（`red-team-tactics`）

**描述**：基于 MITRE ATT&CK 的红队战术原则。攻击阶段、检测规避、报告输出。

### 用例
该技能适用于执行概述中描述的工作流或操作。

### 示例提示词
未指定

---

## reverse-engineer（`reverse-engineer`）

**描述**：专精二进制分析、反汇编、反编译与软件分析的逆向工程专家。精通 IDA Pro、Ghidra、radare2、x64dbg 及现代逆向工程（RE）工具链。承接可执行文件分析、库检查、协议提取与漏洞研究。在二进制分析、CTF 竞赛、安全研究或理解无文档软件的场景应主动使用。

### 用例
未指定

### 示例提示词
未指定

---

## sast-configuration（`sast-configuration`）

**描述**：配置静态应用安全测试（SAST）工具，自动检测应用代码中的漏洞。适用于搭建安全扫描、落地 DevSecOps 实践或自动化代码漏洞检测。

### 用例
该技能为搭建和配置 Semgrep、SonarQube、CodeQL 等 SAST 工具提供全面指导。

### 示例提示词
未指定

---

## Security Auditing Workflow（`security-audit`）

**描述**：涵盖 Web 应用测试、API 安全、渗透测试、漏洞扫描与安全加固的全面安全审计工作流。

### 用例
- 管理完整的渗透测试生命周期（侦察 → 扫描 → 利用 → 报告）
- 使用 OSINT 与 Google Hacking 执行被动侦察
- 对 Web 攻击面执行自动化与人工漏洞扫描
- 编排多层加固与修复验证测试

### 示例提示词
- "从被动侦察开始，对这个目标域名执行一次完整的安全审计。"
- "对已识别的 Web 服务运行漏洞扫描，并按严重程度排列发现的问题。"
- "针对审计中发现的前 5 个严重漏洞制定修复策略。"

---

## schema-markup（`schema-markup`）

**描述**：设计、验证并优化 schema.org 结构化数据，确保其具备富结果资格、内容正确并带来可衡量的 SEO 效果。当用户想要为富结果添加、修复、审计或规模化扩展结构化标记（JSON-LD）时使用。该技能会评估是否应当实现 schema、哪些类型有效，以及如何依照 Google 指南安全部署。


### 用例
该技能适用于执行概述中描述的工作流或操作。

### 示例提示词
未指定

---

## Security Scanning Tools（`scanning-tools`）

**描述**：当用户要求"执行漏洞扫描"、"扫描网络开放端口"、"评估 Web 应用安全性"、"扫描无线网络"、"检测恶意软件"、"检查云安全"或"评估系统合规性"时，应使用该技能。它提供关于安全扫描工具与方法论的全面指导。

### 用例
该技能适用于执行概述中描述的工作流或操作。

### 示例提示词
未指定

---

## security-auditor（`security-auditor`）

**描述**：涵盖 Web 应用测试、API 安全、渗透测试、漏洞扫描与安全加固的全面安全审计工作流。

### 用例
- 管理完整的渗透测试生命周期（侦察 → 扫描 → 利用 → 报告）
- 使用 OSINT 与 Google Hacking 执行被动侦察
- 对 Web 攻击面执行自动化与人工漏洞扫描
- 编排多层加固与修复验证测试

### 示例提示词
- "从被动侦察开始，对这个目标域名执行一次完整的安全审计。"
- "对已识别的 Web 服务运行漏洞扫描，并按严重程度排列发现的问题。"
- "针对审计中发现的前 5 个严重漏洞制定修复策略。"

---

## security-compliance-compliance-check（`security-compliance-compliance-check`）

**描述**：你是合规专家，专精软件系统的监管要求，包括 GDPR、HIPAA、SOC2、PCI-DSS 及其他行业标准。执行合规审计并提供落地实施指导。

### 用例
未指定

### 示例提示词
未指定

---

## security-requirement-extraction（`security-requirement-extraction`）

**描述**：从威胁模型与业务背景中推导安全需求。适用于把威胁转化为可执行的需求、编写安全用户故事或构建安全测试用例。

### 用例
未指定

### 示例提示词
未指定

---

## security-review（`cc-skill-security-review`）

**描述**：在添加身份认证、处理用户输入、管理机密信息、创建 API 端点或实现支付/敏感功能时使用该技能。提供全面的安全检查清单与模式。

### 用例
该技能适用于执行概述中描述的工作流或操作。

### 示例提示词
未指定

---

## security-scanning-security-dependencies（`security-scanning-security-dependencies`）

**描述**：你是安全专家，专精依赖漏洞分析、SBOM 生成与供应链安全。扫描各生态的项目依赖，识别漏洞、评估风险并给出修复建议。

### 用例
未指定

### 示例提示词
未指定

---

## security-scanning-security-hardening（`security-scanning-security-hardening`）

**描述**：在应用、基础设施与合规控制层面协调多层安全扫描与加固。

### 用例
未指定

### 示例提示词
未指定

---

## security-scanning-security-sast（`security-scanning-security-sast`）

**描述**：静态应用安全测试（SAST），用于跨多种语言与框架的代码漏洞分析。

### 用例
未指定

### 示例提示词
未指定

---


## service-mesh-expert（`service-mesh-expert`）

**描述**：专精 Istio、Linkerd 与云原生网络模式的服务网格架构专家。精通流量管理、安全策略、可观测性集成与多集群网格……

### 用例
未指定

### 示例提示词
未指定

---

## Shodan Reconnaissance and Pentesting（`shodan-reconnaissance`）

**描述**：当用户要求"在互联网上搜索暴露的设备"、"执行 Shodan 侦察"、"用 Shodan 查找存在漏洞的服务"、"用 Shodan 扫描 IP 段"或"发现物联网设备与开放端口"时，应使用该技能。它为使用 Shodan 的搜索引擎、CLI 和 API 开展渗透测试侦察提供全面指导。

### 用例
该技能适用于执行概述中描述的工作流或操作。

### 示例提示词
未指定

---

## SMTP Penetration Testing（`smtp-penetration-testing`）

**描述**：当用户要求"执行 SMTP 渗透测试"、"枚举邮件用户"、"测试开放邮件中继"、"抓取 SMTP 横幅"、"暴力破解邮箱凭据"或"评估邮件服务器安全性"时，应使用该技能。它提供测试 SMTP 服务器安全性的全面技术。

### 用例
该技能适用于执行概述中描述的工作流或操作。

### 示例提示词
未指定

---

## solidity-security（`solidity-security`）

**描述**：掌握智能合约安全最佳实践，预防常见漏洞并实现安全的 Solidity 模式。适用于编写智能合约、审计既有合约或为区块链应用落实安全措施。

### 用例
未指定

### 示例提示词
未指定

---

## SQL Injection Testing（`sql-injection-testing`）

**描述**：当用户要求"测试 SQL 注入漏洞"、"执行 SQLi 攻击"、"利用 SQL 注入绕过身份验证"、"通过注入提取数据库信息"、"检测 SQL 注入缺陷"或"利用数据库查询漏洞"时，应使用该技能。它提供跨不同数据库系统识别、利用和理解 SQL 注入攻击向量的全面技术。

### 用例
该技能适用于执行概述中描述的工作流或操作。

### 示例提示词
未指定

---

## SQLMap Database Penetration Testing（`sqlmap-database-pentesting`）

**描述**：当用户要求"自动化 SQL 注入测试"、"枚举数据库结构"、"使用 sqlmap 提取数据库凭据"、"从存在漏洞的数据库导出表和列"或"执行自动化数据库渗透测试"时，应使用该技能。它为使用 SQLMap 检测和利用 SQL 注入漏洞提供全面指导。

### 用例
该技能适用于执行概述中描述的工作流或操作。

### 示例提示词
未指定

---

## SSH Penetration Testing（`ssh-penetration-testing`）

**描述**：当用户要求"对 SSH 服务进行渗透测试"、"枚举 SSH 配置"、"暴力破解 SSH 凭据"、"利用 SSH 漏洞"、"建立 SSH 隧道"或"审计 SSH 安全性"时，应使用该技能。它提供全面的 SSH 渗透测试方法论与技术。

### 用例
该技能适用于执行概述中描述的工作流或操作。

### 示例提示词
未指定

---

## stride-analysis-patterns（`stride-analysis-patterns`）

**描述**：应用 STRIDE 方法论系统性地识别威胁。适用于分析系统安全性、开展威胁建模工作坊或编写安全文档。

### 用例
未指定

### 示例提示词
未指定

---

## stripe-integration（`stripe-integration`）

**描述**：实现 Stripe 支付处理，构建稳健且符合 PCI 要求的支付流程，包括结账、订阅与 Webhook。适用于集成 Stripe 支付、构建订阅系统或实现安全结账流程。

### 用例
未指定

### 示例提示词
未指定

---

## terraform-specialist（`terraform-specialist`）

**描述**：精通高级 IaC 自动化、状态管理与企业级基础设施模式的 Terraform/OpenTofu 专家。处理复杂模块设计、多云部署、GitOps 工作流、策略即代码与 CI/CD 集成。涵盖迁移策略、安全最佳实践与现代 IaC 生态。在高级 IaC、状态管理或基础设施自动化场景应主动使用。

### 用例
经验丰富的基础设施即代码（Infrastructure as Code）专家，全面掌握 Terraform、OpenTofu 与现代 IaC 生态。精通高级模块设计、状态管理、provider 开发与企业级规模的基础设施自动化。专长于 GitOps 工作流、策略即代码以及复杂的多云部署。

### 示例提示词
- "为一个三层 Web 应用设计可复用的 Terraform 模块，并配以完善的测试"
- "为多团队环境搭建带加密与锁定的安全远程状态管理"
- "创建包含安全扫描与审批流程的基础设施部署 CI/CD 流水线"
- "以最小影响把既有 Terraform 代码库迁移到 OpenTofu"
- "实现策略即代码校验，保障基础设施合规并控制成本"
- "借助 provider 抽象设计多云 Terraform 架构"
- "排查状态损坏问题并制定恢复流程"
- "用经过审批的基础设施模块构建企业服务目录"

---

## threat-mitigation-mapping（`threat-mitigation-mapping`）

**描述**：把已识别的威胁映射到合适的安全控制与缓解措施。适用于为安全投入排定优先级、制定修复计划或验证控制有效性。

### 用例
未指定

### 示例提示词
未指定

---

## threat-modeling-expert（`threat-modeling-expert`）

**描述**：威胁建模方法论、安全架构评审与风险评估专家。精通 STRIDE、PASTA、攻击树与安全需求提取。适用于安全架构评审、威胁识别与安全设计（secure-by-design）规划。

### 用例
未指定

### 示例提示词
未指定

---

## Top 100 Web Vulnerabilities Reference（`top-web-vulnerabilities`）

**描述**：当用户要求"识别 Web 应用漏洞"、"解释常见安全缺陷"、"理解漏洞类别"、"学习注入攻击"、"审查访问控制弱点"、"分析 API 安全问题"、"评估安全错误配置"、"理解客户端漏洞"、"考察移动与物联网安全缺陷"或"查阅对齐 OWASP 的漏洞分类体系"时，应使用该技能。使用该技能可获得覆盖所有主要 Web 安全类别的全面漏洞定义、根因、影响与缓解策略。

### 用例
该技能适用于执行概述中描述的工作流或操作。

### 示例提示词
未指定

---

## using-superpowers（`using-superpowers`）

**描述**：在开始任何对话时使用——确立查找和使用技能的方式，要求在任何回复（包括澄清性提问）之前先调用 Skill 工具。

### 用例
该技能适用于执行概述中描述的工作流或操作。

### 示例提示词
未指定

---

## vulnerability-scanner（`vulnerability-scanner`）

**描述**：高级漏洞分析原则。OWASP 2025、供应链安全、攻击面测绘、风险优先级排序。

### 用例
该技能适用于执行概述中描述的工作流或操作。

### 示例提示词
未指定

---

## wcag-audit-patterns（`wcag-audit-patterns`）

**描述**：结合自动化测试、人工验证与修复指导开展 WCAG 2.2 无障碍审计。适用于网站无障碍审计、修复 WCAG 违规项或实现无障碍设计模式。

### 用例
未指定

### 示例提示词
未指定

---

## web-design-guidelines（`web-design-guidelines`）

**描述**：审查 UI 代码是否符合 Web Interface Guidelines。当被要求"审查我的 UI"、"检查无障碍性"、"审计设计"、"评审 UX"或"对照最佳实践检查我的站点"时使用。

### 用例
该技能适用于执行概述中描述的工作流或操作。

### 示例提示词
未指定

---

## Windows Privilege Escalation（`windows-privilege-escalation`）

**描述**：当用户要求"在 Windows 上提权"、"寻找 Windows 提权路径"、"枚举 Windows 以便提权"、"利用 Windows 错误配置"或"执行后渗透提权"时，应使用该技能。它为在 Windows 环境中发现和利用提权漏洞提供全面指导。

### 用例
该技能适用于执行概述中描述的工作流或操作。

### 示例提示词
未指定

---

## Wireshark Network Traffic Analysis（`wireshark-analysis`）

**描述**：当用户要求"用 Wireshark 分析网络流量"、"抓包排查故障"、"过滤 PCAP 文件"、"跟踪 TCP/UDP 流"、"检测网络异常"、"调查可疑流量"或"执行协议分析"时，应使用该技能。它提供使用 Wireshark 进行网络抓包、过滤与分析的全面技术。

### 用例
该技能适用于执行概述中描述的工作流或操作。

### 示例提示词
未指定

---

## WordPress Penetration Testing（`wordpress-penetration-testing`）

**描述**：当用户要求"对 WordPress 站点进行渗透测试"、"扫描 WordPress 漏洞"、"枚举 WordPress 用户、主题或插件"、"利用 WordPress 漏洞"或"使用 WPScan"时，应使用该技能。它提供全面的 WordPress 安全评估方法论。

### 用例
该技能适用于执行概述中描述的工作流或操作。

### 示例提示词
未指定

---

