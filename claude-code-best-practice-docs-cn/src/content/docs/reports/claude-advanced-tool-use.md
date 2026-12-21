---
title: 高级工具使用模式
description: 降低 token 消耗与延迟、提升工具准确率的 API 级高级工具使用特性（现已 GA）：编程式工具调用、网页搜索动态过滤、工具搜索工具与工具使用示例。
---

API 级特性（现已 GA），可降低 token 消耗与延迟，并提升工具调用准确率。随 Opus/Sonnet 4.6 一同发布。

<table width="100%">
<tr>
<td><a href="/">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="/!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

## 目录

1. [概览](#概览)
2. [编程式工具调用（PTC）](#编程式工具调用ptc)
3. [网页搜索/抓取的动态过滤](#网页搜索抓取的动态过滤)
4. [工具搜索工具（Tool Search Tool）](#工具搜索工具tool-search-tool)
5. [工具使用示例（Tool Use Examples）](#工具使用示例tool-use-examples)
6. [与 Claude Code 的关联](#与-claude-code-的关联)

---

## 概览

| 特性 | 解决的问题 | Token 节省 | 可用性 |
|---------|---------------|---------------|--------------|
| 编程式工具调用（PTC） | 多步智能体循环因多轮往返而消耗 token | 减少约 37% | API、Foundry（GA） |
| 动态过滤 | 网页搜索/抓取结果中的无关内容撑大上下文 | 输入 token 减少约 24% | API、Foundry（GA） |
| 工具搜索工具 | 工具定义过多撑大上下文 | 减少约 85% | API、Foundry（GA） |
| 工具使用示例 | 仅靠 schema 无法表达使用模式 | 准确率 72% → 90% | API、Foundry（GA） |

截至 2026 年 2 月 18 日，所有特性均已**全面可用**（GA）。

**策略性分层使用**——从你最大的瓶颈入手：
- 工具定义导致的上下文膨胀 → 工具搜索工具
- 中间结果过大 → 编程式工具调用
- 网页搜索噪声 → 动态过滤
- 参数错误 → 工具使用示例

---

## 编程式工具调用（PTC）

<img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/reports/assets/programmatic-tool-calling-diagram.svg" alt="PTC 示意图——传统方式 vs 编程式工具调用" width="100%" />

### 范式转变

**之前（传统工具调用）：**
```
User prompt → Claude → Tool call 1 → Response 1 → Claude → Tool call 2 → Response 2 → Claude → Tool call 3 → Response 3 → Claude → Final answer
```
每次工具调用都需要一次完整的模型往返。3 个工具 = 3 次推理。

**之后（编程式工具调用）：**
```
User prompt → Claude → writes Python script → Script calls Tool 1, Tool 2, Tool 3 internally → stdout → Claude → Final answer
```
Claude 编写代码来编排所有工具。只有最终的 `stdout` 会进入上下文窗口。3 个工具 = 1 次推理。

### 工作方式

1. 你在工具上定义 `allowed_callers: ["code_execution_20250825"]`
2. Claude 编写 Python 代码，在沙箱内以异步函数的形式调用这些工具
3. 当工具函数被调用时，沙箱暂停，API 返回一个 `tool_use` 块
4. 你提供工具结果——它交给**正在运行的代码**，而不是 Claude 的上下文
5. 代码恢复执行、处理结果，并在需要时调用更多工具
6. 只有最终执行的 `stdout` 会送达 Claude

### 关键配置

```json
{
  "tools": [
    {
      "type": "code_execution_20250825",
      "name": "code_execution"
    },
    {
      "name": "query_database",
      "description": "Execute a SQL query. Returns rows as JSON objects with fields: id (str), name (str), revenue (float).",
      "input_schema": {
        "type": "object",
        "properties": {
          "sql": { "type": "string", "description": "SQL query to execute" }
        },
        "required": ["sql"]
      },
      "allowed_callers": ["code_execution_20250825"]
    }
  ]
}
```

### `allowed_callers` 字段

| 取值 | 行为 |
|-------|----------|
| `["direct"]` | 仅传统工具调用（省略时的默认值） |
| `["code_execution_20250825"]` | 只能从 Python 沙箱调用 |
| `["direct", "code_execution_20250825"]` | 两种模式均可用 |

**建议**：每个工具只选一种模式，不要两者都用。这样能给 Claude 更清晰的指引。

### 响应中的 `caller` 字段

每个工具使用块都包含一个 `caller` 字段，让你知道它是如何被调用的：

```json
// Direct (traditional)
{ "caller": { "type": "direct" } }

// Programmatic (from code execution)
{ "caller": { "type": "code_execution_20250825", "tool_id": "srvtoolu_abc123" } }
```

### 进阶模式

**批量处理**——用 1 次推理处理 N 个条目：
```python
regions = ["West", "East", "Central", "North", "South"]
results = {}
for region in regions:
    data = await query_database(f"SELECT SUM(revenue) FROM sales WHERE region='{region}'")
    results[region] = data[0]["revenue"]

top = max(results.items(), key=lambda x: x[1])
print(f"Top region: {top[0]} with ${top[1]:,}")
```

**提前终止**——一旦满足成功条件就停止：
```python
endpoints = ["us-east", "eu-west", "apac"]
for endpoint in endpoints:
    status = await check_health(endpoint)
    if status == "healthy":
        print(f"Found healthy endpoint: {endpoint}")
        break
```

**按条件选择工具：**
```python
file_info = await get_file_info(path)
if file_info["size"] < 10000:
    content = await read_full_file(path)
else:
    content = await read_file_summary(path)
print(content)
```

**数据过滤**——减少 Claude 需要看到的内容：
```python
logs = await fetch_logs(server_id)
errors = [log for log in logs if "ERROR" in log]
print(f"Found {len(errors)} errors")
for error in errors[-10:]:
    print(error)
```

### 模型兼容性

| 模型 | 是否支持 |
|-------|-----------|
| Claude Opus 4.6 | 是 |
| Claude Sonnet 4.6 | 是 |
| Claude Sonnet 4.5 | 是 |
| Claude Opus 4.5 | 是 |

### 约束与限制

| 约束 | 说明 |
|-----------|--------|
| **不支持 Bedrock/Vertex** | 仅限 API 与 Foundry |
| **不支持 MCP 工具** | MCP 连接器工具无法以编程方式调用 |
| **不支持网页搜索/抓取** | PTC 不支持网页工具 |
| **不支持结构化输出** | 与 `strict: true` 工具不兼容 |
| **不支持强制工具选择** | `tool_choice` 无法强制使用 PTC |
| **容器生命周期** | 约 4.5 分钟后过期 |
| **ZDR** | 不在零数据保留（Zero Data Retention）覆盖范围内 |
| **工具结果以字符串传入** | 对外部结果进行校验，防范代码注入风险 |

### 何时使用 PTC

| 适用场景 | 不太适合 |
|----------------|------------|
| 处理需要聚合计算的大型数据集 | 响应简单的单次工具调用 |
| 连续 3 个以上存在依赖关系的工具调用 | 需要立即向用户反馈的工具 |
| 在 Claude 看到结果之前进行过滤/转换 | 极快的操作（开销大于收益） |
| 跨大量条目的并行操作 | |
| 基于中间结果的条件逻辑 | |

### Token 效率

- 编程式调用的工具结果**不会加入 Claude 的上下文**——只有最终的 `stdout` 例外
- 中间处理发生在代码中，而不消耗模型 token
- 以编程方式调用 10 个工具 ≈ 直接调用 10 次所耗 token 的 1/10

---

## 网页搜索/抓取的动态过滤

### 问题

网页搜索与抓取工具会把完整的 HTML 页面倾倒进 Claude 的上下文窗口。其中大部分内容都无关紧要——导航、广告、样板文本。Claude 随后要在所有这些内容上进行推理，浪费 token 并降低准确率。

### 解决方案

Claude 现在会在网页结果进入上下文窗口之前，**编写并执行 Python 代码来过滤它们**。Claude 不再对原始 HTML 进行推理，而是在沙箱中过滤、解析，只提取相关内容。

### 工作方式

**之前：**
```
Query → Search results → Fetch full HTML × N pages → All content enters context → Claude reasons over everything
```

**之后：**
```
Query → Search results → Claude writes filtering code → Code extracts relevant content only → Filtered results enter context
```

### API 配置

使用更新后的工具类型版本，并附带一个 beta 请求头：

```json
{
  "model": "claude-opus-4-6",
  "max_tokens": 4096,
  "tools": [
    {
      "type": "web_search_20260209",
      "name": "web_search"
    },
    {
      "type": "web_fetch_20260209",
      "name": "web_fetch"
    }
  ]
}
```

**需要请求头**：`anthropic-beta: code-execution-web-tools-2026-02-09`

在 Sonnet 4.6 与 Opus 4.6 上使用新版工具类型时**默认启用**。

### 基准测试结果

**BrowseComp**（在网站上查找特定信息）：

| 模型 | 无过滤 | 有过滤 | 提升 |
|-------|-------------------|----------------|-------------|
| Sonnet 4.6 | 33.3% | **46.6%** | +13.3 个百分点 |
| Opus 4.6 | 45.3% | **61.6%** | +16.3 个百分点 |

**DeepsearchQA**（多步研究，F1 分数）：

| 模型 | 无过滤 | 有过滤 | 提升 |
|-------|-------------------|----------------|-------------|
| Sonnet 4.6 | 52.6% | **59.4%** | +6.8 个百分点 |
| Opus 4.6 | 69.8% | **77.3%** | +7.5 个百分点 |

**Token 效率**：输入 token 平均减少 24%。Sonnet 4.6 的成本会下降；Opus 4.6 由于过滤代码更复杂，成本可能略有上升。

### 使用场景

- 筛查技术文档
- 跨多个来源核实引用
- 交叉比对搜索结果
- 多步研究查询
- 在大型页面中挖掘被埋没的特定数据点

---

## 工具搜索工具（Tool Search Tool）

### 问题

一次性加载所有工具定义会浪费上下文。如果你有 50 个 MCP 工具、每个约 1.5K token，那么在用户提问之前就已经消耗了 75K token。

### 解决方案

给不常用的工具标记 `defer_loading: true`。它们会被排除在初始上下文之外。Claude 通过工具搜索工具（Tool Search Tool）按需发现它们。

### 配置

```json
{
  "tools": [
    {
      "type": "mcp_toolset",
      "mcp_server_name": "google-drive",
      "default_config": { "defer_loading": true },
      "configs": {
        "search_files": { "defer_loading": false }
      }
    }
  ]
}
```

### 最佳实践

- 保持 3-5 个最常用工具始终加载，其余延迟加载
- 编写清晰、描述性强的工具名称与描述（搜索依赖它们）
- 在系统提示词中写明可用的能力

### 何时使用

- 工具定义消耗超过 10K token
- 可用工具超过 10 个
- 接入了多个 MCP 服务器
- 工具选项过多导致选择准确率出问题

### Token 节省

工具定义 token 减少约 85%（Anthropic 的基准测试中为 77K → 8.7K）。

### Claude Code 中的对应功能

Claude Code 内置 **MCP 工具搜索自动模式**（自 v2.1.7 起默认启用）。当 MCP 工具描述超过上下文的 10% 时，它们会被延迟加载，并通过 `MCPSearch` 按需发现。可用 `ENABLE_TOOL_SEARCH=auto:N` 配置阈值，N 为上下文百分比（0-100）。

---

## 工具使用示例（Tool Use Examples）

### 问题

JSON schema 定义了结构，却无法表达：
- 何时应包含可选参数
- 哪些参数组合才有意义
- 格式约定（日期格式、ID 模式）
- 嵌套结构的用法

### 解决方案

在工具定义中添加 `input_examples`——在 schema 之外给出具体的使用模式。

### 配置

```json
{
  "name": "create_ticket",
  "description": "Create a support ticket",
  "input_schema": {
    "type": "object",
    "properties": {
      "title": { "type": "string" },
      "priority": { "type": "string", "enum": ["low", "medium", "high", "critical"] },
      "assignee": { "type": "string" },
      "labels": { "type": "array", "items": { "type": "string" } }
    },
    "required": ["title"]
  },
  "input_examples": [
    {
      "title": "Login page returns 500 error",
      "priority": "critical",
      "assignee": "oncall-team",
      "labels": ["bug", "auth", "production"]
    },
    {
      "title": "Add dark mode support",
      "priority": "low",
      "labels": ["feature-request", "ui"]
    },
    {
      "title": "Update API docs for v2 endpoints"
    }
  ]
}
```

### 最佳实践

- 使用**真实的数据**，而不是 "example_value" 这类占位字符串
- 展示**多样性**：最小、部分与完整的规格组合
- 保持精简：**每个工具 1-5 个示例**
- 专注于消除歧义——追求行为上的清晰，而非 schema 的完备
- 展示参数之间的关联（例如 `priority: "critical"` 往往会搭配 `assignee`）

### 效果

在 Anthropic 的基准测试中，复杂参数处理的准确率从 72% 提升到 90%。

---

## 与 Claude Code 的关联

### 对 Claude Code 用户直接适用的部分

| 特性 | Claude Code 现状 | 建议操作 |
|---------|-------------------|--------|
| 工具搜索 | 自 v2.1.7 起内置，即 MCPSearch 自动模式 | MCP 工具较多时，调整 `ENABLE_TOOL_SEARCH=auto:N` |
| 动态过滤 | CLI 中不可用（属于 API 层的网页工具） | 对用 Agent SDK 做网络研究的用户有参考价值 |
| PTC | CLI 中不可用 | 对用 Agent SDK 构建自定义智能体的用户有参考价值 |
| 工具使用示例 | CLI 中不可配置 | 对自定义 MCP 服务器作者有参考价值 |

### 面向 Agent SDK 开发者

如果你正在用 `@anthropic-ai/claude-agent-sdk` 构建智能体，PTC 可以立即上手：

1. 在你的 tools 数组中加入 `code_execution_20250825`
2. 给能从批量处理/过滤中受益的工具设置 `allowed_callers`
3. 实现工具结果循环（暂停 → 提供结果 → 恢复执行）
4. 让工具返回结构化数据（JSON），便于编程式解析

### 面向 MCP 服务器作者

如果你在构建自定义 MCP 服务器，工具使用示例可以改善 Claude 使用你工具的方式：
- 在工具 schema 中添加 `input_examples`
- 在描述中明确写清返回格式（PTC 需要解析它们）

---

## 参考资料

- [Anthropic 工程博客：高级工具使用](https://www.anthropic.com/engineering/advanced-tool-use)
- [编程式工具调用文档](https://platform.claude.com/docs/en/agents-and-tools/tool-use/programmatic-tool-calling)
- [代码执行工具文档](https://platform.claude.com/docs/en/agents-and-tools/tool-use/code-execution-tool)
- [动态过滤改进网页搜索](https://claude.com/blog/improved-web-search-with-dynamic-filtering)
