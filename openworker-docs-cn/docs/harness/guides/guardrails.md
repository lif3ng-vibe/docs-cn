# 护栏、钩子与合规

将应用自有的检查应用于用户输入、智能体文本、工具参数以及选定的工具结果。同一引擎同时服务于 Rust 内嵌应用、Rust 托管子进程、TypeScript 托管子进程与服务 worker。在询问（Ask）、自动批准（Auto-approve）与绕过（Bypass）模式下，检查始终保持生效。

## 从两条规则开始

<!-- sdk-tabs -->

### TypeScript

```typescript
import { Harness, guard, hook } from "@openworkerai/harness-sdk";

const harness = await Harness.start({
  guardrails: {
    userInput: [guard.creditCard({ action: "block" })],
    modelOutput: [guard.secrets({ action: "redact" })],
    toolResults: [{
      tools: ["coding.read_file"],
      rules: [guard.regex({
        name: "company-secret",
        pattern: /ACME_[A-Za-z0-9]{32}/g,
        action: "redact",
        replacement: "[redacted]",
      })],
    }],
  },
  blockedOutputOptions: { maxRetries: 1 },
  compliance: { retentionDays: 30, maxPendingEvents: 10000 },
});
```

### Rust

```rust,ignore
use openworker_sdk::{agents::Harness, compliance, guardrails::*};

let safety = Config {
    guardrails: Guardrails {
        user_input: vec![Rule::credit_card(Action::Block)],
        model_output: vec![Rule::secrets(Action::redact())],
        tool_results: vec![ToolRules {
            tools: vec!["coding.read_file".into()],
            rules: vec![Rule::regex(
                "company-secret", "ACME_[A-Za-z0-9]{32}", Action::redact(),
            )],
        }],
        ..Default::default()
    },
    blocked_output_options: Some(BlockedOutputOptions { max_retries: 1 }),
    ..Default::default()
};
let harness = Harness::builder()
    .safety(safety)
    .compliance(compliance::Config::default())
    .start().await?;
```

<!-- /sdk-tabs -->

规则名称与版本标识已安装的策略。会话/轮级设置只能叠加检查：它们不能替换继承而来的定义，也不能提高其显式设定的重新生成额度。工具选择器使用已注册的限定名或无歧义的已安装别名。MCP 名称经由已注册的服务器解析，因此不同服务器上同名的工具仍彼此区分。正则使用 Rust 语法、有界编译与 UTF-8 匹配偏移。信用卡检测会校验候选长度并做 Luhn 校验，它并不是通用的金融数据分类器。

## 模式不够用时使用单独的模型

通过现有的模型提供商 API 注册隐私提供商，然后独立于工作智能体与自动批准者来引用它：

```typescript
const spokenPii = guard.model({
  name: "spoken-identifiers",
  model: { provider: "Privacy", name: privacyModelId },
  instructions: "Find SSNs and phone numbers, including numbers written as words. " +
    "Identify the exact matching source text.",
  action: "redact",
});
const session = await agent.newSession({
  guardrails: { userInput: [spokenPii] },
});
```

检测器必须识别出精确的原文片段；harness 会在脱敏（redaction）之前校验这些片段。缺少凭据、无效回复与超时都不会被当作允许处理。模型检查拥有独立的用量核算与有界输出。其提供商身份是固定的；刷新凭据不会悄悄切换所选的提供商。检测质量仍取决于所选的模型与规则，请使用应用中的已标注样本来评估它。

## 钩子与自定义替换

护栏先对文本做变换。阻塞式钩子（hook）检查变换后的候选内容，并返回允许或拦截。它们无法在校验之后编辑候选内容。

```typescript
const session = await agent.newSession({
  hooks: [hook.beforeTool({
    name: "publication-policy",
    tools: ["github.publish_review"],
    run: async ({ arguments: args }) =>
      await appAllowsPublication(args)
        ? { action: "allow" }
        : { action: "block", code: "PUBLICATION_NOT_AUTHORIZED",
            feedbackToModel: "Keep the review as a draft." },
  })],
});

await session.send(message, {
  guardrails: { userInput: [guard.regex({
    name: "ticket-secret",
    pattern: /ACME_[A-Za-z0-9]{32}/g,
    action: async ({ text }) => text.replace(/ACME_[A-Za-z0-9]{32}/g, "[redacted]"),
  })] },
});
```

Rust 回调使用相同的决策：

```rust,ignore
let reference = HandlerRef { name: "publication-policy".into(), version: "1".into() };
harness.register_safety_handler(reference.clone(), handler(|context, cancel| async move {
    if cancel.is_cancelled() { anyhow::bail!("Cancelled"); }
    // Inspect application state; return a stable, content-free reason code.
    Ok(Decision::block("PUBLICATION_NOT_AUTHORIZED"))
})).await?;
let hook = Hook::new("publication-policy", HookPhase::BeforeTool, reference);
```

可用的边界：`beforeInput`、`beforeModel`、`beforeTool`、`afterTool`、`beforeOutput`，以及仅做观察的 `onEvent`。无论内嵌还是托管 SDK，回调都在应用代码中执行。托管回调走私有控制通道，既不经 MCP，也不在智能体的工具目录之内。请把阻塞式检查实现为可重复执行的检查：取消、重连与执行复核都可能再次调用它们。请将回调输入视为敏感内容，不要把它复制进诊断信息或原因代码。

## 拦截意味着什么

| 边界 | 结果 |
|---|---|
| 用户输入 | 在工作模型、规范历史或提交发件箱接收到被拒文本之前就将其拒绝。 |
| 工具参数 / 工具执行前钩子 | 不做分发。模型收到一个带 `executed: false` 的安全错误。 |
| 工具结果 / 工具执行后钩子 | 动作已经发生。记录这一事实，并扣留或脱敏其结果。绝不要为取回被拦截的结果而重跑该动作。 |
| 智能体文本 | 缓冲受保护的文本。拒绝该候选，并基于已接受的历史加安全反馈做有界重新生成。 |
| 必需检查不可用 | 按 fail closed 处理；进行中的工作以安全中断的形式暂停。先恢复处理程序/服务，再显式恢复运行。 |

```typescript
await session.resumeSafety();
const result = await session.resume();
```

对于服务会话，请使用 `session.resumeSafety(runId)`（Rust 中为 `resume_safety`），或投递一个持久化的 `resume_safety` 控制。这会重试检查，既不授予审批，也不削弱策略。待处理的取消具有更高优先级。

被拒绝的模型候选不会进入已接受的历史、公开增量或完整内容导出。单独的证据记录会保留检查/版本、阶段、原因、耗时与结果，但不保留被拒绝的内容。受保护的文本在得出裁定之前会被缓冲，而不是流式输出。文本检查不会隐式授权图片或其他非文本产物。

## 只观察，不接管

```typescript
const harness = await Harness.start({
  hooks: [hook.onEvent({
    name: "activity-view",
    run: async ({ context }) => updateActivityView(context),
  })],
});
```

观察者收到带有稳定事件 ID 的元数据。投递使用持久化发件箱、有界并发/截止时间与重试。若崩溃发生在回调投递与确认之间，同一 ID 可能重复出现；请对外部效果做去重。观察者失败不能允许、否决或重放智能体动作。SIEM 投递拥有自己的检查点与健康状态，不依赖应用侧的观察者。

## 审计策略决策

策略决策可以独立于性能追踪进行记录与导出。可运行的配置、留存与访问控制参见[合规捕获与 SIEM 投递](compliance.md#配置捕获与交付)。

## Prisma AIRS 与其他扫描器

Prisma 适配器是实验性的。它使用同步扫描 API；在生产环境启用之前，请先验证你的租户、配置档（profile）与失败处理。

```typescript
const harness = await Harness.start({ inheritEnv: ["PRISMA_AIRS_KEY"] });
await harness.registerSecurityAdapter({ name: "airs", version: "1" }, {
  endpoint: "https://service.api.aisecurity.paloaltonetworks.com/v1/scan/sync/request",
  protocol: { kind: "prismaAirs", profile: "my-security-profile" },
  credentialEnv: "PRISMA_AIRS_KEY",
});
const session = await agent.newSession({ hooks: [{
  name: "airs", version: "1", when: "beforeInput", tools: [],
  handler: { name: "airs", version: "1" }, timeoutMs: 10000,
}] });
```

通过 Rust SDK 用 `register_security_adapter` 注册；托管子进程使用 `Harness::builder().inherit_env("PRISMA_AIRS_KEY")`。原生应用也可以改为向 `Scanner` 提供一个安全存储的 `Credential` 解析器，并将其注册为处理程序。只有显式选定的边界文本会被发送。宽泛的 `beforeModel` 载荷会被外部扫描器适配器拒绝，因此它不会隐式上传系统提示词、历史或私有的提供商状态。

与厂商无关的 `selectedContext` 协议发送一个带版本号的对象，其中包含 `scanId`、`phase`、`text` 与可选的工具名称。接收方返回 `action: allow` 或 `action: block`；未知或不确定的响应会暂停强制执行。端点与凭据引用由运营者掌控，智能体与检索到的内容都无法更改它们。

## 服务配置与可选打包

独立服务接受由运营者掌控的 `safety` 与 `compliance` 配置。API 准入检查在持久化提交写入之前运行；worker 负责强制执行模型、工具与输出边界。API 节点只需要输入检查模型的凭据，不需要工作智能体的凭据。`security_scanners` 在 API 与 worker 进程上注册具名的外部适配器。应用原生的处理程序可通过服务端库的注册表提供。必需的会话策略在不同所有者之间保持持久。

Cargo feature：

| 组件 | Feature | 默认值 |
|---|---|---|
| 内嵌护栏引擎 / 钩子 | `guardrails` | 在 runtime/SDK/service 参考实现中开启 |
| 合规捕获/查询 | `compliance` | 在 runtime/SDK/service 参考实现中开启；捕获仍需显式选择加入 |
| 外部 HTTP 安全适配器 | `security-adapters` | 关闭 |
| 持久化 HTTP SIEM 导出器 | `compliance-export` | 关闭 |

```sh
# 最小桌面宿主：必需却不可用的能力会被显式拒绝。
cargo build --release -p openworker-sdk --no-default-features

# 包含可选集成的宿主。
cargo build --release -p openworker-sdk --features security-adapters,compliance-export
```

运行时开关不会缩小已编译的二进制文件。TypeScript 应用会随附其选定的原生宿主构建。未配置任何检查时，现有的编程智能体与不使用工具的指南保持原有行为。企业策略下发/推送是另一个未来里程碑，不属于本次实现。

## 升级现有安装

当前的 schema 版本、备份与迁移步骤参见[存储升级](upgrades.md)。在更改策略支持时，请使用配套的服务/worker 构建。

## 服务部署

参考服务接受由运营者掌控的 `safety`、`compliance`、`security_scanners` 与 `compliance_sinks` 配置。请在 API 节点与 worker 上安装配套的检查与版本：API 在入队前检查用户输入；worker 在调用提供商与执行工具前重新校验。远程 REST 客户端无法上传回调函数。自定义 Rust 处理程序由受信任的服务宿主通过 `Config::safety_handlers` 安装；HTTP 扫描器使用具名注册与凭据环境变量引用。本地 Rust/TypeScript SDK 还通过其内嵌/私有 stdio 集成支持应用回调与增量的会话/轮选项。

合规元数据可由受信任的维护任务通过 `Store::prune_compliance()` 或 `PostgresStore::prune_compliance()`（管理员权限范围）进行修剪。请通过应用的维护作业来调度它。查询过期本身不会删除字节，且本版本不会自动调度物理修剪。规范对话的留存仍是应用层面的独立决策。

## 运行时集成

宿主可以包含受信任的 Rust crate，用于观察智能体事件，或在操作继续之前对其进行检查。目录列出编译进该宿主的集成。自定义宿主会在启动时调用每个 crate 的注册函数。内嵌 Rust 应用把该注册表提供给 `HarnessBuilder::integration_registry`；托管宿主则把它传给 `openworker_sdk::cli::main_with_integrations`。

对于注册了名为 `tool-check` 集成的宿主，应用可以一次性配置它，并在会话上请求启用。

```typescript
const harness = await Harness.start({
  executable: hostPath,
  stateDir,
  integrations: { "tool-check": {} },
});
const agent = harness.createAgent(agentDefinition);
const session = await agent.newSession({ integrations: { "tool-check": {} } });
```

集成自行定义其设置。观察者会收到生命周期元数据，例如会话 ID、序列号与工具调用 ID。观察者投递失败不会阻碍智能体继续运行。阻塞式检查会收到其配置边界对应的内容。拒绝或检查不可用都会终止受保护的操作。

在集群上，由运营者配置其 API 与 worker 二进制文件中包含的集成。可使用 CLI 查看已注册的 ID、已配置的 ID 与当前策略。

```sh
owcluster integrations list
owcluster integrations policy set tool-check --mode required
```

集成条目是一个对象。`{}` 表示启用并继承其设置；`{ enabled: false }` 表示禁用。每个集成按会话、智能体、所选提供商、harness、集群默认值的顺序解析。默认值的更改只应用于新会话。`required` 或 `forbidden` 策略会在下一个受影响的操作处同时覆盖会话与智能体这两层应用偏好，恢复之后也不例外。解除覆盖即恢复会话原本的选择。会话快照会展示最近应用的决策、其来源与策略修订版本。

### Palo Alto Networks Prisma AIRS

使用 `security-adapters` feature 构建的宿主会把 **Prisma AIRS** 注册为 `prisma-airs`。请配置同步扫描端点与你的 AIRS 安全配置档名称，并选择哪些操作发送内容以供检查。

```typescript
const harness = await Harness.start({
  executable: hostPath,
  stateDir,
  inheritEnv: ["PANW_AI_SEC_API_KEY"],
  integrations: {
    "prisma-airs": {
      endpoint: process.env.PRISMA_AIRS_SCAN_URL!,
      profileName: "agent-protection",
      credentialEnv: "PANW_AI_SEC_API_KEY",
      boundaries: ["beforeInput", "beforeOutput"],
    },
  },
});
const agent = harness.createAgent(agentDefinition);
const session = await agent.newSession({ integrations: { "prisma-airs": {} } });
```

`beforeInput` 与 `beforeOutput` 检查用户文本与智能体文本。`beforeTool` 检查拟议的参数。`afterTool` 在结果返回给智能体之前检查它。扫描失败或结果不确定都会终止受保护的操作。结果被拦截的工具可能已经执行完毕。

对于集群部署，请在 API 与 worker 上提供配套的宿主设置与凭据，然后运行 `owcluster integrations policy set prisma-airs --mode required`，以在所有会话中强制执行扫描。
