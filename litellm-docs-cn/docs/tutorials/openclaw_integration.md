---
sidebar_label: "OpenClaw"
---

# OpenClaw + LiteLLM 集成

[OpenClaw](https://openclaw.ai) 是一个自托管的 AI 助手，把聊天应用（WhatsApp、Telegram、Discord 等）连接到 LLM 提供商。让 OpenClaw 经由 LiteLLM 代理路由，你就能从一个网关获得 100+ 提供商的访问能力、成本追踪、花费上限与自动故障转移。

## 你将搭建什么

```
Chat apps → OpenClaw Gateway → LiteLLM Proxy → LLM Providers (OpenAI, Anthropic, etc.)
```

## 前置要求

| 要求 | 获取方式 |
|---|---|
| **Node.js 22+** | `node --version` — 如未安装，从 [nodejs.org](https://nodejs.org) 安装 |
| **Python {{python_min_version}}+** | `python --version` |
| **至少一把 LLM API 密钥** | OpenAI、Anthropic、Gemini 等 |

## 第 1 步：安装 LiteLLM 代理

```bash
uv tool install 'litellm[proxy]'
```

## 第 2 步：创建 LiteLLM 配置文件

创建一个包含你所需模型的配置文件 `litellm_config.yaml`。下面是一个使用 OpenAI 的示例：

```yaml title="litellm_config.yaml"
model_list:
  - model_name: {{openai_large}}
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY

general_settings:
  master_key: sk-your-secret-key  # pick any value — this is YOUR proxy password
```

:::tip[多提供商示例]
你可以添加任意多个来自不同提供商的模型：

```yaml title="litellm_config.yaml"
model_list:
  - model_name: {{openai_large}}
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY

  - model_name: claude-sonnet
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY

  - model_name: gemini-flash
    litellm_params:
      model: gemini/{{gemini_flash}}
      api_key: os.environ/GEMINI_API_KEY

general_settings:
  master_key: sk-your-secret-key
```

全部配置项参见 [LiteLLM 代理配置文档](https://docs.litellm.ai/docs/proxy/configs)。
:::

## 第 3 步：启动代理

确保你的 API 密钥已作为环境变量就绪（通过 `export`、`.env` 文件，或你管理密钥的任何方式），然后启动代理：

```bash
litellm --config litellm_config.yaml --port 4000
```

## 第 4 步：安装 OpenClaw

```bash
# macOS / Linux
curl -fsSL https://openclaw.ai/install.sh | bash
```

:::note[Windows]
在 Windows 上请使用 PowerShell：`iwr -useb https://openclaw.ai/install.ps1 | iex`

建议使用 WSL2 而不是原生 Windows。
:::

## 第 5 步：把 OpenClaw 连接到 LiteLLM

运行引导向导：

```bash
openclaw onboard --install-daemon
```

在提示时：

1. 选择 **QuickStart** 或 **Manual** 作为引导模式（两种都可以；Manual 提供更多网关设置选项）
2. 选择 **LiteLLM** 作为模型/认证提供商
3. 输入第 2 步中的 LiteLLM `master_key`，并把 base URL 设置为你的代理地址（例如 `http://localhost:4000`）
4. 当被问到默认模型时，选择 **Enter model manually**，并输入你的 `litellm_config.yaml` 中的模型名（例如 `litellm/{{openai_large}}`）

你也可以在引导完成后设置或更改模型：

```bash
openclaw models set litellm/{{openai_large}}
```

在脚本化 / CI 环境中，你可以完全跳过交互提示：

```bash
openclaw onboard --non-interactive --accept-risk \
  --auth-choice litellm-api-key \
  --litellm-api-key "sk-your-secret-key" \
  --custom-base-url "http://localhost:4000" \
  --install-daemon --skip-channels --skip-skills
```

## 第 6 步：验证

检查网关是否健康：

```bash
openclaw health
```

然后发送一条测试消息：

```bash
openclaw dashboard                                           # web UI
openclaw tui                                                 # terminal UI
openclaw agent --agent main -m "Hello, what model are you?"  # one-shot CLI
```

如果你的模型返回了响应，说明集成已经生效。

查看当前激活的模型：

```bash
openclaw models status
```

## 配置参考

引导完成后，OpenClaw 会把 LiteLLM 提供商配置保存在 `~/.openclaw/openclaw.json` 中。相关部分大致如下：

```json5 title="~/.openclaw/openclaw.json (excerpt)"
{
  "models": {
    "providers": {
      "litellm": {
        "baseUrl": "http://localhost:4000",
        "apiKey": "sk-your-secret-key",
        "api": "openai-completions",
        "models": [
          {
            "id": "{{openai_large}}",
            "name": "GPT-5.6 Terra via LiteLLM"
          }
        ]
      }
    }
  },
  "agents": {
    "defaults": {
      "model": { "primary": "litellm/{{openai_large}}" }
    }
  }
}
```

你可以直接编辑这个文件来添加更多模型或修改 `baseUrl`。OpenClaw 会自动热加载改动。

## 故障排查

**连接被拒绝 / 代理不可达**

确认 LiteLLM 代理正在运行，且 OpenClaw 配置中的 `baseUrl` 与之一致：

```bash
curl http://localhost:4000/health -H "Authorization: Bearer sk-your-secret-key"
```

**模型不对或报 “Invalid model name”**

OpenClaw 中的模型名必须与 `litellm_config.yaml` 里的某个 `model_name` 匹配。用以下命令切换激活的模型：

```bash
openclaw models set litellm/{{openai_large}}
```

**重装后的网关配对问题**

如果重装后 CLI 无法连接网关，请停止该服务并重新安装：

```bash
openclaw gateway stop
openclaw gateway install
```

## 参考资料

- [OpenClaw 文档](https://docs.openclaw.ai)
- [OpenClaw 的 LiteLLM 提供商文档](https://docs.openclaw.ai/providers/litellm)
- [OpenClaw 模型提供商](https://docs.openclaw.ai/concepts/model-providers)
- [LiteLLM 代理配置](https://docs.litellm.ai/docs/proxy/configs)
