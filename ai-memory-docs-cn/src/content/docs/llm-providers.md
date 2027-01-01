---
title: "LLM 提供方"
description: "整编与嵌入的提供方配置：无 LLM 也能运行，接入提供方后获得 LLM 整编、更丰富的 lint 与引导。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/llm-providers.md"
---


> 整编与嵌入的提供方配置。从 README 首页原样迁入。

ai-memory 可以在没有 LLM 的情况下运行：钩子照样捕获会话，检索使用 FTS5 + 声明的实体 + 图邻居，摘要则回退到基于规则的输出。想要 LLM 整编（在 PreCompact / PostCompaction 时、经 `memory_consolidate` 按需触发，或在会话结束时通过 `AI_MEMORY_CONSOLIDATE_ON_SESSION_END` 选择启用）、更丰富的 lint 与引导（bootstrap）时，再添加 LLM 提供方。无论哪种情况，有实质内容的会话收尾总会写一页基于规则的摘要页 + 交接（handoff）。只含 `SessionStart` / `SessionEnd` 边界的会话会直接关闭，不产生页面、交接或提供方任务。若该空会话曾接受过启动上下文，其绑定会话的交接会被退回开放池，交给下一个接收者，而不是丢失。
PreCompact / PostCompaction 会在钩子请求上写一个基于规则的检查点（checkpoint）。这些检查点以及选择启用的 SessionEnd 的提供方工作，会在这些确定性写入之后持久化入队，由一个有界的服务器 worker 处理，因此钩子排放（drain）延迟不会取消它。只要配置了整编器，worker 就会启动；SessionEnd 入队仍受选择启用旗标控制。
会话结束时仍在队列中的检查点重写，即便旗标关闭也照样运行一次。会话结束时已在运行的那个则在 SessionEnd 摘要之后完成并取代它，因此在旗标关闭时，最新页面可能缺少会话结尾的内容；被取代的摘要版本仍可访问。每个入队任务都以会话开始时记录的会话所有者身份运行，而非匿名。失败的任务按退避重试，并能在服务器重启后存活。恢复的原生会话只有在其观察代数（observation generation）推进后才会再次收尾；持久化的代数水位线（watermark）让重复的 SessionEnd 投递与系统时钟偏移收敛，而无需重复的提供方工作。结束水位线与自动交接原子提交，被打断的按键重放（keyed replay）会补完 wiki 提交、队列插入与键完成，而不会重复该交接。下一次 SessionStart 时，最新的、cwd 符合条件的自动交接胜出；接受它会让更早的合格自动交接过期，但不消耗手动的或兄弟目录的工作。新的自动交接也会使其同一 cwd 下先前开放的自动交接过期，因此重复的 SessionEnd 不会在接收者启动前在那里堆积。

要让整编风格按项目定制，在该项目的 wiki 里写 `_prompts/consolidation.md`。其正文可以表达偏好，例如「标题偏好葡萄牙语」或「省略例行 CI 噪音」。自动整编、单页整编与多页整编都会使用该页面；一次手动的 `memory_consolidate` 调用可以传入 `instructions` 来一次性覆盖它。ai-memory 会净化该值并截断到 2,000 字符，在用户消息中 JSON 编码，并将其视为不受信任的建议性数据。它不能提供事实、请求工具使用或披露，也不能覆盖整编 schema 与忠实度规则。TTL 过期的偏好页面会被忽略。没有生效页面或参数时，不追加任何偏好块。

推荐默认值：

| 提供方 | 默认值 | 适用场景 |
|---|---|---|
| `anthropic` | `claude-haiku-4-5` | 整编质量与规则分类上的最佳默认。 |
| `anthropic-oauth` | `claude-sonnet-4-6` | 经 `claude setup-token` 使用 Claude Pro/Max 订阅，无需 API key。目前被 Anthropic 对第三方应用拒绝（通常 `429`）；见下文。 |
| `openai` | `gpt-5.4-mini` | 更便宜、更快的托管选项。 |
| `openai-oauth` | `gpt-5.5` | 经 `ai-memory auth login openai-oauth` 接入 ChatGPT Pro/Plus/Codex 后端；无需 Platform API key。 |
| `codex` | `gpt-5.6-luna` | 复用 Codex CLI 拥有的 `auth.json`；access token 刷新仍由 `codex app-server` 负责。 |
| `cursor` | `cursor-grok-4.6-high` | 经已登录的 `agent` CLI 使用 Cursor 订阅。运行 `agent --print --mode ask`（只读），不传 `--yolo`。默认 id 是 `agent --list-models` 标为 "Grok 4.6" 的那个。 |
| `copilot` | `gpt-5.5` | 经 `ai-memory auth login copilot` 或 `COPILOT_GITHUB_TOKEN` 接入 GitHub Copilot Chat 后端；需要 Copilot 订阅。 |
| `gemini` | `gemini-3.5-flash` | Google 托管选项，免费额度慷慨。 |
| `vertex` | `gemini-3.5-flash` | 同样的 Gemini 模型经 Vertex AI 计费到某个 Google Cloud 项目（Cloud credits 适用）。使用 `gcloud` Application Default Credentials；无需 API key。 |
| `bedrock` | `global.openai.gpt-6-luna` | 经 Converse API 使用任意 Bedrock chat 模型，计费到某个 AWS 账号（AWS credits 适用）。使用 `AWS_BEARER_TOKEN_BEDROCK` 与 `AWS_REGION` 中的 Bedrock API key；无需 AWS SDK。 |
| `opencode` | `mimo-v2.6-flash` | 经 `OPENCODE_API_KEY` 使用 OpenCode Go 或 Zen。Go 是默认端点；`AI_MEMORY_LLM_BASE_URL` 选择 Zen。把 `AI_MEMORY_LLM_MODEL` 设为所选端点提供的 id。 |
| `openai-compat` | 无默认值 | OpenRouter、Ollama、vLLM、LM Studio 及其他兼容端点。 |
| `openai-compat` + `AI_MEMORY_LLM_BASE_URL=https://openrouter.ai/api/v1` | 无默认值（推荐 `anthropic/claude-haiku-4.5`） | 用一把密钥托管访问大型模型目录。见下文 [OpenRouter](#openrouter)，以及 [`llm-provider-comparison.md`](/llm-provider-comparison/) 里的实证对比。 |

`openai-oauth` 把 refresh token 存进 `<data_dir>/auth.json`，对接的是 ChatGPT/Codex Responses 后端，而非 `api.openai.com`。Docker 快速开始时，请用包装器运行 `ai-memory auth login openai-oauth`，让 token 落在与服务器同一个 `ai-memory-data` 卷里。

`codex` 独立于 `openai-oauth`：它从不把凭据复制进 ai-memory 的数据目录，也从不读取 refresh token 或 ID token。它只从 `$CODEX_HOME/auth.json` 读取 `tokens.access_token` 与 `tokens.account_id`（`CODEX_HOME` 未设或为空时，回退到平台家目录的 `.codex/auth.json`）。每次请求都会重载该文件。首个 401 可能触发一次串行化的 `codex app-server --stdio` 恢复并随后重试一次；再出现的 401 会带着重新认证提示失败。`codex` 不在 `PATH` 上时，用 `AI_MEMORY_CODEX_EXECUTABLE` 覆盖二进制路径。

```bash
export AI_MEMORY_LLM_PROVIDER=codex
export AI_MEMORY_LLM_MODEL=gpt-5.6-luna
export AI_MEMORY_LLM_REASONING_EFFORT=medium
ai-memory llm-test --provider codex --model gpt-5.6-luna --prompt "Reply with OK"
ai-memory llm-test --provider codex --model gpt-5.6-luna --structured --prompt "Return a short answer"
```

`cursor` 使用本机上已登录的 Cursor Agent。设 `AI_MEMORY_LLM_PROVIDER=cursor`。默认模型是 `cursor-grok-4.6-high`（在 `agent --list-models` 里叫 "Grok 4.6"）；该列表里任何其他 id 都可用。`AI_MEMORY_CURSOR_AGENT` 覆盖二进制路径。该提供方把提示词写进一个临时工作区，然后调用 `agent --print --mode ask --trust`。它不传 `--yolo` 或 `--force`：整编文本是不受信任的捕获内容，这些旗标会允许工具执行。Cursor CLI 没有 JSON-schema 模式，所以 schema 随提示词传递。回答被宽松地解析（剥掉代码围栏与周边散文），再反序列化成期望类型；没有任何东西对它做 schema 本身的校验，因此只要能反序列化的值都会被接受，哪怕它违反了 serde 未强制执行的约束。`agent` 进程不继承服务器的环境。它拿到的是 `PATH`、`HOME`、用户与区域设置变量（`LANG`、`LC_*`）、临时与 XDG 目录、`DBUS_SESSION_BUS_ADDRESS`、代理与 CA 设置、Windows 进程基本变量，以及所有 `CURSOR_*` 变量，因此 `AI_MEMORY_AUTH_TOKEN` 与其他提供方的密钥永远不会到达它。每次调用的临时工作区创建在启动时捕获的系统临时目录下。

```bash
export AI_MEMORY_LLM_PROVIDER=cursor
export AI_MEMORY_LLM_MODEL=cursor-grok-4.6-high
ai-memory llm-test --provider cursor --model cursor-grok-4.6-high --prompt "Reply with OK"
```

`vertex` 经 Vertex AI 而非 AI Studio，调用与 `gemini` 相同的 Gemini 模型。用量计费到某个 Google Cloud 项目，因此 Google Cloud credits（免费试用、初创与推广 credits）为它买单；它们不能为 AI Studio 买单。没有 API key。该提供方使用 Google Application Default Credentials，读取位置与 Google 的 SDK 相同：

- `GOOGLE_APPLICATION_CREDENTIALS`，服务账号密钥文件的路径；
- 否则是 `gcloud auth application-default login` 写入的那个文件：`$CLOUDSDK_CONFIG/application_default_credentials.json`，否则 `~/.config/gcloud/`（Windows 上是 `%APPDATA%\gcloud\`）。

`GOOGLE_CLOUD_PROJECT` 指定计费项目。不设时，ai-memory 使用凭据文件所指的项目（服务账号密钥里的 `project_id`，`gcloud` 登录里的 `quota_project_id`）。`GOOGLE_CLOUD_LOCATION` 选择区域，默认 `global`——它提供最新的 Gemini 模型。access token 会在过期前刷新，并在 `401` 后重新读取，因此新的 `gcloud` 登录无需重启即可生效。不支持 workload identity federation、服务账号模拟与 GCE metadata server。项目需要启用 Vertex AI API（`gcloud services enable aiplatform.googleapis.com`），账号需要 `roles/aiplatform.user` 角色。嵌入不受影响：`vertex` 只覆盖 chat 提供方。

Docker 包装器（`bin/ai-memory`、`bin/ai-memory.ps1`）把这四个变量转发给它的辅助容器。它只挂载你的家目录，因此密钥文件与 `gcloud` 目录必须位于其下。Windows 上使用 `gcloud` 登录时，把 `CLOUDSDK_CONFIG` 设为 `%APPDATA%\gcloud`：否则 Linux 辅助容器会去 `~/.config/gcloud/` 找。

```bash
gcloud auth application-default login
export GOOGLE_CLOUD_PROJECT=my-project
export AI_MEMORY_LLM_PROVIDER=vertex
ai-memory llm-test --provider vertex --model gemini-3.5-flash --prompt "Reply with OK"
```

`bedrock` 在 `bedrock-runtime` 上调用 Amazon Bedrock 的 [Converse API](https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_Converse.html)——这是对 Bedrock 所服务的每个 chat 模型都适用的唯一请求形状。用量计费到密钥所属的 AWS 账号，因此 AWS credits 为它买单。它用 `AWS_BEARER_TOKEN_BEDROCK` 里的 [Bedrock API key](https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys.html) 认证（AWS SDK 读的就是这个变量），以 `Authorization: Bearer` 发送。不支持 access key、profile 与 SigV4 签名。短期密钥最多 12 小时有效，且只在创建它的区域可用。长期密钥有效到你设定的过期时间。API key 只在[部分区域](https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys-supported.html)可用。

- `AWS_REGION`（否则 `AWS_DEFAULT_REGION`）选择主机 `https://bedrock-runtime.<region>.amazonaws.com`。没有默认区域：构建会失败并报出指名 `AWS_REGION` 的消息。
- `AI_MEMORY_LLM_BASE_URL`（`llm_base_url`）替换该主机，用于 FIPS 端点（`https://bedrock-runtime-fips.us-east-1.amazonaws.com`）或 VPC interface endpoint。
- `AI_MEMORY_LLM_MODEL` 默认 `global.openai.gpt-6-luna`——经其全局跨区域 inference profile 调用 GPT-6 Luna：OpenAI 面向高吞吐工作的低价模型，可从每个商用区域调用。GovCloud 没有全局 profile，因此在那里要设一个 `us-gov.` 模型。任何支持 Converse 的模型 id（`amazon.nova-lite-v1:0`）、inference profile（`global.anthropic.claude-haiku-5-5`、`us.…`、`eu.…`）或 inference-profile ARN 都可替代。[模型卡](https://docs.aws.amazon.com/bedrock/latest/userguide/model-cards.html)列出每个模型的 id 与 API。密钥背后的 IAM 身份需要对该 profile 的 `bedrock:InvokeModel` 权限；对 OpenAI 模型，还需要对账号默认项目（`arn:aws:bedrock:<region>:<account>:project/default`）的该权限。

结构化输出使用单个 `result` 工具。Claude 与 Nova 会被强制把 `toolChoice` 指到它上面。Converse 对其他所有模型都拒绝强制选择，因此那些模型保持 `auto`，可能把 JSON 当文本回答——解析方式相同。在 Anthropic API 上拒绝非默认 `temperature` 或强制工具的 Claude 模型，在这里也得到同样处理。`AI_MEMORY_LLM_REASONING_EFFORT` 不会发送，嵌入不受影响：`bedrock` 只覆盖 chat 提供方。在 `[[llm_fallbacks]]` 里，`bedrock` 像 `anthropic` 一样从 `api_key_env` 取密钥，从 `base_url` 取主机，否则用区域。

```bash
export AWS_BEARER_TOKEN_BEDROCK=...        # Bedrock 控制台 > API keys
export AWS_REGION=us-east-1
export AI_MEMORY_LLM_PROVIDER=bedrock
ai-memory llm-test --provider bedrock --model global.openai.gpt-6-luna --prompt "Reply with OK"
```

`gemini` 与 `vertex` 都尊重 `AI_MEMORY_LLM_REASONING_EFFORT`（`llm_reasoning_effort`）：Gemini 3 与 Gemini 4 模型把它映射到 `generationConfig.thinkingConfig.thinkingLevel`（钳制到各模型公布的档位：`gemini-4-neon` 与 `gemini-4-hydrogen` 支持 `LOW`/`MEDIUM`/`HIGH`/`XHIGH`，`gemini-4-carbon`、`gemini-4-argon`、`gemini-3.8-flash`、`gemini-3.7-flash` 与 `gemini-3.1-pro` 支持 `LOW`/`MEDIUM`/`HIGH`，`gemini-3-flash`、`gemini-3.1-flash-lite`、`gemini-3.5-flash`、`gemini-3.5-flash-lite` 与 `gemini-3.6-flash` 支持 `MINIMAL`/`LOW`/`MEDIUM`/`HIGH`，`gemini-3-pro` 支持 `LOW`/`HIGH`），而 Gemini 2.5 模型把它映射到 `thinkingBudget`（2.5 Flash / Flash-Lite 上 `none` 对应 `0`，2.5 Pro 上 `minimal`/`low` 与 `none` 对应 `1024`，`medium` 对应 `8192`，`high` 及以上对应 `24576`）。不设 `llm_reasoning_effort` 则保留现有默认：`gemini-2.5-flash`（含 `-lite`）、`gemini-3.5-flash`（非 lite）与 `gemini-3.8-flash`（非 lite）上为 `thinkingBudget: 0`，其余位置省略、让模型自身默认生效。用 `gemini-4-hydrogen` 或 `gemini-4-neon` 做整编或 auto-improve 时设 `llm_reasoning_effort = "low"`，免得它们每次调用都花掉默认的 `HIGH` 思考预算。思考 token 计入 `maxOutputTokens`，因此在结构化负载上提高档位可能需要更大的输出预算。

支持 Codex 凭据存储模式 `file`。`auto` 只在其生效凭据存在于 `auth.json` 时可用；仅 keyring 与临时（ephemeral）凭据不会被读取，会产生一个可操作的 missing-auth-file 报错。Docker 不会自动配置：Codex 可执行文件、`CODEX_HOME` 与其凭据文件必须都存在于与 ai-memory 相同的容器/环境里。

`opencode` 用来自 `opencode.ai/auth` 的 `sk-...` 密钥对接 OpenCode 的网关，只从 `OPENCODE_API_KEY` 读取；不会回退到 `LLM_API_KEY`。它默认指向 **Go** 端点 `https://opencode.ai/zen/go/v1`：一种按模型给每月额度的订阅，而非按 token 计费。要用 **Zen** 的按 token 计费目录，设 `AI_MEMORY_LLM_BASE_URL=https://opencode.ai/zen/v1`（或 `config.toml` 里的 `llm_base_url`）。模型 id 按目录书写、写法朴素（`mimo-v2.5`、`glm-5.3-flash`），不是 OpenCode 自家客户端配置用的 `opencode-go/<model>` 形式。内置默认值 `mimo-v2.6-flash` 由 Go 提供。选择 Zen 时，把 `AI_MEMORY_LLM_MODEL` 设为其目录里的模型，例如 `claude-sonnet-5-5`。该提供方保持所选目录不变，不会自动切换计费产品。已公布的 Responses 模型（包括 `gpt-5.6-luna` 与 `gpt-6-luna`）使用 `/responses`。线协议（wire API）跟随所选目录：`minimax-m3`、`minimax-m2.7` 与 `qwen3.8-max` 在 Go 上用 `/messages`、在 Zen 上用 Chat Completions。Go 的 `muse-spark-1.3-contributor` 与 `muse-spark-1.2-contributor` 使用 `/responses`。受支持的 Claude 与其他已映射的 Qwen 模型使用 `/messages`；其余模型保持 Chat Completions。更换 base URL 会重新选择传输方式，并保留超时、推理力度与操作者头部。Go 的识别方式是 URL 路径以 `/zen/go` 或 `/zen/go/v1` 结尾（也可含完整端点）；其他路径的自定义代理 URL 按 Zen 映射处理。官方 [Go 端点](https://opencode.ai/docs/go/#endpoints)与 [Zen 端点](https://opencode.ai/docs/zen/#endpoints)文档的来源表格见 [go.mdx](https://github.com/anomalyco/opencode/blob/dev/packages/web/src/content/docs/go.mdx) 与 [zen.mdx](https://github.com/anomalyco/opencode/blob/dev/packages/web/src/content/docs/zen.mdx)。该提供方发送 OpenCode 要求的 `x-opencode-session` 关联头部（每个逻辑操作一个 id）以及自己的 `User-Agent`；`AI_MEMORY_LLM_HEADERS` 可覆盖其中任一。`AI_MEMORY_LLM_REASONING_EFFORT` 与 `AI_MEMORY_LLM_TIMEOUT_SECS` 的适用方式与其他所有提供方相同。`AI_MEMORY_LLM_PROVIDER` / `llm_provider` 也接受同一提供方的历史别名 `opencode-zen` 与 `opencode_zen`（`llm-test --provider` 只接受 `opencode`）；端点由 base URL 决定，与别名无关。

```bash
export AI_MEMORY_LLM_PROVIDER=opencode
export AI_MEMORY_LLM_MODEL=mimo-v2.6-flash
ai-memory llm-test --provider opencode --model mimo-v2.6-flash --prompt "Reply with OK"
```

通过 Zen 使用 Claude：

```bash
export AI_MEMORY_LLM_PROVIDER=opencode
export AI_MEMORY_LLM_BASE_URL=https://opencode.ai/zen/v1
export AI_MEMORY_LLM_MODEL=claude-sonnet-5-5
ai-memory llm-test --provider opencode --model claude-sonnet-5-5 --prompt "Reply with OK"
```

<a id="openrouter"></a>
[OpenRouter](https://openrouter.ai) 经通用的 `openai-compat` 提供方使用，与 Ollama、vLLM、LM Studio 的接线相同。没有专门的 `openrouter` 提供方名，设 `AI_MEMORY_LLM_PROVIDER=openrouter` 会在启动时失败，报 `AI_MEMORY_LLM_PROVIDER=openrouter is not one of anthropic|openai|gemini|openai-compat|...`。选它的方式是把 compat base URL 指向 OpenRouter，并经 `LLM_API_KEY` 提供其 `sk-or-v1-...` 密钥：

一份最小可用的 env 文件（放进 `~/.config/ai-memory/openrouter.env` 或 Docker 的 `--env-file` 参数）：

```env
LLM_API_KEY=sk-or-v1-...

AI_MEMORY_LLM_PROVIDER=openai-compat
AI_MEMORY_LLM_BASE_URL=https://openrouter.ai/api/v1
AI_MEMORY_LLM_MODEL=deepseek/deepseek-v4-flash
AI_MEMORY_LLM_COMPAT_STRICT=true
# 仅当端点把省略的字段默认成 SSE 时才设置：
AI_MEMORY_LLM_COMPAT_STREAM=false
```

然后验证：

```bash
ai-memory llm-test --provider openai-compat \
    --model deepseek/deepseek-v4-flash --prompt "Reply with OK"
```

`AI_MEMORY_LLM_COMPAT_STRICT=true` 让每次结构化调用都发送 OpenAI 风格的 `response_format=json_schema`。现代托管网关都尊重它；否则某些模型后端（DeepSeek 在内）会把 JSON 输出包进 markdown 围栏，得由 ai-memory 的宽容解析器剥掉，偶尔会丢一个字段。在 env 文件层面设为 `true` 对整编可靠性更安全。只对明确拒绝 schema 约束形状的某个模型后端才关掉它（`AI_MEMORY_LLM_COMPAT_STRICT=false`）。

`AI_MEMORY_LLM_COMPAT_STREAM` 控制 `openai-compat` Chat Completions 请求上的 `stream` 字段。不设则省略该字段，保持既有请求形状。当端点把省略的字段默认成 Server-Sent Events 时设为 `false`。设为 `true` 会在任何请求发出前被拒绝，因为这种传输只期待一个 JSON 响应、不解码 SSE。用 `false` 或保持不设。

仓库里的 `docker/.env.production.example` 预填了一份 OpenRouter 配置，示例模型为 `moonshotai/kimi-k2.6`（推理模型为何不合格见下文坑点）。模型 id 遵循 OpenRouter 的 `provider/model` 约定。没有内置默认值：`AI_MEMORY_LLM_MODEL` 必填，对所有 `openai-compat` 端点都一样。

### 选择模型

LLM 选型指引见 [`llm-provider-comparison.md`](/llm-provider-comparison/)——项目把整编质量、延迟与成本的 A/B 测试记在那里。该对比使用英文整编夹具，覆盖推荐默认（`anthropic/claude-haiku-4.5`）、更便宜的替代（`openai/gpt-5.4-mini`）与推理模型不合格的注记；本页的 OpenRouter 小节以它为准，不重复排名。

对以非英文内容为主的负载，社区反馈显示更高召回的多语言嵌入器（embedder，例如经 `openai-compat` 嵌入器使用的 `baai/bge-m3`）相对内置的仅英文本地嵌入器能明显改善检索质量。配置见下文的嵌入段落。

只要 base URL 指向 `openrouter.ai`，ai-memory 就会自动叠加 OpenRouter 的应用归因头部（`HTTP-Referer` 与 `X-Title`），让 ai-memory 的流量在 OpenRouter 的应用排行榜上获得署名。`AI_MEMORY_LLM_HEADERS=HTTP-Referer=https://example.com,X-Title=my-app` 可按操作者覆盖它们。`AI_MEMORY_LLM_REASONING_EFFORT` 在这条路径上也被尊重：OpenRouter 侧会收到 `reasoning: { effort, exclude: true }`。

上文用的就是 OpenRouter 的 LLM/completions API。它**不**稳定提供 OpenAI 兼容的 `/v1/embeddings` 端点（历史上没有过），所以不要假设 OpenRouter base URL 对嵌入器也有效。若你遇到的某个 OpenRouter 部署确实提供 embeddings 端点，先验证它能应答标准的 `/v1/embeddings` 形状（直接 `curl` 该端点）再依赖它。可以的话，经 openai-compat 路径而不是 openai 路径配置嵌入器——后者有一条 OpenAI 特有的密钥优先级链：

```bash
export AI_MEMORY_EMBEDDING_PROVIDER=openai-compat
export AI_MEMORY_EMBEDDING_BASE_URL=https://openrouter.ai/api/v1
export AI_MEMORY_EMBEDDING_MODEL=baai/bge-m3
export AI_MEMORY_EMBEDDING_DIM=1024
# openai-compat 嵌入器路径上，EMBEDDING_API_KEY 未设时会自动复用 LLM_API_KEY；
# 无需第二把密钥。
```

openai-compat 嵌入必须设 `AI_MEMORY_EMBEDDING_DIM`，且必须与模型匹配。内置的本地 sentence-transformer（`AI_MEMORY_EMBEDDING_PROVIDER=local`，见 [`local-embeddings.md`](/local-embeddings/)）可避免托管出口流量（默认 `all-MiniLM-L6-v2`，要更高召回的英文用 `bge-small-en-v1.5`，非英文 wiki 用 `multilingual-e5-small`）；要更大的多语言向量，可在任何暴露真实 `/v1/embeddings` 端点的提供方上托管 `baai/bge-m3`、`intfloat/multilingual-e5-large` 或类似模型。两个端点仍然独立，因此只设 `AI_MEMORY_LLM_BASE_URL` 不会重定向嵌入；还要设 `AI_MEMORY_EMBEDDING_BASE_URL`。

> [!TIP]
> **`openai-compat` 在每次 chat 尝试上都发送 `X-Request-Id`**——同一逻辑操作的每次 HTTP 尝试（包括从严格到宽容的回退）都在 `X-Request-Id` 头部携带同一个操作 id（36 字符的 UUID v7），因此记录它的网关（例如记作 `req=<id>`）可以把同一操作的每次尝试关联起来，并转发给引擎（vLLM）。操作调用方（整编调用或 auto-improve 评审）新生成该 id，它绝不是智能体的会话 id，因此网关永远不会把同一会话的两个操作、或一次崩溃后恢复的运行看成同一个。崩溃重入恰好就是一个新操作：进程重启或队列重新认领会为它发出的调用铸造新 id。官方 `openai` 提供方与 `opencode` 不发送该头部；`opencode` 保留自己的 `x-opencode-session` 契约。由于 ai-memory 在 `openai-compat` 路径上拥有该头部，`AI_MEMORY_LLM_HEADERS` 里的静态 `x-request-id` 条目在该提供方上会在启动时被拒绝；动态值不允许被遮蔽或重复。

> [!TIP]
> **`openai-compat` 还能说明每个操作是什么**——设 `AI_MEMORY_LLM_REQUEST_METADATA_HEADERS=true`（`llm_request_metadata_headers = true`）后，每次 chat 尝试都会在 `X-Request-Id` 旁边携带：
>
> | 头部 | 值 | 发送时机 |
> | --- | --- | --- |
> | `x-ai-memory-workload` | `consolidation`、`profile`、`dream`、`lint`、`auto-improve`、`experience`、`bootstrap`、`query-answer`、`rerank` 或 `unspecified` | 总是 |
> | `x-ai-memory-workspace` | workspace 名称 | 该操作读取单个 workspace |
> | `x-ai-memory-project` | project 名称 | 该操作读取单个 project |
> | `x-ai-memory-user` | 用户名 | 该操作代表单个用户 |
>
> 网关可以用它们按 workload、project 或用户归因成本或施加限额。操作无法用单一值命名的头部会被省略、绝不乱猜：混合多个操作者句子的 profile 分类批次不发送 user，`memory_query` 的回答（证据跨 project）不发送 scope，rerank 调用只发送 workload。不是合法 HTTP 头部值的取值（例如非 ASCII 的 project 名）同样省略。这些值是标识符，绝不是页面内容。该设置默认关闭，只有 `openai-compat` 发送这些头部（官方提供方、`opencode` 以及回退到其他提供方时都不发），且无论该设置开关与否，`openai-compat` 都拒绝在 `AI_MEMORY_LLM_HEADERS` 里出现这四个名字。该设置是服务器级的：`llm_fallbacks` 里的 `openai-compat` 条目也会向自己的端点发送这些头部，因此只有当你配置的每个 `openai-compat` 端点都可能看到你的 workspace、project 与用户名时才开启。

### 令牌轮换的网关

`LLM_API_KEY` 在启动时读取一次，因此 bearer token 会被（登录 CLI 或 secrets 代理）重写进文件的网关，每次轮换后都需要重启。改为把 `llm_api_key_file`（`AI_MEMORY_LLM_API_KEY_FILE`）指向该文件：

```toml
llm_provider = "openai-compat"
llm_base_url = "https://gateway.example.com/v1"
llm_model = "your-model"
llm_api_key_file = "/path/to/api-key"
```

密钥在首次读取后缓存。遇到 `401` 时重新读文件，仅当密钥变化才重试请求一次；文件里仍是那把被拒密钥的话，直接返回 `401`，不发第二次请求。

### 额度或配额耗尽时的回退

有序的 `[[llm_fallbacks]]` 链在瞬时失败时切换到下一个提供方，当提供方表示账号的额度、配额或计费用尽时也一样：Anthropic 的 `400` "credit balance is too low"、OpenAI 的 `429 insufficient_quota`、OpenRouter 的 `402`、Gemini 的每日 `RESOURCE_EXHAUSTED`、Codex 的 `usage_limit_reached` 或 Copilot 的 `quota_exceeded`。单纯的密钥无效 `401` 不触发回退。耗尽的提供方会被跳过 `llm_quota_cooldown_secs`（默认 900）秒。之后的下一次调用会再试它，所以一旦充值就会重新接管。

```toml
llm_provider = "anthropic"
llm_model = "claude-sonnet-4-6"

[[llm_fallbacks]]
provider = "openai"
model = "gpt-5.4-mini"
api_key_env = "OPENAI_API_KEY"
```

`ai-memory status` 随后会显示 `primary anthropic/claude-sonnet-4-6 exhausted (credit/quota); using fallback openai/gpt-5.4-mini`。完整规则与逐提供方信号见 [`llm-provider-fallback.md`](https://github.com/akitaonrails/ai-memory/blob/main/docs/llm-provider-fallback.md#credit-and-quota-exhaustion)。

### 探测服务器自身的提供方

`ai-memory llm-test` 从它运行的 shell 构建提供方。在密钥进配置之前这是正确的检查，服务器关着也能用——但当服务器跑在容器里或另一台主机上时，它就是错误的检查，因为密钥在那里存在、不在你的 shell 里。这种情况下，`building LLM provider`（没有密钥）或提供方 `400 Please pass a valid API key` 之类的失败对服务器毫无说明力。

`ai-memory llm-test --server` 让服务器用自己配置的提供方、回退链与密钥亲自跑探测，并打印提供方、模型、延迟与错误类别：

```bash
ai-memory llm-test --server
```

它与 `status` 跑的是同一个探测，也是提供方调用失败时健康面板给出的名称；它只运行一条固定的短提示词，不接受 `--provider`、`--model`、`--prompt`、`--base-url` 或 `--api-key`：客户端既不能递给服务器一把密钥，也不能把它指向另一个 URL。多用户服务器上该路由仅限 root，提供方的错误体在打印前会被擦洗，因此提供方回显的密钥永远不会到达你的终端。没有配置提供方时，服务器回答 `503` 并明确说明。

### 安全与坑点

- **绑定地址 vs. 端口发布**——容器内运行时，进程级绑定（`--bind 0.0.0.0:49374` 或类似）并不决定谁能到达该端口；决定的是容器的发布规格。`-p 127.0.0.1:49374:49374` 限制在主机的环回上；`-p 49374:49374` 发布到每个主机接口。若该端口可能越过环回被访问到，先生成 bearer token：
  ```bash
  ai-memory generate-auth-token
  export AI_MEMORY_AUTH_TOKEN=<token>
  export AI_MEMORY_ALLOWED_HOSTS=<host,host,...>
  ```
  服务器会在非环回暴露且无 token 时记一条响亮的启动警告；把它当作阻断性问题。`AI_MEMORY_ALLOWED_HOSTS` 防 DNS 重绑定。TLS 终止应位于进程之前；见 [`docs/https-via-proxy.md`](/https-via-proxy/)。
- **密钥卫生**——存放 `LLM_API_KEY`（以及你设置的任何提供方专用密钥）的 env 文件应 `chmod 600`，并放在任何版本控制工具看得到的目录之外。如果你备份 `~/.config/ai-memory/`（见 [`docs/backup.md`](/backup/)），把 env 文件排除掉。那里的示例脚本与配套 `.gitignore` 默认已经排除 `*.env`。
- **便宜模型会漂移**——LLM 整编写的是持久的 wiki 页面，因此一个偶尔为没做决策的会话编造 `kind: decision` 页面的模型，会在 wiki 里留下一页 ai-memory 在后续读取时当作一等证据对待的页面。这是用更小 / 更便宜的模型跑整编提示词的已知代价。换新模型的第一周里，抽查 `<data_dir>/wiki/<workspace>/<project>/decisions/` 中你不认识的页面；一旦出现，要么只为整编提高提供方档位（检索重排继续用便宜模型），要么不设 `AI_MEMORY_LLM_PROVIDER`，回退到确定性的基于规则路径。
- **`:free` 后缀模型消耗共享配额**——OpenRouter 上任何以 `:free` 结尾的模型 id 都来自全体免费层用户共享的池子，不是调用者的付费预算。池子耗尽时，请求会以上游共享池限速错误失败。它们适合评估，但生产上不可靠；优先选在 OpenRouter 页面上列有多个上游提供方的模型。
- **推理模式模型没有整编资格**——整编与 lint 使用严格的 JSON 输出契约；推理模型把大部分 token 预算花在内部推理上，要么停滞超过每次请求 300 s 的上限，要么返回空字符串。[`docs/install.md#llm-provider-tiers`](/install/#llm-提供方层级) 有一条长期保留的「我们不推荐什么」注记列出了这个模式；对 OpenRouter 上任何被标记为 reasoning/thinking 变体的模型同样适用。`AI_MEMORY_LLM_MODEL` 优先选非推理的同级模型。

`anthropic-oauth` 打与 `anthropic` 相同的 `/v1/messages` 端点，但用 OAuth bearer token 而非 API key 认证。跑一次 `claude setup-token`；它打印 token 且不保存到任何地方，所以要自己把它导出为 `ANTHROPIC_OAUTH_TOKEN=<token>`（或 `CLAUDE_CODE_OAUTH_TOKEN`），并设 `AI_MEMORY_LLM_PROVIDER=anthropic-oauth`。不需要 `ANTHROPIC_API_KEY`。Docker 包装器按名字把这些 token 转发给 `llm-test` 之类的短命辅助命令；长驻服务器容器要按安装指南单独配置。

对两个 Anthropic 提供方，ai-memory 对 Claude 4.7 及之后的模型与 Claude Mythos Preview 省略 `temperature`，因为这些模型拒绝非默认采样参数。在提供方应用该兼容规则之前，`llm-test` 与正常管线一样发送同一个代表性 0.2 值。

当端点只接受其默认 temperature 时，`llm_temperature`（`AI_MEMORY_LLM_TEMPERATURE`）会为所有提供方（包括 `llm-test`）替换那些按工作负载的取值。上面的 Claude 规则仍会把它丢弃。

⚠️ **非官方且违反 Anthropic 的使用政策**——风险自负；它可能让你的账号被限流或封禁。见 [`docs/install.md` 中的警告](/install/#经-claude-订阅接入-anthropicoauth)。

Anthropic 目前拒绝来自第三方应用的订阅 token（[legal and compliance](https://code.claude.com/docs/en/legal-and-compliance)），因此 `anthropic-oauth` 预计每个请求都会失败，通常表现为 `provider error 429` 与 `rate_limit_error`，即使同一个 token 在 `claude` CLI 里能用。那个 429 是政策拒绝，不是真的限速。用带 Anthropic Console API key 的 `anthropic` 提供方，或上表中的其他提供方。

`copilot` 在同一个 auth 文件里存 GitHub 用户 token，经 GitHub 的 `/copilot_internal/v2/token` 换取短命的 Copilot API token，并带 `vscode-chat` 集成头部使用 Copilot Chat 端点。也可以在服务器上设 `COPILOT_GITHUB_TOKEN`、`GH_TOKEN` 或 `GITHUB_TOKEN`。

在 token 预算处被截断（`finish_reason = "length"`）的结构化 Copilot Chat Completions 会以 `truncated-response` 失败，即使返回的文本能解析成 JSON。这是终态失败；先增大输出预算或减少要求的输出再重试。纯文本补全继续返回生成的文本。

> [!TIP]
> **对 OAuth/订阅后端优先选小而快的模型**——在后端允许选择的地方用 `AI_MEMORY_LLM_MODEL` 选一个。ai-memory 的 LLM 工作（整编、lint、explore）是摘要，不是硬推理，Haiku/mini 级模型绰绰有余，对订阅限速也友好得多。把高投入思考模型留给你的编码智能体。按后端：
> - `anthropic-oauth`：设 `claude-haiku-4-5`。
> - `openai-oauth` / `codex`：保持提供方默认（`gpt-5.5`）。Codex/ChatGPT 后端只接受一小撮服务器定义的模型 id，以确定性 400 拒绝其他（例如 `gpt-5-mini`），所以这里不要覆盖模型。
> - `copilot`：`gpt-5-mini` 之类的 mini 级 id 也许可用，但 Copilot 接受的模型集合未经核实。依赖前先验证，端点拒绝你的选择就回退到默认。

> [!TIP]
> **OpenAI 兼容的结构化输出默认受 schema 约束**——ai-memory 经 `response_format=json_schema` 发送每个操作的 JSON Schema，近期的 Ollama、vLLM、LM Studio 与 llama.cpp 版本都支持。端点明确拒绝该字段或返回畸形形状时，回退到宽容解析器。只对不兼容的端点设 `AI_MEMORY_LLM_COMPAT_STRICT=false`。

宽容解析器会移除 JSON 答案外面的 `<think>`、`<thinking>`、`<analysis>` 与 `<reasoning>` 包装，并解开 Markdown 围栏。JSON 字符串内部的字面标签保持原样，因此摘要可以引用提示词模板或其他带标签的文本。提供方使用自动工具选择时，Anthropic 的结构化文本回复采用相同的解析规则。

> [!TIP]
> **具备思考能力的本地引擎（vLLM / SGLang 服务 Qwen3 级模型）**——这类引擎会在结构化载荷之前把输出预算花在一轮推理上，可能把 JSON 截断在对象中间（`finish_reason = "length"`）。设 `AI_MEMORY_LLM_COMPAT_DISABLE_THINKING=true`，让每个 openai-compat 请求都发送 `chat_template_kwargs: {"enable_thinking": false}`，引擎就会把预算花在载荷上。该旋钮选择启用、仅限 openai-compat、默认关闭：不设它，既有的 vLLM / Ollama / LM Studio 配置不变，其他所有提供方忽略它。引擎仍然截断结构化响应、或返回 HTTP 2xx 但 `message.content` 为空时，调用会快速失败，报终态错误 `truncated-response` / `empty-content`。没有重试、没有第二次 HTTP 调用，错误文本也不携带响应内容。

对小上下文的本地模型，两个整编限制都要配置。输入目标要计入完整渲染后的提示词，包括有界的槽位与当前页上下文加上结构化输出 schema；输出限制则发送给提供方。两者之和必须装进模型上下文窗口，还要留出余量，因为各提供方的分词器不同：

```toml
[consolidation]
max_input_tokens = 10000
max_output_tokens = 1000
```

等价的环境变量是 `AI_MEMORY_CONSOLIDATION__MAX_INPUT_TOKENS` 与 `AI_MEMORY_CONSOLIDATION__MAX_OUTPUT_TOKENS`。自动 PreCompact/PostCompaction 检查点期间的提供方失败会回退到确定性的基于规则页面；准入、存储与作用域错误仍然封闭失败（fail closed）。在默认 `input_token_safety_margin` 0.8 下，校验后的最小值为输入 8,350、输出 1,000 token；更低的余量会缩小字符预算，需要按比例更大的输入目标。观察超过 `max_input_tokens` 的长会话，可设可选的 `chunk_input_tokens`（0 禁用，否则 `>= 8,350` 且 `<= max_input_tokens`，或 `AI_MEMORY_CONSOLIDATION__CHUNK_INPUT_TOKENS`），把按时间顺序的窗口切分成最多 8 块，再合并编译出的会话摘要与提取出的 wiki 页面。

每个 chat 提供方都把每次补全请求限制在 300 秒（用 `AI_MEMORY_LLM_TIMEOUT_SECS` 覆盖，或 config.toml 里 `llm_timeout_secs = 900`；快速的 openai-oauth token 刷新保持默认上限）。默认值容忍本地引擎冷加载大模型；长时间补全超过上限的慢托管网关会让每个请求都报 `http: error sending request` 失败，因此在那种场景要提高该值，而不是看着整编耗尽重试。

重排（reranking）可选，默认关闭。配置了 LLM 提供方后，`AI_MEMORY_RERANKER=llm` 让 project 与显式作用域的 `memory_query` 调用从混合阶段过量取回、融合作用域，并最多发一次 LLM 调用来重排最佳候选。这能把 RRF 排在所请求截断线之下的相关页面提升上来，代价是 LLM 延迟与用量。请求把查询加上最多 30 条有界的页面标题与搜索片段发给所配置的提供方；所有取值都经 JSON 编码并视为不受信任数据。超时、提供方错误或分数集合不完整/无效都会保留正常顺序。超时为每次查询 20 秒；慢提供方或回退链需要更久才能应答时，用 `AI_MEMORY_RERANK_TIMEOUT_SECS`（或 `config.toml` 里的 `rerank_timeout_secs`）调高。要给重排器更少的活，就调低 `AI_MEMORY_RERANK_OVERFETCH`（或 `rerank_overfetch`）：它对每个请求命中为这么多候选打分，默认 `3`、最低 `1`，返回命中数不变。更小的池子可能漏掉排在更后面的相关页面。`explain=true` 时，`timings.rerank_candidates` 报告选中了多少。`global=true` 与补充的全局偏好命中保持其既有的非 RRF 排序。服务器上并发的 LLM 调用共享 `llm_max_concurrent`（`AI_MEMORY_LLM_MAX_CONCURRENT`，默认 `4`，界限 `1..=64`）；`>= 2` 时，调度器为 `rerank` 与 `query-answer` 保留一个前台槽位，后台整编或 lint 无法饿死交互查询，饱和的 `rerank` 调用则保持本地排序、不必等待。

默认情况下，LLM 重排器为每个候选请求一个 `{"candidate": n, "relevance": x}` 对象。`rerank_llm_format = "array"`（或 `AI_MEMORY_RERANK_LLM_FORMAT=array`）改为按候选编号的顺序为每个候选要一个数字，`{"scores": [0.1, 0.9, 0.3]}`，让模型生成更少的 token。提示词、`[0, 1]` 量表与发送的候选保持不变。取值只能靠位置与候选对应，因此值太少或太多、或任何超出 `[0, 1]` 的值的回复会被整体拒绝，查询保持重排前顺序。该设置为选择启用，因为其质量尚未度量：一个格式良好的数组仍可能把候选排错序，依赖前先在自己的查询上对比。其他重排器忽略它并在启动时记一条警告。

`reranker = "decisions-choice"`（或 `AI_MEMORY_RERANKER=decisions-choice`）为每个符合条件的查询向 OpenAI 发一个类型化的 `POST /v1/decisions` 请求。它要求经既有配置认证解析器提供 `OPENAI_API_KEY`，并显式设 `llm_model`；不需要生成式提供方。请求包含一个针对候选 ID 的 Choice 问题，使用同样的 query/title/snippet 预算与 30 候选上限。请求体上限 64 KiB，响应上限 1 MiB。适配器共享服务器的前台 LLM 槽位，重排期限包含等待槽位的时间。超时、拒绝、HTTP 错误与畸形概率都保留本地顺序，不重试、不重定向。密钥只发往 `https://api.openai.com:443`；`llm_base_url` 可为测试选择一个 HTTP 环回 IP 来源，该来源不会收到 Authorization 头部。客户端忽略继承的代理设置，环回流量保持本地。

Choice 概率表达的是候选池内部的相对竞争，不是校准过的相关度。使用该后端时，全局、项目标记与单次调用都不要设 `min_relevance`。既有过滤行为不变；池子大小变化时，固定下限可能移除不同的命中。要改用外部裁判端点，见 [Jev 适配器](https://github.com/akitaonrails/ai-memory/blob/main/docs/jev-reranker-adapter.md)。

要经网关到达 Decisions，添加一张 [`[rerank_endpoint]`](https://github.com/akitaonrails/ai-memory/blob/main/docs/config-properties.md#rerank_endpoint) 表，写上网关完整 `url`、要请求的 `model`（或别名）与 `api_key_env`（持有网关凭据的变量名）。URL 按原样使用（含路径），必须是 `https`，或指向环回 IP 的 `http`；除非是环回 IP，`api_key_env` 必填。这条路径上只发送指名的凭据，不读 `OPENAI_API_KEY` 与 `llm_model`，响应里出现的模型与请求别名不同也接受（网关负责解析别名）并以 debug 级别记录。没有这张表时一切照旧：密钥仍只发往 `https://api.openai.com:443`，响应模型必须匹配 `llm_model`。

`reranker = "gemini-decisions"`（或 `AI_MEMORY_RERANKER=gemini-decisions`）用 `gemini-decision-1` 与 `GEMINI_API_KEY`（或 `GOOGLE_API_KEY`，放在 `x-goog-api-key` 头部）向 Gemini Developer API（`https://generativelanguage.googleapis.com:443`）发一个类型化的 `POST /v1beta/decisions` 请求，不要求生成式提供方，也不读 `llm_model` / `llm_base_url`。Vertex AI 不暴露 Decisions API；直接支持的只有 Gemini Developer API（`v1beta/decisions`）。每个符合条件的查询发送一份共享的 JSON 编码输入（`query` 与从 1 开始编号的候选，带 有界标题与片段，绝不带内部页面版本 ID），以及最多 30 个并行的 4 档 `score` 问题（`c1`..`cN`），在单次前向传播中以零输出 token 求值。返回的 `[0, 3]` 期望分除以 `3.0` 归一到 `[0, 1]`，得到与 `min_relevance` 兼容、校准过的逐候选相关度分数。适配器与 Decisions Choice 共用同样的 64 KiB 请求上限、1 MiB 响应上限、`rerank_timeout_secs`、前台 LLM 槽位、`rerank` 工作负载遥测（即使 `prompt_feedback.block_reason` 拦下提示词或答案畸形，也记录校验过的 `usage.total_input_tokens` 与 `0` 输出 token）、代理绕过、不重试与拒绝重定向。要经网关到达 Gemini Decisions（或覆盖模型），添加一张 [`[rerank_endpoint]`](https://github.com/akitaonrails/ai-memory/blob/main/docs/config-properties.md#rerank_endpoint) 表：URL 按原样经 `https` 使用（或指向环回 IP 的 `http`），只发送 `api_key_env` 指名的凭据到 `x-goog-api-key`（`GEMINI_API_KEY` 与 `GOOGLE_API_KEY` 绝不会被替换进去）。

`reranker = "rerank-api"`（或 `AI_MEMORY_RERANKER=rerank-api`）为每个符合条件的查询向 `[rerank_endpoint]` 指名的 URL 发一个 `POST`，形状遵循 Cohere v2 rerank API 的文档：`{"model", "query", "documents", "top_n"}`，其中每个 document 是有界的标题与片段，`top_n` 是池子大小。Jina、vLLM（`/rerank`、`/v1/rerank`、`/v2/rerank`）与 OpenRouter（`/api/v1/rerank`）接受同一形状；Voyage 自家 API 与 Text Embeddings Inference 原生 `/rerank` 用别的字段名，要通过兼容网关才能到达。响应的 `results[].index` 与 `results[].relevance_score` 成为分数。Cohere 把 `relevance_score` 文档化为归一到 `[0, 1]`，所以 `min_relevance` 可用；超出该范围的分数（模型未经 sigmoid 激活就被服务时给出的原始 logits）、或缺失、重复、越界的 index，都会让调用失败并保留本地顺序。这张表需要 `url` 与 `model`；除非 URL 是环回 IP，`api_key_env` 必填，且绝不替换成其他提供方的密钥。适配器与 Decisions Choice 共用同样的请求上限、1 MiB 响应上限、`rerank_timeout_secs`、前台 LLM 槽位、`rerank` 工作负载遥测、代理绕过与拒绝重定向。

`reranker = "local"`（别名 `"hs-rerank-1"`，或 `AI_MEMORY_RERANKER=local`）经安全的 Candle 在进程内、CPU 上运行 MIT 许可的 `hindsight-ai/hs-rerank-1`——114M 参数的多语言 ModernBERT 交叉编码器（cross-encoder，98M 嵌入表加 15M 的 8 层 transformer，覆盖 `en`、`es`、`fr`、`de`、`pt`、`ja`、`ko` 与 `zh`，固定在 revision `6bc7caf42bfcd5873ed76309cd0785cb1f550f51`）。它不需要 API key、生成式提供方或数据出口。启用后，`ai-memory serve` 会把约 250 MB 的包（`model.safetensors`、`tokenizer.json`、`config.json`）一次性抓取到 `<data_dir>/models/hs-rerank-1/`，并在构建模型前在内存里校验全部三个 SHA-256 摘要；离线主机可以直接把三个固定版本的文件放进去，而默认 `reranker = unset` 什么都不下载。每个 `(query, title + snippet)` 对使用与 `llm` 相同的字节预算（`1,000` / `200` / `600` 字节，上限 `1,024` token），产出与 `min_relevance` 兼容、校准过的 `[0, 1]` sigmoid 相关度分数，与上游 `CrossEncoder` 参考实现在四位小数上一致（`0.9647` vs `0.0003`），在 AMD Ryzen 9 7950X3D CPU 上 10 候选中位数 `123 ms`、20 候选中位数 `208 ms`。即使没有配置生成式提供方，调用也会记入 `rerank` 工作负载行与 `recent_runs` 环。

## 工作负载遥测

`ai-memory status --json`（受 root 保护的 `GET /admin/status` 响应）在配置了生成式提供方时、或在一次直接的 Decisions Choice、Gemini Decisions、`rerank-api` 或本地重排调用之后，会包含 `providers.llm_workloads`，连同 `providers.llm_scheduler`（槽位容量、在途前台/后台计数、饱和事件）与有界的 50 条 `providers.recent_runs` 环（也在 `/web/health` 上呈现）。Choice、Gemini Decisions、`rerank-api` 与 `reranker = "local"` 即使没有生成式提供方，也把调用记入既有的 `rerank` 行。答案被拒或无效时，校验过的上报用量仍然计数；无效的模型或用量信封不提供可信 token 计数。封闭标签集合是 `unspecified`、`consolidation`、`rerank`、`auto-improve`、`bootstrap`、`query-answer`、`lint`、`profile`、`dream` 与 `experience`。每行报告进程生命周期内的调用数、成功与错误、总/最大延迟、固定桶 p50/p95 上界、最近一次结果，以及 token 计数。计数器是进程本地的，重启即重置；服务器在启动时一次性构建所配置的提供方包装器，运行时没有提供方重载。`providers.llm_workloads_started_ms` 给出计数器启动时的 Unix 毫秒时间（未配置 LLM 提供方时为 null）。一个窗口是两条 `llm_workloads_started_ms` 相同的快照之差。重启（包括为改配置而做的重启）会开启一个新值，因此它关闭一个区段，跨重启的窗口把区段相加。

`estimated_input_tokens` 与 `estimated_output_tokens` 使用刻意粗糙的每 token 四字符估算，让结构化与纯文本调用保持可比。`reported_input_tokens` 与 `reported_output_tokens` 只统计提供方给了 usage 的响应；`usage_reported_calls` 显示该覆盖率。对结构化输出，计数器使用给出解码 JSON 的那条响应上的 token 计数。显式零也算一次上报。对 OpenAI 兼容的 Chat Completions，只带 `prompt_tokens` 或只带 `completion_tokens` 的响应贡献那部分计数。两者都缺失时，回答仍然有效，只有估算参与——与 Cursor Agent 这类纯文本提供方一样。

遥测不存储提示词、补全、作用域、项目或调用方提供的标签。一条回退链被度量为一次提供方接口调用，而不是每个内部候选尝试一次调用；外层调用方的重试是另一次调用。工作负载标签本身从不选择提供方或模型。只有当配置为某个任务声明了 `[llm.<task>]` profile 时（见 `config.default.toml`），该任务才使用自己的提供方与回退链；其余任务都用全局提供方及其回退链。`[[llm_fallbacks]]`、`[llm.<task>]` 与 `[[llm.<task>.fallbacks]]` 还接受可选的 `headers` 映射，以大小写不敏感的方式叠加在全局 `llm_headers` 之上，用于网关路由或自定义认证头部。

嵌入（embedding）可选，且独立于 LLM 提供方。想要向量检索、作为 FTS5 + 实体 + 图邻居检索的补充时，设 `AI_MEMORY_EMBEDDING_PROVIDER=openai`、`voyage`、`google`/`gemini`、`openai-compat` 或 `copilot`。`openai-compat` 面向自托管引擎（Ollama、LM Studio、vLLM）：无需 API key，但要求显式设 `AI_MEMORY_EMBEDDING_BASE_URL`、`AI_MEMORY_EMBEDDING_MODEL` 与 `AI_MEMORY_EMBEDDING_DIM`。可选的 `EMBEDDING_API_KEY` 只给嵌入器作凭据，先于 `OPENAI_API_KEY` 与 `LLM_API_KEY` 检查，因此嵌入可以跑在与 LLM 不同的提供方上。由于两个端点独立，`AI_MEMORY_LLM_BASE_URL` 只重定向 LLM；也要设 `AI_MEMORY_EMBEDDING_BASE_URL`，否则嵌入流量仍去嵌入提供方的默认端点。仅 FTS 与混合两条路径都在候选生成后应用同样的有界页面权威度调整；嵌入改善相关度召回，但不决定哪个来源是权威（canonical）。

当一把密钥额度耗尽或触发限速时，嵌入器可以换到同一提供方的后备密钥：在 `embedding_fallback_api_key_envs` 里列出它们的环境变量名。向量保持同一个 `{provider, model, dim}` 身份，因此没有任何东西需要重新嵌入。见 [Embedding API key fallback](https://github.com/akitaonrails/ai-memory/blob/main/docs/llm-provider-fallback.md#embedding-api-key-fallback)。

非对称嵌入模型对查询与被索引文本使用不同的指令训练，需要把该指令加到文本本身；OpenAI 兼容的 `/v1/embeddings` 线协议格式没有承载它的字段。`AI_MEMORY_EMBEDDING_QUERY_PREFIX` 与 `AI_MEMORY_EMBEDDING_DOCUMENT_PREFIX`（仅由 `openai` 与 `openai-compat` 嵌入器应用）分别在既有截断之前前缀到查询文本与文档文本，因此长正文仍被截断到同样的整体输入上限（前缀计入）。两者默认为空（不设时行为不变）且不被 trim，因此发布者规定的尾部空格被原样保留。例如 NVIDIA 的 [`nvidia/Nemotron-3-Embed-1B-BF16`](https://huggingface.co/nvidia/Nemotron-3-Embed-1B-BF16)（2048 维，经 vLLM/`openai-compat` 本地服务）按其模型卡规定查询用 `"query: "`、文档用 `"passage: "`：

```toml
embedding_provider = "openai-compat"
embedding_model = "nvidia/Nemotron-3-Embed-1B-BF16"
embedding_base_url = "http://localhost:8000/v1"
embedding_dim = 2048
embedding_query_prefix = "query: "
embedding_document_prefix = "passage: "
```

基础 E5 模型（`intfloat/e5-base-v2`、`e5-large-v2`、多语言 E5 等）沿用同样的 `"query: "` / `"passage: "` 约定。指令微调的 E5 变体与 Qwen3-Embedding 则只在**查询侧**需要任务指令字符串（其文档不加前缀、直接嵌入），且两者**确切空格不同**——已逐一对照各自模型卡确认：

- `intfloat/e5-mistral-7b-instruct`：`embedding_query_prefix = "Instruct: {task description}\nQuery: "`，`Query:` 之后带一个尾随空格。
- `Qwen/Qwen3-Embedding-0.6B`（及其他 Qwen3-Embedding 尺寸）：`embedding_query_prefix = "Instruct: {task description}\nQuery:"`，**不带**尾随空格；查询文本紧跟冒号。

`{task description}` 处填你自己的任务描述；两者都不设 `embedding_document_prefix`；也不要把一个模型的精确字符串抄给另一个。尾随空格的差异是发布者规定的，不是笔误。

只改 `embedding_query_prefix` 永远不需要重新嵌入：只有 `embedding_document_prefix` 会被折进存储的嵌入身份（非空值会改变 `ai-memory` 视作该页面向量当前 `{provider, model, dim}` 三元组的内容），因此文档前缀一变，`memory_query` 就不再匹配旧向量，下一次 `ai-memory embed`（排程或手动）会自动重新嵌入它们，无需 `--force`。`--force` 仍有用：想立即重嵌一切而不等排程回填，或想为三元组覆盖不到的原因强制重嵌（例如调整 vLLM 服务器的分词器或量化）。

`AI_MEMORY_EMBEDDING_PROVIDER=copilot` 复用与 `copilot` LLM 提供方相同的 Copilot OAuth 登录（`ai-memory auth login copilot` 或 `COPILOT_GITHUB_TOKEN`/`GITHUB_COPILOT_API_TOKEN`），无需单独 API key。默认模型 `text-embedding-3-small`、1536 维，调用 Copilot 的 `/embeddings` 端点，遵循 Copilot 为 chat 文档化的同一 OpenAI 兼容契约。该端点的确切形状未经针对 Copilot 的实测覆盖；在把它当生产可用之前，请当作需要真机 Copilot 冒烟测试。

`AI_MEMORY_EMBEDDING_PROVIDER=local` 既不需要密钥也不需要服务器：句嵌入在进程内运行（默认纯 Rust 的 `all-MiniLM-L6-v2`，非英文 wiki 用 `intfloat/multilingual-e5-small` / `multilingual-e5-small`，要更高召回的英文用 `BAAI/bge-small-en-v1.5` / `bge-small-en-v1.5`；均为 384 维），模型一次性抓取进 `<data_dir>/models/`，带固定校验和；见 [`docs/local-embeddings.md`](/local-embeddings/)。

环境变量与 Ollama、OpenRouter 示例见 [`docs/install.md#llm-provider-tiers`](/install/#llm-提供方层级)，实证模型对比见 [`docs/llm-provider-comparison.md`](/llm-provider-comparison/)。
