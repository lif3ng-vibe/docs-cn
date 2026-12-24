---
title: "表达式引擎"
description: "自托管 n8n 实例如何计算表达式、沙箱限制是什么、沙箱化引擎与 legacy 引擎有何差异，以及如何把实例从 legacy 迁移到 vm。"
---


自托管 n8n 实例如何计算表达式、沙箱限制是什么、沙箱化引擎与 legacy 引擎有何差异，以及如何把实例从 legacy 迁移到 vm。

表达式引擎是 n8n 中负责计算[表达式](/build/work-with-data/expressions-versus-data-nodes/)的部分。在自托管实例上，你可以选择用哪个引擎来计算表达式，以及如何对它加以限制。

本页可帮你：

* [选择引擎](#n8n-如何计算表达式)并了解其[限制](#vm-与-quickjs-引擎的沙箱限制)。
* [从 legacy 引擎迁移到 vm 引擎](#从-legacy-引擎迁移到-vm-引擎)。
* [让表达式更快](#让表达式更快)。
* [监控表达式引擎](#用-prometheus-指标监控表达式引擎)。

设置清单请参阅[表达式引擎环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/expression-engine/)。

## n8n 如何计算表达式

n8n 在两个地方计算表达式，各自有独立的引擎：

* **后端**：工作流运行时由 n8n 服务器计算表达式。`N8N_EXPRESSION_ENGINE` 选择这个引擎。
* **编辑器**：你搭建工作流时由浏览器计算表达式以预览结果。`N8N_EXPRESSION_ENGINE_FRONTEND` 选择这个引擎。

这两个设置相互独立。更改编辑器的引擎不会影响工作流的运行方式。

后端有三种引擎：

| 引擎      | 运行表达式的方式                                                                                              | 状态                                                                      |
| --------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| `vm`      | 在 n8n 进程内的隔离 V8 环境中运行，拥有独立的内存、时间限制和内存限制。                                      | 自 n8n 2.35.0 起为默认。请使用此引擎。                                    |
| `quickjs` | 在编译为 WebAssembly 的 QuickJS 沙箱中运行，有时间限制和内存限制。                                            | n8n 在后端不支持 `quickjs`。不要在生产环境使用。                          |
| `legacy`  | 在与 n8n 相同的 JavaScript 环境中运行，没有隔离。                                                             | 已弃用。n8n 计划在未来版本中移除。                                        |

编辑器有两种引擎：`legacy`（默认）和 `quickjs`。n8n 推荐 `quickjs`。参阅[在编辑器中使用 quickjs 引擎](#在编辑器中使用-quickjs-引擎)。

:::caution
**避免使用 `legacy` 表达式引擎**

`legacy` 引擎在没有隔离的情况下运行表达式，因此对恶意表达式的防护弱于沙箱化引擎。后端使用 `legacy` 时，n8n 会在启动时记录一条弃用警告。在使用期间，请只把创建或编辑工作流的权限授予你完全信任的用户。
:::

## vm 与 quickjs 引擎的沙箱限制

`vm` 和 `quickjs` 引擎会对每个表达式施加限制。`legacy` 引擎没有任何限制。

| 限制                    | 默认值  | 设置项                               | 报错信息                           |
| ----------------------- | ------- | ------------------------------------ | ---------------------------------- |
| 单个表达式的时间        | 5000 ms | `N8N_EXPRESSION_ENGINE_TIMEOUT`      | `Expression timed out`             |
| 单个沙箱的内存          | 128 MiB | `N8N_EXPRESSION_ENGINE_MEMORY_LIMIT` | `Expression exceeded memory limit` |

在 `vm` 引擎上，n8n 无法复用超出内存限制的沙箱。同一次执行中后续需要该引擎的表达式也会失败。下一次执行会得到新的沙箱。

编辑器的 `quickjs` 引擎始终使用 5000 ms 时间限制和 128 MiB 内存限制，后端设置不会改变它们。

## vm 与 quickjs 引擎与 legacy 引擎的差异

沙箱化引擎处理的是工作流数据的副本，而 `legacy` 引擎直接处理数据本身。大多数表达式在各引擎上结果相同。从 `legacy` 迁移后你可能看到以下差异：

| 表达式行为                                                                                                       | 在 `legacy` 上                                                   | 在 `vm` 和 `quickjs` 上                                                                                             | 处理办法                                                                                                                                                        |
| ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 写入工作流数据，例如 `{{ $json.count++ }}`、`{{ $json.list.push(1) }}` 或 `{{ $json.list.sort() }}`              | 更改会留在节点数据中，后续表达式能看到它。                       | 表达式返回相同的值，但更改只作用于一个副本，n8n 会在表达式结束时丢弃该副本。                                       | 不要用表达式保存状态。请使用 **Edit Fields** 节点，或在 JavaScript **Code** 节点中使用 `$getWorkflowStaticData('global')`。                                     |
| 调用节点输出中类实例的方法，例如对 MongoDB `ObjectId` 调用 `{{ $json._id.toString() }}`                         | 正常调用该方法。                                                 | 实例到达时是普通对象，不带方法。`toString()` 会得到 `[object Object]`。                                            | 节点输出必须包含 JSON 值。请使用能返回 JSON 值的节点版本，例如 **MongoDB** 节点 1.4 版。在 **Code** 节点中返回普通对象。                                        |
| 读取 **Function**、**Function Item** 或 **LangChain Code** 节点的输出                                           | 返回该值。                                                       | 可能返回 `undefined`。                                                                                              | 用 **Code** 节点替换这些已弃用的节点。                                                                                                                          |
| 读取值为函数或 symbol 的字段                                                                                    | 返回该值。                                                       | 返回 `undefined`。                                                                                                  | 让节点返回 JSON 值。                                                                                                                                            |
| 读取值为 Promise、`WeakMap` 或类似对象的字段                                                                    | 返回该对象。                                                     | 返回空对象。                                                                                                        | 让节点返回 JSON 值。                                                                                                                                            |
| 读取工作流数据中含有空槽（empty slot）的数组                                                                    | 跳过空槽。                                                       | 把每个空槽视为 `undefined`。                                                                                        | 在表达式之前移除空槽，例如在 **Code** 节点中用 `filter()`。                                                                                                     |
| 长时间运行或构建很大的值                                                                                        | 没有限制。                                                       | 在时间或内存限制处失败。                                                                                            | 参阅[vm 与 quickjs 引擎的沙箱限制](#vm-与-quickjs-引擎的沙箱限制)。                                                                                             |
| 包含上千个运算符组成的链                                                                                        | 返回 `null`。                                                    | 报错失败。                                                                                                          | 拆分表达式。                                                                                                                                                    |

类实例通常只在数据位于内存中时存在。n8n 保存并重新加载执行数据后，数据就是纯 JSON，在各引擎上结果一致。例如队列模式下就是如此，或者当你打开历史执行时也会如此。

对于含非 ASCII 字符的主机名和某些 `file:` URL，`extractUrlPath()` 在不同引擎上可能给出不同结果。参阅[String](/build/work-with-data/transform-data/expression-reference/string/)。

### 需要修改的表达式示例

依赖写入工作流数据的计数器只在 `legacy` 上有效：

```
// Works on legacy only: the write is lost on vm and quickjs
{{ $json.counter++ }}

// Works on every engine: compute the new value, don't store it
{{ $json.counter + 1 }}
```

对类实例调用方法在沙箱中会返回不同的值：

```
// On legacy: "65f1c0ffee0123456789abcd". On vm and quickjs: "[object Object]"
{{ $json._id.toString() }}

// Works on every engine once the node returns the ID as text
{{ $json._id }}
```

## 从 legacy 引擎迁移到 vm 引擎

如果实例设置了 `N8N_EXPRESSION_ENGINE=legacy`，n8n 会在启动时记录一条弃用警告。请按以下步骤迁移到 `vm`。

1. **更新 n8n**。使用最新的稳定版本。近期版本让 `vm` 引擎更快、内存占用更低，并缩小了与 `legacy` 的差异。
2. **检查你的工作流**是否存在[vm 与 quickjs 引擎与 legacy 引擎的差异](#vm-与-quickjs-引擎与-legacy-引擎的差异)和[在沙箱中依然缓慢的表达式](#在沙箱中依然缓慢的表达式)中列出的模式。
3. **先在测试实例上切换**。移除 `N8N_EXPRESSION_ENGINE`，或将其设为 `vm`。如果实例负载较高，请同时采用[推荐设置](#推荐设置)。重启 n8n。
4. **用真实数据运行你负载最高的工作流**，将结果和执行时间与 `legacy` 实例对比。
5. **观察[用 Prometheus 指标监控表达式引擎](#用-prometheus-指标监控表达式引擎)中的指标**，同时关注 CPU、内存和事件循环延迟。
6. **在测试实例表现符合预期后切换生产环境**。在队列模式下，main、worker 和 webhook 进程都要应用相同的设置。

```bash
# 之前：legacy 引擎
export N8N_EXPRESSION_ENGINE=legacy

# 之后：vm 引擎
export N8N_EXPRESSION_ENGINE=vm
```

### 回退到 legacy 引擎

如果遇到在 `vm` 上无法解决的问题，可以回到之前的行为：

1. 设置 `N8N_EXPRESSION_ENGINE=legacy`。
2. 设置 `N8N_EXPRESSION_ENGINE_NATIVE_EVALUATION=false`。原生计算自 n8n 2.50.7、3.4.4 和 3.5.3 起默认开启。它适用于所有引擎，因此在 `legacy` 上也会保持开启，除非你手动关闭。
3. 重启所有 n8n 进程：main、worker 和 webhook 进程。

数据不会有任何变化。如果仅第一个设置就解决了问题，可以重新开启原生计算。

`legacy` 引擎在没有隔离的情况下运行表达式。请把问题报告给 n8n，以便你能回到 `vm`。

## 让表达式更快

沙箱会为每个表达式付出时间成本，并为 n8n 创建的每个沙箱付出时间和内存成本。`legacy` 引擎没有这些成本，这也是一些实例一直停留在它上面的原因。下面的设置和工作流层面的调整可以降低这部分开销。

### 推荐设置

默认设置适合大多数实例。如果你的实例要处理大量条目、Webhook 请求或执行：

1. 更新到最新的 n8n 稳定版本。近期版本让 `vm` 引擎更快，并降低了每个沙箱的内存占用。
2. 保持 `N8N_EXPRESSION_ENGINE_NATIVE_EVALUATION` 为 `true`。这样 n8n 会在沙箱之外计算简单表达式。自 n8n 2.43.0 起可用，自 n8n 2.50.7、3.4.4 和 3.5.3 起默认开启。
3. 保持 `N8N_EXPRESSION_ENGINE_LAZY_ACQUIRE` 为 `true`。这样 n8n 只在表达式需要引擎时才创建沙箱。自 n8n 2.40.0 起可用，自 n8n 2.50.7、3.4.4 和 3.5.3 起默认开启。
4. 保持 `N8N_EXPRESSION_ENGINE_COMPILE_CACHE` 为 `true`。这样 n8n 在 `vm` 引擎上能更快地创建沙箱。自 n8n 2.40.0 起可用，自 n8n 2.50.7、3.4.4 和 3.5.3 起默认开启。

这三项设置自 n8n 2.50.7、3.4.4 和 3.5.3 起默认开启。在支持它们的更早版本上，请把 `N8N_EXPRESSION_ENGINE_NATIVE_EVALUATION`、`N8N_EXPRESSION_ENGINE_LAZY_ACQUIRE` 和 `N8N_EXPRESSION_ENGINE_COMPILE_CACHE` 设为 `true`。n8n 在启动时读取这些设置。在[队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)下，main、worker 和 webhook 进程要设置相同的值。

两个对吞吐量没有帮助的设置：

* 调大 `N8N_EXPRESSION_ENGINE_POOL_SIZE`。池只是应对短时突发的缓冲。在持续负载下，n8n 会按需创建沙箱。
* 调大 `N8N_EXPRESSION_ENGINE_MEMORY_LIMIT`。只有当表达式需要超过 128 MiB 时才调大，并先检查[缓慢模式](#在沙箱中依然缓慢的表达式)。

### 不用沙箱计算简单表达式

工作流中的大多数表达式都很小：读取一个字段、比较两个值，或整理一些文本：

```
{{ $json.email }}
{{ $json.status === 'paid' ? 'Done' : 'Open' }}
{{ $('Webhook').item.json.body.id }}
{{ $json.tags.filter(t => t.startsWith('a')).join(', ') }}
Hello {{ $json.firstName.trim() }}
```

对这些表达式来说，创建沙箱的成本高于表达式本身的工作。开启原生计算后，n8n 会直接计算它们。原生计算自 n8n 2.50.7、3.4.4 和 3.5.3 起默认开启。要关闭它，请设置 `N8N_EXPRESSION_ENGINE_NATIVE_EVALUATION=false`。在这条路径上，n8n 不会把表达式当作 JavaScript 运行，而是读取解析后的表达式，只支持一组固定的操作。其余所有表达式仍和以前一样，在 `N8N_EXPRESSION_ENGINE` 选择的引擎中运行。

这里的"简单"指一组固定的读取、运算符和方法。不在此清单内的表达式都会原样交给引擎处理。完整清单见[原生计算何时有效](#原生计算何时有效)。

原生计算适用于所有后端引擎，包括 `legacy`。它自身没有时间限制：工作量过大的任务会被交给引擎。使用 `vm` 和 `quickjs` 时，随后适用沙箱限制。

### 原生计算何时有效

| 工作流情况                                                                           | 会发生什么                                                                                                                                                                    | 处理办法                                                                                                                      |
| ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| 节点接收大量条目，且其参数使用简单表达式。                                           | n8n 会对每个条目各计算一次参数，这些计算全部跳过沙箱。                                                                                                                        | 保持按条目计算的参数中的表达式尽量简单。                                                                                      |
| 大量执行或 Webhook 请求只使用简单表达式。                                            | 开启惰性创建时，n8n 不会创建沙箱；关闭惰性创建时，n8n 通常会在执行开始时就取用一个沙箱，此时还不知道表达式是否需要它。                                                        | 保持 `N8N_EXPRESSION_ENGINE_LAZY_ACQUIRE` 和原生计算开启。自 n8n 2.50.7、3.4.4 和 3.5.3 起两者都默认开启。                     |
| 参数用到了下面清单之外的内容。                                                       | 表达式在引擎中运行，成本与之前相同。                                                                                                                                          | 如果该参数要按多个条目运行，请在更早的节点中算好该值，再用简单表达式读取结果。                                                |
| 工作流包含 **Function**、**Function Item** 或 **LangChain Code** 节点。              | n8n 在该工作流中不会使用原生计算。                                                                                                                                            | 用 **Code** 节点替换这些已弃用的节点。                                                                                        |
| 节点输出包含类实例，或很大、嵌套很深的值。                                           | n8n 先以原生方式开始计算表达式，然后把它交给引擎。                                                                                                                            | 让节点返回 JSON 值，并保持表达式读取的值尽量小。                                                                              |

<details>

<summary>表达式可以使用哪些内容并仍符合原生计算条件</summary>

表达式只使用以下内容时符合原生计算条件：

* 读取 `$json`、`$parameter`、`$vars`、`$binary`、`$itemIndex` 和 `$runIndex`，包括嵌套字段和可选链（`?.`）。
* 读取其他节点：`$('Node name').item`、`.first()`、`.last()` 和 `.all()`，以及 `$input` 上的相同方法，还有 `$node['Node name'].json`。
* 文本、数字、布尔值和 `null` 值，以及由它们组成的数组。
* 比较、算术和逻辑运算符，以及条件运算符（`a ? b : c`）。
* 不改变调用值本身的文本、数字和数组方法，例如 `toUpperCase()`、`trim()`、`includes()`、`replace()`、`slice()`、`toFixed()`、`join()` 和 `concat()`。
* 带单参数箭头函数的 `some()`、`every()`、`find()`、`filter()` 和 `map()`，例如 `$json.items.filter(i => i.active)`。
* `$now` 和 `$today` 的类数字字段，例如 `$now.year` 或 `$now.toMillis()`。
* 大多数 n8n [数据转换函数](/build/work-with-data/transform-data/expression-reference/)，日期类的除外。

其他任何内容都会原样交给引擎处理，包括函数定义、嵌套箭头函数、会改变数组的方法（如 `sort()` 或 `push()`）、日期函数、`$jmespath()`，以及对 `$execution` 或 `$workflow` 的读取。

</details>

### 在沙箱中依然缓慢的表达式

有三种模式在 `vm` 和 `quickjs` 引擎上可能依然缓慢，原因各不相同。

**在按条目各运行一次的参数中遍历所有条目**。n8n 会对每个输入条目各计算一次大多数节点参数。以下面这个参数为例：

```
{{ $input.all().map(item => item.json.id) }}
```

它会为每个条目遍历所有条目：1,000 个条目意味着 1,000,000 次条目读取。这种重复工作在每个引擎上都存在。沙箱还会放大它，因为在引擎中运行的表达式可能还会把它读取的条目复制进沙箱。请改用 `$json` 读取当前条目。如果需要从所有条目计算出一个值，请在更早的节点（例如 **Aggregate**、**Summarize** 或 **Code**）中算一次，然后读取结果。

**读取列表前先复制一份**。在沙箱中，复制会迫使 n8n 一次性把整个列表搬过去。这种复制通常没有必要，因为表达式在沙箱中改不了工作流数据：

```
// Slow: copies the list, then reads it
{{ JSON.stringify($json.rows.slice()) }}
// Same result, without the copy
{{ JSON.stringify($json.rows) }}

// Slow: copies the list, then maps it
{{ [...$json.rows].map(r => r.id) }}
// Same result, without the copy
{{ $json.rows.map(r => r.id) }}
```

**在表达式中构建一个非常大的值**。整个值必须装进内存限制内。请把重量级转换移到 **Code** 节点。

要找出这些模式，请在工作流的节点参数中搜索 `$input.all()`、`$items(` 和 `.all()`。

### 一个实测示例

n8n 实测了一个引擎成本最明显的场景：一个节点有 33 个参数、每个参数读取一个字段（例如 `{{ $json.name }}`），输入 2,000 个条目。下表展示单次计算耗时（以 `legacy` 为基准）：

| 配置                                  | 单次计算耗时（`legacy` = 1）          |
| ------------------------------------- | ------------------------------------- |
| `legacy`                              | 1                                     |
| `vm`                                  | 1.65                                  |
| 开启原生计算（任意引擎）              | 0.31                                  |

请把这当作一个示例，而不是你实例的通用规律：

* 它来自一台机器和一种工作流形态，其中每个表达式都符合原生计算条件。
* 它只测量表达式计算本身，不包括节点做的工作。
* 做更多工作或读取大量数据的表达式会有不同的比值。

在 n8n 观察到的开启了原生计算的 n8n Cloud 实例中（2026 年 11 月的七天期间），约四分之三的表达式由原生方式计算。该比例在不同实例组之间有差异，也不能预测你的实例上的比例。

更新 n8n 或更改设置后，请测量你自己的工作流：对比相同负载在变更前后的执行时长、CPU 和事件循环延迟。

## 用 Prometheus 指标监控表达式引擎

设置 `N8N_METRICS=true` 后，n8n 会暴露用于表达式计算的 [Prometheus 指标](/deploy/host-n8n/keep-n8n-running/monitor-n8n/)。下面的名称使用默认的 `n8n_` 前缀。

只有当后端使用 `vm` 或 `quickjs` 引擎，且 `N8N_EXPRESSION_ENGINE_OBSERVABILITY_ENABLED` 保持默认值 `true` 时，n8n 才会发出这些指标。使用 `legacy` 时这些指标都不存在，包括原生计算计数器。

| 指标                                                                          | 类型      | 说明                                                                                                                                                                                                                                                                   |
| ----------------------------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `n8n_expression_evaluation_duration_seconds`                                  | Histogram | 每次引擎计算的耗时，按 `status`（`success` 或 `error`）和错误 `type` 拆分。不包含原生计算。                                                                                                                                                                            |
| `n8n_expression_native_evaluations_total`                                     | Counter   | 进入原生计算的表达式数量，按 `result` 拆分：`handled`（原生计算完成）、`declined`（不是简单表达式，转交引擎）或 `fallback`（数据需要引擎，附带 `reason`）。原生计算失败的表达式仍计为 `handled`。    |
| `n8n_expression_pool_acquired_total`                                          | Counter   | 从池中取用的沙箱数量。开启惰性创建时，即在表达式需要引擎时取用的沙箱。                                                                                                                                                                                                 |
| `n8n_expression_pool_cold_start_sync_total`                                   | Counter   | 因池为空，n8n 不得不在请求等待时创建的沙箱数量。                                                                                                                                                                                                                       |
| `n8n_expression_pool_cold_start_sync_duration_seconds`                        | Histogram | 这些创建花了多久。                                                                                                                                                                                                                                                     |
| `n8n_expression_pool_replenish_failed_total`                                  | Counter   | 补充池失败的次数。                                                                                                                                                                                                                                                     |
| `n8n_expression_code_cache_hit_total`, `n8n_expression_code_cache_miss_total` | Counter   | 编译表达式缓存的使用情况。                                                                                                                                                                                                                                             |

如何解读：

* **原生占比**：`handled` 除以 `handled`、`declined` 与 `fallback` 之和。
* **`declined` 偏高**：你的工作流使用了许多不符合条件的表达式。先从处理条目最多的节点入手。
* **`fallback` 偏高**：查看其 `reason` 标签。`too_large`、`too_deep` 和 `too_much_work` 指向过大或嵌套过深的数据；`unsupported_type`、`unsupported_method` 和 `replace_pattern` 指向原生计算不支持的数据或调用。
* **引擎计算缓慢**：超过某个阈值（例如 50 ms）的计算占比。
* **引擎错误**：按 `type` 统计的错误率，例如 `timeout` 和 `memory_limit`。

引擎的耗时和错误指标只覆盖真正进入引擎的表达式。开启原生计算后，引擎留下的是高成本表达式、失去了简单表达式，因此即使实例整体工作量下降，其平均耗时也可能上升。

要定位个别缓慢或失败的表达式，请[用 OpenTelemetry 追踪表达式计算](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/choose-which-spans-n8n-exports/#trace-expression-evaluations)。n8n 以原生方式计算的表达式不会产生 span。

## 在编辑器中使用 quickjs 引擎

`N8N_EXPRESSION_ENGINE_FRONTEND=quickjs` 会让编辑器在与页面其他部分隔离的 QuickJS 沙箱中计算表达式预览。自 n8n 2.41.0 起可用，n8n 推荐使用。默认值为 `legacy`。

沙箱需要 WebAssembly。n8n 的默认内容安全策略允许它。如果你设置了自己的 `N8N_CONTENT_SECURITY_POLICY`，其 `script-src` 指令也必须允许 WebAssembly。如果没有 `script-src` 指令，浏览器会对脚本应用 `default-src`，因此同样的规则也适用于 `default-src`。

* 添加 `'wasm-unsafe-eval'`，n8n 推荐此项，因为它不放开其他任何东西。
* 已包含 `'unsafe-eval'` 的策略同样允许 WebAssembly。

两者都没有时，浏览器会阻止沙箱，编辑器回退到 `legacy`。由于 `legacy` 本身需要 `'unsafe-eval'`，表达式预览此时会显示 `null`。工作流执行不受影响。

检查编辑器使用的引擎：

* **配置的引擎**：调用 `GET /rest/settings` 并读取 `data.expressionEngine`。这是配置值；即使沙箱启动失败，它仍显示 `quickjs`。
* **实际运行的引擎**：打开浏览器控制台并重新加载编辑器。出现 `Failed to initialize the expression engine` 错误，或与 WebAssembly 相关的内容安全策略错误，说明沙箱没有启动。

## 相关资源

* [配置 n8n](/deploy/host-n8n/configure-n8n/)
* [表达式引擎环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/expression-engine/)
* [安全环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/security/)
* [监控 n8n](/deploy/host-n8n/keep-n8n-running/monitor-n8n/)
* [解决内存问题](/deploy/host-n8n/configure-n8n/scaling/fix-memory-issues/)
* [测量性能](/deploy/host-n8n/configure-n8n/scaling/measure-performance/)

