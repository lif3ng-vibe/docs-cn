import Image from '@theme/IdealImage';

# Claude Code - 跨所有提供商的 WebSearch

让 Claude Code 的网页搜索工具能在任何提供商（Bedrock、Azure、Vertex 等）上使用。LiteLLM 会自动拦截网页搜索请求并在服务端执行。

<Image img={require('../../img/claude_code_websearch.png')} />

## 代理配置

在你的 `litellm_config.yaml` 中加入 WebSearch 拦截：

```yaml showLineNumbers title="litellm_config.yaml"
model_list:
  - model_name: bedrock-sonnet
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      aws_region_name: us-east-1

# Enable WebSearch interception for providers
litellm_settings:
  callbacks: ["websearch_interception"]
  websearch_interception_params:
    enabled_providers:
      - bedrock
      - azure
      - vertex_ai
    search_tool_name: perplexity-search  # Optional: specific search tool

# Configure search provider
search_tools:
  - search_tool_name: perplexity-search
    litellm_params:
      search_provider: perplexity
      api_key: os.environ/PERPLEXITY_API_KEY
```

## 快速上手

### 1. 配置 LiteLLM 代理

创建 `config.yaml`：

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: bedrock-sonnet
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      aws_region_name: us-east-1

litellm_settings:
  callbacks: ["websearch_interception"]
  websearch_interception_params:
    enabled_providers: [bedrock]

search_tools:
  - search_tool_name: perplexity-search
    litellm_params:
      search_provider: perplexity
      api_key: os.environ/PERPLEXITY_API_KEY
```

想改用 Parallel Search，请设置 `PARALLEL_API_KEY`，并替换 `litellm_settings` 与 `search_tools` 两段：

```yaml showLineNumbers title="Parallel Search configuration"
litellm_settings:
  callbacks: ["websearch_interception"]
  websearch_interception_params:
    enabled_providers: [bedrock]
    search_tool_name: parallel-search

search_tools:
  - search_tool_name: parallel-search
    litellm_params:
      search_provider: parallel_ai
      api_key: os.environ/PARALLEL_API_KEY
```

### 2. 启动代理

```bash showLineNumbers title="Start LiteLLM Proxy"
# For Parallel Search, export PARALLEL_API_KEY=your-key instead.
export PERPLEXITY_API_KEY=your-key
litellm --config config.yaml
```

### 3. 配合 Claude Code 使用

```bash showLineNumbers title="Configure Claude Code"
export ANTHROPIC_BASE_URL=http://localhost:4000
export ANTHROPIC_API_KEY=sk-<your-api-key>
claude
```

现在就可以在 Claude Code 中使用网页搜索了——任何提供商都适用！

## 工作原理

当 Claude Code 发出网页搜索请求时，LiteLLM 会：
1. 拦截原生的 `web_search` 工具
2. 把它转换为 LiteLLM 的标准格式
3. 使用配置的搜索提供商（如 Parallel、Perplexity 或 Tavily）执行搜索
4. 把最终答案返回给 Claude Code

```mermaid
sequenceDiagram
    participant CC as Claude Code
    participant LP as LiteLLM Proxy
    participant B as Bedrock/Azure/etc
    participant P as Configured search provider

    CC->>LP: Request with web_search tool
    Note over LP: Convert native tool<br/>to LiteLLM format
    LP->>B: Request with converted tool
    B-->>LP: Response: tool_use
    Note over LP: Detect web search<br/>tool_use
    LP->>P: Execute search
    P-->>LP: Search results
    LP->>B: Follow-up with results
    B-->>LP: Final answer
    LP-->>CC: Final answer with search results
```

**结果**：Claude Code 一次 API 调用 → 带搜索结果的完整答案

## 支持的提供商

| 提供商 | 原生网页搜索 | 经由 LiteLLM |
|----------|-------------------|--------------|
| **Anthropic** | ✅ 是 | ✅ 是 |
| **Bedrock** | ❌ 否 | ✅ 是 |
| **Azure** | ❌ 否 | ✅ 是 |
| **Vertex AI** | ❌ 否 | ✅ 是 |
| **其他提供商** | ❌ 否 | ✅ 是 |

## 搜索提供商

LiteLLM 支持的任何搜索提供商都能执行 Claude Code 的网页搜索。在 `search_tools` 中设置它的 `search_provider` 取值：

| 提供商 | `search_provider` 取值 | 环境变量 |
|----------|------------------------|----------------------|
| [**Perplexity AI**](../search/perplexity.md) | `perplexity` | `PERPLEXITYAI_API_KEY` |
| [**Tavily**](../search/tavily.md) | `tavily` | `TAVILY_API_KEY` |
| [**Exa AI**](../search/exa_ai.md) | `exa_ai` | `EXA_API_KEY` |
| [**Parallel AI**](../search/parallel_ai.md) | `parallel_ai` | `PARALLEL_AI_API_KEY` |
| [**Google PSE**](../search/google_pse.md) | `google_pse` | `GOOGLE_PSE_API_KEY`、`GOOGLE_PSE_ENGINE_ID` |
| [**DataForSEO**](../search/dataforseo.md) | `dataforseo` | `DATAFORSEO_LOGIN`、`DATAFORSEO_PASSWORD` |
| [**Firecrawl**](../search/firecrawl.md) | `firecrawl` | `FIRECRAWL_API_KEY` |
| [**SearXNG**](../search/searxng.md) | `searxng` | `SEARXNG_API_BASE`（必填） |
| [**Linkup**](../search/linkup.md) | `linkup` | `LINKUP_API_KEY` |
| [**Brave 搜索**](../search/brave.md) | `brave` | `BRAVE_API_KEY` |
| [**fastCRW**](https://fastcrw.com/docs/rest-api) | `fastcrw` | `CRW_API_KEY` |
| [**DuckDuckGo**](https://duckduckgo.com/api) | `duckduckgo` | 无 |
| [**SearchAPI.io**](../search/searchapi.md) | `searchapi` | `SEARCHAPI_API_KEY` |
| [**Serper**](../search/serper.md) | `serper` | `SERPER_API_KEY` |
| [**You.com**](../search/you_com.md) | `you_com` | `YOUCOM_API_KEY`（可选） |
| [**APISerpent**](../search/apiserpent.md) | `apiserpent` | `APISERPENT_API_KEY` |
| [**TinyFish**](https://docs.tinyfish.ai/search-api) | `tinyfish` | `TINYFISH_API_KEY` |
| [**Bedrock AgentCore**](../search/agentcore.md) | `agentcore` | `AGENTCORE_GATEWAY_URL`，AWS 凭据或 `AGENTCORE_GATEWAY_TOKEN` |
| [**Nimble**](../search/nimble.md) | `nimble` | `NIMBLE_API_KEY` |
| [**Grounding with Bing**](../search/bing_grounding.md) | `bing_grounding` | `BING_GROUNDING_PROJECT_ENDPOINT`、`BING_GROUNDING_MODEL`，Azure 凭据或 `BING_GROUNDING_TOKEN` |
| [**DeepSeek**](../search/deepseek.md) | `deepseek` | `DEEPSEEK_API_KEY` |
| [**xAI X Search**](https://docs.x.ai/developers/tools/x-search)（自 v1.109.0 起） | `xai` | `XAI_API_KEY` |
| [**Seltz**](../search/seltz.md) | `seltz` | `SELTZ_API_KEY` |

完整的配置说明与各提供商特有参数见[所有支持的搜索提供商](../search/index.md)。

## 配置选项

### WebSearch 拦截参数

| 参数 | 类型 | 必填 | 说明 | 示例 |
|-----------|------|----------|-------------|---------|
| `enabled_providers` | List[String] | 否 | 要拦截网页搜索的提供商。省略时只拦截 Bedrock。自 v1.114.0 起，`[]` 同样表示只拦截 Bedrock，`["*"]` 则拦截所有提供商（包括 Anthropic）（[详情](../integrations/websearch_interception.md#intercept-every-provider)）。v1.114.0 之前，在 `config.yaml` 里设置其中任何一个都不会拦截任何内容 | `[bedrock, azure, vertex_ai]` |
| `search_tool_name` | String | 否 | `search_tools` 配置中的特定搜索工具。未设置时会使用第一个可用的搜索工具 | `perplexity-search` |

### 支持的提供商取值

在 `enabled_providers` 中使用这些取值：

| 提供商 | 取值 | 说明 |
|----------|-------|-------------|
| AWS Bedrock | `bedrock` | Amazon Bedrock 上的 Claude 模型 |
| Azure OpenAI | `azure` | Azure 托管的模型 |
| Google Vertex AI | `vertex_ai` | Google Cloud Vertex AI |
| 其他任意 | 提供商名称 | 任何 LiteLLM 支持的提供商 |

### 完整配置示例

```yaml showLineNumbers title="Complete config.yaml"
model_list:
  - model_name: bedrock-sonnet
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      aws_region_name: us-east-1

  - model_name: azure-gpt
    litellm_params:
      model: azure/{{openai_large}}
      api_base: https://my-azure.openai.azure.com
      api_key: os.environ/AZURE_API_KEY

litellm_settings:
  callbacks: ["websearch_interception"]
  websearch_interception_params:
    enabled_providers:
      - bedrock        # Enable for AWS Bedrock
      - azure          # Enable for Azure OpenAI
      - vertex_ai      # Enable for Google Vertex
    search_tool_name: perplexity-search  # Optional: use specific search tool

# Configure search tools
search_tools:
  - search_tool_name: perplexity-search
    litellm_params:
      search_provider: perplexity
      api_key: os.environ/PERPLEXITY_API_KEY

  - search_tool_name: tavily-search
    litellm_params:
      search_provider: tavily
      api_key: os.environ/TAVILY_API_KEY
```

**搜索工具的选择逻辑**：
- 指定了 `search_tool_name` → 使用该特定搜索工具
- 未指定 `search_tool_name` → 使用 `search_tools` 列表中的第一个搜索工具
- 在上面的示例中：不设 `search_tool_name` 时会使用 `perplexity-search`（列表第一个）

## 相关文档

- [Claude Code 快速上手](./claude_responses_api.md)
- [Claude Code - 细粒度成本追踪](./claude_code_customer_tracking.md)
- [Claude Code 使用非 Anthropic 模型](./claude_non_anthropic_models.md)
