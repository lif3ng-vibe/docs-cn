import Image from '@theme/IdealImage';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Claude Code 快速上手

本教程演示如何让 Claude Code 通过 LiteLLM 代理调用 Claude 模型。

:::info 

本教程基于 [Anthropic 官方的 LiteLLM 配置文档](https://code.claude.com/docs/en/llm-gateway#litellm-configuration)。通过这套集成，你可以在 Claude Code 中使用任何 LiteLLM 支持的模型，并获得统一的认证、用量统计与成本控制。

:::

<br />

### 视频演示

<iframe width="840" height="500" src="https://www.loom.com/embed/3c17d683cdb74d36a3698763cc558f56" frameBorder="0" allowFullScreen></iframe>

## 前置要求

- 已安装 [Claude Code](https://docs.anthropic.com/en/docs/claude-code/overview)
- 所选提供商的 API 密钥

## 安装

首先，安装带代理支持的 LiteLLM：

```bash
uv tool install 'litellm[proxy]'
```

### 1. 配置 config.yaml

使用环境变量创建一份安全的配置：

```yaml
model_list:
  # Configure the models you want to use
  - model_name: claude-opus-4-7
    litellm_params:
      model: anthropic/claude-opus-4-7
      api_key: os.environ/ANTHROPIC_API_KEY

  - model_name: claude-sonnet-4-6
    litellm_params:
      model: anthropic/claude-sonnet-4-6
      api_key: os.environ/ANTHROPIC_API_KEY

  - model_name: claude-haiku-4-5-20251001
    litellm_params:
      model: anthropic/claude-haiku-4-5-20251001
      api_key: os.environ/ANTHROPIC_API_KEY

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

设置环境变量：

```bash
export ANTHROPIC_API_KEY="your-anthropic-api-key"
export LITELLM_MASTER_KEY="sk-<paste-a-long-random-key>"  # Generate a secure key
```

:::tip
你也可以把 `ANTHROPIC_API_KEY` 存放在代理目录下的 `.env` 文件里，LiteLLM 启动时会自动加载它。
:::

### 2. 启动代理

```bash
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

### 3. 验证安装

测试代理是否正常工作：

```bash
curl -X POST http://0.0.0.0:4000/v1/messages \
-H "Authorization: Bearer $LITELLM_MASTER_KEY" \
-H "Content-Type: application/json" \
-d '{
    "model": "claude-opus-4-7",
    "max_tokens": 1000,
    "messages": [{"role": "user", "content": "What is the capital of France?"}]
}'
```

### 4. 配置 Claude Code

#### 静态 API 密钥

把一个固定的 LiteLLM 密钥设为 `ANTHROPIC_AUTH_TOKEN`：

```bash
export ANTHROPIC_AUTH_TOKEN="$LITELLM_KEY"
```

:::tip
`$LITELLM_KEY` 可以是代理的**主密钥**（master key），也可以是**虚拟密钥**（virtual key）。主密钥让 Claude Code 能访问代理上的所有模型；虚拟密钥则只能访问该密钥有权访问的模型。
:::

#### 方法 1：统一端点（推荐）

把 Claude Code 配置为使用 LiteLLM 的统一端点：

```bash
export ANTHROPIC_BASE_URL="http://0.0.0.0:4000"
```

#### 方法 2：提供商专属透传端点

也可以改用 Anthropic 透传（passthrough）端点：

```bash
export ANTHROPIC_BASE_URL="http://0.0.0.0:4000/anthropic"
```

#### 用辅助脚本动态获取 API 密钥

如果需要轮换密钥或按用户认证，Claude Code 可以改为运行一个脚本来获取密钥（例如 JWT），而不是使用静态的 `ANTHROPIC_AUTH_TOKEN`。

1. 创建一个 API 密钥辅助脚本：

```bash
#!/bin/bash
# ~/bin/get-litellm-key.sh

# Example: Generate JWT token
jwt encode \
  --secret="${JWT_SECRET}" \
  --exp="+1h" \
  '{"user":"'${USER}'","team":"engineering"}'
```

2. 配置 Claude Code 设置以使用该辅助脚本：

```json
{
  "apiKeyHelper": "~/bin/get-litellm-key.sh"
}
```

3. 设置令牌刷新间隔：

```bash
# Refresh every hour (3600000 ms)
export CLAUDE_CODE_API_KEY_HELPER_TTL_MS=3600000
```

这个值会作为 `Authorization` 和 `X-Api-Key` 请求头发送。`apiKeyHelper` 的优先级低于 `ANTHROPIC_AUTH_TOKEN` 或 `ANTHROPIC_API_KEY`。

### 5. 使用 Claude Code

以想用的模型启动 Claude Code：

```bash
# Specify model at startup (Opus 4.7 — newest Claude Code model)
claude --model claude-opus-4-7

# Or specify a different model
claude --model claude-sonnet-4-6
claude --model claude-haiku-4-5-20251001

# Or change model during a session
claude
/model claude-opus-4-7
```

也可以用环境变量设置默认模型：

```bash
export ANTHROPIC_DEFAULT_OPUS_MODEL=claude-opus-4-7
export ANTHROPIC_DEFAULT_SONNET_MODEL=claude-sonnet-4-6
export ANTHROPIC_DEFAULT_HAIKU_MODEL=claude-haiku-4-5-20251001
claude
```

### 使用 1M 上下文窗口

Claude Code 支持通过 `[1m]` 后缀使用扩展上下文（100 万 token）：

```bash
# Use Opus 4.7 with 1M context (requires quotes in shell)
claude --model 'claude-opus-4-7[1m]'

# Inside a Claude Code session (no quotes needed)
/model claude-opus-4-7[1m]
```

:::warning
**重要**：在 shell 中把 `--model` 与 `[1m]` 一起使用时，必须加引号，以免 shell 把方括号当作模式解释。
:::

**工作原理：**
- Claude Code 在发送给 LiteLLM 之前会先剥掉 `[1m]` 后缀
- Claude Code 会自动添加 `anthropic-beta: context-1m-2025-08-07` 请求头
- LiteLLM 配置中的模型名**不要**包含 `[1m]`

**验证 1M 上下文已生效：**
```bash
/context
# Should show: 21k/1000k tokens (2%)
```

示例对话：

## 故障排查

常见问题与解决方法：

**Claude Code 连不上：**
- 确认代理正在运行：`curl http://0.0.0.0:4000/health`
- 检查 `ANTHROPIC_BASE_URL` 是否设置正确
- 确认 `ANTHROPIC_AUTH_TOKEN` 与你的 LiteLLM 主密钥一致

**认证错误：**
- 确认环境变量已设置：`echo $LITELLM_MASTER_KEY`
- 检查 API 密钥是否有效、额度是否充足
- 确认 `ANTHROPIC_AUTH_TOKEN` 与你的 LiteLLM 主密钥一致

**找不到模型：**
- 确保 Claude Code 里的模型名与 `config.yaml` 中的完全一致
- 用 `--model` 参数或环境变量指定模型
- 查看 LiteLLM 日志获取详细报错信息

**MCP 工具塞满上下文窗口：**
- 当 `ANTHROPIC_BASE_URL` 不是 Anthropic 第一方主机时，Claude Code 会关闭自己的工具搜索，于是 `/context` 显示的是全部内联进来的 MCP 工具 schema，而不是 `loaded on-demand`
- 设置 `ENABLE_TOOL_SEARCH=true` 环境变量，最好放在 `.claude/settings.json` 的 `env` 块里；参见[让 MCP 工具不占用上下文窗口](./claude_mcp.md#keep-mcp-tools-out-of-the-context-window-tool-search)

## 使用 Bedrock/Vertex AI/Azure Foundry 模型

扩展你的配置，支持多个提供商和模型：

:::tip[接入提供商之前，先查看实时兼容性]

Claude Code 各功能与每个提供商（Anthropic、Bedrock、Vertex AI、Azure）之间的兼容性，会随 Claude Code 和 LiteLLM 的版本更新而变化。[Claude Code × LiteLLM 兼容性矩阵](https://docs.litellm.ai/docs/claude_code_compatibility)每天针对最新的稳定版 LiteLLM 代理重新生成，覆盖 Haiku 4.5、Sonnet 4.6 与 Opus 4.7。接入之前请先查看哪些 `(feature, provider)` 单元格目前是绿色。

:::

<Tabs>
<TabItem value="multi-provider" label="Multi-Provider Setup">

```yaml
model_list:
  # Anthropic models
  - model_name: claude-opus-4-7
    litellm_params:
      model: anthropic/claude-opus-4-7
      api_key: os.environ/ANTHROPIC_API_KEY

  - model_name: claude-sonnet-4-6
    litellm_params:
      model: anthropic/claude-sonnet-4-6
      api_key: os.environ/ANTHROPIC_API_KEY

  # AWS Bedrock (Invoke — recommended for Claude Code today, see note below)
  - model_name: claude-bedrock-opus
    litellm_params:
      model: bedrock/invoke/us.anthropic.claude-opus-4-7
      aws_access_key_id: os.environ/AWS_ACCESS_KEY_ID
      aws_secret_access_key: os.environ/AWS_SECRET_ACCESS_KEY
      aws_region_name: us-west-2

  - model_name: claude-bedrock-sonnet
    litellm_params:
      model: bedrock/invoke/us.anthropic.claude-sonnet-4-6
      aws_access_key_id: os.environ/AWS_ACCESS_KEY_ID
      aws_secret_access_key: os.environ/AWS_SECRET_ACCESS_KEY
      aws_region_name: us-west-2

  - model_name: claude-bedrock-haiku
    litellm_params:
      model: bedrock/invoke/us.anthropic.claude-haiku-4-5-20251001-v1:0
      aws_access_key_id: os.environ/AWS_ACCESS_KEY_ID
      aws_secret_access_key: os.environ/AWS_SECRET_ACCESS_KEY
      aws_region_name: us-west-2

  # Azure Foundry
  - model_name: claude-opus-azure
    litellm_params:
      model: azure_ai/claude-opus-4-7
      api_key: os.environ/AZURE_AI_API_KEY
      api_base: os.environ/AZURE_AI_API_BASE # https://my-resource.services.ai.azure.com/anthropic

  # Google Vertex AI
  - model_name: claude-opus-vertex
    litellm_params:
      model: vertex_ai/claude-opus-4-7
      vertex_ai_project: "my-test-project"
      vertex_ai_location: "us-east5"
      vertex_credentials: os.environ/VERTEX_FILE_PATH_ENV_VAR # os.environ["VERTEX_FILE_PATH_ENV_VAR"] = "/path/to/service_account.json"

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

无需改动代码即可切换模型：

```bash
# Use Anthropic API directly (newest Claude Code model)
claude --model claude-opus-4-7

# Use Bedrock deployment (Opus 4.7 via Invoke)
claude --model claude-bedrock-opus

# Use Azure Foundry deployment
claude --model claude-opus-azure

# Use Vertex AI deployment
claude --model claude-opus-vertex
```

</TabItem>
</Tabs>

### Claude Code 的 Bedrock 专属设置

在针对 Bedrock 后端模型启动 `claude` 之前，请先确认下面两件事。

:::note[临时变通方案]

下面的 Invoke 偏好是临时措施。LiteLLM 已经在网关内基于 Bedrock 重新实现了许多 Anthropic API 功能，并且正在稳步扩展 Converse 路径上的覆盖范围。用不了多久，这个变通方法就不再需要了。

:::

#### 1. 优先使用 Bedrock Invoke

在上面的配置中，Bedrock 模型使用了 `bedrock/invoke/<model-id>` 前缀，这是当前对 Claude Code 流量更顺畅的路径。如果你想尝试 Converse，把前缀从 `bedrock/invoke/` 换成 `bedrock/converse/`，并在兼容性矩阵中查看你需要的功能。

#### 2. 不要设置 `CLAUDE_CODE_DISABLE_EXPERIMENTAL_BETAS`

本指南早前的版本让 Bedrock 用户设置 `CLAUDE_CODE_DISABLE_EXPERIMENTAL_BETAS=1`，以避免 `400 invalid beta flag` 错误。LiteLLM 现在会丢弃 Bedrock 不接受的 beta 请求头，v1.109.0 修复了 Bedrock Invoke 上最后一个 `invalid beta flag` 错误，因此无需该变量，Claude Code 也能在 Bedrock 上正常工作。

这个变量还会关闭 auto 模式的[服务端检查](https://code.claude.com/docs/en/permission-modes#server-side-classifier-review)。此后 Claude Code 会自己发送分类器请求，这些请求[会计入你的 Token 用量](https://code.claude.com/docs/en/auto-mode-classifier-billing)，且 `/status` 会显示 `Auto mode server: Disabled`。如果你之前设置过它，请从 `~/.claude/settings.json` 的 `env` 块、项目的 `.claude/settings.json` 或 `.claude/settings.local.json`，以及你的 shell 配置文件中移除它。然后彻底退出并重新打开 Claude Code；对 VS Code 与 JetBrains 插件，请重启你的 IDE。

如果你仍需要这个变量——例如使用的代理版本低于 v1.109.0、会返回 `400 invalid beta flag`——请在它旁边把 `CLAUDE_CODE_AUTO_MODE_SERVER` 设为 `1`。在 Claude Code 2.1.319 及更高版本上，这可以保持服务端检查开启。

```json title="~/.claude/settings.json"
{
  "env": {
    "CLAUDE_CODE_DISABLE_EXPERIMENTAL_BETAS": "1",
    "CLAUDE_CODE_AUTO_MODE_SERVER": "1"
  }
}
```

要确认检查已开启，让 Claude Code 跑一次工具调用，然后运行 `/status` 并查看 `Auto mode server: Enabled`。

<Image img={require('../../img/release_notes/claude_code_demo.png')} style={{ width: '500px', height: 'auto' }} />

