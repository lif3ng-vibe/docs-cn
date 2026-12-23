# Claude Code - 削减成本

Claude Code 是现代工程组织里输入 Token 消耗最大的来源之一。冗长的工具循环、大体积的文件读取、以及带数百个工具的 MCP 目录，会把每个请求推向上下文窗口的顶部，账单也随之水涨船高。

如果 Claude Code 已经指向一个 LiteLLM 代理（通过 `ANTHROPIC_BASE_URL`），平台管理员有五个可以拉动的杠杆来压低成本。这些手段都不需要改动客户端。

## 1. 预算窗口 + 预算回退

都在虚拟密钥上的两个旋钮。

**预算窗口**限制密钥在一个滚动时间周期内能花多少钱。设置 `max_budget`（美元）和 `budget_duration`（"24h"、"7d"、"30d" 等）。LiteLLM 会在每个周期结束时自动重置计数器。窗口还可以叠加，例如每天 $10 与每月 $100 同时生效，这样某个糟糕的下午烧不掉整月的额度：

```bash
curl 'http://0.0.0.0:4000/key/generate' \
  --header 'Authorization: Bearer <your-master-key>' \
  --header 'Content-Type: application/json' \
  --data-raw '{
    "budget_limits": [
      {"budget_duration": "24h", "max_budget": 10},
      {"budget_duration": "30d", "max_budget": 100}
    ]
  }'
```

**预算回退**决定按模型的预算耗尽之后会发生什么。与其在开发者的终端里直接报错，不如给每个模型挂上 `model_max_budget`，再配置一条 `budget_fallbacks` 链，指明要改道到哪些更便宜的模型。请求会静默落到第一个自身预算还没用完的回退模型上：

```bash keep-model-ids
curl -X POST http://localhost:4000/key/generate \
  -H "Authorization: Bearer $ADMIN_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model_max_budget": {
      "claude-opus-4-8":   {"budget_limit": 20.0, "time_period": "1d"},
      "claude-sonnet-5":   {"budget_limit": 10.0, "time_period": "1d"},
      "claude-haiku-4-5":  {"budget_limit": 5.0,  "time_period": "1d"}
    },
    "budget_fallbacks": {
      "claude-opus-4-8":  ["claude-sonnet-5", "claude-haiku-4-5"],
      "claude-sonnet-5":  ["claude-haiku-4-5"]
    }
  }'
```

一旦开发者一天之内烧完 $20 的 Opus 额度，后续 Opus 请求会静默改道到 Sonnet；如果 Sonnet 也用尽了，就由 Haiku 接手。没有 `model_max_budget` 条目的回退模型会被视为不设上限。

了解更多：[预算窗口](https://docs.litellm.ai/docs/proxy/budgets)与[预算回退](../proxy/budget_fallbacks)。

## 2. 自动提示词缓存

Claude 的提示词缓存读取一次缓存命中只需约一个全新输入 Token 价格的 10%，但前提是请求用 `cache_control` 标记了正确的消息。LiteLLM 会替你注入这个标记：把 `cache_control_injection_points` 指向系统消息（或倒数第二个用户轮次），经由代理的每次 Claude Code 调用就都带上缓存检查点，客户端无需任何改动。

```yaml title="config.yaml"
model_list:
  - model_name: {{anthropic}}
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY
      cache_control_injection_points:
        - location: message
          role: system

router_settings:
  optional_pre_call_checks: ["prompt_caching"]
```

若想在所有请求中自动注入，改用如下配置

```yaml title="config.yaml"
model_list:
  - model_name: {{anthropic}}
    litellm_params:
      model: vertex_ai/{{anthropic}}
      # ...

router_settings:
  default_litellm_params:
    cache_control_injection_points:
      - location: message
        role: system
  optional_pre_call_checks: ["prompt_caching"]
```

把 'prompt_caching' 作为 pre call check 打开后，如果你为同一个 Claude 模型运行了多个部署，LiteLLM 会智能路由回最初处理该请求的那个部署。

了解更多：[自动注入提示词缓存检查点](./prompt_caching)与[Claude Code - 提示词缓存路由](./claude_code_prompt_cache_routing)。

## 3. 提示词压缩（Headroom）

提示词缓存修剪静态前缀，Headroom 修剪动态中段。工具输出、文件读取、数据库转储和 RAG 负载会在到达模型之前被改写成压缩形式；如果模型确实需要原始字节，一次 `retrieve_headroom` 工具调用就能按需取回。据反馈，Claude Code 流量中可压缩部分能省下 60-95%。

Headroom 以 sidecar 容器的形式跑在 LiteLLM 旁边。把它注册为 `pre_call` 防护栏，然后要么打开 `default_on: true`，要么把它挂到每个开发者自己的虚拟密钥上。

```yaml title="config.yaml"
guardrails:
  - guardrail_name: headroom-compression
    litellm_params:
      guardrail: headroom
      mode: pre_call
      api_base: https://your-headroom-service
      default_on: true
```

开发者照旧导出 `ANTHROPIC_BASE_URL` 并运行 `claude`；他们唯一能察觉的变化是花费日志上的数字变小了。

了解更多：[Headroom 防护栏配置指南](../proxy/headroom)。

## 4. 延迟加载 MCP 工具

一个连着五六台 MCP 服务器的 Claude Code 会话，很容易暴露出几百个工具，而这些工具 schema 会在每次 `tools/list` 调用时全部发送。在一个模型每轮只用两三个工具的负载上，这是纯粹的输入 Token 开销。

在虚拟密钥上打开 `mcp_tool_search_enabled`，LiteLLM 就会把完整目录替换成两个虚拟工具：`mcp_tool_search` 和 `mcp_tool_call`。模型按关键词搜索，拿回按相关度排序的匹配结果，然后调用它想要的那个。工具列举的 Token 成本从几百个 schema 缩减到两个。

```bash
curl -X POST http://localhost:4000/key/generate \
  -H "Authorization: Bearer $ADMIN_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "object_permission": {
      "mcp_tool_search_enabled": true,
      "mcp_servers": ["github", "slack", "linear", "jira"]
    }
  }'
```

排序基于 `name + description` 的 Token 重合度，因此没有需要维护的嵌入依赖。访问面也不会扩大；搜索只返回这把密钥本来就被允许调用的工具。

了解更多：[MCP Tool Search](../mcp_tool_search)。

## 5. 自动路由

把每个请求都交给能处理它的最小模型，便宜的请求就永远不会碰到昂贵的模型。LiteLLM 提供三种形态：Semantic（嵌入匹配）、Complexity（基于规则，零外部调用）和 Adaptive（从真实流量中学习，beta）。

Complexity router 上手最快。把 Claude Code 指向 `smart-router`，它会为每个请求划分层级：

```yaml title="config.yaml"
model_list:
  # Target models
  - model_name: {{openai_small}}
    litellm_params:
      model: {{openai_small}}

  - model_name: {{openai_large}}
    litellm_params:
      model: {{openai_large}}

  - model_name: claude-sonnet
    litellm_params:
      model: {{anthropic}}

  - model_name: claude-opus
    litellm_params:
      model: {{anthropic_large}}

  # Complexity router
  - model_name: smart-router
    litellm_params:
      model: auto_router/complexity_router
      complexity_router_config:
        tiers:
          SIMPLE: {{openai_small}}
          MEDIUM: {{openai_large}}
          COMPLEX: claude-sonnet
          REASONING: claude-opus
      complexity_router_default_model: {{openai_large}}
```

把路由器命名为 `claude-auto`（或其他包含 `claude`/`anthropic` 的名字，这样网关发现才能找到它），并在上线前把该名称加进组织的 `availableModels` 允许清单，否则 Claude for Teams 和 Enterprise 会拒绝选中它。[搭配 Claude Code 与 Claude Desktop 使用 Auto Router](./claude_code_autorouter.md)覆盖了这两项要求。

了解更多：[Complexity Router](../proxy/auto_routing#分类)、[Semantic Auto Routing](../proxy/auto_routing)与[Adaptive Router](../adaptive_router)。

## 叠加这些手段

这五项能力可以组合使用。基于预算的回退不管你做不做其他优化都会兜住总花费。提示词缓存检查点与 Headroom 压缩各自削掉请求负载的不同片段，然后才送到模型。MCP 工具搜索削减每一轮开头的工具 schema 开销。自动路由把每个请求都交给能处理它的最小模型。一起打开之后，同样的 Claude Code 负载只需要原先零头的输入 Token，而且不必碰任何一台开发者的机器。

## 帮我们把它做得更好

我们正在全栈范围内持续投入成本优化。如果你对自动路由、更好的缓存启发式、更聪明的预算策略或其他任何方面有想法，欢迎到 [litellm#32172](https://github.com/BerriAI/litellm/discussions/32172) 参与讨论。
