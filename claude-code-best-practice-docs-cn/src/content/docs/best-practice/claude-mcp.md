---
title: MCP 服务器
description: MCP 服务器为 Claude Code 扩展了连接外部工具、数据库与 API 的能力，本指南涵盖日常推荐的 MCP 服务器与配置最佳实践。
---

![最后更新](https://img.shields.io/badge/Last_Updated-Mar%2002%2C%202026%2012%3A30%20PM%20PKT-white?style=flat&labelColor=555)<br>
[![已实现](https://img.shields.io/badge/Implemented-2ea44f?style=flat)](https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/.mcp.json)

MCP（Model Context Protocol）服务器为 Claude Code 扩展了连接外部工具、数据库与 API 的能力。本指南涵盖日常使用的推荐服务器与配置最佳实践。

<table width="100%">
<tr>
<td><a href="/">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="/!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## 日常使用的 MCP 服务器

> *"以为多多益善，一口气装了 15 个 MCP 服务器，结果每天真正用到的只有 4 个。"* — [r/mcp](https://reddit.com/r/mcp/comments/1mj0fxs/)（682 个赞）

| MCP 服务器 | 功能说明 | 相关资源 |
|------------|---------|---------|
| [**Context7**](https://github.com/upstash/context7) | 把最新的库文档拉取进上下文，避免模型因训练数据过时而编造出不存在的 API | [Reddit："目前为止最好用的编程 MCP"](https://reddit.com/r/mcp/comments/1qarjqm/) · [npm](https://www.npmjs.com/package/@upstash/context7-mcp) |
| [**Playwright**](https://github.com/microsoft/playwright-mcp) | 浏览器自动化——自主实现、测试并验证 UI 功能；支持截图、页面导航与表单测试 | [Reddit：前端开发必备](https://reddit.com/r/mcp/comments/1m59pk0/) · [文档](https://playwright.dev/) |
| [**Claude in Chrome**](https://github.com/nicobailon/claude-code-in-chrome-mcp) | 把 Claude 连接到你真实的 Chrome 浏览器——检查控制台、网络请求与 DOM，调试用户实际看到的内容 | [Reddit：调试的"游戏规则改变者"](https://reddit.com/r/mcp/comments/1qarjqm/5_mcps_that_have_genuinely_made_me_10x_faster/nza0i7t/) · [对比报告](/reports/claude-in-chrome-v-chrome-devtools-mcp) |
| [**DeepWiki**](https://github.com/devanshusemwal/deepwiki-mcp) | 为任意 GitHub 仓库抓取结构化的维基式文档——架构、API 表面与模块间关系 | [Reddit："把它和 Context7 一起放到网关后面"](https://reddit.com/r/mcp/comments/1qarjqm/) |
| [**Excalidraw**](https://github.com/antonpk1/excalidraw-mcp-app) | 通过提示词生成手绘风格的 Excalidraw 架构图、流程图与系统设计图 | [GitHub](https://github.com/antonpk1/excalidraw-mcp-app) |

研究（Context7/DeepWiki）-> 调试（Playwright/Chrome）-> 文档化（Excalidraw）

---

## 配置

MCP 服务器配置在项目根目录的 `.mcp.json`（项目级作用域）中，或配置在 `~/.claude.json`（用户级作用域）中。

### 服务器类型

| 类型 | 传输方式 | 示例 |
|------|---------|------|
| **stdio** | 启动一个本地进程 | `npx`、`python`、二进制可执行文件 |
| **http** | 连接到一个远程 URL | HTTP/SSE 端点 |

### `.mcp.json` 示例

```json
{
  "mcpServers": {
    "context7": {
      "command": "npx",
      "args": ["-y", "@upstash/context7-mcp"]
    },
    "playwright": {
      "command": "npx",
      "args": ["-y", "@playwright/mcp"]
    },
    "deepwiki": {
      "command": "npx",
      "args": ["-y", "deepwiki-mcp"]
    },
    "remote-api": {
      "type": "http",
      "url": "https://mcp.example.com/mcp"
    }
  }
}
```

密钥请使用环境变量展开的方式注入，不要把 API 密钥直接提交进 `.mcp.json`：

```json
{
  "mcpServers": {
    "remote-api": {
      "type": "http",
      "url": "https://mcp.example.com/mcp?token=${MCP_API_TOKEN}"
    }
  }
}
```

### MCP 服务器相关设置

`.claude/settings.json` 中的以下设置用于控制 MCP 服务器的审批：

| 键 | 类型 | 说明 |
|-----|------|------|
| `enableAllProjectMcpServers` | boolean | 自动批准 `.mcp.json` 中的全部服务器，不再逐个询问 |
| `enabledMcpjsonServers` | array | 需要自动批准的具体服务器名称白名单 |
| `disabledMcpjsonServers` | array | 需要拒绝的具体服务器名称黑名单 |

### MCP 工具的权限规则

MCP 工具在权限规则中遵循 `mcp__<server>__<tool>` 的命名约定：

```json
{
  "permissions": {
    "allow": [
      "mcp__*",
      "mcp__context7__*",
      "mcp__playwright__browser_snapshot"
    ],
    "deny": [
      "mcp__dangerous-server__*"
    ]
  }
}
```

---

## MCP 作用域

MCP 服务器可以在三个层级上定义：

| 作用域 | 位置 | 用途 |
|-------|------|------|
| **项目** | `.mcp.json`（仓库根目录） | 团队共享的服务器，随 git 一起提交 |
| **用户** | `~/.claude.json`（`mcpServers` 键） | 跨所有项目使用的个人服务器 |
| **子代理** | 代理 frontmatter（`mcpServers` 字段） | 仅作用于某个特定子代理的服务器 |

优先级：子代理 > 项目 > 用户

---

## 参考来源

- [MCP 服务器 — Claude Code 官方文档](https://code.claude.com/docs/en/mcp)
- [Model Context Protocol 规范](https://modelcontextprotocol.io/)
- [真正让我效率提升 10 倍的 5 个 MCP — r/mcp](https://reddit.com/r/mcp/comments/1qarjqm/)
- [MCP 服务器过载讨论 — r/mcp](https://reddit.com/r/mcp/comments/1mj0fxs/)
