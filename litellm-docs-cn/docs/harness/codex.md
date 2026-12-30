---
title: Codex
sidebar_label: Codex
---

# Codex

`Harness.CODEX` 在你的沙箱里以 `codex exec --json` 运行 OpenAI 的 Codex CLI，并把它的 JSONL 事件转换为事件。

## 安装

```bash
pip install litellm starlette uvicorn
npm install -g @openai/codex   # 在沙箱内执行
```

`codex` 二进制必须已经在沙箱的 `PATH` 上，否则调用会抛 `HarnessInstallFailed`。

## 用法

```python
import litellm
from litellm import Harness, CodexOptions, sandbox

result = litellm.agent(
    Harness.CODEX,
    "Upgrade pydantic to v2 and make the tests pass.",
    sandbox=sandbox.docker("my-agents:latest", mounts={"./repo": "/workspace"}),
    model="litellm_proxy/gpt",
    options=CodexOptions(reasoning_effort="high"),
)
```

## 配合 LiteLLM AI 网关

Codex 说的是 OpenAI Responses API，所以最适合挂在 OpenAI 推理模型上——网关原生就在 `/v1/responses` 上提供该服务。也可以给它配 Claude 或 Gemini 组：网关会把 Responses 请求翻译成对应提供商的格式，但推理摘要等 Codex 专属特性可能传不过去。

```yaml title="config.yaml"
model_list:
  - model_name: gpt
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY
  - model_name: gpt
    litellm_params:
      model: azure/{{openai_large}}
      api_base: os.environ/AZURE_API_BASE
      api_key: os.environ/AZURE_API_KEY
      api_version: "2025-04-01-preview"

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
  database_url: os.environ/DATABASE_URL
```

创建一把作用域限定到该组的虚拟密钥。

```bash
curl -X POST http://localhost:4000/key/generate \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{"models": ["gpt"], "key_alias": "codex"}'
```

然后带 `litellm_proxy/` 前缀运行。网关地址可以放进环境变量，也可以在调用时传入。

```python
import litellm
from litellm import Harness, CodexOptions, sandbox

result = litellm.agent(
    Harness.CODEX,
    "Upgrade pydantic to v2 and make the tests pass.",
    sandbox=sandbox.docker("my-agents:latest", mounts={"./repo": "/workspace"}),
    model="litellm_proxy/gpt",
    api_base="http://localhost:4000",  # 或 LITELLM_PROXY_API_BASE
    api_key="sk-...",                  # 或 LITELLM_PROXY_API_KEY
    options=CodexOptions(reasoning_effort="high"),
    metadata={"ticket": "ENG-412"},
)
```

Codex 调用 `/v1/responses`。网关看到的每个请求 `model` 为 `gpt`，带 `x-litellm-tags: harness,codex` 请求头，你的 `metadata` 以 `x-litellm-spend-logs-metadata` 传递，因此花费日志行会同时带上两者。

`reasoning_effort` 随每次调用发给模型，对质量与成本的影响都最大。`"high"` 适合迁移与疑难 bug；日常修改建议不设。它只在模型支持推理力度（reasoning effort）的组上生效，经翻译层转发的组可能忽略它。

## 选项

```python
@dataclass(frozen=True)
class CodexOptions:
    reasoning_effort: Literal["low", "medium", "high", "xhigh"] | None = None
    web_search: bool = False
    config: Mapping[str, Any] = field(default_factory=dict)  # 额外的 -c 配置键，原样透传
    env: Mapping[str, str] = field(default_factory=dict)
```

`config` 以无类型方式透传原生键，因为 Codex 的配置变化频繁。LiteLLM 自己管理的键（如 `model_provider`、`model_providers`、`approval_policy`）会抛 `OptionsMismatch`。

## 模型

Codex 说的是 OpenAI Responses API。适配器会注册一个 `wire_api="responses"` 的 `litellm` 模型提供商并指向会话本地端点，同时把 `CODEX_HOME` 设为临时目录，因此你自己的 Codex 配置与登录不会被使用。带 `litellm_proxy/` 模型时，端点把 `/v1/responses` 转发给网关并附带 `harness,codex` 标签，非 OpenAI 模型组由网关负责翻译；不带网关时则调用 `litellm.aresponses`。

`OPENAI_API_KEY` 与 `CODEX_API_KEY` 永远不会转发进沙箱。

## 内置工具

shell 命令以 `bash` 出现，网页搜索以 `web_search` 出现。文件编辑以沙箱快照比对出的 `FileChange` 事件呈现，无论 Codex 是否把它报告为一次工具调用。

## 权限

| 模式 | Codex |
|---|---|
| `"read-only"` | `--sandbox read-only` |
| `"full"`（默认） | `sandbox.docker` 下为 `--dangerously-bypass-approvals-and-sandbox`；`sandbox.local` 下为 `--sandbox workspace-write` 加 `approval_policy=never` |

在 `sandbox.local` 里 Codex 自己的操作系统级沙箱保持开启，以保护你的机器。Docker 里则关闭——容器本身已是边界，嵌套沙箱经常出问题。`"edit"` 与 `"ask"` 会抛 `CapabilityUnsupported`。

## 技能、输出与会话

技能会被复制到 `$CODEX_HOME/skills/<name>/`。结构化输出使用 Codex 原生的 `--output-schema`。会话中的后续回合用第一回合拿到的线程 id 走 `codex exec resume`。

## 限制

Codex 无法过滤自己的内置工具，因此 `disable_tools=` 会抛 `CapabilityUnsupported`。自定义 Python `tools=` 与 `history()` 不可用。
