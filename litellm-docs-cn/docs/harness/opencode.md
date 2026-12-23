---
title: OpenCode
sidebar_label: OpenCode
---

# OpenCode

`Harness.OPENCODE` 在你的沙箱里以 `opencode run --format json` 运行 OpenCode CLI，并把它的 JSON 事件转换为事件。

## 安装

```bash
pip install litellm starlette uvicorn
npm install -g opencode-ai   # 在沙箱内执行
```

`opencode` 二进制必须已经在沙箱的 `PATH` 上，否则调用会抛 `HarnessInstallFailed`。

## 用法

```python
import litellm
from litellm import Harness, OpenCodeOptions, sandbox

result = litellm.agent(
    Harness.OPENCODE,
    "Add a /health endpoint with a test.",
    sandbox=sandbox.docker("my-agents:latest", mounts={"./api": "/workspace"}),
    model="litellm_proxy/gemini",
    permissions="edit",
    options=OpenCodeOptions(agent="build"),
)
```

## 配合 LiteLLM AI 网关

OpenCode 说标准 Chat Completions，所以任何模型组都能用：Gemini、Claude、GPT 或自托管模型。其他 CLI 不适合的模型，自然交给它。

```yaml title="config.yaml"
model_list:
  - model_name: gemini
    litellm_params:
      model: gemini/gemini-2.5-pro
      api_key: os.environ/GEMINI_API_KEY
  - model_name: qwen-coder
    litellm_params:
      model: hosted_vllm/Qwen/Qwen3-Coder-30B-A3B-Instruct
      api_base: http://gpu-01:8000/v1

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
  database_url: os.environ/DATABASE_URL
```

创建一把作用域限定到这些组的虚拟密钥。

```bash
curl -X POST http://localhost:4000/key/generate \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{"models": ["gemini", "qwen-coder"], "key_alias": "opencode"}'
```

然后带 `litellm_proxy/` 前缀运行。网关地址可以放进环境变量，也可以在调用时传入。

```python
import litellm
from litellm import Harness, sandbox

result = litellm.agent(
    Harness.OPENCODE,
    "Add a /health endpoint with a test.",
    sandbox=sandbox.docker("my-agents:latest", mounts={"./api": "/workspace"}),
    model="litellm_proxy/qwen-coder",
    api_base="http://localhost:4000",  # 或 LITELLM_PROXY_API_BASE
    api_key="sk-...",                  # 或 LITELLM_PROXY_API_KEY
    permissions="edit",
    metadata={"ticket": "ENG-412"},
)
```

OpenCode 以 `stream: true` 调用 `/v1/chat/completions`。网关看到的每个请求 `model` 为你的组，带 `x-litellm-tags: harness,opencode` 请求头，你的 `metadata` 以 `x-litellm-spend-logs-metadata` 传递，因此花费日志行会同时带上两者。

由于每个响应都是流式返回，`result.cost` 与 token 数取自每条流末尾的 usage 块。托管提供商会发送该块；自托管组请确认服务端在收到 `stream_options: {"include_usage": true}` 时会返回 usage，否则该组的 token 与花费会记为零。OpenCode 的少量后台调用（标题、摘要）也发往同一个组，因为 LiteLLM 把它的 `small_model` 设为了 `model`。

## 选项

```python
@dataclass(frozen=True)
class OpenCodeOptions:
    agent: str = "build"                                     # 由哪个 OpenCode agent 执行本回合
    config: Mapping[str, Any] = field(default_factory=dict)  # 额外的 opencode.json 键，合并到 LiteLLM 配置之下
    env: Mapping[str, str] = field(default_factory=dict)
```

## 模型

适配器会写出一个只含 `litellm` 一个提供商的 `opencode.json`，使用 `@ai-sdk/openai-compatible` 并把 base URL 指向会话本地端点，同时把 `OPENCODE_CONFIG` 指向它。`XDG_CONFIG_HOME` 与 `XDG_DATA_HOME` 指向临时目录，因此你自己的 OpenCode 提供商配置与登录不会被使用。OpenCode 说 OpenAI Chat Completions：带 `litellm_proxy/` 模型时，端点把 `/v1/chat/completions` 转发给网关并附带 `harness,opencode` 标签；不带网关时调用 `litellm.acompletion`，所以所有 LiteLLM 提供商都可用。

## 内置工具

`read`、`write`、`edit`、`bash`、`glob`、`grep` 保留原名，`webfetch` 以 `web_search` 出现。其他工具保留原生名称。`disable_tools=` 在生成的配置中关闭对应工具。

## 权限

`"read-only"`、`"edit"` 与 `"full"`（默认）映射到 OpenCode 的 `permission` 配置。本版本中 `"ask"` 会抛 `CapabilityUnsupported`；`config` 里的权限键会被拒绝，以免它们放松你设定的模式。

## 技能、输出与会话

技能会被复制到工作目录的 `.opencode/skill/<name>/`。结构化输出的实现方式是：指示模型以一个符合你 schema 的 JSON 对象作答。当 OpenCode 报告会话 id 时，会话用它恢复。

## 限制

自定义 Python `tools=` 与 `history()` 会抛 `CapabilityUnsupported`。
