import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# CopilotKit SDK 搭配 LiteLLM

通过 LiteLLM 代理，将 CopilotKit SDK 与任意 LLM 提供商搭配使用。

> **注意：** CopilotKit SDK 需要 LiteLLM 代理 <SinceVersion v="1.81.7-nightly" />


## 快速上手

### 1. 在配置中添加模型

```yaml title="config.yaml"
model_list:
  - model_name: {{anthropic}}
    litellm_params:
      model: "anthropic/{{anthropic}}"
      api_key: "os.environ/ANTHROPIC_API_KEY"
```

### 2. 启动 LiteLLM 代理

```bash
litellm --config config.yaml
```

### 3. 使用 CopilotKit SDK

```typescript
import OpenAI from "openai";
import {
  CopilotRuntime,
  OpenAIAdapter,
  copilotRuntimeNextJSAppRouterEndpoint,
} from "@copilotkit/runtime";
import { NextRequest } from "next/server";

const model = "{{anthropic}}";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || "sk-<your-litellm-api-key>",
  baseURL: process.env.OPENAI_BASE_URL || "http://localhost:4000/v1",
});

const serviceAdapter = new OpenAIAdapter({ openai, model });
const runtime = new CopilotRuntime();

export const POST = async (req: NextRequest) => {
  const { handleRequest } = copilotRuntimeNextJSAppRouterEndpoint({
    runtime,
    serviceAdapter,
    endpoint: "/api/copilotkit",
  });
  return handleRequest(req);
};
```

### 4. 测试

```bash
curl -X POST http://localhost:3000/api/copilotkit \
  -H "Content-Type: application/json" \
  -d '{
    "method": "agent/run",
    "params": {
        "agentId": "default"
    },
        "runId": "your_run_id",
        "threadId": "your_thread_id",
        "runId": ""your_run_id"",
        "tools": [],
        "context": [],
        "forwardedProps": {},
        "state": {},
        "messages": [
            {
                "id": "166e573e-f7c6-4c0f-8685-04dbefec18be",
                "content": "Hi",
                "role": "user"
            }
        ]
    }
}'
```

## 环境变量

| 变量 | 取值 | 说明 |
|----------|-------|-------------|
| `OPENAI_API_KEY` | `sk-<your-litellm-api-key>` | 你的 LiteLLM API 密钥 |
| `OPENAI_BASE_URL` | `http://localhost:4000/v1` | LiteLLM 代理 URL |


## 相关资源

- [CopilotKit 文档](https://docs.copilotkit.ai)
- [LiteLLM 代理快速上手](../proxy/quick_start)

