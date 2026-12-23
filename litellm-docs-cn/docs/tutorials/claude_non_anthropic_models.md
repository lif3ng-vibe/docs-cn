import Image from '@theme/IdealImage';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 将 Claude Code 路由到非 Anthropic 模型

本教程演示如何通过 LiteLLM 代理，让 Claude Code 使用 OpenAI、Gemini 等非 Anthropic 模型。

:::info 

LiteLLM 会自动在不同提供商的格式之间做转换，因此你可以在保持 Anthropic Messages API 格式的同时，让 Claude Code 使用任何受支持的 LLM 提供商。

:::

## 前置要求

- 已安装 [Claude Code](https://docs.anthropic.com/en/docs/claude-code/overview)
- 所选提供商（OpenAI、Vertex AI 等）的 API 密钥

## 安装

首先，安装带代理支持的 LiteLLM：

```bash
uv tool install 'litellm[proxy]'
```

## 配置

### 1. 配置 config.yaml

创建一个配置文件，写入你想用的非 Anthropic 模型：

<Tabs>
<TabItem value="openai" label="OpenAI">

```yaml
model_list:
  # OpenAI {{openai_large}}
  - model_name: {{openai_large}}
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY
  
  # OpenAI {{openai_small}}
  - model_name: {{openai_small}}
    litellm_params:
      model: openai/{{openai_small}}
      api_key: os.environ/OPENAI_API_KEY
```

设置环境变量：

```bash
export OPENAI_API_KEY="your-openai-api-key"
export LITELLM_MASTER_KEY="sk-<paste-a-long-random-key>"  # Generate a secure key
```

</TabItem>
<TabItem value="gemini" label="Google AI Studio">

```yaml
model_list:
  # Google Gemini
  - model_name: {{gemini_flash}}
    litellm_params:
      model: gemini/{{gemini_flash}}
      api_key: os.environ/GEMINI_API_KEY
```

设置环境变量：

```bash
export GEMINI_API_KEY="your-gemini-api-key"
export LITELLM_MASTER_KEY="sk-<paste-a-long-random-key>"  # Generate a secure key
```

</TabItem>
<TabItem value="vertex_ai" label="Vertex AI">

```yaml
model_list:
  # Google Gemini
  - model_name: vertex-gemini-3.8-flash
    litellm_params:
      model: vertex_ai/{{gemini_flash}}
      vertex_credentials: os.environ/VERTEX_FILE_PATH_ENV_VAR # os.environ["VERTEX_FILE_PATH_ENV_VAR"] = "/path/to/service_account.json" 
      vertex_project: "my-test-project"
      vertex_location: "us-east-1"

  # Anthropic Claude
  - model_name: anthropic-vertex
    litellm_params:
      model: vertex_ai/{{anthropic}}
      vertex_ai_project: "my-test-project"
      vertex_ai_location: "us-east-1"
      vertex_credentials: os.environ/VERTEX_FILE_PATH_ENV_VAR # os.environ["VERTEX_FILE_PATH_ENV_VAR"] = "/path/to/service_account.json" 
```

设置环境变量：

```bash
export VERTEX_FILE_PATH_ENV_VAR="/path/to/service_account.json"
export LITELLM_MASTER_KEY="sk-<paste-a-long-random-key>"  
```

</TabItem>
<TabItem value="multi" label="Azure OpenAI">

```yaml
model_list:
  # Azure OpenAI
  - model_name: azure-gpt-5.6-terra
    litellm_params:
      model: azure/{{openai_large}}
      api_key: os.environ/AZURE_API_KEY
      api_base: os.environ/AZURE_API_BASE
      api_version: "2024-02-01"
```

设置环境变量：

```bash
export AZURE_API_KEY="your-azure-api-key"
export AZURE_API_BASE="https://your-resource.openai.azure.com"
export LITELLM_MASTER_KEY="sk-<paste-a-long-random-key>"
```

</TabItem>
</Tabs>

### 2. 启动 LiteLLM 代理

```bash
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

### 3. 验证安装

测试代理是否正常工作：

<Tabs>
<TabItem value="openai-test" label="OpenAI">

```bash
curl -X POST http://0.0.0.0:4000/v1/messages \
-H "Authorization: Bearer $LITELLM_MASTER_KEY" \
-H "Content-Type: application/json" \
-d '{
    "model": "{{openai_large}}",
    "max_tokens": 1000,
    "messages": [{"role": "user", "content": "What is the capital of France?"}]
}'
```

</TabItem>
<TabItem value="gemini-test" label="Google AI Studio">

```bash
curl -X POST http://0.0.0.0:4000/v1/messages \
-H "Authorization: Bearer $LITELLM_MASTER_KEY" \
-H "Content-Type: application/json" \
-d '{
    "model": "{{gemini_flash}}",
    "max_tokens": 1000,
    "messages": [{"role": "user", "content": "What is the capital of France?"}]
}'
```

</TabItem>
<TabItem value="vertex-test" label="Vertex AI">

```bash
curl -X POST http://0.0.0.0:4000/v1/messages \
-H "Authorization: Bearer $LITELLM_MASTER_KEY" \
-H "Content-Type: application/json" \
-d '{
    "model": "{{gemini_flash}}",
    "max_tokens": 1000,
    "messages": [{"role": "user", "content": "What is the capital of France?"}]
}'
```

</TabItem>
<TabItem value="azure-test" label="Azure OpenAI">

```bash
curl -X POST http://0.0.0.0:4000/v1/messages \
-H "Authorization: Bearer $LITELLM_MASTER_KEY" \
-H "Content-Type: application/json" \
-d '{
    "model": "azure-gpt-5.6-terra",
    "max_tokens": 1000,
    "messages": [{"role": "user", "content": "What is the capital of France?"}]
}'
```

</TabItem>
</Tabs>

### 4. 配置 Claude Code

把 Claude Code 配置为使用你的 LiteLLM 代理：

```bash
export ANTHROPIC_BASE_URL="http://0.0.0.0:4000"
export ANTHROPIC_AUTH_TOKEN="$LITELLM_MASTER_KEY"
```

:::tip
`LITELLM_MASTER_KEY` 让 Claude Code 能访问代理上的所有模型。你也可以在 LiteLLM 管理界面（Admin UI）里创建虚拟密钥（virtual key），把访问范围限制到特定模型。
:::

### 5. 让 Claude Code 使用非 Anthropic 模型

启动 Claude Code 并指定要使用的模型：

```bash
# Use OpenAI {{openai_large}}
claude --model {{openai_large}}

# Use OpenAI {{openai_small}} for faster responses
claude --model {{openai_small}}

# Use Google Gemini
claude --model {{gemini_flash}}

# Use Vertex AI Gemini
claude --model vertex-gemini-3.8-flash

# Use Vertex AI Anthropic Claude
claude --model anthropic-vertex

# Use Azure OpenAI
claude --model azure-gpt-5.6-terra
```

### 6. 用 `/model` 在运行时切换模型

Claude Code 启动之后，可以用内置的 `/model` 命令在 LiteLLM 代理暴露的任意模型之间切换。默认情况下，选择器只显示 Anthropic 内置写死的模型，所以要让它列出 LiteLLM 代理上的模型，必须显式启用**网关模型发现**。

启动 Claude Code 之前，先设置以下环境变量：

```bash
export CLAUDE_CODE_ENABLE_GATEWAY_MODEL_DISCOVERY=1
```

启动时，Claude Code 会向 `ANTHROPIC_BASE_URL`（也就是你的 LiteLLM 代理）请求 `GET /v1/models`，并把返回的每个模型加入 `/model` 选择器，标记为 **From gateway**。在 Claude Code 中运行：

```
/model
```

然后选择任意一个由 LiteLLM 管理的模型（`{{openai_large}}`、`{{gemini_flash}}`、`anthropic-vertex` 等），无需重启会话即可切换。

:::info[要求]

- Claude Code **v2.1.129** 或更高版本。
- `ANTHROPIC_BASE_URL` 必须指向一个以 Anthropic Messages API 格式提供服务的网关，LiteLLM 在 `/v1/messages` 上提供该格式。
- 模型发现是可选开启的。不设置 `CLAUDE_CODE_ENABLE_GATEWAY_MODEL_DISCOVERY=1` 时，Claude Code 不会查询你代理的 `/v1/models`，`/model` 选择器也只显示内置的 Anthropic 模型。已在 Claude Code v2.1.247 上验证：只有设置了该变量，选择器才会给模型标注 **From gateway**。与 `ENABLE_TOOL_SEARCH` 一样，你可以把它持久化到 `.claude/settings.json` 的 `env` 块里。

:::

:::tip[只展示特定模型]

如果你只想让 LiteLLM 模型的一个子集出现在 `/model` 选择器里，可以签发一把只限定这些模型的[虚拟密钥](../proxy/virtual_keys)，并把它用作 `ANTHROPIC_AUTH_TOKEN`。`/v1/models` 只会返回该密钥有权访问的模型。

你也可以通过 `ANTHROPIC_CUSTOM_MODEL_OPTION` 手动添加单个模型条目，用来替代（或补充）模型发现。

:::

### 7. 用 `display_name` 在选择器中显示更友好的名称

`/model` 选择器只保留 id 中包含 `claude` 或 `anthropic` 的网关模型，所以非 Anthropic 模型得取一个带 claude 色彩的名字（例如 `kimi-k3-claude-compatible`）才可能出现；而选择器显示的标签就是这个原始 id。想让路由继续用这个 id、标签却更友好，可以在模型的 `model_info` 下设置 `display_name`：

```yaml
model_list:
  - model_name: kimi-k3-claude-compatible
    litellm_params:
      model: moonshot/kimi-k3
      api_key: os.environ/MOONSHOT_API_KEY
    model_info:
      display_name: Kimi K3
```

此后，Anthropic 形态的 `GET /v1/models` 响应对该条目会返回 `"display_name": "Kimi K3"`，于是选择器列出 **Kimi K3**（标注 From gateway），而每个请求仍使用 `kimi-k3-claude-compatible` 这个 id。没有 `display_name` 的模型继续显示 id，OpenAI 形态的列表不受影响；其他工具里也不会出现重复条目。

### 8. 网关模型报告的上下文窗口

对它认不出属于 Anthropic 的模型名，Claude Code 会套用自己默认的上下文窗口，而网关提供的所有名称都属于这一类。在模型的 `model_info` 下声明 `max_input_tokens`，会改变 `GET /v1/models`、`/model/info` 和 LiteLLM 管理界面报告的数值，也驱动代理自身的[上下文窗口调用前检查与回退](../proxy/reliability.md#上下文窗口回退调用前检查与回退)，但它不会改变客户端显示的数字，也不会改变客户端何时压缩上下文。

客户端这一侧请在 Claude Code 中用 `CLAUDE_CODE_AUTO_COMPACT_WINDOW`（或 `.claude/settings.json` 里的 `autoCompactWindow`）设置，参见[模型配置](https://code.claude.com/docs/en/model-config)。如果模型真实的窗口比客户端假设的小，就值得检查一下，因为客户端会持续填入提供商随后将拒绝的上下文。路由器侧同样存在这种割裂，详见[搭配 Claude Code 与 Claude Desktop 使用 Auto Router](./claude_code_autorouter.md#context-window-shown-in-the-client)。

## 工作原理

LiteLLM 充当统一接口，具体流程是：

1. **接收请求**：从 Claude Code 接收 Anthropic Messages API 格式的请求
2. **转换请求**：把请求转换为目标提供商的格式（OpenAI、Gemini 等）
3. **转发请求**：把请求转发给实际的提供商
4. **转换响应**：把响应转换回 Anthropic Messages API 格式
5. **返回响应**：把响应交还给 Claude Code

这样你就能用 Claude Code 的界面搭配 LiteLLM 支持的任何 LLM 提供商。

## 高级功能

### 负载均衡与回退

配置多个部署并启用自动回退：

```yaml
model_list:
  - model_name: {{openai_large}}  # virtual model name
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY
  
  - model_name: {{openai_large}}  # same virtual name
    litellm_params:
      model: azure/{{openai_large}}
      api_key: os.environ/AZURE_API_KEY
      api_base: os.environ/AZURE_API_BASE

router_settings:
  routing_strategy: simple-shuffle  # Load balance between deployments
  num_retries: 2
  timeout: 30
```

### 用量统计与预算

通过 LiteLLM 管理界面追踪用量并设置预算：

```yaml
general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
  database_url: "postgresql://..."  # Enable database for tracking
  store_model_in_db: true
```

启动代理并启用管理界面：

```bash
litellm --config /path/to/config.yaml --detailed_debug
```

访问 `http://0.0.0.0:4000/ui` 打开管理界面，可以：
- 查看用量分析
- 按用户/密钥设置预算上限
- 监控各提供商的成本
- 创建带特定权限的虚拟密钥


## 支持的提供商

LiteLLM 支持 100 多家提供商。以下是搭配 Claude Code 的一些热门选择：

- **OpenAI**：gpt-5.6-terra、gpt-5.6-luna、o1、o3-mini
- **Google**：Gemini 3.8 Flash、Gemini 3.1 Pro
- **Azure OpenAI**：经由 Azure 使用所有 OpenAI 模型
- **AWS Bedrock**：Llama、Mistral 等模型
- **Vertex AI**：Google Cloud 上的 Gemini、Claude 等模型
- **Groq**：Llama 与 Mixtral 的快速推理
- **Together AI**：Llama、Mixtral 等开源模型
- **DeepSeek**：Deepseek-chat、Deepseek-coder

[查看受支持提供商的完整列表 →](https://docs.litellm.ai/docs/providers)
