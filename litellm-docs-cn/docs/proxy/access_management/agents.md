---
title: 智能体访问控制
description: 管理团队与应用的智能体访问权限。
---

# 智能体访问控制

{/* keep-version-note */}

以[代理管理员](../access_control.md#%E5%85%A8%E5%B1%80%E4%BB%A3%E7%90%86%E8%A7%92%E8%89%B2)身份登录，并[注册你的智能体](../../a2a.md#%E6%B7%BB%E5%8A%A0%E6%99%BA%E8%83%BD%E4%BD%93)。

## 为团队授权

打开 **Teams → Create Team**，展开 **Agent Settings**，选择 **Allowed Agents**，然后创建团队。

要在多个团队之间复用同一份智能体列表，可以为团队分配[访问组](../access_groups.md#5-%E5%B0%86%E8%AE%BF%E9%97%AE%E7%BB%84%E6%8C%82%E5%88%B0%E5%9B%A2%E9%98%9F%E4%B8%8A)。

## 为应用授权

打开 **Virtual Keys → Create New Key**，为密钥命名并选择所属团队。在 **Agent Settings** 下勾选该应用需要的智能体，然后点击 **Create Key**。生产环境的应用请改用[服务账号密钥](../service_accounts.md#%E7%94%A8%E6%B3%95)。

[![已展开 Allowed Agents 选择器的 Agent Settings 设置面板](../../../img/agent_key.png)](../../../img/agent_key.png "查看完整大图")

未选择任何智能体的密钥会继承其所属团队的访问权限。当团队与密钥都设有限制时，智能体必须同时获得双方允许，访问组授予的权限也算在内。

```mermaid
flowchart LR
  accTitle: Example of agent permissions on a team and key
  accDescr: The team allows Support and Search. The key allows only Search, so calls to Support are denied.
  T["Team allows<br/>Support + Search"] --> K["Key allows<br/>Search"]
  K -->|Allowed| S["Search agent"]
  K -.->|Denied| A["Support agent"]
  classDef default fill:#ffffff,stroke:#9ca3af,color:#111827;
```

若要求非管理员密钥必须显式声明智能体权限，请在代理配置中设置 `general_settings.agent_access_default_deny: true`。<SinceVersion v="1.108.0" />

## 让智能体代表调用方执行操作 {#act-for-the-caller}

调用某个智能体的权限，与该智能体调用模型、MCP 服务器或其他智能体的权限是相互独立的。为智能体单独发放一把虚拟密钥（virtual key），并在其下游请求中转发调用方的上下文。

使用已注册智能体的 `agent_id` 创建密钥。请把示例中的 ID 替换为你的智能体及其所在团队，并选择该团队允许的模型：

```bash
curl "$LITELLM_BASE_URL/key/generate" \
  -H "Authorization: Bearer $LITELLM_ADMIN_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "key_alias": "support-agent",
    "agent_id": "registered-agent-id",
    "team_id": "agent-team-id",
    "models": ["gpt-4o"]
  }'
```

将返回的密钥保存为 `AGENT_API_KEY`。按需配置该密钥的 [MCP](./mcp.md) 与下游智能体授权。不带 `agent_id` 的密钥不会应用此处描述的调用方限制。

调用方使用自己的凭证调用 `POST /a2a/{agent_id}`。只要存在相应信息，LiteLLM 就会把解析出的身份以 `X-LiteLLM-User-Id` 与 `X-LiteLLM-Team-Id` 的形式转发给智能体后端。只应接受来自经过身份验证的网关请求的这类上下文。

在智能体的请求处理函数中，使用智能体自己的密钥转发这些请求头。例如，使用 FastAPI 和 OpenAI Python SDK：

```python
import os

from fastapi import Request
from openai import AsyncOpenAI

client = AsyncOpenAI(
    api_key=os.environ["AGENT_API_KEY"],
    base_url=f"{os.environ['LITELLM_BASE_URL'].rstrip('/')}/v1",
)

async def call_model(request: Request):
    caller_headers = {
        name: request.headers[name]
        for name in ("X-LiteLLM-User-Id", "X-LiteLLM-Team-Id")
        if request.headers.get(name)
    }
    return await client.chat.completions.create(
        model="gpt-4o",
        messages=[{"role": "user", "content": "Summarize this support request."}],
        extra_headers=caller_headers,
    )
```

在 MCP 与智能体间（agent-to-agent）请求上也转发同样的请求头。LiteLLM 还会进一步限制智能体自身的权限：

- **模型**：适用调用方团队的模型访问权限及成员级限制；若没有调用方团队，则适用调用方用户的模型列表。
- **MCP**：调用方团队与用户的权限可以进一步收窄可用的服务器和工具。
- **其他智能体**：适用调用方团队的智能体授权。

这些请求头不能扩大智能体的授权范围，也不会携带调用方虚拟密钥的限制，或选用调用方的上游 OAuth 凭证。缺少这些请求头时，智能体自身的权限保持生效。模型请求中的 `user` 字段则用于另外的归属标识与客户预算上下文。

可以用一个智能体可访问而调用方无法访问的资源来验证：下游请求应当被拒绝。更完整的配置请参阅[访问继承](./inheritance.md)与[共享智能体实战](https://docs.litellm.ai/blog/ai_gateway_identity_and_finops)。

## 通过 IdP 管理访问

先[同步用户与团队](../identity_provisioning.md)，再为这些团队分配智能体权限。应用可以通过 [JWT 密钥映射](../jwt_key_mapping.md)使用 IdP 令牌完成身份验证。

## 测试访问

使用应用的静态 API 凭证或映射的 JWT 调用 `GET /v1/agents`，即可列出其允许的智能体。先调用一个允许的智能体，再调用一个超出其权限范围的已注册智能体。被拦截的 `POST /a2a/{agent_id}` 调用会返回 `403 Forbidden`。

[智能体权限 API 示例](../../a2a_agent_permissions.md)

## 变更或移除访问

打开对应的密钥或团队，选择 **Settings → Edit Settings**，更新 **Agents / Access Groups**，然后点击 **Save Changes**。同时移除那些也允许该智能体的访问组授权。

清空选择后，访问权限可能恢复为继承自团队的权限。若要阻断某个应用发出的所有请求，请打开该密钥的操作菜单，选择 **Block Key** 或 **Delete Key**。
