# 观测智能体的工作

查看每一轮（turn）的时间线、模型用量、工具与派生任务。记录可以保留在本地，也可以把追踪转发到收集器或 Langfuse，或者两者并用。两者是相互独立的选项；运行智能体并不需要其中任何一个。

记录、追踪导出与内容捕获均可独立配置。

## 可查看的内容

| 视图 | 回答的问题 |
| --- | --- |
| 运行搜索 | 我应该排查哪个会话或运行？ |
| 会话轮次 | 每条用户消息之后发生了什么？ |
| 执行树与瀑布图 | 哪次模型调用或工具耗时、失败或重试了？ |
| 步骤详情 | 这个步骤对应哪些用量、结果与获准的输入/输出？ |
| 子级导航 | 被委派的智能体做了什么？打开它的会话，再经由父级面包屑返回。 |

[管理 UI](../../../harness/service-ui/README.md) 会为经过身份验证的服务提供这些视图。应用也可以查询记录，或者内嵌可选的追踪查看器。核心运行时不会因此增加任何 UI 依赖。

![会话追踪：搜索、逐轮瀑布图与模型步骤详情。](images/session-tracing.jpg)

*追踪组件显示的是合成示例数据。内容捕获处于关闭状态。*

## 本地记录

请使用与执行存储相互独立的记录数据库。内容捕获默认关闭；耗时、结果、用量与标识符已足以满足大多数产品仪表盘的需要。

```typescript
import {Harness} from '@openworkerai/harness-sdk';

const harness = await Harness.start({
  stateDir: '/absolute/private/app/state',
  recording: {
    database: {type: 'sqlite', path: '/absolute/private/app/observations.sqlite'},
    retentionDays: 30,
    queueCapacity: 1024,
  },
});
// Create/run your agent as usual; then query its accepted turn.
await harness.observability.flush(5000);
const turns = await harness.observability.listTurns({sessionId});
if (!turns.turns.length) throw new Error("No recorded turn to inspect");
const query = {sessionId, turnId: turns.turns[0].turn_id};
const timeline = await harness.observability.timeline(query);
const summary = await harness.observability.summary({...query, through: timeline.page.through});
```

Rust 使用 `Harness::builder().recording(RecordingConfig::sqlite(path))` 与 `harness.observability().timeline(TraceQuery::turn(session_id, turn_id))`。启用 Cargo feature `recording`；需要 PostgreSQL 时另加 `recording-postgres`，持久化结果用 `evaluations`，后台评分交付用 `evaluation-export`。`otlp` 是一个独立的默认 feature；`default-features = false` 会在移除它的同时移除默认的护栏/合规实现。运行时不会增加 UI 依赖。标准打包的二进制文件带有这些可选能力，但在完成配置之前，记录、证据与评估交付均保持停用。

对于 PostgreSQL，请在 `recording.database: {type: 'postgres', connectionEnv: 'OBSERVABILITY_DATABASE_URL', schema: 'ow_observability'}` 下使用第二个 `connectionEnv` 与 schema。执行连接与记录连接可以指向同一台服务器，也可以指向不同的服务器。请在启动之前运行显式的 Rust 设置操作 `RecordingConfig::migrate_postgres().await`。生产连接会校验 TLS；`loopbackPlaintext` 仅用于本地测试夹具（fixture）。

轮次列表的游标指向执行事件；时间线的游标指向记录行。即使某个有界的轮次列表页里不包含任何轮次，也要继续跟随 `next_cursor`。时间线的 `through` 把读取对齐到水位线（watermark），而不是跨请求事务。flush 是一个有界屏障，并不保证先前被丢弃的记录已经找回。请通过 `health()` 计数器检查丢弃、写入失败与导出失败。

## 导出追踪

```typescript
import {langfuseTelemetry} from '@openworkerai/harness-sdk';

const telemetry = langfuseTelemetry(
  'https://your-langfuse.example/api/public/otel',
  'LANGFUSE_AUTHORIZATION',
);
const harness = await Harness.start({ telemetry });
// The environment value is
// "Basic " + base64(publicKey + ":" + secretKey), stored only in the backend.
```

该 helper 选用 Langfuse v4 的追踪确认与仅元数据捕获。对于标准收集器，请把 `telemetry.endpoint` 设为它的 OTLP HTTP 基础 URL，并使用默认的 `otlp` 确认模式。不要在同一条事件流上再安装第二个导出器。Rust 提供与之对应的 `TelemetryConfig::langfuse` helper。参见[存储与收集器设置](../../../harness/observability/README.md)。

下游分析可使用 [Langfuse 公开 API](https://langfuse.com/docs/api-and-data-platform/features/public-api)。追踪属于尽力而为（best effort），不是计费账本。缓存的输入与推理 token 只是子集；切勿把它们再次累加到输入/输出上。缺失的用量即视为未知。工具时长与结果字节数并不代表每个工具的确切 token 成本。导出失败绝不能触发工具或智能体轮次的重放。

## 检查轮次及其子级

本地 SDK 查询与 `service.observability` 共享相同的时间线/摘要结构。该服务会在记录读取之前和之后对照执行存储校验访问权限。它对每个子级单独授权；父级可见并不授予对子级的访问。

`children(query)` 返回持久化的派生链接，当第一个任务被接受时会包含 `child_turn_id`。`subtreeSummary(query)` 统计根轮次加上可见的已派生初始轮次，上限为 25 个作用域。环会被去重。之后进入收件箱的轮次保持独立。响应会指明所选的运行以及任何截断；并发任务没有单一的墙钟总耗时。

可选的[追踪查看器](../../../harness/trace-viewer/README.md)提供 Usage/Timeline 视图、模型/工具分组、子级导航与基础评分展示。由你的应用提供经过授权的浏览器适配器。不要把 SDK、数据库或导出器的凭据放进浏览器。

<details><summary>进阶：评估记录、交付与审计证据</summary>

这些 API 存储由你的应用提供的结果。它们不会运行评审器（judge），也不提供集群评估 UI。

### 记录评估

启用 `recording.evaluations: true`，然后从你的应用或评估器提交结果：

```typescript
const recorded = await harness.observability.recordEvaluation(query, {
  id: 'quality-review-1', name: 'correctness',
  evaluator: {name: 'answer-check', version: '1', source: 'code'},
  status: 'completed', score: {type: 'boolean', value: true},
  createdMs: Date.now(), datasetCase: 'case-42', experiment: 'candidate-a',
}, modelSpanId);
```

重试同一结果时，请使用稳定的 ID 与原始时间戳。完全相同的写入会返回已有记录；发生冲突则失败。更正会追加一个新 ID，并用 `supersedes` 指向旧结果。`skipped` 与 `error` 没有评分。模型评估器可以附带自己的模型/用量；它不会计入智能体用量。这个功能只记录结果；它不运行评审器，也不产生模型费用。

要自动交付结果，请配置 `recording.evaluationSinks`：

```typescript
const evaluationSinks = [{
  name: 'langfuse', url: 'https://your-langfuse.example',
  authorizationEnv: 'LANGFUSE_AUTHORIZATION',
  includeExplanation: false,
}];
```

这条独立的持久化队列会用相同的 ID/名称/时间戳重试评分，绝不会重试追踪或原始动作。交付是否成功取决于目的地的幂等语义；未知的确认并不代表失败。租约/退避在重启后依然有效。sink 名称与其配置绑定；换用不同目的地时请使用新的名称。`maxPendingEvaluations` 默认为 10,000；已交付的保留结果不占用待处理容量。`evaluationRetentionDays` 默认为 30，清理时会保护未交付的行。请保留记录数据库，以便恢复待处理的交付。关闭过程是有界的，可能把待处理的评分留给下一次主机启动。没有已记录追踪目标的评分以及 skipped/error 结果会留在本地，并被明确计为不可导出。除非显式选择加入，说明（explanation）不会被远程导出。

如需由调用方控制的一次性导出，请从 `@openworkerai/harness-sdk/evaluation-export` 导入 `exportLangfuseScore`。它不会重试结果不确定的响应。每个目的地可分别选择自动交付或调用方控制的交付。

### 证据与审计

只在确实需要内容时才设置 `recording.evidence`：`userInput`、`assistantOutput`、`toolArguments`、`toolResults`，以及 `maxBytes`（256–65,536）。`evidence(query)` 会投影选定的已提交事件，执行尽力而为的密钥脱敏，并报告因大小而省略的字段。它不包含失败尝试的增量、隐藏的推理与被拦截的输出。当前轮次的输入可用；历史输入不会被重建。执行事件 ID 与记录游标相互独立。

可选导出子路径中的 `evidenceJsonl` 会把经授权的时间线、摘要、评估与显式提供的内容，连同带版本的清单（manifest）、选择记录、水位线与校验和组合在一起。它只覆盖已提供的页，而不是全部历史。除非调用方提供内容，否则它不包含任何内容。请把预期答案与评分标准（rubric）保存在以 `datasetCase` 为键的数据集中；绝不要把它们注入被测的智能体。产物修订可以通过选定的工具结果或你应用的证据记录纳入。校验和既不能证明完整性，也不是防管理员篡改的完整性保障。

</details>

请利用其中包含的会话/轮次/事件引用与配置摘要，关联既有的[合规记录与 SIEM 交付](compliance.md)。合规记录仍是审批与效果的权威依据；追踪与评估不是合规的证明。元数据读取者不等于内容审计者。在服务端应用中，请在返回证据之前单独对证据访问做授权，并把数据库/宿主 API 保留在受信任的后端。该服务既有的合规内容权限会继续管控审计读取。集群实验/评审工具将在后续提供。

## 在服务集群上管理记录

源码 CLI 支持对 UI 与追踪存储的独立控制：

```sh
owcluster observability enable --state ./deployment-state/installation --retention-days 14
owcluster observability status --state ./deployment-state/installation
owcluster observability disable --state ./deployment-state/installation
owcluster management-ui enable --state ./deployment-state/installation
```

请使用由 `owcluster deploy aws up` 或 `owcluster deploy azure up` 创建的安装器状态。启用记录会在工作负载重启之前初始化其独立的 PostgreSQL schema。停用会在 rollout（发布）完成之后停止采集并保留已存储的追踪；它不会停用安全审计或单独配置的导出器。所需的固定版本 UI 镜像、CA、数据库 Secret 以及启用/停用选项，参见[部署配置与私有 UI 访问](../../../deploy/service/up/README.md#management-ui-and-trace-storage)。
