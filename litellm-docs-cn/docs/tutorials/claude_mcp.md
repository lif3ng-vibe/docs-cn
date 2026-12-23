import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 在 Claude Code 中使用 MCP

本教程展示如何经由 LiteLLM 代理把 MCP 服务器接入 Claude Code。端点、传输方式与凭据的选择见 [MCP 配置参考](../mcp_config_reference)

注意：LiteLLM 同样支持 MCP 服务器的 OAuth。[了解更多](https://docs.litellm.ai/docs/mcp#mcp-oauth)

## 演示

<iframe width="840" height="500" src="https://www.loom.com/embed/e3721fc44e284c559dc4dca67ba7603a" frameBorder="0" allowFullScreen></iframe>

## 连接 MCP 服务器

你可以经由 LiteLLM 代理把 MCP 服务器接入 Claude Code。


1. 把 MCP 服务器加入你的 `config.yaml`

<Tabs>
<TabItem value="github" label="GitHub MCP">

本例把 Github MCP 服务器加入我们的 `config.yaml`

```yaml title="config.yaml" showLineNumbers
mcp_servers:
  github_mcp:
    url: "https://api.githubcopilot.com/mcp"
    transport: "http"
    auth_type: oauth2
    oauth2_flow: authorization_code
    client_id: os.environ/GITHUB_OAUTH_CLIENT_ID
    client_secret: os.environ/GITHUB_OAUTH_CLIENT_SECRET
```

</TabItem>
<TabItem value="atlassian" label="Atlassian MCP">

本例把 Atlassian MCP 服务器加入我们的 `config.yaml`

```yaml title="config.yaml" showLineNumbers
mcp_servers:
  atlassian_mcp:
    url: "https://mcp.atlassian.com/v1/mcp"
    transport: "http"
    auth_type: oauth2
    oauth2_flow: authorization_code
```

</TabItem>
</Tabs>

:::important
`mcp_servers:` 下的服务器名称（例如 `atlassian_mcp`、`github_mcp`）**必须与** Claude Code URL 路径（`/<server_name>/mcp`）中使用的名称一致。不一致会在 OAuth 过程中导致 404 错误。
:::

2. 启动 LiteLLM 代理

由于 Claude Code 的 OAuth 回调需要一个公网可访问的 URL，请通过 ngrok 或类似工具把代理暴露出去。

```bash
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

```bash
# In a separate terminal — expose proxy for OAuth callbacks
ngrok http 4000
```

3. 把 MCP 服务器加入 Claude Code

<Tabs>
<TabItem value="github" label="GitHub MCP">

```bash
claude mcp add --transport http litellm-github https://your-ngrok-url.ngrok-free.dev/github_mcp/mcp \
  --header "x-litellm-api-key: Bearer $LITELLM_API_KEY"
```

</TabItem>
<TabItem value="atlassian" label="Atlassian MCP">

```bash
claude mcp add --transport http litellm-atlassian https://your-ngrok-url.ngrok-free.dev/atlassian_mcp/mcp \
  --header "x-litellm-api-key: Bearer $LITELLM_API_KEY"
```

</TabItem>
</Tabs>

**参数说明**：

| 参数 | 说明 |
|-----------|-------------|
| `--transport http` | MCP 连接使用 HTTP 传输 |
| `litellm-atlassian` | 该 MCP 服务器**在 Claude Code 侧**的名称——可以随意取名 |
| `https://your-ngrok-url.ngrok-free.dev/atlassian_mcp/mcp` | LiteLLM 代理 URL。格式：`<PROXY_URL>/<server_name_on_litellm>/mcp`。其中 `atlassian_mcp` 部分**必须与** LiteLLM 代理配置中 `mcp_servers:` 下的键一致 |
| `--header "x-litellm-api-key: Bearer $LITELLM_API_KEY"` | 用于向代理认证的 LiteLLM 虚拟密钥 |

也可以不使用 `claude mcp add`，而是把 MCP 服务器直接写进 `~/.claude.json` 文件。[见 Claude Code 文档](https://docs.anthropic.com/en/docs/claude-code/mcp)。

:::note
对需要 OAuth 的 MCP 服务器（例如 Atlassian），请用 `x-litellm-api-key` 而不是 `Authorization` 来传 LiteLLM 虚拟密钥。`Authorization` 请求头保留给 OAuth 流程使用。
:::

4. 在 Claude Code 中完成认证

a. 启动 Claude Code

```bash
claude
```

b. 打开 MCP 菜单

```bash
/mcp
```

c. 选择该 MCP 服务器（例如 `litellm-atlassian`）

d. 启动 OAuth 流程

```bash
> 1. Authenticate
 2. Reconnect
 3. Disable
```

e. 完成后你会看到这条成功提示：

<img src={require('../../img/oauth_2_success.png').default} alt="OAuth 2.0 Success" style={{ width: '500px', height: 'auto' }} />

## 让 MCP 工具不占用上下文窗口（tool search） {#keep-mcp-tools-out-of-the-context-window-tool-search}

正常情况下，Claude Code 会把 MCP 工具的 schema 排除在上下文窗口之外，并通过内置的 tool search 按需加载。这条流程要求每个请求都带 `advanced-tool-use-2025-11-20` beta 请求头，且 `tool_reference` 块要在 API 上往返，因此从 Claude Code 2.1.70 起，只要 `ANTHROPIC_BASE_URL` 指向的不是 Anthropic 第一方主机，客户端就会自行关闭 tool search。这个决定在客户端发出任何请求之前就已完成，这就是为什么一旦 Claude Code 经由 LiteLLM 路由，`/context` 就会把所有 MCP 工具 schema 全部内联展示（几百个工具就是数万 Token），也是为什么任何代理侧设置都无法把它重新打开。

LiteLLM 在 `/v1/messages` 上会原样透传该 beta 请求头、`defer_loading` 和 `tool_reference` 块（并把该 beta 名称换算成 Bedrock 与 Vertex AI 的对应名称），所以解决办法在 Claude Code 一侧。tool search 由 `ENABLE_TOOL_SEARCH` **环境变量**控制；必须在 Claude Code 的环境中把它设为 `true`。它没有对应的顶层设置键，所以在设置文件里写一个孤零零的 `"enableToolSearch": true` 不起任何作用。让 Claude Code（2.1.72 或更新版本）保持 tool search 开启：

```bash
export ANTHROPIC_BASE_URL=http://0.0.0.0:4000
export ANTHROPIC_AUTH_TOKEN=sk-<your-litellm-api-key>
export ENABLE_TOOL_SEARCH=true
claude
```

建议把它持久化到 `.claude/settings.json` 的 `env` 块中——可以是项目的 `.claude/settings.json`，也可以是用户级的 `~/.claude/settings.json`（或用托管设置文件覆盖整个团队）——这样每个会话都能自动生效，不必记住那条 export：

```json
{
  "env": {
    "ENABLE_TOOL_SEARCH": "true"
  }
}
```

此后 `/context` 会把 MCP 工具列为 `loaded on-demand`、占 0 Token，Claude 第一次需要某个工具时才通过 `ToolSearch` 加载它的 schema。`ENABLE_TOOL_SEARCH=auto`（或 `auto:N`）只有在工具 schema 超过上下文窗口的 N% 之后才开始延后加载。完整选项列表见 [Claude Code 文档](https://code.claude.com/docs/en/mcp#configure-tool-search)。
