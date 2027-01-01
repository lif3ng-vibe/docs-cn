---
title: "OpenCode V2 对服务器 profile 仓库的捕获（#2122）"
description: "三个捕获前门对 server-profile 路由的仓库一律丢弃；本设计让 OpenCode V1/V2 插件在因 server 路由而丢弃时改孵原生 `ai-memory hook`，带 `--expected-profile` 失败即拒绝守卫，token 与路由仍由原生侧持有。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/design-opencode-v2-profile-capture.md"
---

## 问题

一个 `.ai-memory.toml` 里选择了具名服务器 profile（`server = "<profile>"`，#992）的仓库只能被原生 `ai-memory hook` 捕获：profile 的 URL 与逐 profile 的 token 藏在原生解析器后面，任何生成的集成都拿不到它们。三个捕获前门都靠*丢弃*一个被路由的仓库来强制这一点，而不是把它交付给安装默认值：外壳包（`hooks/_lib.sh` 的 `ai_memory_server_routed`）、PowerShell（`Test-AiMemoryServerRouted`）与生成的 TypeScript（`ts_capture_policy_v1` 的 `captureServerRouted`，以 `disposition: "drop"` 消费）。

生成的 OpenCode V2 插件是一个 TypeScript 前门。对一个在 profile 路由仓库里工作的 OpenCode V2 会话，每个生命周期事件都被丢弃，session-start 交接从不被取回。用户已经为那个仓库配置了 profile，原生钩子本可以捕获它，而这个会话对记忆无声地不可见。

这是唯一一个*能够*够到原生二进制的前门：V2 插件已经为助手捕获的 Stop 路径（`install_hooks.rs` 的 `postStop`）孵化 `ai-memory hook`。缺口在于只有 Stop 路径、且只在 `--capture-assistant` 选择启用之下使用那条原生路由；普通的 tool、prompt 与 session 事件走 HTTP 的 `postHook`，而它丢弃。

相关：#992（server-profile 路由）、#2016（profile token 加固）。

## 目标

让 profile 路由的 OpenCode V2 仓库经原生钩子被捕获，精确保持 #992 不变量：它的事件与它的交接只到达 profile 的服务器，只用 profile 的 token 认证，绝不回退到安装默认值。没有 `server` 键的仓库保持其既有的直连 HTTP 捕获不变。

范围：生成的 OpenCode 插件，**V1 与 V2 两者**。它们共享捕获前奏（capture prelude），所以路由-原生分支落在共享的 `postHook` / `fetchHandoff` 里，两者都继承它。

非目标：改动外壳或 PowerShell 前门（它们保持只丢弃）；改动 Codex、Claude Code 或其他任何生成的插件；跨 profile 的会话移动（与今天一样，拒绝）。

## 现有架构（对照代码核实）

写作时所有锚点截至 `release/3.5` 均为最新。

- **V2 插件生成。** `build_opencode2_plugin`（`install_hooks.rs:4427`）复用 V1 捕获前奏并换掉宿主绑定 `OPENCODE2_BINDING`（`:4527-4768`）。原生 exe 路径常量 `NATIVE_HOOK` 只在 `capture_assistant` 之下烘焙（`:4475-4483`）；否则它是 `undefined`。
- **共享的 `postHook`。** 前奏的 `postHook(event, payload)` 先跑 `applyMarkerParams` 再跑 `capturePolicy`，在 `enqueueHook` 之前于 `disposition === "drop"` 时提前返回（`install_hooks.rs:5680-5683`）。所有 V2 事件都经它路由：`user-prompt`（`:4697`）、移动时的 `session-start`（`:4660`）、`pre-tool-use`（`:4748`）、`post-tool-use`（`:4758`）、`stop` 回退（`:4593`）。
- **TS 丢弃。** `capturePolicy`（`render_shared.rs:838`）在 `captureServerRouted(cwd)`（`:817`）找到一个 `server =` 标记时返回 `{disposition:"drop"}`（不可读的标记也算被路由）。模块横幅 `CAPTURE_POLICY_V1 = 1`（`:496`）。
- **交接门。** `context` 钩子调用 `fetchHandoff`（`OPENCODE2_BINDING:4714`）；生成的 `fetchHandoff`（`install_hooks.rs:5689`）被同一个 server-routed 检查门控，所以被路由的仓库取不到交接。
- **原生路由（已经正确）。** `ai-memory hook` 用 `resolve_hook_route` → `server_profiles::route_for_cwd`（`hook.rs:1851`、`:3202`）一次性算出它的路由。`HookRoute::Profile` 使用 profile 的 URL + token 且绝不回退（`hook.rs:2093-2104`）；`Rejected` 路由打印一条诊断并不发出任何东西（`:1908-1921`）；spool 条目带 profile 标签（`hook_spool.rs` 的 `routed_to`）且只用 profile 自己的 token 排放（`:1829-1835`、`ProfileTokens`）。原生钩子已经为 OpenCode 家族的智能体把 session-start 交接打印到 stdout（例如 `*_session_start_prints_handoff*` 测试）。
- **V2 工具载荷不需要新的原生分支。** `opencode2` 映射到 `AgentKind::OpenCode`（`ids.rs:410`）；`tool_payload_fields`（`capture_policy.rs:371-374`）已经读取 V2 的 `tool`/`callID` 形状。
- **既有的原生孵化模板。** `postStop`（`:4598-4624`）以 argv 数组（无 shell）、`windowsHide: true`、无 profile 的环境变量外加 `AI_MEMORY_AUTH_TOKEN`、5 秒 `timeout`、`unload` 信号、载荷经 stdin 管道传入、孵化错误时落到 `postHook` 来孵化 `NATIVE_HOOK`。这就是新路径复用的模板。

## 设计

### 一句话

对 OpenCode 插件（V1 与 V2），当 `capturePolicy` 会*因为仓库是 server-routed* 而丢弃一个事件时，改为为该事件孵化原生钩子并传入期望的 profile 名；原生侧从同一 cwd 重新解析 profile，拒绝任何不恰好是该 profile 的东西，并持有凭据、spool 与交接。

### 为什么 TS 侧保持无凭据

TS 层永远学不到 profile 的 token 或 URL。它只传 cwd（在载荷里，与每个事件已有的做法一样）、事件，以及它从标记里读到的 profile *名字*。原生二进制从 cwd 重新推导路由并从 `auth-tokens/<name>` 读取 token。这镜像了 `postStop`：TS 传载荷 + `--server-url SERVER`，而二进制持有路由。环境变量里传进来的安装 `SERVER`/token 是默认那个；原生解析器对 `Profile` 路由会覆盖并忽略它，所以即使默认 token 在场也不能把一个 profile 仓库泄露给默认服务器。

### 失败即拒绝的守卫：`--expected-profile <name>`

TS 插件与原生二进制各自独立走标记树。没有交叉检查的话，一次分叉（一次改写标记的竞态、一个两者解析出不同结果的符号链接、一次原生侧走树发现*没有* `server` 键而 TS 侧发现有的情况）可能让原生钩子解析到 `InstallDefault`，把 profile 仓库的数据交付给安装服务器。那正是 #992 要防的失效。

`--expected-profile <name>` 把它关上。在 `resolve_hook_route` 之后，原生钩子要求 `HookRoute::Profile(resolved)` 且 `resolved.name == <name>`。任何其他情况（`InstallDefault`、`Rejected`，或一个*不同的* profile 名）都打印一条本地化的 stderr 诊断，不捕获、不 spool、不取交接、不向 stdout 写任何东西（因此没有交接被注入）。它返回成功（退出码 0），与既有的被拒 profile `Rejected` 分支相同的「不发出任何东西」姿态。失败即拒绝意味着「不交付任何东西」，而智能体外壳本来就分不清一次拒绝与一次缺席的交接。守卫同时适用于捕获与交接取回，并且是增量添加的：不带这个旗标时，原生钩子的行为与今天完全一致。

`<name>` 在原生侧是一个经过校验的 `ProfileName`（复用 `server_profiles::ProfileName`），所以畸形取值在任何解析之前就被拒绝。

### 为 V2 烘焙 `NATIVE_HOOK`

`NATIVE_HOOK` 必须在任何 OpenCode 安装可能遇到 profile 仓库的场合都可用，独立于 `--capture-assistant`。插件按安装生成，在任何仓库可知之前，所以 exe 路径对 OpenCode V1 与 V2 无条件烘焙。如果二进制在运行时缺席，一个 server-routed 事件回退到**丢弃**（今天的安全行为），绝不回退到 HTTP：被路由事件的孵化错误处理器直接丢弃而不是调用 `postHook`。

### 事件路由

`postHook` 增加一个被路由分支。生成 TS 的伪代码：

```
async function postHook(event, payload) {
  const scoped = applyMarkerParams(payload);
  const policy = capturePolicy(event, scoped.cwd, ...);
  if (policy.disposition === "drop") {
    // New: a drop *caused by* server routing goes native for V2.
    const profile = policy.serverRoutedProfile;   // name, or undefined
    if (profile && NATIVE_HOOK) return spawnNativeHook(event, scoped, profile);
    return;                                        // every other drop, or no binary
  }
  enqueueHook(event, url, policy.payload);
}
```

`capturePolicy` 被扩展为报告它*为什么*丢弃：当原因是 `captureServerRouted` 时，它在 `disposition: "drop"` 旁边返回 profile 名（`serverRoutedProfile`）。读取这个名字是对既有标记遍历的一个有界扩展（`captureServerRouted` 已经找到 `server =` 那一行；它现在返回捕获到的值而不是布尔值）。所有其他丢弃原因（owned-externally、捕获排除、metadata-only→drop）不报告 profile 并继续丢弃。

`spawnNativeHook` 是推广到任意事件的 `postStop` 模板：`["--data-dir", …, "hook", "--agent", AGENT, "--event", <event>, "--server-url", SERVER, "--capture-mode", CAPTURE_MODE, "--expected-profile", <name>]`（设置了 `--project-strategy` 时加上它；`--capture-assistant` 只用于 stop 事件），载荷经 stdin、环境变量 token、5 秒超时、`unload` 信号。

因为 server-routed 事件走原生而所有其他事件走 HTTP，一个事件恰好由一条路径交付，所以不需要去重。

### 交接

对一个 server-routed 仓库，`context` 钩子的 `fetchHandoff` 孵化原生钩子做一次交接取回并从 stdout 读交接文本（原生侧持有那次唯一的认领）。生成的 `fetchHandoff` 增加一个与 `postHook` 对称的被路由分支：server-routed + `NATIVE_HOOK` → 孵化原生、捕获 stdout、返回它供注入进 `event.system`；否则维持今天的行为。原生交接取回使用同一个 `--expected-profile` 守卫，所以一次分叉的解析得到的是没有交接，而不是来自错误服务器的交接。

认领一次（claim-once）是原生钩子既有的契约。已记录的限制照旧成立并在用户文档里重述：原生钩子认领交接之后、TS 层注入之前的崩溃会丢失那份交接（issue 点名的同一窗口）。相对既有的原生 session-start 路径，没有引入新的丢失窗口。

### 会话生命周期

`session.created`/`startSession`、`session.deleted`/`endSession`、`session.moved`、`session.compaction.*` 经 `postHook` 路由并原样继承被路由分支。跨 profile 的会话移动保持不支持：移动会以新 cwd 发出 `session-start`，而如果旧与新的解析到不同 profile，原生守卫会拒绝不匹配的那个，所以移动不会被无声地改基到另一个 profile 上。

## 安全边界

这为其中一个前门改动了 **security-boundaries 第 11d 行**（#992 的 server-profile 路由守卫）的强制代码：生成的 TS `captureServerRouted`，它对 OpenCode 插件（V1 与 V2）不再是只丢弃，而变成「孵化原生 + `--expected-profile`」。该行与其对抗性测试在同一改动里更新。测试必须持续咬合的不变量：

- 一个 profile 仓库的捕获只到达 profile 服务器，用 profile 的 token，绝不送到安装默认值。二进制缺席时（丢弃，而不是 HTTP）与原生走树和 TS 走树分叉时（守卫拒绝，而不是回退）这一点都成立；
- `--expected-profile` 拒绝 `InstallDefault`、`Rejected` 与不同的 profile 名，对捕获与交接都一样，且拒绝时不发出任何东西；
- 未被路由的仓库不受影响（对照）。

token 绝不出现在 argv 里（`--expected-profile` 是一个名字，不是秘密；token 由原生侧从它的文件读取）。孵化是 `shell: false`、argv 数组、`windowsHide: true`、经 stdin 管道、有时间与信号上限，与 `postStop` 现状一样。

## 阶段（每段都是带测试的垂直切片）

1. **原生 `--expected-profile`。** 给 `hook.rs` 加旗标，校验名字，在 `resolve_hook_route` 之后对捕获与交接强制匹配，失败即拒绝（不发出任何东西）。测试：解析出的 profile 匹配时用它的 token 捕获/暂存（spool）到该 profile（对照）；`InstallDefault`、`Rejected`、名字不匹配与畸形名字各自不发出任何东西也不注入交接。这些是 `hook.rs` / `server_profiles.rs` 的集成套件。
2. **`capturePolicy` 报告被路由的 profile 名。** 扩展 `render_shared.rs` 里的 `captureServerRouted`/`capturePolicy` 以返回 `serverRoutedProfile`；保持每个既有 `server-routed-*` 向量仍然丢弃并报告名字。Node 运行时证据测试更新。
3. **被路由事件的 V2 原生孵化。** 对 V2 无条件烘焙 `NATIVE_HOOK`；给 `postHook` 与 `spawnNativeHook` 加被路由分支；二进制缺席 → 丢弃。测试断言生成插件的孵化 argv 形状（如 `:14350` 对 stop 所做）与二进制缺席即丢弃的路径。
4. **经原生的交接。** `fetchHandoff` 里加被路由分支；stdout 上的原生交接只注入一次。测试：被路由的仓库注入 profile 服务器的交接；分叉/缺席的 profile 不注入任何东西。
5. **文档 + 边界。** `docs/marker-file.md` 与 `docs/install.md`（OpenCode V2 + 服务器 profile）、pt-BR 镜像、security-boundaries 第 11d 行、CHANGELOG `### Added` 条目，以及崩溃窗口限制注记。

## 验收测试（issue 的矩阵，逐一映射）

- 两个一次性仓库，各自是一个受限 profile + 凭据，一台服务器；逐项目正向捕获，跨项目读取**与**写入都被拒绝 → `server_profiles.rs` 的双真实服务器模式扩展到 V2 孵化。
- 缺失／无效／变更／未授权的 profile 失败即拒绝、不回退默认值 → 阶段 1 原生测试 + 阶段 3 二进制缺席即丢弃。
- `private/**` 的 pre/post Read 事件与来自公开路径的敏感内容 → 经原生路径复用捕获策略的隐私向量。
- 没有具名 profile 的仓库保持既有行为 → 每个阶段里的对照。
- 子进程退出本身不是已入库的证明 → 测试断言在服务器收到的事件与 token 上，而不是子进程退出码上。

## 供签核的开放问题

1. **范围（已解决）。** OpenCode V1 与 V2 都算。被路由-原生分支与共享的 `spawnNativeHook` 辅助函数住在共享捕获前奏里，且 `NATIVE_HOOK` 对两个插件都无条件烘焙，所以哪一个都不需要 `--capture-assistant` 才能做 profile 捕获。
2. **被路由 tool 事件的 `--capture-mode`。** 被路由的孵化传入安装的 `CAPTURE_MODE`；原生侧仍应用 profile 自己的标记排除。默认：不做逐 profile 的 capture-mode 覆盖（profile 的排除已经治理它自己的仓库）。
