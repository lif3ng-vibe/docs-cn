---
title: 配合 LiteLLM AI 网关使用
sidebar_label: 配合 AI 网关使用
description: 用 litellm.agent() 对着一把 LiteLLM AI 网关虚拟密钥运行智能体，为每类任务挑对 harness，并按 harness 追踪花费。
---

# 配合 LiteLLM AI 网关使用

推荐把 `litellm.agent()` 对着一个 [LiteLLM AI 网关](/docs/proxy/docker_quick_start)运行。Claude Code、Codex、OpenCode、Pi、Deep Agents 与 Tool Loop 使用不同的模型 API 与凭据传递方式；经网关后它们共享同一把虚拟密钥、同一组模型组与回退机制，且每次调用都会带着发起它的 harness 标签落入网关花费日志

CLI 运行时只看得到宿主机上本地端点的每会话令牌，端点在转发给网关时附加你的虚拟密钥。Deep Agents 与 Tool Loop 则从你的 Python 进程携虚拟密钥直接调用网关。提供商密钥只放在网关上，永远不会到达你的机器

## 请求如何流转

```mermaid
flowchart LR
    R[Claude Code / Codex / OpenCode / Pi<br/>in sandbox] -->|session token| E[local endpoint<br/>on host]
    E -->|virtual key<br/>x-litellm-tags: harness,codex| G[LiteLLM AI Gateway]
    D[Deep Agents<br/>in your process] -->|virtual key| G
    T[Tool Loop<br/>in your process] -->|virtual key| G
    G --> P1[Anthropic]
    G --> P2[Bedrock]
    G --> P3[OpenAI]
```

每个转发请求都带 `x-litellm-tags: harness,<name>`（见[请求标签](/docs/proxy/request_tags)），`<name>` 为 `claude_code`、`codex`、`opencode`、`deepagents` 或 `tool_loop`；你的 `metadata=` 以 `x-litellm-spend-logs-metadata` 发送。请求中的 `model` 会被改写为你传入的模型组，运行时自带的默认模型名不会到达网关

## 1. 配置网关 {#1-configure-the-gateway}

为每类 harness 配一个适合它的模型组：Claude Code 为 Claude 调优，Codex 为 OpenAI 推理模型调优，OpenCode、Pi、Deep Agents 与 Tool Loop 可与任何支持其 API 的组搭配

```yaml title="config.yaml"
model_list:
  # Claude，跨 Anthropic 与 Bedrock 负载均衡
  - model_name: claude
    litellm_params:
      model: anthropic/claude-sonnet-4-5
      api_key: os.environ/ANTHROPIC_API_KEY
  - model_name: claude
    litellm_params:
      model: bedrock/us.anthropic.claude-sonnet-4-5-20250929-v1:0
      aws_region_name: us-west-2
  - model_name: claude-haiku
    litellm_params:
      model: anthropic/claude-haiku-4-5
      api_key: os.environ/ANTHROPIC_API_KEY
  # 原生支持 Responses API 的 OpenAI 推理模型
  - model_name: gpt
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY
  # 供 OpenCode、Pi、Deep Agents 与 Tool Loop 使用的更便宜通用模型
  - model_name: gemini
    litellm_params:
      model: gemini/gemini-2.5-pro
      api_key: os.environ/GEMINI_API_KEY

router_settings:
  fallbacks: [{"claude": ["gpt"]}, {"gpt": ["claude"]}]

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
  database_url: os.environ/DATABASE_URL
```

```bash
litellm --config config.yaml --port 4000
```

网关在 `/v1/messages`、`/v1/responses` 与 `/v1/chat/completions` 上暴露所有组，并在 harness 调用其他提供商的组时在格式间做翻译。虚拟密钥与花费日志需要数据库。

## 2. 创建虚拟密钥 {#2-create-a-virtual-key}

```bash
curl -X POST http://localhost:4000/key/generate \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{"models": ["claude", "claude-haiku", "gpt", "gemini"], "key_alias": "agents", "max_budget": 50}'
```

响应里包含以 `sk-` 开头的 `key`。这把密钥只能调用 `models` 里的组，花费达到 `max_budget` 美元后即失效。速率限制与团队密钥见[虚拟密钥](/docs/proxy/virtual_keys)。

## 3. 把 litellm.agent() 指向网关 {#3-point-litellm-agent-at-it}

网关调用遵循与 `litellm.completion` 相同的约定：模型组加 `litellm_proxy/` 前缀，并设置网关地址与密钥。

```bash
export LITELLM_PROXY_API_BASE=http://localhost:4000
export LITELLM_PROXY_API_KEY=sk-...
```

```python
import litellm
from litellm import Harness, sandbox

result = litellm.agent(
    Harness.CLAUDE_CODE,
    "Find why tests/test_router.py is flaky and fix it.",
    sandbox=sandbox.local("./repo"),
    model="litellm_proxy/claude",
)
```

也可以不用环境变量，在调用上直接传 `api_base=` 与 `api_key=`。`api_base` 是网关根地址，不带 `/v1`。设置 `litellm.use_litellm_proxy = True` 后，即使不带前缀，所有调用也会经网关发送；不带前缀的模型默认经 LiteLLM SDK 直接调用（见[不经网关](#without-a-gateway)）。

## 4. 挑选 harness {#4-choosing-a-harness}

六个 harness 接受同一套调用，但各自擅长的工作不同，且使用与各自运行时匹配的网关路由

| Harness | 网关路由 | 最佳模型组 | 适用场景 |
|---|---|---|---|
| Claude Code | `/v1/messages` | Claude（Anthropic、Bedrock 或 Vertex） | 真实仓库里跨多文件的大改动 |
| Codex | `/v1/responses` | OpenAI 推理模型 | 规格明确、推理深度能换来收益的硬任务 |
| OpenCode | `/v1/chat/completions` | 任意 | 在非 Claude 或自托管模型上跑编码智能体 |
| [Pi](./pi.md) | `/v1/chat/completions` | 任意支持工具调用的模型 | Pi 的文件与 shell 工具，附带会话与技能 |
| Deep Agents | `/v1/chat/completions`（经 `litellm_proxy/`） | 任意 | 需要调用你自己的 Python 函数的智能体 |
| Tool Loop | `/v1/chat/completions`（经 `litellm_proxy/`） | 任意支持工具调用的模型 | 围绕你自己的 Python 函数的最小循环 |

### Claude Code

在 CLI harness 中，Claude Code 是能力最强的通用编码智能体。它会做规划、在编辑前广泛阅读代码、运行测试并从自己的错误中恢复，因此是重构、捉虫和跨文件改动的默认选择。它也是每个任务成本最高的

它的提示词为 Claude 编写，所以指向 Claude 组。Bedrock 与 Vertex 的 Claude 与 Anthropic 直连行为一致；其他模型经网关翻译也能用，但质量会下降。在笔记本上用 `permissions="edit"`，在需要安装依赖、跑测试套件时于 `sandbox.docker` 内用 `"full"`。

```python
litellm.agent(
    Harness.CLAUDE_CODE,
    "Fix the flaky test in tests/test_router.py without editing the test.",
    sandbox=sandbox.local("./repo"),
    model="litellm_proxy/claude",
    permissions="edit",
)
```

### Codex

Codex 最适合自包含、规格明确、推理模型可以先行深挖的问题：迁移、复杂算法、让失败的测试套件通过。开放式探索是它的短板，而且它无法单独关闭某个内置工具。

它说的是 Responses API，所以最佳搭配是 `gpt` 这类 OpenAI 组。其他提供商也能用——网关会把 Responses 翻译成各自的原生格式——但推理摘要等 Codex 专属特性可能传不过去。Codex 只支持 `"read-only"` 与 `"full"`，改动请在 `sandbox.docker` 里跑。

```python
litellm.agent(
    Harness.CODEX,
    "Upgrade pydantic to v2 and make the test suite pass.",
    sandbox=sandbox.docker("my-agents:latest", mounts={"./repo": "/workspace"}),
    model="litellm_proxy/gpt",
    options=CodexOptions(reasoning_effort="high"),
)
```

### OpenCode

OpenCode 是一个能与任何模型搭配的编码智能体。想在 Gemini、Qwen、DeepSeek、微调模型或自托管 vLLM 组上跑智能体循环，选它。长任务上它的工具使用不如 Claude Code 老练。

它说标准 Chat Completions，所以任何组都无需翻译即可使用。`"edit"` 是不错的默认值，OpenCode 通过自己的权限配置强制执行。

```python
litellm.agent(
    Harness.OPENCODE,
    "Add a /health endpoint with a test.",
    sandbox=sandbox.local("./api"),
    model="litellm_proxy/gemini",
    permissions="edit",
)
```

### Pi

Pi 经相同的网关模型组使用 Chat Completions。选择 `Harness.PI`，并在沙箱里安装 Pi CLI。它支持 `"read-only"`、`"edit"` 和 `"full"`、单独的工具过滤、技能、结构化输出与会话恢复。完整示例与 `PiOptions` 见 [Pi 指南](./pi.md)。

### Deep Agents

Deep Agents 与 Tool Loop 都在你的进程内运行、调用你的 Python 函数并支持 `s.history()`。Deep Agents 还内置文件与 shell 工具，适合把你的内部 API 与沙箱访问结合起来的任务。纯编码方面它不如 CLI 智能体老练

它携 `litellm_proxy/<group>` 直接调用网关，不使用本地端点，可与任何支持工具调用的组搭配。它的文件与 shell 工具作用于沙箱；不需要 shell 时用 `"edit"`。

```python
litellm.agent(
    Harness.DEEPAGENTS,
    "File a ticket with the right owner for each flaky test.",
    sandbox=sandbox.local("./repo"),
    model="litellm_proxy/claude",
    tools=[lookup_owner, open_ticket],
    permissions="edit",
)
```

### Tool Loop

Tool Loop 是围绕 `litellm.acompletion()` 的最小进程内循环。当任务能由你自己的 Python 函数完成、且不需要内置文件或 shell 工具时用它

```python
litellm.agent(
    Harness.TOOL_LOOP,
    "Search the repository and summarize the relevant changes.",
    sandbox=sandbox.local("./repo"),
    model="litellm_proxy/coder",
    tools=[search_code, read_file],
)
```

网关看到的 Chat Completions 请求带 `harness,tool_loop` 标签。SDK、选项与权限行为见 [Tool Loop](./tool_loop.md)

## 5. 对比 harness {#5-comparing-harnesses}

每个 harness 的请求都带自己的标签，因此在同类任务上多试几个时，网关已经为你记下了按 harness 对比花费、请求数与失败率所需的数据。传一个共享的 `metadata={"experiment": "..."}` 即可把各次运行归为一组。

## 6. 按 harness 查看花费 {#6-see-spend-by-harness}

在网关 UI 里打开 **Usage** 并切到标签视图。每个 harness 都以自己的标签（`claude_code`、`codex`、`opencode`、`deepagents`、`tool_loop`）显示在共享的 `harness` 标签旁边。同样的数据也可以从 API 拿到

```bash
# 每个 harness 标签的每日花费与 token
curl "http://localhost:4000/tag/daily/activity?tags=claude_code,codex,opencode,deepagents,tool_loop&start_date=2026-09-01&end_date=2026-09-30" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY"

# agents 密钥发起的单条请求
curl "http://localhost:4000/spend/logs?api_key=sk-...&start_date=2026-09-30&end_date=2026-10-01&summarize=false" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY"
```

每条花费日志行的 `request_tags` 为 `["harness", "codex"]`（或对应 harness），你的 `metadata=` 在 `metadata.spend_logs_metadata` 下，因此可以按你传入的 run id 或用户 id 过滤。`result.cost` 取自网关的 `x-litellm-response-cost` 响应头，与网关记录一致。

## 不经网关 {#without-a-gateway}

不带 `litellm_proxy/` 前缀时，模型经 LiteLLM SDK 直接调用。在宿主机上设好常用的提供商环境变量，并传入完整的 LiteLLM 模型字符串。

```python
result = litellm.agent(
    Harness.CODEX,
    "Add type hints to utils.py",
    sandbox=sandbox.local("./repo"),
    model="anthropic/claude-sonnet-4-5",  # 读取宿主机上的 ANTHROPIC_API_KEY
)
```

CLI harness 仍使用每会话端点，让提供商密钥留在宿主机上。进程内 harness 从你的 Python 进程直接调用 LiteLLM SDK。成本用 LiteLLM 的模型价格表在本地计算；你将失去集中花费日志、共享密钥与网关侧回退。细节见[模型与路由](./models.md#sdk-mode)
