# Cursor 云端智能体

面向 [Cursor Cloud Agents API](https://docs.cursor.com/account/api) 的透传端点。以原生格式启动并管理在你仓库上工作的云端智能体（不做任何转换）。

| 功能 | 支持情况 | 说明 |
|---------|-----------|-------|
| 成本追踪 | ✅ | 以 $0.00 记录（基于订阅，无按请求定价） |
| 日志 | ✅ | 所有请求都会记录日志并标注操作分类 |
| 终端用户追踪 | ❌ | [如需此能力请告诉我们](https://github.com/BerriAI/litellm/issues/new) |
| 流式 | ❌ | Cursor API 不使用流式 |

只需把 `https://api.cursor.com` 替换为 `LITELLM_PROXY_BASE_URL/cursor` 🚀

本路由只前置 Cloud Agents REST API。对于已登录的终端会话，请使用 [Cursor CLI 订阅配置](../tutorials/cursor_cli_subscription.md)中描述的独立 `/cursor-cli` 中继。CLI 中继在 LiteLLM 1.112 中提供。Cursor 登录保持直连，并用 `--agent-endpoint`（而不是 `--endpoint`）来路由智能体流量。

**支持的端点：**

| 端点 | 方法 | 描述 |
|----------|--------|-------------|
| `/v0/agents` | GET | 列出智能体 |
| `/v0/agents` | POST | 启动一个智能体 |
| `/v0/agents/{id}` | GET | 智能体状态 |
| `/v0/agents/{id}` | DELETE | 删除一个智能体 |
| `/v0/agents/{id}/conversation` | GET | 智能体会话记录 |
| `/v0/agents/{id}/followup` | POST | 追加一条后续指令 |
| `/v0/agents/{id}/stop` | POST | 停止一个智能体 |
| `/v0/me` | GET | API 密钥信息 |
| `/v0/models` | GET | 列出模型 |
| `/v0/repositories` | GET | 列出 GitHub 仓库 |

## 快速上手

### 1. 把你的 Cursor API 密钥交给代理

代理需要你的 Cursor API 密钥才能代表你向 Cursor Cloud Agents API 认证。把它作为凭证添加到 **Models + Endpoints → LLM Credentials** 下（在提供商下拉框中选择 **Cursor**），或者在代理上设置 `CURSOR_API_KEY` 环境变量。

### 2. 启动一个 Cursor 智能体

```bash
curl -X POST http://0.0.0.0:4000/cursor/v0/agents \
  -H "Authorization: Bearer <your-litellm-key>" \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": {
      "text": "Add a README.md with installation instructions"
    },
    "source": {
      "repository": "https://github.com/your-org/your-repo",
      "ref": "main"
    },
    "target": {
      "autoCreatePr": true
    }
  }'
```

**预期响应：**

```json
{
  "id": "bc_abc123",
  "name": "Add README Documentation",
  "status": "CREATING",
  "source": {
    "repository": "https://github.com/your-org/your-repo",
    "ref": "main"
  },
  "target": {
    "branchName": "cursor/add-readme-1234",
    "url": "https://cursor.com/agents?id=bc_abc123",
    "autoCreatePr": true
  },
  "createdAt": "2024-01-15T10:30:00Z"
}
```

### 3. 查看日志

在侧边栏进入 **Logs**。按 "cursor" 过滤即可看到你的智能体请求。每条请求都会显示操作类型（例如 `cursor/cursor:agent:create`）、状态、耗时与成本。

点击任意日志条目即可查看完整的请求详情，包括提供商、API base 与元数据。

## 示例

`http://0.0.0.0:4000/cursor` 之后的内容都会被当作提供商特有的路由，并按相应方式处理。

| **原始端点** | **替换为** |
|---|---|
| `https://api.cursor.com` | `http://0.0.0.0:4000/cursor`（LITELLM_PROXY_BASE_URL） |
| `-u YOUR_API_KEY:`（Basic Auth） | `-H "Authorization: Bearer <your-litellm-key>"`（LiteLLM 虚拟密钥） |

### 列出可用模型

```bash
curl http://0.0.0.0:4000/cursor/v0/models \
  -H "Authorization: Bearer <your-litellm-key>"
```

### 查看智能体状态

```bash
curl http://0.0.0.0:4000/cursor/v0/agents/bc_abc123 \
  -H "Authorization: Bearer <your-litellm-key>"
```

### 列出所有智能体

```bash
curl http://0.0.0.0:4000/cursor/v0/agents \
  -H "Authorization: Bearer <your-litellm-key>"
```

### 向智能体追加后续指令

```bash
curl -X POST http://0.0.0.0:4000/cursor/v0/agents/bc_abc123/followup \
  -H "Authorization: Bearer <your-litellm-key>" \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": {
      "text": "Also add a section about troubleshooting"
    }
  }'
```

### 停止一个智能体

```bash
curl -X POST http://0.0.0.0:4000/cursor/v0/agents/bc_abc123/stop \
  -H "Authorization: Bearer <your-litellm-key>"
```

### 删除一个智能体

```bash
curl -X DELETE http://0.0.0.0:4000/cursor/v0/agents/bc_abc123 \
  -H "Authorization: Bearer <your-litellm-key>"
```

### 获取 API 密钥信息

```bash
curl http://0.0.0.0:4000/cursor/v0/me \
  -H "Authorization: Bearer <your-litellm-key>"
```

## 相关页面

- [Cursor Cloud Agents API 文档](https://docs.cursor.com/account/api)
- [透传端点概览](./intro.md)
- [虚拟密钥](../proxy/virtual_keys.md)
