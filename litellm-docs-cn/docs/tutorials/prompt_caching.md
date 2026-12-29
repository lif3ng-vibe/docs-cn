import Image from '@theme/IdealImage';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 自动注入提示词缓存检查点

使用 LiteLLM 自动注入提示词缓存检查点，最多可节省 90% 的成本。

<Image img={require('../../img/auto_prompt_caching.png')}  style={{ width: '800px', height: 'auto' }} />

支持的提供商（`cache_control` 标记）：
- Anthropic API（`anthropic/`）
- AWS Bedrock——Claude（`bedrock/`）
- Vertex AI——Claude 与 Gemini（`vertex_ai/`）
- Google AI Studio——Gemini（`gemini/`）
- Azure AI——Claude（`azure_ai/`）
- OpenRouter——Claude、Gemini、MiniMax、GLM、z-ai 路由（`openrouter/`）
- Databricks——Claude（`databricks/`）
- DashScope / Qwen（`dashscope/`）
- MiniMax（`minimax/`）
- Z.ai / GLM（`zai/`）

支持的提供商（`prompt_cache_breakpoint` 标记）：
- OpenAI GPT-5.6 及更新版本（`openai/`），参见 [OpenAI GPT-5.6 及更新版本](#openai-gpt-56-and-newer)
- Bedrock Mantle 上的 OpenAI GPT-5.6 及更新版本（`bedrock_mantle/openai.gpt-5.6-*`、`bedrock_mantle/openai.gpt-6*`），走同一小节，适用于 `/chat/completions`（桥接到 Responses API）与 `/v1/responses`；Mantle 的限制见 [Bedrock Mantle 显式断点](../completion/prompt_caching.md#bedrock-mantle-显式缓存断点openai-gpt-56-及更新版本)

提供商托管（自动，无需标记）：
- OpenAI，GPT-5.6 之前的模型（`openai/`）
- DeepSeek（`deepseek/`）
- xAI（`xai/`）
- Gemini 2.5 及更新版本（`gemini/`、`vertex_ai/`），通过 Google 的隐式缓存

:::warning 除非你想要显式缓存，否则不要给 Gemini 开注入点

Gemini 2.5 及更新版本的模型会自行缓存重复出现的前缀，不需要标记，也没有额外成本。给 Gemini 部署加上 `cache_control_injection_points` 会把它切换成 Google 的显式[上下文缓存](https://ai.google.dev/gemini-api/docs/caching)：LiteLLM 把被标记的消息移出请求，放进一个单独的 `cachedContents` 对象，请求里只带对它的引用。这个前缀不再属于请求的一部分，隐式缓存因此不再作用于它，而且 Google 会对 LiteLLM 创建的每一个缓存对象收取存储费用。对大多数 Gemini 流量来说，更好的做法是完全不用注入点。只有当你需要在一个庞大、稳定、复用频率足以覆盖存储成本的前缀上获得确定的折扣时，才使用它们

注入点是为 Anthropic 式缓存设计的：在这种缓存里，请求不带 `cache_control` 标记就什么都不会被缓存。会自动缓存的提供商（Gemini 2.5+、OpenAI、DeepSeek、xAI）不需要注入点

:::

## 工作原理

LiteLLM 可以自动把提示词缓存检查点注入到你发往 LLM 提供商的请求中。这样可以：

- **成本降低**：提示词中冗长、静态的部分可以被缓存，避免重复处理
- **无需修改应用代码**：你可以在 LiteLLM 界面或 `litellm config.yaml` 文件中配置自动缓存行为。

## 缓存与谁共享

这是提供商侧的提示词缓存，与 [LiteLLM 响应缓存](../proxy/caching)是两个不同的功能。它不需要 Redis。

- 提供商把前缀缓存到发送它的**上游凭据**名下，而不是 LiteLLM 密钥、团队或终端用户名下。
- 任何请求只要精确重复这个前缀就能复用它。这种共享正是设计意图：一个用户缓存的长系统提示词，会被同一凭据下的其他所有人复用，代理也能受益于用户已经缓存的前缀。
- 反过来看：响应会报告 `cache_read_input_tokens`，而缓存命中速度更快，所以一个精确重复某前缀的调用者可以推断出，同一凭据下的其他人最近发送过它。
- 这个泄露是有边界的。前缀必须精确匹配，而且提供商不会缓存低于最小尺寸的前缀（Anthropic 因模型而异，目前是 1k 到 4k token），因此它只能泄露调用者手上已有的提示词*是否*被发送过，而不是其内容。
- 想要隔离，就给租户分配各自的凭据。边界是提供商账号，不是 LiteLLM 能强制执行的任何东西。

## Claude 模型的自动检查点

<SinceVersion v="1.94.0" />

下文的所有内容都需要你决定检查点放在*哪里*。如果你要的只是 Claude 的常见情形，一个开关就能替你搞定。

```yaml title="config.yaml"
litellm_settings:
  enable_anthropic_prompt_caching: true
```

或者，不使用配置文件：

```bash
export LITELLM_ENABLE_ANTHROPIC_PROMPT_CACHING=true
```

它同时也是管理界面（Admin UI）上的一个开关，位于 General 标签页的 Router Settings 下。

### 它实际做了什么

它添加的正是你本来要手写的那些 `cache_control_injection_points`：一个检查点放在系统提示词上，另一个放在最后一轮上，让稳定前缀保持缓存，而检查点随对话推进。这正是 Claude Code 这类客户端需要的，因为它自己从不设置 `cache_control`。

- **默认关闭。**在你启用它之前，升级不会改变任何行为。
- **仅限 Claude。**覆盖成本映射表（cost map）中标记为支持提示词缓存的 `anthropic/` 与 `bedrock/` 模型。`vertex_ai/` 与 `azure_ai/` 上的 Claude 不在覆盖范围内；对这些请使用 `cache_control_injection_points`。
- **绝不双重注入。**如果请求已经带有自己的 `cache_control`，LiteLLM 会退让，以客户端的检查点为准。
- **显式配置优先。**只有当没有设置 `cache_control_injection_points` 时，该开关才会补上。
- **遵守提供商 4 个 block 的限制**，客户端提供的 block 也计入其中。
- **适用于 `/v1/messages` 与 `/chat/completions`。**

### 缓存生命周期

默认是 Anthropic 的 5 分钟临时缓存，这是他们 API 的默认值，也是 Claude Code 所使用的。对于长时间的代理会话，你可以改为申请 1 小时缓存：

```yaml title="config.yaml"
litellm_settings:
  enable_anthropic_prompt_caching: true
  anthropic_prompt_caching_ttl: "1h"
```

对应的环境变量是 `LITELLM_ANTHROPIC_PROMPT_CACHING_TTL`，管理界面把它作为一个下拉选项开放。注意 1 小时缓存的写入比 5 分钟的更贵，只有当前缀在更长会话中被反复复用时才划算。

两者同时设置时 `litellm_settings` 优先于环境变量，因为配置是在启动之后应用的。

### 何时应改用注入点

当你需要该开关未覆盖的提供商、想把检查点放在系统提示词和最后一轮之外的位置、想要按模型而非全网关生效，或者想用 `location: tool_config` 缓存工具定义时，请改用下文介绍的 `cache_control_injection_points`。

## 配置

你需要在模型配置中指定 `cache_control_injection_points`。它告诉 LiteLLM：
1. 在哪里添加缓存指令（`location`）
2. 定位到哪条消息（`role`）

随后 LiteLLM 会自动为你请求中指定的消息添加 `cache_control` 指令：

```json showLineNumbers title="cache_control_directive.json"
"cache_control": {
    "type": "ephemeral"
}
```

配置的检查点会加在请求已有的 `cache_control` 旁边。客户端自己标记过的消息保持原样，而会把请求推过 Anthropic 4 个缓存 block 上限的检查点会被跳过，统计时先计入客户端自己的标记，工具也包括在内

### OpenAI GPT-5.6 及更新版本 {#openai-gpt-56-and-newer}

当部署解析到一个支持[显式提示词缓存断点](https://developers.openai.com/api/docs/guides/prompt-caching#prompt-cache-breakpoints)的 OpenAI 模型时，同一套 `cache_control_injection_points` 同样生效；这类模型在成本映射表中带有 `supports_prompt_cache_breakpoint` 标记（`openai/` 上的 GPT-5.6 及更新版本）。部署也可以改为在 `model_info` 里设置 `supports_openai_prompt_cache_breakpoint`，它优先于旧名称，且需要一个包含 [PR #52180](https://github.com/BerriAI/litellm/pull/52180) 的 LiteLLM 版本。这两个标记都不控制 Bedrock Converse 的 `cachePoint` 块，参见 [Bedrock 缓存点](../completion/prompt_caching.md#control-bedrock-converse-cache-points)。LiteLLM 看的是解析后的部署，而不是进来请求的形态，所以一份配置模式就能覆盖 Anthropic 与 OpenAI 混合的模型舰队，`/v1/messages` 上 Anthropic 形态的客户端也能拿到 OpenAI 的标记

| Anthropic 目标 | OpenAI GPT-5.6+ 目标 |
|---|---|
| 被定位 block 上的 `"cache_control": {"type": "ephemeral"}` | 被定位 block 上的 `"prompt_cache_breakpoint": {"mode": "explicit"}` |
| 请求级别不加任何东西 | 请求根节点上的 `"prompt_cache_options": {"mode": "implicit"}` |
| `control.ttl` 选择 5 分钟或 1 小时缓存 | `control` 被忽略；`ttl` 需要你自己设置 `prompt_cache_options` |

block 上的标记固定了 OpenAI 写缓存的位置。LiteLLM 在请求级添加的 `prompt_cache_options` 是 `{"mode": "implicit"}`，因此 OpenAI 除了你配置的检查点之外，还会在最新一条用户或工具消息上保留它自己的自动检查点，并回查更早的消息边界——正是这一点让不断增长的代理对话能够复用上一轮的前缀，而不是每一轮都重写静态前缀之后的所有内容。[PR #42281](https://github.com/BerriAI/litellm/pull/42281)（`/chat/completions` 与 `/v1/responses`）和 [PR #45121](https://github.com/BerriAI/litellm/pull/45121)（`/v1/messages`）之前的版本在这里发送 `{"mode": "explicit"}`，那会让配置的检查点成为唯一的缓存边界。请求上已有的 `prompt_cache_options` 优先且永远不会被覆盖，这正是你锁定模式或按部署申请 30 分钟缓存的方式：

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: gpt-5.6
    litellm_params:
      model: openai/gpt-5.6
      api_key: os.environ/OPENAI_API_KEY
      cache_control_injection_points:
        - location: message
          role: system
      prompt_cache_options:
        mode: explicit
        ttl: 30m
```

`mode: explicit` 时只有配置的检查点写入缓存，适合许多共享同一段长系统提示词的单轮请求，因为每个请求独特的尾部永远不会被写入。默认的 `implicit` 适合长期多轮会话。无论哪种方式，OpenAI 都用它所能匹配到的最长缓存前缀来服务读取。四个写入槽位是共享的：隐式模式下 OpenAI 的自动检查点占一个，剩下三个留给配置的标记和客户端标记，OpenAI 不会拒绝带更多标记的请求

#### LiteLLM 默认发送的内容

| 场景 | 被定位的 block 上 | 请求根节点 | OpenAI 的行为 |
|---|---|---|---|
| 配置的检查点落在 `/chat/completions`、`/v1/responses` 或 `/v1/messages`（Anthropic SDK、Claude Code）上，且没有任何地方设置 `prompt_cache_options` | `prompt_cache_breakpoint: {"mode": "explicit"}` | `{"mode": "implicit"}`，由 LiteLLM 添加 | 在你的检查点和它的自动检查点处写入，按最长缓存前缀读取 |
| 同上，但部署的 `litellm_params` 或请求已携带 `prompt_cache_options` | 同上 | 用你的，mode 与 `ttl` 原样保留 | 你选了什么就是什么 |
| 没有配置的检查点落上，例如没有具备所配置 role 的消息 | 无 | 不添加 | 它的默认行为，隐式缓存 |
| 客户端自带 `prompt_cache_breakpoint` 标记 | 保留客户端的，配置的加在旁边，总数不超过 4 的上限 | 客户端发的 `prompt_cache_options`，没发则按第一行给 `{"mode": "implicit"}` | 同上 |
| 自定义 `api_base` 且部署上没有 `prompt_cache_options` | Anthropic 的 `cache_control`，会被 OpenAI 剥掉 | 不添加 | 它的默认行为，隐式缓存 |
| 自定义 `api_base` 且 `litellm_params` 中带有 `prompt_cache_options` | `prompt_cache_breakpoint: {"mode": "explicit"}` | 用你的 | 你选了什么就是什么 |
| GPT-5.6 之前的 OpenAI 模型、Azure OpenAI、`litellm_proxy/` 部署 | 不映射 | 不添加 | 提供商托管的隐式缓存 |

关于 OpenAI 映射的注意事项：

- **仅限 block 级。**OpenAI 接受文本、图像和文件 block 上的标记。字符串形式的系统提示词或消息会先被包装成单 block 列表再放标记。助手 block 和工具结果不能携带断点，落在这些位置的注入点会被跳过
- **`/v1/messages` 系统提示词。**OpenAI 不接受顶层 `instructions` 字段上的断点，所以当 Anthropic 的 `system` 携带检查点时，LiteLLM 会把它改写成一条开头的 `developer` 消息发送。OpenAI 把两种形态视为同一个缓存前缀，因此切换不会让缓存冷启动
- **加在客户端标记旁边。**已经带有自己 `cache_control` 或 `prompt_cache_breakpoint` 标记的请求会保留它们，配置的检查点加在其旁边；客户端已标记的目标保持原样。Claude Code 设置自己的 `cache_control`，OpenAI 永远看不到它，因此在配置了检查点的 GPT-5.6 部署上，Claude Code 会话运行在你配置的检查点加上 OpenAI 自动检查点之上，与所有其他端点一样处于隐式模式
- **遵守 4 个断点的限制**，先计入客户端提供的标记，因此会成为第五个的配置检查点会被跳过
- **只对直连 OpenAI 的请求生效。**当部署对接 `api.openai.com`（或某个区域 `*.api.openai.com` 主机）时——即没有设置 `api_base`（或 `base_url`），或设置在这些主机上——映射才会对 GPT-5.6 或更新版本的 OpenAI 模型生效（成本映射表条目带 `supports_prompt_cache_breakpoint` 标志时按标志判断，否则按模型名中的 GPT 版本判断）。带有自定义 `api_base` 的部署（例如在 OpenAI 前面又架了一层 LiteLLM 代理或网关）保持现状，除非它的 `litellm_params` 也设置了 `prompt_cache_options`，那样它会主动加入。`litellm_proxy/` 部署与 Azure OpenAI 部署暂不支持
- **`/v1/responses`。**标记落在被定位消息的 `input_text` block 上，字符串消息会先包装成单 block 列表。OpenAI 不接受顶层 `instructions` 字段上的标记，因此发在那里的系统提示词仍走隐式缓存；把它作为 `developer` 或 `system` 消息发送才能获得检查点。客户端发送的 `prompt_cache_options` 会原样转发
- **成本上报不变。**OpenAI 的 `cached_tokens` 与 `cache_write_tokens` 已经分别以 `cache_read_input_tokens` 与 `cache_creation_input_tokens` 的形式在 `/v1/messages` 上返回，并以 `prompt_tokens_details` 的形式在 `/chat/completions` 上返回

## LiteLLM Python SDK 用法

在补全调用中使用 `cache_control_injection_points` 参数即可自动注入缓存指令。

#### 基础示例——缓存系统消息

```python showLineNumbers title="cache_system_messages.py"
from litellm import completion
import os

os.environ["ANTHROPIC_API_KEY"] = ""

response = completion(
    model="anthropic/{{anthropic}}",
    messages=[
        {
            "role": "system",
            "content": [
                {
                    "type": "text",
                    "text": "You are an AI assistant tasked with analyzing legal documents.",
                },
                {
                    "type": "text",
                    "text": "Here is the full text of a complex legal agreement" * 400,
                },
            ],
        },
        {
            "role": "user",
            "content": "what are the key terms and conditions in this agreement?",
        },
    ],
    # Auto-inject cache control to system messages
    cache_control_injection_points=[
        {
            "location": "message",
            "role": "system",
        }
    ],
)

print(response.usage)
```

**要点：**
- 使用 `cache_control_injection_points` 参数指定缓存的注入位置
- `location: "message"` 定位对话中的消息
- `role: "system"` 定位所有系统消息
- LiteLLM 会自动把 `cache_control` 添加到匹配消息的**最后一个内容块**（block）上（遵循 Anthropic 的 API 规范）

**LiteLLM 修改后的请求：**

LiteLLM 会自动改写你的请求，把 `cache_control` 加到系统消息的最后一个内容块上：

```json showLineNumbers title="modified_request_system.json"
{
    "messages": [
        {
            "role": "system",
            "content": [
                {
                    "type": "text",
                    "text": "You are an AI assistant tasked with analyzing legal documents."
                },
                {
                    "type": "text",
                    "text": "Here is the full text of a complex legal agreement...",
                    "cache_control": {"type": "ephemeral"}  // Added by LiteLLM
                }
            ]
        },
        {
            "role": "user",
            "content": "what are the key terms and conditions in this agreement?"
        }
    ]
}
```

#### 按索引定位特定消息

你可以按消息在 messages 数组中的索引来定位特定消息。使用负索引从末尾往前定位。

```python showLineNumbers title="cache_by_index.py"
from litellm import completion
import os

os.environ["ANTHROPIC_API_KEY"] = ""

response = completion(
    model="anthropic/{{anthropic}}",
    messages=[
        {
            "role": "user",
            "content": "First message",
        },
        {
            "role": "assistant",
            "content": "Response to first",
        },
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "Here is a long document to analyze:"},
                {"type": "text", "text": "Document content..." * 500},
            ],
        },
    ],
    # Target the last message (index -1)
    cache_control_injection_points=[
        {
            "location": "message",
            "index": -1,  # -1 targets the last message, -2 would target second-to-last, etc.
        }
    ],
)

print(response.usage)
```

**重要说明：**
- 当一条消息包含多个内容块（如图像或多个文本块）时，`cache_control` 只会添加到**最后一个内容块**
- 这遵循 [Anthropic 的 API 规范](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching#continuing-a-multi-turn-conversation)，其要求：“使用多个内容块时，只有最后一个内容块可以携带 cache_control”
- Anthropic 每个请求最多允许 4 个带 `cache_control` 的块

**LiteLLM 修改后的请求：**

LiteLLM 会把 `cache_control` 加到被定位消息的最后一个内容块上（index -1 = 最后一条消息）：

```json showLineNumbers title="modified_request_index.json"
{
    "messages": [
        {
            "role": "user",
            "content": "First message"
        },
        {
            "role": "assistant",
            "content": "Response to first"
        },
        {
            "role": "user",
            "content": [
                {
                    "type": "text",
                    "text": "Here is a long document to analyze:"
                },
                {
                    "type": "text",
                    "text": "Document content...",
                    "cache_control": {"type": "ephemeral"}  // Added by LiteLLM to last content block only
                }
            ]
        }
    ]
}
```

## LiteLLM 代理用法

你可以在代理配置文件中配置缓存控制注入。

<Tabs>
<TabItem value="litellm config.yaml" label="litellm config.yaml">

```yaml showLineNumbers title="litellm config.yaml"
model_list:
  - model_name: anthropic-auto-inject-cache-system-message
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY
      cache_control_injection_points:
        - location: message
          role: system
  - model_name: gpt-5.6
    litellm_params:
      model: openai/gpt-5.6
      api_key: os.environ/OPENAI_API_KEY
      cache_control_injection_points:
        - location: message
          role: system
```

第二个条目解析为一个 OpenAI GPT-5.6 模型，因此同一个注入点会变成出站请求上的 `prompt_cache_breakpoint` 标记加上 `prompt_cache_options`，如 [OpenAI GPT-5.6 及更新版本](#openai-gpt-56-and-newer)所述
</TabItem>

<TabItem value="UI" label="LiteLLM UI">

在 LiteLLM 界面上，添加模型时可以在 `Advanced Settings` 标签页中指定 `cache_control_injection_points`。
<Image img={require('../../img/ui_auto_prompt_caching.png')}/>

</TabItem>
</Tabs>


## 详细示例

### 1. 发往 LiteLLM 的原始请求

在这个例子中，我们有一条非常长且静态的系统消息，以及一条不断变化的用户消息。系统消息很少变化，缓存它的效率很高。

```json showLineNumbers title="original_request.json"
{
    "messages": [
        {
            "role": "system",
            "content": [
                {
                    "type": "text",
                    "text": "You are a helpful assistant. This is a set of very long instructions that you will follow. Here is a legal document that you will use to answer the user's question."
                }
            ]
        },
        {
            "role": "user",
            "content": [
                {
                    "type": "text",
                    "text": "What is the main topic of this legal document?"
                }
            ]
        }
    ]
}
```

### 2. LiteLLM 修改后的请求

LiteLLM 根据我们的配置，把缓存指令自动注入到系统消息中：

```json showLineNumbers title="modified_request.json"
{
    "messages": [
        {
            "role": "system",
            "content": [
                {
                    "type": "text",
                    "text": "You are a helpful assistant. This is a set of very long instructions that you will follow. Here is a legal document that you will use to answer the user's question.",
                    "cache_control": {"type": "ephemeral"}
                }
            ]
        },
        {
            "role": "user",
            "content": [
                {
                    "type": "text",
                    "text": "What is the main topic of this legal document?"
                }
            ]
        }
    ]
}
```

模型提供商处理这个请求时会识别缓存指令，只处理一次系统消息并为后续请求缓存它。

### 3. 同一请求在 OpenAI GPT-5.6 部署上

把部署改指向 `openai/gpt-5.6` 后，同样的配置会在 block 上产生 OpenAI 的显式断点，并在请求根节点产生隐式模式，系统提示词成为一个固定的缓存边界，而 OpenAI 自己的检查点仍跟随最新一条消息：

```json showLineNumbers title="modified_request_openai.json"
{
    "prompt_cache_options": {"mode": "implicit"},
    "messages": [
        {
            "role": "system",
            "content": [
                {
                    "type": "text",
                    "text": "You are a helpful assistant. This is a set of very long instructions that you will follow. Here is a legal document that you will use to answer the user's question.",
                    "prompt_cache_breakpoint": {"mode": "explicit"}
                }
            ]
        },
        {
            "role": "user",
            "content": [
                {
                    "type": "text",
                    "text": "What is the main topic of this legal document?"
                }
            ]
        }
    ]
}
```

## 相关文档

- [手动提示词缓存](../completion/prompt_caching.md)——了解如何手动为你的消息添加 `cache_control` 指令



