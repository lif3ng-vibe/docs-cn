# 通过 LiteLLM 代理使用 Anthropic 文件 API

## 概述

本教程演示如何通过 LiteLLM 代理，在 Anthropic 上用 Claude-4 创建并分析文件。

## 前置条件

- LiteLLM 代理已在运行
- Anthropic API 密钥

在 `.env` 文件中加入以下内容：
```
ANTHROPIC_API_KEY=sk-<your-api-key>
```

## 用法

### 1. 设置 config.yaml

```yaml
model_list:
  - model_name: claude-opus
    litellm_params:
      model: anthropic/{{anthropic_large}}
      api_key: os.environ/ANTHROPIC_API_KEY
```

## 2. 创建文件

使用 `/anthropic` 透传端点创建文件。

```bash
curl -L -X POST 'http://0.0.0.0:4000/anthropic/v1/files' \
-H "x-api-key: $LITELLM_API_KEY" \
-H 'anthropic-version: 2023-06-01' \
-H 'anthropic-beta: files-api-2025-04-14' \
-F 'file=@"/path/to/your/file.csv"'
```

预期响应：

```json
{
  "created_at": "2023-11-07T05:31:56Z",
  "downloadable": false,
  "filename": "file.csv",
  "id": "file-1234",
  "mime_type": "text/csv",
  "size_bytes": 1,
  "type": "file"
}
```


## 3. 通过 `/chat/completions` 用 Claude-4 分析文件


```bash
curl -L -X POST 'http://0.0.0.0:4000/v1/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
    "model": "claude-opus",
    "messages": [
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "What is in this sheet?"},
                {
                    "type": "file",
                    "file": {
                        "file_id": "file-1234",
                        "format": "text/csv" # 👈 IMPORTANT: This is the format of the file you want to analyze
                    }
                }
            ]
        }
    ]
}'
```
