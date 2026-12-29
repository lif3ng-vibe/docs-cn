---
title: litellm.agent() 快速上手
sidebar_label: 快速上手
description: 安装一个 harness，发起第一次 litellm.agent() 调用，并在 Python 中流式接收编码智能体的事件。
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# `litellm.agent()` 快速上手

## 1. 安装 {#1-install}

`litellm.agent()` 包含在常规 `litellm` 包里，不为它新增任何依赖。按你的 harness 需要安装：

| Harness | Python 包 | 沙箱 `PATH` 上的运行时 |
|---|---|---|
| Claude Code | `pip install litellm starlette uvicorn` | `npm install -g @anthropic-ai/claude-code` |
| Codex | `pip install litellm starlette uvicorn` | `npm install -g @openai/codex` |
| OpenCode | `pip install litellm starlette uvicorn` | `npm install -g opencode-ai` |
| [Pi](./pi.md) | `pip install litellm starlette uvicorn` | `npm install -g @earendil-works/pi-coding-agent` |
| Deep Agents | `pip install litellm deepagents langchain-litellm`（Python 3.11+）{/* keep-python-version */} | 无 |
| Tool Loop | `pip install litellm` | 无 |

`starlette` 与 `uvicorn` 用于运行 CLI harness 调用的那个每会话小型模型端点。缺了什么，调用会抛 `HarnessInstallFailed`，并给出确切的安装命令。

## 2. 指向你的网关

使用你 [LiteLLM AI 网关](./gateway.md)里的虚拟密钥。它留在你的宿主机上。带 `litellm_proxy/` 前缀的模型都会发往这个网关。

```bash
export LITELLM_PROXY_API_BASE=https://litellm.example.com
export LITELLM_PROXY_API_KEY=sk-...
```

想跳过网关，可以改为导出 `ANTHROPIC_API_KEY` 这类提供商密钥，并使用不带前缀的模型字符串，如 `anthropic/claude-sonnet-4-5`。

## 3. 运行一个回合

<Tabs>
<TabItem value="sync" label="同步">

```python title="fix_flaky.py"
import litellm
from litellm import Harness, sandbox

result = litellm.agent(
    Harness.CLAUDE_CODE,
    "Find why tests/test_router.py is flaky and fix it.",
    sandbox=sandbox.local("./repo"),
    model="litellm_proxy/coder",
)

print(result.text)
print(f"${result.cost:.4f}")
```

</TabItem>
<TabItem value="async" label="异步">

```python title="fix_flaky.py"
import asyncio
import litellm
from litellm import Harness, sandbox

async def main():
    result = await litellm.aagent(
        Harness.CLAUDE_CODE,
        "Find why tests/test_router.py is flaky and fix it.",
        sandbox=sandbox.local("./repo"),
        model="litellm_proxy/coder",
    )
    print(result.text)

asyncio.run(main())
```

</TabItem>
</Tabs>

权限默认为 `"full"`，因为沙箱本身就是边界。做代码评审用 `permissions="read-only"`，跑不受信任的代码用 Docker 沙箱。

## 4. 流式接收事件

```python
import litellm
from litellm import Harness, sandbox
from litellm.harness import Text, FileChange, Done

for event in litellm.agent(
    Harness.CODEX,
    "Add type hints to utils.py",
    sandbox=sandbox.local("./repo"),
    model="litellm_proxy/coder",
    stream=True,
):
    match event:
        case Text(delta=delta):
            print(delta, end="", flush=True)
        case FileChange(path=path):
            print(f"\n  changed {path}")
        case Done(cost=cost):
            print(f"\n${cost:.4f}")
        case _:
            pass
```

## 5. 挑选 harness

每个 harness 都接受同一套调用，但各自适合不同的工作与不同的模型组形态。[挑选 harness](./gateway.md#4-choosing-a-harness) 讲了各自的适用场景；网关还会给每个请求打上发起它的 harness 标签，方便你对比各自的花费。
