import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 记忆管理

存储用户偏好与反馈，让 LLM 跨会话记住这些信息。作用域按用户与团队划分，并内置访问控制（access control）。

## 按内容搜索记忆（beta）

事实只需保存一次，之后即使不知道它的键，也能在后续会话中找到它。默认情况下，用户保存的是个人事实，通过身份验证的智能体保存的是自己的事实。你也可以把事实共享给团队或组织。

请使用包含 [LiteLLM #60050](https://github.com/BerriAI/litellm/pull/60050) 的网关版本。启用该 beta 前先执行[记忆迁移](https://github.com/BerriAI/litellm/pull/59860)。该迁移会为现有的 PostgreSQL 记忆表添加列和索引。已有的键值条目保持独立，并沿用当前 API。

### 启用记忆内容搜索

将以下配置加入 `config.yaml`，然后重启网关 worker。PostgreSQL 即可处理关键词搜索，无需嵌入模型，也无需 AWS 账号。

```yaml
litellm_settings:
  beta_memory_features_enabled: true
```

使用绑定到某个网关用户的虚拟密钥（virtual key），或使用网关会映射到该用户的 JWT。将 `LITELLM_PROXY_API_BASE` 设为网关根 URL，将 `LITELLM_API_KEY` 设为对应凭证。

```shell
curl -fsS "$LITELLM_PROXY_API_BASE/v1/memory" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"content":"We release the mobile app on Fridays."}'

curl -fsSG "$LITELLM_PROXY_API_BASE/v1/memory" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  --data-urlencode 'query=mobile release'
```

保存的文本位于 `memories[0].value`。用返回的 `key` 对 `/v1/memory/{key}` 执行 `GET`、`PUT` 或 `DELETE`。要修改文本，就用 `PUT` 发送 `{"content":"We release on Mondays."}`。用 `query` 搜索已保存的文本。即便不开启该开关，既有的 `search` 参数仍会匹配键前缀与精确的记忆 ID。

要共享一条事实，先调用 `GET /v1/memory?query=`，从 `spaces` 中选择目标位置，并在 POST 请求体中带上它的 `scope`（`team` 或 `org`）和 `scope_id`。搜索会校验当前成员关系。只有作者本人或对应作用域的管理员才能编辑或删除共享的事实。

### 使用 MCP

网关对外提供四个工具。每次调用都要带上 `"litellm_tool_target":"litellm_memory"`。要编辑或删除事实，可使用搜索结果 `entries` 中的 `id`。

| 工具 | 参数 |
| --- | --- |
| `save_knowledge` | `content`，可选 `scope` 与 `scope_id` |
| `search_knowledge` | `query`，可选 `scope` 与 `scope_id` |
| `update_knowledge` | `id` 与 `content` |
| `delete_knowledge` | `id` |

### 让智能体拥有自己的记忆

先注册智能体，并向有权管理其笔记的用户或团队授予访问权限。凡是能访问同一智能体的人，都可以跨团队读取、编辑和删除这些笔记。仅限团队内部的信息用 `"scope":"team"` 保存。

使用用户 JWT 时，LiteLLM 会检查该用户及其当前团队上的授权，JWT 无需包含智能体声明（claim）。使用绑定用户的虚拟密钥时，LiteLLM 会检查该密钥及其所属团队上是否显式授予了智能体权限。默认允许调用智能体的权限，并不会让你有权访问它们的笔记。

调用 `GET /v1/memory?scope=agent`，从 `spaces` 中选择一个智能体，并在两个请求中把 `<agent_id>` 替换为它的 `scope_id`。

```shell
curl -fsS "$LITELLM_PROXY_API_BASE/v1/memory" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"scope":"agent","scope_id":"<agent_id>","content":"Run the release checklist on Fridays."}'

curl -fsSG "$LITELLM_PROXY_API_BASE/v1/memory" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  --data-urlencode 'scope=agent' \
  --data-urlencode 'scope_id=<agent_id>' \
  --data-urlencode 'query=release'
```

在 `save_knowledge` 和 `search_knowledge` 中使用相同的 `scope` 和 `scope_id`。用户的常规搜索不会包含智能体笔记。

当你[以智能体身份进行身份验证](https://docs.litellm.ai/docs/proxy/jwt_auth_reference)时，可以省略作用域，直接为该智能体保存笔记。如果你同时属于当前团队及其组织，搜索结果还会包含来自这两者的共享事实，但不包含个人笔记。

[受管智能体（managed agents）](https://docs.litellm.ai/docs/proxy/agent_identity/overview)仍需使用其绑定的身份。请授予智能体访问 `litellm_memory` MCP 服务器的权限；代理调用还需要用户自身的 MCP 授权。

### 检查网关版本

以管理员身份打开 **Memory** 页面。旧版本只显示键值表（上图）。启用该 beta 后，表格上方会出现 **Memory settings**（下图）。

![Memory page before and after enabling memory content search](/img/memory-settings-upgrade.png)

### 添加语义搜索（可选）

把 `memory-embeddings` 替换为网关上某个嵌入（embedding）模型的名称。以下配置会将嵌入向量存储在 PostgreSQL 中。

```yaml
litellm_settings:
  beta_memory_features_enabled: true
  memory_embedding_model: memory-embeddings
```

重启网关，然后以管理员身份打开 **Memory → Memory settings**，确认模型与存储后端。

![Memory settings with semantic search and PostgreSQL vector storage](/img/memory-settings-beta.png)

LiteLLM 只对每条新增或修改的事实做一次嵌入。搜索时只嵌入查询内容，并把关键词与向量两种排序结果合并。若嵌入服务不可用，关键词搜索依然有效。启用嵌入或切换索引不会回填已有事实；重新保存一次修改即可重新建立索引。

即使调用方已达到其密钥预算，记忆嵌入调用仍可能产生费用。不设置 `memory_embedding_model` 即可只用关键词搜索，避免嵌入成本。

### 将向量存入 Amazon S3 Vectors（可选）

默认情况下向量也由 PostgreSQL 存储。若要把向量搜索迁移到 AWS，请选择一个受支持的 AWS 区域，并让网关与 AWS CLI 使用同一区域。创建一个专用的 **vector bucket** 和一个余弦（cosine）索引。将示例中的存储桶名称替换为你的名称，并把维度设置为与嵌入模型一致。

```shell
export BUCKET="example-memory-vectors"
export DIMENSIONS=1536
aws s3vectors create-vector-bucket --vector-bucket-name "$BUCKET"
aws s3vectors create-index --vector-bucket-name "$BUCKET" --index-name facts \
  --data-type float32 --dimension "$DIMENSIONS" --distance-metric cosine
```

为网关角色授予对该索引的 `s3vectors:PutVectors`、`s3vectors:QueryVectors`、`s3vectors:GetVectors` 和 `s3vectors:DeleteVectors` 权限。保持 `space` 元数据字段可过滤。用你的 vector bucket 与索引名称，把 `memory_s3_vector_index` 设为 `bucket:index` 的形式。网关模型名与上一步相同，然后重启 worker。

```yaml
litellm_settings:
  beta_memory_features_enabled: true
  memory_embedding_model: memory-embeddings
  memory_s3_vector_index: "example-memory-vectors:facts"
```

保存一条新事实。如果具备 `s3vectors:ListVectors` 权限，可以确认索引中已包含向量。

```shell
aws s3vectors list-vectors --vector-bucket-name "$BUCKET" --index-name facts --query 'length(vectors)'
```

文本仍由 PostgreSQL 存储，权限校验与关键词搜索也仍由它负责。如果写入时索引不可用，该事实仍可通过关键词检索到。

## 键值记忆

<SinceVersion v="1.83.10" />

**前置要求**：已连接 PostgreSQL。无需更改任何配置。

### 创建

<Tabs>
<TabItem value="curl" label="curl">

```shell
curl -X POST "http://localhost:4000/v1/memory" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "key": "user:preferences",
    "value": "Prefers concise responses. Timezone: PST.",
    "metadata": {"version": 1}
  }'
```

</TabItem>
<TabItem value="python" label="Python">

```python
import httpx

client = httpx.Client(
    base_url="http://localhost:4000",
    headers={"Authorization": "Bearer sk-<your-litellm-api-key>"},
)

client.post("/v1/memory", json={
    "key": "user:preferences",
    "value": "Prefers concise responses. Timezone: PST.",
    "metadata": {"version": 1},
})
```

</TabItem>
</Tabs>

### 读取

```shell
curl "http://localhost:4000/v1/memory/user:preferences" \
  -H "Authorization: Bearer $LITELLM_API_KEY"
```

### 更新

```shell
curl -X PUT "http://localhost:4000/v1/memory/user:preferences" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"value": "Prefers concise responses. Timezone: EST."}'
```

### 列出

```shell
# All entries
curl "http://localhost:4000/v1/memory" \
  -H "Authorization: Bearer $LITELLM_API_KEY"

# By prefix
curl "http://localhost:4000/v1/memory?key_prefix=user:" \
  -H "Authorization: Bearer $LITELLM_API_KEY"
```

### 删除

```shell
curl -X DELETE "http://localhost:4000/v1/memory/user:preferences" \
  -H "Authorization: Bearer $LITELLM_API_KEY"
```

## 访问控制

作用域基于 API 密钥自动划定。

| 角色 | 可读取 | 可写入 |
|------|-------|--------|
| 用户 | 本人 + 团队条目 | 仅本人条目 |
| 团队管理员 | 本人 + 团队条目 | 本人 + 团队条目 |
| 代理管理员 | 全部 | 全部 |

## 键命名

键全局唯一。使用前缀划分命名空间并进行查询：

```
user:preferences           → per-user settings
team:playbook:onboarding   → shared team resources
agent:memory:scratchpad    → agent working memory
```

## 示例：Slack 机器人中的每用户记忆

按 Slack 工作区与用户拆分记忆，让每个人的偏好彼此隔离。

**键格式**：`slack:{team_id}:{user_id}`

```python
import httpx

LITELLM_BASE = "http://localhost:4000"
LITELLM_KEY = "sk-<your-litellm-api-key>"

def memory_key(team_id: str, user_id: str) -> str:
    return f"slack:{team_id}:{user_id}"

async def get_preferences(team_id: str, user_id: str) -> str:
    """Read saved preferences. Returns "" if none exist."""
    key = memory_key(team_id, user_id)
    async with httpx.AsyncClient() as client:
        r = await client.get(
            f"{LITELLM_BASE}/v1/memory/{key}",
            headers={"Authorization": f"Bearer {LITELLM_KEY}"},
        )
    if r.status_code == 404:
        return ""
    return r.json().get("value", "")

async def save_preference(team_id: str, user_id: str, note: str):
    """Append a preference. PUT upserts — creates or updates."""
    key = memory_key(team_id, user_id)
    existing = await get_preferences(team_id, user_id)

    # Store as bullet list
    bullets = [b for b in existing.split("\n") if b.strip()]
    bullets.append(f"- {note}")
    
    async with httpx.AsyncClient() as client:
        await client.put(
            f"{LITELLM_BASE}/v1/memory/{key}",
            headers={"Authorization": f"Bearer {LITELLM_KEY}"},
            json={"value": "\n".join(bullets)},
        )
```

**每一轮都注入到系统提示词**（system prompt）：

```python
prefs = await get_preferences(team_id, user_id)

messages = [
    {"role": "system", "content": f"""You are a helpful assistant.

SAVED USER PREFERENCES:
{prefs}

Follow these unless the current message contradicts them."""},
    {"role": "user", "content": user_message},
]
```

**查询某个工作区的全部偏好**：

```shell
curl "http://localhost:4000/v1/memory?key_prefix=slack:T024BE7LD:" \
  -H "Authorization: Bearer $LITELLM_API_KEY"
```

## 元数据

可以为条目附加任意 JSON：

```json
{
  "key": "agent:findings",
  "value": "Q1 API usage up 15%...",
  "metadata": {"tags": ["research"], "confidence": 0.92}
}
```

## API 参考

完整的请求/响应 schema、参数与错误码见 [/memory 端点参考](/docs/memory_management)。
