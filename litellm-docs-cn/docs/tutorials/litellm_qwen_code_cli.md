# Qwen Code CLI

本教程演示如何将 Qwen Code CLI 接入 LiteLLM 代理，让请求经由 LiteLLM 的统一界面路由。


:::info

此集成自 LiteLLM v1.73.3-nightly 及以上版本开始支持。

:::

<br />

<iframe width="840" height="500" src="https://www.loom.com/embed/d7059b059c0f425fb0b8839418adffd6" frameBorder="0" allowFullScreen></iframe>

## 搭配 LiteLLM 使用 qwen-code 的收益

用 LiteLLM 搭配 qwen-code，你可以获得以下收益：

**开发者收益：**
- 通用模型访问：通过 qwen-code 接口使用任何 LiteLLM 支持的模型（Anthropic、OpenAI、Vertex AI、Bedrock 等）。
- 更高的速率限制与可靠性：在多个模型与提供商之间做负载均衡，避免触达单个提供商的限额；再配上回退机制，即使某个提供商故障也能拿到响应。

**代理管理员收益：**
- 集中管理：通过一个 LiteLLM 代理实例控制所有模型的访问，无需给你的开发者逐一发放各提供商的 API 密钥。
- 预算控制：为所有 qwen-code 用量设置花费上限并追踪成本。



## 前置要求

开始之前，请确认已具备：
- 系统上已安装 Node.js 和 npm
- 一个运行中的 LiteLLM 代理实例
- 一把有效的 LiteLLM 代理 API 密钥
- 已安装 Git，用于克隆仓库

## 快速上手指南

### 第 1 步：安装 Qwen Code CLI

克隆 Qwen Code CLI 仓库并进入项目目录：

```bash
npm install -g @qwen-code/qwen-code
```

### 第 2 步：让 Qwen Code CLI 指向 LiteLLM 代理

设置所需的环境变量，让 Qwen Code CLI 指向你的 LiteLLM 代理实例：

```bash
export OPENAI_BASE_URL="http://localhost:4000"
export OPENAI_API_KEY=sk-<your-litellm-api-key>
export OPENAI_MODEL="your-configured-model"
```

**注意：** 请把这些值替换为你实际的 LiteLLM 代理配置：
- `OPENAI_BASE_URL`：LiteLLM 代理运行所在的 URL
- `OPENAI_API_KEY`：你的 LiteLLM 代理 API 密钥
- `OPENAI_MODEL`：你想使用的模型（已在你的 LiteLLM 代理中配置）

### 第 3 步：构建并启动 Qwen Code CLI

构建项目并启动 CLI：

```bash
qwen
```

### 第 4 步：测试集成

CLI 跑起来之后，就可以发送测试请求了。这些请求会自动经由 LiteLLM 代理路由到配置好的 Qwen 模型。

此时 CLI 将以 LiteLLM 代理作为后端，你可以使用 LiteLLM 的这些能力：
- 请求/响应日志
- 速率限制
- 成本追踪
- 模型路由与回退机制


## 进阶用法

### 在 qwen-code 上使用 Anthropic、OpenAI、Bedrock 等模型

要在 qwen-code 上使用非 Qwen 模型，需要在 LiteLLM 代理配置中设置 `model_group_alias`。它会告诉 LiteLLM：model = `qwen-code` 的请求应路由到你从任意提供商选定的模型上。

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

<Tabs>
<TabItem value="anthropic" label="Anthropic">

把 `qwen-code` 的请求路由到 Claude Sonnet：

```yaml showLineNumbers title="proxy_config.yaml"
model_list:
  - model_name: {{anthropic}}
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY

router_settings:
  model_group_alias: {"qwen-code": "{{anthropic}}"}
```

</TabItem>
<TabItem value="openai" label="OpenAI">

把 `qwen-code` 的请求路由到 `{{openai_large}}`：

```yaml showLineNumbers title="proxy_config.yaml"
model_list:
  - model_name: openai-gpt
    litellm_params:
      model: {{openai_large}}
      api_key: os.environ/OPENAI_API_KEY

router_settings:
  model_group_alias: {"qwen-code": "openai-gpt"}
```

</TabItem>
<TabItem value="bedrock" label="Bedrock">

把 `qwen-code` 的请求路由到 Bedrock 上的 Claude：

```yaml showLineNumbers title="proxy_config.yaml"
model_list:
  - model_name: bedrock-claude
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      aws_access_key_id: os.environ/AWS_ACCESS_KEY_ID
      aws_secret_access_key: os.environ/AWS_SECRET_ACCESS_KEY
      aws_region_name: us-east-1

router_settings:
  model_group_alias: {"qwen-code": "bedrock-claude"}
```

</TabItem>
<TabItem value="multi-provider" label="Multi-Provider Load Balancing">

所有 model_name=`anthropic-claude` 的部署都会被负载均衡。本例在 Anthropic 与 Bedrock 之间做负载均衡。

```yaml showLineNumbers title="proxy_config.yaml"
model_list:
  - model_name: anthropic-claude
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY  
  - model_name: anthropic-claude
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      aws_access_key_id: os.environ/AWS_ACCESS_KEY_ID
      aws_secret_access_key: os.environ/AWS_SECRET_ACCESS_KEY
      aws_region_name: us-east-1

router_settings:
  model_group_alias: {"qwen-code": "anthropic-claude"}
```

</TabItem>
</Tabs>

有了这份配置，当你在 CLI 中使用 `qwen-code` 时，LiteLLM 会自动把请求路由到配置好的提供商，并附带负载均衡与回退机制。




## 故障排查

如果遇到问题：

1. **连接错误**：确认你的 LiteLLM 代理正在运行，且可以通过配置的 `OPENAI_BASE_URL` 访问
2. **认证错误**：确认 `OPENAI_API_KEY` 有效并具备所需权限
3. **构建失败**：确认所有依赖都已通过 `npm install` 安装
