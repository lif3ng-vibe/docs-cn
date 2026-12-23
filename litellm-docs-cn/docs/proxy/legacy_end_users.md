---
title: 旧版终端用户追踪
sidebar_label: 旧版终端用户追踪
description: 受支持的旧版客户 API、身份字段、预算与对象权限的参考。
unlisted: true
---

import Image from '@theme/IdealImage';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 旧版终端用户追踪

:::info 新集成推荐用法

新集成请使用[客户管理](./customers.md)（自 v1.111 起可用），按组织、团队和成员追踪客户与终端用户的花费。本页的旧版 API 仍然受支持。在改动现有集成之前，请先阅读[从旧版追踪迁移](./customers.md#%E4%BB%8E%E6%97%A7%E7%89%88%E7%BB%88%E7%AB%AF%E7%94%A8%E6%88%B7%E8%BF%BD%E8%B8%AA%E8%BF%81%E7%A7%BB)。

:::

请保留本参考以了解 `/customer/*`、旧版身份字段、预算、模型限制和对象权限。关于现有仪表板，参见[旧版客户用量](./customer_usage.md)。

:::info 客户与内部用户

本页的客户 ID 字段绝不会让请求以某个 LiteLLM 内部用户的身份运行，即使该 ID 与某个内部用户相同。参见[客户与内部用户](./multi_tenant_architecture.md#customers-vs-internal-users)。

:::

## 追踪客户花费与权限

### 1. 带 customer ID 发起 LLM API 调用

LiteLLM 按以下顺序检查客户/终端用户 ID（先匹配者优先）：

| 优先级 | 方式 | 位置 | 说明 |
|----------|--------|-------|-------|
| 1 | `x-litellm-customer-id` 请求头 | 请求头 | 标准请求头，始终检查 |
| 2 | `x-litellm-end-user-id` 请求头 | 请求头 | 标准请求头，始终检查 |
| 3 | 通过 `user_header_mappings` 自定义请求头 | 请求头 | 在 `general_settings` 中配置 |
| 4 | 通过 `user_header_name` 自定义请求头 | 请求头 | 已弃用——请改用 `user_header_mappings` |
| 5 | `user` 字段 | 请求体 | 标准 OpenAI 字段 |
| 6 | `litellm_metadata.user` 字段 | 请求体 | Anthropic 风格元数据 |
| 7 | `metadata.user_id` 字段 | 请求体 | 通用元数据模式 |
| 8 | `safety_identifier` 字段 | 请求体 | Responses API |

:::info[JWT 鉴权优先]

如果启用了 [JWT 鉴权](token_auth)并配置了 `end_user_id_jwt_field`，来自已验证 JWT claim 的客户 ID 优先于上面列出的所有请求头和请求体字段。只有当 JWT 没有产出终端用户 ID 时，才使用请求携带的字段。由于 claim 来自 LiteLLM 已校验过的令牌，调用者无法用 `x-litellm-end-user-id`、`metadata.user_id` 等覆盖它。

:::

**方式 1：标准请求头**（推荐，无需修改请求体）

```bash showLineNumbers title="Make request with customer ID in header"
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
        --header 'Content-Type: application/json' \
        --header "Authorization: Bearer $LITELLM_API_KEY" \
        --header 'x-litellm-end-user-id: ishaan3' \
        --data '{
        "model": "azure-gpt-3.5",
        "messages": [{"role": "user", "content": "what time is it"}]
        }'
```

`x-litellm-customer-id` 和 `x-litellm-end-user-id` 都受支持，且无需任何配置即始终被检查。

**方式 2：请求体中的 `user` 字段**（兼容 OpenAI）

```bash showLineNumbers title="Make request with customer ID in body"
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
        --header 'Content-Type: application/json' \
        --header "Authorization: Bearer $LITELLM_API_KEY" \
        --data '{
        "model": "azure-gpt-3.5",
        "user": "ishaan3",
        "messages": [{"role": "user", "content": "what time is it"}]
        }'
```

**方式 3：通过 `user_header_mappings` 自定义请求头**（可配置）

```yaml showLineNumbers title="config.yaml"
general_settings:
  user_header_mappings:
    - header_name: "x-my-app-user-id"
      litellm_user_role: "customer"
```

```bash showLineNumbers title="Make request with custom header"
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
        --header 'Content-Type: application/json' \
        --header "Authorization: Bearer $LITELLM_API_KEY" \
        --header 'x-my-app-user-id: ishaan3' \
        --data '{
        "model": "azure-gpt-3.5",
        "messages": [{"role": "user", "content": "what time is it"}]
        }'
```

**方式 4：`litellm_metadata.user`**（Anthropic 风格）

```bash showLineNumbers title="Make request with litellm_metadata.user"
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
        --header 'Content-Type: application/json' \
        --header "Authorization: Bearer $LITELLM_API_KEY" \
        --data '{
        "model": "{{anthropic}}",
        "messages": [{"role": "user", "content": "what time is it"}],
        "litellm_metadata": {"user": "ishaan3"}
        }'
```

**方式 5：`metadata.user_id`**

```bash showLineNumbers title="Make request with metadata.user_id"
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
        --header 'Content-Type: application/json' \
        --header "Authorization: Bearer $LITELLM_API_KEY" \
        --data '{
        "model": "azure-gpt-3.5",
        "messages": [{"role": "user", "content": "what time is it"}],
        "metadata": {"user_id": "ishaan3"}
        }'
```

customer_id 会连同新的花费一起 upsert 进数据库。

如果 customer_id 已存在，花费会被累加。

### 2. 查询客户花费

<Tabs>
<TabItem value="all-up" label="总花费">

调用 `/customer/info` 获取客户的总花费

```bash showLineNumbers title="Get customer spend"
# end_user_id: CUSTOMER ID
# Authorization: YOUR PROXY KEY
curl -X GET 'http://0.0.0.0:4000/customer/info?end_user_id=ishaan3' \
        -H "Authorization: Bearer $LITELLM_API_KEY"
```

预期响应：

```json showLineNumbers title="Response"
{
    "user_id": "ishaan3",
    "blocked": false,
    "alias": null,
    "spend": 0.001413,
    "allowed_model_region": null,
    "default_model": null,
    "litellm_budget_table": null
}
```

</TabItem>
<TabItem value="event-webhook" label="事件 Webhook">

要更新你客户端数据库中的花费，把代理指向你的 webhook。

假设接收端在 `https://billing.example.com/customer-spend`：

1. 把 webhook URL 加入代理环境变量：

```bash showLineNumbers title="Set webhook URL"
export WEBHOOK_URL="https://billing.example.com/customer-spend"
```

2. 在 config.yaml 中加入 'webhook'

```yaml showLineNumbers title="config.yaml"
general_settings:
  alerting: ["webhook"] # KEY CHANGE
```

3. 测试一下！

```bash showLineNumbers title="Test webhook"
curl -X POST 'http://localhost:4000/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-D '{
    "model": "mistral",
    "messages": [
        {
        "role": "user",
        "content": "What's the weather like in Boston today?"
        }
    ],
    "user": "krrish12"
}
'
```

预期响应

```json showLineNumbers title="Webhook event payload"
{
  "spend": 0.0011120000000000001, # SPEND
  "max_budget": null,
  "token": "example-api-key-123",
  "customer_id": "krrish12",  # CUSTOMER ID
  "user_id": null,
  "team_id": null,
  "user_email": null,
  "key_alias": null,
  "projected_exceeded_date": null,
  "projected_spend": null,
  "event": "spend_tracked",
  "event_group": "customer",
  "event_message": "Customer spend tracked. Customer=krrish12, spend=0.0011120000000000001"
}
```

[查看 Webhook 规范](./alerting.md#webhook-%E4%BA%8B%E4%BB%B6%E7%9A%84-api-%E8%A7%84%E8%8C%83)

</TabItem>
</Tabs>


## 限制哪些 ID 成为客户

LiteLLM 看到的每个不同的客户 ID 都会 upsert 进客户表，当客户端发送每次会话各不相同的标识时，这会带来问题。例如 Claude Code 会在 `metadata.user_id` 中放入一段 JSON：

```json title="What Claude Code sends"
{"device_id": "4ec41ed1...", "account_uuid": "...", "session_id": "..."}
```

于是每个会话都会作为独立的客户出现在 Usage -> Customer Usage 中；如果你配置了[客户默认预算](https://docs.litellm.ai/docs/proxy/legacy_end_users#default-budget-for-all-customers)，每个会话还会各自获得一份该预算，因此针对真实客户的月度上限，对这类流量就变成了按会话的上限。

设置 `validate_end_user_id_in_db` 可以把这些 ID 挡在外面。<SinceVersion v="1.87.0" />

```yaml showLineNumbers title="config.yaml"
litellm_settings:
  validate_end_user_id_in_db: true
```

此后，只有当 ID 匹配已有客户的 `user_id`、某个内部用户的 `user_id` 或内部用户邮箱时才会被接受。形似 JSON 对象或数组的 ID 会在任何数据库查询之前被丢弃，因为它们从来都不是真实的客户标识。丢弃不是错误：请求仍然成功，只是不带客户，其花费照常归属到虚拟密钥（virtual key）、团队和内部用户。ID 解析成功时查询结果缓存 5 分钟，失败时缓存 1 分钟，因此新建的客户最长可能需要一分钟才能被识别。

### 为未注册客户保留默认预算

单独使用时，`validate_end_user_id_in_db` 会丢弃所有没有对应行的 ID，如果你依赖 `max_end_user_budget_id` 来约束从未显式创建的客户，这会与它相抵触。两个一起设置则可以协作：形似 JSON 的 ID 仍被丢弃，而没有对应行的普通字符串 ID 会被保留，默认预算依然适用于它。

```yaml showLineNumbers title="config.yaml"
litellm_settings:
  validate_end_user_id_in_db: true
  max_end_user_budget_id: "your_default_budget_id"
```

### 把内部流量归入一个客户

如果你更想给这类流量打标签而不是丢弃，让客户端发送 `x-litellm-customer-id`。请求头的检查先于任何请求体字段，因此无论客户端在 `metadata.user_id` 里放什么，请求头都会胜出。Claude Code 通过 `ANTHROPIC_CUSTOM_HEADERS` 即可设置它，无需其他改动；Codex CLI 则通过其 `config.toml` 中的 `http_headers` 做同样的事。参见 [Claude Code 精细成本追踪](../tutorials/claude_code_customer_tracking.md)和 [Codex CLI 精细成本追踪](../tutorials/codex_customer_tracking.md)。

通过 `/customer/new` 创建该客户并为其设置自己的预算。这既满足 `validate_end_user_id_in_db`，且显式的客户预算优先于默认预算，因此内部流量可以带上与真实客户不同的限额。

## 限制客户可用的模型

在客户上设置 `models`，限制代表该客户发起的请求可以调用哪些模型。携带该客户 ID（`user` 字段或 `x-litellm-customer-id` 请求头）的请求，如果所请求的模型不在列表中，会被以 403 拒绝（自 1.117.0 起，[Anthropic Messages 路由](./error_reference.md#anthropic-messages-%E8%B7%AF%E7%94%B1%E4%B8%8A%E7%9A%84%E9%94%99%E8%AF%AF)返回 404），即使虚拟密钥和团队本允许也不例外。列表为空或缺失表示客户不施加模型限制。客户列表只用于收紧访问：密钥和团队自身的模型限制仍然叠加在其上生效，因此把某模型列入客户列表永远不会让密钥获得对该模型的访问权。

条目遵循与密钥和团队 `models` 相同的规则，因此 `anthropic/*` 这类通配符或模型访问组名在这里同样可用

客户端提供的 `fallbacks` 也会对照客户列表检查；路由器（Router）回退同样如此，除非把 `enforce_fallback_model_access` 设为 `false`

```bash showLineNumbers title="Create a customer limited to one model"
curl -L -X POST 'http://localhost:4000/customer/new' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
    "user_id": "user_1",
    "models": ["{{openai_small}}"]
  }'
```

此后，代表 `user_1` 请求任何其他模型都会失败，错误结构与密钥和团队的模型检查相同，`type` 为 `customer_model_access_denied`

```bash showLineNumbers title="Request a model outside the customer's list"
curl -L -X POST 'http://localhost:4000/v1/chat/completions' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-H 'x-litellm-customer-id: user_1' \
-d '{
    "model": "{{openai_large}}",
    "messages": [{"role": "user", "content": "hi"}]
  }'
```

```json title="Response (403)"
{
  "error": {
    "message": "The requested model '{{openai_large}}' is not in the allowed models for this customer. Check the models this customer can use and try again.",
    "type": "customer_model_access_denied",
    "param": "model",
    "code": "403"
  }
}
```

用 `/customer/update` 修改列表。省略 `models` 保持当前列表不变，发送 `"models": []` 则移除限制。`/customer/info` 在其 `models` 字段中返回当前列表

```bash showLineNumbers title="Remove the customer's model restriction"
curl -L -X POST 'http://localhost:4000/customer/update' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
    "user_id": "user_1",
    "models": []
  }'
```

## 设置客户对象权限

控制客户可以访问哪些资源（MCP 服务器、向量存储、智能体）。

### 什么是对象权限？

对象权限允许你把客户访问限制到特定的：
- **MCP 服务器**：限制客户可以调用哪些 MCP 服务器
- **MCP 访问组**：把客户分配到预定义的 MCP 服务器组
- **MCP 工具权限**：细粒度控制客户可以使用 MCP 服务器内的哪些工具
- **向量存储**：控制客户可以查询哪些向量存储
- **智能体**：限制客户可以与哪些智能体交互
- **智能体访问组**：把客户分配到预定义的智能体组

### 创建带对象权限的客户

```bash showLineNumbers title="Create customer with object permissions"
curl -L -X POST 'http://localhost:4000/customer/new' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
    "user_id": "user_1",
    "object_permission": {
      "mcp_servers": ["server_1", "server_2"],
      "mcp_access_groups": ["public_group"],
      "mcp_tool_permissions": {
        "server_1": ["tool_a", "tool_b"]
      },
      "vector_stores": ["vector_store_1"],
      "agents": ["agent_1"],
      "agent_access_groups": ["basic_agents"]
    }
  }'
```

**参数：**
- `mcp_servers`（Optional[List[str]]）：允许的 MCP 服务器 ID 列表
- `mcp_access_groups`（Optional[List[str]]）：MCP 访问组名称列表
- `mcp_tool_permissions`（Optional[Dict[str, List[str]]]）：服务器 ID 到允许工具名的映射
- `vector_stores`（Optional[List[str]]）：允许的向量存储 ID 列表
- `agents`（Optional[List[str]]）：允许的智能体 ID 列表
- `agent_access_groups`（Optional[List[str]]）：智能体访问组名称列表

**注意：** 如果 `object_permission` 为 `null` 或 `{}`，客户没有任何对象级限制。

### 更新客户对象权限

可以为已有客户更新对象权限：

```bash showLineNumbers title="Update customer object permissions"
curl -L -X POST 'http://localhost:4000/customer/update' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
    "user_id": "user_1",
    "object_permission": {
      "mcp_servers": ["server_3"],
      "vector_stores": ["vector_store_2", "vector_store_3"]
    }
  }'
```

### 查看客户对象权限

查询客户信息时，响应中会包含对象权限：

```bash showLineNumbers title="Get customer info with object permissions"
curl -X GET 'http://0.0.0.0:4000/customer/info?end_user_id=user_1' \
    -H "Authorization: Bearer $LITELLM_API_KEY"
```

**响应：**
```json showLineNumbers title="Response with object permissions"
{
  "user_id": "user_1",
  "blocked": false,
  "alias": "John Doe",
  "spend": 0.0,
  "object_permission": {
    "object_permission_id": "perm_abc123",
    "mcp_servers": ["server_1", "server_2"],
    "mcp_access_groups": ["public_group"],
    "mcp_tool_permissions": {
      "server_1": ["tool_a", "tool_b"]
    },
    "vector_stores": ["vector_store_1"],
    "agents": ["agent_1"],
    "agent_access_groups": ["basic_agents"]
  },
  "litellm_budget_table": null
}
```

### 使用场景

**1. 分层访问控制**
为客户创建不同的权限档位：

```bash showLineNumbers title="Free tier customer"
# Free tier - limited access
curl -L -X POST 'http://localhost:4000/customer/new' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
    "user_id": "free_user",
    "budget_id": "free_tier",
    "object_permission": {
      "mcp_access_groups": ["public_group"],
      "agent_access_groups": ["basic_agents"]
    }
  }'
```

```bash showLineNumbers title="Premium tier customer"
# Premium tier - full access
curl -L -X POST 'http://localhost:4000/customer/new' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
    "user_id": "premium_user",
    "budget_id": "premium_tier",
    "object_permission": {
      "mcp_servers": ["server_1", "server_2", "server_3"],
      "vector_stores": ["vector_store_1", "vector_store_2"],
      "agents": ["agent_1", "agent_2", "agent_3"]
    }
  }'
```

**2. 按部门定制访问**
把客户限制在其部门相关的资源上：

```bash showLineNumbers title="Sales team customer"
curl -L -X POST 'http://localhost:4000/customer/new' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
    "user_id": "sales_user",
    "object_permission": {
      "mcp_servers": ["crm_server", "email_server"],
      "agents": ["sales_assistant"],
      "vector_stores": ["sales_knowledge_base"]
    }
  }'
```

**3. 工具级限制**
在 MCP 服务器内授予对特定工具的访问：

```bash showLineNumbers title="Limited tool access"
curl -L -X POST 'http://localhost:4000/customer/new' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
    "user_id": "restricted_user",
    "object_permission": {
      "mcp_servers": ["database_server"],
      "mcp_tool_permissions": {
        "database_server": ["read_only_query", "get_table_schema"]
      }
    }
  }'
```

## 设置客户预算

在 LiteLLM 代理上设置客户预算（例如月度预算、TPM/RPM 上限）

### 所有客户的默认预算

对所有未显式设置预算的客户应用预算限制。这对所有终端用户的限流和花费控制很有用。

**步骤 1：创建默认预算**

```bash showLineNumbers title="Create default budget"
curl -X POST 'http://localhost:4000/budget/new' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
    "max_budget": 10,
    "rpm_limit": 2,
    "tpm_limit": 1000
}'
```

**步骤 2：配置默认预算 ID**

```yaml showLineNumbers title="config.yaml"
litellm_settings:
  max_end_user_budget_id: "budget_id_from_step_1"
```

**步骤 3：测试**

```bash showLineNumbers title="Make request with customer ID"
curl -X POST 'http://localhost:4000/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
    "model": "{{openai_small}}",
    "messages": [{"role": "user", "content": "Hello"}],
    "user": "my-customer-id"
}'
```

该客户将受默认预算限制（RPM、TPM 和 $ 预算）约束。显式设置预算的客户不受影响，默认设置也适用于数据库中尚不存在的客户。LiteLLM 会缓存预算对象 60 秒，因此对它的修改最长需要一分钟才生效。

如果你的配置设置了 `max_end_user_budget`，参见[客户预算](./access_management/inheritance.md#customer-budget-resolution)。

默认设置适用于进入客户追踪的每个 ID，包括智能体客户端发送的按会话 ID。如果你想把这类 ID 挡在客户表之外、同时让真实客户继续享受默认预算，参见[限制哪些 ID 成为客户](https://docs.litellm.ai/docs/proxy/legacy_end_users#restricting-which-ids-become-customers)。

### 快速上手

创建/更新带预算的客户

**创建带预算的新客户**
```bash showLineNumbers title="Create customer with budget"
curl -X POST 'http://0.0.0.0:4000/customer/new'
    -H "Authorization: Bearer $LITELLM_API_KEY"
    -H 'Content-Type: application/json'
    -d '{
        "user_id" : "my-customer-id",
        "max_budget": 10
    }'
```

`/customer/new` 接受内联的预算字段：`max_budget`、`soft_budget`、`budget_duration`、`tpm_limit`、`rpm_limit`、`max_parallel_requests` 和 `model_max_budget`。只能设置 `max_budget` 或 `budget_id` 之一，两者都传会被拒绝。端点不认识的字段（例如拼错的 `tpm_limti`）会被 422 拒绝并在错误中点名，且不会创建客户。客户的 `tpm_limit` 和 `rpm_limit` 存储在预算对象上，因此只有当客户关联到某个预算时才会生效——如上内联设置，或通过 `budget_id`。

`/customer/update` 接受的字段更少：`user_id`、`alias`、`blocked`、`max_budget`、`budget_id`、`allowed_model_region`、`default_model` 和 `object_permission`。其他任何字段都会被 422 拒绝，错误会点名每个未知字段，客户保持不变。对于 `tpm_limit`、`rpm_limit`、`budget_duration`、`model_tpm_limit` 和 `model_rpm_limit` 这类预算字段，错误信息会提示改用 `/budget/update` 更新预算对象。

客户预算在每个部署内是全局的。花费只按客户 ID 追踪，因此同一客户在所有虚拟密钥和团队之间共享同一个预算，客户预算也无法限定到单个密钥或团队。

**测试一下！**

```bash showLineNumbers title="Test customer budget"
curl -X POST 'http://localhost:4000/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-D '{
    "model": "mistral",
    "messages": [
        {
        "role": "user",
        "content": "What'\''s the weather like in Boston today?"
        }
    ],
    "user": "ishaan-jaff-48"
}
```

### 分配定价档位

创建定价档位并把客户分配进去。

#### 1. 创建预算

<Tabs>
<TabItem value="ui" label="UI">

- 进入 UI 的 'Budgets' 标签页。
- 点击 '+ Create Budget'。
- 创建你的定价档位（例如预算 $4 的 'my-free-tier'）。即该定价档位上的每个用户的最大预算都是 $4。

<Image img={require('../../img/create_budget_modal.png')} />

</TabItem>
<TabItem value="api" label="API">

使用 `/budget/new` 端点创建新预算。[API 参考](https://docs.litellm.ai/api-reference/#tag/budget~20management/new_budget_budget_new_post)

```bash showLineNumbers title="Create budget via API"
curl -X POST 'http://localhost:4000/budget/new' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-D '{
    "budget_id": "my-free-tier",
    "max_budget": 4
}
```

</TabItem>
</Tabs>

:::info

预算上的 `tpm_limit` 和 `rpm_limit` 是可选的。不设置时存储为 `null`，LiteLLM 对该预算上的客户不施加任何单客户 TPM 或 RPM 限制，只有提供商自身的速率限制生效。只有想让 LiteLLM 来限制客户时才设置它们

```bash
curl -X POST 'http://localhost:4000/budget/info' \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"budgets": ["my-free-tier"]}'
```

未设置 LiteLLM 限制时，`tpm_limit` 和 `rpm_limit` 返回为 `null`

:::

#### 2. 把预算分配给客户

在应用代码中，创建新客户时分配预算。

直接使用创建预算时用的 `budget_id`。在我们的示例中是 `my-free-tier`。

```bash showLineNumbers title="Assign budget to customer"
curl -X POST 'http://localhost:4000/customer/new' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-D '{
    "user_id": "my-customer-id",
    "budget_id": "my-free-tier" # KEY CHANGE
}
```

#### 3. 测试

<Tabs>
<TabItem value="curl" label="curl">

```bash showLineNumbers title="Test with curl"
curl -X POST 'http://localhost:4000/customer/new' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-D '{
    "user_id": "my-customer-id",
    "budget_id": "my-free-tier" # KEY CHANGE
}
```

</TabItem>
<TabItem value="openai" label="OpenAI">

```python showLineNumbers title="Test with OpenAI SDK"
from openai import OpenAI
client = OpenAI(
  base_url="<your_proxy_base_url>",
  api_key="<your_proxy_key>"
)

completion = client.chat.completions.create(
  model="{{openai_small}}",
  messages=[
    {"role": "system", "content": "You are a helpful assistant."},
    {"role": "user", "content": "Hello!"}
  ],
  user="my-customer-id"
)

print(completion.choices[0].message)
```

</TabItem>
</Tabs>
