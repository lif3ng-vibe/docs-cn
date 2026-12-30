---
title: Claude Code
sidebar_label: Claude Code
---

# Claude Code

`Harness.CLAUDE_CODE` 在你的沙箱里以 `claude -p --output-format stream-json` 运行 Anthropic 的 Claude Code CLI，并把它的 stream-json 输出转换为事件。

## 安装

```bash
pip install litellm starlette uvicorn
npm install -g @anthropic-ai/claude-code   # 在沙箱内执行
```

`claude` 二进制必须已经在沙箱的 `PATH` 上，否则调用会抛 `HarnessInstallFailed`。

## 用法

```python
import litellm
from litellm import Harness, sandbox

result = litellm.agent(
    Harness.CLAUDE_CODE,
    "Find why tests/test_router.py is flaky and fix it.",
    sandbox=sandbox.docker("my-agents:latest", mounts={"./repo": "/workspace"}),
    model="litellm_proxy/claude",
    permissions="edit",
)
```

## 配合 LiteLLM AI 网关

Claude Code 说的是 Anthropic Messages API，所以最适合挂在 Claude 模型组上——网关原生就在 `/v1/messages` 上提供该服务。Bedrock 与 Vertex 的 Claude 部署行为与 Anthropic 直连一致，可以在同一个组里做负载均衡。

```yaml title="config.yaml"
model_list:
  - model_name: claude
    litellm_params:
      model: anthropic/claude-sonnet-4-5
      api_key: os.environ/ANTHROPIC_API_KEY
  - model_name: claude
    litellm_params:
      model: bedrock/us.anthropic.claude-sonnet-4-5-20250929-v1:0
      aws_region_name: us-west-2

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
  database_url: os.environ/DATABASE_URL
```

创建一把作用域限定到该组的虚拟密钥。

```bash
curl -X POST http://localhost:4000/key/generate \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{"models": ["claude"], "key_alias": "claude-code"}'
```

然后带 `litellm_proxy/` 前缀运行。网关地址可以放进环境变量，也可以在调用时传入。

```python
import litellm
from litellm import Harness, sandbox

result = litellm.agent(
    Harness.CLAUDE_CODE,
    "Find why tests/test_router.py is flaky and fix it.",
    sandbox=sandbox.docker("my-agents:latest", mounts={"./repo": "/workspace"}),
    model="litellm_proxy/claude",
    api_base="http://localhost:4000",  # 或 LITELLM_PROXY_API_BASE
    api_key="sk-...",                  # 或 LITELLM_PROXY_API_KEY
    permissions="edit",
    metadata={"ticket": "ENG-412"},
)
```

Claude Code 调用 `/v1/messages`。网关看到的每个请求 `model` 为 `claude`，带 `x-litellm-tags: harness,claude_code` 请求头，你的 `metadata` 以 `x-litellm-spend-logs-metadata` 传递，因此花费日志行会同时带上两者。

Claude Code 还会发起少量后台调用，例如标题与摘要。它们与 `model` 一样发往同一个组（与 OpenCode 相同），因此计费与打标方式一致。

## 选项

```python
@dataclass(frozen=True)
class ClaudeCodeOptions:
    config: Mapping[str, Any] = field(default_factory=dict)  # 额外的 settings.json 键，经 --settings 传入
    env: Mapping[str, str] = field(default_factory=dict)
```

`config` 以无类型方式透传原生 Claude Code 设置，因为那些设置变化频繁。LiteLLM 自己管理的键（如 `env`、`apiKeyHelper`、`model`、`permissions`）会抛 `OptionsMismatch`。用调用上的 `max_turns=` 限制工具循环长度，与其他 harness 一致。

## 模型

Claude Code 说 Anthropic Messages。它拿到指向会话本地端点的 `ANTHROPIC_BASE_URL`、设为会话令牌的 `ANTHROPIC_AUTH_TOKEN`，并且 `CLAUDE_CONFIG_DIR` 指向一个临时目录加 `--setting-sources user`，因此你自己登录的 Claude Code、个人设置以及仓库里的 `.claude/settings.json` 都不会被使用。带 `litellm_proxy/` 模型时，端点把 `/v1/messages` 转发给网关并附带 `harness,claude_code` 标签；不带网关时则调用 `litellm.anthropic.messages.acreate`。

运行时里 `ANTHROPIC_API_KEY` 会被设为空字符串，遥测与非必要流量全部关闭。

## 内置工具

工具以 `read`、`write`、`edit`、`bash`、`glob`、`grep`、`web_search` 出现。不在此集合内的工具（如 `Task` 与 `TodoWrite`）保留原生名称。`disable_tools=` 映射到 `--disallowedTools`。

## 权限

| 模式 | Claude Code |
|---|---|
| `"read-only"` | `--permission-mode plan` |
| `"edit"` | `--permission-mode acceptEdits` |
| `"full"`（默认） | `--permission-mode bypassPermissions` |

`"ask"` 会抛 `CapabilityUnsupported`。

## 技能、输出与会话

技能会被复制到 `$CLAUDE_CONFIG_DIR/skills/<name>/`。结构化输出的实现方式是：指示模型以一个符合你 schema 的 JSON 对象作答，然后做校验。会话中的后续回合用第一回合拿到的会话 id 走 `--resume`。

## 限制

自定义 Python `tools=` 与 `history()` 会抛 `CapabilityUnsupported`。订阅登录（包括 Claude Ultra）目前不可用，因为每次模型调用都经 LiteLLM 走。
