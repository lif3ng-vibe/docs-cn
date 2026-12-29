---
title: Goose + LiteLLM 集成
description: 使用 Goose 内置的 LiteLLM 提供商把 Goose CLI 或 Goose Desktop 接入 LiteLLM 代理，获得统一的模型访问、提示词缓存与消费追踪。
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

{/* keep-version-note */}

# Goose + LiteLLM 集成

[Goose](https://github.com/aaif-goose/goose) 是一个开源 AI 智能体（提供 CLI 与 Desktop 版本），隶属 Linux 基金会旗下的 Agentic AI 基金会（AAIF），最初由 Block 开发。Goose 内置 `LiteLLM` 提供商，可直接连接 LiteLLM 代理，从 `/model/info` 发现模型与上下文上限，并为支持的模型自动启用提示词缓存。

让 Goose 经由 LiteLLM 代理路由，开发者可以从单一端点访问 100 多家 LLM 提供商，管理员则获得集中管理的虚拟密钥、预算、速率限制、防护栏和消费日志。

```
Goose (CLI / Desktop) -> LiteLLM Proxy -> LLM Providers (Anthropic, OpenAI, Bedrock, Vertex AI, etc.)
```

## 前提条件

| 要求 | 说明 |
| --- | --- |
| **Python {{python_min_version}}+** | 本地运行 LiteLLM 代理时需要（`python --version`） |
| **LiteLLM 代理** | 在本地运行（如 `http://localhost:4000`）或使用托管 URL |
| **上游 LLM API 密钥** | 至少一个提供商的密钥（Anthropic、OpenAI、Gemini、Bedrock 等） |

## 第 1 步：启动 LiteLLM 代理

如果还没有运行中的实例，先安装 LiteLLM 代理：

```bash
uv tool install 'litellm[proxy]'
```

创建一个 `litellm_config.yaml`，写入要暴露给 Goose 的模型：

```yaml title="litellm_config.yaml"
model_list:
  - model_name: {{anthropic}}
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY

  - model_name: {{openai_large}}
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY

general_settings:
  master_key: sk-your-key
```

导出上游提供商的密钥并启动代理：

```bash
export ANTHROPIC_API_KEY="<your-anthropic-key>"
export OPENAI_API_KEY="<your-openai-key>"
litellm --config litellm_config.yaml --port 4000
```

确认代理和 `/model/info` 端点可以访问（Goose 会调用 `/model/info` 来发现模型、上下文上限、视觉支持与提示词缓存元数据）：

```bash
curl http://localhost:4000/model/info \
  -H "Authorization: Bearer sk-your-key"
```

## 第 2 步：安装 Goose

安装 Goose CLI 或 Goose Desktop 任一即可。

<Tabs>
<TabItem value="cli-unix" label="CLI（macOS / Linux）">

```bash
curl -fsSL https://github.com/aaif-goose/goose/releases/download/stable/download_cli.sh | bash
```

如果不想立即进入交互式安装向导，传入 `CONFIGURE=false`：

```bash
curl -fsSL https://github.com/aaif-goose/goose/releases/download/stable/download_cli.sh | CONFIGURE=false bash
```

在 macOS 上也可以用 Homebrew 安装 CLI：

```bash
brew install block-goose-cli
```

</TabItem>
<TabItem value="desktop" label="Desktop（macOS / Linux / Windows）">

在 macOS 上用 Homebrew 安装 Goose Desktop：

```bash
brew install --cask block-goose
```

macOS、Linux（`.deb` / `.rpm`）或 Windows 安装包，可从 [Goose 安装指南](https://goose-docs.ai/docs/getting-started/installation/)下载最新版本。

</TabItem>
<TabItem value="cli-windows" label="CLI（Windows PowerShell）">

```powershell
Invoke-WebRequest -Uri "https://raw.githubusercontent.com/aaif-goose/goose/main/download_cli.ps1" -OutFile "download_cli.ps1"
.\download_cli.ps1
```

</TabItem>
</Tabs>

## 第 3 步：把 Goose 接入 LiteLLM

可以通过 CLI 向导、Goose Desktop 或环境变量来配置 Goose。

<Tabs>
<TabItem value="cli" label="CLI（goose configure）">

运行交互式配置向导：

```bash
goose configure
```

选择 **Configure Providers**，再选 **LiteLLM**，然后按提示填入网关信息：

1. **LITELLM_API_KEY**：你的 LiteLLM 虚拟密钥或 `master_key`（如 `sk-your-key`）。
2. **LITELLM_HOST**：LiteLLM 代理的根 URL，不带尾部路径（如 `http://localhost:4000`）。
3. **Model**：从代理 `/model/info` 返回的模型中选择一个（如 `{{anthropic}}`）。

</TabItem>
<TabItem value="desktop" label="Goose Desktop">

打开 Goose Desktop，进入 **Settings** -> **Models**（或在欢迎页点击 **Connect to a Provider**）。选择 **LiteLLM**，填入 **Host URL**（`http://localhost:4000`）和 **API Key**（`sk-your-key`），再从你的代理中选择一个模型。

</TabItem>
<TabItem value="env" label="环境变量（headless / CI）">

也可以不跑交互式向导，用环境变量按进程覆盖提供商与模型：

```bash
export GOOSE_PROVIDER="litellm"
export GOOSE_MODEL="{{anthropic}}"
export LITELLM_HOST="http://localhost:4000"
export LITELLM_API_KEY="sk-your-key"
```

</TabItem>
</Tabs>

:::tip[使用 LiteLLM 虚拟密钥]
团队推广时，请在 LiteLLM 管理界面生成带权限范围的[虚拟密钥](../proxy/virtual_keys.md)，配置按用户的预算、RPM/TPM 限额和可用模型，而不是共享 `master_key`。
:::

## 第 4 步：验证集成

在 CLI 里跑一个一次性任务，确认请求经由 LiteLLM 代理路由：

```bash
goose run -t "Reply with OK and confirm you are working."
```

或者启动一个交互式编码会话：

```bash
goose session
```

你应该能在 LiteLLM 代理的终端输出中看到这条请求，并在 LiteLLM 管理界面的 **Logs** 下找到对应记录。

## 配置参考

Goose 内置的 `LiteLLM` 提供商会从 `goose configure`、密钥存储或环境变量读取以下参数：

| 参数 | 是否必填 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `LITELLM_HOST` | 是 | `http://localhost:4000` | LiteLLM 代理的基础 URL（根 URL，不带尾部路径） |
| `LITELLM_API_KEY` | 否 | None | LiteLLM 虚拟密钥或主密钥，以 `Authorization: Bearer <key>` 发送 |
| `LITELLM_BASE_PATH` | 否 | `v1/chat/completions` | 追加到 `LITELLM_HOST` 后的对话补全路径 |
| `LITELLM_CUSTOM_HEADERS` | 否 | None | 每个请求都会携带的额外 HTTP 请求头（例如 `x-litellm-tags`） |
| `LITELLM_TIMEOUT` | 否 | `600` | 请求超时时间（秒） |
| `LITELLM_SUPPORTS_STREAMING` | 否 | `true` | 启用或禁用流式响应 |

Goose 把非机密的提供商设置存放在 `~/.config/goose/config.yaml`（macOS/Linux）或 `%APPDATA%\Block\goose\config\config.yaml`（Windows）：

```yaml title="~/.config/goose/config.yaml (excerpt)"
active_provider: litellm
providers:
  litellm:
    enabled: true
    model: {{anthropic}}
    configured: true
```

### 模型发现、视觉与提示词缓存

通过 `LiteLLM` 提供商连接后，Goose 会查询你代理上的 `GET /model/info`（5 秒超时，失败结果缓存 60 秒），读取以下内容：

- `max_input_tokens`：模型的上下文上限。自定义模型没有上报 `max_input_tokens` 时，可用 `export GOOSE_CONTEXT_LIMIT=200000` 覆盖。
- `supports_vision`：是否支持图像输入。
- `supports_prompt_caching`：是否自动设置 Anthropic 风格的 `cache_control` 断点。如果 `/model/info` 没有返回该值，模型名包含 `claude` 时 Goose 仍会启用提示词缓存。

`/model/info` 发现过程中，Goose 会跳过含 `/*` 的通配模型条目。

### 转发标签或元数据请求头

通过 `LITELLM_CUSTOM_HEADERS` 传入 LiteLLM 的追踪请求头，把 Goose 的消费归到特定标签或团队：

```bash
export LITELLM_CUSTOM_HEADERS='x-litellm-tags="goose,team-eng"'
```

LiteLLM 代理识别的全部请求头见[传递请求头](../proxy/request_headers.md)。

## 故障排查

**`401 Unauthorized` 或 `No api key passed in`**

确认 `LITELLM_API_KEY` 已在环境中设置，或已通过 `goose configure` 保存（Goose 会忽略直接写在 `config.yaml` 里的 API 密钥）。再确认该密钥对你的代理有效：

```bash
curl http://localhost:4000/health/readiness \
  -H "Authorization: Bearer sk-your-key"
```

**请求返回 `404 Not Found`**

确保 `LITELLM_HOST` 指向代理根地址（如 `http://localhost:4000`），不带 `/v1` 或 `/chat/completions`，并把 `LITELLM_BASE_PATH` 保持为默认值 `v1/chat/completions`。不要把 `OPENAI_*` 与 `LITELLM_*` 两套提供商设置混用。

**`goose configure` 里看不到模型**

Goose 从 `GET /model/info` 获取可用模型并跳过 `/*` 通配条目。请确认模型在 `model_list` 中显式列出，且你的密钥有权读取 `/model/info`；也可以把 `GOOSE_MODEL` 直接设为 `litellm_config.yaml` 中的某个 `model_name`。

**长回合智能体任务请求超时**

调大 Goose 的 `LITELLM_TIMEOUT`（单位秒），并在 `litellm_config.yaml` 的 `litellm_settings` 下设置相应的 `request_timeout`。

## 参考链接

- [Goose 文档](https://goose-docs.ai/)
- [Goose 支持的 LLM 提供商](https://goose-docs.ai/docs/getting-started/providers/)
- [LiteLLM 代理配置](../proxy/configs.md)
- [LiteLLM 虚拟密钥](../proxy/virtual_keys.md)
