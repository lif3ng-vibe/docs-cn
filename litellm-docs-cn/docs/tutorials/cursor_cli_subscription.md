---
title: 通过 LiteLLM 使用你的 Cursor 订阅
sidebar_label: Cursor CLI 订阅
description: 把已登录的 Cursor CLI 智能体会话经 LiteLLM 路由。客户端保留 Cursor 登录，网关访问使用独立的 LiteLLM 密钥。
---

# 通过 LiteLLM 使用你的 Cursor 订阅

{/* keep-version-note */}

用你自己的 Cursor 登录，把 Cursor CLI 智能体请求经 LiteLLM 发送。Cursor CLI 保管你的登录并处理令牌刷新，LiteLLM 原样转发请求与响应字节，不做模型转换。

**1.112 版本起可用。**

本指南在 Cursor CLI 中使用你的订阅。已有的 [Cursor 桌面集成](./cursor_integration.md)使用网关上配置的模型；[Cursor Cloud Agents API](../pass_through/cursor.md) 则有自己的配置方式。

## 前提条件

需要已安装的 Cursor CLI（`agent`，也以 `cursor-agent` 名义分发）和一个能访问你所选模型的 Cursor 账户；还需要一个运行 1.112 及以上版本的 [LiteLLM 代理](../proxy/docker_quick_start.md)。每位开发者登录自己的 Cursor 账户。

代理必须允许这种不透明转发。已配置的内容审核、防护栏或策略引擎规则会使其失效，即使该请求并未选中它们。不要为了使用这条通路而关闭必需的安全控制。

## 第 1 步. 准备网关访问

向代理管理员申请一张无限制的 LiteLLM 虚拟密钥。该密钥及其继承的用户、团队、组织、项目、成员和标签范围都不得带有模型限制、Token 上限、消费预算或其他不支持的推理控制。绑定智能体的密钥、绑定客户的密钥、JWT、自定义认证与个人密钥继承均不受支持。管理员本地测试时也可以用主密钥，但不要把它分发给开发者。

代理上不需要 `model_list` 条目，也不需要 `CURSOR_API_KEY`。模型由 Cursor 选择，订阅访问由 Cursor 把关。把网关密钥保存到将要启动 Cursor CLI 的终端里。

```bash
export LITELLM_PROXY_API_BASE="https://gateway.example.com"
export LITELLM_PROXY_API_KEY="sk-<your-litellm-virtual-key>"
```

远程代理必须用 HTTPS，因为请求同时携带网关与 Cursor 凭据。使用代理根 URL，不要带 `/v1` 或 `/cursor-cli`。本地测试可用 `http://localhost:4000`。

## 第 2 步. 登录 Cursor

保持 Cursor 的登录端点不变。从这个终端移除任何 `CURSOR_API_KEY` 覆盖，用官方 CLI 登录；已经登录的保留现有登录。

```bash
unset CURSOR_API_KEY
agent login
```

不要把 `CURSOR_API_KEY` 设成你的 LiteLLM 密钥；也不要用 `--endpoint` 或 `CURSOR_API_ENDPOINT` 指向 LiteLLM。这些设置会改变 Cursor 的登录后端，而本转发通路并未实现它。

## 第 3 步. 启用 HTTP/1.1 智能体传输

只需运行一次。它会启用 Cursor 的 HTTP/1.1 智能体传输，并保留你的其他设置。这次配置更新需要 Python 3。

```bash
python3 - <<'PYCONFIG'
import json, os
from pathlib import Path

root = Path(os.environ.get("CURSOR_CONFIG_DIR") or (
    str(Path(os.environ["XDG_CONFIG_HOME"]) / "cursor")
    if os.environ.get("XDG_CONFIG_HOME") else str(Path.home() / ".cursor")
))
path = root / "cli-config.json"
config = json.loads(path.read_text()) if path.exists() else {}
config["network"] = {**config.get("network", {}), "useHttp1ForAgent": True}
root.mkdir(parents=True, exist_ok=True)
path.write_text(json.dumps(config, indent=2) + "\n")
PYCONFIG
```

默认更新 `~/.cursor/cli-config.json`，并遵循 `CURSOR_CONFIG_DIR` 与 `XDG_CONFIG_HOME`。登录与智能体命令要使用同一个配置目录。参见 [Cursor 配置参考](https://cursor.com/docs/cli/reference/configuration)。

## 第 4 步. 通过 LiteLLM 启动会话

智能体流量用 `--agent-endpoint`，独立的 LiteLLM 凭据用 `--header`。使用上文设置的代理根 URL。如果你的可执行文件名为 `cursor-agent`，就把下面的 `agent` 换成它。

```bash
agent \
  --agent-endpoint "${LITELLM_PROXY_API_BASE%/}/cursor-cli" \
  --header "x-litellm-api-key: Bearer $LITELLM_PROXY_API_KEY" \
  --model auto
```

Cursor CLI 会把自己的 bearer 令牌放进 `Authorization`。LiteLLM 校验 `x-litellm-api-key`，转发前移除网关凭据，并在该请求中把 Cursor 令牌发往上游。登录、引导与模型发现仍然直连 Cursor，不经过 LiteLLM。

## 第 5 步. 验证一次请求与一次工具后续调用

在一个临时目录里创建一个内容已知的文件，并交互式启动 CLI。

```bash
mkdir -p cursor-litellm-demo
cd cursor-litellm-demo
printf '%s\n' 'Cursor subscription through LiteLLM works.' > proof.txt
agent \
  --agent-endpoint "${LITELLM_PROXY_API_BASE%/}/cursor-cli" \
  --header "x-litellm-api-key: Bearer $LITELLM_PROXY_API_KEY" \
  --model auto --mode ask
```

在 Cursor 中输入这条提示词。

```text
Read proof.txt with the read-file tool and quote its contents. Do not run shell commands or change files.
```

确认 Cursor 读取了该文件并引用了那句话。在代理访问日志中检查对 `/cursor-cli/agent.v1.AgentService/RunSSE` 和 `/cursor-cli/aiserver.v1.BidiService/BidiAppend` 的成功请求。仅凭 HTTP 200 不能证明智能体成功，还要在 CLI 中确认结果。

### 保存启动命令

想复用这套配置，把这个函数加进 `~/.zshrc` 或 `~/.bashrc`，然后新开一个终端。网关环境变量沿用你现有的密钥加载流程管理。

```bash
cursor-litellm() {
  command agent \
    --agent-endpoint "${LITELLM_PROXY_API_BASE:?Set your gateway URL}/cursor-cli" \
    --header "x-litellm-api-key: Bearer ${LITELLM_PROXY_API_KEY:?Set your gateway key}" \
    "$@"
}
```

之后的会话直接运行 `cursor-litellm`。网关 URL 不要带末尾斜杠。端点与请求头是启动参数，不是 `cli-config.json` 支持的字段。账户登录请使用 `agent login`。

## 限制与访问控制

| 能力 | 行为 |
|---|---|
| 原生智能体流量 | 只转发 `agent.v1.AgentService/RunSSE` 和 `aiserver.v1.BidiService/BidiAppend` 这两个 POST RPC。二进制请求体与流式响应原样保留。 |
| 模型选择 | 模型选择由 Cursor 决定。LiteLLM 的模型别名、路由、回退与按模型限制均不生效。 |
| 内容控制 | 不做负载检查、内容审核、防护栏或策略执行。已配置的控制会导致转发直接拒绝请求。 |
| Token 与消费限制 | 带 Token 上限或消费预算的密钥或继承范围会被拒绝，因为这条通路无法度量这些数值。 |
| 用量与成本 | 不统计 Token、不度量订阅成本。记录为零成本并不代表剩余订阅额度。 |
| 请求限制 | RPM 与并发限制按单个 RPC 计数，而不是按智能体会话。要允许并发的流式与追加调用；并发上限为 1 时可能阻塞工具后续调用。 |
| 日志 | 日志描述的是 HTTP 传输状态，不是智能体的结果或解析出的工具活动。 |
| 凭据 | 登录与刷新由 Cursor CLI 负责。网关访问与 Cursor 订阅访问各自独立认证。 |

撤销 LiteLLM 密钥即可终止网关访问；要终止订阅访问，需用 Cursor CLI 登出或单独撤销 Cursor 会话。

## 故障排查

| 问题 | 解决办法 |
|---|---|
| 登录时报 `The provided API key is invalid` | 从 `CURSOR_API_KEY` 中移除 LiteLLM 值，恢复 Cursor 的登录端点。用 `agent login` 登录，会话只设置 `--agent-endpoint`。 |
| 网关返回 401 | 检查独立的 `x-litellm-api-key` 请求头，确认 LiteLLM 密钥处于启用状态。`Authorization` 保留 Cursor 自己的 bearer 令牌。 |
| 网关返回 403 | 请管理员检查密钥及继承的限制、智能体或客户绑定、认证类型，以及已配置的内容审核、防护栏或策略。不要为了绕过拒绝而移除必需的控制。 |
| `RunSSE` 返回 404 | 确认代理运行 1.112 及以上版本，且智能体端点以 `/cursor-cli` 结尾，而不是 `/cursor` 或 `/v1`。 |
| 会话挂起或工具后续调用失败 | 确认生效的 CLI 配置中 `network.useHttp1ForAgent` 为 true。检查 RPC 并发限制与代理流式超时。 |
| Cursor 拒绝登录或模型 | 重新用 Cursor 登录，并选择你的账户可用的模型。LiteLLM 无法授予订阅访问。 |

Claude、Codex 与 Copilot 的设置见[其他订阅方案](../subscriptions.md)。

另见 Cursor 的 [CLI 参数](https://cursor.com/docs/cli/reference/parameters)与[网络配置](https://cursor.com/docs/enterprise/network-configuration#llm-gateways)。原生 `--agent-endpoint` 选项并非文档化的订阅网关契约，可能在 CLI 版本之间变化。
