---
title: "LiteLLM 接入 Microsoft Web IQ 搜索 API：Python 与网关"
sidebar_label: "Microsoft Web IQ 搜索"
description: "为 LiteLLM 添加 Microsoft Web IQ 网页搜索：在 Python SDK 中调用 search()，或在 AI 网关上调用 /v1/search，支持域名过滤与成本追踪。"
---
# Microsoft Web IQ 搜索

<SinceVersion v="1.111.0" />

配合 Microsoft Web IQ API 密钥使用 `search_provider="webiq"`。该集成调用的是 [Web Search v3 REST API](https://learn.microsoft.com/en-us/web-iq/reference/web-search)，与 Grounding with Bing 相互独立

在进程环境中设置 `WEBIQ_API_KEY`，或显式传入 `api_key`。提供商通过 `x-apikey` 请求头接收它。当前首版集成使用 API 密钥认证；不会获取或刷新 Entra ID 令牌

## Python SDK

```python
import asyncio
from litellm import asearch, search

result = search(
    query="retrieval augmented generation research",
    search_provider="webiq",
    max_results=5,
    country="US",
)
print(result.model_dump())

async def main():
    result = await asearch(query="retrieval augmented generation research", search_provider="webiq")
    print(result.model_dump())

asyncio.run(main())
```

该提供商默认请求 `contentFormat="passage"` 与 `maxLength=5000`。`content` 会成为标准结果的 `snippet`；有值时 `lastUpdatedAt` 提供 `date` 与 `last_updated`。抓取时间戳会保留为 `crawledAt`，不会被当作发布日期。其余响应元数据（包括 `traceId` 与埋点字段）都会保留，除非其键与标准 LiteLLM 响应字段冲突；该集成不会发送埋点 ping

## 网关

把这条搜索工具加进你现有的代理配置：

```yaml
search_tools:
  - search_tool_name: webiq-search
    litellm_params:
      search_provider: webiq
      api_key: os.environ/WEBIQ_API_KEY
```

把 `LITELLM_PROXY_URL` 设为你现有的 LiteLLM 部署 URL（不带末尾斜杠），把 `LITELLM_API_KEY` 设为你的 LiteLLM 网关密钥。网关密钥用于向 LiteLLM 验证你的应用身份；`WEBIQ_API_KEY` 用于向 `https://api.microsoft.ai/v3/search/web` 验证网关身份

```bash
curl "$LITELLM_PROXY_URL/v1/search/webiq-search" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"query":"retrieval augmented generation research","max_results":5}'
```

也可以发送 `POST /v1/search` 或 `POST /search`，并在请求体中带上 `search_tool_name`：

```json
{
  "search_tool_name": "webiq-search",
  "query": "retrieval augmented generation research",
  "max_results": 5
}
```

搜索调用遵循网关的[搜索工具访问规则](./index.md#restrict-search-tool-access)。如果你的部署限制了搜索工具，请给调用方授予 `webiq-search` 的访问权限；网页搜索拦截同样适用这些规则

## 仪表板

代理配置了数据库后，以代理管理员身份登录，打开 **Search Tools**（搜索工具）。点击 **Add New Search Tool**（新建搜索工具），在 **Search Tool Name**（搜索工具名称）中填入 `webiq-search`，在 **Search Provider**（搜索提供商）中选择 **Microsoft Web IQ**，并在 **API Key** 中填入你的 Web IQ 密钥。**Cost per Query (USD, Optional)**（每次查询成本，可选）留空即使用 LiteLLM 目录价，也可填入你谈定的价格

点击 **Test Connection**（测试连接），关闭测试结果，再点击 **Add Search Tool**（添加搜索工具）保存。打开保存好的工具，输入查询词并点击 **Search**（搜索），即可查看返回的标题、URL 与摘要。上面网关请求里用的就是保存工具的名称；通过仪表板创建的工具无需再在 `config.yaml` 中添加条目

## Router

对需要管理命名搜索工具的 SDK 应用，可在 `Router` 上配置 Web IQ，并使用工具名称调用 `router.asearch`：

```python
import asyncio
import os
from litellm import Router

router = Router(
    model_list=[],
    search_tools=[
        {
            "search_tool_name": "webiq-search",
            "litellm_params": {
                "search_provider": "webiq",
                "api_key": os.environ["WEBIQ_API_KEY"],
            },
        }
    ],
)

async def main():
    result = await router.asearch(
        search_tool_name="webiq-search",
        query="retrieval augmented generation research",
        max_results=5,
    )
    print(result.model_dump())

asyncio.run(main())
```

## 网页搜索拦截

要在[网页搜索拦截](../integrations/websearch_interception.md)中选用 Web IQ，请把这些设置与 `webiq-search` 工具一起并入代理配置。`enabled_providers` 设置为你的应用所用的模型提供商；本例选择 Bedrock

```yaml
litellm_settings:
  callbacks:
    - websearch_interception
  websearch_interception_params:
    search_tool_name: webiq-search
    enabled_providers: ["bedrock"]
```

按[拦截用法示例](../integrations/websearch_interception.md#usage-examples)所示，发送带有受支持网页搜索工具的模型请求。仅启用该回调并不会为每个模型请求都加上网页搜索。LiteLLM 会把拦截到的搜索路由给 `webiq-search`，并沿用其现有的工具转换、流式与模型续写行为

## 参数

| LiteLLM 参数 | Web IQ 请求 |
| --- | --- |
| `query` | `query`；多个查询会以空格拼接 |
| `max_results` | `maxResults` |
| `country` | `region`（转为大写） |
| `search_domain_filter` | `site:` 查询运算符，`-domain` 条目映射为 `-site:` 排除项 |
| `max_tokens_per_page` | 不转发；Web IQ 的 `maxLength` 以字符而非 Token 计量 |

`language`、`region`、`location`、`contentFormat`、`maxLength`、`maxResults`、`safeSearch` 等原生选项可作为关键字参数直接传入。显式给出的原生取值会覆盖映射值与集成默认值。Web IQ 会自行校验其参数限制

域名过滤只影响搜索相关性。Microsoft 还提示，无论 `safeSearch` 如何设置，`site:` 查询都可能返回成人内容；在内容受限的应用中依赖域名过滤之前，请先查阅 API 参考

默认 API 基址是 `https://api.microsoft.ai/v3`。在 SDK 调用或代理搜索配置中设置 `api_base` 可以选择其他基址，`/search/web` 会追加一次。所有端点都要求 HTTPS，包括带显式密钥的自定义端点。HTTP 端点会在解析凭据或发出请求之前被拒绝。调用方指定的主机无法接收服务器托管的 API 密钥，除非该主机与默认主机一致；自定义端点请显式传入 `api_key`

LiteLLM 为 `webiq/search` 登记的价格是每次查询 $0.007。[Microsoft 公布的定价](https://learn.microsoft.com/en-us/web-iq/resources/pricing)显示，自 2026 年 10 月 16 日起 `/web` 为每 1,000 次 API 调用 $7。实际验证 Web IQ 需要已启用的账户和有效的 API 密钥

该集成目前支持 `/web`。`/video`、`/news`、`/images` 和 `/browse` 端点不在其现有范围内
