# LiteLLM Skills

[litellm-skills](https://github.com/BerriAI/litellm-skills) 是一组用于管理运行中 LiteLLM 代理的 [Agent Skills](https://agentskills.io)。只需安装一次，任何支持 Agent Skills 标准的智能体（Claude Code、OpenCode、OpenClaw 等）就能创建用户、团队、密钥、模型、MCP 服务器和智能体，并查询用量——全程只需对你的代理执行 `curl` 命令。

## 安装

```bash
curl -fsSL https://raw.githubusercontent.com/BerriAI/litellm-skills/main/install.sh | sh
```

## 前置要求

- 已安装 `curl`
- 一个运行中的 LiteLLM 代理（本地或远程）
- 一把代理管理员密钥，而不是限定在 `llm_api_routes` 上的虚拟密钥

## 可用技能

### 用户

| 技能 | 功能 |
|-------|-------------|
| `/add-user` | 创建用户——邮箱、角色、预算、模型访问 |
| `/update-user` | 更新已有用户的预算、角色或模型 |
| `/delete-user` | 删除一个或多个用户 |

### 团队

| 技能 | 功能 |
|-------|-------------|
| `/add-team` | 创建带预算与模型限制的团队 |
| `/update-team` | 更新预算、模型或速率限制 |
| `/delete-team` | 删除一个或多个团队 |

### API 密钥

| 技能 | 功能 |
|-------|-------------|
| `/add-key` | 生成限定到用户、团队、预算和有效期的密钥 |
| `/update-key` | 更新预算、模型或有效期 |
| `/delete-key` | 按密钥值或别名删除 |

### 组织

| 技能 | 功能 |
|-------|-------------|
| `/add-org` | 创建带预算与模型访问的组织 |
| `/delete-org` | 删除一个或多个组织 |

### 模型

| 技能 | 功能 |
|-------|-------------|
| `/add-model` | 添加任意提供商（OpenAI、Azure、Anthropic、Bedrock、Ollama 等）并测试 |
| `/update-model` | 轮换凭据或更换底层部署 |
| `/delete-model` | 移除模型 |

### MCP 服务器

| 技能 | 功能 |
|-------|-------------|
| `/add-mcp` | 注册一个 MCP 服务器（SSE、HTTP 或 stdio） |
| `/update-mcp` | 更新 URL、凭据或允许的工具 |
| `/delete-mcp` | 移除 MCP 服务器 |

### 智能体

| 技能 | 功能 |
|-------|-------------|
| `/add-agent` | 创建由一个模型和可选 MCP 服务器支撑的智能体 |
| `/update-agent` | 更换模型，或更新描述与限制 |
| `/delete-agent` | 移除智能体 |

### 用量

| 技能 | 功能 |
|-------|-------------|
| `/view-usage` | 每日花费与 Token 活动——按用户、团队、组织或模型查看 |

## 工作原理

调用一个技能时，智能体会询问你的 `LITELLM_BASE_URL` 和管理员密钥，收集该操作所需的字段，执行 `curl` 并展示结果。例如：

```
/add-model
```
→ 智能体会询问：提供商、对外名称、凭据。然后添加模型，运行一次测试补全，并报告通过/失败。

```
/view-usage
```
→ 智能体会询问：日期范围（默认当月）、可选的团队/模型过滤条件。然后打印一张每日请求、Token 与花费的表格。

## 相关文档

- [GitHub 上的 litellm-skills](https://github.com/BerriAI/litellm-skills)
- [虚拟密钥](../proxy/virtual_keys.md) — 管理代理上的 API 密钥
- [基于团队的路由](../proxy/team_based_routing.md) — 搭建团队
- [模型管理](../proxy/model_management.md) — 通过配置或 API 添加模型
