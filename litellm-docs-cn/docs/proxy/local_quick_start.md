---
title: 本地快速上手（编码智能体）
description: 零配置、无 Docker、无数据库地在本地运行 LiteLLM，然后把 Claude Code、Codex、OpenCode 或 Copilot CLI 连接到任意提供商或 Ollama 模型。
keywords: [litellm local, local proxy, coding agents, claude code, codex, opencode, ollama, zero config, without docker, without database]
sidebar_label: 快速上手（本地 / 编码智能体）
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 本地快速上手（无需 Docker 或数据库）

<SinceVersion v="1.117.0" />

一条命令，就能让任意编码智能体（coding agent）用上你已有访问权限的任意模型：不需要 `config.yaml`，不需要 Docker，也不需要 Postgres。`litellm --local` 会扫描 shell 里的提供商 API 密钥和本地已拉取的 Ollama 模型，在 `127.0.0.1:4000` 上同时提供 `/v1/messages`、`/v1/responses` 和 `/v1/chat/completions` 的协议转换，并与 `lite <agent> --local` 搭配，让你以交互方式切换模型，不必手动修改智能体的配置文件。

## 用它能做什么

| 使用场景 | 为什么有用 | 试一试 |
|---|---|---|
| **在 OpenAI、Gemini、DeepSeek 或 OpenRouter 上运行 Claude Code** | 保留 Claude Code 的工作流，同时把请求路由到你已经在付费的任意 API 密钥上。 | `lite claude --local --model openai/{{openai_small}}` |
| **在 Anthropic Claude 上运行 Codex CLI** | 借助自动的 `/v1/responses` 协议转换，让 Codex 使用 Claude 模型。 | `lite codex --local --model anthropic/{{anthropic}}` |
| **用 Ollama 在本地写代码** | 把 Claude Code、Codex、OpenCode 或 Copilot CLI 指向你已经拉取到 Ollama 里的模型，私密且零成本地运行。 | `lite opencode --local --model ollama/qwen2.5-coder:7b` |
| **按会话切换模型，不改任何配置** | 导出多个提供商密钥，然后在交互式终端菜单里任选一组 `(agent, model)` 搭配；退出时会还原你原有的智能体设置。 | `lite claude --local` |

## 1. 启动本地代理

导出一个或多个提供商 API 密钥（或在本地跑着 Ollama），然后带上 `--local` 启动代理：

<Tabs>
<TabItem value="uvx" label="用 uvx 运行" default>

```bash
export OPENAI_API_KEY="sk-your-key"
uvx 'litellm[proxy]' --local
```

</TabItem>
<TabItem value="uv-tool" label="用 uv 安装">

```bash
uv tool install 'litellm[proxy]'
export OPENAI_API_KEY="sk-your-key"
litellm --local
```

</TabItem>
</Tabs>

启动时，`litellm --local` 会扫描环境中的提供商密钥，并探测 `http://127.0.0.1:11434/api/tags` 处的 Ollama（可用 `OLLAMA_API_BASE` 覆盖）。它会生成一份引用 `os.environ/<KEY>` 的临时 `0600` 配置，原始提供商密钥因此永远不会写入磁盘；同时清除继承而来的 `DATABASE_URL` 和远程配置变量，保持无数据库状态；最后打印发现的路由以及拿来即用的客户端命令。

传 `--port <port>` 可改用 `4000` 以外的端口；传 `--config <path>` 可加载显式指定的 YAML 文件，同时保留 `--local` 的回环地址默认值。

### 自动发现的提供商

每个被检测到的提供商都会以通配路由（`<provider>/*`）的形式暴露；对本地已拉取的 Ollama 模型，还会额外给出具体的 `ollama/<model>` 路由。任何模型都不会被静默起别名，因此每一组 `(agent, model)` 搭配都是显式声明的。

| 提供商 | 环境变量 | 暴露的路由 |
|---|---|---|
| Anthropic | `ANTHROPIC_API_KEY` | `anthropic/*` |
| OpenAI | `OPENAI_API_KEY` | `openai/*` |
| Google Gemini | `GEMINI_API_KEY` 或 `GOOGLE_API_KEY` | `gemini/*` |
| OpenRouter | `OPENROUTER_API_KEY` | `openrouter/*` |
| DeepSeek | `DEEPSEEK_API_KEY` | `deepseek/*` |
| Groq | `GROQ_API_KEY` | `groq/*` |
| xAI | `XAI_API_KEY` | `xai/*` |
| Mistral | `MISTRAL_API_KEY` | `mistral/*` |
| Together AI | `TOGETHERAI_API_KEY` | `together_ai/*` |
| Fireworks AI | `FIREWORKS_AI_KEY` | `fireworks_ai/*` |
| Perplexity | `PERPLEXITYAI_API_KEY` | `perplexity/*` |
| Ollama（本地） | 运行在 `127.0.0.1:11434`（或 `OLLAMA_API_BASE`） | `ollama/<model>` |

## 2. 连接编码智能体

LiteLLM 在同一个本地端口上完成跨提供商的线上协议转换（Claude Code 走 `/v1/messages`，Codex 走 `/v1/responses`，OpenCode 和 Copilot CLI 走 `/v1/chat/completions`），因此任意被检测到的提供商密钥或 Ollama 模型，都能搭配任意受支持的编码智能体。

<Tabs>
<TabItem value="lite" label="lite CLI（推荐）" default>

让任意受支持的编码智能体通过 `--local` 连到你的本地代理：

```bash
# Interactive model picker in a terminal
lite claude --local
lite codex --local
lite opencode --local
lite copilot --local

# Or pin a model directly for scriptable runs
lite claude --local --model openai/{{openai_small}}
lite codex --local --model anthropic/{{anthropic}}
lite opencode --local --model ollama/qwen2.5-coder:7b
```

要让 Claude Code 的设置文件在多个终端之间临时生效，并在按下 `Ctrl+C` 时还原你原来的设置，可以运行 `lite up --local`（可选加上 `--model <provider/model>`）。

如果 `litellm --local` 已经运行在 `127.0.0.1:4000` 上，`lite` 会校验本地会合令牌（rendezvous token）并直接接入。如果该端口上没有代理在运行，且同一个 Python 环境里安装了 `litellm[proxy]`，`lite` 会自动启动一个本地代理，并在智能体退出时把它停掉。如果你只安装了轻量的 `litellm[cli]` 包，`lite` 会打印需要在另一个终端里执行的准确命令，即 `uvx 'litellm[proxy]' --local`。如果本地代理运行在 `4000` 以外的端口，请使用 `--local-port <port>`。

</TabItem>
<TabItem value="env" label="环境变量">

如果你不想用 `lite`，而是直接启动编码智能体，可以把它指向 `http://127.0.0.1:4000`，并使用你的 `LITELLM_MASTER_KEY`（或启动时打印的本次运行专用令牌）：

```bash
# Claude Code routed to OpenAI via /v1/messages
export ANTHROPIC_BASE_URL="http://127.0.0.1:4000"
export ANTHROPIC_AUTH_TOKEN="$LITELLM_MASTER_KEY"
export ANTHROPIC_MODEL="openai/{{openai_small}}"
claude
```

```bash
# OpenAI-compatible clients via /v1
export OPENAI_BASE_URL="http://127.0.0.1:4000/v1"
export OPENAI_API_KEY="$LITELLM_MASTER_KEY"
```

如果客户端请求的模型名没有在你的本地代理上配置（例如只导出了 `OPENAI_API_KEY` 时请求原生的 Claude 模型 id），代理会返回一个错误，列出本地实例上可用的路由，以及使用其中路由所需的 `--model` 命令。

</TabItem>
</Tabs>

## 回环地址认证与安全

`litellm --local` 默认绑定 `127.0.0.1` 而不是 `0.0.0.0`。当 `LITELLM_MASTER_KEY` 未设置时，它会生成一个本次运行专用的临时 Bearer 令牌，并以 `0600` 权限写入 `~/.litellm/local-proxy-<port>.json`（状态目录可用 `LITELLM_LOCAL_STATE_DIR` 覆盖）。`lite --local` 在接入之前会校验该会合文件的属主与权限。

如果你显式绑定了非回环地址（例如 `--host 0.0.0.0`），那么只要 `LITELLM_MASTER_KEY` 未设置，`litellm --local` 就会拒绝启动。

## 什么时候迁移到完整网关

本地模式面向单人开发者的编码智能体与本地应用工作流，不在磁盘上留下任何状态。如果你正在基于本地代理开发 TypeScript 或 Next.js 应用，请参见 [Vercel AI SDK（TypeScript）](https://docs.litellm.ai/docs/tutorials/vercel_ai_sdk)。当你需要虚拟密钥（virtual key）、团队预算、持久化的花费日志、SSO 或管理界面（Admin UI）时，请切换到[快速上手（Docker）](./docker_quick_start)或[快速上手（litellm CLI）](./quick_start)。
