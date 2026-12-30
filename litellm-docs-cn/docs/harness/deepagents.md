---
title: Deep Agents
sidebar_label: Deep Agents
---

# Deep Agents

`Harness.DEEPAGENTS` 在你的 Python 进程内运行 LangChain 的 [Deep Agents](https://docs.langchain.com/oss/python/deepagents/overview)。不需要启动任何进程，沙箱里也不用装东西

## 安装

```bash
pip install litellm deepagents langchain-litellm
```

Deep Agents 需要 Python 3.11 或更高版本，且不需要 `starlette` 与 `uvicorn`。缺 `deepagents` 或 `langchain-litellm` 时，调用会抛 `HarnessInstallFailed` 并给出安装命令。{/* keep-python-version */}

## 用法

```python
import litellm
from litellm import Harness, DeepAgentsOptions, sandbox

def lookup_owner(path: str) -> str:
    """Return the CODEOWNERS entry for a file path."""
    return codeowners.match(path)

result = litellm.agent(
    Harness.DEEPAGENTS,
    "Find the three flakiest tests, write NOTES.md, and name an owner for each.",
    sandbox=sandbox.docker("python:{{python_version}}", mounts={"./repo": "/workspace"}),
    model="litellm_proxy/claude",
    tools=[lookup_owner],
    permissions="edit",
    options=DeepAgentsOptions(recursion_limit=100),
)
```

## 配合 LiteLLM AI 网关

Deep Agents 可与任何支持工具调用的模型组搭配。规划步骤吃模型能力，所以默认配 Claude 或 GPT 组，子智能体用更便宜的组。

```yaml title="config.yaml"
model_list:
  - model_name: claude
    litellm_params:
      model: anthropic/claude-sonnet-4-5
      api_key: os.environ/ANTHROPIC_API_KEY
  - model_name: gpt-mini
    litellm_params:
      model: openai/{{openai_small}}
      api_key: os.environ/OPENAI_API_KEY

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
  database_url: os.environ/DATABASE_URL
```

创建一把作用域限定到这些组的虚拟密钥。

```bash
curl -X POST http://localhost:4000/key/generate \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{"models": ["claude", "gpt-mini"], "key_alias": "deepagents"}'
```

然后带 `litellm_proxy/` 前缀运行。网关地址可以放进环境变量，也可以在调用时传入。

```python
import litellm
from litellm import Harness, sandbox

result = litellm.agent(
    Harness.DEEPAGENTS,
    "Triage the failing test and file a ticket.",
    sandbox=sandbox.local("./repo"),
    model="litellm_proxy/claude",
    api_base="http://localhost:4000",  # 或 LITELLM_PROXY_API_BASE
    api_key="sk-...",                  # 或 LITELLM_PROXY_API_KEY
    tools=[lookup_owner, open_ticket],
    metadata={"ticket": "ENG-412"},
)
```

Deep Agents 经 `ChatLiteLLM` 模型（`model="litellm_proxy/claude"`）调用 `/v1/chat/completions`。网关看到的每个请求 `model` 为 `claude`，带 `x-litellm-tags: harness,deepagents` 请求头，你的 `metadata` 以 `x-litellm-spend-logs-metadata` 传递——与 CLI harness 相同的归因方式。

与其他 harness 不同，Deep Agents 跑在你的 Python 进程里并直接调用网关：没有本地端点，也没有会话令牌，所以虚拟密钥存在于你的进程中，且进程需要能访问网关。它的依赖包（`pip install deepagents langchain-litellm`）装在运行你代码的机器上，而不是沙箱里。

## 选项

```python
@dataclass(frozen=True)
class DeepAgentsOptions:
    subagents: Sequence[SubAgent] = ()   # deepagents 的 SubAgent 字典，原样透传
    recursion_limit: int | None = None   # 每回合的 LangGraph 递归上限
```

## 参数映射

适配器每个会话调用一次 `create_deep_agent()`。

| `litellm.agent()` | `create_deep_agent` |
|---|---|
| `model="litellm_proxy/claude"` | `model=ChatLiteLLM(model="litellm_proxy/claude", api_base=..., api_key=...)` |
| `model="provider/model"` | `model=ChatLiteLLM(model="provider/model")` |
| `instructions=` | `system_prompt=` |
| `tools=` | `tools=` |
| `output=` | `response_format=` |
| `sandbox=` | `backend=`，文件与 shell 工具经沙箱执行 |
| 会话 | `checkpointer=InMemorySaver()`，每会话一个线程 |

## 模型

模型是一个 `ChatLiteLLM` 对话模型。带 `litellm_proxy/` 模型时，调用携你的虚拟密钥直达网关，不需要本地端点。花费与 token 数取自 LangChain 的 `usage_metadata`。

## 沙箱

智能体循环跑在你的进程里，但它的文件工具与 `execute` shell 工具作用于你的沙箱。用 `sandbox.local(path)` 时，文件访问被限制在 `path` 内。

## 内置工具

`read_file`、`write_file`、`edit_file`、`ls`、`glob`、`grep`、`execute` 分别以 `read`、`write`、`edit`、`ls`、`glob`、`grep`、`bash` 出现。`write_todos` 与 `task` 保留原生名称。`disable_tools=` 按归一化名称移除工具。

## 权限

支持 `"read-only"`、`"edit"` 与 `"full"`（默认）。`"read-only"` 移除写入、编辑与执行工具，`"edit"` 移除 `execute`。

## 会话与历史

本版本中 Deep Agents 与 Tool Loop 支持自定义 Python 工具与历史。Deep Agents 会话维护一个 LangGraph checkpointer 与线程 id，`s.history()` 以 OpenAI 格式返回该线程的消息

```python
with litellm.agent_session(Harness.DEEPAGENTS, sandbox=box, model="litellm_proxy/claude") as s:
    s.run("Read the README and list the setup steps.")
    s.run("Now check whether step 3 still works.")
    for m in s.history():
        print(m["role"], m["content"][:80])
```
