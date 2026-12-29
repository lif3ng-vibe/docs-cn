---
sidebar_label: "代码地图"
description: "LiteLLM 仓库中路由器各部分代码所在的文件。"
---

# 代码地图

<SinceVersion v="1.110.0" />

路由器代码的存放位置。路径相对于仓库根目录。

![路由器代码地图：Python 门面及其模块通向 RustCore 步骤驱动器、router_rust 步骤模块、python-bridge crate 与 router-core crate](../img/code-map-1.svg)

## Python

| 文件 | 内容 |
| --- | --- |
| `litellm/router.py` | `Router`，门面。它负责构建配置、选定核心，并把每个成员委托出去 |
| `litellm/router_api.py` | 入口视图与类型（参见[入口](entry_points.md)），以及 `ROUTER_INIT_ARGS` 与 `apply_changes` |
| `litellm/router_core.py` | `RouterCore` 协议与 `make_core` |
| `litellm/router_config.py` | `RouterConfig`、`RouterDynamicConfig`，以及路由器中唯一读取 `litellm.*` 设置的地方 |
| `litellm/router_deprecated.py` | `DeprecatedRouterMembers`，带 `DeprecationWarning` 的旧成员名 |
| `litellm/router_python_host.py` | `PythonHost`，Python 进程内的宿主：端点函数、sleep、动态配置、回调、缓存 |
| `litellm/router_host.py` | `RouterHost`，只有应用程序才能回答的部分；以及带代理版本号的 `litellm/proxy/_router_host.py` |
| `litellm/router_strategy/` | 有状态策略、`lar1`、子路由器、预算限制器与标签路由。核心通过 select 与 pre-route 步骤访问它们 |
| `litellm/router_utils/` | 宿主使用的辅助工具，如冷却缓存、健康状态缓存、调用前检查与响应头 |
| `litellm/litellm_core_utils/` | 路由器与其他模块共享的辅助工具，如通配匹配、PTU 份额、重试与回退响应头 |
| `litellm/types/router.py` | `Deployment`、`RoutingGroup`、`RetryPolicy` 等配置类型 |
| `litellm/proxy/route_llm_request.py` | 把代理请求映射到 Router 的端点方法 |

### `litellm/router_rust/`

核心在 Python 侧所需的全部内容。

| 路径 | 内容 |
| --- | --- |
| `core.py` | `RustCore`，异步与同步调用的步骤驱动器 |
| `steps/` | 需要真实 Python 对象的步骤的应答：`selection.py`（策略）、`prerouting.py`（子路由器、会话绑定、自定义策略）、`precall.py`（调用前事实）、`plugins.py`（`Router(plugins=[...])`）、`callbacks.py`（`CustomLogger` 过滤器）、`access.py`（调用方访问事实） |
| `invoke/` | 一次尝试：`endpoints.py`（端点包装器）、`shaping.py`（请求与响应整形）、`streaming.py`（在流结束时上报结果的流包装器）、`slots.py`（`max_parallel_requests`）、`walk.py`（重试与回退元数据）、`prompt_management.py`、`websocket.py` |
| `surface/` | 覆盖核心状态的 Python `Router` API：`registry.py`、`model_list.py`、`indexes.py`、`members.py`、`model_info.py`、`settings.py`、`health.py`、`health_routing.py`、`retries.py`、`fallbacks.py`、`alerting.py`、`replay.py` |

`litellm/router_attempt.py` 为核心选定的部署构建一次尝试所需的关键字参数。它不做选择、不重试，也不记录任何东西。

## Rust

`litellm-rust/crates/router-core/src/`。

| 文件 | 内容 |
| --- | --- |
| `lib.rs` | `Router`、`RouterBuilder`，以及 crate 概览 |
| `config.rs` | `RouterConfig`、`RouterDynamicConfig`、`Op`、`RoutingStrategy`，以及重试与允许失败次数策略 |
| `registry.rs` | `Registry`、`Deployment`、`ChangeSet`、`deployment_id` |
| `build.rs` | 用宿主的 `secrets`、`validate`、`provider` 与 `added` 步骤从配置构建部署 |
| `resolve.rs` | 名称解析，`_common_checks_available_deployment` 的移植 |
| `select.rs` | 过滤链与 `simple-shuffle` |
| `access.rs`、`ptu.rs`、`health_routing.rs`、`precall.rs` | 访问组与访问窗口、PTU 份额、健康检查与调用前过滤器 |
| `prerouting.rs`、`routing_plugins.rs`、`routing_groups.rs` | 预路由、路由插件候选与路由组成员 |
| `strategy.rs`、`weights.rs` | 每次挑选使用哪种策略，以及按请求的权重 |
| `call.rs`、`call/stream.rs` | 带重试、回退与加权故障转移的调用循环，以及流恢复 |
| `retry.rs`、`fallback.rs`、`mock.rs` | 重试规则、回退列表，以及 `mock_testing_*` 故障 |
| `health.rs` | 冷却、允许失败次数、用量，以及缓存键 |
| `cache.rs` | `RouterCache` 与一个供测试用的内存实现 |
| `settings.rs` | 冻结的 `Settings` 视图 |
| `host.rs` | `Host`、`Attempt`、`RouterRequest`、`RouterEvent`、`RoutingContext` |
| `lookup.rs`、`host_index.rs` | Python 表面读取的索引与列表 |
| `model_info.rs`、`group_info.rs` | 模型信息与模型组信息的合并 |
| `error.rs` | `ConfigError`、`Error`、`AttemptError`、`FailureKind` |

`litellm-rust/crates/python-bridge/src/router/` 把核心以 `RouterCoreHandle` 与 `RouterCall` 的形式暴露给 Python，把 Python 的配置与动态快照转换成核心的类型，并把每次 hostcall 转换成一个步骤。

## 测试与检查

| 路径 | 覆盖范围 |
| --- | --- |
| `tests/unit/test_router/core/` | 核心测试套件，用脚本化宿主对核心运行：选择、重试与冷却、回退、注册表变更集、端点 |
| `litellm-rust/crates/router-core` 单元测试 | Rust 模块，使用固定种子的随机数与测试时钟 |
| `tests/unit/test_router/` | 经由门面的路由器单元测试，包括 `test_router_entry_points.py` |
| `tests/code_coverage_tests/router_surface_check.py` | 只许收缩的 API 表面白名单，在 CI 中运行 |
| `tests/code_coverage_tests/router_litellm_globals_check.py` | 检查只有 `litellm/router_config.py` 读取 `litellm.*` 设置 |
| `tests/code_coverage_tests/router_code_coverage.py` | 检查每个路由器函数都有测试 |
| litefuzz `translation-diff` 套件 | 路由行为的差分模糊测试，核心每次变更都会运行 |
