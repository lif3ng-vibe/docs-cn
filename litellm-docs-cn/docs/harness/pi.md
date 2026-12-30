---
title: LiteLLM SDK 中的 Pi 智能体
sidebar_label: Pi
description: 用 litellm.agent() 运行 Pi 编码智能体，让调用经你的网关路由，并使用流式、会话、技能与结构化输出。
---

# Pi

<SinceVersion v="1.109.0" />

`Harness.PI` 在你的沙箱中运行 [Pi 编码智能体](https://github.com/earendil-works/pi)。模型路由、事件、文件改动、Token 用量与成本，用的都是同一套 `litellm.agent()` API。

## 安装并运行

在宿主机上安装 SDK 依赖，在智能体运行的位置安装 Pi CLI。使用本地沙箱时，两条命令都在你的机器上执行。

```bash
pip install -U litellm starlette uvicorn
npm install -g @earendil-works/pi-coding-agent
pi --version
```

`pi` 可执行文件必须位于沙箱的 `PATH` 中。使用 `sandbox.docker()` 时，把它装进容器镜像。缺少该文件会抛出 `HarnessInstallFailed`。

把 `LITELLM_PROXY_API_BASE` 设为[网关的 base URL](./gateway.md)，把 `LITELLM_PROXY_API_KEY` 设为一把虚拟密钥（virtual key）。示例使用名为 `coder` 的网关模型组，请替换成你的密钥可以访问、且支持对话补全与工具调用的模型组。

```bash
export LITELLM_PROXY_API_BASE=https://litellm.example.com
export LITELLM_PROXY_API_KEY=sk-your-virtual-key
mkdir -p pi-workspace
```

```python title="run_pi.py"
from pathlib import Path

import litellm
from litellm import Harness, sandbox

result = litellm.agent(
    Harness.PI,
    "Create hello.txt containing exactly hello from Pi.",
    sandbox=sandbox.local("./pi-workspace"),
    model="litellm_proxy/coder",
    permissions="edit",
)

print(result.text)
print(result.usage)
print(result.cost)
assert result.stop_reason == "done"
assert Path("pi-workspace/hello.txt").read_text().strip() == "hello from Pi"
```

运行 `python run_pi.py`。断言会校验智能体创建的文件。`result.files` 报告工作区的改动。本地沙箱以你的用户文件系统权限运行；需要容器隔离时，请使用 [Docker 沙箱](./sandboxes.md)。

## 共享的智能体 API

传 `stream=True` 可接收带类型的事件，或用 `await litellm.aagent(...)` 获取异步结果。多轮任务使用 `agent_session()` 与 `session.run()`。Pi 还支持对已保存的 `State` 使用 `detach()` 和 `agent_resume()`。Pi 的会话缓存必须在沙箱环境中保持可用；序列化后的状态不包含完整的原生会话历史。

用 `output=YourPydanticModel` 可获得经过校验的结构化输出。LiteLLM 会向 Pi 下达返回 JSON 的指令，并校验响应。输出不合法会抛出 `OutputInvalid`。传 `skills=["./skills/review"]` 可加载包含 `SKILL.md` 的目录。

[会话指南](./sessions.md)、[事件参考](./events.md)和[结构化输出指南](./structured_output.md)中的 API 同样适用于 `Harness.PI`。要做评估，把 `EvalTarget(Harness.PI, model="litellm_proxy/coder")` 传给[评估 API](./evaluation.md)，同时满足该 API 对 SDK 版本的要求。

## 权限与工具

| 模式 | Pi 内置工具 |
|---|---|
| `read-only` | `read`、`grep`、`find`、`ls` |
| `edit` | 只读工具，外加 `edit`、`write` |
| `full`（默认） | 编辑工具，外加 `bash` |

用 `disable_tools=("bash", "write")` 可以从所选模式中移除工具。规范化后的事件名称与[共享工具名](./events.md#tool-names)一致，包括 `find` 对应 `glob`、`powershell` 对应 `bash`。

自定义 Python `tools=`、`session.history()` 和 `permissions="ask"` 不受支持，会抛出 `CapabilityUnsupported`。需要 Python 函数或交互式工具审批时，请使用 [Tool Loop](./tool_loop.md)，或对比[能力对照表](./supported.md)。

## Pi 选项

```python
from litellm import PiOptions

options = PiOptions(
    thinking="medium",
    config={"compaction": {"enabled": True}},
)
```

在智能体或会话调用上把这个对象作为 `options=` 传入。

| 字段 | 用途 |
|---|---|
| `thinking` | `off`、`minimal`、`low`、`medium`、`high`、`xhigh` 或 `max`；所选模型必须支持要求的档位 |
| `config` | 额外的 Pi 设置；`mcpServers` 用于配置 Pi 原生 MCP 服务器 |
| `env` | Pi 进程的额外环境变量 |

模型选择、提供商凭据、权限工具、技能和会话路径都由 LiteLLM 管理。会覆盖这些控制项、或加载包与扩展的设置会被拒绝，请改用 `agent()` 对应的参数。Pi 以私有配置运行，不会加载你的个人 Pi 配置或项目级扩展。

已配置的 MCP 服务器在每种权限模式下都可用。它们的工具可能产生超出读取文件范围的影响，必要时用 `disable_tools=` 过滤。MCP 配置应写在 `PiOptions.config["mcpServers"]`，而不是 Python `tools=`。

## 路由与用量核算

Pi 向 `/v1/chat/completions` 发送流式请求。使用 `model="litellm_proxy/<group>"` 时，LiteLLM 会带着 `harness,pi` 标签和你的 `metadata` 把请求转发给网关。你的网关密钥留在宿主机上，Pi 只拿到一个会话作用域的令牌。

用量与成本来自模型响应。自托管模型组必须返回流式 usage，Token 核算才完整。不经过网关的 SDK 路由见[模型与路由](./models.md#sdk-mode)。
