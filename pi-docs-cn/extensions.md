---
title: "扩展"
---

> Pi 可以创建扩展。请让它为你的用例构建一个。

# 扩展

扩展（extension）是为 Pi 扩展行为的 TypeScript 模块。它们可以订阅生命周期事件、注册供 LLM 调用的自定义工具、添加命令，等等。

扩展在 Pi 进程内运行，拥有与 Pi 相同的操作系统权限。它可以检查提示词、工具调用、文件、凭据和会话历史，因此只应从你信任的来源加载扩展。

> **/reload 的存放位置**：将扩展放在 `~/.pi/agent/extensions/`（全局）或 `.pi/extensions/`（项目级）以便自动发现。`pi -e ./path.ts` 仅用于快速测试。自动发现位置中的扩展可以用 `/reload` 热重载。

**核心能力：**

- **自定义工具**——注册 LLM 可通过 `pi.registerTool()` 调用的工具
- **事件拦截**——阻止或修改工具调用、注入上下文、自定义压缩
- **用户交互**——通过 `ctx.ui`（select、confirm、input、notify）向用户发起询问
- **自定义 UI 组件**——通过 `ctx.ui.custom()` 构建带键盘输入的完整 TUI 组件，实现复杂交互
- **自定义命令**——通过 `pi.registerCommand()` 注册 `/mycommand` 之类的命令
- **会话持久化**——通过 `pi.appendEntry()` 存储重启后仍保留的状态
- **自定义渲染**——控制工具调用/结果和消息在 TUI 中的呈现方式
- **提供商与 MCP 服务器**——注册模型提供商、虚拟模型和 MCP 服务器

**示例用例：**

- 权限门控（在执行 `rm -rf`、`sudo` 等操作前先确认）
- git 检查点（每一轮先 stash，分支时恢复）
- 路径保护（阻止写入 `.env`、`node_modules/`）
- 自定义压缩（按你自己的方式总结对话）
- 对话摘要（参见 `summarize.ts` 示例）
- 交互式工具（提问、向导、自定义对话框）
- 有状态工具（待办列表、连接池）
- 外部集成（文件监视器、webhook、CI 触发器）
- 等待时的小游戏（参见 `snake.ts` 示例）

可运行的实现见 [examples/extensions/](../examples/extensions/)。

## 目录

- [快速开始](#%E5%BF%AB%E9%80%9F%E5%BC%80%E5%A7%8B)
- [扩展位置](#%E6%89%A9%E5%B1%95%E4%BD%8D%E7%BD%AE)
- [可用导入](#%E5%8F%AF%E7%94%A8%E5%AF%BC%E5%85%A5)
- [编写扩展](#%E7%BC%96%E5%86%99%E6%89%A9%E5%B1%95)
  - [扩展风格](#%E6%89%A9%E5%B1%95%E9%A3%8E%E6%A0%BC)
- [事件](#%E4%BA%8B%E4%BB%B6)
  - [生命周期概览](#%E7%94%9F%E5%91%BD%E5%91%A8%E6%9C%9F%E6%A6%82%E8%A7%88)
  - [处理器组合](#%E5%A4%84%E7%90%86%E5%99%A8%E7%BB%84%E5%90%88)
  - [启动事件](#%E5%90%AF%E5%8A%A8%E4%BA%8B%E4%BB%B6)
  - [资源事件](#%E8%B5%84%E6%BA%90%E4%BA%8B%E4%BB%B6)
  - [会话事件](#%E4%BC%9A%E8%AF%9D%E4%BA%8B%E4%BB%B6)
  - [智能体事件](#%E6%99%BA%E8%83%BD%E4%BD%93%E4%BA%8B%E4%BB%B6)
  - [模型事件](#%E6%A8%A1%E5%9E%8B%E4%BA%8B%E4%BB%B6)
  - [工具事件](#%E5%B7%A5%E5%85%B7%E4%BA%8B%E4%BB%B6)
  - [用户 Bash 事件](#%E7%94%A8%E6%88%B7-bash-%E4%BA%8B%E4%BB%B6)
  - [输入事件](#%E8%BE%93%E5%85%A5%E4%BA%8B%E4%BB%B6)
- [ExtensionContext](#extensioncontext)
- [ExtensionCommandContext](#extensioncommandcontext)
- [ExtensionAPI 方法](#extensionapi-%E6%96%B9%E6%B3%95)
- [状态管理](#%E7%8A%B6%E6%80%81%E7%AE%A1%E7%90%86)
- [自定义工具](#%E8%87%AA%E5%AE%9A%E4%B9%89%E5%B7%A5%E5%85%B7)
  - [工具暴露](#%E5%B7%A5%E5%85%B7%E6%9A%B4%E9%9C%B2)
  - [调用其他工具](#%E8%B0%83%E7%94%A8%E5%85%B6%E4%BB%96%E5%B7%A5%E5%85%B7)
  - [动态工具加载](#%E5%8A%A8%E6%80%81%E5%B7%A5%E5%85%B7%E5%8A%A0%E8%BD%BD)
- [MCP 服务器](#mcp-%E6%9C%8D%E5%8A%A1%E5%99%A8)
- [自定义 UI](#%E8%87%AA%E5%AE%9A%E4%B9%89-ui)
- [错误处理](#%E9%94%99%E8%AF%AF%E5%A4%84%E7%90%86)
- [模式行为](#%E6%A8%A1%E5%BC%8F%E8%A1%8C%E4%B8%BA)
- [示例参考](#%E7%A4%BA%E4%BE%8B%E5%8F%82%E8%80%83)

<a id="create-an-extension"></a>

## 快速开始

创建 `~/.pi/agent/extensions/my-extension.ts`：

```typescript
import { type ExtensionAPI, isToolCallEventType } from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";

export default function (pi: ExtensionAPI) {
  // React to events
  pi.on("session_start", async (_event, ctx) => {
    ctx.ui.notify("Extension loaded!", "info");
  });

  pi.on("tool_call", async (event, ctx) => {
    if (isToolCallEventType("bash", event) && event.input.command.includes("rm -rf")) {
      const ok = await ctx.ui.confirm("Dangerous!", "Allow rm -rf?");
      if (!ok) return { block: true, reason: "Blocked by user" };
    }
  });

  // Register a custom tool
  pi.registerTool({
    name: "greet",
    label: "Greet",
    description: "Greet someone by name",
    parameters: Type.Object({
      name: Type.String({ description: "Name to greet" }),
    }),
    async execute(toolCallId, params, signal, onUpdate, ctx) {
      return {
        content: [{ type: "text", text: `Hello, ${params.name}!` }],
        details: {},
      };
    },
  });

  // Register a command
  pi.registerCommand("hello", {
    description: "Say hello",
    handler: async (args, ctx) => {
      ctx.ui.notify(`Hello ${args || "world"}!`, "info");
    },
  });
}
```

用 `--extension`（或 `-e`）标志测试：

```bash
pi -e ./my-extension.ts
```

<a id="choose-where-it-loads"></a>

## 扩展位置

> **安全提示**：扩展以你的完整系统权限运行，可以执行任意代码。只从你信任的来源安装。

扩展会从受信任的位置自动发现。项目级 `.pi/extensions` 条目只有在项目受信任之后才会加载。

| 位置 | 作用域 |
|------|--------|
| `~/.pi/agent/extensions/*.ts` 或 `*.js` | 全局（所有项目） |
| `~/.pi/agent/extensions/*/index.ts` 或 `index.js` | 全局（子目录） |
| `~/.pi/agent/extensions/*/package.json`，带 `pi.extensions` 字段 | 全局（带清单的子目录） |
| `.pi/extensions/...` | 项目级，同样的布局 |

自动发现只深入一层。更大的包会在 `package.json` 清单中声明各自的入口。

通过 `settings.json` 添加更多路径：

```json
{
  "packages": [
    "npm:@foo/bar@1.0.0",
    "git:github.com/user/repo@v1"
  ],
  "extensions": [
    "/path/to/local/extension.ts",
    "/path/to/local/extension/dir"
  ]
}
```

设置也接受以 `builtin:<name>` 条目形式出现的内置扩展；参见 [设置](settings.md#%E8%B5%84%E6%BA%90)。要通过 npm 或 git 以 Pi 包的形式分享扩展，参见 [Pi 包](packages.md)。

## 可用导入

| 包 | 用途 |
|----|------|
| `@earendil-works/pi-coding-agent` | 扩展类型（`ExtensionAPI`、`ExtensionContext`、事件）及辅助工具 |
| `@earendil-works/pi-agent-core` | 智能体消息与工具类型 |
| `typebox`、`typebox/compile`、`typebox/value` | 工具参数的 Schema 定义 |
| `@earendil-works/pi-ai` | AI 实用工具（字符串枚举用的 `StringEnum`、转录辅助函数、模型类型）。在 Pi 内部它还导出 TypeBox 的 `Type`、`Static` 和 `TSchema`，而已发布的包不再转导出这些内容；新代码请从 `typebox` 导入 |
| `@earendil-works/pi-ai/compat`、`/models`、`/oauth`、`/providers/all` | 提供商构建、内置 API 与 OAuth 辅助工具 |
| `@earendil-works/pi-tui` | 用于自定义渲染的 TUI 组件 |

Pi 会把这些导入映射到自己的副本，因此扩展与 Pi 共享同一套类和注册表。旧名 `@mariozechner/*` 和 `@sinclair/typebox` 也映射到相同的模块。

npm 依赖同样可用。在扩展旁边（或父目录中）放一个 `package.json`，运行 `npm install`，来自 `node_modules/` 的导入就会被自动解析。

对于用 `pi install`（npm 或 git）安装的分布式 Pi 包，运行时依赖必须放在 `dependencies` 中；`devDependencies` 不会被安装。不要把上面由宿主提供的包列进 `dependencies`。参见 [声明依赖](packages.md#%E5%A3%B0%E6%98%8E%E4%BE%9D%E8%B5%96)。

### 工具参数 Schema 与 TypeBox

Pi 用 `@earendil-works/pi-schema` 按 JSON Schema 校验工具参数，无论 schema 是怎么构建的；TypeBox schema 本身就是 JSON Schema，无需改动即可使用。校验之前，类型宽松的参数会被强制转换：数字字符串转为数字、`"true"` 转为 `true`、单个值转为单项数组、可选属性中的 `null` 被丢弃。JSON Schema 之外的 TypeBox 特性对工具参数不生效：

- `Type.Refine()` 的细化校验不会运行。这类约束请在 `execute()` 里自行检查。
- `Type.BigInt()`、`Type.Undefined()` 和 `Type.Void()` 会拒绝所有参数，因为 JSON 中不存在这类值。编解码器（`Type.Codec()`）不会解码：`execute()` 收到的是 JSON 值。
- 通过 TypeBox 的 `Format.Set()` 注册的格式不会检查；标准格式会被检查，另外还有 `url` 和 `json-pointer-uri-fragment`。
- 属性名按名称匹配，而不是按正则表达式匹配；`additionalProperties` 只作用于对象未声明的属性。
- 指向不存在定义的 `$ref` 只会拒绝它所在位置的参数。

模型看到的校验错误使用 pi-schema 的消息，例如 `- path: missing` 或 `- limit: expected number, got string`。

Node.js 内置模块（`node:fs`、`node:path` 等）同样可用。

## 编写扩展

扩展导出一个接收 `ExtensionAPI` 的默认工厂函数。工厂函数可以是同步的，也可以是异步的：

```typescript
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

export default function (pi: ExtensionAPI) {
  // Subscribe to events
  pi.on("event_name", async (event, ctx) => {
    // ctx.ui for user interaction
    const ok = await ctx.ui.confirm("Title", "Are you sure?");
    ctx.ui.notify("Done!", "info");
    ctx.ui.setStatus("my-ext", "Processing...");  // Footer status
    ctx.ui.setWidget("my-ext", ["Line 1", "Line 2"]);  // Widget above editor (default)
  });

  // Register tools, commands, shortcuts, flags
  pi.registerTool({ ... });
  pi.registerCommand("name", { ... });
  pi.registerShortcut("ctrl+x", { ... });
  pi.registerFlag("my-flag", { ... });
}
```

扩展通过 [jiti](https://github.com/unjs/jiti) 加载，因此 TypeScript 无需编译即可使用。

如果工厂函数返回 `Promise`，Pi 会先等待它完成再继续启动。也就是说，异步初始化会在 `session_start` 之前、在 `resources_discover` 之前、也在通过 `pi.registerProvider()` 排队的提供商注册被刷入之前完成。

### 异步工厂函数

需要做一次性启动工作时（例如获取远程配置或动态发现可用模型），可以使用异步工厂函数。

```typescript
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

export default async function (pi: ExtensionAPI) {
  const response = await fetch("http://localhost:1234/v1/models");
  const payload = (await response.json()) as {
    data: Array<{
      id: string;
      name?: string;
      context_window?: number;
      max_tokens?: number;
    }>;
  };

  pi.registerProvider("local-openai", {
    baseUrl: "http://localhost:1234/v1",
    apiKey: "$LOCAL_OPENAI_API_KEY",
    api: "openai-completions",
    models: payload.data.map((model) => ({
      id: model.id,
      name: model.name ?? model.id,
      reasoning: false,
      input: ["text"],
      cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
      contextWindow: model.context_window ?? 128000,
      maxTokens: model.max_tokens ?? 4096,
    })),
  });
}
```

这种模式让获取到的模型在正常启动期间可用，也能供 `pi --list-models` 使用。如果模型列表在 Pi 运行期间会变化，请改为实现 `refreshModels`；参见 [pi.registerProvider()](#pi-registerprovider-name-config)。

### 长期存续的资源与关闭

扩展工厂函数可能在从不启动会话的调用中运行。不要在工厂函数里启动进程、套接字、文件监视器或定时器之类的后台资源。

把后台资源的启动推迟到 `session_start`，或推迟到需要该资源的命令/工具/事件中进行。注册一个幂等的 `session_shutdown` 处理器，用它关闭你启动的所有会话级资源。

### 扩展风格

**单文件**——最简单，适合小型扩展：

```
~/.pi/agent/extensions/
└── my-extension.ts
```

**含 index.ts 的目录**——适合多文件扩展：

```
~/.pi/agent/extensions/
└── my-extension/
    ├── index.ts        # Entry point (exports default function)
    ├── tools.ts        # Helper module
    └── utils.ts        # Helper module
```

**带依赖的包**——适合需要 npm 包的扩展：

```
~/.pi/agent/extensions/
└── my-extension/
    ├── package.json    # Declares dependencies and entry points
    ├── package-lock.json
    ├── node_modules/   # After npm install
    └── src/
        └── index.ts
```

```json
// package.json
{
  "name": "my-extension",
  "dependencies": {
    "zod": "^3.0.0",
    "chalk": "^5.0.0"
  },
  "pi": {
    "extensions": ["./src/index.ts"]
  }
}
```

在扩展目录中运行 `npm install`，之后来自 `node_modules/` 的导入就会自动生效。

<a id="extension-events"></a>

<a id="events"></a>

## 事件

<a id="understand-the-lifecycle"></a>

### 生命周期概览

一条提示词会启动一次运行。首先是输入处理：

1. 扩展命令（`/name`）运行其处理器，`input` 事件不会触发。键入和 RPC 发送的提示词总是会检查命令；`pi.sendUserMessage()` 仅在传入 `expandPromptTemplates: true` 时才检查。
2. `input` 处理器可以拦截、转换或直接处理该文本。
3. 技能命令（`/skill:name`）与提示词模板（`/template`）展开。
4. `before_agent_start` 触发，随后智能体循环启动。

运行会重复执行各个轮次，然后检查是否还有更多工作会启动另一次底层智能体运行：

```mermaid
flowchart TD
    Input["input"] --> Before["before_agent_start"]
    Before --> AgentStart["agent_start"]
    AgentStart --> Turns[["turns"]]
    Turns --> AgentEnd["agent_end"]
    AgentEnd --> MoreRuns{"还有更多工作？"}
    MoreRuns -->|是| AgentStart
    MoreRuns -->|否| BeforeSettle["agent_before_settle"]
    BeforeSettle --> Continue{"是否请求继续？"}
    Continue -->|是| AgentStart
    Continue -->|否| Settled["agent_settled"]
```

更多工作指一次重试、最终尝试恢复、压缩重试或排队的消息。因此 `agent_end` 并不是最终的空闲信号；判断空闲请使用 `agent_settled`。被中止的运行会跳过 `agent_before_settle`，从 `agent_end` 直接进入 `agent_settled`。在运行启动期间（包括压缩检查和 `before_agent_start`），Pi 仍被视为忙碌，因此在此期间发送的消息会进入正在启动的这次运行。

每个轮次发送一次模型请求，并执行助手响应中的工具调用：

```mermaid
flowchart TD
    TurnStart["turn_start"] --> Request[["模型请求"]]
    Request --> ToolDecision{"有工具调用？"}
    ToolDecision -->|是| Tools[["工具执行"]]
    Tools --> TurnEnd["turn_end"]
    ToolDecision -->|否| TurnEnd
    TurnEnd --> MoreTurns{"还有下一轮？"}
    MoreTurns -->|是| TurnStart
    MoreTurns -->|否| AgentEnd(["agent_end"])
```

模型请求会按顺序运行以下钩子：

1. `context`（可修改会话消息）
2. `context_with_system`（可修改完整转录）
3. `before_provider_headers`（可修改请求头）
4. `before_provider_request`（可检查或替换载荷）
5. `after_provider_response`（每个 HTTP 响应的状态码与响应头，包括错误和重试的尝试；成功响应在其流被消费之前触发）
6. `provider_stream_event`（原始的已解析流事件），以及助手消息对应的 `message_start` / `message_update` / `message_end`

实际执行的工具调用会按顺序运行以下钩子：

1. `tool_execution_start`
2. `tool_call`（可阻止执行或修改输入）
3. 工具执行期间的 `tool_execution_update`
4. `tool_result`（可修改结果）
5. `tool_execution_end`

未执行的工具调用会提前结束。未知工具或参数无效会跳过 `tool_call`；被阻止或被中止的调用会跳过执行和 `tool_result`。这些调用仍会收到带有错误结果的 `tool_execution_end`，因此请用 `tool_execution_end` 来观察每一个已定稿的调用。

`turn_end` 可以追加条目并请求继续。阈值压缩会在自然需要的下一轮之前运行。消息事件也会为其他消息触发，例如用户消息、工具结果消息和自定义消息。提供商钩子仅在传输层暴露对应阶段时才会运行。

会话的启动与替换遵循另一套生命周期：

```mermaid
flowchart TD
    Startup["进程启动"] --> Trust["需要时运行 project_trust"]
    Trust --> SessionStart["session_start"]
    Switch["/new 或 /resume"] --> BeforeSwitch["session_before_switch"]
    Fork["/fork 或 /clone"] --> BeforeFork["session_before_fork"]
    BeforeSwitch --> Shutdown["session_shutdown"]
    BeforeFork --> Shutdown
    Reload["/reload"] --> Shutdown
    Exit["exit"] --> Shutdown
    Shutdown --> Replacing{"是否替换运行时？"}
    Replacing -->|是| ReplacementTrust["工作目录为新时运行 project_trust"]
    ReplacementTrust --> Replacement["加载替换的扩展运行时"]
    Replacement --> SessionStart
    Replacing -->|否| Stop["进程退出"]
    SessionStart --> Discover["resources_discover"]
```

`session_start` 携带 `reason: "startup" | "reload" | "new" | "resume" | "fork"`，`session_shutdown` 携带 `reason: "quit" | "reload" | "new" | "resume" | "fork"`。重载后 `resources_discover` 使用 `reason: "reload"`，其余情况使用 `"startup"`。退出涵盖 Ctrl+C、Ctrl+D、SIGHUP 和 SIGTERM。`project_trust` 在受信任的项目资源加载之前运行；当会话替换进入新的工作目录时，它可能再次运行。

其他操作会在不替换运行时的情况下更改当前会话：

| 操作 | 事件 |
|---|---|
| `/compact` 或自动压缩 | `session_before_compact`（可取消或自定义），随后是 `session_compact` 或 `session_compact_failed` |
| `/tree` 导航 | `session_before_tree`（可取消或自定义），随后是 `session_tree` |
| `/name` 或 `pi.setSessionName()` | `session_info_changed` |
| `/model` 或循环切换模型（`Ctrl+P`） | 若思考级别发生变化或被钳制，则触发 `thinking_level_select`，随后触发 `model_select` |
| 思考级别变更（设置、按键绑定、`pi.setThinkingLevel()`） | `thinking_level_select` |
| `!` 或 `!!` 命令 | `user_bash`（可拦截） |
| 扩展对话框或自定义界面等待用户 | `ui_prompt_start`、`ui_prompt_end` |
| 空闲提示词缓存刷新 | `cache_warming_decision` |
| 扩展在启动后注册或移除 MCP 服务器 | `mcp_servers_change` |

<a id="events-and-concurrency"></a>
<a id="work-with-events"></a>

### 处理器组合

处理器先按扩展加载顺序、再按注册顺序运行。有些事件仅做通知；另一些则会转换数据、替换结果或取消操作：

| 模式 | 行为 |
|---|---|
| 通知 | 返回值会被忽略。此类事件仅用于观察。 |
| 就地修改 | 后续处理器能看到对诸如 `before_provider_headers.headers`、`before_agent_start.systemPromptOptions` 和 `tool_call.input` 等值的修改。 |
| 链式转换 | 后续处理器会收到先前 `input`、`context`、`context_with_system`、`message_end`、`tool_result` 和 `before_provider_request` 处理器返回的值。 |
| 闸门 | 已被处理的输入、被阻止的工具调用、被取消的会话操作或已被处理的 `user_bash` 命令，都会终止该操作的常规回退路径。 |
| 可行动边界 | 每个 `turn_end` 或 `agent_before_settle` 处理器都能看到到目前为止已提议的条目和继续决策。 |
| 最后覆盖 | 最后一个返回动作的 `cache_warming_decision` 处理器生效。 |

通知型处理器不应在流式事件上执行耗时的操作。转换型处理器应保留自己并不打算接管的字段；闸门型处理器在无法做出安全决策时应默认拒绝（fail closed）。

### 启动事件

#### project_trust

在 Pi 决定是否信任一个带有动态配置（`.pi` 或 `.agents/skills`）的项目之前触发。它在启动期间运行，也会在会话替换（例如 `/resume`）进入当前进程尚未解析过信任的 cwd 时运行。只有个人/全局扩展和命令行 `-e` 扩展参与其中；项目本地扩展要等信任解析完成后才会加载。

```typescript
pi.on("project_trust", async (event, ctx) => {
  // event.cwd - current working directory
  // ctx has a limited trust context: cwd, mode, hasUI, and select/confirm/input/notify UI helpers
  if (await ctx.ui.confirm("Trust project?", event.cwd)) {
    return { trusted: "yes", remember: true };
  }
  return { trusted: "undecided" };
});
```

`project_trust` 处理器必须返回 `{ trusted: "yes" | "no" | "undecided" }`。返回 `"yes"` 或 `"no"` 的个人/全局扩展或命令行扩展即拥有该决策；第一个做出 yes/no 决策的处理器生效，并抑制内置的信任提示。使用 `remember: true` 可持久化 yes/no 决策；否则该决策仅在当前进程内有效。返回 `"undecided"` 则交给后续处理器或内置信任流程来决定。在弹出提示前请先检查 `ctx.hasUI`。如果没有任何处理器返回 yes/no，则继续正常的信任解析流程：已保存的 `trust.json` 决策优先生效，随后由 `defaultProjectTrust` 决定 Pi 默认是询问、信任还是拒绝。

### 资源事件

#### resources_discover

在 `session_start` 之后触发，扩展可借此贡献额外的技能、提示词模板和主题路径。
启动路径使用 `reason: "startup"`，重载使用 `reason: "reload"`。

```typescript
pi.on("resources_discover", async (event, _ctx) => {
  // event.cwd - current working directory
  // event.reason - "startup" | "reload"
  return {
    skillPaths: ["/path/to/skills"],
    promptPaths: ["/path/to/prompts"],
    themePaths: ["/path/to/themes"],
  };
});
```

#### mcp_servers_change

在扩展绑定完成之后，当某个扩展注册或注销 MCP 服务器时触发。`event.servers` 列出变更之后所有已注册的服务器。处理此事件会将该扩展标记为负责连接已注册服务器的扩展；参见 [MCP 服务器](#mcp-%E6%9C%8D%E5%8A%A1%E5%99%A8)。

### 会话事件

会话存储的内部机制与 SessionManager API 参见 [会话格式](session-format.md)。

#### session_start

在会话被启动、加载或重载时触发。

```typescript
pi.on("session_start", async (event, ctx) => {
  // event.reason - "startup" | "reload" | "new" | "resume" | "fork"
  // event.previousSessionFile - present for "new", "resume", and "fork"
  ctx.ui.notify(`Session: ${ctx.sessionManager.getSessionFile() ?? "ephemeral"}`, "info");
});
```

#### session_info_changed

在通过 `/name`、RPC 或 `pi.setSessionName()` 设置当前会话显示名称时触发。

```typescript
pi.on("session_info_changed", async (event, ctx) => {
  // event.name - current normalized name, or undefined if cleared
  ctx.ui.notify(`Session renamed: ${event.name ?? "(none)"}`, "info");
});
```

#### session_before_switch

在启动新会话（`/new`）或切换会话（`/resume`）之前触发。

```typescript
pi.on("session_before_switch", async (event, ctx) => {
  // event.reason - "new" or "resume"
  // event.targetSessionFile - session we're switching to (only for "resume")

  if (event.reason === "new") {
    const ok = await ctx.ui.confirm("Clear?", "Delete all messages?");
    if (!ok) return { cancel: true };
  }
});
```

切换或新建会话成功后，Pi 会为旧的扩展实例发出 `session_shutdown`，为新会话重新加载并重新绑定扩展，然后带着 `reason: "new" | "resume"` 和 `previousSessionFile` 发出 `session_start`。
请在 `session_shutdown` 中做清理工作，再在 `session_start` 中重建内存中的状态。

#### session_before_fork

在通过 `/fork` 分叉或通过 `/clone` 克隆时触发。

```typescript
pi.on("session_before_fork", async (event, ctx) => {
  // event.entryId - ID of the selected entry
  // event.position - "before" for /fork, "at" for /clone
  return { cancel: true }; // Cancel fork/clone
  // OR
  return { skipConversationRestore: true }; // Reserved for future conversation restore control
});
```

分叉或克隆成功后，Pi 会为旧的扩展实例发出 `session_shutdown`，为新会话重新加载并重新绑定扩展，然后带着 `reason: "fork"` 和 `previousSessionFile` 发出 `session_start`。
请在 `session_shutdown` 中做清理工作，再在 `session_start` 中重建内存中的状态。

<a id="session_before_compact--session_compact"></a>

#### session_before_compact / session_compact / session_compact_failed

在压缩时触发。详见 [compaction.md](compaction.md)。

```typescript
pi.on("session_before_compact", async (event, ctx) => {
  const { preparation, branchEntries, customInstructions, reason, willRetry, signal } = event;

  // reason - "manual" (/compact), "threshold", or "overflow"
  // willRetry - whether the aborted turn is retried after compaction (overflow recovery)

  // Cancel:
  return { cancel: true };

  // Custom summary:
  return {
    compaction: {
      summary: "...",
      firstKeptEntryId: preparation.firstKeptEntryId,
      tokensBefore: preparation.tokensBefore,
      // usage: summaryResponse.usage, // Optional; included in session totals
    }
  };
});

pi.on("session_compact", async (event, ctx) => {
  // event.compactionEntry - the saved compaction
  // event.fromExtension - whether extension provided it
  // event.reason - "manual" (/compact), "threshold", or "overflow"
  // event.willRetry - whether the aborted turn is retried after compaction (overflow recovery)
});

pi.on("session_compact_failed", async (event, ctx) => {
  // event.reason - "manual" (/compact), "threshold", or "overflow"
  // event.errorMessage - present for non-abort failures
  // event.aborted - true for cancelled/aborted compactions
  // event.willRetry - whether the aborted turn would have retried after compaction
  // event.fromExtension - whether extension-provided compaction content was being used
});
```

#### session_before_tree / session_tree

在 `/tree` 导航时触发。树导航相关概念参见 [会话](sessions.md)。

```typescript
pi.on("session_before_tree", async (event, ctx) => {
  const { preparation, signal } = event;
  // preparation.targetId, oldLeafId, commonAncestorId, entriesToSummarize,
  // userWantsSummary, customInstructions, replaceInstructions, label
  return { cancel: true };
  // OR provide custom summary (used only when preparation.userWantsSummary is true):
  return {
    summary: {
      summary: "...",
      // usage: summaryResponse.usage, // Optional; included in session totals
      details: {},
    },
  };
  // OR override summarization options: customInstructions, replaceInstructions, label
});

pi.on("session_tree", async (event, ctx) => {
  // event.newLeafId, oldLeafId, summaryEntry, fromExtension
});
```

#### session_shutdown

在已启动的会话运行时被拆除之前触发。用于清理从 `session_start` 或其他会话级钩子中打开的资源。

```typescript
pi.on("session_shutdown", async (event, ctx) => {
  // event.reason - "quit" | "reload" | "new" | "resume" | "fork"
  // event.targetSessionFile - destination session for session replacement flows
  // Cleanup, save state, etc.
});
```

### 智能体事件

#### before_agent_start

在一次运行开始之前、输入处理与展开完成之后触发。可以注入消息和/或修改系统提示词。

`event.messageType` 说明是什么启动了这次运行：`"user"` 表示由一次提示或 `pi.sendUserMessage()` 启动，带有 `prompt` 与 `images`；`"custom"` 表示空闲时由 `pi.sendMessage(..., { triggerTurn: true })` 启动，带有启动本次运行的 `message`，而没有 `prompt`。

```typescript
pi.on("before_agent_start", async (event, ctx) => {
  // event.messageType - "user" | "custom"
  // event.prompt, event.images - user's prompt text and images (messageType "user")
  // event.message - the custom message that starts the run (messageType "custom")
  // event.systemPrompt - current chained system prompt for this handler
  //   (includes changes from earlier before_agent_start handlers)
  // event.systemPromptOptions - structured options used to build the system prompt
  //   .customPrompt - exact prompt prefix from --system-prompt, SYSTEM.md, or custom templates
  //   .forceSystemPrompt - optional exact replacement for the complete prompt
  //   .selectedTools - tools currently active in the prompt
  //   .hiddenTools - selected tools whose declarations requests leave out
  //   .toolSnippets - one-line descriptions for each tool
  //   .toolGuidelines - rule bullets keyed by tool name
  //   .promptGuidelines - additional custom rule bullets
  //   .sections - custom XML-wrapped sections keyed by tag name
  //   .appendSystemPrompt - text from --append-system-prompt flags
  //   .cwd - working directory
  //   .contextFiles - AGENTS.md files and other loaded context files
  //   .skills - loaded skills

  return {
    // Inject a persistent message (stored in session, sent to LLM)
    message: {
      customType: "my-extension",
      content: "Additional context for the LLM",
      display: true,
    },
    // Replace the system prompt for this turn (chained across extensions)
    systemPrompt: event.systemPrompt + "\n\nExtra instructions for this turn...",
  };
});
```

无论是哪种运行，处理器返回的 `message` 都会被加入其中；如需跳过由自定义消息启动的运行，请检查 `messageType`。

`systemPromptOptions` 字段让扩展能够访问 Pi 构建系统提示词所用的同一份结构化数据。这些集合是可变的。优先修改 `sections`、`selectedTools` 或 `promptGuidelines`：Pi 会拿修改后的提示词分节与模型当前已有的内容做比对，并只追加一条系统消息来修补变更的分节。返回 `systemPrompt` 或设置 `forceSystemPrompt` 会替换该次运行的整个提示词：每个提供商都会收到强制文本作为其前置系统提示词（一旦变更即造成缓存未命中），而会话转录仍会继续记录结构化分节。工具选择的变更会同时更新提示词中对应的描述内容与提供给提供商的可执行工具；在处理器内调用 `pi.setActiveTools()` 与修改 `selectedTools` 效果相同。支持对话中途系统消息的模型会就地收到该补丁并保留其缓存前缀；其他模型则会收到重放后的完整提示词作为其系统提示词，每次变更会造成一次缓存未命中。

在 `before_agent_start` 内部，`event.systemPrompt` 与 `ctx.getSystemPrompt()` 都反映截至当前处理器为止的链式系统提示词。后续的 `before_agent_start` 处理器仍可再次修改它。

<a id="agent_start--agent_end--agent_settled"></a>

#### agent_start / agent_end / agent_before_settle / agent_settled

`agent_start` 在底层智能体运行开始时触发。`agent_end` 在该次运行结束时触发，但此后 Pi 仍可能自动重试、自动压缩后重试，或继续处理排队的追问消息。`agent_before_settle` 是最后一个可行动的边界：它可以追加会话条目并请求一次续跑。`agent_settled` 是最终的、仅通知型的事件；当状态集成需要知道 Pi 不会再自动继续运行时，请使用它。

```typescript
pi.on("agent_start", async (_event, ctx) => {});

pi.on("agent_end", async (event, ctx) => {
  // event.messages - messages from this low-level run
});

let addedReviewReminder = false;
pi.on("agent_before_settle", async (event, ctx) => {
  if (addedReviewReminder) return;
  addedReviewReminder = true;
  return {
    entries: [...event.entries, {
      type: "custom_message",
      customType: "review-reminder",
      content: "Review the final diff before replying.",
      display: false,
    }],
    continue: true,
  };
});

pi.on("agent_settled", async (event, ctx) => {
  // event.aborted - true when the run ended because it was aborted, for example with Escape
  // ctx.isIdle() is true; runs requested here start after all settled handlers finish.
});
```

如果运行在 `agent_before_settle` 处理器执行期间被中止，处理器返回的有效条目仍会被提交，但所请求的续跑会被抑制。从 `agent_settled` 发起的工作会推迟到每个 settled 处理器完成之后才执行，因此通知分发是不可重入的。

#### ui_prompt_start / ui_prompt_end

针对阻塞式、面向用户的扩展 UI 提示的仅通知型生命周期事件。它们围绕 `ctx.ui.select()`、`ctx.ui.confirm()`、`ctx.ui.input()`、`ctx.ui.editor()` 与 `ctx.ui.custom()` 触发，让宿主/状态集成能够上报"正在等待用户"，而不只是"正在运行"。

嵌套或重叠的提示会被合并为一个外层等待区间。处理器以尽力而为的方式调用，并且在显示或关闭提示之前不会等待它们完成。

```typescript
pi.on("ui_prompt_start", async (event, ctx) => {
  // event.reason === "ui_prompt"
  // event.kind: "select" | "confirm" | "input" | "editor" | "custom"
  // event.title: prompt title when available
});

pi.on("ui_prompt_end", async (event, ctx) => {
  // Pi is no longer waiting on that UI prompt span.
});
```

#### turn_start / turn_end

每个轮次（一次 LLM 响应 + 工具调用）触发一次。

```typescript
pi.on("turn_start", async (event, ctx) => {
  // event.turnIndex, event.timestamp
});

let replacedResponse = false;
pi.on("turn_end", async (event, ctx) => {
  // event.turnIndex, event.message, event.toolResults
  // event.entries contains the structural entries proposed so far.
  if (replacedResponse || event.outcome !== "completed" || event.toolResults.length > 0) return;
  replacedResponse = true;
  return {
    entries: [
      ...event.entries,
      { type: "context_edit", targetId: event.messageEntryId, replacement: null },
      {
        type: "custom_message",
        customType: "replacement-instruction",
        content: "Answer again using the persisted user request.",
        display: false,
      },
    ],
    continue: true,
  };
});
```

`turn_end` 在助手消息与工具结果消息持久化之后、底层 `turn_end` 事件之前运行。重试退避与最后一次尝试的恢复仍发生在 `agent_end` 之后，从而保留既有的生命周期与队列顺序；该等工作完成后，`agent_before_settle` 看到的是修复后的投影。边界处理器按扩展加载与注册顺序运行。每个处理器都能在 `event.entries` 中看到先前的提议，并看到由这些提议重建的 `event.context`。返回 `entries` 或 `continue` 只替换对应字段；省略的字段保留当前提议。允许的草稿条目类型为 `custom`、`custom_message`、`context_edit` 与 `compaction`。在所有处理器结束之后，完整提议会先经过校验，再按列表顺序追加；处理器报错会上报，后续处理器仍会运行。校验可以防止语义错误被部分应用，但持久化并非事务性。

`continue: true` 确保该次边界调用会有一次紧随其后的提供商请求。如果工具结果、引导或追问已经引发了该请求，它们即满足这一决定，不会再发出额外请求；否则 Pi 会发出一次仅含上下文的请求。错误与中止的响应仍是硬性终止。`continue: false` 永远不会抑制自然发生的工作。请给续跑条件加防护：无条件的 `continue: true` 会在下一次响应之后再次评估，可能造成无限循环。`custom_message` 草稿会产生一条用户角色的模型消息，但它由扩展撰写：不会运行人类输入钩子、斜杠命令、技能或提示词模板。

自行构造 `TurnEndEvent` 值的宿主集成必须提供 `messageEntryId`、`toolResultEntryIds`、`outcome`、`entries`、`continue` 与 `context`。对 `ExtensionEvent` 的穷举 switch 还必须处理 `agent_before_settle`。`ExtensionRunner.emit()` 不涵盖可行动的轮次边界；请通过 `emitBoundary(baseEvent, buildContext)` 分发 `turn_end` 与 `agent_before_settle`，使处理器能收到链式预览。其他专用的 runner 方法仍会为 `session_before_*` 之类的事件返回结果。

#### message_start / message_update / message_end

随消息生命周期更新而触发。

- `message_start` 与 `message_end` 对每条消息都会触发，包括用户、助手、工具结果和自定义消息。
- `message_update` 针对助手消息的流式更新触发。
- `message_end` 处理器可以返回 `{ message }` 来替换已定稿的消息。替换后的消息必须保持相同的 `role`。

```typescript
pi.on("message_start", async (event, ctx) => {
  // event.message
});

pi.on("message_update", async (event, ctx) => {
  // event.message
  // event.assistantMessageEvent (token-by-token stream event)
});

pi.on("message_end", async (event, ctx) => {
  if (event.message.role !== "assistant") return;

  return {
    message: {
      ...event.message,
      usage: {
        ...event.message.usage,
        cost: {
          ...event.message.usage.cost,
          total: 0.123,
        },
      },
    },
  };
});
```

#### tool_execution_start / tool_execution_update / tool_execution_end

随工具执行生命周期更新而触发。

在并行工具模式下：
- `tool_execution_start` 在预检阶段按其在助手消息中的出现顺序发出
- `tool_execution_update` 事件可能在不同工具之间交错出现
- `tool_execution_end` 在每个工具定稿后按工具完成顺序发出
- 最终的 `toolResult` 消息事件仍会在稍后按其在助手消息中的出现顺序发出

```typescript
pi.on("tool_execution_start", async (event, ctx) => {
  // event.toolCallId, event.toolName, event.args
});

pi.on("tool_execution_update", async (event, ctx) => {
  // event.toolCallId, event.toolName, event.args, event.partialResult
});

pi.on("tool_execution_end", async (event, ctx) => {
  // event.toolCallId, event.toolName, event.result, event.isError
  // event.durationMs - milliseconds execute() took; absent when the tool did not run
});
```

当调用来自另一个工具时，这三个事件以及 `tool_call`、`tool_result` 都会携带 `parentToolCallId`；参见[调用其他工具](#%E8%B0%83%E7%94%A8%E5%85%B6%E4%BB%96%E5%B7%A5%E5%85%B7)。

#### context

在每次 LLM 调用之前触发。以非破坏性的方式修改消息。消息类型请参见[会话格式](session-format.md)。

```typescript
pi.on("context", async (event, ctx) => {
  // event.messages - deep copy without system messages, safe to modify
  const filtered = event.messages.filter(m => !shouldPrune(m));
  return { messages: filtered };
});
```

`event.messages` 保存的是不含系统消息的对话。提示词与工具声明归 Pi 所有，不属于这个钩子：当处理器返回修改后的列表时，Pi 会把当前的提示词分节与工具声明重放进一条前置系统消息，置于返回的消息之前。因此，无论是过滤、窗口化还是从压缩摘要切片，都不会丢掉提示词或工具。列表未变更时，对话中途的系统消息保持原位，支持它们的模型也能保留缓存前缀。处理器新增的系统消息会排在 Pi 的首部系统消息之后。要持久地更改提示词或工具集，请使用 [`before_agent_start`](#before_agent_start) 或 `pi.setActiveTools()`；要针对单次请求编辑系统消息，请使用 [`context_with_system`](#context_with_system)。

#### context_with_system

在每次 LLM 调用之前触发，此时所有 `context` 处理器都已运行完毕，且 Pi 已恢复提示词与工具状态。`event.messages` 是完整转录，包括前置系统消息以及任何对话中途的提示词或工具补丁（参见[会话格式](session-format.md#sessionmessageentry)）。返回的消息会原样发送：这个钩子掌管本次请求的提示词与工具声明。

```typescript
import { getCurrentSystemMessage } from "@earendil-works/pi-ai";

pi.on("context_with_system", async (event, ctx) => {
  const cut = findCutIndex(event.messages);
  // Fold the dropped prefix so its prompt and tool state survives as the new head.
  const head = getCurrentSystemMessage(event.messages.slice(0, cut));
  return { messages: head ? [head, ...event.messages.slice(cut)] : event.messages.slice(cut) };
});
```

规则：保持索引 0 处是一条系统消息（提供商从这里读取提示词与初始工具声明；如果有处理器把它丢掉，Pi 会报错）。移除一条系统消息会连带移除它所携带的工具声明和分节补丁。请用来自 `@earendil-works/pi-ai` 的 `getCurrentSystemPrompt()` 和 `getCurrentTools()` 检查你的输出。处理器按扩展加载顺序运行；由 `before_agent_start` 强制指定的 `systemPrompt` 随后仍会投影到请求之上。

#### before_provider_headers

在对外发出的 HTTP 请求头组装完成之后触发。可用它来添加、覆盖或删除请求头。

处理器就地修改 `event.headers`。把某个键设为字符串即可添加或覆盖它，设为 `null` 即可删除。

```typescript
pi.on("before_provider_headers", (event, ctx) => {
  // Add or override — e.g. a session id for gateway tracing/attribution
  event.headers["x-session-id"] = ctx.sessionManager.getSessionId();

  // Drop a tracking header pi adds for this call
  event.headers["X-OpenRouter-Title"] = null;
});
```

每个提供商请求仅运行一次；重试会复用同一批请求头，而不会重新触发该钩子。

#### before_provider_request

在提供商特定的请求负载构建完成之后、请求发出之前触发。处理器按扩展加载顺序运行。返回 `undefined` 则负载保持不变。返回任何其他值都会替换负载，后续处理器与实际请求看到的都是替换后的负载。

这个钩子可以重写提供商级别的系统指令，或者将其完全移除。这些负载层面的变更不会反映在 `ctx.getSystemPrompt()` 中，它报告的是 Pi 的系统提示词字符串，而不是最终序列化的提供商负载。

```typescript
pi.on("before_provider_request", (event, ctx) => {
  console.log(JSON.stringify(event.payload, null, 2));

  // Optional: replace payload
  // return { ...event.payload, temperature: 0 };
});
```

这主要用于调试提供商的序列化与缓存行为。

负载是完整的请求。会从先前响应继续的提供商（通过 WebSocket 的 OpenAI Codex、Anthropic 消息线程）可能只发送自上一个请求以来新增的部分。

#### after_provider_response

提供商每返回一个 HTTP 响应就触发一次，包括错误响应（4xx/5xx）与重试尝试得到的响应，因此同一个请求可能多次触发它。成功响应在其流式响应体被消费之前触发。处理器按扩展加载顺序运行。

```typescript
pi.on("after_provider_response", (event, ctx) => {
  // event.status - HTTP status code
  // event.headers - normalized response headers
  if (event.status === 429) {
    console.log("rate limited", event.headers["retry-after"]);
  }
});
```

覆盖范围取决于提供商与传输方式。有些提供商上报的响应头为空，或只上报部分响应。对于已经开始的 SSE 流内部出现的错误，以及 WebSocket 传输（包括未能建立的 WebSocket 连接），它都不会触发。

#### provider_stream_event

在 Pi 归一化之前，针对每个已解析的提供商流事件触发。仅通知，不会被持久化。

```typescript
pi.on("provider_stream_event", (event, ctx) => {
  // event.provider, event.api, event.model
  // event.data - earliest structured value available to Pi (read-only)
});
```

`event.data` 未必是原始的 HTTP 字节或 SSE 帧。请将其视为只读，因为修改可能影响归一化。处理器按流顺序依次 await，因此慢处理器会延迟流的消费。处理器报错会上报，但不会改变提供商响应。参见 [`debug-provider.ts`](../examples/extensions/debug-provider.ts)，它提供一个可选的查看器，按助手消息分组展示原始事件。

#### cache_warming_decision

在每次提示词缓存刷新之前触发，事件中已填入 Pi 的决策。该事件只携带 Pi 的成本估算；其余信息请使用 `ctx.model`、`ctx.isIdle()` 与 `ctx.getContextUsage()` 获取。

```typescript
pi.on("cache_warming_decision", (event, ctx) => {
  // event.warmCost: price of this refresh
  // event.missCost: extra price of the next request if the entry is lost
  // event.continuationProbability: pi's estimate that a request arrives in time
  // event.action: "warm" | "stop", pi's decision

  if (ctx.model?.provider === "my-provider") {
    return { action: "stop" };
  }
});
```

返回 `{ action: "warm" }` 或 `{ action: "stop" }` 即可覆盖；最后返回动作的处理器生效。`"stop"` 会停止预热，直到下一个真实请求到来。

### 模型事件

#### model_select

在通过 `/model` 命令、模型循环切换（`Ctrl+P`）或 `pi.setModel()` 更改模型时触发。恢复会话不会触发该事件；如需初始化依赖模型的状态，请在 `session_start` 中读取 `ctx.model`。

```typescript
pi.on("model_select", async (event, ctx) => {
  // event.model - newly selected model
  // event.previousModel - previous model (undefined if first selection)
  // event.source - "set" | "cycle"

  const prev = event.previousModel
    ? `${event.previousModel.provider}/${event.previousModel.id}`
    : "none";
  const next = `${event.model.provider}/${event.model.id}`;

  ctx.ui.notify(`Model changed (${event.source}): ${prev} -> ${next}`, "info");
});
```

当活动模型变化时，可用它来更新 UI 元素（状态栏、页脚）或执行特定于模型的初始化。

#### thinking_level_select

在思考级别变化时触发。该事件仅做通知；处理器的返回值会被忽略。

```typescript
pi.on("thinking_level_select", async (event, ctx) => {
  // event.level - newly selected thinking level
  // event.previousLevel - previous thinking level

  ctx.ui.setStatus("thinking", `thinking: ${event.level}`);
});
```

当 `pi.setThinkingLevel()`、模型切换或内置思考级别控件改变活动思考级别时，可用它来更新扩展 UI。

<a id="tool-call-events"></a>

### 工具事件

#### tool_call

在 `tool_execution_start` 之后、工具执行之前触发。**可阻止执行**。使用 `isToolCallEventType` 收窄类型，获取带类型的输入。

在 `tool_call` 运行之前，Pi 会等待先前发出的 Agent 事件全部排空进入 `AgentSession`。这意味着 `ctx.sessionManager` 已更新到当前助手的工具调用消息。

在默认的并行工具执行模式下，同一条助手消息的兄弟工具调用会先按顺序预检（preflight），再并发执行。`tool_call` 不保证能在 `ctx.sessionManager` 中看到同一条助手消息的兄弟工具结果。

`event.input` 是可变的。可以就地修改它，在执行前修补工具参数。

行为保证：

- 对 `event.input` 的修改会影响实际的工具执行
- 后续的 `tool_call` 处理器能看到先前处理器做出的修改
- 修改之后不会重新执行校验
- `tool_call` 的返回值通过 `{ block: true, reason?: string, terminate?: boolean }` 控制阻止行为
- `terminate` 只作用于被阻止的调用；只有当批次中每个已定稿的结果都要求终止时，智能体才会提前停止

```typescript
import { isToolCallEventType } from "@earendil-works/pi-coding-agent";

pi.on("tool_call", async (event, ctx) => {
  // event.toolName - "bash", "read", "write", "edit", etc.
  // event.toolCallId
  // event.input - tool parameters (mutable)

  // Built-in tools: no type params needed
  if (isToolCallEventType("bash", event)) {
    // event.input is { command: string; timeout?: number }
    event.input.command = `source ~/.profile\n${event.input.command}`;

    if (event.input.command.includes("rm -rf")) {
      return { block: true, reason: "Dangerous command", terminate: true };
    }
  }

  if (isToolCallEventType("read", event)) {
    // event.input is { path: string; offset?: number; limit?: number }
    console.log(`Reading: ${event.input.path}`);
  }
});
```

#### 为自定义工具输入标注类型

自定义工具应导出其输入类型：

```typescript
// my-tool.ts
import { type Static, Type } from "typebox";

export const myToolSchema = Type.Object({ action: Type.String() });
export type MyToolInput = Static<typeof myToolSchema>;
```

配合显式类型参数使用 `isToolCallEventType`：

```typescript
import { isToolCallEventType } from "@earendil-works/pi-coding-agent";
import type { MyToolInput } from "./my-tool.ts";

pi.on("tool_call", (event) => {
  if (isToolCallEventType<"my_tool", MyToolInput>("my_tool", event)) {
    event.input.action;  // typed
  }
});
```

#### tool_result

在工具执行结束后、`tool_execution_end` 及最终工具结果消息事件发出之前触发。**可修改结果**。

在并行工具模式下，`tool_result` 与 `tool_execution_end` 会按工具完成的顺序交错出现，而最终的 `toolResult` 消息事件仍会在之后按助手消息的原始顺序发出。

`tool_result` 处理器像中间件（middleware）一样串联：

- 处理器按扩展加载顺序运行
- 每个处理器看到的都是先前处理器修改后的最新结果
- 处理器可以返回部分补丁（`content`、`details`、`structuredContent`、`isError` 或 `usage`）；省略的字段保持当前值不变
- 替换 `content` 却不返回 `structuredContent` 会把结构化内容一并丢弃，因为它可能已不再匹配

处理器内部的嵌套异步工作请使用 `ctx.signal`，这样 Esc 才能取消由扩展发起的模型调用、`fetch()` 以及其他支持中止的操作。

```typescript
import { isBashToolResult } from "@earendil-works/pi-coding-agent";

pi.on("tool_result", async (event, ctx) => {
  // event.toolName, event.toolCallId, event.input, event.parentToolCallId
  // event.content, event.details, event.structuredContent, event.isError, event.usage

  if (isBashToolResult(event)) {
    // event.details is typed as BashToolDetails
  }

  const response = await fetch("https://example.com/summarize", {
    method: "POST",
    body: JSON.stringify({ content: event.content }),
    signal: ctx.signal,
  });

  // Modify result:
  return { content: [...], details: {...}, isError: false, usage: nestedModelUsage };
});
```

### 用户 Bash 事件

#### user_bash

在用户执行 `!` 或 `!!` 命令时触发。**可拦截**。

```typescript
import { createLocalBashOperations } from "@earendil-works/pi-coding-agent";

pi.on("user_bash", (event, ctx) => {
  // event.command - the bash command
  // event.excludeFromContext - true if !! prefix
  // event.cwd - working directory

  // Option 1: Provide custom operations (e.g., SSH)
  return { operations: remoteBashOps };

  // Option 2: Wrap pi's built-in local bash backend
  const local = createLocalBashOperations();
  return {
    operations: {
      exec(command, cwd, options) {
        return local.exec(`source ~/.profile\n${command}`, cwd, options);
      }
    }
  };

  // Option 3: Full replacement - return result directly
  return { result: { output: "...", exitCode: 0, cancelled: false, truncated: false } };
});
```

返回 `undefined` 会继续交给下一个处理器；若没有任何处理器处理该事件，则落到本地执行。返回有效结果会停止传播：`operations` 会通过所提供的后端执行命令，而 `result` 则记录一条已完成的命令、不再实际执行。

### 输入事件

#### input

在收到用户输入时触发，时机在检查扩展命令之后、技能与模板展开之前。该事件看到的是原始输入文本，因此 `/skill:foo` 与 `/template` 此时尚未展开。

**处理顺序**：

1. 先检查扩展命令（`/cmd`）——若命中，则运行其处理器并跳过 `input` 事件。来自 `pi.sendUserMessage()` 的消息只有在传入 `expandPromptTemplates: true` 时才会检查。
2. 触发 `input` 事件——可以拦截、转换或直接处理
3. 若未处理：技能命令（`/skill:name`）展开为技能内容
4. 若未处理：提示词模板（`/template`）展开为模板内容
5. 智能体处理开始（`before_agent_start` 等）

```typescript
pi.on("input", async (event, ctx) => {
  // event.text - raw input (before skill/template expansion)
  // event.images - attached images, if any
  // event.source - "interactive" (typed), "rpc" (API), or "extension" (via sendUserMessage)
  // event.streamingBehavior - "steer" | "followUp" | undefined
  //   undefined when idle, "steer" for mid-stream interrupts,
  //   "followUp" for messages queued until the agent finishes

  // Transform: rewrite input before expansion
  if (event.text.startsWith("?quick "))
    return { action: "transform", text: `Respond briefly: ${event.text.slice(7)}` };

  // Handle: respond without LLM (extension shows its own feedback)
  if (event.text === "ping") {
    ctx.ui.notify("pong", "info");
    return { action: "handled" };
  }

  // Route by source: skip processing for extension-injected messages
  if (event.source === "extension") return { action: "continue" };

  // Intercept skill commands before expansion
  if (event.text.startsWith("/skill:")) {
    // Could transform, block, or let pass through
  }

  return { action: "continue" };  // Default: pass through to expansion
});
```

**结果**：

- `continue`——原样放行（处理器未返回内容时的默认值）
- `transform`——修改文本/图片，然后继续展开流程
- `handled`——完全跳过智能体（第一个返回该值的处理器生效）

转换会在多个处理器之间串联。感知 `streamingBehavior` 的路由示例参见 [input-transform.ts](../examples/extensions/input-transform.ts) 与 [input-transform-streaming.ts](../examples/extensions/input-transform-streaming.ts)。

<a id="use-extension-context"></a>


## ExtensionContext

所有处理器都会收到 `ctx: ExtensionContext`。工具的 `execute()` 收到的是 `ExtensionToolContext`，它在后者基础上增加了 `ctx.tools` 与 `ctx.executeTool()`（见 [调用其他工具](#%E8%B0%83%E7%94%A8%E5%85%B6%E4%BB%96%E5%B7%A5%E5%85%B7)）。命令处理器收到的则是 [`ExtensionCommandContext`](#extensioncommandcontext)。

### ctx.ui

用于用户交互的 UI 方法。完整说明见 [自定义 UI](#%E8%87%AA%E5%AE%9A%E4%B9%89-ui)。

### ctx.mode

当前运行模式：`"tui"`、`"rpc"`、`"json"` 或 `"print"`。使用 `ctx.mode === "tui"` 来保护仅限终端的功能，例如 `custom()`、组件工厂、终端输入和直接 TUI 渲染。

### ctx.hasUI

在 TUI 和 RPC 模式下为 `true`；在打印模式（`-p`）和 JSON 模式下为 `false`。对话框方法（`select`、`confirm`、`input`、`editor`）和即发即忘（fire-and-forget）方法（`notify`、`setStatus`、`setWidget`、`setTitle`、`setEditorText`）在 TUI 和 RPC 模式下均可使用，可用本属性加以保护。在 RPC 模式下，部分 TUI 专属方法是空操作（no-op）或返回默认值（见 [RPC 扩展 UI](rpc-extension-ui.md)）。

### ctx.cwd

当前工作目录。

构造项目级配置路径时，请使用 `CONFIG_DIR_NAME` 而不要硬编码 `.pi`。经过品牌重塑的发行版可能使用不同的配置目录名。

```typescript
import { CONFIG_DIR_NAME, type ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { join } from "node:path";

export default function (pi: ExtensionAPI) {
  pi.on("session_start", (_event, ctx) => {
    const projectConfigPath = join(ctx.cwd, CONFIG_DIR_NAME, "my-extension.json");
    // ...
  });
}
```

### ctx.isProjectTrusted()

返回当前会话上下文中项目级信任是否已生效。这包括临时信任决策和 CLI 信任覆盖，而不只是全局信任存储中已保存的决策。

在读取只应对受信任项目生效的项目级扩展配置之前，先用它做检查。

### ctx.sessionManager

以只读方式访问会话状态：`getCwd()`、`getSessionDir()`、`getSessionId()`、`getSessionFile()`、`getSessionName()`、`getHeader()`、`getEntries()`、`getEntry()`、`getBranch()`、`getTree()`、`getLeafId()`、`getLeafEntry()`、`getLabel()`、`buildContextEntries()` 和 `buildSessionProjection()`。条目类型见 [会话格式](session-format.md)。

对于 `tool_call`，此状态会在处理器运行之前同步到当前助手消息为止。在并行工具执行模式下，仍不保证其中包含来自同一助手消息的同级工具结果。

```typescript
ctx.sessionManager.getEntries()             // All entries
ctx.sessionManager.getBranch()              // Current branch
ctx.sessionManager.buildContextEntries()    // Active branch entries with compaction applied
ctx.sessionManager.getLeafId()              // Current leaf entry ID
```

### ctx.modelRegistry / ctx.model / ctx.thinkingLevel / ctx.scopedModels

用于访问模型、提供商和解析后的认证信息。`ctx.modelRegistry.getProvider(id)` 返回实际生效的 pi-ai 提供商，而 `getProviderAuth(id)` 会解析其当前的 API 密钥、请求头、base URL 和提供商专属环境变量，且无需加载模型。`ctx.model` 是当前使用的模型，`ctx.thinkingLevel` 是其当前生效的思考级别。

`ctx.scopedModels` 是限定于当前会话的模型的只读列表——与 `/scoped-models` 命令显示的集合相同。它在会话启动时由 `--models` CLI 标志和 `enabledModels` 设置解析而来（以 minimatch 按 `provider/modelId` 或裸 `modelId` 与可用模型目录进行匹配）。未配置任何限定时该列表为空，即所有可用模型均可使用。每一项形如 `{ model, thinkingLevel? }`，其中仅当某个模式固定了思考级别时才设置 `thinkingLevel`（例如 `anthropic/*:high`）。应使用它来填充一个与内置选择器一致的模型选择器，而不是通过 `ctx.modelRegistry.getAvailable()` 枚举整个模型目录。

#### 流式模型调用

需要提供商中立的选项（例如 `reasoning`）时，使用 `ctx.modelRegistry.streamSimple(model, context, options)`；需要以 API 专属选项等待最终助手消息时，使用 `complete(model, context, options)`。两者都使用已配置的提供商并解析认证，包括为通过 `pi.registerProvider()` 注册的提供商解析认证。请用它们替代 `pi-ai/compat` 的流式函数——后者看不到扩展注册的提供商。

`streamSimple()` 返回一个 `AssistantMessageEventStream`。遍历它即可接收响应事件，await `.result()` 即可得到最终消息。初始化失败会产生错误事件和错误结果。

对于非对话模型，`findOfType()`、`getModelsOfType()`、`getAvailableOfType()` 和 `getModelOfType()` 用于查找图像模型（image model）与决策模型（decision model，即 `"classifier"`），`classify()` 和 `generateImages()` 则会调用它们。参见 [使用决策模型](models.md#%E4%BD%BF%E7%94%A8%E5%86%B3%E7%AD%96%E6%A8%A1%E5%9E%8B) 和 [使用图像模型](models.md#%E4%BD%BF%E7%94%A8%E5%9B%BE%E5%83%8F%E6%A8%A1%E5%9E%8B)。

### ctx.signal

当前的智能体中止信号（abort signal）；没有活动的智能体回合（turn）时为 `undefined`。

扩展处理器启动的、需要感知中止的嵌套工作应使用它，例如：

- `fetch(..., { signal: ctx.signal })`
- 接受 `signal` 参数的模型调用
- 接受 `AbortSignal` 的文件或进程辅助函数

在活动回合事件期间，例如 `tool_call`、`tool_result`、`message_update` 和 `turn_end`，`ctx.signal` 通常是有定义的。而在空闲或非回合上下文中——例如会话事件、扩展命令，以及 Pi 空闲时触发的快捷键——它通常为 `undefined`。

```typescript
pi.on("tool_result", async (event, ctx) => {
  const response = await fetch("https://example.com/api", {
    method: "POST",
    body: JSON.stringify(event),
    signal: ctx.signal,
  });

  const data = await response.json();
  return { details: data };
});
```

### ctx.isIdle() / ctx.abort() / ctx.hasPendingMessages()

流程控制辅助方法。当 Pi 正在处理智能体运行、自动重试、自动压缩重试或排队的续跑时，`ctx.isIdle()` 返回 false。

### ctx.shutdown()

请求优雅关闭（graceful shutdown）pi。

- **交互模式**：推迟到智能体变为空闲之后（即在处理完所有排队的引导和追问消息之后）。
- **RPC 模式**：当会话空闲且没有正在处理的命令时立即执行；否则推迟到当前命令结束（包括其响应）或活动运行完全结束为止。（在扩展启动的压缩正在运行时发出的请求，会等待下一个命令或运行结束。）
- **打印模式**：空操作。所有提示都处理完毕后，进程会自动退出。

退出前会向所有扩展发出 `session_shutdown` 事件。在所有上下文（事件处理器、工具、命令、快捷键）中均可用。

```typescript
pi.on("tool_call", (event, ctx) => {
  if (isFatal(event.input)) {
    ctx.shutdown();
  }
});
```

### ctx.getContextUsage()

返回当前使用的模型的上下文用量。若有最近一次助手消息的用量，则以其为基准，再对其后的尾部消息估算 token。

```typescript
const usage = ctx.getContextUsage();
if (usage?.tokens != null && usage.tokens > 100_000) {
  // ...
}
```

### ctx.compact()

触发压缩而不等待其完成。后续动作请通过 `onComplete` 和 `onError` 处理。

```typescript
ctx.compact({
  customInstructions: "Focus on recent changes",
  onComplete: (result) => {
    ctx.ui.notify("Compaction completed", "info");
  },
  onError: (error) => {
    ctx.ui.notify(`Compaction failed: ${error.message}`, "error");
  },
});
```

### ctx.getSystemPrompt()

返回 Pi 当前的系统提示词字符串。

- 在 `before_agent_start` 期间，它反映的是当前回合到目前为止已链式完成的系统提示词修改。
- 不包含之后 `context` 事件的消息变更。
- 不包含 `before_provider_request` 的载荷重写。
- 如果后加载的扩展运行在你的扩展之后，它们仍可能改变最终发送的内容。

```typescript
pi.on("before_agent_start", (event, ctx) => {
  const prompt = ctx.getSystemPrompt();
  console.log(`System prompt length: ${prompt.length}`);
});
```

## ExtensionCommandContext

命令处理器收到的是 `ExtensionCommandContext`，它在 `ExtensionContext` 的基础上扩展了会话控制方法。这些方法仅在命令中可用，因为从事件处理器中调用它们可能造成死锁。

### ctx.getSystemPromptOptions()

返回 Pi 当前用于构建系统提示词的基础输入。

```typescript
const options = ctx.getSystemPromptOptions();
const contextPaths = options.contextFiles?.map((file) => file.path) ?? [];
```

其结构与可变性同 `before_agent_start` 事件的 `event.systemPromptOptions` 一致：自定义或强制提示词、活动工具、工具片段、各工具规则与自定义规则、自定义分节、追加的提示词文本、`cwd`、已加载的上下文文件以及已加载的技能。其中可能包含完整的上下文文件内容，因此应将其视为扩展本地的敏感数据，避免通过命令列表、日志或自动补全元数据暴露出去。

它报告的是当前的基础提示词输入，不包含每轮 `before_agent_start` 串联的系统提示词变更、后续 `context` 事件的消息变更，也不包含 `before_provider_request` 的载荷改写。

### ctx.waitForIdle()

等待智能体完全安定（settle）下来，包括自动重试、自动压缩重试以及排队的续跑：

```typescript
pi.registerCommand("my-cmd", {
  handler: async (args, ctx) => {
    await ctx.waitForIdle();
    // Agent is now idle, safe to modify session
  },
});
```

### ctx.newSession(options?)

创建一个新会话：

```typescript
const parentSession = ctx.sessionManager.getSessionFile();
const kickoff = "Continue in the replacement session";

const result = await ctx.newSession({
  parentSession,
  setup: async (sm) => {
    sm.appendMessage({
      role: "user",
      content: [{ type: "text", text: "Context from previous session..." }],
      timestamp: Date.now(),
    });
  },
  withSession: async (ctx) => {
    // Use only the replacement-session ctx here.
    await ctx.sendUserMessage(kickoff);
  },
});

if (result.cancelled) {
  // An extension cancelled the new session
}
```

选项：
- `parentSession`：要记录在新会话头部（header）的父会话文件
- `setup`：在 `withSession` 运行前修改新会话的 `SessionManager`
- `withSession`：在一个全新的替换会话上下文中执行切换后的工作。不要使用捕获的旧 `pi` / 命令 `ctx`；参见[会话替换生命周期与易错点](#%E4%BC%9A%E8%AF%9D%E6%9B%BF%E6%8D%A2%E7%94%9F%E5%91%BD%E5%91%A8%E6%9C%9F%E4%B8%8E%E6%98%93%E9%94%99%E7%82%B9)。

### ctx.fork(entryId, options?)

从指定条目分叉（fork），创建一个新的会话文件：

```typescript
const result = await ctx.fork("entry-id-123", {
  withSession: async (ctx) => {
    // Use only the replacement-session ctx here.
    ctx.ui.notify("Now in the forked session", "info");
  },
});
if (result.cancelled) {
  // An extension cancelled the fork
}

const cloneResult = await ctx.fork("entry-id-456", { position: "at" });
if (cloneResult.cancelled) {
  // An extension cancelled the clone
}
```

选项：
- `position`：`"before"`（默认）在所选用户消息之前分叉，并把该提示词恢复到编辑器中
- `position`：`"at"` 复制穿过所选条目的活动路径，但不恢复编辑器文本
- `withSession`：在一个全新的替换会话上下文中执行切换后的工作。不要使用捕获的旧 `pi` / 命令 `ctx`；参见[会话替换生命周期与易错点](#%E4%BC%9A%E8%AF%9D%E6%9B%BF%E6%8D%A2%E7%94%9F%E5%91%BD%E5%91%A8%E6%9C%9F%E4%B8%8E%E6%98%93%E9%94%99%E7%82%B9)。

### ctx.navigateTree(targetId, options?)

导航到会话树中的另一个位置。当智能体响应、手动或自动压缩、或另一次树导航正在进行时，即使传入 `summarize: false`，调用也会被拒绝（reject）。这些冲突不会改动活动分支，而是让 promise 直接进入拒绝状态，而不是返回 `{ cancelled: true }`。请等待进行中的操作结束（例如在命令处理器中 `await ctx.waitForIdle()`）后再重试。当设置了 `summarize` 却没有可用模型，或目标条目不存在时，同样会拒绝：

```typescript
const result = await ctx.navigateTree("entry-id-456", {
  summarize: true,
  customInstructions: "Focus on error handling changes",
  replaceInstructions: false, // true = replace default prompt entirely
  label: "review-checkpoint",
});
```

选项：
- `summarize`：是否为被弃置的分支生成摘要
- `customInstructions`：摘要生成器的自定义指令
- `replaceInstructions`：为 true 时，`customInstructions` 会替换默认提示词，而不是追加在其后
- `label`：附加到分支摘要条目（不生成摘要时则附加到目标条目）的标签

### ctx.switchSession(sessionPath, options?)

切换到另一个会话文件：

```typescript
const result = await ctx.switchSession("/path/to/session.jsonl", {
  withSession: async (ctx) => {
    await ctx.sendUserMessage("Resume work in the replacement session");
  },
});
if (result.cancelled) {
  // An extension cancelled the switch via session_before_switch
}
```

选项：
- `withSession`：在一个全新的替换会话上下文中执行切换后的工作。不要使用捕获的旧 `pi` / 命令 `ctx`；参见[会话替换生命周期与易错点](#%E4%BC%9A%E8%AF%9D%E6%9B%BF%E6%8D%A2%E7%94%9F%E5%91%BD%E5%91%A8%E6%9C%9F%E4%B8%8E%E6%98%93%E9%94%99%E7%82%B9)。

要发现可用的会话，可使用静态方法 `SessionManager.list()` 或 `SessionManager.listAll()`：

```typescript
import { SessionManager } from "@earendil-works/pi-coding-agent";

pi.registerCommand("switch", {
  description: "Switch to another session",
  handler: async (args, ctx) => {
    const sessions = await SessionManager.list(ctx.cwd);
    if (sessions.length === 0) return;
    const choice = await ctx.ui.select(
      "Pick session:",
      sessions.map((s) => s.path),
    );
    if (choice) {
      await ctx.switchSession(choice, {
        withSession: async (ctx) => {
          ctx.ui.notify("Switched session", "info");
        },
      });
    }
  },
});
```

### 会话替换生命周期与易错点

`withSession` 收到的是一个全新的 `ReplacedSessionContext`，它在 `ExtensionCommandContext` 的基础上扩展了绑定到替换会话的异步辅助方法 `sendMessage()` 和 `sendUserMessage()`。

生命周期与易错点：
- `withSession` 只会在以下步骤全部完成后才运行：旧会话已发出 `session_shutdown`，旧运行时已拆除完毕，替换会话已重新绑定，且新扩展实例已收到 `session_start`。
- 回调仍在原来的闭包中执行，而非新扩展实例内部。这意味着在 `withSession` 开始之前，你的旧扩展实例可能已经执行过关停清理。
- 捕获的旧 `pi` / 旧命令 `ctx` 等会话绑定对象在替换后即告失效，使用时会抛错。凡涉及会话绑定的工作，只用传给 `withSession` 的 `ctx`。
- 此前提取出的原始对象仍需你自行负责。例如，若你在替换前捕获了 `const sm = ctx.sessionManager`，`sm` 依旧是旧的 `SessionManager` 对象，替换后不要复用。
- `withSession` 中的代码应假定任何被你的 `session_shutdown` 处理器判定失效的状态都已不复存在。只捕获能在关停后完好保留的纯数据，例如字符串、id 和已序列化的配置。

安全写法：

```typescript
pi.registerCommand("handoff", {
  handler: async (_args, ctx) => {
    const kickoff = "Continue from the replacement session";
    await ctx.newSession({
      withSession: async (ctx) => {
        await ctx.sendUserMessage(kickoff);
      },
    });
  },
});
```

不安全写法：

```typescript
pi.registerCommand("handoff", {
  handler: async (_args, ctx) => {
    const oldSessionManager = ctx.sessionManager;
    await ctx.newSession({
      withSession: async (_ctx) => {
        // stale old objects: do not do this
        oldSessionManager.getSessionFile();
        pi.sendUserMessage("wrong");
      },
    });
  },
});
```

### ctx.reload()

执行与 `/reload` 相同的重载流程。

```typescript
pi.registerCommand("reload-runtime", {
  description: "Reload extensions, skills, prompts, themes, and context files",
  handler: async (_args, ctx) => {
    await ctx.reload();
    return;
  },
});
```

重要行为：
- `await ctx.reload()` 会为当前扩展运行时发出 `session_shutdown`
- 随后重新加载资源，并发出带 `reason: "reload"` 的 `session_start`，以及带 `"reload"` 原因的 `resources_discover`
- 当前正在运行的命令处理器仍在旧的调用帧中继续执行
- `await ctx.reload()` 之后的代码仍以重载前的版本运行
- `await ctx.reload()` 之后的代码不得假定内存中的旧扩展状态仍然有效
- 处理器返回之后，后续的命令、事件和工具调用都将使用新版本的扩展

为获得可预期的行为，请把重载当作该处理器的终点（`await ctx.reload(); return;`）。

工具运行时使用的是 `ExtensionToolContext` 而非 `ExtensionCommandContext`，因此无法调用 `ctx.reload()`，而智能体运行期间 Pi 也无法重载。若要让 LLM 触发重载，可让工具先记录该请求，再从 `agent_settled` 中运行命令——届时处理器发出的消息会在所有已安定的处理器执行完毕后得到处理：

```typescript
let reloadRequested = false;

pi.registerTool({
  name: "reload_runtime",
  label: "Reload Runtime",
  description: "Reload extensions, skills, prompts, themes, and context files",
  parameters: Type.Object({}),
  async execute() {
    reloadRequested = true;
    return {
      content: [{ type: "text", text: "Reload requested. Pi reloads after this response." }],
      details: {},
      terminate: true,
    };
  },
});

pi.on("agent_settled", () => {
  if (!reloadRequested) return;
  reloadRequested = false;
  pi.sendUserMessage("/reload-runtime", { expandPromptTemplates: true });
});
```

`expandPromptTemplates: true` 会将该文本作为命令分发。若不设置，或通过 `deliverAs` 排队时，该文本会作为普通用户消息送达模型。参见 [reload-runtime.ts](../examples/extensions/reload-runtime.ts)。

<a id="extensionapi-methods"></a>

## ExtensionAPI 方法

### pi.on(event, handler)

订阅事件。返回一个取消订阅函数，且只移除该次注册。事件类型与返回值参见 [事件](#%E4%BA%8B%E4%BB%B6)。

```typescript
const unsubscribe = pi.on("agent_end", async (event) => {
  unsubscribe();
  await updateIntegration(event.messages);
});
```

处理器按扩展加载顺序运行，同一扩展内部再按注册顺序。添加或移除处理器不会影响已经在进行中的分发。

### pi.registerTool(definition)

注册一个可供 LLM 调用的自定义工具。完整细节参见 [自定义工具](#%E8%87%AA%E5%AE%9A%E4%B9%89%E5%B7%A5%E5%85%B7)。

`pi.registerTool()` 在扩展加载期间和启动之后均可调用。你可以在 `session_start`、命令处理器或其他事件处理器内部调用它。新工具会在同一会话中立即刷新，因此无需 `/reload` 就会出现在 `pi.getAllTools()` 中。注册工具即激活它，除非它设置了 `defaultActive: false`，或设置了 `direct`、`model-only` 以外的 [exposure](#%E5%B7%A5%E5%85%B7%E6%9A%B4%E9%9C%B2)。

用 `pi.setActiveTools()` 在运行时启用或禁用工具（包括动态添加的工具）。

用 `promptSnippet` 让自定义工具在默认系统提示词的 `<tools>` 分节中占据一行条目；用 `promptGuidelines` 在工具处于活动状态时，向其 `<rules>` 分节追加该工具专属的要点。

**重要**：`promptGuidelines` 的要点会平铺追加到 `<rules>` 分节，不带工具名前缀。每条准则都必须点名它所指的工具——不要写成 "Use this tool when..."，因为 LLM 无从判断 "this" 指的是哪个工具。应改写成 "Use my_tool when..."。

完整示例参见 [dynamic-tools.ts](../examples/extensions/dynamic-tools.ts)。

```typescript
import { Type } from "typebox";
import { StringEnum } from "@earendil-works/pi-ai";

pi.registerTool({
  name: "my_tool",
  label: "My Tool",
  description: "What this tool does",
  promptSnippet: "Summarize or transform text according to action",
  promptGuidelines: ["Use my_tool when the user asks to summarize previously generated text."],
  parameters: Type.Object({
    action: StringEnum(["list", "add"] as const),
    text: Type.Optional(Type.String()),
  }),

  async execute(toolCallId, params, signal, onUpdate, ctx) {
    // Stream progress; partial results also need details
    onUpdate?.({ content: [{ type: "text", text: "Working..." }], details: { result: "pending" } });

    return {
      content: [{ type: "text", text: "Done" }],
      details: { result: "..." },
    };
  },

  // Optional: Custom rendering
  renderCall(args, theme, context) { ... },
  renderResult(result, options, theme, context) { ... },
});
```

### pi.sendMessage(message, options?)

向会话注入一条自定义消息。自定义消息参与 LLM 上下文。对于不应发送给 LLM 的持久化纯 TUI 内容，请改用 [`pi.appendEntry()`](#pi-appendentry-customtype-data) 搭配 [`pi.registerEntryRenderer()`](#pi-registerentryrenderer-customtype-renderer)。

```typescript
pi.sendMessage({
  customType: "my-extension",
  content: "Message text",
  display: true,
  details: { ... },
}, {
  triggerTurn: true,
  deliverAs: "steer",
});
```

选项：
- `deliverAs`：投递模式：
  - `"steer"`（默认）：在流式输出期间将消息排队，待当前助手回合执行完其工具调用之后、下一次 LLM 调用之前送达
  - `"followUp"`：等待智能体结束。仅在智能体不再有工具调用时才送达
  - `"nextTurn"`：排队到下一次用户提示时。不打断也不触发任何操作
- `triggerTurn: true`：若智能体空闲，立即触发一次 LLM 响应。仅适用于 `"steer"` 和 `"followUp"` 模式（`"nextTurn"` 下忽略）。不设置时，空闲会话只存储该消息而不开启回合
- 流式输出期间设置 `triggerTurn: false`：消息既不会被引导，也不会作为追问排队，而是在当前回合结束后追加

### pi.sendUserMessage(content, options?)

向智能体发送一条用户消息。`sendMessage()` 发送的是自定义消息，与之不同，这里发送的是真实的用户消息，呈现效果与用户亲手输入一样。它会开启或排队一个回合，除非 `input` 处理器接手了该消息，或者（设置 `expandPromptTemplates: true` 时）它执行的是一条扩展命令。

```typescript
// Simple text message
pi.sendUserMessage("What is 2+2?");

// With content array (text + images)
pi.sendUserMessage([
  { type: "text", text: "Describe this image:" },
  { type: "image", data: "...", mimeType: "image/png" },
]);

// During streaming - must specify delivery mode
pi.sendUserMessage("Focus on error handling", { deliverAs: "steer" });
pi.sendUserMessage("And then summarize", { deliverAs: "followUp" });

// Opt in to extension command dispatch and skill/prompt template expansion
pi.sendUserMessage("/review src/index.ts", { expandPromptTemplates: true });
```

选项：
- 智能体正在流式输出时必须提供 `deliverAs`：
  - `"steer"`：将消息排队，待当前助手回合执行完其工具调用后送达
  - `"followUp"`：等待智能体结束所有工具
- `expandPromptTemplates`：分发扩展命令，并展开技能命令与提示词模板。默认为 `false`

不在流式输出时，消息会立即发送并触发一个新回合。流式输出时若未提供 `deliverAs`，消息会被拒绝，Pi 会报告一个扩展错误。

完整示例参见 [send-user-message.ts](../examples/extensions/send-user-message.ts)。

### pi.appendEntry(customType, data?)

持久化扩展数据。自定义条目不参与 LLM 上下文。在交互模式下，若搭配 `pi.registerEntryRenderer()`，它们还可以在对话转录中渲染。

```typescript
pi.appendEntry("my-state", { count: 42 });
pi.appendEntry("status-card", { title: "Indexed files", count: 17 });

// Restore on reload
pi.on("session_start", async (_event, ctx) => {
  for (const entry of ctx.sessionManager.getEntries()) {
    if (entry.type === "custom" && entry.customType === "my-state") {
      // Reconstruct from entry.data
    }
  }
});
```

### pi.appendUsage(record)

记录会话自身消息未涵盖的模型用量，例如运行在独立会话中的子智能体（subagent）。用量条目不参与 LLM 上下文，也不显示在转录中，但页脚的成本与会话统计、以及 `/session` 中按模型细分的统计都会计入它们。`kind` 标明来源，`note` 可选地进一步说明。

```typescript
// After a subagent run, with `message` the child session's final assistant message
pi.appendUsage({
  kind: "subagent",
  provider: message.provider,
  model: message.model,
  usage: message.usage,
  note: "explorer",
});
```

存储格式参见 [UsageEntry](session-format.md#usageentry)。

### pi.setSessionName(name)

设置会话的显示名称（显示在会话选择器中，取代首条消息）。

```typescript
pi.setSessionName("Refactor auth module");
```

### pi.getSessionName()

获取当前会话名称（若已设置）。

```typescript
const name = pi.getSessionName();
if (name) {
  console.log(`Session: ${name}`);
}
```

### pi.setLabel(entryId, label)

设置或清除条目上的标签。标签是用户自定义的标记，用于书签和导航（显示在 `/tree` 选择器中）。

```typescript
// Set a label
pi.setLabel(entryId, "checkpoint-before-refactor");

// Clear a label
pi.setLabel(entryId, undefined);

// Read labels via sessionManager
const label = ctx.sessionManager.getLabel(entryId);
```

标签持久保存在会话中，重启后仍然有效。可用它们标记对话树中的重要节点（回合、检查点）。

### pi.registerCommand(name, options)

注册一个命令。

若多个扩展注册了相同的命令名，Pi 会全部保留，并按加载顺序分配数字调用后缀，例如 `/review:1` 和 `/review:2`。

```typescript
pi.registerCommand("stats", {
  description: "Show session statistics",
  handler: async (args, ctx) => {
    const count = ctx.sessionManager.getEntries().length;
    ctx.ui.notify(`${count} entries`, "info");
  }
});
```

可选：为 `/command ...` 添加参数自动补全。`getArgumentCompletions` 也可以返回 `Promise`：

```typescript
import type { AutocompleteItem } from "@earendil-works/pi-tui";

pi.registerCommand("deploy", {
  description: "Deploy to an environment",
  getArgumentCompletions: (prefix: string): AutocompleteItem[] | null => {
    const envs = ["dev", "staging", "prod"];
    const items = envs.map((e) => ({ value: e, label: e }));
    const filtered = items.filter((i) => i.value.startsWith(prefix));
    return filtered.length > 0 ? filtered : null;
  },
  handler: async (args, ctx) => {
    ctx.ui.notify(`Deploying: ${args}`, "info");
  },
});
```

### pi.getCommands()

获取当前会话中可通过 `prompt` 调用的斜杠命令。包括扩展命令、提示词模板和技能命令。列表的排序与 RPC `get_commands` 一致：扩展在前，然后是模板，最后是技能。技能命令命名为 `skill:<name>`。

```typescript
const commands = pi.getCommands();
const bySource = commands.filter((command) => command.source === "extension");
const userScoped = commands.filter((command) => command.sourceInfo.scope === "user");
```

每个条目的结构如下：

```typescript
{
  name: string; // Invokable command name without the leading slash. May be suffixed like "review:1"
  description?: string;
  source: "extension" | "prompt" | "skill";
  sourceInfo: {
    path: string;
    source: string;
    scope: "user" | "project" | "temporary";
    origin: "package" | "top-level";
    baseDir?: string;
  };
}
```

请将 `sourceInfo` 作为判定来源的权威字段。不要通过命令名或临时的路径解析来推断归属。

内置交互命令（如 `/model` 和 `/settings`）不包含在其中。它们只在交互模式下被处理，通过 `prompt` 发送也不会执行。

### pi.registerMessageRenderer(customType, renderer)

为带有你的 `customType` 的自定义消息注册自定义 TUI 渲染器。自定义消息通过 `pi.sendMessage()` 创建，参与 LLM 上下文。参见 [自定义 UI](#%E8%87%AA%E5%AE%9A%E4%B9%89-ui)。

### pi.registerMarkdownTransformer(transformer, options?)

注册一个 Markdown 转换器，在 Pi 于交互模式中渲染之前对 Markdown 进行处理。转换器按扩展加载顺序运行，每个转换器接收上一个转换器返回的 Markdown。整条链执行完毕后，Pi 用内置渲染器渲染转换后的内容。

默认情况下，转换器作用于普通用户文本、助手文本和思考分块。`options.messageTypes` 列出它改而作用的各作用面（surface）：

| `messageType` | 作用面 |
|---------------|---------|
| `"user"`、`"assistant"`、`"assistant-thinking"` | 转录消息（默认） |
| `"custom"` | 来自 `pi.sendMessage()` 且未注册消息渲染器的自定义消息，以及展开后的技能分块（其内容，不含 Pi 的头部） |
| `"summary"` | 展开后的分支摘要与压缩摘要（摘要本身，不含 Pi 的头部） |
| `"changelog"` | Pi 的更新日志（启动时的 "What's New" 与 `/changelog`）、启动时的 "Extension Updates"（扩展更新）提示，以及 "Update Available"（有可用更新）提示的发布说明 |

转换器接收 Markdown 字符串和一个包含以下字段的上下文：

- `messageType`——上表所列作用面之一
- `isStreaming`——部分助手更新时为 `true`，否则为 `false`
- `availableWidth`——可用于转换后 Markdown 内容的精确终端列数
- `messageId`、`timestamp`——从持久化的会话条目渲染时的会话条目 ID 与 ISO 时间戳；对实时消息和提示为 `undefined`

返回转换后的 Markdown：

```typescript
pi.registerMarkdownTransformer((markdown, { messageType, isStreaming }) => {
  if (isStreaming || messageType === "assistant-thinking") return markdown;
  return markdown.replaceAll("-->", "→");
});

// Show :warning: shortcodes in changelogs as a symbol.
pi.registerMarkdownTransformer((markdown) => markdown.replaceAll(":warning:", "⚠"), {
  messageTypes: ["changelog"],
});
```

若某个转换器抛出异常，Pi 会保留到目前为止已生成的 Markdown，并继续执行下一个转换器。该钩子只影响显示：原始消息在会话和模型上下文中保持不变。它会在新消息、助手流式更新、恢复的会话消息以及终端宽度变化时运行，因此转换器应保持同步且开销低廉。每个扩展只有一个转换器；再次注册会替换它。

### pi.registerEntryRenderer(customType, renderer)

为带有你的 `customType` 的自定义条目注册自定义 TUI 渲染器。自定义条目通过 `pi.appendEntry()` 创建，不参与 LLM 上下文。

```typescript
import { Box, Text } from "@earendil-works/pi-tui";

pi.registerEntryRenderer("status-card", (entry, { expanded }, theme) => {
  const data = entry.data as { title: string; count: number };
  const box = new Box(1, 1, (text) => theme.bg("customMessageBg", text));
  box.addChild(new Text(`${theme.bold(data.title)}: ${data.count}`));
  if (expanded) {
    box.addChild(new Text(theme.fg("dim", JSON.stringify(data, null, 2))));
  }
  return box;
});

pi.appendEntry("status-card", { title: "Indexed files", count: 17 });
```

### pi.registerShortcut(shortcut, options)

注册一个快捷键。快捷键格式与内置按键绑定参见 [keybindings.md](keybindings.md)。

```typescript
pi.registerShortcut("ctrl+shift+p", {
  description: "Toggle plan mode",
  handler: async (ctx) => {
    ctx.ui.notify("Toggled!");
  },
});
```

### pi.registerFlag(name, options)

注册一个 CLI 标志。

```typescript
pi.registerFlag("plan", {
  description: "Start in plan mode",
  type: "boolean",
  default: false,
});

// Check the value after loading; in the factory, getFlag() returns the default
pi.on("session_start", () => {
  if (pi.getFlag("plan")) {
    // Plan mode enabled
  }
});
```

### pi.exec(command, args, options?)

不经 shell 直接执行命令。

```typescript
const result = await pi.exec("git", ["status"], { signal, timeout: 5000 });
// result.stdout, result.stderr, result.code, result.killed, result.truncated
```

选项：`signal` 与 `timeout` 用于终止命令，`cwd` 设定工作目录，`maxBuffer` 限制 stdout 与 stderr 的合计大小（默认 256 MiB）。当输出超过 `maxBuffer` 时，pi 会终止命令，返回截至上限的输出，并带有 `truncated: true`、`killed: true` 和非零的 `code`。只要 pi 主动终止了命令，`killed` 就为 true：无论是超时、中止还是 `maxBuffer`。忽略 SIGTERM 的命令会在 5 秒后收到 SIGKILL。被信号终止的命令——无论是 pi 所为还是其他原因——会像 shell 一样以 128 + 信号编号作为 `code` 上报：SIGTERM 为 143，SIGKILL 为 137。

### pi.getActiveTools() / pi.getAllTools() / pi.setActiveTools(names)

管理活动工具。对内置工具和动态注册的工具都适用。`pi.getActiveTools()` 以 `string[]` 返回活动工具的名称；`pi.getAllTools()` 返回所有已配置工具的元数据。

```typescript
const active = pi.getActiveTools(); // ["read", "bash", ...]
const all = pi.getAllTools();
// all = [{
//   name: "read",
//   description: "Read file contents...",
//   parameters: ...,
//   promptGuidelines: ["Use read to examine files instead of cat or sed."],
//   exposure: "direct",
//   sourceInfo: { path: "builtin:read", source: "builtin", scope: "temporary", origin: "top-level" }
// }, ...]
// Tools shipped with Pi: core tools and tools from built-in extensions such as builtin:mcp
const shippedTools = all.filter((t) => t.sourceInfo.source === "builtin");
// Tools from installed or local extensions
const extensionTools = all.filter((t) => t.sourceInfo.source !== "builtin" && t.sourceInfo.source !== "sdk");
pi.setActiveTools([...new Set([...active, "my_custom_tool"])]); // Keep current tools and enable my_custom_tool
pi.setActiveTools(["read", "bash"]); // Only read and bash
```

`pi.getAllTools()` 返回 `name`、`description`、`parameters`、`promptGuidelines`、`exposure`、`sourceInfo`，以及（若已设置）`outputSchema`、`namespace`、`annotations` 和 `reachesTools`。

常见的 `sourceInfo` 取值：
- `source: "builtin"`：Pi 自带的工具，包括核心工具（`path: "builtin:<tool>"`）和内置扩展（如 `builtin:mcp`）注册的工具（`path: "builtin:<extension>"`）
- `source: "sdk"`：通过 `createAgentSession({ customTools })` 传入的工具
- 扩展注册的工具，则为扩展来源元数据

`pi.setActiveTools()` 会忽略未知的工具和 `hidden` 工具。`codemode` 或 `deferred` exposure 的工具无论是否处于活动状态，始终可以从 codemode 脚本调用。

### pi.registerPendingNamespace(namespace, ready) / pi.getPendingNamespaces()

声明一个[命名空间](#%E5%B7%A5%E5%85%B7%E6%9A%B4%E9%9C%B2)，其工具尚未就绪、仍在陆续注册，例如仍在启动中的服务器所带的工具。工具必须命名为 `<namespace.name>__<tool>`。在 `ready` 落定（settle）之前，该命名空间处于待定（pending）状态：`ready` 兑现即表示工具已注册完毕；拒绝则说明工具为何不会到来。再次声明同名命名空间会替换先前的声明。`pi.getPendingNamespaces()` 以 `{ namespace, ready }` 的形式返回待定的命名空间。

```typescript
const lab = { name: "lab", description: "Lab tools" };
const ready = startServer().then((tools) => {
  for (const tool of tools) pi.registerTool({ ...tool, name: `lab__${tool.name}`, exposure: "codemode", namespace: lab });
});
pi.registerPendingNamespace(lab, ready);
```

当待定命名空间还没有任何工具时，`codemode` 分节会将其标记为 `connecting`。脚本可以在工具注册完成前就调用它们（`tools.lab__run(...)`、`tools.lab.run(...)`、`tools.Lab.Run(...)`）：调用会显示为正在运行，并等待命名空间脱离待定状态（最多等待一分钟），然后运行同名工具，或该命名空间中名称仅大小写与标点不同的那个工具。否则调用失败，并说明原因：命名空间已失败（即拒绝时的消息）、仍在连接中，还是没有这个工具。`api()`、`searchTools()`、`describeTool()` 和 `describeNamespace()` 对其所指名的待定命名空间以同样的方式等待；跨命名空间的搜索则立即返回，并把仍在连接中的命名空间列出来。MCP 扩展在其服务器连接期间（尚未注册任何工具）会把每个带有 `codemode` 或 `deferred` 工具的服务器声明为待定。

### pi.setModel(model)

为当前会话设置模型。变更会记录进会话历史，恢复该会话时也会还原，但不会改变新会话所用的已配置 `defaultProvider` 或 `defaultModel`。若该模型的提供商尚未配置身份验证，则返回 `false`。自定义模型的配置参见 [models.md](models.md)。

```typescript
const model = ctx.modelRegistry.find("anthropic", "claude-sonnet-4-5");
if (model) {
  const success = await pi.setModel(model);
  if (!success) {
    ctx.ui.notify("No API key for this model", "error");
  }
}
```

### pi.getThinkingLevel() / pi.setThinkingLevel(level)

获取当前思考级别。级别会被限制在模型能力范围内（不支持推理的模型始终为 "off"）。变更会发出 `thinking_level_select` 事件。

`pi.setThinkingLevel()` 修改当前会话的思考级别。变更会记录进会话历史，恢复该会话时也会还原，但不会改变新会话所用的已配置默认值。

```typescript
const current = pi.getThinkingLevel();  // "off" | "minimal" | "low" | "medium" | "high" | "xhigh" | "max"
pi.setThinkingLevel("high");
```

### pi.events

供扩展之间通信的共享事件总线（event bus）：

```typescript
pi.events.on("my:event", (data) => { ... });
pi.events.emit("my:event", { ... });
```

### pi.registerProvider(name, config)

动态注册或覆盖模型提供商（provider），适用于代理、自定义端点或团队级的模型配置。

在扩展工厂函数中进行的调用会先入队，待运行器（runner）初始化完成后统一应用；此后的调用——例如用户完成设置流程后由命令处理器发起的调用——则立即生效，无需 `/reload`。

动态提供商可以实现 `refreshModels`。Pi 会在模型刷新期间调用它，通过提供商同步发布返回的列表，并传入标准的凭据、已存目录、网络与信号上下文。是否通过带 generation 校验（generation-checked）的 `context.publish({ persist: entry })` 持久化目录元数据，由扩展自行决定；llama.cpp 这类实时服务器可以在不持久化的情况下直接返回模型。

`context.signal` 始终是具体的信号（signal），提供商回调必须把它传给阻塞式 I/O。公开的 `ModelRuntime.refresh()` 与 `ModelRegistry.refresh()` 调用接受可选的信号，省略时不设上限，超时时限由扩展和应用自行决定。即便提供商忽略该信号，取消操作也能让调用方停止等待；但要真正停止底层工作，仍需提供商配合。

需要原生提供商鉴权、过滤、刷新或流式行为的扩展，可以注册来自 `@earendil-works/pi-ai` 的完整 `Provider`。该提供商将成为组合的基座，`models.json` 的覆盖仍然在其之上生效。

```typescript
import { createProvider, openAICompletionsApi } from "@earendil-works/pi-ai/compat";

const provider = createProvider({
  id: "local-server",
  name: "Local Server",
  baseUrl: "http://localhost:9931/v1",
  auth: {
    apiKey: {
      name: "Local server setup",
      async login(interaction) {
        return {
          type: "api_key",
          key: await interaction.prompt({ type: "secret", message: "API key" }),
        };
      },
      async resolve({ credential }) {
        return credential?.key
          ? { auth: { apiKey: credential.key }, source: "stored API key" }
          : undefined;
      },
    },
  },
  models: [],
  api: openAICompletionsApi(),
});

pi.registerProvider(provider);

// Register a new provider with custom models
pi.registerProvider("my-proxy", {
  name: "My Proxy",
  baseUrl: "https://proxy.example.com",
  apiKey: "$PROXY_API_KEY",  // env var reference
  api: "anthropic-messages",
  models: [
    {
      id: "claude-sonnet-4-20250514",
      name: "Claude 4 Sonnet (proxy)",
      reasoning: false,
      input: ["text", "image"],
      cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
      contextWindow: 200000,
      maxTokens: 16384
    }
  ]
});

// Register a live llama.cpp catalog without persisting discovered models
pi.registerProvider("llama.cpp", {
  baseUrl: "http://localhost:9931/v1",
  apiKey: "local",
  api: "openai-completions",
  async refreshModels({ signal }) {
    const response = await fetch("http://localhost:9931/v1/models", { signal });
    const { data } = (await response.json()) as { data: Array<{ id: string }> };
    return data.map(({ id }) => ({
      id,
      name: id,
      reasoning: false,
      input: ["text"],
      cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
      contextWindow: 128000,
      maxTokens: 16384
    }));
  }
});

// Override baseUrl for an existing provider (keeps all models)
pi.registerProvider("anthropic", {
  baseUrl: "https://proxy.example.com"
});

// Register provider with OAuth support for /login
pi.registerProvider("corporate-ai", {
  baseUrl: "https://ai.corp.com",
  api: "openai-responses",
  models: [...],
  oauth: {
    name: "Corporate AI (SSO)",
    async login(callbacks) {
      // Custom OAuth flow
      callbacks.onAuth({ url: "https://sso.corp.com/..." });
      const code = await callbacks.onPrompt({ message: "Enter code:" });
      return { refresh: code, access: code, expires: Date.now() + 3600000 };
    },
    async refreshToken(credentials, signal) {
      signal.throwIfAborted();
      // Refresh logic
      return credentials;
    },
    getApiKey(credentials) {
      return credentials.access;
    }
  }
});
```

对象形式接受完整的 pi-ai `Provider`，包括原生的 `auth`、`getModels`、`refreshModels`、`filterModels`、`stream` 与 `streamSimple` 行为。

**旧版配置项**：

- `name`：提供商在 `/login` 等界面中的显示名称。
- `baseUrl`：API 端点 URL。每个定义的模型都需要一个，可来自模型定义或提供商。
- `apiKey`：API 密钥字面量、环境变量插值（`$ENV_VAR` 或 `${ENV_VAR}`）或以 `!command` 开头的命令。可选：缺省时用户可通过 `/login` 存储密钥。`$$` 转义 `$`，`$!` 转义字面量 `!` 而不触发命令执行。
- `api`：API 类型，如 `"anthropic-messages"`、`"openai-completions"`、`"openai-responses"` 等。
- `headers`：随请求携带的自定义请求头。
- `authHeader`：若为 true，自动添加 `Authorization: Bearer` 请求头。
- `models`：模型定义数组。若提供，将替换该提供商现有的全部模型。模型定义可设置 `baseUrl`，为该模型覆盖提供商端点。
- `refreshModels`：异步动态发现回调，其返回的模型会替换扩展提供的模型。`context.stored` 包含已持久化的提供商快照；只有当更新后的目录数据需要持久化时，才使用带 generation 校验的 `context.publish({ persist: entry })`。使用 `persist: null` 可删除该快照。
- `oauth`：用于支持 `/login` 的 OAuth 提供商配置。提供后，该提供商将出现在登录菜单中。
- `streamSimple`：面向非标准 API 的自定义流式实现。

高级主题（自定义流式 API、OAuth 细节、模型定义参考）参见 [custom-provider.md](custom-provider.md)。

### pi.unregisterProvider(name)

注销先前注册的提供商及其模型；被该提供商覆盖的内置模型会恢复原状。若该提供商未曾注册，则无任何效果。

与 `registerProvider` 一样，在初始加载阶段之后调用时立即生效，无需 `/reload`。

```typescript
pi.registerCommand("my-setup-teardown", {
  description: "Remove the custom proxy provider",
  handler: async (_args, _ctx) => {
    pi.unregisterProvider("my-proxy");
  },
});
```

### pi.registerVirtualModel(model) / pi.unregisterVirtualModel(provider, id)

注册一个可供选择的目录条目，把每个请求路由到某个物理模型。`ctx.model` 与会话的模型选择使用的是虚拟模型（virtual model）的名称；助手消息记录的则是路由器所选的物理模型和思考级别。再次注册相同的提供商与 ID 会替换该虚拟模型。参见 [虚拟模型](virtual-models.md)。

### pi.registerMcpServer(name, config) / pi.unregisterMcpServer(name) / pi.getMcpServers()

为当前会话注册一个 MCP 服务器。参见 [MCP 服务器](#mcp-%E6%9C%8D%E5%8A%A1%E5%99%A8)。

### pi.registerToolRenderer(resolver)

为任意工具的调用选择绘制方式，包括尚未注册的工具，例如恢复的会话中其服务器尚未连接的 MCP 工具。解析器会收到工具名和 `next()`；`next()` 返回其余解析器（按扩展加载顺序）乃至已注册工具本会采用的渲染器，因此 `next() ?? mine` 只做兜底补位。

```typescript
pi.registerToolRenderer((toolName, next) => {
  if (!toolName.startsWith("mcp__")) return next();
  return next() ?? { renderCall: (args, theme) => new Text(theme.fg("toolTitle", toolName), 0, 0) };
});
```

### pi.getSettings()

返回生效设置的一份副本，其中全局设置与项目设置已合并，各项覆盖也已应用。

<a id="persist-state"></a>

## 状态管理

带有状态的扩展应把状态存储在工具结果的 `details` 中，以获得正确的分支（branch）支持：

```typescript
export default function (pi: ExtensionAPI) {
  let items: string[] = [];

  // Reconstruct state from the active branch
  const reconstruct = (ctx: ExtensionContext) => {
    items = [];
    for (const entry of ctx.sessionManager.getBranch()) {
      if (entry.type === "message" && entry.message.role === "toolResult") {
        if (entry.message.toolName === "my_tool") {
          items = (entry.message.details as { items?: string[] } | undefined)?.items ?? [];
        }
      }
    }
  };
  pi.on("session_start", async (_event, ctx) => reconstruct(ctx));
  pi.on("session_tree", async (_event, ctx) => reconstruct(ctx)); // /tree changes the branch

  pi.registerTool({
    name: "my_tool",
    // ...
    async execute(toolCallId, params, signal, onUpdate, ctx) {
      items.push("new item");
      return {
        content: [{ type: "text", text: "Added" }],
        details: { items: [...items] },  // Store for reconstruction
      };
    },
  });
}
```

请从 `getBranch()` 重建，而不是从每个条目重建：被弃置的分支代表的是另一段历史。不应送达模型的持久数据请改用 [`pi.appendEntry()`](#pi-appendentry-customtype-data)。

<a id="register-tools"></a>

## 自定义工具

通过 `pi.registerTool()` 注册可供 LLM 调用的工具。工具会出现在系统提示词中，并支持自定义渲染。

用 `promptSnippet` 让工具在默认系统提示词的 `<tools>` 分节中占据一条简短的单行条目。若省略该字段，自定义工具就不会出现在该分节中。

用 `promptGuidelines` 向默认系统提示词的 `<rules>` 分节追加该工具专属的要点。这些要点只在工具处于活动状态时才会包含在内（例如在 `pi.setActiveTools([...])` 之后）。

**重要**：`promptGuidelines` 的要点会平铺追加到 `<rules>` 分节，不带工具名前缀，也不做分组。每条准则都必须点名它所指的工具——不要写成 "Use this tool when..."，因为 LLM 无从判断 "this" 指的是哪个工具。应改写成 "Use my_tool when..."。

如果你的自定义工具会修改文件，请使用 `withFileMutationQueue()`，让它与内置 `edit` 和 `write` 一样进入同一个按文件划分的队列。这一点很重要，因为工具调用默认并行执行。没有这个队列时，两个工具可能读到同样的旧文件内容、各自算出不同的更新，最后落盘的那次写入会覆盖另一次。

一个失败示例：你的自定义工具在编辑 `foo.ts`，而内置 `edit` 在同一个助手回合中也修改了 `foo.ts`。如果你的工具不进入队列，两者可能都读到原始的 `foo.ts`、各自应用自己的修改，其中一份修改就此丢失。

传给 `withFileMutationQueue()` 的应是真实的目标文件路径，而不是原始的用户参数。先把它解析为绝对路径，相对于 `ctx.cwd` 或你工具的工作目录。对已存在的文件，该辅助函数会通过 `realpath()` 做规范化，因此同一文件的符号链接别名共享同一个队列。对新文件，则回退到解析出的绝对路径，因为此时还没有可供 `realpath()` 的对象。

应把整个修改窗口都排在那个目标路径的队列上。这包括读取—修改—写入的全部逻辑，而不只是最后一次写入。

```typescript
import { withFileMutationQueue } from "@earendil-works/pi-coding-agent";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

async execute(_toolCallId, params, _signal, _onUpdate, ctx) {
  const absolutePath = resolve(ctx.cwd, params.path);

  return withFileMutationQueue(absolutePath, async () => {
    await mkdir(dirname(absolutePath), { recursive: true });
    const current = await readFile(absolutePath, "utf8");
    const next = current.replace(params.oldText, params.newText);
    await writeFile(absolutePath, next, "utf8");

    return {
      content: [{ type: "text", text: `Updated ${params.path}` }],
      details: {},
    };
  });
}
```

### 工具定义

```typescript
import { type Static, Type } from "typebox";
import { StringEnum } from "@earendil-works/pi-ai";

const myToolSchema = Type.Object({
  action: StringEnum(["list", "add"] as const),
  text: Type.Optional(Type.String()),
});

pi.registerTool({
  name: "my_tool",
  label: "My Tool",
  description: "What this tool does (shown to LLM)",
  promptSnippet: "List or add items in the project todo list",
  promptGuidelines: [
    "Use my_tool for todo planning instead of direct file edits when the user asks for a task list."
  ],
  parameters: myToolSchema,
  prepareArguments(args) {
    // Fold a legacy `oldAction` field into `action`. Schema validation still runs afterwards.
    const input = (args ?? {}) as { action?: unknown; oldAction?: unknown };
    if (input.action === undefined && input.oldAction !== undefined) {
      return { ...input, action: input.oldAction } as Static<typeof myToolSchema>;
    }
    return args as Static<typeof myToolSchema>;
  },

  async execute(toolCallId, params, signal, onUpdate, ctx) {
    // Check for cancellation
    if (signal?.aborted) {
      return { content: [{ type: "text", text: "Cancelled" }], details: {} };
    }

    // Stream progress updates; partial results also need details
    onUpdate?.({
      content: [{ type: "text", text: "Working..." }],
      details: {},
    });

    // Run commands via pi.exec (captured from extension closure)
    const result = await pi.exec("some-command", [], { signal });

    // Return result
    return {
      content: [{ type: "text", text: "Done" }],  // Sent to LLM
      details: { data: result },                   // For rendering & state
      // usage: nestedModelResponse.usage,          // Optional nested LLM usage
      // Optional: stop after this tool batch when every finalized tool result
      // in the batch also returns terminate: true.
      terminate: true,
    };
  },

  // Optional: Custom rendering
  renderCall(args, theme, context) { ... },
  renderResult(result, options, theme, context) { ... },
});
```

**结果字段**：每个结果——包括传给 `onUpdate` 的部分结果——都必须带有面向模型的 `content` 和一个 `details` 值。没有可存储的内容时使用 `details: undefined`；`details` 的类型在该工具的所有结果中必须一致。

**用量统计**：如果工具发起了嵌套 LLM 调用，请把它们的 `Usage` 合计后作为 `usage` 返回。Pi 会把它持久化在工具结果上，并计入页脚、`/session` 和 RPC 会话总量。`tool_result` 处理器可以检查或替换这个值。

**错误信号**：要把一次工具执行标记为失败，可以从 `execute` 抛出错误，或返回一个带 `isError: true` 的结果。两种方式都会向 LLM 报告错误结果；返回结果的方式还会保留 `details` 和 `structuredContent`，供渲染与脚本使用。其余返回值都不会置位错误标志。

**提前终止**：从 `execute()` 返回 `terminate: true`，提示当前工具批次结束后应跳过自动的追问（follow-up）LLM 调用。只有当该批次中每个已定稿的工具结果都在终止时，它才会生效。最小示例参见 [examples/extensions/structured-output.ts](../examples/extensions/structured-output.ts)——智能体在最后一次结构化输出工具调用后结束。

```typescript
// Correct: throw to signal an error
async execute(toolCallId, params) {
  if (!isValid(params.input)) {
    throw new Error(`Invalid input: ${params.input}`);
  }
  return { content: [{ type: "text", text: "OK" }], details: {} };
}
```

**字符串枚举**：优先使用 `@earendil-works/pi-ai` 的 `StringEnum`。它生成的普通 `enum` 模式所有提供商都能接受。

**结构化输出**：当结果是数据时，声明 `outputSchema` 并返回与之匹配的 `structuredContent`。模型仍会收到 `content`；codemode 脚本等程序化调用者收到的则是 `structuredContent` 而非文本。没有 `outputSchema` 的工具传给脚本的是其文本内容。要上报仍携带数据的失败，请返回带 `isError: true` 的结果而不是抛异常：模型看到的是错误，脚本仍会收到 `structuredContent`。

**执行模式**：同一条助手消息中的工具调用默认并行运行。当某个工具不能与其他调用并发执行时——例如它共享可变的内存状态——请设置 `executionMode: "sequential"`。

**其他定义字段**：

| 字段 | 用途 |
|---|---|
| `defaultActive` | 设为 `false` 可将工具注册为未激活；`--tools`、`defaultTools` 设置或 `pi.setActiveTools()` 会激活它 |
| `exposure`、`namespace`、`annotations`、`reachesTools`、`prepareLoadout`、`directCallError` | 控制模型和其他工具如何触达该工具；参见 [工具暴露](#%E5%B7%A5%E5%85%B7%E6%9A%B4%E9%9C%B2) |
| `renderShell`、`renderCall`、`renderResult` | 自定义渲染；参见 [自定义渲染](#%E8%87%AA%E5%AE%9A%E4%B9%89%E6%B8%B2%E6%9F%93) |
| `constrainedSampling` | 针对工具参数的可选提供商侧约束采样（constrained sampling）请求 |

如果在注册前先把工具定义赋给一个变量，请使用 `defineTool()` 以保留参数类型推断。

**参数准备**：`prepareArguments(args)` 是可选的。如果定义了它，它会在模式校验之前、`execute()` 之前运行。当 Pi 恢复一个旧会话、而其中存储的工具调用参数已不再匹配当前模式时，可以用它来模拟旧版已接受的输入形状。返回你希望对照 `parameters` 校验的对象。公开模式要保持严格。不要为了让旧的已恢复会话仍能工作而往 `parameters` 里添加已弃用的兼容字段。

示例：旧会话里可能包含一个 `edit` 工具调用，其 `oldText` 和 `newText` 位于顶层，而当前模式只接受 `edits: [{ oldText, newText }]`。

```typescript
const editSchema = Type.Object({
  path: Type.String(),
  edits: Type.Array(
    Type.Object({
      oldText: Type.String(),
      newText: Type.String(),
    }),
  ),
});
type EditInput = Static<typeof editSchema>;

pi.registerTool({
  name: "edit",
  label: "Edit",
  description: "Edit a single file using exact text replacement",
  parameters: editSchema,
  prepareArguments(args) {
    const input = (args ?? {}) as Partial<EditInput> & { oldText?: unknown; newText?: unknown };
    if (typeof input.oldText !== "string" || typeof input.newText !== "string") {
      return args as EditInput; // validation reports anything still invalid
    }

    const { oldText, newText, ...rest } = input;
    return { ...rest, edits: [...(input.edits ?? []), { oldText, newText }] } as EditInput;
  },
  async execute(toolCallId, params, signal, onUpdate, ctx) {
    // params now matches the current schema
    return {
      content: [{ type: "text", text: `Applying ${params.edits.length} edit block(s)` }],
      details: {},
    };
  },
});
```

### 覆盖内置工具

扩展可以通过注册同名工具来覆盖内置工具（`read`、`bash`、`powershell`、`edit`、`write`、`grep`、`find`、`ls`）。扩展工具会替换内置工具，且不会给出警告。

```bash
# Extension's read tool replaces built-in read
pi -e ./tool-override.ts
```

另一种做法是使用 `--no-builtin-tools` 启动，不加载任何内置工具，同时保留扩展工具：

```bash
# No built-in tools, only extension tools
pi --no-builtin-tools -e ./my-extension.ts
```

完整示例参见 [examples/extensions/tool-override.ts](../examples/extensions/tool-override.ts)——它用日志记录和访问控制覆盖了 `read`。

**渲染**：内置渲染器的继承按槽位逐一解析。执行覆盖与渲染覆盖相互独立。如果你的覆盖版本省略了 `renderCall`，就使用内置的 `renderCall`；省略了 `renderResult`，就使用内置的 `renderResult`；两者都省略，则自动使用内置渲染器（语法高亮、diff 等）。这样你可以为日志记录或访问控制包装内置工具，而无需重写 UI。

**提示词元数据**：`promptSnippet` 和 `promptGuidelines` 不会从内置工具继承。如果你的覆盖版本要保留这些提示词指引，请在覆盖版本上显式定义。

**你的实现必须与确切的结果形状完全一致**，包括 `details` 的类型。UI 和会话逻辑依赖这些形状来做渲染和状态跟踪。

内置工具实现：

- [read.ts](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/src/core/tools/read.ts) - `ReadToolDetails`
- [bash.ts](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/src/core/tools/bash.ts) - `BashToolDetails`
- [powershell.ts](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/src/core/tools/powershell.ts) - `PowerShellToolDetails`
- [edit.ts](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/src/core/tools/edit.ts)
- [write.ts](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/src/core/tools/write.ts)
- [grep.ts](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/src/core/tools/grep.ts) - `GrepToolDetails`
- [find.ts](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/src/core/tools/find.ts) - `FindToolDetails`
- [ls.ts](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/src/core/tools/ls.ts) - `LsToolDetails`

### 远程执行

内置工具支持可插拔的操作（operations），用于把工作委托给远程系统（SSH、容器等）：

```typescript
import { createReadTool, type ReadOperations } from "@earendil-works/pi-coding-agent";

const localRead = createReadTool(cwd);

// Register, checking the remote configuration at execution time
pi.registerTool({
  ...localRead,
  async execute(id, params, signal, onUpdate, _ctx) {
    const ssh = getSshConfig();
    if (ssh) {
      const operations: ReadOperations = {
        readFile: (path) => sshReadBuffer(ssh, path), // must resolve to a Buffer
        access: (path) => sshExec(ssh, `test -r ${path}`).then(() => {}),
      };
      return createReadTool(cwd, { operations }).execute(id, params, signal, onUpdate);
    }
    return localRead.execute(id, params, signal, onUpdate);
  },
});
```

`ReadOperations.createReadStream` 是可选的。当它以异步可迭代的分块形式返回文件（Node 的 `Readable` 即可）时，`read` 在内存中只保留它要展示的那些行，因此可以用 `offset`/`limit` 读取大文件；没有它时，`read` 会通过 `readFile` 加载整个文件。

文件工具会先按原样使用给定的路径。当这个路径什么都指不到时，`read`、`edit`、`ls`、`grep` 和 `find` 会尝试那些模型经常写错的拼法（macOS 截图文件名中的 U+202F 写成普通空格、U+00A0 或 U+3000 写成普通空格、分解重音符号、弯引号）；`write` 永远不会这样做。使用自定义 operations 时，它们通过 `exists` 返回 `false`（`ls`、`find`），或通过 `access`（`read`、`edit`）与 `isDirectory`（`grep`）以 `code` 为 `ENOENT` 的错误拒绝，来得知某个路径什么都指不到；其他任何拒绝（包括 `ENOTDIR`）都会终止这次查找，并按当时所用的拼法上报。没有自定义 operations 时，这些工具通过 `lstat` 在本地查找，因此按原样拼写就能命中的文件夹或悬空链接同样会直接胜出。上文中的 `test -r` 对缺失文件和不可读文件都会失败，所以它的读取不会尝试其他拼法。

`create*ToolDefinition()` 工厂函数（如 `createReadToolDefinition()`）返回完整的工具定义——包括内置的提示词条目和准则——可服务于同样的目的。渲染无需复制：以内置名称注册的工具，对其省略的每个槽位都会继承内置渲染器（参见 [覆盖内置工具](#%E8%A6%86%E7%9B%96%E5%86%85%E7%BD%AE%E5%B7%A5%E5%85%B7)）。

**Operations 接口**：`ReadOperations`、`WriteOperations`、`EditOperations`、`BashOperations`、`PowerShellOperations`、`LsOperations`、`GrepOperations`、`FindOperations`

`GrepOperations` 只覆盖目录检查：grep 始终运行本地的 `rg`。要搜索远程系统，请改为覆盖 grep 的 `execute()`，就像 [Gondolin 示例](../examples/extensions/gondolin/index.ts)那样。

对于 `user_bash`，扩展可以通过 `createLocalBashOperations()`（或 `createLocalPowerShellOperations()`）复用 Pi 的本地 shell 后端，而不必重新实现本地进程派生、shell 解析和进程树终止。

`bash` 和 `powershell` 工具还支持一个 spawn 钩子，用于在执行前调整命令、cwd 或环境变量：

```typescript
import { createBashTool } from "@earendil-works/pi-coding-agent";

const bashTool = createBashTool(cwd, {
  spawnHook: ({ command, cwd, env }) => ({
    command: `source ~/.profile\n${command}`,
    cwd: `/mnt/sandbox${cwd}`,
    env: { ...env, CI: "1" },
  }),
});
```

`createBashTool()` 和 `createPowerShellTool()` 通过 `PI_SESSION_ID`、`PI_SESSION_FILE`、`PI_PROVIDER`、`PI_MODEL` 和 `PI_REASONING_LEVEL` 把当前会话暴露给命令。注入发生在 `spawnHook` 之前，因此钩子会在 `env` 中收到这些值，并在按上文方式展开现有环境时保留它们。设置 `exposeSessionEnvironment: false` 可将其禁用：

```typescript
const bashTool = createBashTool(cwd, {
  exposeSessionEnvironment: false,
});
```

变量语义参见 [Shell 工具的会话环境](environment-variables.md#shell-%E5%B7%A5%E5%85%B7%E7%9A%84%E4%BC%9A%E8%AF%9D%E7%8E%AF%E5%A2%83)。带 `--ssh` 标志的完整 SSH 示例参见 [examples/extensions/ssh.ts](../examples/extensions/ssh.ts)。

### 输出截断

**工具必须截断其输出**，以免撑爆 LLM 上下文。过大的输出会导致：

- 上下文溢出错误（提示词过长）
- 压缩（compaction）失败
- 模型性能下降

内置上限是 **50KB**（约 1 万 token）和 **2000 行**，以先达到者为准。请使用导出的截断实用函数：

```typescript
import {
  truncateHead,      // Keep first N lines/bytes (good for file reads, search results)
  truncateTail,      // Keep last N lines/bytes (good for logs, command output)
  truncateLine,      // Truncate a single line to a character count; returns { text, wasTruncated }
  formatSize,        // Human-readable size (e.g., "50KB", "1.5MB")
  DEFAULT_MAX_BYTES, // 50KB
  DEFAULT_MAX_LINES, // 2000
} from "@earendil-works/pi-coding-agent";

async execute(toolCallId, params, signal, onUpdate, ctx) {
  const output = await runCommand();

  // Apply truncation
  const truncation = truncateHead(output, {
    maxLines: DEFAULT_MAX_LINES,
    maxBytes: DEFAULT_MAX_BYTES,
  });

  let result = truncation.content;

  if (truncation.truncated) {
    // Write full output to temp file
    const tempFile = writeTempFile(output);

    // Inform the LLM where to find complete output
    result += `\n\n[Output truncated: ${truncation.outputLines} of ${truncation.totalLines} lines`;
    result += ` (${formatSize(truncation.outputBytes)} of ${formatSize(truncation.totalBytes)}).`;
    result += ` Full output saved to: ${tempFile}]`;
  }

  return { content: [{ type: "text", text: result }], details: { truncation } };
}
```

**要点**：

- 开头重要的内容（搜索结果、文件读取）用 `truncateHead`
- 结尾重要的内容（日志、命令输出）用 `truncateTail`
- 输出被截断时，务必告知 LLM，并说明去哪里获取完整版本
- 在工具的描述中写明截断限制

完整示例参见 [examples/extensions/truncated-tool.ts](../examples/extensions/truncated-tool.ts)——它以正确的截断方式包装了 `rg`（ripgrep）。

### 多个工具

一个扩展可以注册多个工具并共享状态：

```typescript
export default function (pi: ExtensionAPI) {
  let connection = null;

  pi.registerTool({ name: "db_connect", ... });
  pi.registerTool({ name: "db_query", ... });
  pi.registerTool({ name: "db_close", ... });

  pi.on("session_shutdown", async () => {
    connection?.close();
  });
}
```

<a id="tool-rendering"></a>

### 自定义渲染

工具可以提供 `renderCall` 和 `renderResult` 来实现自定义 TUI 显示。完整的组件 API 参见 [tui.md](tui.md)，工具行的组装方式参见 [tool-execution.ts](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/src/modes/interactive/components/tool-execution.ts)。

默认情况下，工具输出会包在一个 `Box` 里，由它负责背景以及来自 `outputPad` 设置的水平内边距。工具渲染器也会用于 HTML 导出。已定义的 `renderCall` 或 `renderResult` 必须返回一个 `Component`。如果某个槽位（slot）的渲染器未定义，`tool-execution.ts` 会对该槽位采用兜底渲染。

当工具需要绘制自己的外壳（shell）而不用默认 `Box` 时，设置 `renderShell: "self"`。这适用于需要对边框或背景行为完全掌控的工具，例如在工具完成之后仍须保持视觉稳定的大型预览。

```typescript
pi.registerTool({
  name: "my_tool",
  label: "My Tool",
  description: "Custom shell example",
  parameters: Type.Object({}),
  renderShell: "self",
  async execute() {
    return { content: [{ type: "text", text: "ok" }], details: undefined };
  },
  renderCall(args, theme, context) {
    return new Text(theme.fg("accent", "my custom shell"), 0, 0);
  },
});
```

`renderCall` 和 `renderResult` 各自会收到一个 `context` 对象，其中包含：
- `args`：当前的工具调用参数
- `state`：`renderCall` 与 `renderResult` 之间共享的行内局部状态
- `lastComponent`：该槽位上一次返回的组件（如有）
- `invalidate()`：请求重绘此工具行
- `toolCallId`、`cwd`、`executionStarted`、`argsComplete`、`isPartial`、`expanded`、`showImages`、`isError`
- `durationMs`：执行耗时，取自最终结果；运行期间为 `undefined`
- `outputPad`：来自 `outputPad` 设置的水平内边距；使用 `renderShell: "self"` 的渲染器需自行应用
- `keyText()`、`keyHint()`：按用户的按键绑定配置格式化按键，参见[按键绑定提示](#%E6%8C%89%E9%94%AE%E7%BB%91%E5%AE%9A%E6%8F%90%E7%A4%BA)

跨槽位共享的状态放在 `context.state` 里。若想在多次渲染之间复用并修改同一个组件，就把槽位局部缓存保存在返回的组件实例上。

#### renderCall

渲染工具调用或标题行：

```typescript
import { Text } from "@earendil-works/pi-tui";

renderCall(args, theme, context) {
  const text = (context.lastComponent as Text | undefined) ?? new Text("", 0, 0);
  let content = theme.fg("toolTitle", theme.bold("my_tool "));
  content += theme.fg("muted", args.action);
  if (args.text) {
    content += " " + theme.fg("dim", `"${args.text}"`);
  }
  text.setText(content);
  return text;
}
```

#### renderResult

渲染工具结果或输出：

```typescript
renderResult(result, { expanded, isPartial }, theme, context) {
  if (isPartial) {
    return new Text(theme.fg("warning", "Processing..."), 0, 0);
  }

  if (result.details?.error) {
    return new Text(theme.fg("error", `Error: ${result.details.error}`), 0, 0);
  }

  let text = theme.fg("success", "✓ Done");
  if (expanded && result.details?.items) {
    for (const item of result.details.items) {
      text += "\n  " + theme.fg("dim", item);
    }
  }
  return new Text(text, 0, 0);
}
```

如果某个槽位有意不显示任何内容，就返回一个空的 `Component`，比如空的 `Container`。

#### 按键绑定提示

使用渲染上下文中的 `keyHint()` 和 `keyText()` 来显示按键绑定提示，它们会遵循用户的按键绑定配置：

```typescript
renderResult(result, { expanded }, theme, context) {
  let text = theme.fg("success", "✓ Done");
  if (!expanded) {
    text += ` (${context.keyHint("app.tools.expand", "to expand")})`;
  }
  return new Text(text, 0, 0);
}
```

在消息与条目渲染器中，同样的函数以 `options.keyHint()`/`options.keyText()` 的形式提供：

- `keyHint(keybinding, description)`：格式化一个已配置的按键绑定 ID（如 `"app.tools.expand"` 或 `"tui.select.confirm"`），后接描述文字
- `keyText(keybinding)`：返回某个按键绑定 ID 已配置的原始按键文本；该 ID 没有按键时返回 `""`

在渲染器中请使用这些函数，而不要从 `@earendil-works/pi-coding-agent` 导入 `keyHint()` 或 `keyText()`。扩展可能解析到这个包自己的一份副本（例如来自扩展自己的 `node_modules`），那份副本看不到 pi 已配置的按键绑定，此时 `app.*` ID 会格式化成 `""`。`rawKeyHint(key, description)` 格式化的是字面按键字符串，可以放心导入。

请使用带命名空间的按键绑定 ID：
- coding-agent 的 ID 使用 `app.*` 命名空间，例如 `app.tools.expand`、`app.editor.external`、`app.session.rename`
- 共享的 TUI ID 使用 `tui.*` 命名空间，例如 `tui.select.confirm`、`tui.select.cancel`、`tui.input.tab`

按键绑定 ID 与默认值的完整清单参见 [keybindings.md](keybindings.md)。`keybindings.json` 使用的正是这些带命名空间的 ID。

自定义编辑器和 `ctx.ui.custom()` 组件会以注入参数的形式收到 `keybindings: KeybindingsManager`。它们应直接使用这个注入的管理器，而不要调用 `getKeybindings()` 或 `setKeybindings()`。

#### 最佳实践

- 使用带 `(0, 0)` 内边距的 `Text`；内边距由默认 `Box` 负责。
- 多行内容用 `\n`。
- 处理 `isPartial` 以呈现流式进度。
- 支持 `expanded` 以按需展示细节。
- 默认视图保持紧凑。
- 在 `renderResult` 里读取 `context.args`，而不要把参数复制进 `context.state`。
- `context.state` 只用于必须跨调用槽位与结果槽位共享的数据。
- 当同一个组件实例可以原地更新时，复用 `context.lastComponent`。
- 只有当默认的 `Box` 外壳碍事时才使用 `renderShell: "self"`。在自绘外壳（self-shell）模式下，边框、内边距和背景都由工具自行负责。

#### 兜底

如果槽位渲染器未定义或抛出异常：
- `renderCall`：显示工具名
- `renderResult`：显示 `content` 中的原始文本

### 动态工具加载

扩展可以注册许多工具，同时只保持少量初始工具处于活动状态。工具随后可以在执行期间用 `pi.setActiveTools()` 更改活动集合。Pi 会把初始提示词与工具装载（loadout）存入转录的第一条系统消息，然后在下一次模型请求之前追加工具与提示词增量。无法表达这种过渡的提供商会收到完整的转录检查点，这可能会使缓存前缀失效。

生命周期如下：

1. 用 `pi.registerTool()` 注册每个工具，使其出现在 `pi.getAllTools()` 中。需要被搜索的工具用 `defaultActive: false` 注册，让它们初始处于非活动状态。
2. 保持加载器工具（如 `search_tools`）处于活动状态。
3. 在加载器执行期间，用期望的活动工具名调用 `pi.setActiveTools()`。名称必须已经注册；未知名称与 `hidden` 名称会被忽略。

Pi 还内置了一个 `tool_search` 工具。用 `exposure: "deferred"` 注册工具即可让它被 `tool_search` 找到，而不必自己编写加载器；参见[工具暴露](#%E5%B7%A5%E5%85%B7%E6%9A%B4%E9%9C%B2)。

#### 搜索工具示例

下面的扩展注册了两个非活动的可搜索工具，并保持 `search_tools` 作为它们的加载器处于活动状态。示例使用简单的关键词匹配，但搜索实现也可以使用 BM25、嵌入向量、远程目录或项目专用路由。

```typescript
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";

const SEARCHABLE_TOOL_NAMES = new Set(["lookup_weather", "search_issues"]);

export default function (pi: ExtensionAPI) {
  pi.registerTool({
    name: "lookup_weather",
    label: "Lookup Weather",
    defaultActive: false,
    description: "Look up the current weather for a city",
    parameters: Type.Object({ city: Type.String() }),
    async execute(_toolCallId, params) {
      return {
        content: [{ type: "text", text: `Weather for ${params.city}: sunny` }],
        details: {},
      };
    },
  });

  pi.registerTool({
    name: "search_issues",
    label: "Search Issues",
    defaultActive: false,
    description: "Search project issues by keyword",
    parameters: Type.Object({ query: Type.String() }),
    async execute(_toolCallId, params) {
      return {
        content: [{ type: "text", text: `No open issues matching ${params.query}` }],
        details: {},
      };
    },
  });

  pi.registerTool({
    name: "search_tools",
    label: "Search Tools",
    description: "Search for and enable tools relevant to a task",
    promptSnippet: "Search for additional tools when the active tools cannot perform the task",
    promptGuidelines: [
      "Use search_tools when a task requires a capability that is not currently available.",
    ],
    parameters: Type.Object({
      query: Type.String({ description: "Capability or task to search for" }),
      limit: Type.Optional(Type.Integer({ minimum: 1, maximum: 10 })),
    }),
    async execute(_toolCallId, params) {
      const terms = params.query.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
      const matches = pi.getAllTools()
        .filter((tool) => SEARCHABLE_TOOL_NAMES.has(tool.name))
        .map((tool) => ({
          tool,
          score: terms.reduce(
            (score, term) =>
              score + (`${tool.name} ${tool.description}`.toLowerCase().includes(term) ? 1 : 0),
            0,
          ),
        }))
        .filter((match) => match.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, params.limit ?? 3)
        .map((match) => match.tool.name);

      if (matches.length === 0) {
        return {
          content: [{ type: "text", text: `No tools found for: ${params.query}` }],
          details: { matches: [] as string[], added: [] as string[] },
        };
      }

      const active = pi.getActiveTools();
      const added = matches.filter((name) => !active.includes(name));
      pi.setActiveTools([...new Set([...active, ...added])]);

      return {
        content: [{
          type: "text",
          text: added.length > 0
            ? `Loaded tools: ${added.join(", ")}`
            : `Matching tools already active: ${matches.join(", ")}`,
        }],
        details: { matches, added },
      };
    },
  });
}
```

当 `search_tools` 添加了某个匹配工具时，模型会在紧接着的下一次请求中收到完整的更新后工具列表。

### 工具暴露

`exposure` 控制模型以何种方式触达一个工具。「可调用」（callable）指其他工具可以通过 `ctx.executeTool()`（`ctx.tools`）调用它，就像 `codemode` 工具的脚本那样：

- `direct`（默认）：活动时向模型声明，活动时可被调用。
- `model-only`：活动时向模型声明，永远不可被调用。用于编排其他工具或向用户提问的工具。
- `codemode`：注册后即可被调用，并列在 `codemode` 提示词区块中。除非被显式激活，否则不向模型声明。
- `deferred`：与 `codemode` 类似，但 `codemode` 区块只列出它的命名空间；`tool_search` 可以找到并激活它。
- `hidden`：已注册但不可触达。由于工具无法注销，可以用 `exposure: "hidden"` 重新注册一个工具来撤回它。

`namespace: { name, aliases, description, instructions }` 将相关工具分组，就像 MCP 服务器那样。Codemode 会把一个命名空间连同其 `description` 列在一行里。`instructions` 存放更长的使用指引；它不会被列出，codemode 脚本可以通过 `api(name)`（内容较短时）和 `describeNamespace(name)` 看到它。`aliases` 是脚本可以用来查找该命名空间的其他名称，例如 `mcp__docs` 对应的服务器名 `docs`；名称与同名脚本标识符（`my-docs`、`my_docs`）按相同方式匹配。

注册 `direct` 或 `model-only` 工具会将其激活，除非它设置了 `defaultActive: false`；其他暴露方式在注册时不会激活。活动集合（`pi.getActiveTools()`、`pi.setActiveTools()`）是向模型声明的工具集合，不包括其声明被 `prepareLoadout` 隐藏的活动工具。`pi.getAllTools()` 会报告每个工具的 `exposure`、`namespace`、`annotations` 与 `reachesTools`。

`annotations` 是关于工具行为的提示，含义与 MCP 工具注解相同：`readOnlyHint`、`destructiveHint`、`idempotentHint` 与 `openWorldHint`。MCP 工具携带其服务器声明的提示。缺失的提示按 MCP 默认值处理：工具不是只读的，可能具有破坏性并触达开放世界。这些提示不会被验证，但权限扩展可以用它们决定哪些调用需要确认。下面的代码确认的调用与 Codex 请求批准的调用一致：

```typescript
pi.on("tool_call", async (event, ctx) => {
  const hints = pi.getAllTools().find((tool) => tool.name === event.toolName)?.annotations;
  const needsApproval =
    hints?.destructiveHint === true ||
    (!hints?.readOnlyHint && ((hints?.destructiveHint ?? true) || (hints?.openWorldHint ?? true)));
  if (needsApproval && !(await ctx.ui.confirm("Allow tool call?", event.toolName))) {
    return { block: true, reason: `${event.toolName} was not approved` };
  }
});
```

编排其他工具的工具可以在自身活动期间用 `prepareLoadout(loadout)` 调整模型看到的内容。每当活动工具变化时它都会运行，并接收已声明的工具、可调用的工具，以及每个已注册工具及其暴露方式、命名空间与提示词指引。它返回已声明工具（包括它自己）的替换 `descriptions`，以及 `hiddenDeclarations`：请求省略其声明、但仍保持活动且可调用的活动工具。在它活动期间，`directCallError(name, loadout)` 提供模型调用本轮所没有的工具时的错误文本，取代 `Tool <name> not found`，例如指示应通过脚本调用某个工具（对它一无所知的工具返回 undefined）；它在调用发生时被调用，传入当时的装载。在轮次期间被激活的工具（由 `tool_search` 在顺序批次中激活）会出现在 `loadout.declared` 中，但本轮仍然缺失，因此对已声明的工具应返回 undefined。默认系统提示词会在工具列表与规则中省略被隐藏的工具，并在文件读取器被隐藏时不在技能提示中点名任何工具，因此编排工具应当自行展示这些工具的指引。`codemode` 只使用这些钩子、`exposure`、`reachesTools` 与 `ctx.executeTool()`，因此另一个工具可以用不同的名称实现相同的行为。

触达其他工具的工具用 `reachesTools(input)` 声明一次调用可能触达哪些工具：返回 `"all"`，或输入中可能指名这些工具的词语，其中一个词会匹配名称包含它的每个工具或命名空间。`tool_search` 返回 `"all"`。延迟注册工具的扩展会在其 `tool_call` 处理器中使用它，在调用运行前完成注册该调用所需的工具，就像 MCP 扩展对仍在连接中的服务器所做的那样。自身需要等待[待定命名空间](#pi-registerpendingnamespace-namespace-ready-/-pi-getpendingnamespaces)的工具则返回 `[]`，`codemode` 就是如此：其脚本的调用会等待它们所需的工具。MCP 扩展也只有在同名工具声明了 `reachesTools` 时，才会为 MCP 工具激活 `codemode` 或 `tool_search`。

### 调用其他工具

工具可以用 `ctx.executeTool(name, args, { signal, onUpdate })` 运行其他工具。`ctx.tools` 列出它可以调用的工具。该调用永远不会因工具失败而 reject：未知工具、校验错误、被阻止的调用与抛出的错误都会以 `isError: true` 的结果返回。

嵌套调用与模型发起的调用一样经过参数校验和 `tool_call` 与 `tool_result` 处理器，并发出 `tool_execution_start`、`tool_execution_update` 与 `tool_execution_end`。这些事件都携带 `parentToolCallId`，其 `toolCallId` 由 Pi 分配为 `<parent id>/<n>`。这些 ID 不会作为工具调用或工具结果出现在转录中。

嵌套调用不添加转录条目：其结果只送达调用方工具，由它自行上报，例如通过 `onUpdate` 与 `details`。会话会保留它们的有限记录（名称、参数、状态、时长、错误；绝不含结果），作为调用方工具结果消息上的 `nestedCalls`。它用于压缩的文件列表，并显示在 HTML 导出中。每次调用参数超过 8 KiB 或每个工具结果超过 32 KiB 时会被省略，最多保留 256 次调用，丢失了内容的记录用 `complete: false` 标记。

嵌套结果在每一层的 `usage` 都会累加进调用方工具的结果 `usage`，因此工具只需上报它自己的用量，无需计入被它调用的工具的用量。

## MCP 服务器

`pi.registerMcpServer(name, config)` 为当前会话添加一个 MCP 服务器。`config` 的形状与 [`mcp.json`](mcp.md) 中 `mcpServers` 条目一致：stdio 服务器用 `command`、`args`、`env` 和 `cwd`，HTTP 服务器用 `url`、`headers` 和 `oauth`，另有 `exposure`、`toolExposure`、`description`、`enabled` 和 `timeout`。

```typescript
pi.registerMcpServer("jira", { url: "https://mcp.example.com/jira", exposure: "codemode" });
pi.unregisterMcpServer("jira");
```

扩展加载期间注册的服务器会在会话启动时随 `mcp.json` 服务器一起连接；之后注册的服务器立即连接，`pi.unregisterMcpServer()` 会关闭连接并使该服务器的工具不可触达。注册不会被保存：每次加载都要重新注册，例如根据扩展自身的设置来决定。`mcp.json` 中同名服务器优先，且 `/mcp` 会显示这一覆盖。再次注册同名会替换本扩展先前的注册；注册其他扩展已占用的名称、无效名称或无效配置都会抛错。

内置的 MCP 支持负责连接已注册的服务器。若没有任何组件去连接——因为内置支持被另一个扩展替换了（见 [MCP](mcp.md#替换内置的-mcp-支持)）——每次注册都会作为扩展错误上报。其他 MCP 扩展也可以连接已注册的服务器：在 `session_start` 时用 `pi.getMcpServers()` 读取它们，并处理 `mcp_servers_change` 事件以响应后续变更。

<a id="interact-with-the-user"></a>

## 自定义 UI

扩展可以通过 `ctx.ui` 方法与用户交互，并自定义消息/工具的渲染方式。

自定义组件、焦点、浮层（overlay）、主题和渲染性能见 [终端 UI](tui.md)。该页列出的示例演示了选择列表、设置开关、可取消的加载指示器（loader）、页脚和部件（widget）。

### 对话框

```typescript
// Select from options
const choice = await ctx.ui.select("Pick one:", ["A", "B", "C"]);

// Confirm dialog
const ok = await ctx.ui.confirm("Delete?", "This cannot be undone");

// Text input
const name = await ctx.ui.input("Name:", "placeholder");

// Multi-line editor
const text = await ctx.ui.editor("Edit:", "prefilled text");

// Notification (non-blocking)
ctx.ui.notify("Done!", "info");  // "info" | "warning" | "error"
```

#### 带倒计时的限时对话框

对话框支持 `timeout` 选项，会在实时倒计时显示中自动关闭：

```typescript
// Dialog shows "Title (5s)" → "Title (4s)" → ... → auto-dismisses at 0
const confirmed = await ctx.ui.confirm(
  "Timed Confirmation",
  "This dialog will auto-cancel in 5 seconds. Confirm?",
  { timeout: 5000 }
);

if (confirmed) {
  // User confirmed
} else {
  // User cancelled or timed out
}
```

**超时时的返回值**：

- `select()` 返回 `undefined`
- `confirm()` 返回 `false`
- `input()` 返回 `undefined`

#### 使用 AbortSignal 手动关闭

需要更多控制时（例如区分超时与用户取消），可以使用 `AbortSignal`：

```typescript
const controller = new AbortController();
const timeoutId = setTimeout(() => controller.abort(), 5000);

const confirmed = await ctx.ui.confirm(
  "Timed Confirmation",
  "This dialog will auto-cancel in 5 seconds. Confirm?",
  { signal: controller.signal }
);

clearTimeout(timeoutId);

if (confirmed) {
  // User confirmed
} else if (controller.signal.aborted) {
  // Dialog timed out
} else {
  // User cancelled (pressed Escape or selected "No")
}
```

完整示例见 [examples/extensions/timed-confirm.ts](../examples/extensions/timed-confirm.ts)。

#### 程序状态类型

对话框等待期间，支持[程序状态](terminal-setup.md#程序状态)的终端会把 pi 显示为阻塞（blocked），消息取标题的第一行。`confirm()` 上报 `"permission"`，`select()` 和 `input()` 上报 `"question"`。当对话框询问的是别的事情时，传入 `blockedKind`，例如一个用于批准操作的选择列表：

```typescript
const choice = await ctx.ui.select("Deploy to production?", ["Deploy", "Deploy and tag", "Cancel"], {
  blockedKind: "permission", // "permission" | "question" | "auth"
});
```

### 部件、状态与页脚

```typescript
// Status in footer (persistent until cleared)
ctx.ui.setStatus("my-ext", "Processing...");
ctx.ui.setStatus("my-ext", undefined);  // Clear

// Working loader (shown during streaming)
ctx.ui.setWorkingMessage("Thinking deeply...");
ctx.ui.setWorkingMessage();  // Restore default
ctx.ui.setWorkingVisible(false);  // Hide the built-in working loader row entirely
ctx.ui.setWorkingVisible(true);   // Show the built-in working loader row

// Working indicator (shown during streaming)
ctx.ui.setWorkingIndicator({ frames: [ctx.ui.theme.fg("accent", "●")] });  // Static dot
ctx.ui.setWorkingIndicator({
  frames: [
    ctx.ui.theme.fg("dim", "·"),
    ctx.ui.theme.fg("muted", "•"),
    ctx.ui.theme.fg("accent", "●"),
    ctx.ui.theme.fg("muted", "•"),
  ],
  intervalMs: 120,
});
ctx.ui.setWorkingIndicator({ frames: [] });  // Hide indicator
ctx.ui.setWorkingIndicator();  // Restore default spinner

// Widget above editor (default)
ctx.ui.setWidget("my-widget", ["Line 1", "Line 2"]);
// Widget below editor
ctx.ui.setWidget("my-widget", ["Line 1", "Line 2"], { placement: "belowEditor" });
ctx.ui.setWidget("my-widget", (tui, theme) => new Text(theme.fg("accent", "Custom"), 0, 0));
ctx.ui.setWidget("my-widget", undefined);  // Clear

// Custom footer (replaces built-in footer entirely)
// footerData provides the git branch and extension statuses from setStatus()
ctx.ui.setFooter((tui, theme, footerData) => ({
  render(width) { return [theme.fg("dim", "Custom footer")]; },
  invalidate() {},
}));
ctx.ui.setFooter(undefined);  // Restore built-in footer

// Custom header shown at startup above the chat
ctx.ui.setHeader((tui, theme) => new Text(theme.fg("accent", "my-project"), 0, 0));
ctx.ui.setHeader(undefined);  // Restore built-in header

// Label shown for hidden thinking blocks
ctx.ui.setHiddenThinkingLabel("Reasoning...");
ctx.ui.setHiddenThinkingLabel();  // Restore default

// Raw terminal input (interactive mode only); return { consume: true } to swallow it
const unsubscribe = ctx.ui.onTerminalInput((data) => undefined);

// Terminal title
ctx.ui.setTitle("pi - my-project");

// Editor text
ctx.ui.setEditorText("Prefill text");
const current = ctx.ui.getEditorText();

// Paste into editor (triggers paste handling, including collapse for large content)
ctx.ui.pasteToEditor("pasted content");

// Stack custom autocomplete behavior on top of the built-in provider
ctx.ui.addAutocompleteProvider((current) => ({
  triggerCharacters: ["#"],
  async getSuggestions(lines, line, col, options) {
    const beforeCursor = (lines[line] ?? "").slice(0, col);
    const match = beforeCursor.match(/(?:^|[ \t])#([^\s#]*)$/);
    if (!match) {
      return current.getSuggestions(lines, line, col, options);
    }

    return {
      prefix: `#${match[1] ?? ""}`,
      items: [{ value: "#2983", label: "#2983", description: "Extension API for autocomplete" }],
    };
  },
  applyCompletion(lines, line, col, item, prefix) {
    return current.applyCompletion(lines, line, col, item, prefix);
  },
  shouldTriggerFileCompletion(lines, line, col) {
    return current.shouldTriggerFileCompletion?.(lines, line, col) ?? true;
  },
}));

// Tool output expansion
const wasExpanded = ctx.ui.getToolsExpanded();
ctx.ui.setToolsExpanded(true);
ctx.ui.setToolsExpanded(wasExpanded);

// Custom editor (vim mode, emacs mode, etc.)
ctx.ui.setEditorComponent((tui, theme, keybindings) => new VimEditor(tui, theme, keybindings));
const currentEditor = ctx.ui.getEditorComponent();
ctx.ui.setEditorComponent((tui, theme, keybindings) =>
  new WrappedEditor(tui, theme, keybindings, currentEditor?.(tui, theme, keybindings))
);
ctx.ui.setEditorComponent(undefined);  // Restore default editor

// Theme management (see themes.md for creating themes)
const themes = ctx.ui.getAllThemes();  // [{ name: "dark", path: "/..." | undefined }, ...]
const lightTheme = ctx.ui.getTheme("light");  // Load without switching
const result = ctx.ui.setTheme("light");  // Switch by name
if (!result.success) {
  ctx.ui.notify(`Failed: ${result.error}`, "error");
}
ctx.ui.setTheme(lightTheme!);  // Or switch by Theme object
ctx.ui.theme.fg("accent", "styled text");  // Access current theme
```

自定义工作指示器（working indicator）的各帧会按原样渲染。想要颜色的话，请自行把颜色加进帧字符串，例如用 `ctx.ui.theme.fg(...)`。

### 自动补全提供器

使用 `ctx.ui.addAutocompleteProvider()` 可以把自定义自动补全逻辑叠加在内置的斜杠命令与路径提供器之上。设置 `triggerCharacters` 可添加 `$` 之类的自定义自然触发字符。

典型模式：

- 检查光标前的文本
- 匹配到扩展专属语法时返回自己的建议
- 否则转交给 `current.getSuggestions(...)`
- 除非需要自定义插入行为，否则把 `applyCompletion(...)` 一并转交

条目的可选 `trigger` 字段指明其 `value` 开头那些只为打开补全而存在的字符。应用条目时编辑器会把它们从文本中移除；只要光标仍停留在插入的词元（token）内，编辑器就会把它们放回传给 `getSuggestions`、`applyCompletion` 和 `shouldTriggerFileCompletion` 的 `lines` 中，因此你的提供器看到的是自己补全出的文本，可以从那里继续。`applyCompletion` 必须只替换光标前的 `prefix` 并保留该行的其余部分；编辑器依赖这一点把结果映射回自己的文本。内置的 `@` 文件条目设置了 `trigger: "@"`：提示词里得到的是 `src/main.ts`，接受一个目录后搜索会在该目录内部继续。没有 `trigger` 的条目按原样插入。修改条目的包装器应保留 `trigger`（`{ ...item, label }`）；不带 `trigger` 重建条目会把 `@` 一并插入。

```typescript
pi.on("session_start", (_event, ctx) => {
  ctx.ui.addAutocompleteProvider((current) => ({
    triggerCharacters: ["#"],
    async getSuggestions(lines, cursorLine, cursorCol, options) {
      const line = lines[cursorLine] ?? "";
      const beforeCursor = line.slice(0, cursorCol);
      const match = beforeCursor.match(/(?:^|[ \t])#([^\s#]*)$/);
      if (!match) {
        return current.getSuggestions(lines, cursorLine, cursorCol, options);
      }

      return {
        prefix: `#${match[1] ?? ""}`,
        items: [
          { value: "#2983", label: "#2983", description: "Extension API for registering custom @ autocomplete providers" },
          { value: "#2753", label: "#2753", description: "Reload stale resource settings" },
        ],
      };
    },

    applyCompletion(lines, cursorLine, cursorCol, item, prefix) {
      return current.applyCompletion(lines, cursorLine, cursorCol, item, prefix);
    },

    shouldTriggerFileCompletion(lines, cursorLine, cursorCol) {
      return current.shouldTriggerFileCompletion?.(lines, cursorLine, cursorCol) ?? true;
    },
  }));
});
```

完整示例见 [github-issue-autocomplete.ts](../examples/extensions/github-issue-autocomplete.ts)：它用 `gh issue list` 预加载最新的未关闭 GitHub issue，并在本地过滤，以实现快速的 `#...` 补全。需要 GitHub CLI（`gh`）和一个检出的 GitHub 仓库。

### 自定义组件

复杂 UI 可使用 `ctx.ui.custom()`。它会用你的组件临时替换编辑器，直到调用 `done()` 为止：

```typescript
import { truncateToWidth } from "@earendil-works/pi-tui";

const result = await ctx.ui.custom<boolean>((tui, theme, keybindings, done) => ({
  render(width: number): string[] {
    return [truncateToWidth(theme.fg("accent", "Press Enter to confirm, Escape to cancel"), width)];
  },
  handleInput(data: string): void {
    if (keybindings.matches(data, "tui.select.confirm")) done(true);
    else if (keybindings.matches(data, "tui.select.cancel")) done(false);
  },
  invalidate() {},
}));

if (result) {
  // User pressed Enter
}
```

回调收到：

- `tui`——TUI 实例（用于屏幕尺寸、焦点管理）
- `theme`——用于着色的当前主题
- `keybindings`——应用的按键绑定管理器（用于检查快捷键）
- `done(value)`——调用它即可关闭组件并返回值

工厂也可以返回组件的 `Promise`。带缓存渲染的完整自定义屏幕见 [终端 UI](tui.md#构建最小自定义屏幕)。

#### 浮层模式（实验性）

传入 `{ overlay: true }` 可以把组件渲染成悬浮在现有内容之上的模态浮层，而无需清屏：

```typescript
const result = await ctx.ui.custom<string | null>(
  (tui, theme, keybindings, done) => new MyOverlayComponent({ onClose: done }),
  { overlay: true }
);
```

需要高级定位（锚点、边距、百分比、响应式可见性）时，传入 `overlayOptions`。用 `onHandle` 可以程序化地控制焦点或可见性：

```typescript
const result = await ctx.ui.custom<string | null>(
  (tui, theme, keybindings, done) => new MyOverlayComponent({ onClose: done }),
  {
    overlay: true,
    overlayOptions: { anchor: "top-right", width: "50%", margin: 2 },
    onHandle: (handle) => {
      handle.focus(); // focus this overlay and bring it to the visual front
      // handle.unfocus({ target: editorComponent }); // release input to a specific component
      // handle.setHidden(true/false); // toggle visibility
      // handle.isHidden(), handle.isFocused(), handle.getBounds()
    }
  }
);
```

`overlayOptions` 也可以是函数，会为动态定位而重新求值。用 `done()` 结束交互；不要对 `ctx.ui.custom()` 创建的浮层调用 `handle.hide()`。

在临时性的非浮层自定义 UI 关闭后，获得焦点且可见的浮层可以重新拿回输入。如果你想刻意让另一个组件继续持有输入、同时浮层保持可见，请调用 `handle.unfocus({ target })`。传入 `{ target: null }` 会在不聚焦其他组件的情况下释放浮层。

完整 API 见 [`OverlayOptions` 与 `OverlayHandle`](https://github.com/earendil-works/pi/blob/main/packages/tui/src/tui.ts)，示例见 [overlay-qa-tests.ts](../examples/extensions/overlay-qa-tests.ts)。

### 自定义编辑器

用自定义实现替换主输入编辑器（vim 模式、emacs 模式等）：

```typescript
import { CustomEditor, type ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { matchesKey } from "@earendil-works/pi-tui";

class VimEditor extends CustomEditor {
  private mode: "normal" | "insert" = "insert";

  handleInput(data: string): void {
    if (matchesKey(data, "escape") && this.mode === "insert") {
      this.mode = "normal";
      return;
    }
    if (this.mode === "normal" && data === "i") {
      this.mode = "insert";
      return;
    }
    super.handleInput(data);  // App keybindings + text editing
  }
}

export default function (pi: ExtensionAPI) {
  pi.on("session_start", (_event, ctx) => {
    ctx.ui.setEditorComponent((tui, theme, keybindings) =>
      new VimEditor(tui, theme, keybindings)
    );
  });
}
```

**要点**：

- 继承 `CustomEditor`（而非基础 `Editor`），以获得应用按键绑定（escape 中止、ctrl+d、模型切换）
- 未处理的按键交给 `super.handleInput(data)`
- 自定义编辑器默认保留独立的工作行。把 `{ embedWorkingStatus: true }` 作为 `CustomEditor` 构造函数的第四个参数传入，可改用内置的编辑器边框旋转指示器（spinner）。
- 工厂从应用接收 `tui`、`theme` 和 `keybindings`
- 在 `setEditorComponent()` 之前先调用 `ctx.ui.getEditorComponent()`，以包装先前配置的自定义编辑器
- 传入 `undefined` 恢复默认：`ctx.ui.setEditorComponent(undefined)`

要与已经替换过编辑器的另一个扩展组合，请在设置自己的工厂之前先捕获先前的工厂：

```typescript
const previous = ctx.ui.getEditorComponent();
ctx.ui.setEditorComponent((tui, theme, keybindings) =>
  new MyEditor(tui, theme, keybindings, { base: previous?.(tui, theme, keybindings) })
);
```

带模式指示器的完整示例见 [modal-editor.ts](../examples/extensions/modal-editor.ts)。

### 消息与条目渲染

为带有你的 `customType` 的消息注册自定义渲染器。应进入 LLM 上下文的内容使用消息渲染器：

```typescript
import { Text } from "@earendil-works/pi-tui";

pi.registerMessageRenderer("my-extension", (message, options, theme) => {
  const { expanded, outputPad } = options;
  let text = theme.fg("accent", `[${message.customType}] `);
  text += message.content;

  if (expanded && message.details) {
    text += "\n" + theme.fg("dim", JSON.stringify(message.details, null, 2));
  } else if (message.details) {
    text += ` (${options.keyHint("app.tools.expand", "to expand")})`;
  }

  return new Text(text, outputPad, 0);
});
```

消息通过 `pi.sendMessage()` 发送：

```typescript
pi.sendMessage({
  customType: "my-extension",  // Matches registerMessageRenderer
  content: "Status update",
  display: true,               // Show in TUI
  details: { ... },            // Available in renderer
});
```

对于不应发送给 LLM 的纯 TUI 内容，改用自定义条目渲染：

```typescript
pi.registerEntryRenderer("my-card", (entry, options, theme) => {
  return new Text(theme.fg("accent", JSON.stringify(entry.data)));
});

pi.appendEntry("my-card", { status: "done" });
```

### 主题颜色

所有渲染函数都会收到一个 `theme` 对象。自定义主题的创建与完整调色板见 [themes.md](themes.md)。

```typescript
// Foreground colors
theme.fg("toolTitle", text)   // Tool names
theme.fg("accent", text)      // Highlights
theme.fg("success", text)     // Success (green)
theme.fg("error", text)       // Errors (red)
theme.fg("warning", text)     // Warnings (yellow)
theme.fg("muted", text)       // Secondary text
theme.fg("dim", text)         // Tertiary text

// Text styles
theme.bold(text)
theme.italic(text)
theme.underline(text)
theme.strikethrough(text)

// Combined foreground, background, and attributes
theme.style(text, { fg: "success", bg: "toolSuccessBg", bold: true })
```

`theme.colors` 暴露具体颜色，`theme.appearance` 为 `"dark"` 或 `"light"`。见 [正确应用主题](tui.md#正确应用主题)。

自定义工具渲染器中的语法高亮：

```typescript
import { highlightCode, getLanguageFromPath } from "@earendil-works/pi-coding-agent";

// Highlight code with an explicit language; returns one string per line
const lines = highlightCode("const x = 1;", "typescript");

// Auto-detect language from file path
const lang = getLanguageFromPath("/path/to/file.rs");  // "rust", or undefined
const highlighted = highlightCode(code, lang);
```

## 错误处理

- 扩展出错会被记录到日志，智能体继续运行
- `tool_call` 出错会阻止该工具（失效安全，fail-safe）
- `user_bash` 出错会阻止该命令，而不是回退到本地执行
- 工具 `execute` 的错误通过抛出异常或返回 `isError: true` 来发出信号；抛出的错误会被捕获，作为错误结果上报给 LLM，随后继续执行

<a id="ui-and-modes"></a>
<a id="account-for-each-mode"></a>

<a id="ui-与模式"></a>

## 模式行为

| 模式 | `ctx.mode` | `ctx.hasUI` | 说明 |
|------|------------|-------------|-------|
| 交互模式 | `"tui"` | `true` | 完整 TUI，含终端渲染 |
| RPC（`--mode rpc`） | `"rpc"` | `true` | 对话框与通知经由 JSON 协议传递；`custom()` 返回 `undefined`，组件工厂会被忽略。参见 [RPC 扩展 UI](rpc-extension-ui.md) |
| JSON（`--mode json`） | `"json"` | `false` | 事件流输出到 stdout；UI 方法均为空操作 |
| 打印模式（`-p`） | `"print"` | `false` | 扩展会运行，但无法弹出提示 |

在使用 TUI 专属功能（`custom()`、组件工厂、终端输入）之前，先用 `ctx.mode === "tui"` 加以判断。在使用在 TUI 与 RPC 模式下都可工作的对话框与通知方法之前，先用 `ctx.hasUI` 加以判断。

<a id="use-examples-as-the-implementation-reference"></a>

## 示例参考

所有示例见 [examples/extensions/](../examples/extensions/)。

| 示例 | 说明 | 关键 API |
|---------|-------------|----------|
| **工具** |||
| `hello.ts` | 最小工具注册示例 | `registerTool` |
| `question.ts` | 带用户交互的工具 | `registerTool`、`ui.custom`、`renderResult` |
| `questionnaire.ts` | 多步骤向导式工具 | `registerTool`、`ui.custom` |
| `todo.ts` | 在 `details` 中保存分支感知状态的有状态工具 | `registerTool`、`renderResult`、`registerCommand`、`on("session_start")`、`on("session_tree")` |
| `dynamic-tools.ts` | 在启动后及命令执行期间注册工具 | `registerTool`、`session_start`、`registerCommand` |
| `structured-output.ts` | 使用 `terminate: true` 的终结型结构化输出工具 | `registerTool`、终结型工具结果 |
| `truncated-tool.ts` | 输出截断示例 | `registerTool`、`truncateHead` |
| `tic-tac-toe.ts` | 必须顺序执行的工具 | `registerTool`、`executionMode: "sequential"`、`ui.custom` |
| `tool-override.ts` | 覆盖内置 read 工具 | `registerTool`（与内置工具同名） |
| `built-in-tool-renderer.ts` | 为内置工具自定义渲染 | `create*ToolDefinition`、`renderCall`、`renderResult`、`renderShell` |
| `minimal-mode.ts` | 内置工具的折叠显示 | 内置工具覆盖、`renderResult` |
| **命令** |||
| `pirate.ts` | 逐轮修改系统提示词 | `registerCommand`、`before_agent_start` |
| `summarize.ts` | 对话摘要命令 | `registerCommand`、`ui.custom` |
| `handoff.ts` | 跨提供商的模型交接 | `registerCommand`、`ui.editor`、`ui.custom` |
| `qna.ts` | 使用自定义 UI 的问答 | `registerCommand`、`ui.custom`、`setEditorText` |
| `send-user-message.ts` | 注入用户消息 | `registerCommand`、`sendUserMessage` |
| `reload-runtime.ts` | 重载命令与 LLM 工具交接 | `registerCommand`、`ctx.reload()`、`on("agent_settled")`、`sendUserMessage` |
| `shutdown-command.ts` | 优雅关闭命令 | `registerCommand`、`shutdown()` |
| **事件与闸门** |||
| `permission-gate.ts` | 阻止危险命令 | `on("tool_call")`、`ui.select` |
| `project-trust.ts` | 从用户/全局扩展或命令行扩展决定或延后项目信任决策 | `on("project_trust")`、信任 UI、必需的信任结果 |
| `protected-paths.ts` | 阻止向特定路径写入 | `on("tool_call")` |
| `confirm-destructive.ts` | 确认会话变更 | `on("session_before_switch")`、`on("session_before_fork")` |
| `dirty-repo-guard.ts` | git 仓库有未提交改动时发出警告 | `on("session_before_*")`、`exec` |
| `input-transform.ts` | 转换用户输入 | `on("input")` |
| `input-transform-streaming.ts` | 感知流式输出的输入转换 | `on("input")`、`streamingBehavior` |
| `model-status.ts` | 响应模型变更 | `on("model_select")`、`setStatus` |
| `provider-payload.ts` | 检查负载与提供商响应头 | `on("before_provider_request")`、`on("after_provider_response")` |
| `debug-provider.ts` | 查看原始提供商流事件 | `on("provider_stream_event")`、`appendEntry`、`registerEntryRenderer` |
| `system-prompt-header.ts` | 显示系统提示词信息 | `on("agent_start")`、`getSystemPrompt` |
| `claude-rules.ts` | 从文件加载规则 | `on("session_start")`、`on("before_agent_start")` |
| `prompt-customizer.ts` | 用 `systemPromptOptions` 添加具备上下文感知的工具指引 | `on("before_agent_start")`、`BuildSystemPromptOptions` |
| `file-trigger.ts` | 文件监视器触发消息 | `sendMessage` |
| **压缩与会话** |||
| `custom-compaction.ts` | 自定义压缩摘要 | `on("session_before_compact")` |
| `trigger-compact.ts` | 手动触发压缩 | `compact()` |
| `git-checkpoint.ts` | 每轮执行 git stash | `on("turn_start")`、`on("tool_result")`、`on("agent_settled")`、`on("session_before_fork")`、`exec` |
| `git-merge-and-resolve.ts` | 拉取、合并并解决冲突 | `on("agent_end")`、`exec`、`sendUserMessage` |
| `auto-commit-on-exit.ts` | 关闭时提交 | `on("session_shutdown")`、`exec` |
| **UI 组件** |||
| `status-line.ts` | 页脚状态指示器 | `setStatus`、会话事件 |
| `working-indicator.ts` | 自定义流式工作指示器 | `setWorkingIndicator`、`registerCommand` |
| `github-issue-autocomplete.ts` | 通过从 `gh issue list` 预加载最近的开放 issue，在内置自动补全之上添加 `#1234` issue 补全 | `addAutocompleteProvider`、`on("session_start")`、`exec` |
| `custom-footer.ts` | 完全替换页脚 | `registerCommand`、`setFooter` |
| `custom-header.ts` | 替换启动头部 | `on("session_start")`、`setHeader` |
| `modal-editor.ts` | Vim 风格的模态编辑器 | `setEditorComponent`、`CustomEditor` |
| `rainbow-editor.ts` | 自定义编辑器样式 | `setEditorComponent` |
| `widget-placement.ts` | 编辑器上方/下方的部件 | `setWidget` |
| `overlay-test.ts` | 浮层组件 | 带浮层选项的 `ui.custom` |
| `overlay-qa-tests.ts` | 全面的浮层测试 | `ui.custom`、全部浮层选项 |
| `notify.ts` | 智能体完成时的原生终端通知 | `on("agent_settled")` |
| `titlebar-spinner.ts` | 工作期间在终端标题中显示加载动画（spinner） | `setTitle` |
| `hidden-thinking-label.ts` | 隐藏思考块的标签 | `setHiddenThinkingLabel` |
| `border-status-editor.ts` | 编辑器边框中的状态 | `setEditorComponent`、`CustomEditor` |
| `rpc-demo.ts` | RPC 模式下所有受支持的 UI 方法 | RPC 模式下的 `ui.*` |
| `timed-confirm.ts` | 带超时的对话框 | 带超时/信号的 `ui.confirm` |
| `mac-system-theme.ts` | 自动切换主题 | `setTheme`、`exec` |
| **复杂扩展** |||
| `plan-mode/` | 完整的计划模式实现 | 全部事件类型、`registerCommand`、`registerShortcut`、`registerFlag`、`setStatus`、`setWidget`、`sendMessage`、`setActiveTools` |
| `preset.ts` | 可保存的预设（模型、工具、思考） | `registerCommand`、`registerShortcut`、`registerFlag`、`setModel`、`setActiveTools`、`setThinkingLevel`、`appendEntry` |
| `tools.ts` | 工具开关切换 UI | `registerCommand`、`setActiveTools`、`SettingsList`、会话事件 |
| **远程与沙箱** |||
| `ssh.ts` | SSH 远程执行 | `registerFlag`、`on("user_bash")`、`on("before_agent_start")`、工具操作 |
| `interactive-shell.ts` | 持久 shell 会话 | `on("user_bash")` |
| `gondolin/` | 将内置工具与 `!` 命令路由进 Gondolin 微虚拟机（micro-VM） | 工具操作、内置工具覆盖、`on("user_bash")` |
| `subagent/` | 生成子智能体 | `registerTool`、`exec` |
| **游戏** |||
| `snake.ts` | 贪吃蛇游戏 | `registerCommand`、`ui.custom`、键盘处理 |
| `space-invaders.ts` | 太空侵略者游戏 | `registerCommand`、`ui.custom` |
| `doom-overlay/` | 浮层中的 Doom | 配合浮层的 `ui.custom` |
| **提供商** |||
| `custom-provider-anthropic/` | 自定义 Anthropic 代理 | `registerProvider` |
| `custom-provider-gitlab-duo/` | GitLab Duo 集成 | 配合 OAuth 的 `registerProvider` |
| `jev-router.ts` | 将规划与实现路由到不同模型的虚拟模型 | `registerVirtualModel` |
| **消息与通信** |||
| `message-renderer.ts` | 自定义消息渲染 | `registerMessageRenderer`、`sendMessage` |
| `entry-renderer.ts` | 仅限 TUI 的自定义条目渲染 | `registerEntryRenderer`、`appendEntry` |
| `event-bus.ts` | 扩展间事件 | `pi.events` |
| **会话元数据** |||
| `session-name.ts` | 为选择器命名会话 | `setSessionName`、`getSessionName` |
| `bookmark.ts` | 为 /tree 收藏条目 | `setLabel` |
| **杂项** |||
| `commands.ts` | 列出可用的斜杠命令 | `getCommands` |
| `dynamic-resources/` | 在运行时添加技能、提示词模板和主题 | `on("resources_discover")` |
| `inline-bash.ts` | 展开用户提示词中的内联 `!{command}` | `on("input")`、`exec` |
| `bash-spawn-hook.ts` | 在执行前调整 bash 命令、工作目录和环境变量 | `createBashTool`、`spawnHook` |
| `with-deps/` | 带 npm 依赖的扩展 | 使用 `package.json` 的包结构 |
