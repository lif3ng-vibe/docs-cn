---
sidebar_label: "GitHub Copilot / VS Code"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# GitHub Copilot / VS Code

本教程展示从 VS Code 聊天中使用 LiteLLM 代理的两种方式。[LiteLLM 扩展](#option-1-litellm-extension-for-vs-code)把你的网关注册为一个语言模型提供商，聊天模型选择器会列出你的密钥可达的模型，并附带每个模型的价格和推理力度控制。[Copilot 代理覆盖](#option-2-route-github-copilot-through-litellm)则是把 GitHub Copilot 自己的流量指向代理。

:::info

代理覆盖一节基于 [Sergio Pino 的指南](https://dev.to/spino327/calling-github-copilot-models-from-openhands-using-litellm-proxy-1hl4)，该指南介绍如何通过 LiteLLM 代理调用 GitHub Copilot 模型。

:::

## 在 VS Code 聊天中使用 LiteLLM 的好处

在 VS Code 聊天中使用 LiteLLM，你会获得以下好处：

**开发者收益**：
- 通用模型访问：在 VS Code 聊天模型选择器中使用任何 LiteLLM 支持的模型（Anthropic、OpenAI、Vertex AI、Bedrock 等）。
- 更高的速率限制与可靠性：在多个模型和提供商之间负载均衡，避免触发单个提供商的限制，并有回退机制保证即使某个提供商失败也能拿到响应。

**代理管理员收益**：
- 集中管理：通过一个 LiteLLM 代理实例控制所有模型的访问，无需向开发者发放各提供商的 API 密钥。
- 预算控制：为所有 VS Code 用量设置花费上限并追踪成本。

## 前置要求

开始之前，请确保你具备：
- 一个运行中的 LiteLLM 代理实例
- 一把 LiteLLM 代理 API 密钥；或在用户通过 SSO 登录的网关上，使用 [`lite` CLI](#sign-in-with-sso-instead-of-a-virtual-key)
- VS Code 1.115 或更新版本，并安装 GitHub Copilot Chat 扩展（聊天视图与模型选择器都来自它）

## 方式 1：适用于 VS Code 的 LiteLLM 扩展 {#option-1-litellm-extension-for-vs-code}

该扩展位于 LiteLLM 仓库的 [`vscode-extension/`](https://github.com/BerriAI/litellm/tree/main/litellm/vscode-extension) 目录。它会针对你配置的密钥读取网关的 `GET /model_group/info`，因此选择器显示的正是该密钥可用的对话模型，并附带每个模型每 100 万 Token 的输入与输出价格。网关条目中列有 `supported_reasoning_efforts` 的模型会在模型选择器中获得一个 Reasoning Effort 选项，你选择的力度会作为 `reasoning_effort` 随每个发往该模型的请求发送。请求以流式对话补全的形式发往 `POST /v1/chat/completions`，工具与图像都会透传，因此路由、回退、防护栏和花费追踪照常生效。

### 第 1 步：构建并安装扩展

```bash
git clone https://github.com/BerriAI/litellm.git
cd litellm/litellm/vscode-extension
npm ci
npm run package
code --install-extension litellm-vscode-0.1.0.vsix
```

每次触及该扩展的 `main` 分支推送都会在 [VS Code Extension workflow](https://github.com/BerriAI/litellm/actions/workflows/test-vscode-extension.yml) 上构建一个 `litellm-vscode` 构件，你可以用同样的方式下载并安装。

### 第 2 步：连接你的网关

1. 在命令面板中运行 `Chat: Manage Language Models`。在 Language Models 编辑器中点击 **Add Models** 并选择 **LiteLLM**。第 1 步安装的扩展会添加这个提供商。如果列表里没有 **LiteLLM**，打开 Extensions 视图，确认 LiteLLM 扩展已在当前配置文件中安装并启用，然后运行 `Developer: Reload Window`，再重新打开 **Add Models**
2. 输入连接名称、网关 URL（例如 `https://litellm.example.com`）和一把 LiteLLM API 密钥：虚拟密钥，或在 SSO 网关上 `lite auth print-token` 的输出（见[下一节](#sign-in-with-sso-instead-of-a-virtual-key)）。密钥保存在 VS Code 的密钥存储中

Language Models 编辑器现在会在你选的名称下列出该密钥可达的对话模型。再次添加 `LiteLLM` 并用另一个名字，即可访问第二个网关或第二把密钥。

### 用 SSO 登录代替虚拟密钥 {#sign-in-with-sso-instead-of-a-virtual-key}

如果你的用户通过你的身份提供商登录 LiteLLM，而且没有人给他们发放虚拟密钥，那么每位开发者可以改为从 LiteLLM CLI 获取扩展用的密钥。这需要一个配置了 SSO 且设置了 `EXPERIMENTAL_UI_LOGIN=True` 的代理，见 [CLI 登录](../proxy/cli_sso.md)。下文的方案 2 不在客户端设置任何 LiteLLM 凭据，因此在仅支持 SSO 的网关上请使用这种方式

```shell
export LITELLM_PROXY_URL=https://litellm.example.com
lite login --pkce
lite auth print-token
```

`lite login --pkce` 会先打开你的身份提供商的登录页，再打开一个 LiteLLM 授权页面，你在那里选择用于归集请求的团队并点击 Approve。`lite auth print-token` 会打印得到的密钥，它以 `litellm_login_` 开头；把它作为第 2 步中的 API 密钥粘贴进去。此后选择器会列出该用户与团队可达的对话模型，花费也会记在登录用户名下

密钥会在 `LITELLM_CLI_JWT_EXPIRATION_HOURS`（默认 24 小时）后过期，而扩展会一直保留你粘贴的密钥，不会续期。当请求开始以认证错误失败时，再次运行 `lite auth print-token`（它无需浏览器登录即可续期密钥），然后通过连接行上的齿轮图标选择 `Update API Key` 粘贴新值。如果它打印 `Key expired. Run 'lite login --pkce' again.`，请先重新登录。想减少这种操作的频率，可以在代理上调高 `LITELLM_CLI_JWT_EXPIRATION_HOURS`。管理员要吊销某位开发者的密钥，参见[以管理员身份结束用户会话](../proxy/cli_sso#end-a-users-session-as-an-admin)

### 第 3 步：选择模型及其推理力度

打开聊天视图并点击工具栏中的模型名。网关的模型会列出每 100 万 Token 的价格，悬停在某个模型上会显示它的上下文限制与支持的推理力度。选中一个支持推理力度的模型后，模型选择器会出现一个 Reasoning Effort 选项，其取值为网关为该模型上报的力度，外加 `Gateway default`——它不发送 `reasoning_effort`，让代理自身的默认值生效。

### 保持列表最新

在网关的模型列表或价格变化后运行 `LiteLLM: Refresh Models`。要轮换某条连接的密钥，在 Language Models 编辑器中用该行上的齿轮图标选择 `Update API Key`；`Delete` 会删除该连接，`Open in Language Models (JSON)` 会打开该条目以修改其 URL。如果保存的密钥丢失，编辑器会为该连接显示一行 `missing its API key`，直到你更新密钥。

## 方式 2：让 GitHub Copilot 经由 LiteLLM 路由 {#option-2-route-github-copilot-through-litellm}

这条路线保留 GitHub Copilot 自己的模型选择器，改为把 Copilot 的流量经代理发送。除了上述前置要求之外，它还需要一个 GitHub Copilot 订阅（Individual、Business 或 Enterprise）。

### 第 1 步：安装 LiteLLM

安装带代理支持的 LiteLLM：

```bash
uv tool install litellm[proxy]
```

### 第 2 步：配置 LiteLLM 代理

创建包含模型配置的 `config.yaml` 文件：

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: {{openai_large}}
    litellm_params:
      model: {{openai_large}}
      api_key: os.environ/OPENAI_API_KEY
  
  - model_name: {{anthropic}}
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

### 第 3 步：启动 LiteLLM 代理

启动代理服务器：

```bash
litellm --config config.yaml --port 4000
```

### 第 4 步：配置 GitHub Copilot

配置 GitHub Copilot 使用你的 LiteLLM 代理。在你的 VS Code `settings.json` 中加入：

```json
{
  "github.copilot.advanced": {
    "debug.overrideProxyUrl": "http://localhost:4000",
    "debug.testOverrideProxyUrl": "http://localhost:4000"
  }
}
```

### 第 5 步：测试集成

重启 VS Code 并测试 GitHub Copilot。你的请求现在会经由 LiteLLM 代理路由，从而获得 LiteLLM 的这些能力：
- 请求/响应日志
- 速率限制
- 成本追踪
- 模型路由与回退

## 进阶用法

### 在 VS Code 中使用 Anthropic、OpenAI、Bedrock 等模型

两种方式都会路由到代理配置中列出的模型，因此在 LiteLLM 代理配置中配置不同的模型即可访问任何提供商：

<Tabs>
<TabItem value="anthropic" label="Anthropic">

把请求路由到 Claude Sonnet：

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: {{anthropic}}
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

</TabItem>
<TabItem value="openai" label="OpenAI">

把请求路由到 `{{openai_large}}`：

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: {{openai_large}}
    litellm_params:
      model: {{openai_large}}
      api_key: os.environ/OPENAI_API_KEY

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

</TabItem>
<TabItem value="bedrock" label="Bedrock">

把请求路由到 Bedrock 上的 Claude：

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: bedrock-claude
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      aws_access_key_id: os.environ/AWS_ACCESS_KEY_ID
      aws_secret_access_key: os.environ/AWS_SECRET_ACCESS_KEY
      aws_region_name: us-east-1

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

</TabItem>
<TabItem value="multi-provider" label="Multi-Provider Load Balancing">

所有 model_name 相同的部署会被负载均衡。本例在 OpenAI 和 Anthropic 之间做负载均衡：

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: {{openai_large}}
    litellm_params:
      model: {{openai_large}}
      api_key: os.environ/OPENAI_API_KEY
  - model_name: {{openai_large}}  # Same model name for load balancing
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY

router_settings:
  routing_strategy: simple-shuffle

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

</TabItem>
</Tabs>

有了这套配置，VS Code 聊天请求会经由 LiteLLM 路由到你配置的提供商，并带有负载均衡与回退。

## 故障排查

如果遇到问题：

1. **选择器中没有 LiteLLM 模型**：选择器只列出 mode 为 `chat` 且配置的密钥可访问的模型组；用该密钥检查 `GET /model_group/info`，然后运行 `LiteLLM: Refresh Models`。处于受限模式的窗口会显示 “Models unavailable”，直到你信任该工作区
2. **Language Models 编辑器中出现 `missing its API key` 行**：保存的密钥丢失了；用该连接行上的齿轮图标选择 `Update API Key`
3. **GitHub Copilot 没有走代理**：确认代理 URL 在 VS Code 设置中配置正确，且 LiteLLM 代理正在运行
4. **认证错误**：确认你的主密钥有效，且各提供商的 API 密钥设置正确
5. **连接错误**：检查你的 LiteLLM 代理在 `http://localhost:4000` 上是否可达

## 致谢

代理覆盖这条路线基于 [Sergio Pino](https://dev.to/spino327) 的文章：[Calling GitHub Copilot models from OpenHands using LiteLLM Proxy](https://dev.to/spino327/calling-github-copilot-models-from-openhands-using-litellm-proxy-1hl4)。感谢他的奠基性工作！
