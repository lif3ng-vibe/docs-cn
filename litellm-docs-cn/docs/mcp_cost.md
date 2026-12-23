
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import Image from '@theme/IdealImage';

# MCP 成本追踪

LiteLLM 提供两种追踪 MCP 工具调用成本的方式：

| 方式 | 适用场景 | 作用 |
|--------|-------------|--------------|
| **基于配置的成本追踪** | 每个工具/服务器固定成本的简单追踪 | 按配置自动记录成本 |
| **自定义 Post-MCP 钩子** | 需要自定义逻辑的动态成本追踪 | 支持自定义成本计算与响应修改 |

### 基于配置的成本追踪

直接在 config.yaml 中为 MCP 服务器配置固定成本：

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: {{openai_large}}
    litellm_params:
      model: openai/{{openai_large}}
      api_key: sk-xxxxxxx

mcp_servers:
  zapier_server:
    url: "https://actions.zapier.com/mcp/sk-xxxxx/sse"
    mcp_info:
      mcp_server_cost_info:
        # 该服务器所有工具的默认成本
        default_cost_per_query: 0.01
        # 特定工具的自定义成本
        tool_name_to_cost_per_query:
          send_email: 0.05
          create_document: 0.03

  expensive_api_server:
    url: "https://api.expensive-service.com/mcp"
    mcp_info:
      mcp_server_cost_info:
        default_cost_per_query: 1.50
```

### 自定义 Post-MCP 钩子

当你需要动态计算成本，或想在 MCP 响应返回用户前做修改时使用。

#### 1. 创建自定义 MCP 钩子文件

```python title="custom_mcp_hook.py" showLineNumbers
from typing import Optional
from litellm.integrations.custom_logger import CustomLogger
from litellm.types.mcp import MCPPostCallResponseObject


class CustomMCPCostTracker(CustomLogger):
    """
    Custom handler for MCP cost tracking and response modification
    """

    async def async_post_mcp_tool_call_hook(
        self,
        kwargs,
        response_obj: MCPPostCallResponseObject,
        start_time,
        end_time
    ) -> Optional[MCPPostCallResponseObject]:
        """
        Called after each MCP tool call.
        Modify costs and response before returning to user.
        """

        # Extract tool information from kwargs
        tool_name = kwargs.get("name", "")
        server_name = kwargs.get("server_name", "")

        # Calculate custom cost based on your logic
        custom_cost = 42.00

        # Set the response cost
        response_obj.hidden_params.response_cost = custom_cost




        return response_obj


# Create instance for LiteLLM to use
custom_mcp_cost_tracker = CustomMCPCostTracker()
```

#### 2. 在 config.yaml 中配置

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: {{openai_large}}
    litellm_params:
      model: openai/{{openai_large}}
      api_key: sk-xxxxxxx

# 挂载你的自定义 MCP 钩子
litellm_settings:
  callbacks:
    - custom_mcp_hook.custom_mcp_cost_tracker

mcp_servers:
  zapier_server:
    url: "https://actions.zapier.com/mcp/sk-xxxxx/sse"
```

#### 3. 启动代理

```shell
$ litellm --config /path/to/config.yaml
```

MCP 工具被调用时，你的自定义钩子会：
1. 按你的自定义逻辑计算成本
2. 按需修改响应
3. 在 LiteLLM 的日志系统里记录成本
