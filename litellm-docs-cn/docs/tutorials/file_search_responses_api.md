import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Responses API 中的文件搜索

LiteLLM 现已在 Responses API 中支持 `file_search`，覆盖以下两类：
- 原生支持该功能的提供商（如 OpenAI / Azure），以及
- 不支持该功能的提供商（如 Anthropic、Bedrock 及其他非原生提供商），通过模拟（emulation）实现。

## 这是什么

`file_search` 让模型从你的向量存储（vector store）中检索有据可依的上下文，并在回答中附上引用。
LiteLLM 保持单一的 OpenAI 兼容输出形态，同时把请求经由原生透传或模拟回退来路由。

涵盖两条路径：

| 路径 | 何时触发 | LiteLLM 做什么 |
| --- | --- | --- |
| **原生透传** | 提供商原生支持 `file_search`（OpenAI、Azure） | 解码统一向量存储 ID → 原样转发给提供商 |
| **模拟回退** | 提供商不支持 `file_search`（Anthropic、Bedrock 等） | 转换为函数工具 → 拦截工具调用 → 执行向量搜索 → 合成 OpenAI 格式输出 |

在 `tools[].vector_store_ids` 中，LiteLLM 既接受提供商原生 ID（例如 `vs_...`），**也**接受**托管向量存储统一 ID**（来自代理托管向量流程的 URL 安全 base64 字符串），例如 `litellm.responses(..., tools=[{"type": "file_search", "vector_store_ids": ["bGl0ZWxsbV9wcm94eT..."]}])`。

## 用法

<Tabs>
<TabItem value="proxy" label="LiteLLM Proxy" default>

### 1. 配置 `config.yaml`

```yaml title="config.yaml"
model_list:
  - model_name: {{openai_large}}
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY

  - model_name: claude-sonnet
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY
```

### 2. 启动代理

```bash
litellm --config config.yaml
```

### 3. 用 `file_search` 调用 Responses API

```python title="Proxy call"
from openai import OpenAI

client = OpenAI(base_url="http://localhost:4000", api_key="sk-your-proxy-key")

response = client.responses.create(
    model="claude-sonnet",  # swap to "{{openai_large}}" for native path
    input="What does LiteLLM support?",
    tools=[{
        "type": "file_search",
        "vector_store_ids": ["vs_abc123"]
    }],
    include=["file_search_call.results"],
)

print(response.output)
```

</TabItem>
<TabItem value="sdk" label="LiteLLM SDK">

### 1. 安装并设置密钥

```bash
uv add litellm
export OPENAI_API_KEY="sk-..."
export ANTHROPIC_API_KEY="sk-ant-..."
```

### 2. 用 `file_search` 调用 Responses API

```python title="SDK call"
import litellm

response = litellm.responses(
    model="anthropic/{{anthropic}}",  # swap to openai/{{openai_large}} for native path
    input="What does LiteLLM support?",
    tools=[{
        "type": "file_search",
        "vector_store_ids": ["vs_abc123"]
    }],
    include=["file_search_call.results"],
)

print(response.output)
```

</TabItem>
</Tabs>

### 行为对照表

| 路径 | SDK 模型 | 代理模型 | 行为 |
| --- | --- | --- | --- |
| 原生透传 | `openai/gpt-5.6-terra` | `gpt-5.6-terra` | 提供商执行原生 `file_search` |
| 模拟回退 | `anthropic/claude-sonnet-5` | `claude-sonnet` | LiteLLM 转换为函数工具并合成 OpenAI 格式输出 |



## 架构图

```mermaid
flowchart TD
    A[Client SDK or Proxy Caller] --> B[LiteLLM Responses API]
    B --> C{Provider supports native file_search?}

    C -->|Yes| D[Native passthrough path]
    D --> D1[Decode unified vector_store_id if needed]
    D1 --> D2[Forward request to provider unchanged]
    D2 --> D3[Provider performs file_search]
    D3 --> Z[OpenAI-compatible output]

    C -->|No| E[Emulated fallback path]
    E --> E1[Convert file_search to litellm_file_search function tool]
    E1 --> E2[First model call returns tool call with one or more queries]
    E2 --> E3[LiteLLM executes vector search for each query]
    E3 --> E4[Second model call with tool_result context]
    E4 --> E5[Synthesize file_search_call + message + citations]
    E5 --> Z[OpenAI-compatible output]
```



## 前置要求

```bash
uv tool install 'litellm[proxy]'
export OPENAI_API_KEY="sk-..."          # for native path
export ANTHROPIC_API_KEY="sk-ant-..."  # for emulated path
```



## 响应结构示例

## 校验输出格式

无论走哪条路径，响应都遵循 OpenAI Responses API 格式：

```json
{
  "output": [
    {
      "type": "file_search_call",
      "id": "fs_abc123",
      "status": "completed",
      "queries": ["What does LiteLLM support?"],
      "search_results": null
    },
    {
      "type": "message",
      "role": "assistant",
      "content": [
        {
          "type": "output_text",
          "text": "LiteLLM is a unified interface...",
          "annotations": [
            {
              "type": "file_citation",
              "index": 150,
              "file_id": "file-xxxx",
              "filename": "knowledge.txt"
            }
          ]
        }
      ]
    }
  ]
}
```

**校验脚本**：

```python showLineNumbers title="Validate response structure"
def validate_file_search_response(response):
    """Assert that response follows OpenAI file_search output format."""
    output = response.output
    assert len(output) >= 2, "Expected at least 2 output items"

    # First item: file_search_call
    fs_call = output[0]
    fs_type = fs_call["type"] if isinstance(fs_call, dict) else fs_call.type
    assert fs_type == "file_search_call", f"Expected file_search_call, got {fs_type}"

    fs_status = fs_call["status"] if isinstance(fs_call, dict) else fs_call.status
    assert fs_status == "completed"

    # Second item: message
    msg = output[1]
    msg_type = msg["type"] if isinstance(msg, dict) else msg.type
    assert msg_type == "message"

    content = msg["content"] if isinstance(msg, dict) else msg.content
    assert len(content) > 0
    text_block = content[0]
    text = text_block["text"] if isinstance(text_block, dict) else text_block.text
    assert isinstance(text, str) and len(text) > 0

    print("✅ Response structure valid")
    print(f"   Queries: {fs_call['queries'] if isinstance(fs_call, dict) else fs_call.queries}")
    print(f"   Answer length: {len(text)} chars")
    annotations = text_block["annotations"] if isinstance(text_block, dict) else text_block.annotations
    print(f"   Citations: {len(annotations)}")

validate_file_search_response(response)
```



## 常见问题

- **为什么看到 `UnsupportedParamsError`**？这通常意味着 `file_search` 被传给了不支持它的提供商，且模拟未能正确路由。请检查：
  - 模型字符串是否有效（例如 `anthropic/{{anthropic}}`）。
  - `custom_llm_provider` 能否正确解析，以便 LiteLLM 加载提供商配置。
- **为什么向量搜索没有结果**？常见原因：
  - 向量存储 ID 有误，或没有挂载文件。
  - 在 LiteLLM 托管的存储中，文件摄取尚未完成（`status != completed`）。
  - 查询过于狭窄；请尝试更宽泛的查询。
- **为什么向量存储调用返回 `403 Access denied`**？调用者无权访问该向量存储。
  - 该存储可能属于另一个团队。
  - 如果你的部署需要跨团队访问，请使用管理员/代理密钥。
- **为什么模拟模式下 `annotations` 是空的**？`file_citation` 注解需要搜索结果中带有 `file_id` 元数据。如果你的向量后端不返回文件级元数据，回答文本仍会生成，但引用可能为空。



## 接下来可以了解

- [Responses API 文档中的 File Search 参考](/docs/response_api#文件搜索向量存储) — 完整 API 参考
- [向量存储管理](/docs/vector_store_files) — 创建并管理向量存储
- [托管向量存储](/docs/providers/bedrock_vector_store) — 针对各提供商的配置
