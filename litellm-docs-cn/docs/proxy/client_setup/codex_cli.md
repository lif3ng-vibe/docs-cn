---
title: Codex (CLI)
toc_max_heading_level: 4
---

import Image from '@theme/IdealImage';

# 将 Codex CLI 接入 LiteLLM

[Codex](https://github.com/openai/codex) 的全部配置都读取自 `~/.codex/config.toml`。你可以在这一处把 LiteLLM 定义为自定义模型提供商，并在同一文件里注册 [MCP（Model Context Protocol）网关](../../mcp.md)。[ChatGPT Desktop 内的 Codex](./codex_chatgpt_desktop.md) 用的也是这份配置，所以设置一次两边都生效。

:::tip 使用你的 ChatGPT 订阅

想保留自己的 ChatGPT 登录并让它经过网关，请按 [ChatGPT 订阅配置](https://docs.litellm.ai/docs/tutorials/openai_codex_byok)操作。该流程会另发一个 LiteLLM 密钥，并保留你的 Codex 订阅认证。在[原生路由](https://docs.litellm.ai/docs/tutorials/openai_codex_byok)下，Codex 的 `/model` 选择器会同时显示 ChatGPT 的模型和你的密钥可用的其他 LiteLLM 模型。如果想要零配置、不需要 Docker 和 Postgres 的本地环境，运行 `litellm --local` 和 `lite codex --local`（参见[本地快速上手](./local_quick_start.md)）。

:::

## 快速参考

| 设置项 | 取值 |
|---|---|
| 配置文件 | `~/.codex/config.toml` |
| `base_url` | `<LITELLM_PROXY_BASE_URL>/v1`（如 `http://localhost:4000/v1`） |
| 提供商密钥 | 你的 LiteLLM [虚拟密钥](../virtual_keys.md)，从 `env_key` 指定的环境变量读取，或通过 [`lite auth print-token`](https://docs.litellm.ai/docs/proxy/client_setup/codex_cli_sso) 获取 |
| `model_catalog_url` | `<LITELLM_PROXY_BASE_URL>/v1/models`，并在 `[features]` 下设置 `api_key_model_discovery = true` |
| 上下文窗口 | 该模型组每个部署上的 `model_info.max_input_tokens`（[详情](#context-window)） <SinceVersion v="1.110.0" /> |
| MCP 端点 | `<LITELLM_PROXY_BASE_URL>/<server_name>/mcp` |
| MCP 认证 | 同一个虚拟密钥，从 `bearer_token_env_var` 指定的环境变量读取 |

## LLM 设置

### 1. 安装 Codex

```bash
npm i -g @openai/codex
```

也可以用官方安装脚本：

```bash
curl -fsSL https://chatgpt.com/codex/install.sh | sh
```

### 2. 将 LiteLLM 定义为模型提供商

Codex 使用 OpenAI Responses API，LiteLLM 在 `/v1/responses` 上提供该 API。在 `~/.codex/config.toml` 中添加一个提供商块并将其设为默认。`env_key` 指定 Codex 从哪个环境变量读取你的虚拟密钥，因此密钥不会存进这个文件：

```toml title="~/.codex/config.toml"
model = "{{anthropic}}"
model_provider = "litellm"

[model_providers.litellm]
name = "LiteLLM"
base_url = "http://localhost:4000/v1"
env_key = "LITELLM_API_KEY"
wire_api = "responses"
```

Agent 的长回合在网关后面可能一连几分钟没有输出，如果任务经常被提前中断，就调大流式超时和重试次数：

```toml title="~/.codex/config.toml"
[model_providers.litellm]
stream_idle_timeout_ms = 7200000
stream_max_retries = 5
request_max_retries = 4
```

导出密钥后运行 Codex：

```bash
export LITELLM_API_KEY="sk-<your-virtual-key>"

codex
```

`model` 可以填 LiteLLM 配置里的任意 `model_name`，也可用 `codex --model {{gemini_pro}}` 在单次运行时覆盖。在完成[第 4 步](#model-catalog-and-service-tiers)之前，Codex 只认识 OpenAI 自家模型的元数据，所以填网关侧的名称时，首次请求会打印 `Model metadata for ... not found. Defaulting to fallback metadata`，`/model` 选择器也一直只显示 Codex 内置的模型；不过请求本身照常发出。第 4 步会改为从网关拉取模型目录，[自定义别名的模型元数据](#自定义别名的模型元数据)则介绍改用本地目录文件的做法。

Codex 会在启动页头显示所用模型，任务也经由网关路由。下图是 Codex 0.154 通过本地网关作答的示例：

<Image img={require('../../../img/client_setup/codex_cli_llm.png')} />

### 3. 验证

让 Codex 做一个小改动，然后到管理界面（Admin UI）的 **Logs** 或 **Usage** 下查看；请求会出现在 `/v1/responses` 下，归属到你使用的虚拟密钥和所选模型。

这条记录暂时没有终端用户信息，因为 Codex 没有能把终端用户写进请求体的设置项。如果想把每个请求归属到具体的开发者、客户或项目，可以在提供商块里通过 `http_headers` 或 `env_http_headers` 加上 LiteLLM 追踪请求头；参见 [Codex CLI 精细化成本追踪](../../tutorials/codex_customer_tracking.md)。

### 4. 让 Codex 列出网关的模型与服务层级 {#model-catalog-and-service-tiers}

OpenAI 部署的界面截图、配置和请求示例见 [Fast 与 Ultrafast 模式](../../providers/openai/ultrafast.md)。该指南还说明了何时设置默认 `service_tier`、何时让 Codex 按请求自选。

除非你明确告知，Codex 从不询问自定义提供商在服务哪些模型，所以它的 `/model` 选择器只显示 Codex 内置的 OpenAI 模型，`my-coding-model` 这类只存在于网关的名称永远不会出现在里面。Codex CLI 0.159 及以上版本可以改为从网关拉取模型目录。这需要两项设置配合：提供商块上的 `model_catalog_url`（指向 `<LITELLM_PROXY_BASE_URL>/v1/models`），以及 `[features]` 下的 `api_key_model_discovery` 特性开关。缺一不可：只运行 `codex --enable api_key_model_discovery` 而不给 URL，Codex 永远不会调用网关。较旧的版本（例如 0.159）会在启动时对该特性发出警告，可在文件顶层（第一个表之前）设置 `suppress_unstable_features_warning = true` 来关闭；若把该键放在 `[features]` 下，Codex 会直接忽略它，并就未知设置发出警告。

```toml title="~/.codex/config.toml"
suppress_unstable_features_warning = true

[features]
api_key_model_discovery = true

[model_providers.litellm]
name = "LiteLLM"
base_url = "http://localhost:4000/v1"
model_catalog_url = "http://localhost:4000/v1/models"
env_key = "LITELLM_API_KEY"
wire_api = "responses"
```

启动时，Codex 会带上你的虚拟密钥调用 `GET /v1/models?client_version=<its version>`，网关则以 Codex 自己的目录格式应答。此后 `/model` 选择器按 `model_list` 顺序列出网关的对话模型：设置了 `model_info.display_name` 的以该名称显示，否则用 `model_name`。`openai/*` 这类通配条目以及非对话模型（例如嵌入模型）会被排除。Codex 已经认识的模型（通过 `model_name`，或通过 `litellm_params.model` 中的上游模型识别）在你的名称下沿用 Codex 自带的元数据（推理等级、提示词、工具支持，以及上下文窗口——除非你[在它的部署上设置上限](#context-window)），所以由 `openai/gpt-6.1-sol` 支撑的 `my-coding-model` 会获得与 Codex 自带 `gpt-6.1-sol` 相同的推理等级和提示词。<SinceVersion v="1.110.0" /> 网关会与发起请求的那个 Codex 版本的目录做匹配（每个版本只从 GitHub 上该版本的 tag 拉取一次），因此新版 Codex 自带的模型无需升级网关即被视为已知。<SinceVersion v="1.115.0" /> 对列表中每个所有部署都把请求发往 `api.openai.com` 的模型（包括经 `model_group_alias` 或 `openai/*` 路由到达的部署），网关还会每小时用该模型自己的密钥（部署未设密钥时用 `OPENAI_API_KEY`）调用 OpenAI 的 Codex 目录端点，OpenAI 的条目会替换版本自带目录中该模型的条目。任何部署使用其他 `api_base`、经 LiteLLM 代理转发，或使用 FedRAMP 密钥或 `oidc/` 密钥引用的模型，都不会把密钥发到该目录端点，并保留版本自带的条目。设置 `LITELLM_DISABLE_CODEX_OPENAI_CATALOG=true` 可以完全不询问 OpenAI。拉取失败会在一小时后重试。列表响应最多等待这些拉取 3 秒，然后返回已到达的部分（其余在 Codex 下次刷新时补齐）。在 GitHub 对某个版本作出应答之前，以及始终在 `LITELLM_OFFLINE_MODE=true` 时，网关会用自己保存的 Codex 内置目录副本应答。其他任何模型都会得到与 `codex -m <unknown name>` 相同的回退元数据：能用，但没有推理力度（reasoning effort）选项。它的上下文窗口取该名称下所有部署（包括其他团队的部署）中最大的 `max_input_tokens`，都没有设置时则取成本映射（cost map）的上限。

**服务层级的前提条件：**请让网关管理员配置该模型的 [Fast 与 Ultrafast 设置](../../providers/openai/ultrafast.md#%E7%94%A8-configyaml-%E8%AE%BE%E7%BD%AE)。在 Codex 中选中该网关模型，如有可用层级则使用 `/fast` 或 `/ultrafast`。

Codex 会把目录缓存 5 分钟，存放在其主目录下的 `models_cache.json`。缓存过期后的下一次启动会反映网关侧的模型、服务层级与上下文窗口变更。

不带 Codex `client_version` 查询参数的 `/v1/models` 或 `/models` 请求仍保持 OpenAI 响应形状，其他客户端不受影响。Codex 0.165 及更早版本最多接受 1 MiB 的目录，响应体超限时它会静默沿用内置列表。对这些较早版本，网关只保留放得下的条目：先保留带服务层级的模型，再按 `model_list` 顺序保留其余模型。放不进剩余字节的条目会被直接跳过，排在其后更小的条目仍会保留，被跳过的条目会记录到日志。每个条目 20 到 75 KB，大约装得下 14 到 50 个模型。被排除的无层级模型仍可按名称使用，套用 Codex 的回退元数据。<SinceVersion v="1.111.0" /> Codex 0.166.0 及以后版本可接受任意大小的目录，并获得全部条目。

#### Codex 已知模型的上下文窗口 {#context-window}

<SinceVersion v="1.110.0" />

Codex 自带条目的模型（无论通过 `model_name` 还是 `litellm_params.model` 中的上游模型识别）默认沿用该条目的上下文窗口。`gpt-6.1-sol` 的条目为 272K，`/status` 显示其中的 95%，即 `258K`，即使该名称下的每个部署都支持 900K 以上也是如此。要让 Codex 获得更大的窗口，需要在模型组的每个部署上设置 `model_info.max_input_tokens`：

```yaml title="config.yaml" keep-model-ids
model_list:
  - model_name: gpt-6.1-sol
    litellm_params:
      model: openai/gpt-6.1-sol
      api_key: os.environ/OPENAI_API_KEY
    model_info:
      max_input_tokens: 922000
  - model_name: gpt-6.1-sol
    litellm_params:
      model: bedrock/us.openai.gpt-6.1-sol
      aws_region_name: us-east-1
    model_info:
      max_input_tokens: 922000
```

之后目录会给该模型取组内所有部署中最小的 `max_input_tokens`（因为请求可能路由到其中任何一个），且不超过 Codex 允许该模型达到的上限——即 Codex 自带条目中的 `max_context_window`。对 `gpt-6.1-sol` 来说该上限是 872K，因此上面的配置会得到 `context_window` 为 872000，`/status` 显示 `828K`：

```text
  Model:               GPT-6.1-Sol (reasoning low)
  Context window:      100% left (12.2K used / 828K)
```

没有 `max_input_tokens` 的部署按 Codex 自带窗口计，所以只给组内部分部署设上限，结果只能是缩小窗口而不是放大。整组都没有设置时，就原样保留 Codex 的自带条目。只有调用密钥所属团队可路由到的部署才参与计算，因此两个团队对同一模型可能看到不同的窗口。`my-coding-model` 这类由 `openai/gpt-6.1-sol` 支撑的别名同样适用这些规则。上游匹配取该密钥可路由到的第一个部署。像 `bedrock/us.openai.gpt-6.1-sol` 这样的 Bedrock id 没有 Codex 条目，所以首个部署在 Bedrock 上的别名会得到前述的回退元数据：没有推理力度选项，也没有 872K 上限，窗口取组内最大的上限值。于是 Bedrock 上 922000、OpenAI 上 500000 时，Codex 得到 922000，比 OpenAI 部署所能承受的还大。请把 `openai/` 部署放在前面，或者把模型组直接命名为 `gpt-6.1-sol`。

如果部署保存的 `model_info` 带有成本映射的 `key`，那么与当前成本映射取值相等的上限会被视为未设置，因为网关无法区分它和成本映射的副本。v1.102 之前保存的行都带 `key`；通过 `/model/new` 添加、请求体照抄某次 `/model/info` 响应的部署也会带 `key`。这样的 `gpt-6.1-sol` 部署即使设了 `max_input_tokens: 922000`，窗口也仍是 272k。要让这个上限生效，需要删除该部署并在 `model_info` 中不带 `key` 重新添加。从更旧的成本映射或其他部署复制来的上限仍然有效，所以升级前应检查数据库中 `LiteLLM_ProxyModelTable` 的 `model_info` 列，看有没有并非有意设置的 `max_input_tokens`。`/model/info` 看不出这一点，因为它会为每个未设置的部署补一个值。

更大的窗口可能更贵。请求中的提示词一旦超过 272K tokens，`gpt-6.1-sol` 会按成本映射中更高的 `_above_272k_tokens` 费率对该请求的每个 token 计费（输入、缓存输入与输出），所以会话超过 272K 之后的每一轮都会更贵。只要网关运行 v1.110.0 {/* keep-version-note */} 或更高版本，在 Codex 已知模型上设置了 `max_input_tokens` 的配置就会改变 Codex 的窗口。更大的窗口只适用于通过 `model_catalog_url` 读取目录的 Codex。用户在 `config.toml` 里自己设置的 `model_context_window` 会覆盖目录值，但不超过条目的 `max_context_window`，所以 `model_context_window = 600000` 会让 `/status` 显示 `570K`，无论网关设置了什么上限（包括更小的上限）。[`lite codex`](../management_cli.md#%E9%80%9A%E8%BF%87%E4%BB%A3%E7%90%86%E8%BF%90%E8%A1%8C%E7%BC%96%E7%A8%8B%E6%99%BA%E8%83%BD%E4%BD%93) 写入的是自己的目录，绝不会以这种方式抬高 Codex 的窗口，因此 `gpt-6.1-sol` 的 `/status` 仍是 `258K`。

想看网关给每个模型发了什么，带上密钥读取目录即可：

```bash
curl -s -H "Authorization: Bearer $LITELLM_API_KEY" \
  "http://localhost:4000/v1/models?client_version=0.166.0" \
  | jq -c '.models[] | {slug, context_window, max_context_window}'
```

#### `lite codex` 下的模型与服务层级 {#lite-codex}

<SinceVersion v="1.112.0" />

[`lite codex`](../management_cli.md#%E9%80%9A%E8%BF%87%E4%BB%A3%E7%90%86%E8%BF%90%E8%A1%8C%E7%BC%96%E7%A8%8B%E6%99%BA%E8%83%BD%E4%BD%93) 不使用 `model_catalog_url`。每次启动时，它都会把网关的对话模型写入 `$CODEX_HOME/litellm-models.json`（默认 `~/.codex/litellm-models.json`），并通过 `-c model_catalog_json=...` 让 Codex 指向该文件（这会替换 Codex 平时获取的目录）。已安装的 Codex 认识的模型会保留该 Codex 条目。部署上设置了 `model_info.display_name` 或 `model_info.service_tiers` 的模型，会从网关为你的密钥提供的目录中取得该名称与这些层级；密钥或团队别名同样如此：

```yaml title="config.yaml" keep-model-ids
model_list:
  - model_name: gpt-6.1-sol-fast
    litellm_params:
      model: openai/gpt-6.1-sol
      api_key: os.environ/OPENAI_API_KEY
      service_tier: priority
    model_info:
      mode: responses
      display_name: GPT-6.1 Sol Fast
      service_tiers: ["priority"]
```

在这份配置下，`lite codex` 会在 `/model` 中列出 `GPT-6.1 Sol Fast` 并为它提供 `/fast`。更早版本的 `lite codex` 只会写入文件，不带网关的显示名称与服务层级。

网关必须运行 v1.106.0 {/* keep-version-note */} 或更高版本，因为正是该版本开始支持 Codex 目录格式。网关过旧时，`lite codex` 会打印 `litellm: Codex keeps its own display names and service tiers`，写入的文件也不带显示名称与服务层级。

## 通过 LiteLLM SSO 登录

参见 [Codex CLI SSO 指南](https://docs.litellm.ai/docs/proxy/client_setup/codex_cli_sso)，用 `lite auth print-token` 进行认证，而不是长期持有虚拟密钥。

## 自定义别名的模型元数据

Codex 会在内置目录里查找所选模型名，以确定上下文窗口、推理等级和工具支持。Codex 不认识的 LiteLLM `model_name`（比如自定义别名）仍能正常工作，但 Codex 会记录 `Unknown model <name> is used. This will use fallback model metadata.`，并按通用默认值运行。

运行 `codex debug models` 可以打印内置目录。把你的别名所路由到的那个模型的条目复制出来，将其 `slug` 改为 LiteLLM 的 `model_name`，然后保存成 `{"models": [ ... ]}` 的形式。在 `~/.codex/config.toml` 中，`model_catalog_json` 要放在第一个 TOML 表之前：

```toml title="~/.codex/config.toml"
model = "my-gpt-alias"
model_provider = "litellm"
model_catalog_json = "/absolute/path/to/litellm-models.json"
```

复制的条目要保留 `base_instructions`。既没有 `base_instructions` 也没有 `model_messages.instructions_template` 的条目，Codex 会拒绝加载；解析错误以 `Error: failed to parse model_catalog_json path` 开头，并指出该模型缺少这两个字段。

这份文件会整体替换内置目录。实测中，Codex 对不在文件里的内部模型记录了回退警告，所以请保留内置条目并加入你的别名，确保 Codex 会用到的每个模型名都在文件里。

目录条目来自已安装的 Codex 版本，升级 Codex 后请重新生成该文件。[OpenAI 的网关指南](https://learn.chatgpt.com/docs/enterprise/connect-to-a-gateway)同样提到，自定义别名需要配套的目录元数据。

## MCP 设置

在同一个 `~/.codex/config.toml` 中，把 LiteLLM MCP 网关注册为 streamable HTTP 服务器。Codex 从环境变量而不是文件里读取 Bearer 令牌，所以直接复用你为模型提供商导出的那个变量即可：

```toml title="~/.codex/config.toml"
[mcp_servers.litellm]
url = "http://localhost:4000/my_mcp_server/mcp"
bearer_token_env_var = "LITELLM_API_KEY"
```

`my_mcp_server` 必须与网关配置中 `mcp_servers:` 下的某个键一致，且该密钥要有访问这个服务器的权限（参见[概览](./overview.md#%E5%A4%84%E5%A4%84%E5%A4%8D%E7%94%A8%E7%9A%84%E5%87%A0%E4%B8%AA%E5%80%BC)）。Codex 以 `Authorization: Bearer <key>` 的形式发送密钥，网关接受这种形式。启动 `codex` 并运行 `/mcp`：服务器会显示为 `connected` 并附上工具数量，`/mcp verbose` 会列出以服务器名为前缀的工具（如 `my_mcp_server-read_wiki_structure`）以及 `Auth: Bearer token`。

<Image img={require('../../../img/client_setup/codex_cli_mcp.png')} />

在服务器块里直接写 `bearer_token = "..."`，在当前版本的 Codex 上会报 `bearer_token is not supported for streamable_http`；请改用 `bearer_token_env_var`。如果服务器完全没有出现，说明你的 Codex 版本较旧：除非在 `[features]` 下设置 `experimental_use_rmcp_client = true`，否则它会忽略远程 MCP 服务器；更好的办法是升级 Codex。

如果 LiteLLM 服务器是对接带 OAuth 的上游提供商的前端，请运行 `codex mcp login litellm` 完成授权流程，而不是设置静态令牌；参见 [MCP OAuth](../../mcp_oauth.md)。

## 故障排查

连接被拒绝说明网关在所设的 `base_url` 上不可达；检查主机、端口和 `/v1` 后缀。网关返回 401 说明启动 `codex` 的 shell 里没有导出 `LITELLM_API_KEY`，或者密钥已失效。`Invalid model name passed in` 说明 `model` 与网关配置里的任何 `model_name` 都不匹配；应使用你自己的名称，而不是上游提供商的。如果请求始终不出现在管理界面里，说明你还在用默认提供商，请确认文件顶层设置了 `model_provider = "litellm"`。如果完成[第 4 步](#model-catalog-and-service-tiers)后 `/model` 选择器仍只显示 Codex 内置模型，可能是提供商块缺少 `model_catalog_url`、`api_key_model_discovery` 特性未开启，或者网关版本尚无 Codex 目录支持；带上密钥 `curl` 一下 `<LITELLM_PROXY_BASE_URL>/v1/models?client_version=0.159.3` 就能看出问题出在哪一侧，因为支持目录的网关会返回顶层 `models` 键而不是 `data`。

## 后续步骤

[ChatGPT Desktop 中的 Codex](./codex_chatgpt_desktop.md) 用的也是这份配置文件。另见 [LiteLLM 虚拟密钥](../virtual_keys.md)和 [MCP 网关参考](../../mcp.md)。
