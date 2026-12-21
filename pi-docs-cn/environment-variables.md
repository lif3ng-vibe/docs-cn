---
title: "环境变量"
---

Pi 以三种方式使用环境变量：

- `PI_OFFLINE` 之类的变量配置 Pi 进程。
- Pi 设置进程标记，让子进程能识别 Pi 是启动该进程的智能体。
- 可供 LLM 调用的 shell 工具所运行的命令会收到描述当前会话的 `PI_*` 变量。

提供商 API 密钥变量另见[提供商](providers.md#%E4%BB%8E%E7%8E%AF%E5%A2%83%E5%8F%98%E9%87%8F%E4%BD%BF%E7%94%A8-api-%E5%AF%86%E9%92%A5)。

## 进程标记

CLI 与 RPC 入口会设置两个进程标记：

- `AI_AGENT=pi` 是通用标记，让工具链识别 Pi 是启动该进程的智能体。
- `PI_CODING_AGENT=true` 是 Pi 专属标记，让子进程检测到自己运行在 Pi 之中。

子进程继承这两个标记。它们不随会话而变，通过 SDK 嵌入 Pi 时也不会自动设置。

## shell 工具的会话环境

`bash` 和 `powershell` 工具运行的命令会收到当前 Pi 会话状态：

| 变量 | 说明 |
|----------|-------------|
| `PI_SESSION_ID` | 当前会话 ID |
| `PI_SESSION_FILE` | 当前会话 JSONL 文件的绝对路径；临时会话未设置 |
| `PI_PROVIDER` | 当前选中的模型提供商 |
| `PI_MODEL` | 当前选中的模型 ID |
| `PI_REASONING_LEVEL` | 当前生效的推理级别：`off`、`minimal`、`low`、`medium`、`high`、`xhigh` 或 `max` |

这些值在每条命令启动时解析。因此切换模型或更改推理级别会影响下一条 shell 命令，而无需重启 Pi。`PI_PROVIDER` 和 `PI_MODEL` 标识所选的 Pi 模型，而不是路由器可能在内部选择的其他上游模型。

被问及正在运行哪个模型或提供商时，请检查这些变量，而不要从系统提示词推断：

```bash
printf '%s/%s\n' "$PI_PROVIDER" "$PI_MODEL"
printf 'reasoning=%s session=%s\n' "$PI_REASONING_LEVEL" "$PI_SESSION_ID"
```

会话可持久化时，可以直接查看会话文件：

```bash
if [ -n "$PI_SESSION_FILE" ]; then
  tail -n 1 "$PI_SESSION_FILE"
fi
```

这些变量注入可供 LLM 调用的 `bash` 和 `powershell` 工具。不注入用户输入的 `!` 或 `!!` 命令。

### 自定义 shell 工具

用 `createBashTool()` 或 `createPowerShellTool()` 创建的工具在注册到 Pi 时默认暴露会话环境。注入发生在 `spawnHook` 之前，因此钩子会在 `ctx.env` 中收到这些变量：

```typescript
const bashTool = createBashTool(cwd, {
  spawnHook: (ctx) => ({
    ...ctx,
    env: { ...ctx.env, CI: "1" },
  }),
});
```

可以独立于 spawn 钩子禁用会话元数据：

```typescript
const powershellTool = createPowerShellTool(cwd, {
  exposeSessionEnvironment: false,
  spawnHook: (ctx) => ctx,
});
```

禁用后，Pi 会移除这些变量的继承值，以免嵌套的 Pi 进程暴露过期的父会话元数据。

## Pi 进程配置

以下变量由 Pi 自身读取：

| 变量 | 说明 |
|----------|-------------|
| `PI_CODING_AGENT_DIR` | 覆盖配置目录；默认为 `~/.pi/agent`；会被 `--agent-dir` 覆盖 |
| `PI_CODING_AGENT_SESSION_DIR` | 覆盖会话存储；会被 `--session-dir` 覆盖 |
| `PI_PACKAGE_DIR` | 覆盖包目录，适用于 Nix/Guix store 路径 |
| `PI_OFFLINE` | 禁用对 `pi.dev` 的自动启动网络请求，包括最新版本检查与模型目录刷新 |
| `PI_SKIP_VERSION_CHECK` | 禁用交互式启动时对 `pi.dev` 的最新版本检查（不会阻止模型目录刷新） |
| `PI_SELF_UPDATE_COMMAND` | `pi update` 更新 Pi 本身时运行的命令，按空白字符拆分，支持 `{packageName}`、`{version}` 和 `{installSpec}` 占位符。优先级高于 `selfUpdateCommand` 设置。参见[自定义更新命令](cli.md#%E8%87%AA%E5%AE%9A%E4%B9%89%E6%9B%B4%E6%96%B0%E5%91%BD%E4%BB%A4) |
| `PI_CODEMODE_MAX_WORKERS` | 进程内所有会话同时存活的最大 codemode worker 数；默认为 `2`。每个 worker 的脚本最多可用 256 MB。当一个进程运行多个会话（例如进程内子智能体）时调大该值。后续脚本会等待空闲 worker。参见[Codemode](codemode.md) |
| `PI_CACHE_RETENTION` | 在受支持时设为 `long` 以启用扩展的提供商提示词缓存 |
| `PI_SHARE_VIEWER_URL` | 覆盖 `/share` 使用的基 URL |
| `PI_RADIUS_GATEWAY` | 覆盖 `/bug` 上传使用的 Radius 网关源（origin） |
| `PI_CLEAR_ON_SHRINK` | 设为 `1` 以在渲染内容收缩时清除空行；`terminal.clearOnShrink` 设置优先。参见[设置](settings.md) |
| `PI_HARDWARE_CURSOR` | 设为 `1` 显示硬件光标；参见[终端设置](terminal-setup.md) |
| `PI_CLIPBOARD_OSC52` | 设为 `1` 以在写入本地剪贴板之后，同时通过 OSC 52 将复制的文本发送到终端，与 Pi 经 SSH 运行时的行为一致。当远程客户端在没有 SSH 变量的情况下连接 Pi 时使用，例如从另一台机器接入的多路复用器（multiplexer）或远程 IDE 守护进程 |
| `PI_HYPERLINKS` | 用 `1`、`0` 或 `auto` 覆盖 OSC 8 超链接检测 |
| `PI_PROGRAM_STATUS` | 覆盖 OSC 7501 程序状态检测：`1` 总是上报，`0` 从不上报；其他情况下 Pi 只在终端确认支持后才上报。参见[终端设置](terminal-setup.md#%E7%A8%8B%E5%BA%8F%E7%8A%B6%E6%80%81) |
| `OSC7577_TOKEN` | 由支持 OSC 7577 程序恢复的终端设置，而非由你设置。Pi 会上报如何恢复该会话，并从它启动的每个进程的环境中移除该变量。参见[终端设置](terminal-setup.md#%E7%A8%8B%E5%BA%8F%E6%81%A2%E5%A4%8D) |
| `PI_IMAGE_PROTOCOL` | 用 `kitty`、`iterm2`、`none` 或 `auto` 覆盖内联图片检测 |
| `PI_TRUE_COLOR` | 用 `1`、`0` 或 `auto` 覆盖真彩检测 |
| `PI_TUI_ESC_TIMEOUT` | 单独一个 ESC 之后等待多久才当作 Escape 键，单位毫秒；经 SSH 时默认 `100`，其他情况默认 `10`。若 Alt 键输入被误读为 Escape，可调大 |
| `VISUAL`, `EDITOR` | `externalEditor` 未设置时的外部编辑器回退 |
| `HTTP_PROXY`, `HTTPS_PROXY` | 为出站 HTTP 请求设置代理 |

`ANTHROPIC_API_KEY`、`OPENAI_API_KEY` 等提供商凭据与提供商专属配置见[提供商](providers.md#%E4%BB%8E%E7%8E%AF%E5%A2%83%E5%8F%98%E9%87%8F%E4%BD%BF%E7%94%A8-api-%E5%AF%86%E9%92%A5)。
