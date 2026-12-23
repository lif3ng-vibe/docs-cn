# Kiro CLI 集成指南

> 请遵循 [GitHub 安装指南](getting-started.md#不通过-npm-安装与更新)。使用下方的安装器命令之前，先[准备一个源码检出](getting-started.md#使用-github-检出中的安装器)。

## 概述

本指南介绍如何在 **Kiro CLI**（AWS 推出的智能体 AI 编码助手）中使用 Agentic Awesome Skills。

## Kiro 是什么？

Kiro 是 AWS 推出的智能体 AI IDE，它结合了：

- **自主运行的编码智能体**，可长时间独立工作
- **上下文感知辅助**，深度理解你的代码库
- **AWS 服务集成**，原生支持 CDK、SAM 与 Terraform
- **MCP**（Model Context Protocol，MCP），用于安全地调用外部 API 与数据库
- **规格驱动开发**，把自然语言转化为结构化规格

## 为什么在 Kiro 中使用技能

Kiro 的智能体能力可以借助技能进一步增强，技能提供：

- 覆盖 3,913+ 个专业领域的**领域专长**
- 来自 Anthropic、OpenAI、Google、Microsoft 与 AWS 的**最佳实践**
- 面向常见开发任务的**工作流自动化**
- 面向无服务器、基础设施与云架构的 **AWS 专属模式**

## 安装

### 快速安装

```bash
# 安装到 Kiro 的默认技能目录
node "$AAS_SOURCE/tools/bin/install.js" --tag v22.0.0 --kiro --skills brainstorming --dry-run
```

该命令会把技能安装到 `~/.kiro/skills/`

### 手动安装

```bash
# 直接克隆到 Kiro 的技能目录
git clone https://github.com/sickn33/agentic-awesome-skills.git ~/.kiro/skills
```

### 验证安装

```bash
# 验证安装结果
test -d ~/.kiro/skills && echo "✓ Skills installed successfully"
ls ~/.kiro/skills/ | head -10
```

## 在 Kiro 中使用技能

### 基本调用

Kiro 使用自然语言提示词来调用技能：

```
Use the @brainstorming skill to help me design a serverless API
```

```
Apply @aws-serverless patterns to this Lambda function
```

```
Run @security-audit on my CDK stack
```

### Kiro 用户推荐技能

#### AWS 与云基础设施

- `@aws-serverless` - 无服务器架构模式
- `@aws-cdk` - AWS CDK 最佳实践
- `@aws-sam` - SAM 模板模式
- `@terraform-expert` - Terraform 基础设施即代码
- `@docker-expert` - 容器优化
- `@kubernetes-expert` - K8s 部署模式

#### 架构与设计

- `@architecture` - 系统设计与 ADR
- `@c4-context` - C4 模型图
- `@senior-architect` - 可扩展架构模式
- `@microservices-patterns` - 微服务设计

#### 安全

- `@api-security-best-practices` - API 安全加固
- `@vulnerability-scanner` - 安全漏洞检测
- `@owasp-top-10` - OWASP 安全模式
- `@aws-security-best-practices` - AWS 安全配置

#### 开发

- `@typescript-expert` - TypeScript 最佳实践
- `@python-patterns` - Python 设计模式
- `@react-patterns` - React 组件模式
- `@test-driven-development` - TDD 工作流

#### DevOps 与自动化

- `@ci-cd-pipeline` - CI/CD 自动化
- `@github-actions` - GitHub Actions 工作流
- `@monitoring-observability` - 可观测性模式
- `@incident-response` - 事件管理

## Kiro 专属工作流

### 1. 无服务器应用开发

```
1. Use @brainstorming to design the application architecture
2. Apply @aws-serverless to create Lambda functions
3. Use @aws-cdk to generate infrastructure code
4. Run @test-driven-development to add tests
5. Apply @ci-cd-pipeline to set up deployment
```

### 2. 基础设施即代码

```
1. Use @architecture to document the system design
2. Apply @terraform-expert to write Terraform modules
3. Run @security-audit to check for vulnerabilities
4. Use @documentation to generate README and runbooks
```

### 3. API 开发

```
1. Use @api-design to plan endpoints
2. Apply @typescript-expert for implementation
3. Run @api-security-best-practices for hardening
4. Use @openapi-spec to generate documentation
```

## 高级特性

### MCP 集成

Kiro 的 MCP 支持让技能能够：

- 安全地调用外部 API
- 结合上下文查询数据库
- 与 AWS 服务集成
- 实时获取文档

借助 MCP 的技能：

- `@rag-engineer` - RAG 系统实现
- `@langgraph` - 智能体工作流编排
- `@prompt-engineer` - LLM 提示词优化

### 自主运行

Kiro 可以长时间独立工作。用技能来引导长耗时任务：

```
Use @systematic-debugging to investigate and fix all TypeScript errors in the codebase,
then apply @test-driven-development to add missing tests, and finally run @documentation
to update all README files.
```

### 上下文感知辅助

Kiro 会维护深度的上下文。在复杂工作流中引用多个技能：

```
I'm building a SaaS application. Use @brainstorming for the MVP plan,
@aws-serverless for the backend, @react-patterns for the frontend,
@stripe-integration for payments, and @security-audit for hardening.
```

## 面向 Kiro 用户的技能包

针对常见 Kiro 使用场景预先精选的技能集合：

### AWS 开发者技能包

- `@aws-serverless`
- `@aws-cdk`
- `@aws-sam`
- `@lambda-best-practices`
- `@dynamodb-patterns`
- `@api-gateway-patterns`

### AWS 全栈技能包

- `@aws-serverless`
- `@react-patterns`
- `@typescript-expert`
- `@api-design`
- `@test-driven-development`
- `@ci-cd-pipeline`

### DevOps 与基础设施技能包

- `@terraform-expert`
- `@docker-expert`
- `@kubernetes-expert`
- `@monitoring-observability`
- `@incident-response`
- `@security-audit`

完整的技能包清单见 [bundles.md](bundles.md)。

## 故障排除

### 技能未加载

```bash
# 检查安装路径
ls -la ~/.kiro/skills/

# 必要时重新安装
rm -rf ~/.kiro/skills
node "$AAS_SOURCE/tools/bin/install.js" --tag v22.0.0 --kiro --skills brainstorming --dry-run
```

### 找不到技能

确认你使用的技能名称正确无误：

```bash
# 列出所有可用技能
ls ~/.kiro/skills/
```

### 权限问题

```bash
# 修复权限
chmod -R 755 ~/.kiro/skills/
```

## 最佳实践

1. **从技能包开始** - 按你的角色使用预先精选的技能集合
2. **组合技能** - 在复杂任务中引用多个技能
3. **明确表达** - 清楚说明要使用哪个技能以及要做什么
4. **持续迭代** - 先让 Kiro 自主工作，再用更多技能细化结果
5. **沉淀文档** - 使用 `@documentation` 让代码库始终保持良好的文档

## 示例

### 示例 1：构建无服务器 API

```
I need to build a REST API for a todo application using AWS Lambda and DynamoDB.

Use @brainstorming to design the architecture, then apply @aws-serverless
to implement the Lambda functions, @dynamodb-patterns for data modeling,
and @api-security-best-practices for security hardening.

Generate the infrastructure using @aws-cdk and add tests with @test-driven-development.
```

### 示例 2：迁移到微服务

```
I want to break down this monolithic application into microservices.

Use @architecture to create an ADR for the migration strategy,
apply @microservices-patterns for service boundaries,
@docker-expert for containerization, and @kubernetes-expert for orchestration.

Document the migration plan with @documentation.
```

### 示例 3：安全审计

```
Perform a comprehensive security audit of this application.

Use @security-audit to scan for vulnerabilities, @owasp-top-10 to check
for common issues, @api-security-best-practices for API hardening,
and @aws-security-best-practices for cloud configuration.

Generate a report with findings and remediation steps.
```

## 资源

- [Kiro 官方文档](https://kiro.dev)
- [AWS 博客：用 Kiro 改造 DevOps](https://aws.amazon.com/blogs/publicsector/transform-devops-practice-with-kiro-ai-powered-agents/)
- [完整技能目录](../../CATALOG.md)
- [使用指南](usage.md)
- [工作流示例](workflows.md)

## 参与贡献

发现了 Kiro 专属的使用场景或工作流？欢迎为本指南做出贡献：

1. Fork 本仓库
2. 把你的示例添加到本文件
3. 提交 pull request

## 支持

- **问题反馈**：[GitHub Issues](https://github.com/sickn33/agentic-awesome-skills/issues)
- **讨论交流**：[GitHub Discussions](https://github.com/sickn33/agentic-awesome-skills/discussions)
- **社区**：[社区准则](../contributors/community-guidelines.md)
