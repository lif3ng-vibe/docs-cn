import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# MCP 工具搜索

用一组固定的虚拟工具（`mcp_tool_search`、`mcp_tool_call`、`agent_search`、`skill_search`）取代整个 MCP（Model Context Protocol）工具目录，这样能访问几百个工具的密钥在 `tools/list` 上也只会暴露四个。LLM 默认按关键词搜索（配置了嵌入模型后则按语义搜索，参见[排序](#排序)），拿回按相关度排序的结果，再按名称调用工具。对于绝不应提前拿到完整工具 schema 的客户端，[`/mcp/proxy`](#schema-发现端点mcpproxy)提供了另一个只含三个工具的入口，可以搜索、逐个获取 schema 并按不透明 ID 调用。`agent_search` 对 [A2A（Agent-to-Agent）代理注册表](./a2a.md#搜索注册中心)做同样的事，`skill_search` 则面向 [LiteLLM 托管的技能注册表](./skills.md#litellm-托管技能的语义搜索)，这两者都按嵌入（embeddings）而非关键词排序。

:::info[相关文档]
- [MCP 概览](./mcp.md)
- [MCP 权限管理](./mcp_control.md)，其中介绍了底层的 `object_permission` 模型
- [MCP 语义过滤](./mcp_semantic_filter.md)，这是作用在 `/v1/responses` 层、基于嵌入的另一种方案
:::

## 快速上手

生成密钥时在 `object_permission` 下设置 `mcp_tool_search_enabled: true`，并搭配 `mcp_servers`（或 `mcp_access_groups`）让搜索有内容可查，然后就能发现并调用工具。

```bash title="1. 创建开启工具搜索的密钥" showLineNumbers
curl -X POST http://localhost:4000/key/generate \
  -H "Authorization: Bearer $ADMIN_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "object_permission": {
      "mcp_tool_search_enabled": true,
      "mcp_servers": ["github", "slack"]
    }
  }'
```

```console title="2. tools/list 只返回虚拟工具" showLineNumbers
$ curl -s http://localhost:4000/mcp-rest/tools/list \
    -H "Authorization: Bearer $KEY" | jq '[.tools[].name]'
["mcp_tool_search", "mcp_tool_call", "agent_search", "skill_search"]
```

```console title="3. 搜索发现真实工具" showLineNumbers
$ curl -s -X POST http://localhost:4000/mcp-rest/tools/call \
    -H "Authorization: Bearer $KEY" \
    -H "Content-Type: application/json" \
    -d '{"name":"mcp_tool_search","arguments":{"query":"add numbers"}}' \
  | jq -r '.content[0].text | fromjson | [.[].name]'
["math-add", "math-multiply"]
```

```console title="4. 调用发现的工具" showLineNumbers
$ curl -s -X POST http://localhost:4000/mcp-rest/tools/call \
    -H "Authorization: Bearer $KEY" \
    -H "Content-Type: application/json" \
    -d '{"name":"mcp_tool_call","arguments":{"tool_name":"math-add","arguments":{"a":3,"b":4}}}' \
  | jq '{result: .content[0].text, isError}'
{
  "result": "7",
  "isError": false
}
```

同一把密钥也可通过 streamable-http 协议端点（`/mcp/`）供真实 MCP 客户端使用：

```python title="用 MCP Python SDK 访问 /mcp/" showLineNumbers
from mcp import ClientSession
from mcp.client.streamable_http import streamablehttp_client

async with streamablehttp_client(
    "http://localhost:4000/mcp/",
    headers={"Authorization": f"Bearer {KEY}"},
) as (read, write, _):
    async with ClientSession(read, write) as session:
        await session.initialize()

        tools = await session.list_tools()
        print([t.name for t in tools.tools])
        # ['mcp_tool_search', 'mcp_tool_call', 'agent_search', 'skill_search']

        found = await session.call_tool("mcp_tool_search", {"query": "add numbers"})
        print(found.content[0].text)

        result = await session.call_tool(
            "mcp_tool_call",
            {"tool_name": "math-add", "arguments": {"a": 3, "b": 4}},
        )
        print(result.content[0].text)  # "7"
```

未设置该标志的密钥行为保持不变：`tools/list` 返回完整目录，这两个虚拟工具名会被拒绝并返回 `forbidden` 错误。

:::note[没有密钥的 SSO 用户]

该标志是从实际登录者身上读取的，因此并不限于密钥。不带密钥请求头连接 `/mcp/`、并通过 SSO 登录的客户端会以其 LiteLLM 用户身份被接入，因此只有当该用户的 `object_permission` 设置了 `mcp_tool_search_enabled: true` 时才会只看到虚拟工具。管理界面（Admin UI）目前没有这项开关，需要通过 `/user/update` 设置：

```bash
curl -X POST http://localhost:4000/user/update \
  -H "Authorization: Bearer $ADMIN_KEY" \
  -H "Content-Type: application/json" \
  -d '{"user_id": "<user id>", "object_permission": {"mcp_tool_search_enabled": true}}'
```

[`/mcp/proxy`](#schema-发现端点mcpproxy)不依赖该标志，并使用同样的 SSO 登录。

:::

## 为所有新密钥默认开启

如果希望每把新密钥都默认启用工具搜索，而不用让每个调用方都记得带这个标志，可以在 `config.yaml` 的 `litellm_settings.default_key_generate_params.object_permission` 下进行配置。任何省略该字段的 `/key/generate` 请求都会合并进默认值；设置了部分 `object_permission` 的请求（例如只写了 `mcp_servers`）会保留自己显式给出的字段，只补上未设置的那些。

```yaml title="config.yaml" showLineNumbers
litellm_settings:
  default_key_generate_params:
    object_permission:
      mcp_tool_search_enabled: true
      mcp_servers: ["github", "slack"]
```

默认值是在调用方作用域校验**之后**才合并的，因此绝不会把普通的非管理员个人密钥请求变成 403。当调用方显式设置 `mcp_servers` 这类团队级字段时，仍会对照调用方自己所在的团队做校验；管理员配置的默认值只作用于最终持久化的密钥，不作用于正在被校验的请求。

## 工作原理

当密钥的 `object_permission` 上设置了 `mcp_tool_search_enabled: true` 时，无论该密钥能触达多少个 MCP 服务器，streamable-http 端点（`/mcp/`）和 REST 接口（`/mcp-rest/tools/list`）都只会返回四个工具：

- `mcp_tool_search(query, top_k=5)` 返回与查询匹配的真实工具的排序列表。
- `mcp_tool_call(tool_name, arguments)` 执行 LLM 通过搜索发现的某个工具。
- `agent_search(query, top_k=5)` 返回该密钥可触达的 A2A 代理，按与 `query` 所述任务的语义相似度排序。它需要配置 `litellm_settings.agent_search_embedding_model`；参见[搜索注册表](./a2a.md#搜索注册中心)。
- `skill_search(query, top_k=5)` 返回该密钥可触达的 LiteLLM 托管技能（`custom_llm_provider=litellm_proxy`），按语义相似度排序。它需要配置 `litellm_settings.skill_search_embedding_model`；参见[LiteLLM 托管技能的语义搜索](./skills.md#litellm-托管技能的语义搜索)。

两个处理器都走与普通 `/tools/call` 路由相同的过滤目录和分发路径，因此搜索只会露出该密钥本就允许看到的工具，调用也仍经由 `_get_allowed_mcp_servers` 和 `execute_mcp_tool` 解析。

### 排序

<SinceVersion v="1.115.0" /> 要为某把虚拟密钥（virtual key）或某个团队覆盖代理级的排序方式，把 `object_permission.mcp_tool_search_ranking` 设为 `keyword` 或 `embedding`。使用嵌入排序时，把 `object_permission.mcp_tool_search_embedding_model` 设为该密钥可用的一个模型。LiteLLM 解析这些覆盖值时先看密钥，再看团队，最后才是代理级设置。选了嵌入排序却没有可用模型时，搜索会直接返回错误，而不是回退到关键词。

`mcp_tool_search` 以两种模式之一对调用方可触达的工具排序（由 `litellm_settings.mcp_tool_search.embedding_model` 选择）。两种模式搜索的都是每个工具的 `name + "\n" + description` 文本。

**关键词（默认，未设置 `embedding_model`）**：不用嵌入，也没有额外依赖。代理把查询转成小写、按空白切分，并按查询词元以子串形式出现在工具小写 `name` 与 `description` 中的数量为每个工具打分。同时包含 `add` 和 `numbers` 的工具得 2 分，只包含 `add` 的得 1 分，得 0 分的被丢弃。其余按得分排序（得分相同保持目录顺序），返回前 `top_k` 个。查询必须与工具文本共享至少一个词元，所以 `"exchange"` 能找到描述为 "Get the latest foreign exchange rates" 的工具，而 `"FX"` 不能。

**语义（设置了 `embedding_model`）**：把 `embedding_model` 指向 `model_list` 中的某个 `model_name`，代理就会改按语义排序。它会嵌入查询以及每个可触达工具的名称加描述，按与查询的余弦相似度为每个工具打分，丢弃低于 `similarity_threshold` 的工具，并返回最好的 `top_k` 个，每个结果带一个 `score` 字段。工具向量按嵌入模型缓存在内存中（每个进程最多 5000 条向量，按最近最少搜索先淘汰），因此在目录未变的情况下，重复搜索只需要嵌入查询本身。嵌入调用与 `/embeddings` 一样经过限流、预算和防护栏 pre-call 钩子，计入调用密钥的账单，并像其他嵌入请求一样出现在花费日志中。如果嵌入调用失败，搜索会返回错误结果（`isError: true`，文本以 `embedding the search query failed` 开头），而不是回退到关键词排序。

**重排序（设置了 `rerank_model`）**：把 `rerank_model` 指向 `model_list` 中的某个重排序模型，代理会在截取 `top_k` 之前（两种模式下都）对候选名单重新排序。重排序模型会看到得分最高的 50 个基础候选（`top_k` 更大时则是搜索返回的全部工具），因此它可以把原本刚好排在截断线以下的工具提上来。关键词模式下，基础候选还会包括对该查询得 0 分的工具（按目录顺序），因此匹配不到任何工具的查询会返回重排序模型排出的头部工具，而不是空列表。匹配到查询的工具会先占满这 50 个名额，其余按目录顺序跟随。所以在超大目录上，某个得 0 分的工具可能根本轮不到进入重排序模型。大目录上请同时设置 `embedding_model`。核心工具永远不会发给重排序模型。重排序成功时，每个结果的 `score` 就是重排序得分。重排序失败或候选少于 2 个时，结果会保持基础模式的顺序与得分（关键词模式下没有得分）。

重排序调用会计入调用密钥的账单，并经过与直接调用 `/rerank` 完全相同的模型访问检查、限流、预算、防护栏以及密钥/团队日志回调。因此它会出现在花费日志中，并计入密钥的限额。每把执行搜索的密钥或团队都需要能访问该重排序模型，否则它们的搜索会保持基础顺序。在 10 秒上限处被切断的重排序调用仍可能被提供商计费，代理只会把它记录为一次无成本的失败请求。如果调用因任何原因失败（限流、防护栏拦截、密钥无权使用该模型，或访问检查、防护栏与提供商调用加起来超过 10 秒），搜索仍会成功并保持基础顺序。不在代理上的 `rerank_model`（或代理明确知道不是重排序模型的名称）会在设置保存响应中返回一条 `warning`。对于带 `*` 通配模型、`default_deployment` 或 `pass_through_all_models` 的代理，任何名称都被视为在代理上，且 `openai/*` 这类提供商通配会覆盖其匹配的所有名称，因此拼错的名称也能毫无警告地保存。`config.yaml` 里拼错的名称同样没有警告。此后每次搜索都会在代理上记录 `mcp_tool_search kept the base order: <reason>`。

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: text-embedding-3-small
    litellm_params:
      model: openai/text-embedding-3-small
      api_key: os.environ/OPENAI_API_KEY
  - model_name: voyage-rerank
    litellm_params:
      model: voyage/rerank-3
      api_key: os.environ/VOYAGE_API_KEY

litellm_settings:
  mcp_tool_search:
    embedding_model: text-embedding-3-small  # unset = keyword ranking
    rerank_model: voyage-rerank  # unset = no reranking
    top_k: 5
    similarity_threshold: 0.2
    core_tools:
      - treasury-get_rates
```

| 字段 | 类型 | 默认值 | 说明 |
|-------|------|---------|-------------|
| `embedding_model` | string | `null` | `model_list` 中的 `model_name`，用于按语义为工具排序。不设置则保持关键词排序。在没有 `model_list` 的代理上设置它会让每次搜索都返回错误。 |
| `rerank_model` | string | `null` | `model_list` 中的重排序 `model_name`，在 `top_k` 截断之前对候选名单重新排序。不设置则不做重排序。重排序调用失败会保持基础顺序。在没有 `model_list` 的代理上设置它会让每次搜索都返回错误。 |
| `top_k` | integer，1 到 100 | `5` | 一次搜索返回的排序工具数上限。`mcp_tool_search` 调用上的 `top_k` 参数可以缩小它但不能放大它（两者取较小值）。核心工具不计入。 |
| `similarity_threshold` | float，0.0 到 1.0 | `0.0` | 工具进入语义结果所需的最低余弦相似度。默认的 `0.0` 只会丢弃相似度为负的工具。关键词模式下忽略。 |
| `core_tools` | 字符串列表 | `[]` | 以 `tools/list` 展示的 `server-tool` 形式给出的工具名称，每次搜索都会不带得分地排在最前面。 |

`core_tools` 就是混合模式。列出的工具每次搜索都排在最前面，其余可用工具按 `embedding_model` 的设定以语义或关键词方式排在它们之后。调用方的密钥/团队/服务器权限不允许访问的核心工具会被直接从列表中省略（因此把工具放进这个列表绝不代表授予访问权限）。空查询只返回核心工具（未设置 `core_tools` 时就是空列表）。

被嵌入的文本是完整的工具名称加描述，因此文本超出嵌入模型输入上限的工具（OpenAI `text-embedding-3-*` 为 8192 token）无法被嵌入。在包含 [PR #43554](https://github.com/BerriAI/litellm/pull/43554) 的构建上（v1.107.0-dev.2 及以后），该工具会被直接排除在语义结果之外，目录的其余部分照常排序，代理会在一小时内跳过对它的重复嵌入。在更早的构建上，一个超长工具就会让所有语义搜索以嵌入提供商的 "input too long" 错误失败。那时的解决办法是用 MCP 服务器上的 `disallowed_tools` 隐藏该工具，或者不设置 `embedding_model`。

无效的 `mcp_tool_search` 配置块（例如 `top_k: 0`）不会阻止代理启动。在该块被修正之前，每次搜索都会把校验错误作为错误结果返回。

这些设置也可以在运行时修改：通过管理界面（Admin UI）的 MCP Servers、Tool Search 页面，或通过 `GET /get/mcp_tool_search_settings` 与 `PATCH /update/mcp_tool_search_settings`（更新仅限代理管理员）。一次 `PATCH` 会替换整个 `mcp_tool_search` 块，所以你必须把想保留的每一项设置都发过去，先从 `GET /get/mcp_tool_search_settings` 返回的 `values` 开始。不含 `rerank_model` 的请求体会把重排序关闭。以这种方式设置的值存入数据库，所有 pod 大约 10 秒内生效，无需重启。

管理界面页面上没有 `rerank_model` 字段。如果 `config.yaml` 里有 `mcp_tool_search` 块（如上例），那么配置文件就拥有整个块，你要在配置文件里加 `rerank_model`，因为应答 `PATCH` 或页面保存的 pod 会返回 400。应答被拒绝的 `PATCH` 的那个 pod 在重启前仍会使用自己的配置（包括它缺失的那些设置），所以配置文件拥有该块时绝不要发 `PATCH`。其他情况下用下面的 `PATCH` 设置即可。页面保存会保留现有的 `rerank_model`。滚动升级期间，由低于 v1.114.0 的 pod 应答的页面保存或 `PATCH` 会在毫无警告的情况下丢掉 `rerank_model`。

```bash showLineNumbers
curl -X PATCH http://localhost:4000/update/mcp_tool_search_settings \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "embedding_model": "text-embedding-3-small",
    "rerank_model": "voyage-rerank",
    "top_k": 5,
    "similarity_threshold": 0.2,
    "core_tools": ["treasury-get_rates"]
  }'
```

如果代理能判断出保存的 `rerank_model` 不会起作用，响应会在成功消息旁边带一个 `warning`，但设置仍会保存。

## Schema 发现端点（`/mcp/proxy`）

`/mcp/proxy` 是一个独立的 streamable-http MCP 端点，面向那些希望逐个发现工具、逐个获取 schema 而不是一次加载完整目录的客户端。它与上文虚拟工具的区别在于不依赖 `mcp_tool_search_enabled`。任何能触达 MCP 服务器的密钥都可以连接，且 `tools/list` 始终恰好返回三个元工具：

| 工具 | 参数 | 返回 |
|------|-----------|---------|
| `search_tools` | `query` | 最多 5 个匹配工具，形式为 `{tool_id, name, description}`，语义模式下或重排序成功后还带 `score`。不含输入 schema。 |
| `get_tool_schema` | `tool_id` | 工具的 `tool_id`、`name`、`description`、`inputSchema`，以及上游服务器声明时的 `outputSchema`。 |
| `call_tool` | `tool_id`, `arguments` | 上游工具结果；`arguments` 会先对照工具的 `inputSchema` 做校验。 |

`search_tools` 使用与 `mcp_tool_search` 相同的排序和同一个 `litellm_settings.mcp_tool_search` 配置块（包括 `embedding_model`、`rerank_model`、`similarity_threshold` 与 `core_tools`）。它固定请求 5 个结果，因此实际上限是 5 与 `top_k` 中的较小者。`tool_id` 是由所属 MCP 服务器与工具名算出的 32 字符不透明哈希。它对给定的服务器和工具保持稳定，且只有能触达该工具的密钥才能解析它，未知或无权的 ID 会返回 `Unknown or unauthorized tool_id`。`call_tool` 会在联系上游服务器之前拒绝未通过 schema 校验的参数并返回 `Invalid arguments: ...` 错误，然后通过与直接 `tools/call` 相同的权限检查和 `execute_mcp_tool` 路径分发。

该端点只提供工具。`initialize` 不会声明 prompts 和 resources，它们的方法会返回 `METHOD_NOT_FOUND` 与 `Operation unavailable on /mcp/proxy`，调用三个元工具之外的任何工具都会返回错误结果。

## 前提条件

工具搜索自 <SinceVersion v="1.92.0" /> 起可用。语义排序、`similarity_threshold`、`core_tools` 与 `/mcp/proxy` 自 <SinceVersion v="1.102.0" /> 起可用；语义排序和 `similarity_threshold` 还要求 `model_list` 中有嵌入模型。`rerank_model` 重排序自 <SinceVersion v="1.114.0" /> 起可用，并要求 `model_list` 中有重排序模型。以上都不需要额外的 Python 依赖。

## 访问控制

工具搜索不会扩大可访问范围。`mcp_tool_search` 遍历的是与普通 `tools/list` 处理器相同的过滤后目录，密钥触达不到的工具对搜索同样不可见。`mcp_tool_call` 会先解析调用方被允许的服务器，套用基于请求 IP 的 `filter_server_ids_by_ip` 过滤，再通过 `execute_mcp_tool` 分发；后者会强制执行服务器白名单以及调用方的 `mcp_tool_permissions`。试图把 `mcp_tool_call` 指向密钥作用范围之外的服务器时，保护直接调用的同一道守卫会返回 `403`：

```console
$ curl -s -X POST http://localhost:4000/mcp-rest/tools/call \
    -H "Authorization: Bearer $KEY" \
    -H "Content-Type: application/json" \
    -d '{"name":"mcp_tool_call","arguments":{"tool_name":"secret-server-delete_all","arguments":{}}}'
{"detail":"User not allowed to call this tool."}
```

可以用 `/key/info` 查看任意密钥上的这个标志：

```bash
curl "http://localhost:4000/key/info?key=$KEY" \
  -H "Authorization: Bearer $ADMIN_KEY" \
  | jq '.info.object_permission | {mcp_tool_search_enabled, mcp_servers}'
```

## 工具搜索与语义过滤如何选择

两个功能都解决目录过大导致的问题，但作用在不同层。工具搜索是 MCP 层按密钥启用的可选项；LLM 只看到四个虚拟工具，并通过 MCP 协议自行驱动发现过程，适合端到端使用 MCP 协议的 agent 框架。[语义过滤](./mcp_semantic_filter.md)位于 `/v1/responses` 和 `/v1/chat/completions` 上，在每次请求时用嵌入重写工具列表，适合从不直接接触 `/mcp/` 的对话补全调用方。两者可以共存；开启了工具搜索的密钥即使在上游启用了语义过滤，也只会暴露这四个虚拟工具。
