---
sidebar_label: "核心与宿主"
description: "LiteLLM Router 如何拆分为 Python 门面、Rust 路由核心，以及负责运行提供商调用的宿主。"
---

# 核心与宿主

<SinceVersion v="1.110.0" />

路由器分为三层。`litellm.Router` 是调用方使用的一层薄薄的 Python 门面。它背后是 Rust crate `litellm-router-core`（即核心），负责做出每一个路由决策，并持有这些决策所需的状态。核心只通过一个宿主（host）与外界打交道，由宿主运行提供商调用，以及其他一切需要核心所在进程中的活跃对象的事情。本页解释这一拆分，以及为什么边界画在这里。

![litellm.Router 与 RustCore 驱动位于 Rust crate 之上，crate 把步骤交给 PythonHost，由 PythonHost 调用提供商](../img/core-and-hosts-1.svg)

## 核心持有什么

核心持有路由决策及其状态。

- 部署注册表、它的索引以及部署构建
- 名称解析、过滤链与 `simple-shuffle`
- 团队、访问组、访问窗口与 PTU 份额
- 路由组、调用前检查决策、健康检查路由与 order 过滤器
- 调用循环：重试、重试策略、回退、order 回退、加权故障转移与流恢复
- 冷却、允许失败次数计数器与用量，通过路由缓存写入
- 模型信息与模型组信息，由宿主上报的内容合并而来

核心做出的一切决策，都是它的配置、请求、路由缓存以及宿主给出的答案的函数。它从不读取进程全局变量，从不调用提供商，也从不 await Python。正因如此，核心才能用一个脚本化的宿主来测试，也才能移植到非 Python 的宿主上。

## 宿主回答什么

核心以步骤的形式请求所需内容，由宿主回答。每一次尝试都是一个步骤：核心挑选部署，宿主运行调用，核心记录结果。核心内部不存在第二条尝试路径。`Host` trait（`litellm-rust/crates/router-core/src/host.rs`）把这些宿主调用（hostcall）归为一组。

| 宿主调用 | 核心需要什么 |
| --- | --- |
| `invoke` | 在一份部署上运行一次尝试 |
| `select` | 用 Python 实现的策略，或路由插件、标签或纯文本阶段 |
| `pre_route` | 在一次挑选解析其名称之前的子路由器与会话绑定，或由自定义策略完成的一次完整挑选 |
| `pre_call_facts`、`callback_filters`、`routing_plugin_models`、`provider_request` | 需要活跃对象的事实与过滤器，例如 Token 计数、`CustomLogger` 过滤器，以及裸模型名对应的提供商 |
| `allow_fallback`、`refuses_fallbacks` | 跨组回退之前的访问与预算检查，以及回退链的字典目标是否被拒绝 |
| `secrets`、`validate`、`provider`、`added` | 部署构建，一次一份部署 |
| `model_info` | 模型信息查询期间的成本映射与能力查找 |
| `sleep`、`observe`、`cache` | 退避、路由事件，以及所有路由状态所在的共享存储 |

一段逻辑放在哪里的规则很简单。如果这个决策只需要配置、请求、路由状态和朴素的事实，它就属于核心。如果它需要一个活跃对象，例如有状态的策略、日志回调或提供商 SDK，宿主就运行这一部分，并把一个朴素的答案交给核心。决策仍由核心来做。调用前检查展示了这个模式：宿主统计提示词的 Token 并查找上下文窗口，核心决定丢弃哪些部署。

## 今天的宿主

如今核心运行在 Python 进程内，处于 `PythonHost`（`litellm/router_python_host.py`）和 `litellm/router_rust/` 下的模块之中。

- `invoke/` 运行一次尝试。`litellm/router_attempt.py` 为核心挑出的部署构建关键字参数，`PythonHost.invoke(op)` 用这些参数调用 `litellm.<op>`。端点包装器、流包装器、`max_parallel_requests` 槽位以及重试与回退元数据都住在这里。这里不做挑选、重试、回退，也不记录冷却
- `steps/` 回答那些需要活跃 Python 对象的宿主调用：有状态的策略、子路由器、调用前事实、`Router(plugins=[...])` 对象、`CustomLogger` 过滤器以及调用方访问事实
- `surface/` 在核心的状态之上维护 Python `Router` API。`registry()`、`model_list`、索引和 `names()` 从核心读取，对它们的每一次写入都变成一个变更集

一个在 Rust 网关内部原生回答这些步骤的宿主，将完全不需要 `surface/`。通过 `Host::supports` 和 `Host::can_select`，它会在路由器构建时就拒绝需要 Python 对象的配置，而不是在请求中途失败。

## 驱动核心

`RustCore` 持有一个 `RouterCoreHandle`。一次调用以 `RouterCoreHandle.start(op, request)` 开始，然后进入循环：每个 `RouterCall.next(answer)` 都会运行核心，直到它需要只有宿主能给出的东西，并把这一需求作为一个步骤返回。`select()` 与模型信息查询也以同样的方式驱动。

![一次调用的步骤循环：驱动读取冷却，尝试部署 a 并得到 429，记录一次冷却，尝试部署 b，并带着路由头返回它的响应](../img/core-and-hosts-2.svg)

每个步骤还携带自上一步以来的路由事件（`Selected`、`AttemptFailed`、`CooldownSet`、`Retry`、`Fallback` 等）。驱动把它们交给宿主的观察者，用于告警和指标，并用它们来标记请求的元数据，以及抛出调用方所期望的异常。

## 结果由核心记录

核心自己通过缓存步骤记录每次尝试的结果，紧跟在尝试之后，因此任何东西都不依赖日志回调是否触发。流式尝试会被推迟：核心在流打开时计入该请求，流结束时由宿主的流包装器上报成功（带最终用量）或失败。

## 公开接口

路由器之外的代码只使用端点方法和八个入口点，别无其他：`registry()`、`settings()`、`health()`、`select()`、`apply()`、`observe()`、`register_plugin()` 和 `retire()`。路由插件拿到的是带同样视图的 `RoutingContext`，而不是 Router。`tests/code_coverage_tests/router_surface_check.py` 维护着一份外部代码可触达成员的允许清单，而且这份清单只允许缩小。参见[入口点](../api_reference/entry_points.md)。

## 配置是静态的

`Router(**arguments)` 把它的参数冻结成一份 `RouterConfig`，核心由它构建。此后，`apply(ChangeSet(...))` 是更改部署或配置的唯一途径。路由器在服务期间读取的进程设置，例如 `litellm.num_retries`、回退清单、模型成本映射和回调清单，以带版本的 `RouterDynamicConfig` 快照形式到来，因此核心从不读取全局变量。

![路由器的配置如何抵达核心：构造参数冻结为 RouterConfig，进程设置快照为 RouterDynamicConfig，后续更改走 apply(ChangeSet)](../img/core-and-hosts-3.svg)

## 应用宿主

另外，路由器还需要一些只有代理才有的答案，例如 Vertex 透传凭据，以及调用方能否使用某团队的自动路由器。它向一个 `RouterHost`（`litellm/router_host.py`）询问。当代理可以被导入时，它就是代理的 `ProxyRouterHost`；否则是一个默认实现，会拒绝团队自动路由器。
