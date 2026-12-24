---
title: "MCP 客户端连接示例"
description: "Lovable、Claude Desktop、Claude Code、Codex、Gemini CLI、Cursor、VS Code、Windsurf 以及 Google ADK 智能体的连接命令与配置，可直接复制使用。"
---


Lovable、Claude Desktop、Claude Code、Codex、Gemini CLI、Cursor、VS Code、Windsurf 以及 Google ADK 智能体的连接命令与配置，可直接复制使用。

这些示例给出了将特定客户端连接到 n8n MCP 服务器的确切命令与配置。使用之前，请先在实例上[启用 MCP 访问](/connect/connect-to-n8n-mcp-server/#enabling-mcp-access)并选择一种身份验证方式，参见[连接 MCP 客户端](/connect/connect-to-n8n-mcp-server/#setting-up-mcp-authentication)。

:::note
**连接客户端** 对话框（n8n 2.33.0 起可用）提供一键配置来连接 Claude.ai、Cursor 和 VS Code，并为 Claude Code、Codex、Gemini CLI、ChatGPT 和 Windsurf 提供交互式配置步骤。如何打开该对话框并选择你的客户端，参见[使用 OAuth（推荐）](/connect/connect-to-n8n-mcp-server/#using-oauth2)。

如果 n8n 没有为你的目标客户端显示交互式步骤，或者你需要查阅参考或手动配置，下面这些示例就派上用场。
:::

以下示例都使用 `https://`。如果你的实例通过纯 HTTP 提供服务（例如本地安装的 `http://localhost:5678`），请改用 `http://`。无论哪种情况，直接从 n8n 复制完整的 **服务器 URL** 都能得到正确的前缀。

## 将 Lovable 连接到 n8n MCP 服务器 <a id="connecting-lovable-to-n8n-mcp-server"></a>

1. 在 Lovable 中配置 MCP Server（OAuth）。
   * 进入你的工作区 **Settings > Integrations**。
   * 在 **MCP Servers** 部分，找到 **n8n** 并点击 **Connect**。
   * 填入你的 n8n 服务器 URL：即 **连接客户端** 对话框中显示的 **服务器 URL** 值。
   * 保存连接。如果成功，n8n 会跳转到授权页面，让你批准 Lovable 的访问。
2. 验证连通性。
   * 连接后，Lovable 可以查询启用了 MCP 访问的工作流。
   * **示例**：让 Lovable 构建一个列出用户并支持删除操作的工作流 UI。

## 将 Claude Desktop 连接到 n8n MCP 服务器 <a id="connecting-claude-desktop-to-n8n-mcp-server"></a>

**使用 OAuth（推荐）**

1. 在 Claude Desktop 中进入 **Settings** > **Connectors**。
2. 点击 **Add custom connector**。
3. 填写以下信息：
   * **名称**：n8n MCP
   * **远程 MCP 服务器 URL**：即 **连接客户端** 对话框中显示的 **服务器 URL** 值。它以 `/mcp-server/http` 结尾，形如 `https://<your-n8n-domain>/mcp-server/http`。这不是你的 n8n 编辑器地址，不要粘贴浏览器地址栏里的 URL。
4. 保存连接器。
5. 在提示出现时，批准 Claude Desktop 的访问。

**使用 API 密钥**

在 `claude_desktop_config.json` 文件中添加以下条目：

```json
"mcpServers": {
  "n8n-mcp": {
    "command": "npx",
    "args": [
    "-y",
    "supergateway",
    "--streamableHttp",
    "https://<your-n8n-domain>/mcp-server/http",
    "--header",
    "Authorization:Bearer <YOUR_N8N_MCP_TOKEN>"
    ]
  }
}
```

其中的占位符请替换为：

* `<your-n8n-domain>`：你的 n8n 域名，不带 `https://` 前缀。在 n8n Cloud 上是 `your-instance.app.n8n.cloud`；自托管时则是服务 n8n 编辑器的域名，例如 `n8n.example.com`。完整的服务器 URL 可在 n8n 的 **实例设置** > **实例级 MCP > 连接客户端 > 服务器 URL** 中找到。

## 将 Claude Code 连接到 n8n MCP 服务器 <a id="connecting-claude-code-to-n8n-mcp-server"></a>

**方式 1：使用 OAuth 进行身份验证（推荐）**

使用以下 CLI 命令：

```bash
claude mcp add --transport http n8n https://<your-n8n-domain>/mcp-server/http
```

或在 `claude.json` 文件中添加以下条目：

```json
{
    "mcpServers": {
        "n8n": {
            "type": "http",
            "url": "https://<your-n8n-domain>/mcp-server/http"
        }
    }
}
```

其中的占位符请替换为：

* `<your-n8n-domain>`：你的 n8n 域名，不带 `https://` 前缀。在 n8n Cloud 上是 `your-instance.app.n8n.cloud`；自托管时则是服务 n8n 编辑器的域名，例如 `n8n.example.com`。完整的服务器 URL 可在 n8n 的 **实例设置** > **实例级 MCP > 连接客户端 > 服务器 URL** 中找到。

在 Claude Code 中运行 `/mcp` 并选择 **n8n**，即可完成 OAuth 授权。

**方式 2：使用 API 密钥进行身份验证**

使用以下 CLI 命令：

```bash
claude mcp add --transport http n8n-mcp https://<your-n8n-domain>/mcp-server/http \
  --header "Authorization: Bearer <YOUR_N8N_MCP_TOKEN>"
```

或在 `claude.json` 文件中添加以下条目：

```json
{
    "mcpServers": {
        "n8n-mcp": {
            "type": "http",
            "url": "https://<your-n8n-domain>/mcp-server/http",
            "headers": {
                "Authorization": "Bearer <YOUR_N8N_MCP_TOKEN>"
            }
        }
    }
}
```

其中的占位符请替换为：

* `<your-n8n-domain>`：你的 n8n 域名，不带 `https://` 前缀。在 n8n Cloud 上是 `your-instance.app.n8n.cloud`；自托管时则是服务 n8n 编辑器的域名，例如 `n8n.example.com`。完整的服务器 URL 可在 n8n 的 **实例设置** > **实例级 MCP > 连接客户端 > 服务器 URL** 中找到。
* `<YOUR_N8N_MCP_TOKEN>`：你生成的令牌

## 将 Codex CLI 连接到 n8n MCP 服务器 <a id="connecting-codex-cli-to-n8n-mcp-server"></a>

**方式 1：使用 OAuth 进行身份验证（推荐）**

使用以下 CLI 命令：

```bash
codex mcp add n8n --url "https://<your-n8n-domain>/mcp-server/http"
```

或在 `~/.codex/config.toml` 文件中添加以下条目：

```toml
[features]
experimental_use_rmcp_client = true

[mcp_servers.n8n]
url = "https://<your-n8n-domain>/mcp-server/http"
```

:::note
`[features]` 代码块用于启用 Codex 的 HTTP MCP 客户端。较旧的 Codex 版本必须有它；较新的版本会忽略它。
:::

其中的占位符请替换为：

* `<your-n8n-domain>`：你的 n8n 域名，不带 `https://` 前缀。在 n8n Cloud 上是 `your-instance.app.n8n.cloud`；自托管时则是服务 n8n 编辑器的域名，例如 `n8n.example.com`。完整的服务器 URL 可在 n8n 的 **实例设置** > **实例级 MCP > 连接客户端 > 服务器 URL** 中找到。

运行 `codex mcp login n8n` 即可完成 OAuth 授权。

**方式 2：使用 API 密钥进行身份验证**

在 `~/.codex/config.toml` 文件中添加以下条目：

```toml
[features]
experimental_use_rmcp_client = true

[mcp_servers.n8n-mcp]
url = "https://<your-n8n-domain>/mcp-server/http"
http_headers = { "authorization" = "Bearer <YOUR_N8N_MCP_TOKEN>" }
```

其中的占位符请替换为：

* `<your-n8n-domain>`：你的 n8n 域名，不带 `https://` 前缀。在 n8n Cloud 上是 `your-instance.app.n8n.cloud`；自托管时则是服务 n8n 编辑器的域名，例如 `n8n.example.com`。完整的服务器 URL 可在 n8n 的 **实例设置** > **实例级 MCP > 连接客户端 > 服务器 URL** 中找到。
* `<YOUR_N8N_MCP_TOKEN>`：你生成的令牌

## 将 Gemini CLI 连接到 n8n MCP 服务器 <a id="connecting-gemini-cli-to-n8n-mcp-server"></a>

使用以下 CLI 命令：

```bash
gemini mcp add --transport http n8n https://<your-n8n-domain>/mcp-server/http
```

或在 `~/.gemini/settings.json` 文件中添加以下条目：

```json
{
    "mcpServers": {
        "n8n": {
            "httpUrl": "https://<your-n8n-domain>/mcp-server/http"
        }
    }
}
```

其中的占位符请替换为：

* `<your-n8n-domain>`：你的 n8n 域名，不带 `https://` 前缀。在 n8n Cloud 上是 `your-instance.app.n8n.cloud`；自托管时则是服务 n8n 编辑器的域名，例如 `n8n.example.com`。完整的服务器 URL 可在 n8n 的 **实例设置** > **实例级 MCP > 连接客户端 > 服务器 URL** 中找到。

在 Gemini CLI 中运行 `/mcp` 并选择 **n8n**，即可完成 OAuth 授权。

## 将 Cursor 连接到 n8n MCP 服务器 <a id="connecting-cursor-to-n8n-mcp-server"></a>

在 **连接客户端** 对话框中，从 **你的客户端** 选择 **Cursor**，然后选择 **一键配置**，即可打开 Cursor 并自动添加 n8n 服务器。当 Cursor 跳回 n8n 时批准访问。

或在 `~/.cursor/mcp.json` 文件（或项目的 `.cursor/mcp.json`）中添加以下条目：

```json
{
  "mcpServers": {
    "n8n": {
      "type": "streamable-http",
      "url": "https://<your-n8n-domain>/mcp-server/http"
    }
  }
}
```

其中的占位符请替换为：

* `<your-n8n-domain>`：你的 n8n 域名，不带 `https://` 前缀。在 n8n Cloud 上是 `your-instance.app.n8n.cloud`；自托管时则是服务 n8n 编辑器的域名，例如 `n8n.example.com`。完整的服务器 URL 可在 n8n 的 **实例设置** > **实例级 MCP > 连接客户端 > 服务器 URL** 中找到。

## 将 VS Code 连接到 n8n MCP 服务器 <a id="connecting-vs-code-to-n8n-mcp-server"></a>

在 **连接客户端** 对话框中，从 **你的客户端** 选择 **VS Code**，然后选择 **一键配置**，即可打开 VS Code 并自动添加 n8n 服务器。当 VS Code 跳回 n8n 时批准访问。

或在你工作区的 `.vscode/mcp.json` 文件中添加以下条目：

```json
{
  "servers": {
    "n8n": {
      "type": "http",
      "url": "https://<your-n8n-domain>/mcp-server/http"
    }
  }
}
```

其中的占位符请替换为：

* `<your-n8n-domain>`：你的 n8n 域名，不带 `https://` 前缀。在 n8n Cloud 上是 `your-instance.app.n8n.cloud`；自托管时则是服务 n8n 编辑器的域名，例如 `n8n.example.com`。完整的服务器 URL 可在 n8n 的 **实例设置** > **实例级 MCP > 连接客户端 > 服务器 URL** 中找到。

## 将 Windsurf 连接到 n8n MCP 服务器 <a id="connecting-windsurf-to-n8n-mcp-server"></a>

在 `~/.codeium/windsurf/mcp_config.json` 文件中添加以下条目：

```json
{
  "mcpServers": {
    "n8n": {
      "serverUrl": "https://<your-n8n-domain>/mcp-server/http"
    }
  }
}
```

其中的占位符请替换为：

* `<your-n8n-domain>`：你的 n8n 域名，不带 `https://` 前缀。在 n8n Cloud 上是 `your-instance.app.n8n.cloud`；自托管时则是服务 n8n 编辑器的域名，例如 `n8n.example.com`。完整的服务器 URL 可在 n8n 的 **实例设置** > **实例级 MCP > 连接客户端 > 服务器 URL** 中找到。

在 Windsurf 首次尝试连接并跳转到 n8n 时，批准访问。

## 将 Google ADK 智能体连接到 n8n MCP 服务器 <a id="connecting-google-adk-agent-to-n8n-mcp-server"></a>

以下是创建一个连接远程 n8n MCP 服务器的智能体的示例代码：

```python
from google.adk.agents import Agent
from google.adk.tools.mcp_tool import McpToolset
from google.adk.tools.mcp_tool.mcp_session_manager import StreamableHTTPServerParams

N8N_INSTANCE_URL = "https://n8n.example.com"
N8N_MCP_TOKEN = "YOUR_N8N_MCP_TOKEN"

root_agent = Agent(
    model="gemini-2.5-pro",
    name="n8n_agent",
    instruction="Help users manage and execute workflows in n8n",
    tools=[
        McpToolset(
            connection_params=StreamableHTTPServerParams(
                url=f"{N8N_INSTANCE_URL}/mcp-server/http",
                headers={
                    "Authorization": f"Bearer {N8N_MCP_TOKEN}",
                },
            ),
        )
    ],
)
```

其中的占位符请替换为：

* `N8N_INSTANCE_URL`：你的 n8n 实例的基础 URL。在 n8n Cloud 上是 `https://your-instance.app.n8n.cloud`；自托管时则是你自己的 URL，例如 `https://n8n.example.com`。完整的服务器 URL 可在 n8n 的 **实例设置** > **实例级 MCP > 连接客户端 > 服务器 URL** 中找到。
* `YOUR_N8N_MCP_TOKEN`：你生成的访问令牌

更多细节请参阅 [Connect ADK agent to n8n](https://google.github.io/adk-docs/tools/third-party/n8n/)。

## 故障排查

如果按上述步骤客户端仍无法连接，请参阅 MCP 服务器主页的[故障排查](/connect/connect-to-n8n-mcp-server/#troubleshooting)。

## 相关资源

* [连接 n8n MCP 服务器](/connect/connect-to-n8n-mcp-server/)
* [MCP 服务器工具参考](/connect/connect-to-n8n-mcp-server/mcp-server-tools-reference/)

