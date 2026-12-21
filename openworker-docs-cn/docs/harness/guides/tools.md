# 工具与 MCP

只暴露智能体所需的工具。智能体定义会列出已注册的名称，例如 `coding.read_file` 或 `app.show_preview`。

| 工具实现 | 注册方式 | 执行方式 |
|---|---|---|
| TypeScript/Rust 中的应用回调 | `registerTools` / `register_tools` | 应用进程内；受管模式下走私有回调通道 |
| 原生 Rust 工具 crate | 工具 SDK 注册表 | 编译进你所选的主机/运行器 |
| 外部 MCP 服务器 | 显式的服务器注册 | 通过 stdio 启动的服务，或已配置的 HTTP 端点 |

工具通过 JSON 输入 schema 声明参数，并返回结构化的结果/错误。取消与进度上报是接口的一部分。回调所处的进程位置与它的权限分类是两回事：注册一个工具并不意味着授予不受限制的文件、网络或屏幕访问权限。

处理工作区文件、搜索、补丁、进程与 Git 时，请使用内置的编码工具。原生工具与下文的应用回调示例，则请使用[工具 SDK](../../../harness/tools-sdk/README.md)。

## 注册应用回调

在创建智能体之前先注册工具，然后在它的定义中选中这些工具的限定名称（qualified name）。这里的辅助函数会注册一个状态工具；UI 由你的应用自己负责。把 `app.show_status` 加入智能体选中的工具列表，并用[流式审批循环](streaming.md#带工具审批的流式输出)来做决策。

<!-- sdk-tabs -->
### TypeScript

```typescript
import type { Harness } from '@openworkerai/harness-sdk';

export async function registerStatusTool(harness: Harness, showStatus: (text: string) => void) {
  await harness.registerTools({ namespace: 'app', tools: {
    show_status: {
      description: 'Display a status update in this app.',
      inputSchema: { type: 'object', properties: { text: { type: 'string' } },
        required: ['text'], additionalProperties: false },
      execute: async (args, context) => {
        context.signal.throwIfAborted();
        await context.progress('Updating app');
        if (typeof args.text !== 'string') throw new Error('Expected text');
        showStatus(args.text); // Render as escaped text in a graphical UI.
        return { displayed: true };
      },
    },
  } });
}
```

### Rust

```rust
use openworker_sdk::{Harness, Tool};
use serde_json::json;

pub async fn register_status_tool(harness: &Harness) -> openworker_sdk::Result<()> {
    harness.register_tools("app", [Tool::new("show_status")
        .description("Display a status update in this app.")
        .input_schema(json!({"type":"object","properties":{"text":{"type":"string"}},
            "required":["text"],"additionalProperties":false}))
        .handler(|args, context| async move {
            context.progress("Updating app", json!({})).await?;
            println!("{}", args["text"].as_str().unwrap_or_default());
            Ok(json!({"displayed":true}))
        })]).await
}
```

<!-- /sdk-tabs -->

Rust 回调示例需要在应用的依赖中加入 `serde_json = "1"`。回调使用应用自身的权限。若需要作用域受限的文件系统操作，请参考完整的[文件整理工具](../../../skills/openworker-harness-builder/assets/local-script/file-tools.mjs)与 [Node 示例](../../../skills/openworker-harness-builder/references/local-script.md)。

## 连接 MCP 服务器

在创建智能体之前，先连接可信的远程服务器，或启动一个本地可执行文件。只从发现的工具中选择应用所需的那部分。

```typescript
import type { Harness } from '@openworkerai/harness-sdk';

export async function connectCompanyTools(harness: Harness) {
  await harness.connectMcpServer({
    name: 'company', transport: 'streamable-http',
    url: 'https://mcp.example.com/mcp',
  });
}

// Or launch an app-installed executable:
export async function startLocalTools(harness: Harness) {
  await harness.startMcpServer({
    name: 'local-tools', program: '/absolute/path/to/mcp-server', args: [],
  });
}
```

这些是另一种注册方式，端点/程序由应用自己持有。发现完成后，在智能体定义中选定已安装的限定工具名称。远程 MCP 服务器在远端执行它的工具；本地 MCP 可执行文件则以宿主进程的权限运行。连接选项见 [SDK 参考](reference.md)；关于独立的执行边界，见 [OpenShell](openshell.md)。

## 工具名称与目录作用域

注册/选中 `files.move_file` 后，面向模型的别名是 `files__move_file`。当前事件与审批请求中可能出现该别名。UI 标签请使用你自己登记的映射，并在保存的事件数据里保留原始 ID。

`workspace` 会提供一个工作目录，以及受支持的内置路径检查/后端挂载所需的作用域。任意的应用回调可以访问其应用能访问的一切。每个文件处理函数都必须同时约束来源与目标路径，拒绝目录穿越/绝对路径，并正确处理符号链接（symlink）。内置示例在一个应用自有的目录上做到了这一点，前提是该目录没有并发的不受信任写入者。路径检查不是内核级隔离；运行敌意代码请使用隔离的执行后端。配置 OpenShell 并不会把任意 Node 回调移进它的沙盒。

对外部服务，请把端点与凭据保存在可信的注册配置中。护栏（guardrail）可以检查选定的参数/结果，授权仍会在执行前运行。参见[护栏指南](guardrails.md)。

## 工作区之外的文件访问

在 TypeScript 智能体或集群 `RuntimeProfile` 上设置 `neverAllowReadWriteOutsideWorkspace: true`，即可在审批之前就拒绝工作区之外的文件调用。在 Rust 中，使用 `Agent::never_allow_read_write_outside_workspace(true)` 或对应的 runtime profile 字段。无论是否启用 OpenShell，默认值都是 `false`。子级会从父级继承更严格的设置。

在启用 OpenShell 与 LLM 审查器（reviewer）的情况下，第一方的 `coding.read_file`、`coding.write_file` 与 `coding.edit_file` 工具可以请求一个确切的绝对路径。审查器会看到路径、操作类型，以及该路径落在工作区相对作用域之外这一事实。审批只覆盖一次调用，且仍受沙盒文件系统策略约束。工作区之外的写入要求父目录已存在。未沙盒化的内置文件工具与 workspace provider 的文件工具继续使用工作区相对路径。shell 命令则遵循执行环境的文件系统策略。

## 在你的 UI 中关联工具活动

每个应用回调都会收到一个调用 ID：TypeScript 中是 `context.callId`，Rust 中是 `context.call_id`。tool-start 与 tool-finish 事件摘要带有同一个 ID（TypeScript 中是 `summary.callId`；Rust 中 `RunEvent::ToolStarted` 与 `RunEvent::ToolFinished` 携带 `call_id`）。原始日志（journal）保留 `event.data.call_id`。提供商可能在后续轮次复用调用 ID：关联活动时请带上轮次 ID（`context.turnId` / `context.turn_id`，以及 `event.turn_id` 或 Rust 工具事件的 `turn_id`）。

harness 在运行工具之前会先记录开始事件。但由于两条通道相互独立，你的应用可能在消费这条日志事件之前就收到回调。无论取值来自哪条通道，都请用会话 ID、轮次 ID 与调用 ID 创建或更新同一条 UI 条目。不要在回调内部等待 UI 读取开始事件，也不要让迟到的开始事件重置一条已完成的条目。运行结束后读取已保存事件时，这套做法同样适用。

如果提供商的响应复用了保留模型上下文中的调用 ID，这个新调用会在分发之前被拒绝。先前已完成的动作保持完成；后续轮次失败并不会撤销它们。这些关联字段有助于你的 UI 保持这种区分。

带类型的开始/结束摘要不含参数。参数会直接提供给回调，也可以在原始 `tool_started` 数据中取到；请保留参数，以便填充结束时的那一行 UI。要支持参数缺失/被扣留的情况，并只展示恰当的字段。

```typescript
// Inside an application's run event loop:
if (item.event.type === 'tool_started') {
  const data = item.event.data as Record<string, unknown>;
  updateActivity({ sessionId: item.sessionId, turnId: item.event.turn_id,
    callId: data.call_id, tool: data.name, arguments: data.arguments });
}
```

`updateActivity` 是应用侧的 UI 代码。`context.progress(message, data)` 提供中间更新，而不引入新的轮询。

## 来自应用回调的图像

应用回调可以在 JSON 元数据之外显式返回一张图像：

```typescript
import { ToolImageResult } from '@openworkerai/harness-sdk';
// Inside execute(): capture only the app-authorized surface.
return new ToolImageResult(
  { width: 960, height: 600, scope: 'game-preview' },
  { mimeType: 'image/jpeg', base64: screenshotBytes.toString('base64') },
);
```

要求主机声明支持 `application_tool_images`，且所用的模型具备视觉能力。仅支持 JPEG/PNG，一张图像，base64 最多 768,000 字符；普通元数据仍保留 128,000 字符的上限。主机会校验图像签名。每个会话只临时保留最新一张图像，至多五分钟；持久化事件与历史中保存的是引用而非像素。需要旧图像时必须重新截取。提供商接收像素数据并按自己的留存规则处理。这个 API 不会授予截取权限，也不会让回调被沙盒化：应用必须自行授权并约束自己截取的内容。普通 JSON 返回值保持不变。

## 展示工具活动

在 `tool_started` 与 `tool_finished` 上，`summary.tool` 保留的是模型别名（例如 `files__move_file`）。`summary.qualifiedName` 标识已注册的工具（`files.move_file`），而 `summary.modelAlias` 则显式记录该别名。名称来自已安装的注册表，包括自定义 MCP 别名。较旧的主机可能省略这些新增字段。

```typescript
for await (const item of run.events()) {
  const step = item.summary;
  if (step?.type === 'tool_started') {
    console.log(step.qualifiedName ?? step.tool, step.arguments);
    // Correlate with the callback using item.sessionId,
    // item.event.turn_id and step.callId.
  }
}
```

开始参数来自已发布的日志事件，且已经过适用的输入检查与变换。在较旧的主机上它们可能缺失，或在被扣留时显式为 `null`。结束事件不会重复它们。在选择展示或记录哪些内容时，请把参数当作可能敏感的数据对待。

应用回调会收到 `context.qualifiedName`、`context.modelAlias` 与 `context.callId`，以及会话/轮次 ID。审批中断会以 `qualified_name` 与 `model_alias` 暴露同样的身份信息，并保留原有的 `tool` 字段。回调可能在你 UI 消费其记录的开始事件之前运行；请用这些 ID 来核对活动，而不要假设投递顺序。
