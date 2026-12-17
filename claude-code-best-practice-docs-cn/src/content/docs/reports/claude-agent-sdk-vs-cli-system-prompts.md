---
title: Agent SDK vs CLI：系统提示词与输出一致性
description: SDK 与 CLI 对同一条消息附带的系统提示词截然不同，且两者都不保证产生完全一致的输出。
---

<table width="100%">
<tr>
<td><a href="/">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="/!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

![SDK 与 CLI 系统提示词示意图](https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/reports/assets/sdk-vs-cli-diagram.svg)

---

## 摘要

当把同一条消息（例如"挪威的首都是哪里？"）分别通过 **Claude Agent SDK** 与 **Claude CLI（Claude Code）** 发送时，随消息附带的系统提示词存在根本差异。CLI 采用**模块化系统提示词架构**（基础约 269 token，其余上下文按功能条件加载），而 SDK 默认使用极简提示词。**两者并不保证产生完全相同的输出**，即便配置完全一致——因为 Claude 的 API 不提供 seed 参数，且其架构本身存在固有的非确定性。

---

## 1. 系统提示词对比

### Claude CLI（Claude Code）

Claude CLI 采用**模块化系统提示词架构**，基础提示词约 269 token，其余上下文按条件加载：

| 组件 | 说明 | 加载方式 |
|-----------|-------------|---------|
| **基础系统提示词** | 核心指令与行为规范 | 始终加载（约 269 token） |
| **工具说明** | 18+ 个内置工具（Write、Read、Edit、Bash、TodoWrite 等） | 始终加载 |
| **编码规范** | 代码风格、格式规则、安全实践 | 始终加载 |
| **安全规则** | 拒答规则、注入防御、危害防范 | 始终加载 |
| **回复风格** | 语气、详略程度、解释深度、emoji 使用 | 始终加载 |
| **环境上下文** | 工作目录、git 状态、平台信息 | 始终加载 |
| **项目上下文** | CLAUDE.md 内容、设置、钩子（hooks）配置 | 条件加载 |
| **子代理提示词** | 计划模式、Explore agent、Task agent | 条件加载 |
| **安全审查** | 扩展安全指令（约 2,610 token） | 条件加载 |

**关键特征**：
- **模块化架构**，110+ 条系统提示词字符串按条件加载
- 基础提示词规模适中（约 269 token），总量随启用的功能而变化
- 包含完善的安全与注入防御层
- 自动加载工作目录中的 CLAUDE.md 文件
- 交互模式下上下文在会话内持续保留

### Claude Agent SDK

Agent SDK 默认使用**极简系统提示词**，其中仅包含：

| 组件 | 说明 | Token 影响 |
|-----------|-------------|--------------|
| **必要工具说明** | 仅限显式提供的工具 | 极小 |
| **基础安全** | 最少的安全指令 | 极小 |

**关键特征**：
- 默认不含编码规范或风格偏好
- 未显式配置就没有项目上下文
- 没有详尽的工具描述
- 需要显式配置才能对齐 CLI 的行为

---

## 2. 各接口分别发送什么

### 示例："挪威的首都是哪里？"

#### 通过 Claude CLI

```
System Prompt: [modular, ~269+ base tokens]
├── Base system prompt (~269 tokens)
├── Tool instructions (Write, Read, Edit, Bash, Grep, Glob, etc.)
├── Git safety protocols
├── Code reference guidelines
├── Professional objectivity instructions
├── Security and injection defense rules
├── Environment context (OS, directory, date)
├── CLAUDE.md content (if present) [conditional]
├── MCP tool descriptions (if configured) [conditional]
├── Plan/Explore mode prompts [conditional]
└── Session/conversation context

User Message: "What is the capital of Norway?"
```

#### 通过 Claude Agent SDK（默认）

```
System Prompt: [minimal]
├── Essential tool instructions (if any tools provided)
└── Basic operational context

User Message: "What is the capital of Norway?"
```

#### 通过 Agent SDK（使用 `claude_code` 预设）

```typescript
const response = await query({
  prompt: "What is the capital of Norway?",
  options: {
    systemPrompt: {
      type: "preset",
      preset: "claude_code"
    }
  }
});
```

```
System Prompt: [modular, matches CLI]
├── Full Claude Code system prompt
├── Tool instructions
├── Coding guidelines
└── Safety rules

// NOTE: Still does NOT include CLAUDE.md unless settingSources is configured
```

---

## 3. 定制方法

### Claude CLI 的定制方式

| 方法 | 命令 | 效果 |
|--------|---------|--------|
| **追加提示词** | `claude -p "..." --append-system-prompt "..."` | 在保留默认内容的同时附加指令 |
| **替换提示词** | `claude -p "..." --system-prompt "..."` | 完全替换系统提示词 |
| **项目上下文** | CLAUDE.md 文件 | 自动加载，持久生效 |
| **输出样式** | `/output-style [name]` | 应用预定义的回复样式 |

### Agent SDK 的定制方式

| 方法 | 配置 | 效果 |
|--------|---------------|--------|
| **自定义提示词** | `systemPrompt: "..."` | 完全替换默认提示词（会丢失工具） |
| **预设 + 追加** | `systemPrompt: { type: "preset", preset: "claude_code", append: "..." }` | 保留 CLI 功能 + 自定义指令 |
| **加载 CLAUDE.md** | `settingSources: ["project"]` | 加载项目级指令 |
| **输出样式** | `settingSources: ["user"]` 或 `settingSources: ["project"]` | 加载已保存的输出样式 |

### 配置对比表

| 特性 | CLI 默认 | SDK 默认 | SDK（预设） |
|---------|-------------|-------------|-----------------|
| 工具说明 | ✅ 完整 | ❌ 极简 | ✅ 完整 |
| 编码规范 | ✅ 有 | ❌ 无 | ✅ 有 |
| 安全规则 | ✅ 有 | ❌ 仅基础 | ✅ 有 |
| CLAUDE.md 自动加载 | ✅ 有 | ❌ 无 | ❌ 无* |
| 项目上下文 | ✅ 自动 | ❌ 无 | ❌ 无* |

*需要显式配置 `settingSources: ["project"]`

---

## 4. 输出一致性保证

### 关键发现：不保证确定性

**Claude Messages API 不提供用于结果复现的 seed 参数**。这是架构层面的根本限制。

### 导致输出不一致的因素

| 因素 | 说明 | 可否控制？ |
|--------|-------------|---------------|
| **系统提示词不同** | CLI 与 SDK 的默认值不同 | ✅ 可以（通过配置） |
| **浮点运算** | 并行硬件的固有特性 | ❌ 不能 |
| **MoE 路由** | 混合专家（Mixture-of-Experts）架构的路由变化 | ❌ 不能 |
| **批处理/调度** | 云基础设施差异 | ❌ 不能 |
| **数值精度** | 推理引擎差异 | ❌ 不能 |
| **模型快照** | 版本更新/变更 | ❌ 不能 |

### Temperature 与采样

即便设置 `temperature=0.0`（贪心解码）：
- 也**不保证**完全确定
- 基础设施层面的因素仍可能造成细微差异
- 已知 bug：[Claude CLI 对相同输入产生非确定性输出](https://github.com/anthropics/claude-code/issues/3370)

---

## 5. 实现最大程度的一致性

要让 SDK 与 CLI 之间的输出**尽可能**接近一致：

### Agent SDK 配置

```typescript
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

// Option 1: Use claude_code preset
const response = await client.messages.create({
  model: "claude-sonnet-4-20250514",
  max_tokens: 1024,
  // Match CLI system prompt as closely as possible
  system: "Your exact system prompt matching CLI",
  messages: [
    { role: "user", content: "What is the capital of Norway?" }
  ],
  // Use greedy decoding for maximum consistency
  temperature: 0
});

// Option 2: With Agent SDK query function
import { query } from "@anthropic-ai/agent-sdk";

for await (const message of query({
  prompt: "What is the capital of Norway?",
  options: {
    systemPrompt: {
      type: "preset",
      preset: "claude_code"
    },
    temperature: 0,
    model: "claude-sonnet-4-20250514",
    // Load project context like CLI does
    settingSources: ["project"]
  }
})) {
  // Process response
}
```

### CLI 配置

```bash
# Match the SDK configuration as closely as possible
claude -p "What is the capital of Norway?" \
  --model claude-sonnet-4-20250514 \
  --temperature 0
```

### 仍无法保证

即便配置完全匹配：
- 多次运行之间输出仍可能不同
- SDK 与 CLI 之间输出仍可能不同
- 不存在能强制结果复现的 seed 参数

---

## 6. 实际影响

### 何时使用哪个接口

| 使用场景 | 推荐接口 | 原因 |
|----------|----------------------|--------|
| 交互式开发 | Claude CLI | 完整工具套件、项目上下文 |
| 编程式集成 | Agent SDK | 细粒度控制、便于嵌入 |
| 一致的 API 响应 | Agent SDK + 自定义提示词 | 对系统提示词的掌控更强 |
| 批量处理 | Agent SDK | 更适合自动化流水线 |
| 一次性任务 | Claude CLI | 上手更快、上下文立即可用 |

### 设计建议

1. **不要依赖逐比特完全一致的复现**
   - 让应用对细微的输出差异保持健壮
   - 使用结构化输出与校验

2. **对一致性有要求的生产流水线：**
   - 尽可能缓存结果
   - 使用带 JSON schema 校验的结构化输出
   - 与确定性逻辑和校验相结合
   - 考虑多次生成并取共识

3. **要在 SDK 中对齐 CLI 的行为：**
   ```typescript
   systemPrompt: {
     type: "preset",
     preset: "claude_code",
     append: "Your additional instructions"
   },
   settingSources: ["project", "user"]
   ```

---

## 7. 系统提示词的 Token 影响

| 配置 | 架构 | 备注 |
|---------------|-------------|-------|
| SDK（极简） | 极简默认 | 仅必要的工具说明 |
| SDK（claude_code 预设） | 模块化（约 269+ 基础） | 与 CLI 一致，随功能变化 |
| CLI（默认） | 模块化（约 269+ 基础） | 其余上下文按条件加载 |
| CLI（带 MCP 工具） | 模块化 + MCP | MCP 工具描述会带来可观的 token 开销 |

**注意**：Claude Code 采用包含 110+ 条系统提示词字符串的模块化架构。基础提示词约 269 token，各组件视启用功能的不同，规模在 18 到 2,610 token 之间。

**影响**：SDK 的极简默认为你的实际任务腾出了更多上下文，但代价是失去 Claude Code 的完整能力。

---

## 8. 总结表

| 维度 | Claude CLI | Agent SDK（默认） | Agent SDK（预设） |
|--------|------------|--------------------|--------------------|
| **系统提示词** | 模块化（约 269+ 基础） | 极简 | 模块化（与 CLI 一致） |
| **内置工具** | 18+ 个内置 | 仅显式提供时才有 | 18+ 个内置 |
| **CLAUDE.md 自动加载** | 有 | 无 | 无（需配置） |
| **编码规范** | 有 | 无 | 有 |
| **安全规则** | 完整 | 基础 | 完整 |
| **Temperature 控制** | 有 | 有 | 有 |
| **确定性保证** | 无 | 无 | 无 |
| **输出是否一致？** | 不适用 | 不一致（相对 CLI） | 更接近，但也不一致 |

---

## 9. 结论

**问：SDK 与 CLI 中，同一条消息分别附带怎样的系统提示词？**

CLI 采用**模块化系统提示词架构**：基础提示词约 269 token，外加 110+ 个按条件加载的组件（工具说明、编码规范、安全规则、项目上下文）。SDK 默认**极简**，仅包含必要的工具说明，但可以通过 `claude_code` 预设配置成与 CLI 一致的行为。

**问：是否有相同输出的保证？**

**没有**。即便系统提示词一致、输入相同且 `temperature=0`，也无法保证输出相同，原因在于：
- Claude 的 API 不提供 seed 参数
- 浮点运算差异
- 基础设施层面的非确定性
- 模型架构（混合专家）的路由变化

**建议**：系统设计应当对输出差异保持健壮，而不是依赖确定性行为。对一致性要求严苛的应用，应使用结构化输出、缓存与校验层。

---

## 参考来源

- [修改系统提示词 - Agent SDK](https://docs.anthropic.com/en/docs/agents-and-tools/claude-code/sdk#modifying-system-prompts)
- [Claude Code CLI 参考](https://docs.anthropic.com/en/docs/agents-and-tools/claude-code/cli)
- [Claude Code Headless 模式](https://docs.anthropic.com/en/docs/agents-and-tools/claude-code/headless)
- [Claude Code 最佳实践 - Anthropic Engineering](https://www.anthropic.com/engineering/claude-code-best-practices)
- [Claude Messages API 参考](https://docs.anthropic.com/en/api/messages)
- [GitHub Issue #3370：非确定性输出](https://github.com/anthropics/claude-code/issues/3370)
- [Claude Code 系统提示词仓库](https://github.com/Piebald-AI/claude-code-system-prompts) —— 对模块化提示词架构的分析
- [为什么 LLM 几乎不可能做到完全确定的输出](https://unstract.com/blog/understanding-why-deterministic-output-from-llms-is-nearly-impossible/)

---

*本报告由 Claude Code 使用 Opus 4.5 模型于 2026 年 2 月 3 日生成。*
