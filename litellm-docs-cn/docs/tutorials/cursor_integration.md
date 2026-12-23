import Image from '@theme/IdealImage';

# Cursor 集成

通过 LiteLLM 路由 Cursor IDE 的请求，获得统一的日志、预算控制以及任意模型的访问能力。要把 Cursor 接入 MCP 工具，请使用 [MCP Configuration Reference](../mcp_config_reference#common-client-configs) 中的 direct-client URL 与请求头

:::info
**支持的模式：** Ask、Plan、Agent。走 base URL 覆盖这条路径时，agent 模式需要 LiteLLM v1.97.0+，它会把 Cursor 智能体发出的 Responses API 请求形态转换为对话补全（chat completions）路径。Cursor 在自己一侧按模式和模型限制自定义 API 密钥的可用性，因此覆盖范围跟随 Cursor 的开关而定。

Cursor 并未正式支持 AI 网关，我们在这里的工作是基于对其 API 的逆向工程尽力而为。Cursor CLI（`agent` / `cursor-agent`）完全无法指向 LiteLLM，见 [Cursor CLI](#cursor-cli-cursor-agent)。
:::

:::warning[找不到 Override OpenAI Base URL？]
较新的 Cursor 版本不再在所有套餐上显示 **Override OpenAI Base URL** 设置。如果你的 Cursor 没有它，请改用下方的 [Azure OpenAI 回退方案](#fallback-azure-openai-settings)，而不是本节的配置方式。
:::

## 速查表

| 设置 | 值 |
|---------|-------|
| Base URL | `<LITELLM_PROXY_BASE_URL>/cursor` |
| API 密钥 | 你的 LiteLLM 虚拟密钥 |
| 模型 | LiteLLM 中的 Public Model Name |

---

## 配置步骤

### 1. 配置 Base URL

打开 **Cursor → Settings → Cursor Settings → Models**。

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-13/f725f154-588d-448d-a1d7-3c8bffaf3cf3/ascreenshot.jpeg?tl_px=0,0&br_px=1376,769&force_format=jpeg&q=100&width=1120.0&wat=1&wat_opacity=0.7&wat_gravity=northwest&wat_url=https://colony-recorder.s3.us-west-1.amazonaws.com/images/watermarks/FB923C_standard.png&wat_pad=263,73)

打开 **Override OpenAI Base URL**，并填入带上 `/cursor` 的代理 URL：

```
https://your-litellm-proxy.com/cursor
```

代理必须能从公网访问：请求是由 Cursor 自己的服务器发出的，而不是你的机器，并带有 `User-Agent: Cursor/1.0`。位于 VPN 或 IP 白名单之后、或使用私有地址的代理，会在任何请求到达 LiteLLM 之前就在 Cursor 一侧失败；[故障排查](#troubleshooting)列出了各种情况下 Cursor 的提示。

![](https://colony-recorder.s3.amazonaws.com/files/2025-12-13/6580de2b-3a59-45b2-b7b6-3ab105d87e74/ascreenshot.jpeg?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIA2JDELI43356LVVTC%2F20251213%2Fus-west-1%2Fs3%2Faws4_request&X-Amz-Date=20251213T224156Z&X-Amz-Expires=900&X-Amz-SignedHeaders=host&X-Amz-Signature=5a1af4ff63d38d51e06d398ed50f10161d690e3e57e9d67c1d23ce5b7ffdefd5)

### 2. 创建虚拟密钥

在 LiteLLM 仪表板中，进入 **Virtual Keys → + Create New Key**。

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-13/1d8156bc-1b12-433f-936d-77f876142e3f/ascreenshot.jpeg?tl_px=0,0&br_px=1376,769&force_format=jpeg&q=100&width=1120.0&wat=1&wat_opacity=0.7&wat_gravity=northwest&wat_url=https://colony-recorder.s3.us-west-1.amazonaws.com/images/watermarks/FB923C_standard.png&wat_pad=240,182)

为密钥命名，并选择它可以访问哪些模型。

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-13/c45843db-b623-442b-b42b-3145ef3ba986/ascreenshot.jpeg?tl_px=0,151&br_px=1376,920&force_format=jpeg&q=100&width=1120.0&wat=1&wat_opacity=0.7&wat_gravity=northwest&wat_url=https://colony-recorder.s3.us-west-1.amazonaws.com/images/watermarks/FB923C_standard.png&wat_pad=453,277)

点击 **Create Key**，然后立即复制它，因为你不会再看到它。

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-13/4022504d-fdba-4e17-b16e-bf8e935cbcad/ascreenshot.jpeg?tl_px=0,101&br_px=1376,870&force_format=jpeg&q=100&width=1120.0&wat=1&wat_opacity=0.7&wat_gravity=northwest&wat_url=https://colony-recorder.s3.us-west-1.amazonaws.com/images/watermarks/FB923C_standard.png&wat_pad=512,277)

把它粘贴到 Cursor 的 **OpenAI API Key** 字段中。

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-13/6b50fc92-9219-4868-aac2-a29d0c063e57/ascreenshot.jpeg?tl_px=251,235&br_px=1627,1004&force_format=jpeg&q=100&width=1120.0&wat=1&wat_opacity=0.7&wat_gravity=northwest&wat_url=https://colony-recorder.s3.us-west-1.amazonaws.com/images/watermarks/FB923C_standard.png&wat_pad=524,276)

### 3. 添加自定义模型

在 Cursor Settings 中点击 **+ Add Custom Model**。

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-13/4e46538e-a876-44c4-a133-bdae664510f3/ascreenshot.jpeg?tl_px=192,8&br_px=1569,777&force_format=jpeg&q=100&width=1120.0&wat=1&wat_opacity=0.7&wat_gravity=northwest&wat_url=https://colony-recorder.s3.us-west-1.amazonaws.com/images/watermarks/FB923C_standard.png&wat_pad=524,276)

从 LiteLLM 仪表板的 **Models + Endpoints** 获取 **Public Model Name**。

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-13/2ee87f64-104a-4b37-8041-c92130a44896/ascreenshot.jpeg?tl_px=0,11&br_px=1376,780&force_format=jpeg&q=100&width=1120.0&wat=1&wat_opacity=0.7&wat_gravity=northwest&wat_url=https://colony-recorder.s3.us-west-1.amazonaws.com/images/watermarks/FB923C_standard.png&wat_pad=331,277)

把名称粘贴到 Cursor 中并打开开关。

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-13/5ab35f93-d417-423f-a359-9811ce18e2c3/ascreenshot.jpeg?tl_px=352,26&br_px=1728,795&force_format=jpeg&q=100&width=1120.0&wat=1&wat_opacity=0.7&wat_gravity=northwest&wat_url=https://colony-recorder.s3.us-west-1.amazonaws.com/images/watermarks/FB923C_standard.png&wat_pad=786,277)

:::warning[内置模型名称]
如果自定义模型的名称与其某个内置模型相同，Cursor 会报错拒绝：`The model "X" is already available as "Y"`。这个检查由 Cursor 在本地执行，发生在任何请求到达 LiteLLM 之前。为同一部署添加一条使用不同 public model name 的 `model_list` 条目，并在 Cursor 中使用该名称：

```yaml
model_list:
  - model_name: litellm-claude-sonnet-5
    litellm_params:
      model: anthropic/{{anthropic}}
```
:::

:::tip[模型变体]
Cursor 的模型选择器可能发出某个模型名的 thinking 和 fast 变体，例如 `claude-opus-5-thinking-high` 或 `claude-opus-5-fast`。LiteLLM v1.97.0+ 会去掉结尾的 `-fast` 和 `-thinking-<effort>` 后缀，其中 `<effort>` 是一个 `reasoning_effort` 取值（`none`、`minimal`、`low`、`medium`、`high`、`xhigh`、`max`），LiteLLM 会把它作为请求的推理力度转发出去，除非请求本身已设置。密钥的模型范围和按模型预算都作用于解析后的模型，因此不需要为这些变体单独建 `model_list` 条目。不带力度级别的裸 `-thinking` 后缀（例如 `claude-opus-5-thinking`）不会被解析，并返回 `Invalid model name`，除非它有自己的 `model_list` 条目
:::

### 4. 测试

用 `Cmd+L` / `Ctrl+L` 打开 **Ask** 模式并选择你的模型。

![](https://colony-recorder.s3.amazonaws.com/files/2025-12-13/d87ee25b-3c6d-4231-ba00-4d841d0612bc/ascreenshot.jpeg?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIA2JDELI43356LVVTC%2F20251213%2Fus-west-1%2Fs3%2Faws4_request&X-Amz-Date=20251213T223855Z&X-Amz-Expires=900&X-Amz-SignedHeaders=host&X-Amz-Signature=75316b8cd2d451f476232bd0ca459c4b6877e788637bf228bbd7d8b319fd1427)

发送一条消息。现在所有请求都会经由 LiteLLM 路由。

![](https://ajeuwbhvhr.cloudimg.io/https://colony-recorder.s3.amazonaws.com/files/2025-12-13/05a5853a-58ed-44bf-a5c2-c14f9003eace/ascreenshot.jpeg?tl_px=0,151&br_px=1728,1117&force_format=jpeg&q=100&width=1120.0)

---

## 回退方案：Azure OpenAI 设置 {#fallback-azure-openai-settings}

如果你的 Cursor 版本没有 **Override OpenAI Base URL** 设置，Cursor 的 Azure OpenAI 设置仍然接受自定义 base URL，并把流量路由到你的 LiteLLM 代理。这条路径使用 LiteLLM 兼容 Azure 的 `/openai/deployments/<deployment>/chat/completions` 路由，它自 2023 年起就存在于 LiteLLM 中，因此无需升级代理。Ask、Plan 和 Agent 模式都能走这条路（已在 Cursor 3.17.21 上验证）；Cursor 的 Azure 客户端在 agent 模式下也发送普通对话补全请求，所以 base URL 覆盖路径要求的 v1.97.0 在这里并不适用。

| 设置 | 值 |
|---------|-------|
| Base URL | `<LITELLM_PROXY_BASE_URL>`（不带 `/cursor` 后缀） |
| Deployment Name | LiteLLM 中的 Public Model Name |
| API 密钥 | 你的 LiteLLM 虚拟密钥 |

### 1. 启用 Azure OpenAI

打开 **Cursor → Settings → Cursor Settings → Models**，展开 **API Keys**，并打开 **Azure OpenAI** 开关。Cursor 会弹出确认对话框，提示某些功能无法计费到 API 密钥；请确认。

填写各字段：

- **Base URL**：你的 LiteLLM 代理 URL，例如 `https://your-litellm-proxy.com`。不要追加 `/cursor`。代理必须能从公网访问：请求由 Cursor 的后端发出，而不是你的机器。
- **Deployment Name**：要使用的 LiteLLM public model name，例如 `{{anthropic}}`。它决定由哪个模型服务每个请求（见下方警告）。
- **API Key**：你的 LiteLLM 虚拟密钥。

### 2. 添加自定义模型

在 Azure OpenAI 开关打开期间，只有自定义模型可用。Cursor 会拒绝自己的模型（Composer、Cursor Grok）并报 `This model does not support custom API keys`；它仍会把内置的 Claude 和 GPT 模型路由到你的代理，但用的是对话补全部署路由所拒绝的 Anthropic Messages 或 Azure Responses 格式，于是这些对话会卡住。点击 **+ Add Custom Model**，输入一个不与内置模型冲突的名称（例如 `litellm-claude`），启用它，并在对话模型选择器中选中它。

想在你的 Cursor 订阅上使用 Composer 或其他内置模型，请关闭 Azure OpenAI 开关；想再次经由 LiteLLM 路由，把它重新打开即可。

:::warning[由 Deployment Name 决定模型]
在这条路径上，Cursor 把每个请求发往 `/openai/deployments/<Deployment Name>/chat/completions`，LiteLLM 服务的正是路径中指名的模型。你在 Cursor 中选择的自定义模型只是一个标签：换选另一个自定义模型并不会改变应答的模型。要切换模型，请编辑 Azure OpenAI 设置中的 **Deployment Name**。建议只保留一个已启用的自定义模型，避免选择器误导你。
:::

### 3. 测试

在 Ask 模式发送一条消息，再试试 Agent 模式。请求会以对话补全的形式出现在你的 LiteLLM 日志中，路径为 `/openai/deployments/<Deployment Name>/chat/completions`，并归到该部署的模型名下。

---

## 连接 MCP 服务器

你也可以通过 LiteLLM 代理把 MCP 服务器接入 Cursor。

关于配置 Cursor MCP 集成的官方说明，请参阅 Cursor 文档：[https://cursor.com/en-US/docs/context/mcp](https://cursor.com/en-US/docs/context/mcp)。

1. 在 Cursor Settings 中，进入 “Tools & MCP” 标签页并点击 “New MCP Server”。

2. 在你的 `mcp.json` 中加入以下配置：

```
{
  "mcpServers": {
    "litellm": {
      "url": "http://localhost:4000/everything/mcp",
      "type": "http",
      "headers": {
        "Authorization": "Bearer sk-LITELLM_VIRTUAL_KEY"
      }
    }
  }
}
```

3. 此后 LiteLLM 的 MCP 会出现在 Cursor 的 “Installed MCP Servers” 下方。

<Image img={require('../../img/cursor_mcp_installed.png')} />

## Cursor Cloud Agents

LiteLLM 也可以前置 Cursor Cloud Agents API，让通过 `api.cursor.com` 启动的智能体享有同样的凭据管理与日志。参见 [Cursor Cloud Agents](../pass_through/cursor.md)。

## Cursor CLI（cursor-agent） {#cursor-cli-cursor-agent}

Cursor CLI（`agent`，安装时也叫 `cursor-agent`）无法指向 LiteLLM 或任何其他网关。它的 `--endpoint` 标志和 `CURSOR_API_ENDPOINT` 变量选择的是 CLI 登录哪个 Cursor 后端，而不是一个 OpenAI 兼容 API：启动时 CLI 会把你的密钥 POST 到 `<endpoint>/auth/exchange_user_api_key` 换取 Cursor 会话令牌，之后的每个请求都是 Cursor 私有的 RPC。Cursor 没有文档说明这个标志，也没有在 CLI 中提供自定义端点或 OpenAI 兼容密钥（[开放的特性请求](https://forum.cursor.com/t/cursor-cli-custom-endpoint-and-api-key-support/129424)）；它唯一的自带凭据选项 `agent bedrock` 仍然经由 Cursor 的后端路由。

把 CLI 指向代理会在触及任何模型之前就失败（已在公开的 Cursor CLI 2026.08.31 版本上验证）：

```shell
export CURSOR_API_KEY=<LITELLM_VIRTUAL_KEY>
agent --endpoint https://your-litellm-proxy.com
```

```
⚠ Warning: The provided API key is invalid.
The API key was loaded from the CURSOR_API_KEY environment variable.
Please check you have the right key, create a new one, or authenticate without it.
```

只要响应状态码低于 500 且未携带 Cursor 会话令牌，CLI 都会打印这条警告（5xx 则会得到固定的 `Failed to reach the Cursor API` 错误），因此一个没有该路由的代理（LiteLLM 在根路径回答 404、在 `/cursor` 下回答 401）看起来和密钥填错的 Cursor 完全一样，代理返回的任何文字都不会出现在屏幕上。要让 Cursor 经由 LiteLLM 路由，请使用本页的 Cursor IDE 配置方式；至于支持自定义端点的终端智能体，参见 [Claude Code](./claude_responses_api.md)、[Codex CLI](../proxy/client_setup/codex_cli.md)、[Gemini CLI](./litellm_gemini_cli.md) 或 [OpenCode](./opencode_integration.md)。

## 故障排查 {#troubleshooting}

| 问题 | 解决办法 |
|-------|----------|
| 模型没有响应 | 检查 base URL 是否以 `/cursor` 结尾，以及密钥是否有该模型的访问权限 |
| Cursor CLI（`agent` / `cursor-agent`）报 `The provided API key is invalid` | Cursor CLI 无法使用网关：`--endpoint` 选择的是 Cursor 后端，而不是 OpenAI 兼容 API，因此在任何缺少 Cursor 认证路由的代理上，它的登录都会以这条警告失败。见 [Cursor CLI](#cursor-cli-cursor-agent) |
| `Invalid API key` / `Unauthorized User API key` | 代理回答 401 时 Cursor 会显示这条信息。API Key 字段必须填 LiteLLM 虚拟密钥（以 `sk-` 开头）；占位值会被拒绝 |
| `User API Key Rate limit exceeded` | 当发往代理的请求得到 429 或 5xx，甚至完全得不到响应时，Cursor 都会显示这条信息——完全无响应正是丢弃 Cursor 服务器流量的 VPN 或 IP 白名单的表现（已在 Cursor 3.18.25 上验证：对话会停在 `Taking longer than expected` 大约一分钟，然后显示这条）。所以原因往往并不是速率限制。先在一台你网络之外的机器上运行 `curl <LITELLM_PROXY_BASE_URL>/cursor/models -H "Authorization: Bearer <LITELLM_VIRTUAL_KEY>"`；如果它卡住不动，说明代理无法从公网访问，LiteLLM 从未收到这些请求。如果它有响应，就去 LiteLLM 日志里查这些请求（它们带着 `User-Agent: Cursor/1.0`）找真正的错误。那里的常见原因是密钥上的 rpm 或 tpm 限制——每个 Cursor 请求都带着约 25k Token 的系统提示词——以及提供商返回的 429 |
| `Network Error` / `We're having trouble connecting to the model provider` | base URL 的主机名在公网上无法解析，例如内部 DNS 名称。Cursor 重试约一分钟期间会显示 `Rate limited by model provider, retrying`，然后显示这条。请使用公网 DNS 能解析的主机名 |
| `Provider returned error: Access to private networks is forbidden` | base URL 指向私有地址（`10.x`、`192.168.x`、`localhost` 等），Cursor 的服务器拒绝调用这类地址。请把代理放到公网地址上 |
| Agent 模式不工作 | 升级到 LiteLLM v1.97.0+，并确认该模型在 Cursor 中支持自定义 API 密钥 |
| Cursor 没有列出你的 LiteLLM 模型 | 升级到 LiteLLM v1.97.0+，该版本提供 `GET /cursor/models`。更早的版本不提供该路由，会回答 401 或 404。可用 `curl <LITELLM_PROXY_BASE_URL>/cursor/models -H "Authorization: Bearer <LITELLM_VIRTUAL_KEY>"` 验证 |
| `The model "X" is already available as "Y"` | Cursor 会拦截与其内置模型同名的名称。请用一个不同的 public model name 添加该模型（见第 3 步中的警告） |
| `This model does not support custom API keys` | 你在自定义 API 密钥已启用的情况下选择了 Cursor 原生模型（Composer、Cursor Grok）。请选择你添加的自定义模型，或关闭 Azure OpenAI 开关以使用订阅上的 Cursor 模型 |
| Azure OpenAI 启用时选了内置模型导致对话卡住 | Cursor 仍会把内置的 Claude 和 GPT 模型路由到你的代理，且使用部署路由拒绝的格式。请选择你添加的自定义模型 |
| 没有 **Override OpenAI Base URL** 设置 | 你的 Cursor 版本不提供它。请使用 [Azure OpenAI 回退方案](#fallback-azure-openai-settings) |
| Azure 回退方案总是用同一个模型应答 | 这是预期行为：由 **Deployment Name** 决定模型，选哪个自定义模型都一样。要切换请编辑 Deployment Name |
