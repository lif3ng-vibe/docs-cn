---
title: "把 LiteLLM 从 OpenTelemetry v1 迁移到 v2"
sidebar_label: "迁移到 OpenTelemetry v2"
description: "把 LiteLLM AI 网关的追踪从 OpenTelemetry v1 迁到 v2：根 span、防护栏与推理 span 的变化，旧属性名，上线与回滚。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 迁移到 OpenTelemetry v2

OpenTelemetry v2 是对 LiteLLM 追踪的重写。HTTP 服务端 span 由标准的 FastAPI 插桩负责，而不是由 LiteLLM 负责；span 模型是带类型的；供应商属性词汇通过映射器链组合而成。本指南介绍从 [v1 OpenTelemetry 集成](./opentelemetry_integration)迁到 [v2](./opentelemetry_v2) 时会有哪些变化，以及如何在不破坏现有仪表板的前提下完成迁移。

## 开启 v2

如果你目前用的是基于 SDK 的 `langfuse` 回调，请改为遵循 [Langfuse SDK 迁移到 OpenTelemetry v2 指南](./langfuse_to_otel_v2_migration)。替换该回调会改变摄取量、内容捕获与元数据语义。这里的说明只覆盖既有的 OTel 回调。

设置功能开关并重启代理：

```shell
LITELLM_OTEL_V2=true
```

你现有的 `OTEL_*` 环境变量与回调会继续工作，因此对很多部署来说这是唯一需要做的改动。该开关只在启动时读取一次。

## 有哪些变化

这些差异没有一条是悄无声息的；每一条都能在仪表板里被检索到，所以请把依赖它的查询一并迁移。

### 根 span 的名称

v1 的日志器自己创建根 span 并命名为 `Received Proxy Server Request`。v2 让 FastAPI 插桩接管根 span，以路由命名，例如 `POST /v1/chat/completions`，并在其上打上 `http.route`。任何按字面量 `Received Proxy Server Request` 过滤的已保存查询或告警，都需要改为按路由名或按 `http.route` 过滤。

### 防护栏 span 的位置变化

在 v1 中，防护栏 span 是 `litellm_request` span 的子级。在 v2 中，它是 LLM 调用 span 的兄弟节点，直接挂在请求根之下，因为调用前（pre-call）防护栏在 LLM 调用尚未存在时就要运行。原本从推理 span 向下遍历寻找防护栏 span 的查询，应改为指向请求根。

### 推理 span 的名称与类型

v1 默认把推理 span 命名为 `litellm_request`，只有在你显式启用实验性语义约定时才使用 `{operation} {model}`。v2 一律命名为 `{operation} {model}`，例如 `chat {{openai_large}}`，span 类型为 `CLIENT`。

### 供应商选择

v1 通过属性代码中的一个分支，根据回调名称挑选一种供应商属性风格。v2 通过映射器链组合词汇：规范的 `genai` 映射器始终存在，预设在其上叠加供应商映射器。配置一个预设回调仍然是你选择供应商的方式；只是底层机制变了，它现在允许你把多套词汇叠加到同一个 span 上。

### 身份打标

v1 用显式的逐 span 代码把团队与密钥身份打到每个 span 上。v2 把一小份身份值白名单一次性提升到 OpenTelemetry Baggage，再由一个 span 处理器把它们复制到每个 span 上。这对仪表板通常不可见，因为产生的键（`litellm.team.id`、`litellm.api_key.hash` 等）表达的是同样的含义；区别在于这份集合现在是一份显式、可配置的白名单。见 [Identity baggage](/docs/observability/opentelemetry_v2)。

### 成功状态

v1 把成功的 span 状态设为 `OK`。v2 让它保持 `UNSET`——这是与 FastAPI 服务端 span 一致的语义约定默认值——只在真正出错时才设为 `ERROR`。以状态 `OK` 为条件的告警应改为统计非错误 span。

### 多于一个收集器

v1 没有收集器列表。要从 LiteLLM 自身导出到第二个收集器，需要为每个收集器写一个 Python handler，并在额外的那些 handler 上设置 `skip_set_global=True`，而且只有第一个 handler 能收到代理的根、认证与数据库 span，其余收集器只会收到父级永远等不到的 LLM span。v2 从 config.yaml 的 `callback_settings.otel.exporters` 读取收集器列表，并把完整的追踪发给其中每一个；见 [Send to more than one collector](./opentelemetry_v2#send-to-more-than-one-collector)。切换时，把每个收集器都放进这份列表——第一个 handler 也在内，即使它来自 `OTEL_ENDPOINT`，因为这份列表会取代 `OTEL_ENDPOINT` 来决定追踪去向。然后把 `otel` 加进 `litellm_settings.callbacks`（列表在被读取之前需要它），再删掉那些 Python handler。v1 会忽略这份列表，所以 `LITELLM_OTEL_V2` 未开启时它什么也不做。

## 在切换期保留旧属性名

v2 默认内置了一个向后兼容映射器（`LITELLM_OTEL_LEGACY_COMPAT=true`），它会用旧的 Traceloop 键名（`gen_ai.system`、`gen_ai.usage.prompt_tokens`、`gen_ai.usage.completion_tokens`、`llm.is_streaming` 等）与规范键并列发出相同的数据。这正是渐进迁移成为可能的原因：开启 v2 后，读取旧 token 计数键与提供商键的仪表板仍能工作。你可以按自己的节奏把每条查询迁到规范的 `gen_ai.*` 键，然后设置 `LITELLM_OTEL_LEGACY_COMPAT=false` 去掉重复数据。

## 一个安全的上线流程

1. 在 staging 用 `LITELLM_OTEL_V2=true` 开启 v2，保持 `legacy_compat` 开启（默认值）。
2. 确认追踪已到达且树形结构正确：每个请求一个服务端 span，其下是 LLM 调用 span，防护栏为兄弟节点。
3. 针对变化后的 span 名称与成功状态变化，更新仪表板与告警。
4. 把属性查询从旧键名迁到规范的 `gen_ai.*` 键。
5. 设置 `LITELLM_OTEL_LEGACY_COMPAT=false` 并确认没有任何东西坏掉。
6. 推广到生产环境。

## 回滚

设置 `LITELLM_OTEL_V2=false`（或直接取消该变量）并重启。LiteLLM 会用你已经配置好的同一批 `OTEL_*` 变量与回调回退到 v1 日志器，因此回滚不需要其他改动。
