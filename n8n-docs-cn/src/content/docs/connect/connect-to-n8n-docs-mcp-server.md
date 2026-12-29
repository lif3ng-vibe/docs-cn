---
title: "连接 n8n 文档 MCP 服务器"
description: "将 AI 工具连接到 n8n 文档模型上下文协议（MCP）服务器，以搜索文档及更广泛的知识库并回答问题。"
---


将 AI 工具连接到 n8n 文档模型上下文协议（Model Context Protocol，MCP）服务器，即可搜索文档及更广泛的知识库并回答问题。

n8n 文档发布了两个[模型上下文协议（MCP）](https://modelcontextprotocol.io/)服务器。将 AI 工具连接到其中一台服务器，就能让它在工作时搜索 n8n 的知识并回答你的问题。

这两台服务器的数据来源不同，请根据你希望 AI 工具如何作答来选择：

| 服务器                  | 来源                                                                                              | 最适合的场景                                                                                                                                                               |
| ----------------------- | ---------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **GitBook 文档服务器** | 仅限已发布的 n8n 文档                                                                          | 搜索并阅读精确的文档页面。文档是唯一、权威的来源。                                                                            |
| **Kapa.ai 服务器**      | 文档、[社区论坛](https://community.n8n.io/)以及 [n8n 博客](https://blog.n8n.io/) | 文档本身覆盖不到的更宽泛问题，例如故障排查和实际使用案例。这也是文档站上 AI Assistant 背后的同一套引擎。 |

你可以两台都连。想要答案立足于文档时用 GitBook 服务器，想要答案来自 n8n 更广泛的知识库时用 Kapa.ai 服务器。

两台服务器都使用 HTTP 传输，因此你的 AI 工具需要支持基于 HTTP 的远程 MCP 服务器。两者都不支持 stdio 或 SSE。

## MCP 服务器 URL

使用你所选服务器对应的端点：

| 服务器              | URL                                |
| ------------------- | ---------------------------------- |
| GitBook 文档服务器 | `https://docs.n8n.io/~gitbook/mcp` |
| Kapa.ai 服务器      | `https://n8n.mcp.kapa.ai`          |

## 连接你的 AI 工具

具体步骤因工具而异，但每个工具都需要用到上文的某个服务器 URL。以下示例会同时配置两台服务器。如果只想连接一台，保留你需要的那个条目并删掉另一个即可。

:::note
Kapa.ai 服务器需要身份验证。首次连接它或首次使用它时，你的 AI 工具会打开基于浏览器的登录流程。按提示批准连接即可。
:::

### Claude Code

在你的终端里运行以下命令：

```bash
claude mcp add --transport http n8n-docs https://docs.n8n.io/~gitbook/mcp
claude mcp add --transport http n8n-kapa https://n8n.mcp.kapa.ai
```

### Cursor

将服务器添加到你的 `mcp.json` 文件中：

```json
{
	"mcpServers": {
		"n8n-docs": {
			"url": "https://docs.n8n.io/~gitbook/mcp"
		},
		"n8n-kapa": {
			"url": "https://n8n.mcp.kapa.ai"
		}
	}
}
```

### VS Code

将服务器添加到你的 `mcp.json` 文件中：

```json
{
	"servers": {
		"n8n-docs": {
			"type": "http",
			"url": "https://docs.n8n.io/~gitbook/mcp"
		},
		"n8n-kapa": {
			"type": "http",
			"url": "https://n8n.mcp.kapa.ai"
		}
	}
}
```

### 其他工具

对于其他任何 MCP 客户端，在其 MCP 设置中添加一个新的远程（HTTP）服务器，并填入服务器 URL：

```
https://docs.n8n.io/~gitbook/mcp
https://n8n.mcp.kapa.ai
```

连接完成后，你的工具就能在工作中随时搜索 n8n 的知识了。

:::note
具体的配置步骤和文件位置因工具与版本而异。关于如何添加远程 MCP 服务器，请查阅你所用工具的文档。想进一步了解 Kapa.ai 服务器，请参阅 [Kapa.ai MCP 文档](https://docs.kapa.ai/overview/build-with-ai)。
:::

## 相关资源

* [Connect](/connect/readme/)
* [n8n API](/connect/n8n-api/)
* [n8n CLI](/connect/n8n-cli/)
* [连接 n8n MCP 服务器](/connect/connect-to-n8n-mcp-server/)
* [创建节点](/connect/create-nodes/)

