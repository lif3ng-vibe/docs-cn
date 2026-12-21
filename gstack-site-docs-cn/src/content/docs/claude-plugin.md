---
title: "Claude Code 插件"
---


gstack 附带一个 Claude Code 安装器插件，让你可以通过 Claude Code 的 `/plugin` 命令添加 gstack，并从本仓库的 GitHub marketplace 安装（`/plugin marketplace add garrytan/gstack`）。

## 安装

在 Claude Code 2.1.275 及以上版本：

```bash
/plugin install gstack --marketplace garrytan/gstack
```

在更早的 Claude Code 版本：

```bash
/plugin marketplace add garrytan/gstack
/plugin install gstack@gstack
```

然后在 Claude Code 里运行 `/gstack:gstack-setup`（或运行 session-start 提示打印的 setup 命令）来克隆 gstack 并构建其编译产物工具。

插件 hook 与 `./setup` 的要求：Claude Code、Git（Windows 上需 `PATH` 里有 Git Bash）、Bun v1.4.2+（Windows 上另需 Node.js）。平台说明与更新渠道见 [docs/install.md](/install/)。

## 安装器插件做了什么

仓库根目录放有 `.claude-plugin/marketplace.json`，指向自成一体的插件文件夹 `plugins/gstack/`：

| 路径 | 作用 |
| --- | --- |
| `.claude-plugin/marketplace.json` | `/plugin marketplace add garrytan/gstack` 读取的 marketplace 目录。把 `gstack` 指向 `./plugins/gstack`。 |
| `plugins/gstack/.claude-plugin/plugin.json` | 插件清单（`name: "gstack"`、元数据、许可证）。 |
| `plugins/gstack/hooks/hooks.json` | 注册 `SessionStart` hook 命令（`bash "${CLAUDE_PLUGIN_ROOT}/scripts/session-start.sh"`）。 |
| `plugins/gstack/scripts/session-start.sh` | 在 `SessionStart` 事件上运行的快速、离线、失败即放行检查。只检查绝对路径的用户级 Claude 技能目录（`${CLAUDE_CONFIG_DIR:-~/.claude}/skills/gstack`）里有没有编译好的浏览器二进制、`bin/gstack-skill-start`、已链接的 Claude 技能与 `bin/gstack-paths`（绝不扫描不可信的项目仓库或相对路径）；缺失时打印一条 shell 引号包好的一步修复（带 `unset CLAUDE_PLUGIN_ROOT CLAUDE_PLUGIN_DATA`），就绪时保持沉默。 |
| `plugins/gstack/commands/gstack-setup.md` | 定义 `/gstack:gstack-setup`：检查前提条件、以 `${CLAUDE_CONFIG_DIR:-~/.claude}/skills/gstack` 为目标（未经明确确认绝不执行仓库本地的 `./setup`）、按需克隆 `garrytan/gstack`、运行 `./setup`，并用 `gstack-paths --explain` 与 `gstack-doctor` 校验。 |
| `plugins/gstack/README.md`、`LICENSE`、`assets/icon.png` | 插件包的 README、MIT 许可证与 512x512 方形 PNG 图标。 |

### 为什么状态不会在插件下分裂

Claude Code 为名为 `gstack` 的插件运行 hook 时，会导出 `CLAUDE_PLUGIN_ROOT`（内含 `gstack`）与 `CLAUDE_PLUGIN_DATA`（`~/.claude/plugins/data/gstack-...`）。放任不管的话，gstack 的状态根目录链条在插件 hook 里会选中 `CLAUDE_PLUGIN_DATA`，而终端运行与普通技能仍用 `~/.gstack`（或 `GSTACK_HOME`）。

为防止状态分裂，`plugins/gstack/scripts/session-start.sh` 与 `plugins/gstack/commands/gstack-setup.md` 里的每个 shell 块都在调用 gstack 之前运行 `unset CLAUDE_PLUGIN_ROOT CLAUDE_PLUGIN_DATA`。这会在插件会话与 CLI 运行之间保持你正常的状态根目录优先级（`GSTACK_STATE_ROOT` -> `GSTACK_HOME` -> `GSTACK_STATE_DIR` -> `~/.gstack`）。见 [docs/state-root.md](https://github.com/garrytan/gstack/blob/main/docs/state-root.md#claude-code-plugin-installs)。

### 为什么插件放在 `plugins/gstack/` 而不是仓库根目录

把 `.claude-plugin/marketplace.json` 放在仓库根目录、把插件包放在 `plugins/gstack/` 里，避免了仓库根 `plugin.json` 的四种具体失败：

1. **既有的 `~/.claude/skills/gstack/` 安装保持不动**。Claude Code 把 `~/.claude/skills/` 下任何含 `.claude-plugin/plugin.json` 的文件夹当作 `@skills-dir` 插件。把 `plugin.json` 放到仓库根会把每个既有的 git clone 安装自动变成插件，与 marketplace 安装冲突并激活 `CLAUDE_PLUGIN_DATA`。
2. **严格校验能通过**。`CLAUDE.md` 在仓库根目录，而插件根目录含 `CLAUDE.md` 时 `claude plugin validate --strict` 会带警告失败。
3. **Anthropic 目录的体积与文件规则能通过**。插件文件夹内任何文件超过 5 MiB（`lib/diagram-render/dist/diagram-render.html` 有 7.52 MiB）时 Anthropic 的目录会停止校验；它不收超过 512 个文件或带锁文件（`package.json` + `bun.lock` + `bunfig.toml`）的插件，并对有顶层 `bin/` 目录的插件封锁 claude.ai 与 Cowork 安装。
4. **缓存占用小**。安装插件只拷贝 7 个文件（约 165 KiB），而不是整个 86 MiB 仓库。

## 原生插件可行性探路（Step 2 决定）

**结论：Step 2（不经 `./setup`、直接从 `CLAUDE_PLUGIN_ROOT` 提供所有 gstack 技能）继续搁置。**

这次探路（spike）最初以 Claude Code v2.1.326 审计 `garrytan/gstack`（提交 `7f7b0f1`，对应 `TODOS.md` #526），检验 gstack 的技能能否不加改动地从 `CLAUDE_PLUGIN_ROOT` 运行；下文的仓库计数已在 `1179ab341`（2026-12-02）上重新核验。今天有六个阻碍挡住原生插件：

1. **编译出的二进制与运行时资产没有提交进 git**。`scripts/build.sh` 编译五个可执行文件（`browse/dist/browse`、`browse/dist/find-browse`、`design/dist/design`、`make-pdf/dist/pdf`、`bin/gstack-global-discover`），把 xterm 资产内嵌进 `extension/lib/`，构建 Node 回退服务器，并依赖 Playwright Chromium。这些产物没有一个被 git 跟踪：12 个技能调用 `browse/dist/browse`（10 个生成的 Claude `SKILL.md` 与 3 个 `*/sections/*.md`），6 个调用 `design/dist/design`（5 个 `SKILL.md` 与 1 个 section 文件），1 个调用 `make-pdf/dist/pdf`，217 个 `bin/` 助手里有 111 个带 Bun shebang 或 `.ts` 入口。Claude Code 的自动插件依赖安装器替代不了 `./setup`：它以 `--ignore-scripts` 运行，在 `package.json` 声明 `patchedDependencies` 时跳过 Bun 锁文件（gstack 给 `playwright-core@1.65.0` 打了补丁），并强制 60 秒超时。
2. **全部 63 个生成的 Claude `SKILL.md` 都写死了 `~/.claude/skills/gstack`**。因为 `hosts/claude.ts` 设了 `usesEnvVars: false`，全部 63 个生成的 Claude `SKILL.md`（`SKILL.md` 加 `scripts/skill-check.ts` 检查的 62 个子技能）含 730 处字面 `~/.claude/skills/gstack` 引用（728 处带尾斜杠，另有 145 个 `*/sections/*.md` 中 114 个里的 611 处），其中 57 个技能使用 `!` 行内 `gstack-skill-load` 命令、37 个在 `SKILL.md` 里调用 `gstack-paths`（算上 `*/sections/*.md` 为 62 个）。没有任何技能引用 `CLAUDE_PLUGIN_ROOT` 或 `CLAUDE_SKILL_DIR`。
3. **技能 frontmatter hook 与 `settings.json` hook 都指望 `~/.claude/skills/gstack`**。五个技能（`autoplan`、`careful`、`freeze`、`guard`、`plan-ceo-review`）定义了指向 `$HOME/.claude/skills/gstack/...` 的 frontmatter hook，而 `autoplan` 的 `PreToolUse` 发布 hook 在脚本缺席时失败即关闭。`hosts/claude/hooks/` 里另有十二个包装器由 `./setup` 注册进 `~/.claude/settings.json`，每个 hook 可在 `gstack-config` 里单独退出；把它们挪进静态插件 `hooks/hooks.json` 会绕过逐 hook 退出并与 `./setup` 双重触发。
4. **强制的插件命名空间会弄坏无前缀 slash command**。Claude Code 把每个插件技能都收进 `/gstack:<skill>` 命名空间（例如 `/gstack:office-hours`、`/gstack:review`），而 gstack 的跨技能路由、模板与文档调用的都是无前缀的 `/office-hours`、`/review`、`/qa` 与 `/gstack-ship`。
5. **仓库根打包过不了严格校验与目录校验**。已用 `@anthropic-ai/claude-code@2.1.326` 实测：根 `CLAUDE.md` 过不了 `claude plugin validate --strict`，`lib/diagram-render/dist/diagram-render.html`（7.52 MiB）触发目录每文件 5 MiB 上限，顶层 `bin/` 被 claude.ai/Cowork 拒绝，根 `plugin.json` 与既有 `~/.claude/skills/gstack/` 检出冲突。
6. **跨环境状态根目录桥接仍被搁置**。在没有那个被搁置的跨环境指针（`TODOS.md`）的情况下，于 `CLAUDE_PLUGIN_ROOT` 内原生运行完整技能，会把 `CLAUDE_PLUGIN_DATA` 与 `~/.gstack` 劈开。

**什么会重新打开 Step 2**：Claude Code 提供安装后构建 hook，或为 gstack 的工具提供预编译平台二进制；`hosts/claude.ts` 有感知 `CLAUDE_PLUGIN_ROOT` 的渲染目标，覆盖生成的技能正文与 frontmatter hook；一个不含 `CLAUDE.md`、顶层 `bin/`、锁文件与超 5 MiB 文件的隔离插件构建产物；以及针对 `/gstack:<skill>` 命名空间与跨环境状态解析的方案。

## 校验

用 Claude Code 在本地同时校验 marketplace 与插件包：

```bash
claude plugin validate --strict .
claude plugin validate --strict --profile directory ./plugins/gstack
```

仓库还在 CI 里经 `test/claude-plugin.test.ts` 运行确定性的 schema、hook、状态根目录钉定与目录预提交检查。首次发布后只要 `plugins/gstack/` 下的文件有变动，就提升 `plugins/gstack/.claude-plugin/plugin.json` 里的 `version`，让 Claude Code 作废缓存的插件安装。

## 为什么用 GitHub marketplace 而不是 Anthropic 托管目录

gstack 的安装器插件带一个 `SessionStart` hook（`plugins/gstack/hooks/hooks.json` 与 `plugins/gstack/scripts/session-start.sh`），让 Claude Code 能在会话开始时核验 `~/.claude/skills/gstack`，并在缺东西时打印确切的一步修复。Anthropic 的托管插件目录目前对社区提交封锁本地 hook 与 shell 脚本，所以 gstack 改为直接从本仓库的 GitHub marketplace 分发。

从 GitHub 安装：`/plugin marketplace add garrytan/gstack` 与 `/plugin install gstack@gstack`（Claude Code 2.1.275 及以上也可用 `/plugin install gstack --marketplace garrytan/gstack`）。
