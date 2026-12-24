---
title: "表达式引擎"
description: "为 n8n 后端和编辑器选择表达式引擎，并为自托管 n8n 实例配置原生求值和沙箱。"
---


为 n8n 后端和编辑器选择表达式引擎，并为自托管 n8n 实例配置原生求值和沙箱。

:::note
**基于文件的配置**

你可以为单个变量名追加 `_FILE`，把它的配置放到单独的文件里。详情请参阅[把敏感数据保存在单独的文件中](/deploy/host-n8n/configure-n8n/basic-configuration/#keeping-sensitive-data-in-separate-files)。
:::

[表达式](/build/work-with-data/expressions-versus-data-nodes/)是 n8n 在运行时求值以动态设置节点参数的 JavaScript 片段。表达式引擎就是执行这一求值的组件。本页列出配置它的环境变量。想了解这些引擎的工作方式、差异以及如何离开 `legacy`，请参阅[表达式引擎](/deploy/host-n8n/configure-n8n/expression-engines/)。

n8n 在启动时读取这些变量。修改之后请重启 n8n。在[队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)下，main、worker 和 webhook 进程要设置相同的值。

:::caution
**避免使用 `legacy` 表达式引擎**

`legacy` 引擎在无隔离的情况下运行表达式，因此对恶意表达式的防护不如沙箱引擎。`legacy` 引擎已被弃用：后端使用它时，n8n 会在启动时记录一条弃用警告，并计划在未来版本中移除它。为获得最强的安全态势：

* 保持 `N8N_EXPRESSION_ENGINE` 为后端默认值 `vm`。
* 保持 `N8N_EXPRESSION_ENGINE_FRONTEND` 为编辑器默认值 `quickjs`。
  :::

## 选择表达式引擎

n8n 在两处对表达式求值，各自有独立的引擎设置：

* **后端：** 工作流运行时由 n8n 服务器对表达式求值。`N8N_EXPRESSION_ENGINE` 选择这个引擎。
* **编辑器：** 搭建工作流时由你的浏览器对表达式求值，例如预览表达式的结果。`N8N_EXPRESSION_ENGINE_FRONTEND` 选择这个引擎。

这两个设置相互独立。

| Variable                         | Type                                   | Default   | Description                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| -------------------------------- | -------------------------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_EXPRESSION_ENGINE`          | Enum string: `vm`, `quickjs`, `legacy` | `vm`      | 后端使用的表达式引擎。`vm` 在沙箱化的 V8 isolate 中运行表达式。`quickjs` 在编译为 WebAssembly 的 QuickJS 沙箱中运行。后端不支持 `quickjs`。`legacy` 在无隔离情况下运行表达式，且已弃用。`vm` 从 n8n 2.35.0 起、1.x 线从 n8n 1.123.73 起为默认值。更早的 n8n 版本默认为 `legacy`。                                                              |
| `N8N_EXPRESSION_ENGINE_FRONTEND` | Enum string: `quickjs`, `legacy`       | `quickjs` | 编辑器在浏览器中使用的表达式引擎。`quickjs` 在编译为 WebAssembly 的 QuickJS 沙箱中运行表达式，与页面其余部分隔离。`legacy` 在无隔离情况下运行表达式，n8n 计划将其弃用。自 n8n 2.41.0 起可用。`quickjs` 从 n8n 2.50.8、n8n 3.4.4、n8n 3.5.3 和 n8n 3.6.0 起为默认值。这些发布线上更早的版本以及 n8n 3.0.x 至 3.3.x 默认为 `legacy`。 |

编辑器中的 `quickjs` 引擎需要 WebAssembly。如果你设置了自定义的 `N8N_CONTENT_SECURITY_POLICY`，它的 `script-src` 指令（或在没有 `script-src` 时的 `default-src`）必须通过 `'wasm-unsafe-eval'` 或 `'unsafe-eval'` 允许 WebAssembly。请参阅[在编辑器中使用 quickjs 引擎](/deploy/host-n8n/configure-n8n/expression-engines/#在编辑器中使用-quickjs-引擎)。

## 原生求值简单表达式

n8n 可以不经沙箱直接对简单表达式求值。它只对使用一组固定操作的表达式这样做，例如用 `{{ $json.email }}` 读取一个字段，或比较两个值。其余所有表达式都由配置的引擎求值。完整列表请参阅[不经沙箱对简单表达式求值](/deploy/host-n8n/configure-n8n/expression-engines/#不用沙箱计算简单表达式)。

| Variable                                                | Type    | Default | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------------------------------------- | ------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_EXPRESSION_ENGINE_NATIVE_EVALUATION`               | Boolean | `true`  | n8n 是否直接对简单表达式求值，而不是交给表达式引擎。适用于所有后端引擎，包括 `legacy`。设为 `false` 可把所有表达式都交给引擎。自 n8n 2.43.0 起可用。从 n8n 2.50.7、3.4.4 和 3.5.3 起默认为 `true`，更早版本为 `false`。                                                                                                                                                                                                                                                                                             |
| `N8N_EXPRESSION_ENGINE_NATIVE_EVALUATION_VERIFY_SAMPLE` | Number  | `0`     | 简单表达式中同时用原生方式和引擎求值以对比结果的比例，取值 `0` 到 `1`。n8n 始终采用引擎的结果，并把差异上报给 Sentry。每个 n8n 进程对每种差异只上报一次，最多 1000 条差异。一条差异包含脱敏后的表达式、引擎和各自结果的类型。上报内容包含表达式的脱敏形式和工作流 ID，但不包含工作流数据。不适用于 `legacy` 引擎。仅在设置了 `N8N_SENTRY_DSN` 且把 `N8N_EXPRESSION_ENGINE_NATIVE_EVALUATION` 设为 `false` 时生效。自 n8n 2.46.0 起可用。 |

## 配置沙箱化的后端引擎

这些变量配置后端的 `vm` 和 `quickjs` 引擎。当 `N8N_EXPRESSION_ENGINE` 为 `legacy` 时它们无效，也不影响编辑器的引擎。编辑器的 `quickjs` 引擎始终使用 5000 毫秒超时和 128 MiB 内存限制。

| Variable                                    | Type    | Default | Description                                                                                                                                                                                                                                                                                                                                   |
| ------------------------------------------- | ------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_EXPRESSION_ENGINE_LAZY_ACQUIRE`        | Boolean | `true`  | n8n 是否只在表达式需要引擎时才创建沙箱。设为 `false` 后，通常会在一次执行、触发或 Webhook 请求开始时就取出沙箱，即使尚不知道是否需要。自 n8n 2.40.0 起可用。从 n8n 2.50.7、3.4.4 和 3.5.3 起默认为 `true`，更早版本为 `false`。 |
| `N8N_EXPRESSION_ENGINE_COMPILE_CACHE`       | Boolean | `true`  | n8n 创建沙箱时是否复用 V8 的编译缓存，以加快创建速度。设为 `false` 可为每个沙箱重新编译表达式运行时。仅影响 `vm` 引擎。自 n8n 2.40.0 起可用。从 n8n 2.50.7、3.4.4 和 3.5.3 起默认为 `true`，更早版本为 `false`。                     |
| `N8N_EXPRESSION_ENGINE_POOL_SIZE`           | Number  | `1`     | 池中保持热身的沙箱数量。池用于吸收短时突发，并不限制同时可存在的沙箱总数。                                                                                                                                                                                                     |
| `N8N_EXPRESSION_ENGINE_MAX_CODE_CACHE_SIZE` | Number  | `1024`  | 可缓存的已编译表达式最大数量。                                                                                                                                                                                                                                                                                              |
| `N8N_EXPRESSION_ENGINE_TIMEOUT`             | Number  | `5000`  | 每次表达式求值的执行超时时间（毫秒）。必须为正整数。耗时超过该值的表达式会以 `Expression timed out` 失败。                                                                                                                                                                              |
| `N8N_EXPRESSION_ENGINE_MEMORY_LIMIT`        | Number  | `128`   | 每个沙箱的内存限制（MiB）。必须为不小于 `8` 的整数。需要更多内存的表达式会以 `Expression exceeded memory limit` 失败。在 `vm` 引擎上，同一次执行中后续需要该引擎的表达式也会失败。                                                                                                       |
| `N8N_EXPRESSION_ENGINE_IDLE_TIMEOUT`        | Number  | -       | 如果设置，在没有活动达到该秒数后，池会缩减到零个热身沙箱。                                                                                                                                                                                                                                                      |

## 追踪表达式求值

这些变量控制 `expression.evaluate` OpenTelemetry span。与上面的变量一样，它们只对 `vm` 和 `quickjs` 后端引擎有效。这些 span 还需要开启 OpenTelemetry，即设置 `N8N_OTEL_ENABLED` 或在 **Instance settings > OpenTelemetry** 中开启 **Enable OpenTelemetry**。请参阅[选择 n8n 导出哪些 span](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/choose-which-spans-n8n-exports/#trace-expression-evaluations)。

| Variable                                       | Type    | Default | Description                                                                                                                                                                                                                               |
| ---------------------------------------------- | ------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_EXPRESSION_ENGINE_TRACES_ENABLED`         | Boolean | `false` | 对于失败的求值、超过慢阈值耗时的求值以及落在抽样范围内的求值，n8n 是否发送 `expression.evaluate` span。自 n8n 2.19.0 起可用。从 n8n 2.45.0 起默认为 `false`，更早版本为 `true`。 |
| `N8N_EXPRESSION_ENGINE_SLOW_EVAL_THRESHOLD_MS` | Number  | `50`    | 求值被视为慢速并始终发送其 span 的时长阈值（毫秒）。                                                                                                                                          |
| `N8N_EXPRESSION_ENGINE_TRACES_SAMPLE_RATE`     | Number  | `0`     | 为健康求值发送 span 的比例，取值 `0` 到 `1`。失败和慢速的求值始终会生成 span。                                                                                                                       |
| `N8N_EXPRESSION_ENGINE_OBSERVABILITY_ENABLED`  | Boolean | `true`  | 后端引擎是否为表达式求值发出可观测性信号：指标、追踪和日志。设为 `false` 可全部关闭，包括表达式 span，无论其他设置如何。                            |

n8n 原生求值的表达式不会创建 span。

## 相关资源

* [表达式引擎](/deploy/host-n8n/configure-n8n/expression-engines/)
* [环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)
* [OpenTelemetry 环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/opentelemetry/)
