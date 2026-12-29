---
sidebar_label: "一次请求的一生"
description: "跟随一次 acompletion 调用，从 litellm.Router 出发，穿过 Rust 核心，抵达提供商再返回。"
---

# 一次请求的一生

<SinceVersion v="1.110.0" />

本页跟随一次 `await router.acompletion(model="gpt-4o", messages=...)`，从门面出发，穿过核心，抵达提供商再返回。其他端点方法（`aembedding`、`aresponses`、`aanthropic_messages`、files 与 batches 包装器等）走同一条路径，只是操作不同。

## 结构

回退包着重试，重试包着单次尝试。每次尝试会挑选一份部署，并用该部署的参数调用 `litellm.<op>`，因此一次重试可以落在另一份部署上。

![Router.acompletion 依次穿过回退、重试与单次尝试，抵达 litellm.acompletion 与提供商 HTTP 调用](../img/request-lifecycle-1.svg)

路由器把提供商调用的 `max_retries` 设为 0，这样提供商 SDK 和 HTTP 客户端都不会自行重试。路由器的循环是唯一的重试循环，这正是每次重试都能挑到不同部署的原因。

`litellm.acompletion` 就是 SDK 用户调用的那个函数。路由器不直接与提供商通信：它选好参数，剩下的交给提供商转换层。

响应会把选中的部署 id 放在 `response._hidden_params["model_id"]` 里。代理会在 `x-litellm-model-id` 响应头中报告它，同时附上这次调用用到的模型组、重试与回退信息。

## 逐步走一遍

`RustCore.acompletion` 把调用变成一次 `RouterCoreHandle.start("acompletion", request)`，并驱动它返回的各个步骤。循环本身在 `litellm-rust/crates/router-core/src/call.rs`，每次尝试运行的挑选逻辑在 `select.rs`。

![一次 acompletion 调用的编号时序：Router、RustCore 驱动、核心的各步骤、缓存的读取与写入、经 PythonHost 抵达提供商的尝试，以及带路由头的响应](../img/request-lifecycle-2.svg)

有几个细节值得了解。

核心会把尝试的错误转换成带失败类别的 `AttemptError`（速率限制、上下文窗口、内容政策、认证、超时等），附上状态码和可能的 `Retry-After`。重试、回退与冷却规则读取这些事实。

核心自己通过缓存步骤记录每个结果，紧跟在尝试之后，因此任何东西都不依赖日志回调是否触发。路由事件（`Selected`、`AttemptFailed`、`CooldownSet`、`Retry`、`Fallback`、`RetriesExhausted` 等）随每个步骤一起捎带。驱动把它们交给宿主的观察者，并用它们标记请求元数据、抛出调用方所期望的异常。

流式尝试会被推迟。核心在流打开时计入该请求。流结束时，由宿主的流包装器上报成功（带最终用量），或流中断时的失败。若流在调用方拿到任何内容之前就中断，会询问核心还有哪些部署可以接手（`call/stream.rs`）。

有状态的策略，例如基于延迟和基于用量的路由，从 litellm 的日志回调中学习，并把计数器保存在 Python 里。当核心请求一次挑选时，它们在 `litellm/router_rust/steps/selection.py` 中运行。

## 同步路径

`router.completion()` 与其他同步方法运行同一个循环。`RustCore._call_sync` 在调用线程上驱动同样的步骤，sleep 步骤会阻塞该线程。代理对每个请求都使用异步方法。
