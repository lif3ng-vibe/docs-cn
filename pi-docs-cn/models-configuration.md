---
title: "模型配置"
---

<!-- This file is generated from TypeScript source. Do not edit it manually; run npm run generate:references. -->

本参考列出 `models.json` 的所有字段。示例见[配置兼容端点](models.md#%E9%85%8D%E7%BD%AE%E5%85%BC%E5%AE%B9%E7%AB%AF%E7%82%B9)，文件位置见[配置](configuration.md#%E6%99%BA%E8%83%BD%E4%BD%93%E7%9B%AE%E5%BD%95)。

在 `models.json` 中加入 `"$schema": "https://pi.dev/schemas/models.schema.json"`，即可获得编辑器的校验与补全。

## 提供商

`providers` 下的每个键都是一个提供商 ID。内置提供商 ID 会修改对应提供商；其他任何 ID 则新增一个提供商，此时需要 `baseUrl`，以及在提供商级或模型级给出 `api`。

| 字段 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `name` | string |  | 显示名称。 |
| `baseUrl` | string |  | API 基础 URL。同样适用于该提供商的内置模型。 |
| `apiKey` | string |  | 字面密钥、"$NAME" 环境变量插值，或 "!command" 命令的输出。 |
| `api` | string |  | 该提供商对话模型使用的 API，如 "openai-completions"、"openai-responses"、"anthropic-messages" 或 "google-generative-ai"。 |
| `oauth` | `"radius"` |  | OAuth 登录流程。需要 baseUrl。 |
| `headers` | object |  | 请求头。值的解析方式与 apiKey 相同。 |
| `compat` | [object](#%E5%85%BC%E5%AE%B9%E6%80%A7) |  | 提供商与模型级别的兼容性覆盖项。 |
| `authHeader` | boolean | `false` | 是否把解析出的 API 密钥作为 Authorization: Bearer 发送。 |
| `models` | [`object[]`](#%E6%A8%A1%E5%9E%8B) |  |  |
| `modelOverrides` | [object](#%E6%A8%A1%E5%9E%8B%E8%A6%86%E7%9B%96) |  |  |
| `imageModelOverrides` | [object](#%E5%9B%BE%E5%83%8F%E6%A8%A1%E5%9E%8B%E8%A6%86%E7%9B%96) |  |  |
| `classifierModelOverrides` | [object](#%E5%86%B3%E7%AD%96%E6%A8%A1%E5%9E%8B%E8%A6%86%E7%9B%96) |  |  |

## 模型

每个 `models` 条目都会为该提供商新增一个模型。`type` 表明模型的用途：`"chat"`（默认）用于对话，`"image"` 用于图像生成，`"classifier"` 用于决策模型。`type` 与 `id` 均与现有模型一致的条目会替换该模型；对话模型与决策模型可以共用同一个 `id`。

提供商的 `api` 适用于对话模型。图像模型与决策模型需自行设置 `api`，除非它们替换的是该提供商同类型同 `id` 的模型——此时会沿用后者的 `api`。在其他模型类型的内置 API 上声明条目会被拒绝。

### 对话模型

| 字段 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `type` | `"chat"` | `"chat"` | 对话模型。 |
| `id` | string |  | 必填。发送给 API 的模型 ID。 |
| `name` | string |  | 显示名称，--model 匹配模式也会匹配它。 |
| `api` | string |  | 覆盖提供商的 api。 |
| `baseUrl` | string |  | 覆盖提供商的 baseUrl。 |
| `input` | `("text" \| "image")[]` | `["text"]` |  |
| `inputLimits` | [object](#%E8%BE%93%E5%85%A5%E9%99%90%E5%88%B6) |  |  |
| `cost` | object |  |  |
| `cost.input` | number |  | 必填。每百万 token 的输入成本（美元）。 |
| `cost.output` | number |  | 必填。每百万 token 的输出成本（美元）。 |
| `cost.cacheRead` | number |  | 必填。每百万 token 的缓存读取成本（美元）。 |
| `cost.cacheWrite` | number |  | 必填。每百万 token 的缓存写入成本（美元）。 |
| `cost.imageOutput` | number |  | 每百万 token 的图像输出成本（美元），适用于会生成图像的模型。图像输出 token 按此费率计费，其余输出（文本与推理）按 `output` 计费。未设置时，图像 token 按 `output` 计费。 |
| `cost.tiers` | `object[]` |  | 面向整个请求的定价分层。匹配到的最高输入阈值适用于整个请求。 |
| `cost.tiers[].inputTokensAbove` | number |  | 必填。当整个请求的输入超过此 token 数时使用该层级。 |
| `cost.tiers[].input` | number |  | 必填。每百万 token 的输入成本（美元）。 |
| `cost.tiers[].output` | number |  | 必填。每百万 token 的输出成本（美元）。 |
| `cost.tiers[].cacheRead` | number |  | 必填。每百万 token 的缓存读取成本（美元）。 |
| `cost.tiers[].cacheWrite` | number |  | 必填。每百万 token 的缓存写入成本（美元）。 |
| `headers` | object |  | 请求头。值的解析方式与 apiKey 相同。 |
| `reasoning` | boolean | `false` | 模型是否支持思考。 |
| `thinkingLevelMap` | object |  | 为每个思考级别发送给提供商的取值。字符串会原样发送给提供商；`null` 则隐藏该级别。未列出的级别使用提供商对 off 到 high 各级别的默认取值；xhigh 与 max 需显式启用，只有当映射为它们指定了字符串时才会提供。 |
| `promptCache` | object |  | 以秒为单位声明的提示词缓存存活时间（尽力而为），分别对应 short 与 long 保留层级。Pi 只预热已知存活时间的层级。 |
| `contextWindow` | number | `128000` | 上下文窗口，单位为 token。 |
| `maxTokens` | number | `16384` | 最大输出 token 数。 |
| `samplingParams` | object |  | 合并进每个请求体的字段。仅适用于 OpenAI 兼容 API。 |
| `samplingParamsByThinkingLevel` | object |  | 按思考级别设置的 samplingParams，在 samplingParams 之上合并。 |
| `compat` | [object](#%E5%85%BC%E5%AE%B9%E6%80%A7) |  | 提供商与模型级别的兼容性覆盖项。 |

### 图像模型

| 字段 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `type` | `"image"` |  | 必填。图像生成模型。 |
| `id` | string |  | 必填。发送给 API 的模型 ID。 |
| `name` | string |  | 显示名称，--model 匹配模式也会匹配它。 |
| `api` | string |  | 该模型使用的 API。必填，除非该条目替换的是提供商同类型同 ID 的模型——此时会沿用其 api；提供商级 api 仅适用于对话模型。 |
| `baseUrl` | string |  | 覆盖提供商的 baseUrl。 |
| `input` | `("text" \| "image")[]` | `["text"]` |  |
| `inputLimits` | [object](#%E8%BE%93%E5%85%A5%E9%99%90%E5%88%B6) |  |  |
| `cost` | object |  |  |
| `cost.input` | number |  | 必填。每百万 token 的输入成本（美元）。 |
| `cost.output` | number |  | 必填。每百万 token 的输出成本（美元）。 |
| `cost.cacheRead` | number |  | 必填。每百万 token 的缓存读取成本（美元）。 |
| `cost.cacheWrite` | number |  | 必填。每百万 token 的缓存写入成本（美元）。 |
| `cost.imageOutput` | number |  | 每百万 token 的图像输出成本（美元），适用于会生成图像的模型。图像输出 token 按此费率计费，其余输出（文本与推理）按 `output` 计费。未设置时，图像 token 按 `output` 计费。 |
| `cost.tiers` | `object[]` |  | 面向整个请求的定价分层。匹配到的最高输入阈值适用于整个请求。 |
| `cost.tiers[].inputTokensAbove` | number |  | 必填。当整个请求的输入超过此 token 数时使用该层级。 |
| `cost.tiers[].input` | number |  | 必填。每百万 token 的输入成本（美元）。 |
| `cost.tiers[].output` | number |  | 必填。每百万 token 的输出成本（美元）。 |
| `cost.tiers[].cacheRead` | number |  | 必填。每百万 token 的缓存读取成本（美元）。 |
| `cost.tiers[].cacheWrite` | number |  | 必填。每百万 token 的缓存写入成本（美元）。 |
| `headers` | object |  | 请求头。值的解析方式与 apiKey 相同。 |
| `output` | `("text" \| "image")[]` | `["image"]` | 输出模态。必须包含 "image"；"text" 表示模型还能返回文本。 |

### 决策模型

| 字段 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `type` | `"classifier"` |  | 必填。决策模型。 |
| `id` | string |  | 必填。发送给 API 的模型 ID。 |
| `name` | string |  | 显示名称，--model 匹配模式也会匹配它。 |
| `api` | string |  | 该模型使用的 API。必填，除非该条目替换的是提供商同类型同 ID 的模型——此时会沿用其 api；提供商级 api 仅适用于对话模型。 |
| `baseUrl` | string |  | 覆盖提供商的 baseUrl。 |
| `input` | `("text" \| "image")[]` | `["text"]` |  |
| `inputLimits` | [object](#%E8%BE%93%E5%85%A5%E9%99%90%E5%88%B6) |  |  |
| `cost` | object |  |  |
| `cost.input` | number |  | 必填。每百万 token 的输入成本（美元）。 |
| `cost.output` | number |  | 必填。每百万 token 的输出成本（美元）。 |
| `cost.cacheRead` | number |  | 必填。每百万 token 的缓存读取成本（美元）。 |
| `cost.cacheWrite` | number |  | 必填。每百万 token 的缓存写入成本（美元）。 |
| `cost.imageOutput` | number |  | 每百万 token 的图像输出成本（美元），适用于会生成图像的模型。图像输出 token 按此费率计费，其余输出（文本与推理）按 `output` 计费。未设置时，图像 token 按 `output` 计费。 |
| `cost.tiers` | `object[]` |  | 面向整个请求的定价分层。匹配到的最高输入阈值适用于整个请求。 |
| `cost.tiers[].inputTokensAbove` | number |  | 必填。当整个请求的输入超过此 token 数时使用该层级。 |
| `cost.tiers[].input` | number |  | 必填。每百万 token 的输入成本（美元）。 |
| `cost.tiers[].output` | number |  | 必填。每百万 token 的输出成本（美元）。 |
| `cost.tiers[].cacheRead` | number |  | 必填。每百万 token 的缓存读取成本（美元）。 |
| `cost.tiers[].cacheWrite` | number |  | 必填。每百万 token 的缓存写入成本（美元）。 |
| `headers` | object |  | 请求头。值的解析方式与 apiKey 相同。 |
| `contextWindow` | number |  | 必填。上下文窗口，单位为 token。 |
| `compat` | [object](#typesafe-system-one) |  | System One 决策模型 API 的兼容性设置。 |

## 模型覆盖

`modelOverrides` 的每个键都是某个内置对话模型或扩展提供对话模型的 ID。未知 ID 会被忽略。对象字段（如 `cost`）会与模型现有取值逐字段合并；其他字段则整体替换。`imageModelOverrides` 与 `classifierModelOverrides` 对图像模型与决策模型做同样的事，因此同 ID 的对话模型与图像模型可以分别修改。

| 字段 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `name` | string |  | 显示名称，--model 匹配模式也会匹配它。 |
| `reasoning` | boolean |  | 模型是否支持思考。 |
| `thinkingLevelMap` | object |  | 为每个思考级别发送给提供商的取值。字符串会原样发送给提供商；`null` 则隐藏该级别。未列出的级别使用提供商对 off 到 high 各级别的默认取值；xhigh 与 max 需显式启用，只有当映射为它们指定了字符串时才会提供。 |
| `input` | `("text" \| "image")[]` |  |  |
| `inputLimits` | [object](#%E8%BE%93%E5%85%A5%E9%99%90%E5%88%B6) |  |  |
| `cost` | object |  |  |
| `cost.input` | number |  | 每百万 token 的输入成本（美元）。 |
| `cost.output` | number |  | 每百万 token 的输出成本（美元）。 |
| `cost.cacheRead` | number |  | 每百万 token 的缓存读取成本（美元）。 |
| `cost.cacheWrite` | number |  | 每百万 token 的缓存写入成本（美元）。 |
| `cost.imageOutput` | number |  | 每百万 token 的图像输出成本（美元），适用于会生成图像的模型。图像输出 token 按此费率计费，其余输出（文本与推理）按 `output` 计费。未设置时，图像 token 按 `output` 计费。 |
| `cost.tiers` | `object[]` |  | 面向整个请求的定价分层。匹配到的最高输入阈值适用于整个请求。 |
| `cost.tiers[].inputTokensAbove` | number |  | 必填。当整个请求的输入超过此 token 数时使用该层级。 |
| `cost.tiers[].input` | number |  | 必填。每百万 token 的输入成本（美元）。 |
| `cost.tiers[].output` | number |  | 必填。每百万 token 的输出成本（美元）。 |
| `cost.tiers[].cacheRead` | number |  | 必填。每百万 token 的缓存读取成本（美元）。 |
| `cost.tiers[].cacheWrite` | number |  | 必填。每百万 token 的缓存写入成本（美元）。 |
| `promptCache` | object |  | 以秒为单位声明的提示词缓存存活时间（尽力而为），分别对应 short 与 long 保留层级。Pi 只预热已知存活时间的层级。 |
| `contextWindow` | number |  | 上下文窗口，单位为 token。 |
| `maxTokens` | number |  | 最大输出 token 数。 |
| `samplingParams` | object |  | 合并进每个请求体的字段。仅适用于 OpenAI 兼容 API。 |
| `samplingParamsByThinkingLevel` | object |  | 按思考级别设置的 samplingParams，在 samplingParams 之上合并。 |
| `headers` | object |  | 请求头。值的解析方式与 apiKey 相同。 |
| `compat` | [object](#%E5%85%BC%E5%AE%B9%E6%80%A7) |  | 提供商与模型级别的兼容性覆盖项。 |

### 图像模型覆盖

`imageModelOverrides` 的每个键都是某个图像模型的 ID。

| 字段 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `name` | string |  | 显示名称，--model 匹配模式也会匹配它。 |
| `input` | `("text" \| "image")[]` |  |  |
| `inputLimits` | [object](#%E8%BE%93%E5%85%A5%E9%99%90%E5%88%B6) |  |  |
| `cost` | object |  |  |
| `cost.input` | number |  | 每百万 token 的输入成本（美元）。 |
| `cost.output` | number |  | 每百万 token 的输出成本（美元）。 |
| `cost.cacheRead` | number |  | 每百万 token 的缓存读取成本（美元）。 |
| `cost.cacheWrite` | number |  | 每百万 token 的缓存写入成本（美元）。 |
| `cost.imageOutput` | number |  | 每百万 token 的图像输出成本（美元），适用于会生成图像的模型。图像输出 token 按此费率计费，其余输出（文本与推理）按 `output` 计费。未设置时，图像 token 按 `output` 计费。 |
| `cost.tiers` | `object[]` |  | 面向整个请求的定价分层。匹配到的最高输入阈值适用于整个请求。 |
| `cost.tiers[].inputTokensAbove` | number |  | 必填。当整个请求的输入超过此 token 数时使用该层级。 |
| `cost.tiers[].input` | number |  | 必填。每百万 token 的输入成本（美元）。 |
| `cost.tiers[].output` | number |  | 必填。每百万 token 的输出成本（美元）。 |
| `cost.tiers[].cacheRead` | number |  | 必填。每百万 token 的缓存读取成本（美元）。 |
| `cost.tiers[].cacheWrite` | number |  | 必填。每百万 token 的缓存写入成本（美元）。 |
| `headers` | object |  | 请求头。值的解析方式与 apiKey 相同。 |
| `output` | `("text" \| "image")[]` |  | 输出模态。必须包含 "image"；"text" 表示模型还能返回文本。 |

### 决策模型覆盖

`classifierModelOverrides` 的每个键都是某个决策模型的 ID。

| 字段 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `name` | string |  | 显示名称，--model 匹配模式也会匹配它。 |
| `input` | `("text" \| "image")[]` |  |  |
| `inputLimits` | [object](#%E8%BE%93%E5%85%A5%E9%99%90%E5%88%B6) |  |  |
| `cost` | object |  |  |
| `cost.input` | number |  | 每百万 token 的输入成本（美元）。 |
| `cost.output` | number |  | 每百万 token 的输出成本（美元）。 |
| `cost.cacheRead` | number |  | 每百万 token 的缓存读取成本（美元）。 |
| `cost.cacheWrite` | number |  | 每百万 token 的缓存写入成本（美元）。 |
| `cost.imageOutput` | number |  | 每百万 token 的图像输出成本（美元），适用于会生成图像的模型。图像输出 token 按此费率计费，其余输出（文本与推理）按 `output` 计费。未设置时，图像 token 按 `output` 计费。 |
| `cost.tiers` | `object[]` |  | 面向整个请求的定价分层。匹配到的最高输入阈值适用于整个请求。 |
| `cost.tiers[].inputTokensAbove` | number |  | 必填。当整个请求的输入超过此 token 数时使用该层级。 |
| `cost.tiers[].input` | number |  | 必填。每百万 token 的输入成本（美元）。 |
| `cost.tiers[].output` | number |  | 必填。每百万 token 的输出成本（美元）。 |
| `cost.tiers[].cacheRead` | number |  | 必填。每百万 token 的缓存读取成本（美元）。 |
| `cost.tiers[].cacheWrite` | number |  | 必填。每百万 token 的缓存写入成本（美元）。 |
| `headers` | object |  | 请求头。值的解析方式与 apiKey 相同。 |
| `contextWindow` | number |  | 上下文窗口，单位为 token。 |
| `compat` | [object](#typesafe-system-one) |  | System One 决策模型 API 的兼容性设置。 |

## 输入限制

参见[描述模型输入与缓存](models.md#%E6%8F%8F%E8%BF%B0%E6%A8%A1%E5%9E%8B%E8%BE%93%E5%85%A5%E4%B8%8E%E7%BC%93%E5%AD%98)。

| 字段 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `maxRequestBytes` | integer |  | 序列化后的提供商请求的最大字节数。 |
| `images` | object |  |  |
| `images.resize` | object |  | 在新图片进入对话历史之前应用的缓存安全缩放配置。 |
| `images.resize.maxWidth` | integer |  |  |
| `images.resize.maxHeight` | integer |  |  |
| `images.resize.maxBytes` | integer |  | base64 编码后负载的最大字节数。 |
| `images.resize.jpegQuality` | integer |  |  |
| `images.maxPerMessage` | integer |  | 单条提供商消息接受的最大图片数。 |
| `images.maxPerRequest` | integer |  | 单个提供商请求接受的最大图片数。 |

## 兼容性

`compat` 描述经过验证的、某个 API 在标准请求与响应行为上的差异。模型级取值逐字段覆盖提供商级取值。哪些字段生效取决于模型的 `api`。

### `openai-completions`

| 字段 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `supportsStore` | boolean |  | 提供商是否支持 store 字段。默认：根据 URL 自动检测。 |
| `supportsDeveloperRole` | boolean |  | 是否以 developer 角色而非 system 角色发送推理模型的系统消息（系统提示词与会话中途的系统消息）。默认：仅对 api.openai.com 为 true。 |
| `supportsReasoningEffort` | boolean |  | 提供商是否支持 reasoning_effort。默认：根据 URL 自动检测。 |
| `supportsUsageInStreaming` | boolean | `true` | 提供商是否支持 stream_options.include_usage（用于在流式响应中获取 token 用量）。 |
| `supportsFinishReason` | boolean | `true` | 流式响应是否包含 finish_reason。为 false 时，Pi 会在流结束时自行推断 stop 或 toolUse。 |
| `maxTokensField` | `"max_completion_tokens" \| "max_tokens"` |  | 用哪个字段表示最大 token 数。默认：根据 URL 自动检测。 |
| `requiresToolResultName` | boolean |  | 工具结果是否必须携带 name 字段。默认：根据 URL 自动检测。 |
| `requiresAssistantAfterToolResult` | boolean |  | 工具结果之后紧跟用户消息时，是否要求中间插入一条助手消息。默认：根据 URL 自动检测。 |
| `requiresNonNullAssistantContent` | boolean |  | 重放不含文本的助手消息（例如只包含工具调用的消息）时，是否必须发送 "" 而非 null 内容。默认：false。 |
| `requiresToolsWithToolHistory` | boolean |  | 当对话包含工具调用或工具结果时，不带工具的请求是否必须发送 "tools": []。位于 Anthropic 前面的某些代理（如较旧版本的 LiteLLM）需要此设置。默认：false，省略该字段。 |
| `requiresThinkingAsText` | boolean |  | 思考块是否必须转换为带 &lt;thinking> 分隔符的文本块。默认：根据 URL 自动检测。 |
| `requiresReasoningContentOnAssistantMessages` | boolean |  | 启用推理时，所有重放的助手消息是否必须包含空的 reasoning_content 字段。默认：根据 URL 自动检测。 |
| `thinkingFormat` | `"openai" \| "openrouter" \| "deepseek" \| "ant-ling" \| "together" \| "baseten" \| "zai" \| "qwen" \| "chat-template" \| "qwen-chat-template" \| "string-thinking"` |  | 推理（reasoning）或思考（thinking）参数的格式。省略时，Pi 会根据提供商 URL 自动检测格式。"openai" 使用 reasoning_effort，"openrouter" 使用 reasoning.effort，"deepseek"（已弃用的别名："ant-ling"）使用 thinking.type，并在受支持时附加 reasoning_effort，"together" 使用 reasoning.enabled 并在受支持时附加 reasoning_effort，"baseten" 使用可配置的 chat_template_args 并在受支持时附加 reasoning_effort，"zai" 使用 thinking.type，"qwen" 使用顶层的 enable_thinking，"qwen-chat-template" 使用 chat_template_kwargs.enable_thinking 与 preserve_thinking，"chat-template" 使用可配置的 chat_template_kwargs，"string-thinking" 使用顶层的 thinking。 |
| `chatTemplateKwargs` | object |  | 当 thinkingFormat 为 "chat-template" 时以 chat_template_kwargs 发送的 kwargs。用 $var 配合 "thinking.enabled"、"thinking.effort" 或 "thinking.budget" 表示由 Pi 控制的值。 |
| `chatTemplateArgs` | object |  | 当 thinkingFormat 为 "baseten" 时以 chat_template_args 发送的参数。用 $var 配合 "thinking.enabled"、"thinking.effort" 或 "thinking.budget" 表示由 Pi 控制的值。 |
| `openRouterRouting` | object |  | OpenRouter 提供商路由偏好。控制 OpenRouter 将请求路由到哪些上游提供商。以 provider 字段的形式随 OpenRouter API 请求体发送。参见 https://openrouter.ai/docs/guides/routing/provider-selection。 |
| `vercelGatewayRouting` | object |  | Vercel AI Gateway 路由偏好。控制网关将请求路由到哪些上游提供商。参见 https://vercel.com/docs/ai-gateway/models-and-providers/provider-options。 |
| `zaiToolStream` | boolean | `false` | z.ai 是否支持顶层的 tool_stream（用于流式返回工具调用增量）。 |
| `thinkingTokenBudgetField` | `"thinking_token_budget" \| "thinking_budget" \| "thinking_budget_tokens"` |  | 用于限制 thinkingBudgets 推理 token 数的顶层请求字段。在这些端点上，推理与回答共享 max_tokens。"thinking_token_budget" 对应 vLLM，"thinking_budget" 对应 Qwen、DashScope 或 SGLang，"thinking_budget_tokens" 对应 llama.cpp。默认关闭，且生成的目录不设置该字段。 |
| `supportsThinkingTokenBudget` | boolean | `false` | thinkingTokenBudgetField 的别名，等价于 "thinking_token_budget"（vLLM）。建议改用 thinkingTokenBudgetField。 |
| `supportsOpenAIGrammarTools` | boolean | `false` | 提供商是否支持带 Lark 或正则语法格式的 OpenAI 自定义工具。为 false 时，受语法约束的工具会回退为普通函数工具。生成的目录会为具备相应能力的模型启用此项。 |
| `supportsMidConvoSystemMessages` | boolean | `false` | 具体模型是否接受对话开始之后的 system 或 developer 消息。为 false 时，后续系统消息会并入开头的系统消息。生成的目录会为已验证的模型启用此项。 |
| `supportsMidConvoToolAdditions` | boolean | `false` | 系统消息能否在对话中途引入额外的工具。需要 supportsMidConvoSystemMessages。生成的目录会为具备相应能力的模型启用此项。 |
| `supportsStrictMode` | boolean | `false` | 提供商是否支持工具定义中的 strict 字段。生成的具备相应能力的模型会显式启用它。 |
| `cacheControlFormat` | `"anthropic"` |  | 提示词缓存的缓存控制约定。Anthropic 会把 cache_control 标记应用到系统提示词、最后一个工具定义，以及最后一条 user、assistant 或工具结果文本内容上。 |
| `sendSessionAffinityHeaders` | boolean |  | 是否发送来自 options.sessionId 的会话亲和性（session affinity）数据。默认：OpenRouter 端点为 true，其余为 false。 |
| `sessionAffinityFormat` | `"openai" \| "openai-nosession" \| "openrouter"` |  | 会话亲和性请求头格式。openai 发送 session_id、x-client-request-id 与 x-session-affinity；openai-nosession 发送 x-client-request-id 与 x-session-affinity；openrouter 发送 x-session-id。不影响 prompt_cache_key。默认：自动检测。 |
| `promptCacheKeyMode` | `"auto" \| "enabled" \| "disabled"` |  | 控制 prompt_cache_key 请求字段。auto 在发往 api.openai.com 时，或在 supportsLongCacheRetention 为 true 且使用长缓存保留时发送该字段；enabled 在缓存生效时始终发送，供兼容的代理使用；disabled 从不发送。默认：auto。 |
| `supportsLongCacheRetention` | boolean |  | 提供商是否支持长提示词缓存保留（视格式而定：prompt_cache_retention: "24h" 或 Anthropic 风格的 cache_control.ttl: "1h"）。默认：根据提供商与 URL 自动检测。 |
| `vllmPriority` | number |  | 以顶层 priority 请求字段发送的 vLLM 调度器优先级。值越小越早处理，服务器默认值为 0。仅在配合 --scheduling-policy priority 时有意义。默认关闭，且生成的目录不设置该字段。 |

### `openai-responses`

同样适用于 `azure-openai-responses` 与 `openai-codex-responses`。

| 字段 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `supportsDeveloperRole` | boolean | `true` | 提供商是否支持以 developer 角色代替 system。 |
| `supportsMidConvoSystemMessages` | boolean | `false` | 具体模型是否接受对话开始之后的 developer 或 system 消息。为 false 时，后续系统消息会并入开头的系统消息。生成的目录会为已验证的模型启用此项。 |
| `sessionAffinityFormat` | `"openai" \| "openai-nosession" \| "openrouter"` |  | 会话亲和性请求头格式。openai 发送 session-id 与 x-client-request-id；openai-nosession 发送 x-client-request-id；openrouter 发送 x-session-id。不影响 prompt_cache_key。默认：自动检测。 |
| `promptCacheKeyMode` | `"auto" \| "enabled" \| "disabled"` |  | 控制 prompt_cache_key 请求字段。auto 与 enabled 在缓存生效时始终发送；disabled 从不发送，供会拒绝该字段的兼容代理使用。默认：auto。 |
| `supportsLongCacheRetention` | boolean | `true` | 提供商是否支持长提示词缓存保留。在 GPT-5.6 及更高版本上使用 prompt_cache_options.ttl: "30m"，在更早的模型上使用 prompt_cache_retention: "24h"。 |
| `supportsStrictMode` | boolean |  | 提供商是否支持严格的 JSON schema 函数工具。默认值因 API 而异；生成的 OpenAI 模型会显式启用。 |
| `supportsOpenAIGrammarTools` | boolean | `false` | 是否发送带 Lark 或正则语法格式的 OpenAI 自定义工具。为 false 时，受语法约束的工具会回退为普通函数工具。生成的目录会为具备相应能力的模型启用此项。 |
| `supportsAdditionalTools` | boolean | `false` | 模型是否支持锚定在消息上的 additional_tools 输入项。 |
| `supportsToolSearch` | boolean | `false` | 模型是否支持由客户端执行的工具搜索，用于会话记录（transcript）锚定的添加项。 |
| `supportsExplicitPromptCacheMode` | boolean | `false` | 模型是否接受 prompt_cache_options。较旧的 OpenAI 模型会拒绝该参数。 |
| `supportsMidConvoEffort` | boolean | `false` | 思考级别变更是否以 configuration_update 输入项的形式发送（而非修改 reasoning.effort），从而使变更保留提示词缓存。openai-responses 与 openai-codex-responses API 会使用它；在 openai 提供商上以 Sign in with ChatGPT 登录时会被忽略。 |
| `supportsMaxOutputTokens` | boolean | `true` | 提供商是否接受 max_output_tokens。某些 Codex 协议的网关会拒绝它。 |

### `anthropic-messages`

| 字段 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `supportsEagerToolInputStreaming` | boolean | `true` | 提供商是否接受每个工具的 eager_input_streaming。为 false 时，Anthropic 提供商会省略 tools[].eager_input_streaming，并在启用工具的请求上发送旧的 fine-grained-tool-streaming-2025-05-14 beta 请求头。 |
| `supportsLongCacheRetention` | boolean | `true` | 提供商是否通过 cache_control.ttl 支持 Anthropic 长缓存保留。 |
| `sendSessionAffinityHeaders` | boolean |  | 启用缓存时，是否发送来自 options.sessionId 的 x-session-affinity。Fireworks 等利用会话亲和性做提示词缓存路由的提供商需要它；发往同一副本的请求可最大化缓存命中。默认：OpenRouter 端点为 true，其余为 false。 |
| `sessionAffinityFormat` | `"openrouter"` |  | 会话亲和性格式。openrouter 发送 x-session-id；未设置时发送 x-session-affinity。 |
| `supportsCacheControlOnTools` | boolean | `true` | 提供商是否支持工具定义上的 Anthropic 风格 cache_control 标记。为 false 时，工具参数中会省略 cache_control。Fireworks 等 Anthropic 兼容提供商不支持工具上的该字段，可能会拒绝或忽略它。 |
| `supportsTemperature` | boolean | `true` | 模型是否接受 Anthropic 的 temperature 请求字段。Claude Opus 4.7 及更高版本会拒绝非默认值。 |
| `forceAdaptiveThinking` | boolean | `false` | 是否不顾模型 ID 而强制自适应思考（adaptive thinking，即 thinking.type: adaptive 加 output_config.effort）。需要自适应思考的内置模型会在生成的元数据中设置此项。自定义 Anthropic 兼容提供商可为任何上游要求自适应格式的模型把它设为 true。对被覆盖的内置模型，设为 false 可退出此行为。 |
| `allowEmptySignature` | boolean | `false` | 是否重放空的思考签名，而不是把思考转换为文本。 |
| `supportsStrictTools` | boolean | `false` | 提供商是否支持 Anthropic 严格工具 schema。生成的 Anthropic 模型会显式启用。 |
| `supportsMidConvoEffort` | boolean | `false` | 具体模型的传输层是否支持仅含 effort 的系统消息与思考绑定控制。 |
| `supportsMidConvoSystemMessages` | boolean | `false` | 具体模型是否接受对话内部的 system 角色消息。为 false 时，后续系统消息会并入顶层系统提示词。 |
| `supportsMidConvoToolChanges` | boolean | `false` | 具体模型是否接受对话中途的 tool_addition 与 tool_removal 块。需要 supportsMidConvoSystemMessages。 |
| `supportsMessageThreads` | boolean |  | 端点是否支持 Anthropic 消息线程（message threads）——携带会话 ID 的请求可以只发送新消息并从上一条回复继续。默认：baseUrl 位于 api.anthropic.com 时为 true，其余为 false。对会转发 thread 请求字段的网关请设为 true。 |
| `allowedFallbackModels` | `object[]` |  | Anthropic 在服务器端拒绝时允许回退到的模型，附带回退响应所用的本地定价元数据。缺失或为空时，调用方必须省略回退项；对没有可用回退目标的模型，Anthropic 会拒绝该字段。 |

### `bedrock-converse-stream`

| 字段 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `supportsStrictMode` | boolean | `false` | 模型是否支持 Bedrock 严格工具 schema。 |
| `supportsReasoningReplay` | boolean | `true` | 模型是否接受来自先前助手消息的推理块。为 false 时，先前的推理不会回传。生成的目录会对 Kimi K3 模型禁用此项——它们在 Converse 上收到推理块时会失败。 |

### `mistral-conversations`

| 字段 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `supportsMidConvoSystemMessages` | boolean | `false` | 具体模型是否接受对话开始之后的系统消息。为 false 时，后续系统消息会并入开头的系统消息。 |
| `supportsStrictMode` | boolean | `false` | 模型是否支持严格（受 schema 约束）的函数工具。 |

### `google-generative-ai`

同样适用于 `google-vertex`。

| 字段 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `supportsStrictMode` | boolean |  | 模型是否通过 Gemini 的 VALIDATED 函数调用模式强制严格工具。内置目录会为 Gemini 3 及更高版本设置此项。省略时：模型 ID 含 gemini-3 或更高版本（如 gemini-3-pro 或 vendor-gemini-4-argon）的为 true，其余为 false。对以不带版本号的 ID 提供的 Gemini 3+ 模型（如 gemini-helium），请设为 true。 |
| `thinkingConfig` | `"level" \| "budget"` |  | 模型如何接收思考设置。"level" 发送 thinkingConfig.thinkingLevel（Gemini 3 及更高版本、Gemma 4），"budget" 以 token 为单位发送 thinkingConfig.thinkingBudget（Gemini 2.5）。内置目录会设置此项。省略时：Gemini 3 Pro 或 Flash、Gemini 4 及更高版本、gemini-flash-latest、gemini-flash-lite-latest 与 Gemma 4 的模型 ID 为 "level"，其余为 "budget"。对以不带版本号的 ID 提供的 Gemini 3+ 模型（如 gemini-helium），请设为 "level"。 |
| `requiresToolCallId` | boolean |  | 函数调用与响应是否必须携带工具调用 ID。内置目录会为 Gemini 3 及更高版本设置此项。省略时：模型 ID 含 gemini-3 或更高版本、以及 claude-* 与 gpt-oss-* 模型的为 true，其余为 false。对以不带版本号的 ID 提供的 Gemini 3+ 模型（如 gemini-helium），请设为 true。 |

### `typesafe-system-one`

同样适用于 `cloudflare-workers-ai-system-one`。

| 字段 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `imageInput` | `"assets" \| "images" \| "state-image-urls"` |  | 服务如何接收决策模型的图片。"assets" 发送 TypeSafe 的 assets 映射（PNG 与 JPEG）并从状态中引用这些图片，符合 TypeSafe 与 Workers AI 上 Jev 的预期。"images" 发送 Clef 的 data URL 形式 images 列表（PNG、JPEG 与 WebP；数量受模型的 inputLimits.images.maxPerRequest 上限约束），符合 Workers AI 上 Clef 的预期。"state-image-urls" 把 image_url 部分放在状态之前，符合 OpenRouter 的预期；OpenRouter 会丢弃 assets 且不报错。根据提供商、baseUrl 与模型 ID 自动检测。决策模型会从提供商级 compat、其 models 条目以及其 classifierModelOverrides 条目读取该值。 |
| `sendImageOptInHeader` | boolean |  | 带图片的请求是否发送 TypeSafe-Danger-Zone-Images: true 请求头——TypeSafe 自有 API 的实验性图片输入要求该头。对 typesafe-system-one API 默认为 true，除非模型被检测为 OpenRouter。 |
