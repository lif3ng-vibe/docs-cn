import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 搭配 LiteLLM 使用 Claude Agent SDK

通过 LiteLLM 代理，让 Anthropic 的 Claude Agent SDK 搭配任意 LLM 提供商使用。

Claude Agent SDK 为构建 AI 智能体提供了高层接口。只要把它指向 LiteLLM，同一份智能体代码就能跑在 OpenAI、Bedrock、Azure、Vertex AI 或任何其他提供商上。

## 快速上手

### 1. 安装依赖

```bash
uv add claude-agent-sdk
```

### 2. 启动 LiteLLM 代理

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: bedrock-claude-sonnet-5
    litellm_params:
      model: "bedrock/us.anthropic.{{anthropic}}"
      aws_region_name: "us-east-1"

  - model_name: bedrock-claude-opus-5
    litellm_params:
      model: "bedrock/us.anthropic.{{anthropic_large}}"
      aws_region_name: "us-east-1"

  - model_name: bedrock-nova-premier
    litellm_params:
      model: "bedrock/amazon.nova-premier-v1:0"
      aws_region_name: "us-east-1"
```

```bash
litellm --config config.yaml
```

### 3. 把 Agent SDK 指向 LiteLLM

| 环境变量 | 值 | 说明 |
|---------------------|-------|-------------|
| `ANTHROPIC_BASE_URL` | `http://localhost:4000` | LiteLLM 代理 URL |
| `ANTHROPIC_API_KEY` | `sk-<your-api-key>` | 你的 LiteLLM API 密钥（不是 Anthropic 密钥） |

```python title="agent.py" showLineNumbers
import os
from claude_agent_sdk import ClaudeSDKClient, ClaudeAgentOptions

# Point to LiteLLM proxy (not Anthropic)
os.environ["ANTHROPIC_BASE_URL"] = "http://localhost:4000"
os.environ["ANTHROPIC_API_KEY"] = "sk-<your-api-key>"  # Your LiteLLM key

# Configure agent with any model from your config
options = ClaudeAgentOptions(
    system_prompt="You are a helpful AI assistant.",
    model="bedrock-claude-sonnet-5",  # Use any model from config.yaml
    max_turns=20,
)

async with ClaudeSDKClient(options=options) as client:
    await client.query("What is LiteLLM?")
    
    async for msg in client.receive_response():
        if hasattr(msg, 'content'):
            for content_block in msg.content:
                if hasattr(content_block, 'text'):
                    print(content_block.text, end='', flush=True)
```



## 为什么要在 Agent SDK 前面加一层 LiteLLM？

| 功能 | 收益 |
|---------|---------|
| **多提供商** | 同一份智能体代码可跑在 OpenAI、Bedrock、Azure、Vertex AI 等之上 |
| **成本追踪** | 追踪所有智能体会话的花费 |
| **速率限制** | 为智能体用量设置预算与上限 |
| **负载均衡** | 把请求分发到多个 API 密钥或区域 |
| **回退机制** | 某个模型失败时自动换其他模型重试 |

## 完整示例

我们的[已归档 cookbook 示例](https://github.com/BerriAI/litellm/tree/89a6b5fbb26b632ef0faf633b0d3cf317d73deaa/cookbook/anthropic_agent_sdk)包含一个完整的交互式 CLI 智能体，它可以：
- 实时流式输出响应
- 在多个模型之间动态切换
- 从代理拉取可用模型列表

cookbook 已从 `main` 分支移除。进入示例目录前，请先切到归档提交：

```bash
git clone https://github.com/BerriAI/litellm.git
cd litellm
git checkout 89a6b5fbb26b632ef0faf633b0d3cf317d73deaa
cd cookbook/anthropic_agent_sdk
uv venv
uv pip install -r requirements.txt
uv run --no-project python main.py
```

## 相关资源

- [Claude Agent SDK 文档](https://github.com/anthropics/anthropic-agent-sdk)
- [LiteLLM 代理快速上手](../proxy/quick_start)
- [完整 Cookbook 示例](https://github.com/BerriAI/litellm/tree/89a6b5fbb26b632ef0faf633b0d3cf317d73deaa/cookbook/anthropic_agent_sdk)
