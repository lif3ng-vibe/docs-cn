---
title: "gstack 消息排查手册"
---


找到你看到的消息，然后按它的修法处理。gstack 运行的每项检查都以三种状态之一结束：

- **ran**：检查已执行。它仍可能发现了问题。
- **not run**：gstack 选择不运行它（你把它关掉了，或没有适用内容）。
- **unavailable**：gstack 尝试过但无法运行。这属于覆盖缺失，绝不算通过。

非 `ran` 的消息形如：

```
<check>: not run (<reason>). Fix: <command>
<check> unavailable: <reason> (<detail>). No review ran; this is missing coverage, not a pass. Fix: <command>
<check>: ran, verdict unverified (<reason>). Fix: read the output above
```

在本页搜索 `unavailable:` 或 `not run (` 之后的文字。每个小节都有稳定的链接锚点；原因码与锚点来自
`lib/gate-outcomes.ts` 与 `lib/result-codes.ts`，一个免费测试会验证每个发出的锚点都能解析到它的目标文件。

> **在跑 Capy 编队、预门禁、合并队列或评测波次？** 编队（crew）、预门禁、发布队列（ship-queue）、
> 回执、token 预算、无人值守产物与现场波次（field-wave）的码都在
> [crew/docs/troubleshooting.md](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md)。

<a id="gstack-doctor"></a>
### 技能运行前先检查就绪状态

运行 `~/.claude/skills/gstack/bin/gstack-doctor`（其他宿主：在你的 gstack checkout 中执行
`./setup --status` 会打印诊断器的绝对路径）。它会为安装、状态根目录（state root）、Bun、hooks、Codex、
缓存的 Codex 模型检查、artifacts 同步、browse bundle、其余编译出的二进制、Claude Code、最大的会话日志
以及最近的 /autoplan 守卫码各打印一行。每行都是 `ok`、`warn`、`not configured` 或 `fail` 并附修法；
只有 `fail` 以非零码退出。它不发起任何付费调用：Codex 行报告的是缓存的模型检查及其时效，`--live`
才会真正运行一次该检查。把它的输出粘贴进 bug 报告。

<a id="doctor-scan-repo"></a>
### 在打开不受信任的仓库之前先扫描它（`gstack-doctor --scan-repo`）

在打开不受信任的仓库、或在其中运行 Git、IDE、Dev Container 或 agent 之前，先运行
`~/.claude/skills/gstack/bin/gstack-doctor --scan-repo [path] [--json]`（省略 `path` 则扫描当前目录）。
扫描严格静态、只读、纯 TypeScript：它绝不运行 `git`、shell 或目标仓库里的文件，拒绝指向仓库根之外的
符号链接，并且在配置文件不可读、过大或畸形时失败即关闭。它为打开之前的静止不受信任 checkout 而设计
（按组件做符号链接包含检查、`O_NOFOLLOW | O_NONBLOCK` 打开、Linux `/proc/self/fd` 验证与 POSIX inode
检查，而不是针对并发本地文件系统改动者的原生 FFI）。

它检查五类威胁：

- **Git 配置、hooks 与属性** — `.git/config`、`config.worktree`、裸仓库的 `config`/`hooks/`、
  `.gitmodules`、`.gitconfig`、`.git/hooks/*`（非 `.sample` 文件）、`.gitattributes`（根目录与嵌套），
  以及 `.git` worktree 的 `gitdir:` / `commondir` 指针，用于发现可执行 hook、shell 别名、凭据辅助器、
  `ext::` 传输、自定义 filter/diff/merge 驱动，或越出仓库根的重定向。
- **IDE 自动运行与可执行覆盖** — `.vscode/tasks.json`（识别 JSONC 与 Unicode 转义）里的
  `runOptions.runOn: folderOpen` 或自定义 shell 覆盖；以及用于可执行文件与终端环境覆盖的
  `.vscode/settings.json`（含语言覆盖块）和根目录或子目录的 `*.code-workspace` 文件
  （含 `path` 与 `file://` 成员文件夹）。
- **Dev Container** — `.devcontainer.json`、`.devcontainer/*/devcontainer.json`，以及经结构化解析的
  `dockerComposeFile` YAML 文件，用于发现宿主侧的 `initializeCommand`、`privileged` 标志、不受限的
  capability，以及敏感的宿主挂载（`mounts`、`workspaceMount` 与 `runArgs` 触及 `docker.sock`、
  `~/.ssh`、`~/.aws`、`~/.gnupg`、`~/.kube`、裸 `$HOME` 或 `/home/<user>` / `/Users/<user>`、`/run`、
  `/etc` 或 `/`）。
- **仓库内的 agent 与 MCP 配置** — `.mcp.json`、`.cursor/mcp.json`、`.vscode/mcp.json`、
  `.claude/settings*.json`、`.codex/config.toml` 与 `.codex/hooks.json`，用于发现本地命令、
  生命周期 hook、环境覆盖或被禁用的沙箱。
- **不可见 Unicode 与双向文本欺骗** — Unicode Tags（`U+E0000..U+E007F`）、双向覆写/隔离/标记字符
  （Trojan Source），以及 agent 指令中的零宽字符或变体选择符走私簇。

退出码：`0` 干净，`1` 有发现或失败即关闭的警告，`2` 用法错误。传 `--json` 获得机器可读输出
（`{ ok, root, scanned_files, findings, warnings }`）。

---

## 快速答案

针对最常见的安装、技能与浏览器问题的速效修法。下方各节深入覆盖每一条状态、警告与报错消息。

**技能没显示出来**？在 gstack 检出目录里跑 `./setup --status`。它会打印每个安装（宿主、范围、版本、skills 目录、来源检出），对 `stale`、`missing` 或 `unregistered` 的行给出准确的修复命令。常规修法是从该行的来源为该宿主重跑 setup，如 `cd ~/.claude/skills/gstack && ./setup`（Claude）或 `cd ~/gstack && ./setup --host codex`。项目级安装在项目的 `.claude/skills/gstack` 或 `.agents/skills/gstack`；在项目内跑它的 `setup`。

**Cursor 加载时卡死，或升级后某个 agent 的 gstack 技能不见了**？现在每个检出只为其安装过的 agent 渲染技能（#1694）。`./setup --status` 列出它们；`./setup --host <name>` 加回来。被剪除的拷贝在 `~/.gstack/backups/host-renders/<time>-<id>/`，每个路径都记录在其 `prune.log`（见[宿主渲染被剪除](#host-renders-pruned)）。

**`/browse`（或 `/qa`、`/design-review`）报 `NEEDS_ASIDE` 或 `ASIDE_NOT_RUNNING`**？这是探测在告诉你它即将改用回退浏览器。想用 Aside？打开应用并登录——`aside --version` 应打印版本号、`aside repl 'console.log("ok")'` 应打印 `ok`——然后重跑。gstack 从不替你安装 Aside。想在 Aside 开着时故意走回退？`GSTACK_SKIP_ASIDE=1` 让所有技能、渲染器和 `./setup` 都把 Aside 当作不存在。Aside 不存在时探测会打印 `NEEDS_ASIDE: <OS>`，技能据该行决定是否做 macOS 专属的下载推介；`GSTACK_PLATFORM` 可覆盖它报的 OS，用于测试和特殊宿主（在你的 shell 里设——gstack 从不读项目 `.env` 里的它）。

**`/browse` 缺失，或在回退浏览器上失败**？`/browse` 属于可选的 `browser` 包——用 `cd ~/.claude/skills/gstack && ./setup --pack browser`（或 `./setup --add-include browse`）安装。若它已装好而回退浏览器失败，用 `cd ~/.claude/skills/gstack && bun install --production --frozen-lockfile && bun run build` 重建。

**`/make-pdf` 或 `/diagram` 渲染不了**？同样两条路：Aside 开着时经 Aside 打印（`bun run ~/.claude/skills/gstack/bin/gstack-render.ts some.html --screenshot /tmp/out.png` 可直接验证，其输出第一行 `ENGINE=aside` 或 `ENGINE=browse` 指明实际渲染的浏览器）；没有它时用内置浏览器，修法是 `bun run build`。

**安装过期**？跑 `/gstack-upgrade`——或在 `~/.gstack/config.yaml` 设 `auto_upgrade: true`。
在 Codex 及其他非 Claude 宿主上，从终端升级：在 `./setup --status` 的 `source` 列找到检出，
然后 `cd <source> && git pull && ./setup --host <host>`，并开一个新会话。

**用回退浏览器往特定输入框打字**？`browse type --selector '<css>' <text>`
打进该元素；裸的 `browse type <text>` 打进当前焦点所在。

**状态跑错了地方，或某个设置不生效**？`~/.claude/skills/gstack/bin/gstack-paths --explain` 显示 gstack 把状态放在哪个目录、为什么。见 [docs/state-root.md](https://github.com/garrytan/gstack/blob/main/docs/state-root.md)。

**想要更短的命令**？`cd ~/.claude/skills/gstack && ./setup --no-prefix`——从 `/gstack-qa` 切到 `/qa`。你的选择会被记住，影响以后的升级。

**有些技能用不上**？`gstack-config set disabled_skills make-pdf,pair-agent` 让它们不再注册到任何宿主，其描述也不再加载进每个会话。Claude Code 立即生效；其他宿主在下次 `./setup --host <name>` 或 `/gstack-upgrade` 时生效。文件仍留在盘上，所以技能调用被禁用的技能仍能工作（会收到警告）。拼错会以最接近的技能名拒绝；`gstack-upgrade` 不可禁用；`gstack-config set disabled_skills ""` 重新启用全部。

**从不用规划模式**？`gstack-config set plan_mode_preamble off` 让下次 `./setup` 在每个已安装技能里省去 "Plan Mode Safe Operations" 与 "Skill Invocation During Plan Mode" 两节（每技能约 1.6 KB）；命令会打印生效所需的准确 `./setup --refresh-registered` 行。之后 Claude Code 改从 `~/.gstack/render/claude` 提供渲染版本而非提交在库里的文件。标记 "PLAN MODE EXCEPTION — ALWAYS RUN" 的命令保留标记。`gstack-config set plan_mode_preamble on`（默认）再跑一次 `./setup` 即恢复。这对 Claude Code、Copilot 与 OpenCode 有意义：没有规划模式的宿主（Codex 等）从不携带这些小节。

**不想让 gstack 把 learnings 写进 `~/.gstack`**？`gstack-config set operational_learnings off` 立即停止运营性与自动的 learnings 写入（用户显式声明的非运营性 `/learn` 条目仍然有效），并在下一次 `./setup` 时把 "Operational Self-Improvement" 与 "Capture Learnings" 两节从渲染出的技能中省去（跨 `/gstack-upgrade` 持久）。`gstack-config set operational_learnings on`（默认）再跑一次 `./setup` 即恢复。

**想要带命名空间的命令**？`cd ~/.claude/skills/gstack && ./setup --prefix`——从 `/qa` 切到 `/gstack-qa`。与其他技能包并行使用 gstack 时有用。

**Codex 报 "Skipped loading skill(s) due to invalid SKILL.md"**？你的 Codex 技能描述过期了。`${CODEX_HOME:-~/.codex}/skills/gstack` 是运行时目录而不是检出：`./setup --status` 显示 Codex 行的来源检出。修法：`cd <该来源> && git pull && ./setup --host codex`——仓库级安装要在项目内跑。

**`./setup` 期间 Chromium 安装失败或卡住**？内置浏览器是尽力而为：setup 记录原因、完成全部技能注册，并打印受影响的技能（`/qa`、`/qa-only`、`/design-review`、`/browse`、make-pdf、`/diagram`、`/pair-agent`）。Aside 开着时浏览器技能继续在 Aside 里跑，缺的只是回退引擎；`/pair-agent` 则始终需要内置浏览器。修好成因后重跑 `./setup`（它会保留你已保存的包与 include；若还想要 `/browse`，加 `--pack browser`）。可调项：`GSTACK_PLAYWRIGHT_INSTALL_TIMEOUT=<seconds>` 在慢网络下提高下载上限（默认 600）；`GSTACK_SKIP_PLAYWRIGHT=1` 完全跳过 Chromium 安装（CI、无浏览器机器）；`GSTACK_CHROMIUM_NO_SANDBOX=1` 用于 Chromium 装好却无法启动、因为宿主阻止非特权 user namespace 的场合（Ubuntu 24.04+ 的 AppArmor 默认行为，#2157）。

**setup 以 "Not registered (a skill you own already uses the name; left untouched)" 结束？**
gstack 只删除或覆盖它能证明是自己创建的技能条目：指向 gstack 的符号链接、带 `.gstack-owned` 标记（`./setup` 写进它创建的每个目录）的目录，或与 gstack 的 SKILL.md 逐字节相同、或带生成的 `<!-- AUTO-GENERATED from ... -->` 横幅的 SKILL.md。你自己写的 `qa/` 或 `ship/` 不会被 `./setup`、`gstack-relink` 和两种前缀模式切换碰掉，链接器会在最终摘要里点名它。给你的技能改名或挪走，或切换模式（`./setup --prefix` / `--no-prefix`）让名字不再冲突。如果你从生成的 gstack SKILL.md 起家再自行编辑过，该文件会在 gstack 的版本链入之前移到 `~/.gstack/backups/skills/<timestamp>/<skill>/SKILL.md`，绝不删除。

## 安装检查（`gstack-doctor --check`）与 Capy 安装器

`gstack-doctor --check` 为每个组件打印一行 `PASS | FAIL | SKIP <id>`，并以
`gstack: ok <revision> for=<workflow>`（退出码 0）或 `gstack: fail <id,id>`（退出码 1）结束。
每个 FAIL 行都带一个 `fix:` 子句和下面的某个代码。直接读结尾行；绝不要把 `--check` 接到 `tail`
或其他会以自身退出状态顶替诊断器的命令后面（docs/capy-install.md）。

<a id="doctor-component-missing"></a>
### `FAIL <id> — <detail>; fix: <command> (COMPONENT_MISSING; ...)`

**含义**。所选工作流需要的某个组件（`--for <skill>`、`--require <csv>`，或默认情况下从本检出安装的
每个宿主配置）未安装、未构建、不是最新，或未认证。该行会点名它：`claude` 或 `codex`（宿主配置缺失
或过期）、`patch`（Codex 渲染缺少模型行为补丁）、`codex-cli`（需要 Codex CLI 但缺失或未登录）、
`browse-bundle` 或 `browser`（Chromium 无法启动或渲染）。

**修法**。运行该行 `fix:` 子句里的命令。对 `browser` 而言就是 `<checkout>/bin/gstack-browser-ensure`，
当安装器跳过了 Chromium 时，它会在首次使用时安装（`SKIP browser (lazy; ...)`）。

**预期结果**。该行变为 `PASS`，结尾行是 `gstack: ok`。

<a id="doctor-runtime-below-minimum"></a>
### `FAIL runtime — bun <version> ... (RUNTIME_BELOW_MINIMUM; ...)`

**含义**。`PATH` 上的 Bun 缺失、低于 gstack 的安全下限（1.3.3：更老的 Bun 会忽略禁止自动加载的编译
标志，见 [bun-too-old](#bun-too-old)），或低于受支持最低版（1.4.2，即 CI pin 与 `engines.bun`）。
仪表盘（不带 `--check` 的 `gstack-doctor`）对未测试的版本给警告；`--check` 则判它失败，因为在一个
未测试的运行时上跑门禁，正是这个检查要防的事故。默认 Capy 云镜像自带 1.3.14，所以在安装器升级 Bun
之前，新 Capy 机器会在这里失败。

**修法**。`bin/gstack-capy-install` 会在运行 `./setup` 之前，按 setup 的校验和验证配方升级 Bun。
手动：下载 `https://bun.sh/install`，对照 `bin/gstack-bun-version.sh` 里的 `GSTACK_BUN_INSTALL_SHA`
验证其 SHA-256，然后 `BUN_VERSION=1.4.2 bash <file>` 并重跑 `./setup`。

<a id="doctor-project-pin-mismatch"></a>
### `FAIL pins — bun <version> outside engines.bun >=1.4.2 (package.json:<line>; ...) (PROJECT_PIN_MISMATCH; ...)`

**含义**。目标项目（`--project <path>`，默认当前目录的 git toplevel，绝不是 gstack 检出）pin 了一个
正在运行的版本所不满足的 Bun 或 Node 版本。pin 来自 `package.json`（`packageManager`、`engines`）、
`.tool-versions`、`.nvmrc`、`.bun-version` 以及 `.github/workflows/*.yml` 里的 `bun-version:` /
`node-version:` 行。范围（`>=1.4.2`）与精确 pin 区别对待，且 CI pin 保留其平台车道：Windows 作业的
pin 绝不会让 Linux 运行失败。仪表盘给警告；`--check` 判失败。Bun 缺失时该行是
`SKIP pins (no bun to evaluate the project pins)`，绝不沉默。

**修法**。为本平台安装被 pin 的版本（该行会连同来源点名每条约束），或修改项目的 pin。在 Capy 上，
该行的修法就是那条引导器命令本身：`bash <skill>/scripts/install.sh`（即不带 `--check` 的同一命令）。
当 pin 指名一个已验证版本时它会安装该 Bun 并以 `gstack: ok` 结束，否则以 `RUNTIME_PIN_CONFLICT` 停下
并点名需要上调的 pin。

<a id="doctor-revision-unmet"></a>
### `FAIL revision — installed <version> (requested <ref>) (REVISION_UNMET; ...)`

**含义**。`--revision <ref>` 要求诊断器认证某个特定的 gstack 版本（VERSION 字符串、tag、分支或提交），
而检出在另一个版本上。未满足的版本绝不是 `ok`。

**修法**。移动检出：`<checkout>/bin/gstack-upgrade`（默认分支的尖端；`/gstack-upgrade` 为交互式），
或 `git -C <checkout> fetch origin && git -C <checkout> checkout <ref> && ./setup`。
`bin/gstack-capy-install --revision <ref>` 绝不移动已存在的检出，而是报告
`gstack: ok <installed> (requested <ref>; run <checkout>/bin/gstack-upgrade to move)`。

<a id="capy-install-runtime-conflict"></a>
### `gstack-capy-install: Bun conflict: gstack needs >=<minimum>, <project> pins <constraint> (RUNTIME_PIN_CONFLICT; ...)`

**含义**。安装器只安装一个已验证的 Bun 归档：gstack 的受支持最低版，或项目的精确 pin——前提是该 pin
高于最低版且列在消息的 `verified archives:` 里。此处两者对不上（例如项目 pin 了 `bun@1.3.14`，或一个
gstack 没有已验证归档的版本），于是安装器什么都没改，在 `./setup` 之前停下。

**修法**。在项目里 pin 一个已验证版本，把 gstack 升级到一个验证该 pin 版本的发布，或把 gstack 装到
一台 Bun 被项目接受的机器上。`--project <path>` 指明适用哪些 pin 的项目。

<a id="browser-ensure-failed"></a>
### `gstack-browser-ensure: NEEDS_SETUP ... (BROWSER_UNAVAILABLE; ...)`

**含义**。在一台安装时没装 Chromium 的机器上（`SKIP browser (lazy; gstack-browser-ensure installs on
first use)`），首个浏览器技能运行尝试在 setup 的锁保护下经 `bun x playwright install chromium` 安装它，
或者 Chromium 已安装却无法启动。

**修法**。读上方的安装器输出：离线或走代理的机器需要能访问 Playwright CDN 的网络；在 Ubuntu 24.04+ 上，
AppArmor 的 user namespace 错误需要 `GSTACK_CHROMIUM_NO_SANDBOX=1`；然后重跑
`<checkout>/bin/gstack-browser-ensure`。安装器的 `--with-browser` 会在想要的机器上提前装好。

<a id="chromium-sandbox-unavailable"></a>
### `Chromium could not start its sandbox: this Linux host does not let unprivileged users create user namespaces …`

**含义**。Chromium 以 `No usable sandbox!` 中止（它自己的那行打印在 gstack 的之后）。宿主拒绝非特权
user namespace：AppArmor 之下的原版 Ubuntu 23.10+、容器的 seccomp 配置，或
`user.max_user_namespaces=0`。browse 在 `Server failed to start:` 之后打印它，`gstack-design-build
preflight` 则以 `DESIGN_BUILD: unrendered code=BROWSER_SANDBOX` 打印。gstack 从不擅自关掉沙箱：
对 root、CI、`CONTAINER` 与 Docker 的 `/.dockerenv` 它已经这么做，其余场合由你决定。

**修法**。要么允许非特权 user namespace（在 Ubuntu 上，
`sudo sysctl -w kernel.apparmor_restrict_unprivileged_userns=0`，或按 Chromium 那行里的链接为 Chromium
配一个 AppArmor profile；其他平台则调高 `user.max_user_namespaces`），要么在运行 gstack 的 shell 里设
`GSTACK_CHROMIUM_NO_SANDBOX=1`。该变量只用于你信任的页面：没有沙箱时，一个利用 Chromium bug 的页面
可以碰到你的文件与账号。然后重跑。

<a id="capy-install-preflight-failed"></a>
### `gstack-capy-install: preflight: <tool> not found (INSTALL_PREFLIGHT_FAILED; ...)`

**含义**。安装器在 `./setup` 之前检查 `git`、`curl`、`node` 与 `jq`，并在 Bun 缺失或低于受支持最低版时
安装 Bun。其中某个工具缺失，或 Bun 安装脚本的校验和与 `GSTACK_BUN_INSTALL_SHA` 不符（下载被丢弃，
什么都不会运行）。

**修法**。安装点名的工具（`apt-get install -y jq`，Node 从 nodejs.org 或 nvm），然后重跑
`bin/gstack-capy-install`。校验和不匹配说明上游安装器变了：先审阅新脚本，再更新
`GSTACK_BUN_INSTALL_SHA`。

<a id="capy-install-launch-file-unwritable"></a>
### `gstack: fail launch-file — could not write the launch file <path>; fix: ... (LAUNCH_FILE_UNWRITABLE)`

**含义**。诊断器通过了，但 `bin/gstack-capy-install` 写不出 launch 文件（`GSTACK_LAUNCH_FILE`，即
`GSTACK_LAUNCH` 各赋值的 mode-0600 可 source 副本，放在安装结论旁）。该文件是 ok 结论的一部分：
没有它，调用方就只剩下那一行，以及 GSTA-96 里泄露过环境的重新敲入路径，所以这次运行改为失败。
状态根目录下的目录不可写，或临时文件无法就位。

**修法**。让结论目录可写，或把 `GSTACK_STATE_ROOT` 设到一个可写目录，然后重跑
`bin/gstack-capy-install`。

<a id="project-floor-unmet"></a>
### `WARN floor — installed <v> is below the floor <f> that <project>/.gstack/ship-policy.json declares (min_gstack_version); fix: ... (PROJECT_FLOOR_UNMET)` / trailer note `floor=<f> (<file>)`

**含义**。你工作的项目在其 `.gstack/ship-policy.json` 里以 `min_gstack_version` 声明了它希望编队使用的最老 gstack（`gstack-ship-queue` 校验同一键；只含该键的文件也合法），而这台机器的 checkout 更老。项目里的一次提交就取代了全编队的"upgrade to <v>"广播：每台机器的下一次会话检查都会说明这一点并给出命令。这是项目规则，不是安全下限，所以该行是 WARN，结尾行保持 `gstack: ok`，附 `floor=<f>
(<file>)` 注记和 `fix:` 注记；只有低于受支持最低版（`REVISION_BELOW_MINIMUM`）才因过旧而让会话失败。

该行比较的是本 checkout 读策略所用的版本——与 `validatePolicy` 用的同一个：VERSION，或当 checkout
认识的最新策略键更晚时用它；所以一个未打戳但已能读该 floor 各键的主线 checkout 会通过
（`installed <v>, reads policies as <r>`）。

当该 floor 也高于 gstack 最新 stable 发布时，该行会写 `and no release meets this floor yet: the
newest stable gstack is <s>` 且不提供快进，结尾注记是 `floor=<f> (<file>; no release
meets this floor yet)`、不带 `fix:`：升级也消不掉它。

**修法**。在第一个工作流之前执行一次修法：在 Capy 上，`bash
<skill>/scripts/install.sh --for <skill>` 一步把干净 checkout 快进到 origin 并重装
（`SELF_UPGRADE: done`）；其他地方用 `bin/gstack-upgrade`。若该行说没有发布满足 floor，什么都别跑：
项目应把 `min_gstack_version` 调低到点名的 stable 发布（`gstack-ship-policy validate` 拒绝高于 stable
的 floor，
[POLICY_FLOOR_ABOVE_STABLE](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#policy-floor-above-stable)）。

<a id="project-node-pin-unmet"></a>
### `WARN pins — node <v> outside <pin> (<file>); node read from <path> (node pin only; bun pins pass); fix: ... (PROJECT_NODE_PIN_UNMET)`

**含义**。项目的 Node pin 不被 PATH 上第一个 Node 满足（例如 Capy 镜像的 Node 落后于 pin），而所有 Bun
pin 都满足。gstack 自己的命令跑在 Bun 上，项目的测试通常自己选 Node（nvm、CI matrix），所以这只是
建议：结尾行保持 ok。未满足的 Bun pin——无论有没有 Node 缺口——仍是 `FAIL pins`
（`PROJECT_PIN_MISMATCH`）。

**修法**。当这台机器要跑项目的测试时，执行该行的修法：Capy 技能安装器会把精确 pin 装进 gstack 的
运行时存储，并通过 `GSTACK_LAUNCH` PATH 启动它；否则 `nvm install <pin>` 并把它放到 PATH 最前。
范围 pin（`>=24.22.1`）需要你自己安装 Node；或修改项目里的 pin。

<a id="upgrade-skipped"></a>
### `WARN behind — installed <v> is <n> commits behind origin (latest <ver>) and the session-start upgrade was skipped: <reason>; fix: <command> (UPGRADE_SKIPPED|UPGRADE_BUSY|UPGRADE_REFUSED)` / trailer note `behind=<n> (latest: <ver>); upgrade skipped: <reason> (<CODE>); fix: <command>`

**含义**。一个高于受支持最低版的安装模式会话启动时，发现 checkout 落后于 origin 却无法快进：checkout
脏了、分叉或被 pin（`UPGRADE_REFUSED`）、另一个活会话持有租约，或一次 /gstack-ship 或 review 运行
在该状态根目录上打开着（`UPGRADE_BUSY`，[推迟](#upgrade-busy)）、`bin/gstack-upgrade` 缺失，或该会话
是 `--for review-voice` 评审者——它绝不移动可能被车道共享的 checkout（`UPGRADE_SKIPPED`）。什么都没改，
诊断器认证的是已安装版本，结尾行保持 `gstack: ok` 并带上上述注记：高于最低版的差距绝不是硬失败。
结论记录已安装版本，所以落后的车道会报告它（每份报告都带 `behind=`）。

**修法**。`behind=` 达到 1 或更多就要求在下一个工作流之前换上更新的 gstack：清除指名的原因——拒绝
解除后运行 `bin/gstack-upgrade`，或等租约持有者结束后再运行一次 Capy 技能安装器。当原因不归你清
（另一个会话的租约、一次打开的 /gstack-ship 或 review 运行）时，报告结尾行，并在它清除之前继续在
已认证的版本上工作。低于受支持最低版时，引导器改为让 `revision` 失败
（`REVISION_BELOW_MINIMUM`）。

<a id="pin-unreasoned"></a>
### `SELF_UPGRADE: pin overridden (<pin>, with no recorded reason, and the oldest commit this checkout lacks is <h>h old; ...) (PIN_UNREASONED)` / trailer note `stale=<h>h`

**含义**。Capy 线程每天至少跑一次 gstack 最新 main（R75）。一个安装模式的 Capy 会话启动
（`--for <skill>`，即工作流边界）发现 checkout 落后 origin 默认分支超过 24 小时——按它缺失的最老提交
的提交时间算——且被 `GSTACK_CAPY_SELF_UPGRADE=off`、`GSTACK_CAPY_AUTO_UPGRADE=0`、游离 HEAD
（`--revision`）或其他分支 pin 住，而没有记录任何原因。它在需要时检出默认分支并快进。脏的或分叉的
checkout 仍然绝不会被移动；活跃的工作流租约、评测运行或打开的 /gstack-ship 或 review 运行仍会推迟
升级（`UPGRADE_BUSY`）。在 `--check` 下，结尾行带 `stale=<h>h`，修法是安装；像任何 `behind=` 达到 1
或更多一样，在下一个工作流之前执行该修法。

**修法**。若 pin 并非有意为之，什么都不用做。想保留 pin，就记录原因：在会话环境里设
`GSTACK_PIN_REASON=<why>`，或 `git -C <checkout> config gstack.pinReason "<why>"`；此后结尾行写
`stale=<h>h (pinned: <why>)`，checkout 留在原地。

<a id="upgrade-refused"></a>
### `gstack-upgrade: <cause>; nothing was changed; fix: <command> (UPGRADE_REFUSED)`

**含义**。`bin/gstack-upgrade` 只以快进方式把 checkout 移到其远端默认分支的顶端。它在改动任何东西之前
拒绝了：目录不是 gstack checkout、HEAD 游离或位于其他分支（被 pin）、某个已跟踪文件被修改（为
`disabled_skills` 或 `plan_mode_preamble off` 而由 setup 渲染的根 `SKILL.md` 不算——只要其字节与你当前
设置的一次新渲染一致）、某个本地提交不在远端分支上、即将到来发布的 Bun 下限高于 PATH 上的 Bun，
或另一个更新器持有 `<state root>/.setup-lock`。它绝不 stash、reset 或丢弃。`tracked-by-project` 或
`version-reverted` 原因有自己的小节：[外层项目跟踪了该安装](#auto-update-tracked-by-project)。

**修法**。用打印出的命令解决指名的原因（提交或移走列出的更改、检出默认分支、把本地提交移到别的
分支），然后重跑 `bin/gstack-upgrade`。快进之后失败的重装会由下一次运行完成
（`reinstall pending from <version>`）。对 `another gstack updater holds <state root>/.setup-lock
(pid <n>)`，等那次更新结束。若没有 gstack 更新在运行（`kill -0 <n>` 失败，或 pid 读作 `unknown`，
因为持有者写入之前就被杀了），用 `rm -rf <state root>/.setup-lock` 移除锁再重跑。见
[gstack 的 shell 锁如何工作](#shell-locks)。

<a id="shell-locks"></a>
### 两个 gstack 更新、setup 或配置写入同时运行（Ubuntu 26.04，uutils `mkdir`）

**含义**。gstack 的 shell 锁（更新器的 `.setup-lock`、配置锁 `.config-yaml.lock`、安装注册表、
开发者档案、settings.json、Chromium 安装、brain-sync 清空、freeze 与租约目录）都是锁目录。
旧版 gstack 在 `mkdir <lock>` 成功时即视为持有锁。Rust coreutils（uutils）0.8.0——即 Ubuntu 26.04
以及 2026-11-09 起 GitHub `ubuntu-latest` 上的 `mkdir`——即使另一个进程先创建了该目录也报告成功，
于是两个竞争的调用方可能同时持有锁：两个更新移动同一 checkout，或两个 `gstack-config set` 调用中
一方的写入丢掉另一方的键。GNU 与 BSD 的 `mkdir` 从不这样。

**修法**。升级 gstack（`/gstack-upgrade`）。现在每把锁都由 `bin/gstack-lock.sh` 的 `gstack_lock_take`
获取：`mkdir` 只负责建目录，持有者是那个用 shell 的 noclobber 重定向创建其 `pid`（或 `owner`）文件的
一方——该重定向以 `O_CREAT|O_EXCL` 打开，所以无论 `mkdir` 报告什么，都恰好只有一方胜出。等待、
过期锁恢复与释放均不变。一个里面没有 owner 文件的锁目录——由获取锁时被杀的进程留下——在被调用方
自己的过期锁规则清除之前仍算持有；确认没有东西在运行时，用 `rm -rf <lock>` 移除它。在 26.04 上于
并发写入期间设置过的配置键，请重新设置一遍（`gstack-config get <key>` 显示哪些生效了）。

<a id="upgrade-busy"></a>
### `gstack-upgrade: live gstack sessions hold this installation: pid <p> (<age>m), ...; nothing was changed; fix: ... (UPGRADE_BUSY)` / `gstack-upgrade: a shared harness (capy-server, pid <p>) holds a lease <n>m old; ... (UPGRADE_BUSY)`

**含义**。多个 agent 共享这个 checkout（比如一台机器上的 Capy 子 agent）。每次会话启动都会写一个
工作流租约 `<git dir>/gstack-leases/<harness pid>`（由 `bin/gstack-skill-start` 调用
`bin/gstack-lease touch`），而 `bin/gstack-upgrade` 在改动任何东西之前拒绝了，因为存在一个 pid 存活
且不在自己进程祖先链里的租约：快进会改变一个正处于工作流中途的会话所用的 gstack。超过 120 分钟的
租约会被清理；进程已退出的租约绝不阻断，过期租约也一样：每份租约都记录其进程的启动身份，所以重启
或唤醒机器后被复用的 pid（GBRA-105 的租约指名 pid 379，它已变成 dbus-daemon）会被收回而不是阻断。
更新器自己的会话（它运行所在的 pid 链）对手工运行的 `bin/gstack-upgrade` 从不计数，共享宿主之下除外：
在 Capy 上，每个会话的每次工具调用都跑在同一个 `capy-server` 下，所以调用方链里的 `capy-server` 租约
可能是兄弟会话的。`bin/gstack-upgrade` 会计数它，直到它满 120 分钟——从机器上任何会话的最后一次
续约算起（`a shared harness (capy-server, pid <p>) holds a lease <n>m old; …`，GST-396）。安装模式的
Capy 安装（`bin/gstack-capy-session`）在该租约未满 120 分钟时也计数它：从持有租约的工作流内部运行的
安装（/gstack-ship 的 docs 步骤，#3571）会打印 `SELF_UPGRADE: skipped (a gstack run in this
session holds a workflow lease on this installation: pid <p> (<age>m
<command>), so the upgrade waits until the lease is 120 minutes old; fix:
<checkout>/bin/gstack-upgrade once the lease is 120 minutes old, or
GSTACK_UPGRADE_FORCE=1 <checkout>/bin/gstack-upgrade when no other session uses
this checkout (UPGRADE_BUSY))`，并把 checkout 留在运行开始时的位置。每次 `gstack-skill-start` 都会
续约租约并打开一个运行，由其 `gstack-skill-end` 关闭；运行全部关闭的租约是空闲的，从不计数
（GST-1205）。
状态根目录上有打开的运行时，无论其租约多旧，Capy 安装模式的升级都会推迟（GST-1677）：
`SELF_UPGRADE: deferred (/gstack-ship run <id>
(<ledger>) is open on this machine, so gstack stays at <version> until it
ends (R75: upgrades wait for the workflow boundary); fix: <install> once the
run ends (UPGRADE_BUSY))`——对应最近 6 小时内没有写入 `closed_at` 的 ship 预算台账；或
`review run <token> (<file>)`——对应一个不足 120 分钟、其 `gstack-review-log --finish` 尚未消费的评审
启动。可证明已结束的运行立即停止推迟（`gstack-ship-run live` 会为每个这样的运行打印
`RUN_HOLD_RELEASED:`，GST-3546）：它运行所在的宿主已退出或机器重启过，或它在自己 checkout 里的运行
记录已结束或被放弃（该记录属于该 checkout 上在它打开之前创建的最新台账）。已停止的运行会继续推迟，
因为它可能恢复；Capy 共享宿主上打开的运行也是如此。用 `gstack-ship-run abandon` 结束一个已停止工作的
运行。

**修法**。等那些会话结束（`bin/gstack-lease list` 显示每个租约的时长与 `alive|idle|dead|stale`；
持有者以 `pid <p> (<age>m <command>)` 指名），然后重跑 `bin/gstack-upgrade`。对会话自己的运行或共享
宿主租约，等租约满 120 分钟再重跑。确定没有其他会话使用该 checkout 时，
`GSTACK_UPGRADE_FORCE=1 bin/gstack-upgrade` 会继续。在 Capy 会话启动时，同一拒绝显示为
`SELF_UPGRADE: skipped (live gstack sessions hold this installation: ...)`，诊断器加上
`WARN behind — … (UPGRADE_BUSY)`，结尾行保持 `gstack: ok … (behind=<n> (latest: <v>); upgrade
skipped: … (UPGRADE_BUSY); fix: …)`：已安装版本高于受支持最低版，所以会话仍被认证，注记会给出修法。

<a id="upgrade-fetch-failed"></a>
### `gstack-upgrade: could not reach origin (...) (UPGRADE_FETCH_FAILED)`

**含义**。无法列出或抓取远端默认分支（离线、代理、凭据），所以 `--check` 无法判断 checkout 是否最新。
没有那次抓取，它绝不报告 `current`。

**修法**。检查到 checkout origin 的网络访问（`git -C <checkout> remote -v`），然后重跑。

<a id="revision-below-minimum"></a>
### `gstack: fail revision — installed <v> is below the supported minimum <m> (<cause>); fix: ... (REVISION_BELOW_MINIMUM)`

**含义**。远端默认分支上的 `capy/support.env` 声明了其安装器、结尾行与修法行仍然诚实的最老版本
（`GSTACK_MIN_REVISION`），而本 checkout 更老。Capy 技能引导器从 `FETCH_HEAD` 读取它，所以即使早于
该文件的 checkout 也能得知。`--check` 只报告（`fast-forward available`）；安装模式会快进一个干净、
未被 pin 的 checkout，重装并在一把锁下复查。原因说明为什么没动：`pinned by --revision`、
`pinned: HEAD is detached`、`tracked files changed: <files>`、`diverged: ...` 或
`auto-upgrade disabled`（`GSTACK_CAPY_AUTO_UPGRADE=0`）。`gstack-doctor --check
--min-revision <m>` 会以同样方式让 revision 行失败。

**修法**。执行修法子句：不带 `--check` 的引导器，或 `<checkout>/bin/gstack-upgrade`。对 pin，去掉
`--revision` 或 pin 一个不低于最低版的版本。快进之后被中断的安装会让结尾行保持 `fail`；下一次安装
运行会完成它。

<a id="capy-wrapper-stale"></a>
### `FAIL wrapper — ... (CAPY_WRAPPER_STALE)` / `WARN wrapper — ...; owner action: ...` / `gstack-capy-skill: owner action — Drive copy is wrapper <n>, minimum <m>; ...`

**含义**。Capy 技能文件夹比 checkout 的 `GSTACK_CAPY_MIN_WRAPPER`（`capy/support.env`）更老。诊断器的
`wrapper` 行按活动 wrapper 的来源判定（`GSTACK_CAPY_WRAPPER_REV` 与 `GSTACK_CAPY_WRAPPER_PATH`，由
引导器导出）：活动的 wrapper 是当前的则通过，别处过期的 Drive 副本是 `WARN` 行——一项绝不会让运行
失败的所有者操作。没有来源信息时（直接运行 `gstack-doctor --check`，或没有 `GSTACK_CAPY_WRAPPER=`
行的引导器之前副本——读作 wrapper 0），它会读 Drive 副本
（`~/.capy/drive/*/skills/gstack/scripts/install.sh`，或设置了 `GSTACK_CAPY_WRAPPER_PATH` 时只读它），
逐个列出其版本：每个副本都低于最低引导版时为 `WARN wrapper — every Capy skill copy
is below the minimum wrapper <m> (it still works): ...`，并附所有者操作；只有当某个副本早于引导器
（wrapper 0）、完全无法交接时才失败。过期的活动 wrapper 也是 `WARN`：更老的副本仍能工作
（`capy/support.env`）。`bin/gstack-upgrade` 会以 checkout 自己的副本作为活动 wrapper 运行安装器，
且当 wrapper 行是唯一失败时绝不留下未完成的重装。

**修法**。本次会话：运行 checkout 自己的副本
`bash <checkout>/capy/skill/gstack/scripts/install.sh --check --for <skill>`；它携带当前来源信息，
所以在 Drive 副本原样不动的情况下完成认证。所有者：把 `<checkout>/capy/skill/gstack/` 复制到 Drive
技能文件夹上（在 Capy 上是用户级 Drive 的 `skills/gstack/`），或让 Capy 重新同步。Drive 副本改变
之前，该消息每个会话都会重现。agent 绝不写技能文件夹。

<a id="bun-resolution-drift"></a>
### `FAIL runtime — bun resolution drifted: recorded bun <v> at <path> (<rule>), now <current>; changed: <what>; fix: ... (BUN_RESOLUTION_DRIFT)`

**含义**。安装与 `--check` 通过同一契约解析 Bun（`bin/gstack-bun-version.sh` 的 `gstack_bun_resolve`，
由 `lib/pregate/runtime.ts` 的 `resolveBun` 对应实现）：先看项目的精确 pin 与 gstack 在运行时存储里的
安装默认（`<state root>/runtimes/bun/<version>/bun`），再看 `$BUN_INSTALL/bin`、`~/.bun/bin`，最后
PATH；第一个满足 gstack 最低版与所有项目 pin 的 Bun 胜出。安装会把选择记录在该 checkout 与项目的
安装结论里（`bun_path`、`bun_version`、`bun_rule`）。记录的 Bun 消失了、报告了另一个版本（被原地
替换），或不再满足 gstack 最低版与项目 pin。一个现在会先被解析到的不同候选（另一个项目的安装发布的
存储 Bun、变了的 `BUN_INSTALL`）不算漂移：`--check` 保留记录的 Bun，打印
`note: the recorded bun ... stays certified`，并指名记录新选择的那次安装器运行。预门禁的车道与守卫
（`lib/pregate/runtime.ts`）以及工作流启动，会在结论记录的 Bun 消失或变化时以此代码拒绝。

**修法**。执行该行的修法：运行安装器记录当前选择；当没有任何合格候选时，它会重新下载一个已验证的
Bun 进存储。下一次 `--check` 通过。

<a id="bun-install-version-invalid"></a>
### `gstack-capy-install: GSTACK_BUN_INSTALL_VERSION=<v> is not a verified Bun at or above gstack's supported minimum ...; fix: ... (BUN_INSTALL_VERSION_INVALID)`

**含义**。当没有精确项目 pin 起决定作用时，`GSTACK_BUN_INSTALL_VERSION` 覆盖安装器下载的 Bun
（`GSTACK_BUN_DEFAULT`，1.4.4）。它必须列在 `GSTACK_BUN_VERIFIED`（经 SHA-256 验证的归档）中，且
不低于受支持最低版（`GSTACK_BUN_TESTED`）。什么都没安装。

**修法**。取消该变量，或把它设为消息列出的已验证版本之一。

<a id="install-unverified"></a>
### `INSTALL: fail verdict — <detail>; fix: ... (INSTALL_UNVERIFIED)`

**含义**。在 Capy 机器上（`GSTACK_CAPY=1`，由 `GSTACK_LAUNCH` 行设置），无人值守或派生的工作流只有在
安装结论通过时才会启动（`<state root>/install-verdicts/<sha256 of the checkout path>/<sha256
of the project directory, or none>.json`，名为 `GSTACK_INSTALL_VERDICT`）——针对本 checkout、其当前
HEAD，以及一个至少与即将启动的一样宽的工作流：`--for autoplan` 的结论不覆盖 `qa` 的 browser，
planning-only 的 pins SKIP 不覆盖会跑仓库测试的工作流。`gstack-skill-start` 打印了这一行和
`GSTACK_RESULT: skill=<s> status=refused run=-`，退出码 3。同一启动还会在任何宿主上拒绝 PATH 上的
Bun 低于受支持最低版的无人值守运行（`INSTALL: fail runtime ... (RUNTIME_BELOW_MINIMUM)`）。

**修法**。从工作流将运行的项目目录运行 Capy 技能安装器（`scripts/install.sh --for <workflow>`），
因为结论按该目录键控（GSTA-85），并用它打印的 `GSTACK_LAUNCH` 行启动。存在但读不了的结论文件
（`the install verdict at
<file> is unreadable or has an unsupported schema_version`）同样通过重跑安装器修复。
`GSTACK_ALLOW_UNSUPPORTED_RUNTIME=1` 无论如何放行（打印为
`INSTALL_VERDICT: overridden`）；请把它记为一项偏差。

---

<a id="claude-md-skill-list"></a>
### `warn CLAUDE.md the gstack section in <file> lists <n> skills; Claude Code lists installed skills itself, and a pasted list goes stale with each release`

**含义**。`gstack-doctor` 在 `~/.claude/CLAUDE.md` 或本项目的 `CLAUDE.md` 里发现一个枚举技能的 gstack
小节：一行 `Available skills:`，或八个及以上的 `/skill` 名字。旧的安装提示曾要求这份清单（#3169）。
Claude Code 本来就会列出每个已安装技能及其描述，而粘贴的清单会随每个发布过期，agent 可能把部分
清单当成全集。在 gstack checkout 内，诊断器会跳过 gstack 自己的 `CLAUDE.md`（它是开发指南），并在
`ok` 行里注明它被跳过（#4324）。

**修法**。从该小节删掉粘贴的技能清单（自己写的其他 gstack 规则保留）。若你装了可选的 `browser` 包
（`./setup --pack browser` 或 `./setup --add-include browse`），只保留诊断器打印的那条简短浏览规则；
在没装 `/browse` 的默认 Core-10 安装上，可以整个删掉 `## gstack` 小节：

```
## gstack
Use /browse from gstack for all web browsing. Never use mcp__claude-in-chrome__* tools.
```

**预期结果**。下一次 `gstack-doctor` 运行显示
`ok CLAUDE.md no gstack section lists skills (...)`。

## 安装与自动更新

<a id="bun-too-old"></a>
### `gstack needs Bun 1.3.3 or newer (1.4.2 recommended); found <version> at <path>. Nothing was installed or changed.`

**含义**。低于 1.3.3 的 Bun 会静默忽略那些阻止 gstack 编译工具读取项目 `.env` 的构建标志，所以 setup 在写入任何东西之前就拒绝了它。同一条目链接还出现在两条不会中止 setup 的警告上：`warning: gstack is tested on Bun 1.4.2 (CI pin); found <version>`（1.3.3 到 1.4.2 之间可用但未经测试）与 `warning: could not read the Bun version (...)`（setup 已继续；请检查 `bun --version`）。

**修法。**

```bash
bun upgrade
./setup
```

**预期结果**。`bun --version` 打印 1.4.2 或更新版本，setup 完成且没有 Bun 警告。

<a id="setup-bun-noninteractive"></a>
### `SETUP_BUN_NONINTERACTIVE: cannot prompt to auto-install Bun <version> in a non-interactive shell.`

**含义**。`./setup` 需要安装或升级 Bun（缺失或低于安全下限），但 stdin、stdout 或 stderr 不是交互式终端（或传了 `--quiet`），而 `--yes` 与 `GSTACK_INSTALL_BUN=1` 都没有设置。setup 快速失败，而不是挂在提示上。

**保留了什么**。没有下载、解包或改动任何东西。

**修法**。显式选择经校验和验证的自动安装，或手动安装 Bun 后重跑：

```bash
./setup --yes
# or:
GSTACK_INSTALL_BUN=1 ./setup
```

在 Windows 上，自动安装 Bun 经 Git Bash 进行（`./setup --yes` 或
`GSTACK_INSTALL_BUN=1 ./setup`）；`.\setup.ps1` 则期望 Bun 已在 `PATH` 上。

**预期结果**。setup 把经 SHA-256 验证的 Bun 归档下载到 `~/.local/share/gstack-bun/<version>/`，
链接进 `~/.local/bin`，然后继续。

<a id="setup-bun-declined"></a>
### `SETUP_BUN_DECLINED: automatic Bun <version> install was declined or timed out.`

**含义**。交互式提示询问是否自动安装 Bun 时得到了否定回答（或超时），或在 Bun 缺失、低于安全下限
之时设置了 `GSTACK_INSTALL_BUN=0`。

**保留了什么**。没有下载、解包或改动任何东西。

**修法**。手动从 https://bun.sh 安装 Bun 1.4.2 或更新版本，或用 `./setup --yes` 或
`GSTACK_INSTALL_BUN=1 ./setup` 重跑。

**预期结果**。`bun --version` 报告 1.4.2 或更新版本，`./setup` 完成。

<a id="setup-bun-version-invalid"></a>
### `SETUP_BUN_VERSION_INVALID: GSTACK_BUN_INSTALL_VERSION=<version> has no verified archive ...`

**含义**。`GSTACK_BUN_INSTALL_VERSION` 请求的 Bun 版本低于受支持最低版，或在
`bin/gstack-bun-version.sh` 里没有固定的 SHA-256 校验和。setup 拒绝安装未经验证的归档。

**保留了什么**。没有下载、解包或改动任何东西。

**修法**。取消 `GSTACK_BUN_INSTALL_VERSION` 以使用默认已验证版本，或把它设为报错行打印的已验证
版本之一，然后重跑 `./setup --yes`。

**预期结果**。setup 选定一个已验证的 Bun 版本并继续。

<a id="setup-bun-unsupported-platform"></a>
### `SETUP_BUN_UNSUPPORTED_PLATFORM: no verified Bun <version> archive for <os> <arch>.`

**含义**。你的操作系统、CPU 架构或 C 库（例如 Alpine musl、FreeBSD 或 32 位目标）在
`bin/gstack-bun-version.sh` 里没有固定的校验和条目。受支持的自动安装目标为 macOS
（`darwin-aarch64`、`darwin-x64`、`darwin-x64-baseline`）、Linux glibc（`linux-x64`、
`linux-x64-baseline`、`linux-aarch64`）与 Windows Git Bash（`windows-x64`、`windows-x64-baseline`）。

**保留了什么**。没有下载、解包或改动任何东西。

**修法**。从 https://bun.sh 为你的平台手动安装 Bun，让 `bun` 出现在 `PATH` 上，然后重跑 `./setup`。

**预期结果**。`command -v bun` 解析到 Bun 1.4.2 或更新版本，`./setup` 直接使用它而不自动安装。

<a id="setup-bun-missing-tool"></a>
### `SETUP_BUN_MISSING_TOOL: required tool '<tool>' is not installed on PATH.`

**含义**。自动安装 Bun 需要 `curl` 下载发布 zip、`sha256sum` 或 `shasum` 验证其 SHA-256 校验和、
`unzip`（Windows 上为 `powershell.exe`）解包。这些工具缺了一个，于是 setup 在下载任何东西之前停住。

**保留了什么**。没有下载、解包或改动任何东西。

**修法**。安装点名的工具（例如 `sudo apt-get install -y unzip`、`sudo zypper install -y unzip` 或
`brew install unzip`），或从 https://bun.sh 手动安装 Bun，然后重跑 `./setup --yes`。

**预期结果**。所有预检工具都能在 `PATH` 上解析到，setup 下载、验证并链接 Bun。

<a id="setup-bun-download-failed"></a>
### `SETUP_BUN_DOWNLOAD_FAILED: could not download <url> (curl exit <code>).`

**含义**。`curl` 无法从 GitHub Releases（或配置了的 `GSTACK_BUN_DOWNLOAD_BASE_URL`）抓取固定的 Bun
发布归档。

**保留了什么**。临时下载目录已被删除；没有安装任何 Bun 二进制或 `~/.local/bin` 链接。

**修法**。检查 `github.com` 的网络访问与代理设置并重跑 `./setup --yes`，或从 https://bun.sh 手动安装
Bun 后运行 `./setup`。

**预期结果**。发布 zip 干净下载并通过 SHA-256 验证。

<a id="setup-bun-checksum-mismatch"></a>
### `SETUP_BUN_CHECKSUM_MISMATCH: bun-<target>.zip SHA-256 mismatch for Bun <version> (expected <hash>, got <hash>).`

**含义**。下载归档的 SHA-256 与 `bin/gstack-bun-version.sh` 里固定的哈希不符。setup 在解包或执行任何
东西之前就拒绝了该下载。

**保留了什么**。未经验证的归档与临时目录已删除；没有解包、安装或链接任何东西。

**修法**。重跑 `./setup --yes` 以干净下载重试。若不匹配复现，查看对应 Bun 发布页上的
`SHASUMS256.txt` 或手动安装 Bun。

**预期结果**。归档哈希与固定的 SHA-256 一致，setup 完成。

<a id="setup-bun-extract-failed"></a>
### `SETUP_BUN_EXTRACT_FAILED: could not unpack or verify Bun <version> ...`

**含义**。解包已验证归档、检查解包二进制的 `--version`、获取安装锁、创建工具目录
（`~/.local/share/gstack-bun/<version>`）或写入 `~/.local/bin` 链接，其中一步失败了。

**保留了什么**。临时暂存文件已删除，`~/.local/bin` 里没有链入任何残缺二进制。若失败只发生在链入
`~/.local/bin` 时，已验证的二进制仍在 `~/.local/share/gstack-bun/<version>`，删除即可撤销。

**修法**。检查磁盘剩余空间与 `~/.local/share`、`~/.local/bin` 的写权限（或设置
`GSTACK_BUN_TOOL_ROOT` 与 `GSTACK_BUN_BIN_DIR`），确认 `unzip` 可用，然后重跑 `./setup --yes`。

**预期结果**。setup 干净地解包、验证并链接 Bun。

<a id="setup-bun-link-conflict"></a>
### `SETUP_BUN_LINK_CONFLICT: ~/.local/bin/bun already exists and is not a gstack-bun link; left untouched.`

**含义**。`~/.local/bin/bun`（Windows 上为 `bun.exe`）已存在且不指向 `~/.local/share/gstack-bun/`。
setup 绝不覆盖用户自管的二进制、外来符号链接或 `~/.local/bin` 里按目录的 Bun shim。

**保留了什么**。你现有的 `~/.local/bin/bun` 未被触碰。已验证的 Bun 归档已解包在
`~/.local/share/gstack-bun/<version>/`（删除该目录即可撤销）。

**修法**。升级或移除现有的 `~/.local/bin/bun`，或把打印出的
`~/.local/share/gstack-bun/<version>` 目录前置到 `PATH`，然后重跑 `./setup`。

**预期结果**。`command -v bun` 解析到 Bun 1.4.2 或更新版本，`./setup` 完成。

<a id="setup-bun-path-missing"></a>
### `SETUP_BUN_PATH_MISSING: installed Bun <version> to ~/.local/share/gstack-bun/<version> and linked ~/.local/bin/bun, but ~/.local/bin is not on PATH.`

**含义**。setup 已安装并链接了已验证的 Bun 二进制，但 `~/.local/bin` 不在你 shell 的 `PATH` 上。
由于 gstack 的 `#!/usr/bin/env -S bun` 辅助脚本与技能都在 `PATH` 上找 `bun`，setup 不报告成功，
也绝不自动改 shell profile。

**保留了什么**。已验证的 Bun 二进制仍安装在 `~/.local/share/gstack-bun/<version>/` 并链接在
`~/.local/bin/bun`。要撤销就删掉这些路径。

**修法**。运行 setup 打印的那行确切的 `export PATH=...`（想让新 shell 也生效就把它加进
`~/.zshrc` 或 `~/.bashrc` 这类 shell profile），然后重跑 `./setup`：

```bash
export PATH="$HOME/.local/bin:$PATH"
./setup
```

**预期结果**。`command -v bun` 打印 `~/.local/bin/bun`，新 shell 能运行 `#!/usr/bin/env -S bun`
辅助脚本，`./setup` 不再重新下载 Bun 并完成。

<a id="setup-bun-path-shadowed"></a>
### `SETUP_BUN_PATH_SHADOWED: installed Bun <version> ..., but PATH still resolves bun to <other_path> (version <old>).`

**含义**。setup 已把已验证的 Bun 二进制安装并链接进 `~/.local/bin`，但更老的 `bun` 二进制在 `PATH`
上更靠前，新 shell 仍会运行旧 Bun。setup 绝不自动改 shell profile。

**保留了什么**。已验证的 Bun 二进制仍安装在 `~/.local/share/gstack-bun/<version>/` 并链接在
`~/.local/bin/bun`。要撤销就删掉这些路径。

**修法**。把 `~/.local/bin` 排到 `PATH` 上那个更老目录之前（或升级/移除旧 `bun`），然后重跑
`./setup`：

```bash
export PATH="$HOME/.local/bin:$PATH"
./setup
```

**预期结果**。`command -v bun` 解析到 `~/.local/bin/bun` 且报告已安装版本，`./setup` 完成。

<a id="auto-update-bun-too-old"></a>
### `gstack auto-update: update held (bun-too-old: found Bun <version> at <path>; gstack <version> needs <floor> or newer); nothing was installed or changed. Fix now: ...`

**含义**。团队模式的自动更新抓取了一个发布，其 setup 需要比 setup 将要运行的 Bun 更新的版本。它把你的 checkout 与已安装技能留在当前版本，并在每次会话启动时打印这一行。（更早的自动更新器在运行第一次更新时做不了这项检查。）

**修法**。`bun upgrade`；下一次会话启动会继续完成更新。想现在就更新：`bun upgrade && cd <gstack checkout> && git pull --ff-only && ./setup`。

<a id="bun-version-unreadable"></a>
### `bun-version-unreadable: could not read the version of Bun at <path> (bun --version printed '<output>'); gstack <version> needs <floor> or newer (BUN_VERSION_UNREADABLE)`

**含义**。在移动 checkout 之前，自动更新器与 `/gstack-upgrade` 会把 setup 将运行的 Bun 与即将到来发布的安全下限作比较。`bun --version` 打印了不是版本号的内容（已展示，控制字符已移除），于是比较无法进行，更新被扣住：什么都没安装也没改动。`/gstack-upgrade` 会在 `BUN_VERSION_UNREADABLE:` 之后打印同样的文本。更早的版本会把读不出的版本（以及 zsh 下的一切版本）当作"不低于下限"而继续（#3195）。

**修法**。重装 Bun；`bun upgrade` 在损坏的安装上可能无法运行。在 Git Bash 或 macOS/Linux 终端里：

```bash
curl -fsSL https://bun.sh/install | bash
bun --version
```

**预期结果**。`bun --version` 打印一个类似 `1.4.2` 的版本，下一次会话启动（或 `/gstack-upgrade`）完成更新。

**修复于**。v1.91.101.0 之后的第一个发布（#3195）。

<a id="auto-update-incomplete"></a>
### `gstack auto-update: setup did not finish (<reason>); installed skills may be out of date. gstack retries automatically. Fix now: cd <dir> && ./setup`

**含义**。pull 成功了，但 setup（或迁移）失败。gstack 不再显示 "just upgraded"。它会在 1 小时后、再 6 小时、再 24 小时重试，并在每次会话启动时打印这一行。原因若是 `(bun not found on PATH)` 则表示要先安装 Bun。

**保留了什么**。先前的安装保持生效。

**修法**。运行打印出的命令。

<a id="auto-update-pull-failed"></a>
### `gstack auto-update: git pull did not finish (exit N: ...); gstack is not updating. Fix now: ...`

**修法**。`cd <gstack checkout> && git pull --ff-only && ./setup`。

<a id="setup-hook-does-not-parse"></a>
### `gstack setup: refusing to register hooks that do not parse (Claude Code would block tool calls with them): <file>:<line>: <error>`

**Windows（Git Bash），1.91.31 起：误报**。如果每个 TypeScript hook 都以 `bun could not bundle the TypeScript entry` 失败（question-log、question-preference、auq-error-fallback 与 timeline-stop hook、`/autoplan` 的 publication hook 以及 `/plan-ceo-review` 的 mode-handoff hook），你的 hook 本身没有问题。Git Bash 把路径以 `C:/…` 交给 Bun，而检查器按 `/c/…` 查找（#3088、#3100）；main 分支上的检查器两种写法都读。同样的 Git Bash 路径写法曾让 `/gstack-upgrade` 以 `ERROR: <dir> is not a gstack checkout; nothing was changed.` 停下。一次恢复可同时解决两者：手动更新，然后从更新后的代码运行 setup。

```bash
cd ~/.claude/skills/gstack && git pull --ff-only --autostash && ./setup
```

若你的安装目录不是 `~/.claude/skills/gstack`，请换成你的安装目录（`./setup --status` 会打印它）。预期结果：setup 以退出码 0 结束且没有拒绝行，之后的自动更新照常进行。

**其余环境的含义**。Claude Code 通过 `/bin/sh` 运行 gstack 的 hook shim，而解析不过的 hook 会以 2 退出，并在每个会话里阻断它所守护的工具调用。setup 会对它注册的每个 hook、以及技能 frontmatter 运行的每个 hook（`/autoplan`、`/careful`、`/freeze`、`/guard` 与 `/plan-ceo-review`）做解析检查：shim、它 source 的 gstack shell 辅助脚本（如 `careful/bin/hook-extract.sh` 与 `bin/gstack-state-root.sh`），以及它运行的 TypeScript 及其本地导入。上述任何文件里的一行合并冲突标记都会以 `unresolved merge conflict marker` 失败——即使文件本身仍能解析（heredoc、字符串或模板字面量里的标记不算）。TypeScript 从 gstack checkout 打包，因此绝不会读取你运行它时所在项目的 `tsconfig.json` 或 `bunfig.toml`。它会注册能解析的 hook，跳过列出的那些，完成其余安装，并以非零码退出。Claude Code 直接从 `~/.claude/skills/gstack` 运行 hook，所以被跳过的 hook——无论更早的 setup 注册的、还是某个技能运行的——都会继续运行那个坏文件，直到它被修复。这是 gstack 的 bug，或是你 checkout 里一次只应用了一半的编辑或合并：请上报打印出的 `<file>:<line>`。

**修法。**

```bash
git -C ~/.claude/skills/gstack status   # 是否有只应用了一半的编辑或合并冲突？
git -C ~/.claude/skills/gstack checkout -- <file>   # 或完成合并
cd ~/.claude/skills/gstack && ./setup
```

**预期结果**。setup 以退出码 0 结束且没有拒绝行。

<a id="auto-update-hook-does-not-parse"></a>
### `gstack auto-update: update held (hook-does-not-parse: <file>:<line>: <error>); nothing was installed or changed, and your current hooks keep running. ...`

**Windows（Git Bash），1.91.31 起：误报**。若扣住原因是 `<hook>.ts:1: bun could not bundle the TypeScript entry`，发布本身没有问题：你已安装的检查器误读了 Git Bash 的 `C:/…` 路径（#3088、#3100），而自动更新器用这个检查器检查每个发布，所以在你手动更新一次之前，它会扣住每个发布。恢复方法（同时清除 `/gstack-upgrade` 的 `is not a gstack checkout` 拒绝）：

```bash
cd ~/.claude/skills/gstack && git pull --ff-only --autostash && ./setup
```

若你的安装目录不是 `~/.claude/skills/gstack`，请换成你的安装目录。预期结果：setup 以退出码 0 结束，下一次会话启动不再打印扣住行，之后的更新自行安装。

**其余环境的含义**。团队模式的自动更新抓到了一个带无法解析的 hook、或仍留有合并冲突标记的发布（与 setup 运行的同一项检查）。它在移动你的 checkout 之前就检查了即将到来的版本，所以你的 checkout、已安装技能与已注册 hook 都留在当前版本。由即将到来发布自己的 `bin/gstack-hook-check` 做决定，因此你安装里的检查器 bug 扣不住后续发布；你已安装的检查器只在对方崩溃、无输出或打印一份它无法核实的报告时才做决定。gstack 会在下一次更新检查时重查，并安装第一个 hook 可解析的发布。这是 gstack 的 bug：请上报打印出的 `<file>:<line>`。

**修法**。等待下一个发布。手动 `git pull` 后接 `./setup` 无法在 pull 之前检查；setup 随后会拒绝那个坏 hook（见上面的条目）。

<a id="auto-update-hook-check-unavailable"></a>
### `gstack auto-update: update held (hook-check-unavailable: <reason>); nothing was installed or changed, and your current hooks keep running. ... Fix now (in a terminal; Git Bash on Windows): cd '<dir>' && git fetch origin && bash bin/gstack-ff-update . '@{upstream}' && ./setup ...`

**含义**。即将到来发布的 hook 检查器与你已安装的检查器，都没有对即将到来的 hook 给出经核实的报告（崩溃、无输出、报告不可读，或没有 Bun 来打包 TypeScript hook），或者无法为检查提取即将到来的版本（`cannot extract the incoming revision: <git's error>`），于是自动更新器无法判断移动你的 checkout 会不会破坏 Claude Code 的工具调用。它把你的 checkout、技能与 hook 留在当前版本。`<reason>` 说明了各检查器的情况。

**修法**。运行打印出的命令。`bin/gstack-ff-update` 会在不丢失本地编辑的情况下移动 checkout（见[被搁置的编辑](#auto-update-rescued-edits)），setup 会检查它注册的每个 hook 并指出问题（例如缺 Bun）。

在 Windows 上，若原因是 `git archive of the incoming revision failed`，你的更新器早于 #3184 的修复：见[被扣安装的恢复](#auto-update-held-install-recovery)。

<a id="auto-update-held-install-recovery"></a>
### `HELD hook-check-unavailable: git archive of the incoming revision failed` / `gstack auto-update: update held (hook-check-unavailable: git archive of the incoming revision failed) ...` / `gstack auto-update: setup did not finish (bun not found on PATH) ...` on Windows

**含义**。从 1.91.89.0 到修复 #3184 的发布，自动更新器在检查 hook 之前用 `git archive | tar` 提取每个即将到来的发布。Git for Windows 的 MSYS `tar` 无法创建 `connect-chrome` 符号链接，因为它在归档里排在其目标之前，于是每个发布都被扣住（`~/.gstack/analytics/session-update.log` 里有 `HELD` 行），而过期的 `setup did not finish (bun not found on PATH)` 行可能把扣住状态掩盖。你已安装的更新器无法交付它自己的修复，而旧的 `/gstack-upgrade` 在本地编辑冲突时可能留下冲突标记。恢复方法是把新版本里的新 `bin/gstack-ff-update` 抓取到一个私有临时目录并运行它。它对干净安装、带冲突本地编辑的安装、已有未合并文件的安装以及前缀模式安装都有效：可再生的 `SKILL.md` 与 `sections/*.md` 编辑会由 setup 重新渲染，其余所有编辑都保存在一个 rescue ref 里（命令会打印它；见[被搁置的编辑](#auto-update-rescued-edits)）。

**修法，在 Git Bash 中**（若你的安装目录不是 `~/.claude/skills/gstack`，换成你的安装目录）：

<!-- form:recovery-gitbash -->
```bash
cd ~/.claude/skills/gstack && git fetch origin main && d=$(mktemp -d) && git show FETCH_HEAD:bin/gstack-ff-update > "$d/gstack-ff-update" && bash "$d/gstack-ff-update" . FETCH_HEAD; s=$?; rm -rf "$d"; [ "$s" = 0 ] && ./setup
```

**修法，在 Windows PowerShell 5.1 中**（它通过 Git 的 `bash.exe` 运行同一段脚本，然后运行 `.\setup.ps1`）：

<!-- form:recovery-powershell -->
```powershell
Set-Location -LiteralPath "$HOME\.claude\skills\gstack" -ErrorAction Stop; $gb = Join-Path (git --exec-path) '..\..\..\bin\bash.exe'; & $gb -c 'set -f; IFS=; git fetch origin main && d=$(mktemp -d) && git show FETCH_HEAD:bin/gstack-ff-update > $d/gstack-ff-update && bash $d/gstack-ff-update . FETCH_HEAD; s=$?; rm -rf -- $d; exit $s'; if ($LASTEXITCODE -eq 0) { .\setup.ps1 }
```

**在 Claude Code 中**，请它运行上面的 Git Bash 版本。

**预期结果**。脚本打印 `ok <old> <new>` 或 `rescued <old> <new> refs/gstack/rescue/<oid> unmerged=<0|1>`，setup 以退出码 0 结束，下一次会话启动不再打印扣住行，之后的更新自行安装。

**试用未发布的修复与回退**。修复分支可以在发布前试用；检出游离版本期间自动更新会暂停。把 `<branch>` 换成 issue 中指名的分支。

<!-- form:trial-gitbash -->
```bash
cd ~/.claude/skills/gstack && git checkout -- 'SKILL.md' '*/SKILL.md' '*/sections/*.md' && git fetch origin <branch> && git checkout --detach FETCH_HEAD && ./setup
```

<!-- form:trial-powershell -->
```powershell
Set-Location -LiteralPath "$HOME\.claude\skills\gstack" -ErrorAction Stop; $gb = Join-Path (git --exec-path) '..\..\..\bin\bash.exe'; & $gb -c 'set -f; git checkout -- SKILL.md */SKILL.md */sections/*.md && git fetch origin <branch> && git checkout --detach FETCH_HEAD'; if ($LASTEXITCODE -eq 0) { .\setup.ps1 }
```

要回到已发布版本（同时恢复自动更新）：

<!-- form:goback-gitbash -->
```bash
cd ~/.claude/skills/gstack && git checkout -- 'SKILL.md' '*/SKILL.md' '*/sections/*.md' && git checkout main && ./setup
```

<!-- form:goback-powershell -->
```powershell
Set-Location -LiteralPath "$HOME\.claude\skills\gstack" -ErrorAction Stop; $gb = Join-Path (git --exec-path) '..\..\..\bin\bash.exe'; & $gb -c 'set -f; git checkout -- SKILL.md */SKILL.md */sections/*.md && git checkout main'; if ($LASTEXITCODE -eq 0) { .\setup.ps1 }
```

<a id="auto-update-unmerged-files"></a>
### `gstack auto-update: update held (unmerged-files: <n> unmerged file(s) in the install (first: <path>)); an earlier merge, rebase or stash pop left conflicts in the install, and an update would bury them. Fix now (...): cd '<dir>' && git fetch origin && bash bin/gstack-ff-update . '@{upstream}' && ./setup ...`

**含义**。你的 gstack checkout 里有未合并文件：来自你自己的合并、rebase 或 `git stash pop` 的冲突标记，或来自早于此修复的自动更新器（它的 `merge --autostash` 在本地编辑冲突时把标记留在原地）。后台更新器绝不移动带未合并文件的 checkout，且在它们存在期间不打印任何 "setup did not finish" 修法，因为 setup 会碾过这些标记运行。

**修法**。运行打印出的命令。它会先把所有东西——包括未合并文件——保存进一个标记为 "needs manual resolution" 的 rescue ref，再把 checkout 移到该发布并运行 setup。用[被搁置的编辑](#auto-update-rescued-edits)下的命令读取该 rescue。想自己解决冲突，则完成或中止你的合并（`git -C '<dir>' merge --abort`、`git -C '<dir>' checkout -- <file>`）；gstack 会在下一次检查时重试。

<a id="auto-update-tracked-by-project"></a>
### `gstack auto-update: update held (tracked-by-project: ...)` / `(version-reverted: ...)` / `gstack-upgrade: tracked-by-project: ... (UPGRADE_REFUSED)` / `gstack-upgrade: version-reverted: ... (UPGRADE_REFUSED)`

**含义**。你的 gstack 安装位于另一个 git 项目内部，而那个项目把 gstack 的文件当作普通文件提交了。每次你在该项目切换分支或检出文件时，git 都会把它的旧副本放回去，于是 VERSION 等文件落后于安装自己的 HEAD，而更新看起来仍然成功（#1022）。`version-reverted` 是从安装一侧看到的同一症状：它的 VERSION 与 HEAD 不一致。在修复之前，`gstack-upgrade`、`/gstack-upgrade` 与自动更新器都不会移动该安装。以 git submodule 方式持有 gstack 的项目没有问题。没有外层项目的 `version-reverted` 表示 VERSION 被手工编辑过；只需执行下面 `stash push` 那一步。

**修法**。用 `bash <install>/bin/gstack-ff-update --preflight <install>` 打印确切命令。它们做三件事：在项目里取消跟踪该安装（`git rm -r --cached`）、把它加进项目的 `.gitignore`，并在你检出的每个分支上提交这两项（或者改为以 submodule 方式内嵌 gstack）。然后 `git -C <install> stash push` 恢复安装自己的文件，并把你做过的任何编辑留在 stash 里，下一次更新即可继续。

<a id="auto-update-autostash-unrecoverable"></a>
### `gstack auto-update: update held (autostash-unrecoverable: <reason>); your local edits are where they were and nothing was installed. Look first: git -C '<dir>' status --short. Fix now (...)` / `autostash-unrecoverable: <reason>`

**含义**。`bin/gstack-ff-update` 拒绝移动 checkout，什么都没改。`<reason>` 说明了原因：一个未跟踪文件占了发布要放已跟踪文件的位置（`git refused to update ...: would be overwritten`）、更新运行期间有文件变化、另一条 git 命令持有索引锁（`index.lock exists`），或该名字的 rescue ref 已经指向另一个提交。

**修法**。运行该行打印的 `status` 命令，把列出的未跟踪文件挪开（或等另一条 git 命令结束），然后运行打印的 `Fix now` 命令。不需要恢复任何东西：你的编辑仍在工作树里。

<a id="auto-update-rescued-edits"></a>
### `gstack auto-update: your local edits in the install (<files>) conflicted with an update, so they were saved in refs/gstack/rescue/<oid> and the install runs the update. ...` / `rescued <old> <new> refs/gstack/rescue/<oid> unmerged=<0|1>`

**含义**。你曾编辑过 gstack checkout 里的已跟踪文件，而发布改了同样的行（或你曾暂存过更改、或有未合并文件）。为了不在 Claude Code 运行 hook 的 checkout 里留下冲突标记，`bin/gstack-ff-update` 把你的编辑保存为一个提交 `refs/gstack/rescue/<oid>`，并把 checkout 移到该发布。该 rescue 的第一父提交是你先前所在的版本，因此它只包含你的更改；第二父提交保存你曾暂存的内容。未冲突的编辑留在原地，可再生的 `SKILL.md` 与 `sections/*.md` 编辑（技能前缀、gbrain 块）由 setup 重新渲染而不是被 rescue。会话启动那行每天重复一次，直到你删除该 ref。

**修法**。先检查：

```bash
git -C ~/.claude/skills/gstack show --stat 'refs/gstack/rescue/<oid>'
```

要保留你的编辑，只导出你的更改，并在一个临时 checkout 里应用（绝不要在安装里用 `stash apply`）：

```bash
git -C ~/.claude/skills/gstack diff 'refs/gstack/rescue/<oid>^' 'refs/gstack/rescue/<oid>' > ~/gstack-local-edits.patch
git clone https://github.com/garrytan/gstack.git ~/gstack-scratch && cd ~/gstack-scratch && git apply -3 ~/gstack-local-edits.patch
```

标记为 "needs manual resolution" 的 rescue 保存着本就未合并的文件：其内容可能含有需要解决的冲突标记。处理完后删除该 ref（这也会停止每日那行）：

```bash
git -C ~/.claude/skills/gstack update-ref -d 'refs/gstack/rescue/<oid>'
```

<a id="setup-runtime-root-contains-checkout"></a>
### `gstack setup: refusing to replace <root> for <host>: this runtime directory contains the source checkout setup runs from (<checkout>), so replacing it would delete the checkout. Nothing was changed.`

**含义**。setup 安装 Codex、Factory、OpenCode、Cursor、Copilot、Antigravity 与 Gemini CLI 的方式是构建一个运行时根目录（如 `~/.cursor/skills/gstack`）再换掉旧的；Kiro 则是写入 `~/.kiro/skills/gstack`。你的 gstack checkout 就位于那个根目录或其内部，所以替换会删掉 checkout（#3084），而 Kiro 会把 checkout 链接进它自己。setup 在写入任何东西之前拒绝。`./setup --status` 与 `gstack-doctor` 会为该宿主建议移动方案，而不是 `./setup --host <host>`。

**修法**。把 checkout 移出去，然后从新位置运行 setup。setup 会打印确切的命令。当 `~/.claude/skills/gstack` 是指向 checkout 的符号链接时，checkout 直接取代符号链接的位置：

```bash
rm ~/.claude/skills/gstack && mv ~/.cursor/skills/gstack ~/.claude/skills/gstack
cd ~/.claude/skills/gstack && ./setup --host claude && ./setup --host cursor
```

否则把它移到宿主 skills 目录之外的任何位置：

```bash
mv ~/.cursor/skills/gstack ~/gstack && cd ~/gstack && ./setup --host cursor
```

**预期结果**。两次 setup 都以退出码 0 结束，`./setup --status` 把每个宿主列为 `current`。

<a id="host-renders-pruned"></a>
### `pruned <dir> (<host> is not installed from this checkout): ...` / `kept <path>: not proven generated (...)` / `host-render backup: <dir> (...)`

**含义**。一个 gstack checkout 只为从它安装的 agent 保留技能，记录在 checkout 的 `.gstack-installed-hosts` 里（#1694）。更早的安装会渲染每个 agent 的副本，于是全局的 Claude 安装带着 632 个 `SKILL.md` 文件（34.7 MB），而 Claude Code 与 Cursor-agent 会扫描它们。setup 移除了不是从本 checkout 安装的 agent 的副本。生成文件被移进它打印的备份目录；指向 checkout 的链接被移除；无法证明由 gstack 生成的文件（`kept ...`）留在原地。备份里的 `prune.log` 列出每个路径。升级迁移也会运行一次同样的修剪。记录在案的 agent 绝不会被修剪。

**修法**。如果你不用那个 agent，无需处理。要找回一个 agent，从本 checkout 安装它——这会记录它并渲染其技能：

```bash
./setup --host <name>
```

对手工渲染的仅指令 agent（Hermes、OpenClaw、GBrain），先把它的名字加进 `.gstack-installed-hosts`，再运行 `bun run gen:skill-docs --host <name>`。要恢复单个文件，从备份 `mv` 回来即可。`kept` 文件是你自己的：不再需要时就移动或删除它。备份位于 gstack 的状态根目录，没有 agent 会扫描；确定不再需要后删掉它（1.91.65 之前的 Claude 安装约 36 MB）。

**预期结果**。下一次 `./setup` 不再打印 `pruned` 行，`./setup --status` 列出你使用的 agent。

<a id="conductor-auq-hook-removed"></a>
### `removed the AskUserQuestion preference hook: it breaks Conductor's native AskUserQuestion (#2207). ...`

**含义**。在 Conductor 中，setup 不再安装 plan-tune 的 question-preference hook，并会移除它先前添加过的那个。其余 plan-tune hook 保留。

**修法**。仍想保留的话：`gstack-config set plan_tune_hooks yes`，然后 `./setup`。

<a id="browse-extension-id-invalid"></a>
### `Error: browse_extension_id '<v>' is not a Chrome extension ID ... Existing value left unchanged.`

**修法**。从 `chrome://extensions` 复制 32 字母 ID（字母 a 到 p），然后 `gstack-config set browse_extension_id <id>`。

---

<a id="setup-crlf-repair"></a>
### `warning: left <n> locally edited file(s) with CRLF line endings that gstack pins to LF`

**含义**。Git for Windows 以 `core.autocrlf=true` 检出，所以 gstack 的嵌套 shell 脚本（技能 `bin/` 辅助、Claude hook 垫片、`scripts/app/*`）在 `.gitattributes` 把它们钉定为 LF（#3110）之前是以 CRLF 写下的。Git Bash 照样能跑，但读同一份检出的 Linux bash（同步树、WSL、bind mount）会以 `set: pipefail: invalid option name` 失败，而这样失败的 hook 会挡住它守卫的工具调用。拉取新规则修不好既有拷贝——git 绝不改写内容没变的文件。setup 用一次 `git ls-files --eol` 找出这些文件并按 LF 重新检出。本地编辑过的文件它不动，只在本警告里点名。同一小节还覆盖 `skipped the CRLF repair`（另一个 setup 占着安装注册表锁）与 `the CRLF repair could not rewrite every file`。

**修法**。编辑过的文件：stash 再恢复——git 会以 LF 写回并保留你的编辑：

```bash
cd ~/.claude/skills/gstack && git stash && git stash pop
```

修复被跳过：等另一个 setup 结束后重跑 `./setup`。修复失败：在检出里 `git checkout -- . && ./setup`，丢弃本地编辑并改写全部文件。安装目录不是 `~/.claude/skills/gstack` 时用你自己的（`./setup --status` 打印它）。预期结果：下一次 `./setup` 不再打印 CRLF 警告。

## 浏览器

<a id="browse-runtime-version-skew"></a>
### `[browse] this install's browse CLI (<root>, build <hash>) and the gstack checkout's server bundle (<checkout>, build <hash>) are from different builds, so the server was not started. ...`

**含义**。在 Windows 上，宿主运行时根目录（`~/.codex/skills/gstack` 及其他环境变量宿主）持有的 browse 副本没有 `node_modules`，所以它的 CLI 会启动 `.source-path` 里记录的 gstack checkout 中的服务器包。该 checkout 被重建（或更新）时没有刷新这个运行时根目录，两个构建不一致，于是 browse 拒绝运行不匹配的服务器。

**修法**。从消息指名的 checkout 重跑 setup；它会重建、保留你已保存的包并刷新每个运行时根目录（还没装可选 `browser` 包的话加 `--pack browser`）：

```bash
cd <checkout> && ./setup
```

<a id="browse-chain-no-flow"></a>
### `[browse] chain: no flow to run (stdin was empty)` (or `stdin is a terminal`, `stdin could not be read (EAGAIN)`)

**含义**。不带参数的 `browse chain` 运行管道传入的 JSON flow。什么都没有到达，所以它在启动浏览器之前以 1 退出。它以前在 Windows 上什么都不运行也以 0 退出。

**修法**。把 flow 用管道传入，或作为参数传入：

```bash
echo '[["goto","https://example.com"],["text"]]' | browse chain
browse chain 'goto https://example.com | text'
```

<a id="browse-chromium-path-failed"></a>
### `Chromium at GSTACK_CHROMIUM_PATH=<path> failed to launch: ...`

**含义**。无头 browse、有头 browse、`browse handoff` 与 make-pdf 都使用 `GSTACK_CHROMIUM_PATH`（NixOS、macOS 13）。那个二进制启动不了。

**修法**。把 `GSTACK_CHROMIUM_PATH` 指向一个可用的 Chromium，或 `unset GSTACK_CHROMIUM_PATH` 改用 gstack 内置的。

<a id="browse-profile-in-use"></a>
### `Headed Chromium profile <dir> is in use by Chromium PID <pid> (started by PID <ppid>: <name>). ...`

**含义**。有头 browse 为每个项目保留一个配置目录（`<project>/.gstack/chromium-profile`）。一个活着的浏览器占着它，而 browse 绝不杀它。`... is locked by PID <pid> on another host (<host>)` 表示锁经由同步文件夹来自另一台机器。

**修法**。关掉那个浏览器，或 `export CHROMIUM_PROFILE=<另一个目录>`。对另一台机器的情况，在那边停掉它，或确定没有进程在用之后删除 `<dir>/SingletonLock`。

<a id="browse-profile-per-project"></a>
### `[browse] Headed browse now keeps a profile per project ...`

**含义**。首次使用时，若没有浏览器占用，会从 `~/.gstack/chromium-profile` 复制你的登录状态；否则从空白开始并打印导入方法。`browse profiles` 列出它们，`browse profiles prune --days 30` 移除闲置的。

<a id="browse-blocked-address"></a>
### `Blocked: <host> is a cloud metadata or link-local address` / `... resolves to a cloud metadata or link-local address`

**含义**。Browse 拒绝 169.254.0.0/16（含容器凭据端点）、100.100.100.200、fe80::/10 与 fc00::/7 的一切数字写法，重定向或页面驱动导航之后也一样。标签页被重置为 `about:blank`，命令失败。这不可覆盖。

<a id="browse-forbidden-origin"></a>
### `forbidden origin`（来自侧边栏终端）

**含义**。该终端只接受 gstack 的扩展。自建或 fork 的扩展有不同的 ID。`BROWSE_EXTENSION_ID` 不再被读取。

**修法**。`gstack-config set browse_extension_id <你的 32 字母 id>`。

<a id="browse-type-selector-hint"></a>
### `hint: "<word>" looks like a CSS selector`

**含义**。裸的 `browse type <text>` 是向聚焦元素输入文本。第一个词看起来像选择器，于是被当作文本敲了进去。

**修法**。`browse type --selector '<sel>' <text>`（以 `--` 开头的文本放到 `--` 之后）。

<a id="browse-server-node-missing"></a>
### `server-node.mjs not found. Run bun run build`（Windows）

**修法**。`cd <gstack checkout> && bun run build`。

<a id="freeze-helpers-out-of-date"></a>
### `[freeze] Hook helpers out of date (partial upgrade?)`

**含义**。`check-freeze.sh` 与 `hook-extract.sh` 来自不同的 gstack 版本。

**修法**。`cd <gstack checkout> && ./setup`（或 `/unfreeze`）。

<a id="browse-chromium-pid-unrecorded"></a>
### `[browse] Could not record the Chromium PID (CDP SystemInfo.getProcessInfo: <error>); browse stop cannot reap a surviving Chromium.`

**含义**。对于它自己启动的无头 Chromium，browse 会通过 CDP 读取浏览器的进程 id，好让 `browse stop` 能杀掉比服务器活得久的浏览器。那次读取失败或超过 2 秒，所以本次会话的浏览器没有被记录。gstack 没有启动的浏览器绝不会被记录或杀死。

**修法**。`browse stop` 之后，用 `ps aux | grep -i chrom` 检查残留的浏览器，并用 `kill <pid>` 结束它。

<a id="browse-no-active-page"></a>
### `No active page. Use "browse goto <url>" first.`（最后一个标签页在 browse 之外被关闭后）

**含义**。当所有标签页都在 browse 之外被关闭（有头窗口的标签页被手工关闭，或某个页面自行关闭）时，更早的版本会让之后的每条命令——包括 `status` 与 `stop`——都这样失败，直到守护进程被杀（#3167）。现在 `status` 与 `stop` 无需打开标签页即可应答，任何其他命令都会先打开一个新的空白标签页并打印 `[browse] warning: every tab was closed outside browse, so this command ran on a new blank tab; open your page again with: browse goto <url>`。

**修法**。`browse goto <url>` 重新打开你的页面。

**修复于**。v1.91.101.0 之后的第一个发布（#3167）。

<a id="browse-tab-unrecoverable"></a>
### ``browse: every tab was closed outside browse and a new one could not be opened, because the browser or its context is gone (<cause>); fix: run `browse restart` ... (BROWSE_TAB_UNRECOVERABLE)``

**含义**。所有标签页都在 browse 之外被关闭，浏览器或其上下文也没了，于是 browse 无法打开标签页来运行命令。`browse status` 与 `browse stop` 仍会应答。

**修法**。`browse restart`（gstack 技能内为 `$B restart`），然后再次运行该命令。

**修复于**。v1.91.101.0 之后的第一个发布（#3167）。

<a id="browse-session-invalid"></a>
### ``browse: the session name is not 1-64 letters, digits, dots, colons, underscores or dashes ("<name>"); fix: pick a name like agent-1 ... (BROWSE_SESSION_INVALID)``

**含义**。`BROWSE_SESSION` 或 `--session` 里的名字不会被 browse 用作标签页所有者。

**修法**。用 `agent-1` 这类短名字。空的 `BROWSE_SESSION=` 会关闭会话并使用共享的活动标签页。

<a id="browse-session-root-only"></a>
### ``browse: only the local root token may name a session ... (BROWSE_SESSION_ROOT_ONLY)``

**含义**。一个配对或受限（scoped）的 agent 发来了会话名。会话属于共享根 token 的本地 agent；受限 agent 已经有自己的标签页。

**修法**。运行 `newtab`，并在每条命令上传回返回的 `tabId`。

<a id="browse-session-tab-reset"></a>
### ``browse: this session's tab was closed ... (session <name>'s tab <id> was closed; it was on <url>); fix: open the page again ... (BROWSE_SESSION_TAB_RESET)``

**含义**。该会话工作的标签页没了：有人对它执行了 `closetab`、关掉了窗口，或它闲置超过 `BROWSE_SESSION_IDLE_MINUTES`（默认 120）。browse 拒绝读取，而不是从空白页应答。

**修法**。在同一会话里 `browse goto <url>` 会为它打开一个新标签页，然后在使用 `@refs` 之前再次 `snapshot`。

<a id="browse-session-limit"></a>
### ``browse: every session slot is running a command ... (BROWSE_SESSION_LIMIT)``

**含义**。`BROWSE_MAX_SESSIONS` 个会话（默认 16）都在命令执行中，browse 无法关掉一个闲置的来为新会话开标签页。

**修法**。稍后重试，或调高 `BROWSE_MAX_SESSIONS`。

<a id="browse-device-unknown"></a>
### ``browse: no Playwright device has that name, so nothing on the tab changed ("<name>"; nearest: ...); fix: $B device --list (BROWSE_DEVICE_UNKNOWN)``

**含义**。`$B device <name>` 大小写不敏感地匹配 Playwright `devices` 表里的名字。你给的名字不在其中，所以标签页未被触碰。该行列出最接近的三个名字。

**修法**。`$B device --list` 打印所有名字；带空格的名字要加引号（`$B device "iPhone 15"`）。加 `--landscape` 使用旋转后的档案。

**修复于**。v1.92.61.0 之后的第一个发布（#3058）。

<a id="browse-device-cdp-failed"></a>
### ``browse: Chromium refused a device emulation call on this tab (<method>: <error>; the tab is partly emulated); fix: $B device off (BROWSE_DEVICE_CDP_FAILED)``

**含义**。手机模拟是对标签页自身会话的三次 DevTools 调用（尺寸、触摸、user agent）。其中一次失败了；该行指名它，并说明它之前的调用是否已经改变了标签页。

**修法**。`$B device off` 清除全部三项，然后重试该设备。若仍失败，说明标签页或浏览器已没了：`$B restart`。

**修复于**。v1.92.61.0 之后的第一个发布（#3058）。

<a id="browse-touch-no-device"></a>
### ``browse: touch input needs a phone profile on this tab first ($B tap on this tab); fix: $B device "iPhone 15" (BROWSE_TOUCH_NO_DEVICE)``

**含义**。`tap`、`swipe`、`pinch` 与 `touch` 发送真实触摸事件，页面只在触摸设备上能看到。当前标签页没有手机档案。

**修法**。在同一标签页上 `$B device "iPhone 15"`（或 `$B device --list` 里的任何名字），然后重复触摸命令。

**修复于**。v1.92.61.0 之后的第一个发布（#3058）。

<a id="browse-run-code-no-script"></a>
### ``RUN_CODE_NO_SCRIPT``

**含义**。调用 `$B run-code` 时没有内联脚本、`--file` 或 `-` stdin 输入（或 stdin 为空/是 TTY）。
裸的 `$B run-code` 从不隐式读 stdin，所以非 TTY 管道不会挂起。

**修法**。传入内联 JavaScript（`$B run-code 'return page.title()'`），用 `$B run-code -` 显式管道
stdin，或传 `--file <path>`。

<a id="browse-run-code-usage"></a>
### ``RUN_CODE_USAGE``

**含义**。向 `$B run-code` 传了不受支持的 flag、超出范围的 `--timeout`（必须在 `1000`–`120000` ms）、
不安全的 `--out` 路径，或读不了的 `--file`。

**修法**。传有效 flag（`--timeout 30000`、`--out /tmp/qa`、`--json`）且恰好一个脚本输入。

<a id="browse-run-code-nested"></a>
### ``RUN_CODE_NESTED``

**含义**。`run-code` 不能嵌在 `chain`、`tab-each` 或 `POST /batch` 里，以免退出码与重试安全性语义被
掩盖。

**修法**。在 `chain`、`tab-each`、`/batch` 之外直接调用 `$B run-code`。

<a id="browse-run-code-syntax"></a>
### ``RUN_CODE_SYNTAX``

**含义**。脚本在执行开始之前未通过 JavaScript 编译（`safe_to_retry: true`）。

**修法**。修好所报 `script:LINE:COL` 处的语法错误并重跑。

<a id="browse-run-code-script-error"></a>
### ``RUN_CODE_SCRIPT_ERROR``

**含义**。脚本在执行开始之后抛出了运行时或 Playwright locator 异常（`safe_to_retry: false`）。

**修法**。检查 overlay 与可见控件诊断，用 `$B snapshot -i --tab-id <N>` / `$B url --tab-id <N>`
查看标签页的真实状态，并在重试前改进你的 Playwright locator。

<a id="browse-run-code-timeout"></a>
### ``RUN_CODE_TIMEOUT``

**含义**。运行超过了守护进程持有的墙钟期限（默认 30s，上限 120s），worker 被隔离并终止
（`safe_to_retry: false`）。

**修法**。用 `$B snapshot -i --tab-id <N>` 查看标签页真实状态，把 flow 拆成更短的步骤，或把
`--timeout` 提到最多 `120000` ms。

<a id="browse-run-code-memory"></a>
### ``RUN_CODE_MEMORY``

**含义**。worker 进程超过了固定的 512 MB RSS 上限，被杀死（`safe_to_retry: false`）。

**修法**。减小脚本内的内存缓冲，或经 `saveArtifact` 写出大负载。

<a id="browse-run-code-busy"></a>
### ``RUN_CODE_BUSY``

**含义**。4 个并发 `run-code` worker 槽位当前全被占用（`safe_to_retry: true`，`Retry-After: 2`）。

**修法**。等 2 秒后重试最多 3 次，或退回离散的 `$B` 动词。

<a id="browse-run-code-tab-busy"></a>
### ``RUN_CODE_TAB_BUSY``

**含义**。目标标签页已持有一个活跃的 `run-code` 租约（`safe_to_retry: true`，`Retry-After: 2`）。

**修法**。等 2 秒让进行中的运行结束，或用 `--tab-id <N>` 换一个标签页。

<a id="browse-run-code-tab-not-found"></a>
### ``RUN_CODE_TAB_NOT_FOUND``

**含义**。显式给的 `--tab-id` 不存在；`run-code` 拒绝而不是悄悄退到另一个标签页。

**修法**。运行 `$B tabs` 列出打开的标签页，并传一个存在的 `--tab-id <N>`。

<a id="browse-run-code-tab-closed"></a>
### ``RUN_CODE_TAB_CLOSED``

**含义**。`run-code` 执行期间目标标签页被关闭（`safe_to_retry: false`）。

**修法**。用 `$B newtab <url>` 开一个新标签页，重试之前先确认副作用是否已发生。

<a id="browse-run-code-tab-quarantined"></a>
### ``RUN_CODE_TAB_QUARANTINED``

**含义**。该标签页未通过终止后的响应性检查，为保护后续命令已被隔离。

**修法**。用 `$B closetab <N> && $B newtab <url>` 关闭并重建标签页。

<a id="browse-run-code-denied"></a>
### ``RUN_CODE_DENIED``

**含义**。v1 中 `$B run-code` 仅限授权 origin 上的本地 root 无头会话使用（`--tunnel`、配对 token、
`$B skill run` token、watch 模式或不允许的 cookie 导入 origin 一律拒绝）。

**修法**。受限/隧道调用方用离散 `$B` 动词（`$B snapshot -i`），或从授权的本地 root 无头会话运行。

<a id="browse-run-code-headed-unsupported"></a>
### ``RUN_CODE_HEADED_UNSUPPORTED``

**含义**。v1 中 `$B run-code` 在有头的用户浏览器档案上被禁用。

**修法**。有头模式下用离散 `$B` 动词，或对无头本地守护进程运行。

<a id="browse-run-code-windows-unsupported"></a>
### ``RUN_CODE_WINDOWS_UNSUPPORTED``

**含义**。v1 中 Windows 不支持 `$B run-code` 的 worker 执行（最低支持层级）。

**修法**。在 Windows 上用离散 `$B` 动词（`$B goto`、`$B snapshot -i`、`$B click`、`$B fill`）。

<a id="browse-run-code-content-blocked"></a>
### ``RUN_CODE_CONTENT_BLOCKED``

**含义**。内容安全过滤器在脚本已经运行之后拦截了序列化输出（`safe_to_retry: false`）。

**修法**。用 `$B snapshot -i --tab-id <N>` / `$B url --tab-id <N>` 核实标签页真实状态，
不要盲目重放变更。

<a id="browse-run-code-artifact-limit"></a>
### ``RUN_CODE_ARTIFACT_LIMIT``

**含义**。保存的产物或桥接下载超过了 20 个文件 / 50 MB 的上限，或在复制到 `--out` 时失败。

**修法**。对齐报错里列出的已确认保存路径，并把每次运行的产物控制在 20 个文件、50 MB 以内。

<a id="browse-run-code-worker-failed"></a>
### ``RUN_CODE_WORKER_FAILED``

**含义**。worker 进程启动失败、经受限 CDP 附着失败，或意外崩溃。已脱敏的追踪写在
`$GSTACK_STATE_ROOT/browse/run-code/` 下。

**修法**。查看打印的追踪文件，检查 `$B status`，并用 `./setup` 验证 Bun/Playwright 安装。

<a id="browse-run-code-ipc-backpressure"></a>
### ``RUN_CODE_IPC_BACKPRESSURE``

**含义**。worker IPC 超过 16 MB 入站帧或 32 MB 出站队列上限，worker 被杀死
（`safe_to_retry: false`）。

**修法**。核实标签页状态，减少高频 DOM/网络输出，并拆分 flow。

<a id="browse-run-code-outcome-unknown"></a>
### ``RUN_CODE_OUTCOME_UNKNOWN``

**含义**。CLI 在派发 `run-code` 之后丢失了传输层应答（socket 关闭、`fetch failed`、超时或发送后
401），所以该请求未被重放（`safe_to_retry: false`）。本地追踪保存在
`$GSTACK_STATE_ROOT/browse/run-code/` 下。

**修法**。用 `$B snapshot -i --tab-id <N>` / `$B url --tab-id <N>` 核实真实状态，查看追踪文件，
且只在证明没有效果之后重试至多一次。

## Windows

<a id="windows-smart-app-control"></a>
### `Windows blocked compiled gstack binaries at launch (Smart App Control or another application-control policy, #2595)` / `bash: .../browse.exe: Permission denied`

**含义**。已知问题（#2595、#2124）。gstack 在你的机器上用 Bun 编译五个二进制：`browse`、`find-browse`、`design`、`pdf` 与 `gstack-global-discover`。它们没有签名，而在一台机器上构建的二进制永远攒不到 Smart App Control 认可、用来代替签名的信誉，所以开着 Smart App Control 的 Windows 11 拒绝启动它们。Git Bash 把它报成 `Permission denied`——看起来像文件权限问题，其实是代码完整性（PowerShell 说 `An Application Control policy has blocked this file`）。setup 现在会运行每个二进制的 `--version`，指名被拦的那些以及需要它们的技能：gstack 浏览器回退（`/browse`、`/qa`、`/qa-only`、`/design-review`、`/canary`、`/benchmark`、`/pair-agent`、`/scrape`、`/make-pdf`）、design 二进制（`/design-consultation`、`/design-shotgun`、`/design-html`、`/plan-design-review`）与 `/retro global`。其余技能都能工作。`gstack-doctor` 的 `browse bundle` 与 `binaries` 行显示同一状态。确切的 Windows 报错文本尚未在 Smart App Control 机器上核实；setup 会在分类旁边打印原始的第一行。

**修法**。Smart App Control 没有按文件的白名单。当前的选择：

- 在 WSL 里运行 gstack（`wsl --install`，然后在 Linux 发行版中安装 gstack）。WSL 运行的是 gstack 的 Linux 构建，Smart App Control 不检查它。
- 或在 Windows 安全中心 > 应用和浏览器控制 > Smart App Control 设置里关掉它。在装了 2026 年 4 月更新的 Windows 11 上，之后可以再打开而无需重装 Windows；更老的构建上一旦关闭就是永久的。只要它开着，gstack 的二进制就会一直被拦。

签名的发布二进制才是真正的修复，记录在 `TODOS.md`。Windows 放行这些二进制后，重跑 `./setup`；该消息会消失。

**预期结果**。setup 不再打印 "Windows blocked" 行，`gstack-doctor` 的 `browse bundle` 与 `binaries` 显示 `ok`。

<a id="setup-ps1-unexpected-eof"></a>
### `setup: -c: line 1: unexpected EOF while looking for matching '"'` / `setup: -c: line 2: syntax error: unexpected end of file` from `.\setup.ps1`

**含义**。Windows PowerShell 5.1（`powershell.exe`，Windows 默认的 PowerShell）以传统方式向原生程序传参，并剥掉其中的双引号。在修复 #3130 的发布之前，`setup.ps1` 交给 Git Bash 的 `bash -c` 脚本里含有双引号，于是 bash 读到坏脚本，什么都没装。PowerShell 7.3 及更新版本不受影响。

**修法**。更新 gstack（在 Git Bash 里：`cd ~/.claude/skills/gstack && git pull
--ff-only`），然后再次运行 `.\setup.ps1`：它的脚本不再含有双引号。在那之前，从 Git Bash 运行
`./setup`，或从 PowerShell 7（`pwsh`）运行 `.\setup.ps1`。

<a id="setup-ps1-empty-argument"></a>
### `setup.ps1: argument N is empty; setup takes no empty arguments. Nothing was installed or changed. (SETUP_PS1_EMPTY_ARGUMENT; ...)`

**含义**。你传给 `.\setup.ps1` 的某个参数是空字符串（例如 `''`，或未设置的变量如 `$hostName`）。setup 不接受空参数，而 `setup.ps1` 在 Windows PowerShell 5.1 下向 Git Bash 传参的方式带不动空参数，所以它在运行任何东西之前就拒绝了。

**修法**。去掉空参数，或给它一个值：

```powershell
.\setup.ps1 --host codex
```

---

<a id="setup-deps-migrate-failed"></a>
### `gstack: WARN kept the full dependency install (SETUP_DEPS_MIGRATE_FAILED; ...): <cause>`

**含义**。你的安装早于 v1.91.231.0，所以仍带着测试与评测包（约 520 MB，主要是 Claude Agent SDK）。setup 把 `node_modules` 挪到一边以只装生产依赖，那次安装失败，于是 setup 把完整的 `node_modules` 放了回去。什么都没被移除，gstack 继续在完整安装上工作。

**修法**。修复警告指名的原因（无网络、代理、磁盘满），然后再次运行 `./setup`。在这个 checkout 里开发 gstack？标记它，setup 从此保留开发包：

```bash
git config gstack.contributor true
```

---

<a id="chromium-install-exit-127"></a>
### `Chromium bootstrap: chromium-install — <bun> x playwright install chromium exited 127 (command not found); install Bun from bun.sh (winget Bun ships no bunx), or skip with ./setup --no-browser (Git Bash) or .\setup.ps1 --no-browser (PowerShell)`

**含义**。setup（或 `bin/gstack-browser-ensure`，报为 `BROWSER_UNAVAILABLE
<bun> x playwright install chromium exited 127 (command not found)`）无法运行 Playwright 安装器：shell 找不到可运行的命令。在修复 #3131 的发布之前，setup 调用 `bunx`——winget 安装的 Bun 不带它——并把失败报成 `exited 127 (offline,
proxy, or blocked download?)`。现在它通过解析到的 Bun 运行 `bun x`，所以退出码 127 表示那个 Bun 本身或它启动的某个命令缺失。不需要浏览器的技能无论如何都会安装。

**修法**。从 https://bun.sh 安装 Bun（它带 `bun` 与 `bunx`），然后再次运行 setup。想暂时不带浏览器安装，在 Git Bash 里：

```bash
./setup --no-browser
```

或在 Windows PowerShell 里：

```powershell
.\setup.ps1 --no-browser
```

---

<a id="bash-unavailable"></a>
### `gstack: no Git Bash found to run gstack's bash scripts on Windows (tried ...); fix: ... (BASH_UNAVAILABLE)`

**含义**。Windows 无法运行带 shebang 的脚本，所以 gstack 把它的 bash 脚本（`gstack-wtree`、`gstack-slug`、各 hook 的 bin、regen 与 pregate 选择清单里的 `bash -c` 命令）交给 Git Bash。它按以下顺序查找，消息会列出尝试过的每个候选及其被拒的原因：

1. `GSTACK_GIT_BASH`（或旧名 `GSTACK_BASH`；两者都设置且不同时，`GSTACK_GIT_BASH` 胜出，并有一行警告说明）。不存在的值会被拒绝，而不是跳过。
2. `git --exec-path` 旁边的 bash（能找到 scoop、每用户与便携版 Git）。
3. `C:\Program Files\Git`、`C:\Program Files (x86)\Git`、
   `%LOCALAPPDATA%\Programs\Git` 与 scoop 的 `git\current`。
4. PATH 上的 `bash`，仅当 `uname -s` 报告 MSYS 或 MINGW 时。`System32` 或
   `WindowsApps` 里 WSL 的 `bash.exe` 绝不会被用：它把 `C:\...` 路径当 Linux 路径读。既非前两者情况的 PATH bash（例如 Cygwin）也不再使用。

#3197 之前这些命令直接 spawn 脚本，于是 `gstack-restamp` 以 `cannot fingerprint the working tree ()` 拒绝，而 `gstack-gate-diff` 与 `gstack-evidence` 静默丢弃指纹。

**修法**。安装 Git for Windows（PowerShell 里 `winget install --id Git.Git -e`），或永久地把 gstack 指向你的 bash.exe。Git Bash 里的 `export` 只影响那个 shell，所以要设在 Claude Code 读取它的地方：

- Windows PowerShell 5.1 或 PowerShell 7，然后重启 Claude Code：

  ```powershell
  [Environment]::SetEnvironmentVariable('GSTACK_GIT_BASH', 'C:\Program Files\Git\bin\bash.exe', 'User')
  ```

- 或 `~/.claude/settings.json` 的 `env` 块：

  ```json
  { "env": { "GSTACK_GIT_BASH": "C:/Program Files/Git/bin/bash.exe" } }
  ```

hook 会把它找到的 bash 缓存在 `<state root>/cache/windows-bash.json`（以 `git.exe` 的路径与修改时间为键，使用前复查）；覆盖值从不缓存。

**预期结果**。`gstack-restamp --dry-run` 打印它的 diff，`gstack-gate-diff` 记录以树 id 结尾的候选而不是 `+nowtree`。

<a id="gate-error-no-base"></a>
### `GATE_ERROR=no_base`

**含义**。`gstack-gate-diff` 无法解析它要对照 diff 的 base（`GATE_ERROR=no_base ref=<ref> fix=<git command>` 是它唯一的 stdout 行，退出码 2）。该 ref 不是本 checkout 里的提交：浅克隆（CI 默认 `fetch-depth: 1`）、从未抓取过的远端分支（没有 `refs/remotes/origin/main` 的 `origin/main`），或浅历史里缺了第一父提交的 `--commit`。该工具绝不猜测 base，因为对着错误或不存在的 base 得到的空 diff 会被读作"没有门禁编辑"而通过评审。`gstack-diff-scope` 对同一原因打印 `SCOPE_ERROR=no_base`（所有 flag 为 false，退出码 2）；当没有给出 base 且 `origin/HEAD` 指向当前检出的分支（或其上游，或 HEAD 自己的提交），而没有 PR base、活的远端 HEAD、`origin/main` 或 `origin/master` 可解析时也一样（其注释行有说明）。

**修法**。运行该行打印的命令。它就是为本 checkout 构建的：未抓取的分支用 `git fetch origin +<branch>:refs/remotes/origin/<branch>`；浅克隆用 `git fetch --unshallow origin <refspec>` 或 `git fetch --deepen=50 origin`。在工作流里，在运行 `gstack-gate-diff` 或 `gstack-diff-scope` 的步骤之前，先以 `fetch-depth: 0` 检出（或显式抓取 base）。

**预期结果**。`gstack-gate-diff <base>` 打印 `GATE_SUMMARY:`，`gstack-diff-scope` 打印其 `SCOPE_*` flag 且没有错误行。

---

## Codex 与其他环境变量宿主

<a id="gstack-no-install-found"></a>
### `gstack: no install found (tried <path>). Fix: ./setup --host <host> from your gstack checkout; ./setup --status shows it.`

**含义**。在 Codex、Factory、OpenCode、Cursor、Copilot 与 Kiro 上，每个 bash 块都会自己找 gstack：先是一个导出的 `GSTACK_ROOT`（含 `bin/` 与 `lib/`），然后是仓库内安装，最后是宿主的全局安装（Codex 上是 `$CODEX_HOME/skills/gstack`）。一个都不存在。为单个文件夹安装的技能（Hermes，或 `./setup` 写入的 Codex 安装）是其第一个块的例外：该块运行文件夹自己的 `bin/gstack-skill-start` 并忽略导出的 `GSTACK_ROOT`。当该文件夹缺失时，块会打印这一行，其启动命令随后失败。

**修法。**

```bash
cd <gstack checkout> && ./setup --host codex   # 或你的宿主
./setup --status
```

**预期结果**。`./setup --status` 列出该安装，并说明 router 是真实文件、其小节链接都能解析。

<a id="setup-status-router-symlink"></a>
### `router is a symlink, which Codex skips` / `section links: N of M broken (first: ...)`

**含义**。`./setup --status` 会检查每个已登记的安装。Codex 会忽略符号链接的 SKILL.md，而一条断掉的小节链接意味着被切分的技能无法加载下一步。

**修法**。`cd <source> && ./setup --host <host>`（命令已打印）。

<a id="setup-skill-copy-saved"></a>
### `saved your edited <path> to <backup> (setup rewrites gstack's SKILL.md copies on every run)`

**含义**。已安装的 router 与嵌套 SKILL.md 文件现在是真实副本，每次 setup 都会重写。你的手工编辑已先被保存。

**保留了什么**。你的编辑，在 `<backup>`。请把定制内容移进你自己的技能。

<a id="setup-skill-copy-backup-failed"></a>
### `error: could not back up an edited SKILL.md copy under <root>; the previous runtime root is unchanged`

**修法**。修复 `<state root>/backups` 的权限，然后 `./setup --host <host>`。

<a id="upgrade-not-a-checkout"></a>
### `ERROR: <dir> is not a gstack checkout; nothing was changed. Re-run Step 2.` / `INSTALL_DIR is not set: re-run Step 2 ...`

**含义**。/gstack-upgrade 现在会在任何 git 命令之前检查自己是否在 gstack 自己的 checkout 里。某个块在没有 Step 2 打印的路径下运行了，于是它停下，而没有碰你的项目。

**修法**。重新运行 Step 2，并在该块前加上 `INSTALL_DIR=<打印的路径>`。在 Windows（Git Bash）上，即使 `INSTALL_DIR` 设置正确，旧版 /gstack-upgrade 文本会比较同一路径的两种写法并仍然拒绝；用 `cd <install dir> && git pull --ff-only --autostash && ./setup` 恢复（见 [hook 误报](#setup-hook-does-not-parse)）。

<a id="skill-over-size-limit"></a>
### `<host>/<skill>/SKILL.md is <bytes> bytes, over the 160,000-byte limit. Fix: carve sections with usesLazySections() for this skill.`

**含义**。给贡献者：宿主最多读取单个 SKILL.md 的 160,000 字节。`bun run gen:skill-docs` 在仓库里会失败，在 `--install-root` 下会告警。

## 模型策略

[model-policy 指南](https://github.com/garrytan/gstack/blob/main/docs/model-policy.md)解释了两个层级、全部七项设置、优先级以及只读检查命令。解析出的选择并不能证明所请求的提供商或模型真的可以运行。

<a id="model-policy-config"></a>
### 模型策略配置无效或不可读

**含义**。新的策略路径读不出一份自洽的配置，或某个已配置的值无效。不可读的文件不会被当作未设置处理：那样做可能悄悄选中 premium 默认值。

**修法**。修复报错所指的文件或键。`plan_review_tier` 接受 `frontier`、`smart` 或 `host`；`implementation_tier` 接受 `frontier` 或 `smart`。用 `gstack-config unset <key>` 恢复默认值，而不是留下一个空值。被拒绝的 `set` 会保留旧值不变。修正属主/读取权限，而不是删掉一个无关的状态目录。对于 `plan_review_tier = smart` 这类格式错误的行，先编辑报错所指的文件，改正或删除该行：`unset` 只能移除规范的 `key:` 记录，修不了拼错的分隔符或带引号的键。

**预期结果**。`gstack-models list` 或对应的 `resolve` 命令会解释胜出的来源。此错误下没有运行任何外部模型调用。

<a id="model-policy-provider"></a>
### 自定义提供商需要显式模型或宿主模式

**含义**。原生设置或环境标志把评审者路由到了自定义端点或合作平台。公共 API 目录里的标识符在那里未必是有效的部署标识符。格式错误的原生提供商配置也会让 gstack 无法退回公共端点。

`config.toml` 的 `model` 恰好是所选层级目录 ID 的自定义 Codex 提供商会被原样使用。当 `config.toml` 没指名模型时，拒绝信息打印 `CODEX_MODEL_POLICY: custom_provider_requires_model`；指名了别的模型时打印 `CODEX_MODEL_POLICY: custom_provider_model_not_tier`。

**修法**。为该请求提供一个兼容的模型，设置该提供商的 gstack 环境覆盖或层级模型（tier-model）设置，或选择 `gstack-config set plan_review_tier host`。凭据要放在该提供商的正常认证机制里，绝不要放进模型设置。如果报错指出某个原生配置格式错误，先修复那个来源。

**预期结果**。检查报告一个显式选择，或诚实地报告已交由宿主管理。它不认证账号权益，也不会把公共默认值发给一个推断出来的自定义端点。

<a id="model-policy-selection"></a>
### 选定的评审模型不可用

**含义**。所请求的模型被拒绝，或提供商无法完成评审。模型可能不存在、该账号无权使用、已退役，或端点配置有误；请保留提供商的证据，而不是把这几类情况并成同一个诊断。此时并不意味着有任何成功的外部评审，gstack 也不会换用别的模型。

**修法**。修改报错所指的来源。例如，环境覆盖优先于层级设置，所以改层级无法取代它。取消或修正该覆盖，或为该请求显式指定一个受支持的模型。若报告的失败属于认证、配额、沙箱或超时，按对应的既有修法处理。使用身份缺失时状态仍是未知，即使检查显示过一个请求用的 ID。

**预期结果**。下一次调用会播报它的模型与来源，检查同一选择并报告提供商的真实结果。缓存的探测或原生回退都不算完成的外部评审。

<a id="model-policy-freshness"></a>
### 模型目录新鲜度未知、过期或需要更新

**含义**。官方证据变了、某个必需来源无法检查，或留存的证据与当前目录和解析器不匹配。`unknown/source-unavailable` 不代表最新。之后一次来源失败不得抹掉更早的退役发现，也不得关闭其维护 issue。

**修法**。在新鲜度工作流报告与跟踪 issue 里查看失败的来源与证据细节。必要时修复来源解析器或发布访问，然后在默认分支上手动运行该工作流。若有模型被取代或弃用，按[维护者清单](https://github.com/garrytan/gstack/blob/main/docs/model-policy.md#maintainer-update-checklist)认定替代品或记录一个受支持的缓解措施。不要仅仅因为新版本还没被采用就关闭 issue。

**预期结果**。完整的来源检查会产出与当前目录绑定的证据，而未解决的生命周期发现仍然可见。个人 pin 与无关 PR 不受影响。也检查一下工作流的最近运行日期：一个从不运行的定时任务无法报告自己的缺席。

#### 修复 `recoveryRequired` 状态

这个标志会刻意让 issue 保持开启，直到维护者修复记录。仅仅再抓取成功一次并不能证明已损坏的历史是可靠的。

1. 保存当前 issue 正文（包括其中留存的恢复归档），并下载最新的可信工作流报告。以它的 `report.state` 作为起始状态；不要编造运行 ID、目录哈希或检查日期。
2. 把它的 `lifecycle` 数组与 issue 中独立的 lifecycle 区块及任何留存归档对账。保留已知的退役、截止日期与人工处置。目录中仍存在的模型不得保留上一次替换留下的旧 `resolvedByCatalog` 标志。
3. 在 issue 编辑器里，在 `state:begin` 与 `state:end` 标记行之间恢复合法 JSON。把同一份 lifecycle 数组放回 `lifecycle:begin` 与 `lifecycle:end` 之间。恢复独立的 ownership 与 region 标记，托管区之外的人工文字保持原样。
4. 只有在对账之后才把 `recoveryRequired` 设为 `false`。若无法核实先前成功的证据，把 `lastSuccess` 设为 `null`，不要捏造新的成功。若生命周期历史无法恢复，保留该标志并让 issue 继续开启以待调查。
5. 在默认分支上运行 **Model-policy freshness**。只有完整、最新且没有未解决发现的证据才能关闭 issue。解析或来源错误会让它保持开启；不要靠抹掉历史制造一次通过。

## 外部评审（Codex 与 Claude Code）

外部评审把你的 diff、方案或问题发给第二家 AI 提供商。它们的结论来自 `lib/outside-review-result.ts`，该文件打印 `VERDICT: clean|findings|unverified|unavailable`。给它事件文件时，它还会打印 `OUTSIDE_USAGE:` 并带上 Codex 报告的 token 计数器；对方没有报告时打印 `OUTSIDE_USAGE: unknown`。带 P0 或 P1 发现的 `findings` 结论与原生 P0/P1 完全一样地阻断。`unverified` 与 `unavailable` 属于覆盖缺失：/gstack-ship 和 /review 继续进行，在就绪面板和 PR 正文中展示这个缺口，且绝不算通过。

<a id="outside-review-verdict"></a>
### 评审结论如何被读取

- **严重度标签**。`[P0]`-`[P3]`、Codex 原生的 `P1:` 标签，以及行首在可选的标题、列表符、编号或粗体之后的 P0-P3 标签：`**P1 — x**`、`**P1** — x`、`1. P2 — x`、`P2 —`、`### P1`，或表格单元格 `| P1 |`。P0 与 P1 阻断；P2 与 P3 仅供参考。处于标签位置但这些形式都读不出来的 P0-P3 记号（`## P1/P2 findings`）会让评审变成 [`unverified`](#outside-review-unparsed-severity)，绝不算 `clean`。代码围栏与行内代码是引用，不是标签。一个永不闭合的围栏，其文字仍会被排除在 `clean` 的证据之外，但在它的起始行之后，P0 或 P1 标签（或 Critical、High 字样）以及最后一行 `Verdict: not ready` 仍会阻断，读不出的标签仍会让评审变成 `unverified`。
- **标签位置的严重度单词**。`Severity: High`、`Priority: low`、以 `High:`、`High —`、`[High]` 或 `**High**` 开头的行（前面可有可选的标题、列表符或编号）、任意位置的粗体 `**High**`，或表格单元格 `| high |`。Critical 与 High 像 P0、P1 一样阻断；Medium 与 Low 像 P2、P3 一样仅供参考。正文里的单词不算数："high-level"、"low-risk"、"a medium-term follow-up" 和 "no critical findings" 都不是发现。
- **每一条评审门禁**。这些规则适用于所有汇总评审的门禁，包括 `/codex` consult 与 challenge 背后的 `execution` 门禁。最后一行 `Verdict:` 写着 `not ready` 的回复属于 `findings` 并以 3 退出——即使已经解析出可读的参考级严重度（P2 或 P3）；`FINDINGS:` 会给出其中最高的一个。无可读严重度的 not-ready 回复仍会打印 `FINDINGS: unspecified` 并以 3 退出。最后一行 `Verdict:` 若不是批准（`ready`、`LGTM`、`approve`、`ship it`、`pass`、`clean`、`good to go`，或恰好是 `NO_FINDINGS`），例如 `Can't verify`、`blocked`、`revise` 或空行；或一个声称有内容被排除、阻断、跳过、未运行、未执行或无法核实（或 "not yet"，或带 `?`，如 `Ready? No`）的批准——则属于 [`unverified`](#outside-review-unverified-verdict)，绝不算 `clean`。结论里的行内代码会像其他引文一样被抹掉，所以结论要写成纯文本：`Verdict: \`ready\`` 属于 unverified。只有以 `Verdict:` 开头的行（前面可有粗体、标题符或列表符）会被读取；裸 `Verdict` 标题之下、`>` 之后，或写成 `Overall verdict` 的结论不会被读取。
- **编号发现**。在带 `Verdict:` 行的回复里，行首的每一个编号项（`1. x`、`1. **Nonblocking — x**`）都是发现，除非回复以 `VERDICT: CLEAN` 结束。当某一项没有可读的严重度时，`FINDINGS:` 打印 `unspecified` 而不是 `none`（此处与 `gstack-outside-voice run` 相同）；结论仍由上述规则决定。
- **结论行**。评审与 structured 门禁只从评审者的最后一行读取 `clean`——恰好是 `VERDICT: CLEAN` 或 `VERDICT: FINDINGS`，单独占回复最后一个非空行且不在代码围栏内（整行外面套粗体、行内代码或列表符没关系）。收尾的 `VERDICT: NOT_REVIEWED` 行（大小写不敏感）一律把该运行标记为 [`unavailable`](#outside-review-not-reviewed)，无论其解释用什么语言。每条外部评审提示都会索要这行收尾结论，`gstack-outside-voice` 会在 `codex-cli` 与 `api` 的 `review` 和 `structured` 运行上附加一份含 `VERDICT: NOT_REVIEWED` 的 `OUTPUT CONTRACT`。散文永远不是 `clean` 的证据：没有这行的回复就是 [`unverified`](#outside-review-missing-verdict)，无论它多直白地说自己没发现问题（"No issues found in the diff."），因为 gstack 试过的每条散文规则都曾放过某个点名了问题的回复。P0 或 P1 发现（或 Critical、High 标签）或最后一行 `Verdict: not ready` 仍会让评审变成 `findings`，无论那行写什么；而更早出现的 `VERDICT: FINDINGS` 行会让收尾的 `VERDICT: CLEAN` 变成 [`unverified`](#outside-review-unverified-verdict)。只有 P2 或 P3 发现时，评审在两个取值下都通过，`FINDINGS:` 给出最高的那个。无可读严重度的 `VERDICT: FINDINGS` 是 [`unverified`](#outside-review-unverified)；在 `VERDICT: CLEAN` 之下，编号项不算发现。`spec` 门禁改读它的 `SCORE:` 与 `AMBIGUITIES:` 行；`/codex` consult 或 challenge 的回答只检查它是否运行过。
- **设计提案**（/design-consultation 与 /office-hours 中的设计方向声音）用 `proposal` 门禁读取：一个完成的提案只需要它的 `Recommendation: ... because ...` 行。

外部评审的提示会请评审者为每个发现标注 Critical、High、Medium 或 Low（或 P0-P3），并以结论行结束，所以大多数评审落在 `findings` 或 `clean`。

<a id="sourced-helper-location"></a>
### `gstack: cannot load gstack-codex-probe` / `gstack: cannot locate <helper> (shell: ...)` / `CODEX_MODE: helper_unavailable`

**含义**。技能以命令方式运行 `gstack-codex-probe`，每项检查一个子命令，所以你的 agent 用哪个 shell 无关紧要。`cannot load gstack-codex-probe` 与 `CODEX_MODE: helper_unavailable` 表示你的安装里探测脚本缺失或不可执行。

`cannot locate <helper> (shell: ...)` 出自一个仍以 `source` 加载进你 shell 的辅助脚本（`gstack-egress-lib.sh`，以及升级前渲染的技能 source 进来的 Codex 探测脚本）。这类辅助脚本靠 bash（`BASH_SOURCE`）或 zsh（`%x`）找到自己的目录。在其他任何 shell（dash、sh）里，或当 shell 说不出自己正在读哪个文件时，它会停下来而不是去猜一个路径。消息里写明了它看到的 shell。

**修法**。对于 `cannot load`，在你的 gstack checkout 里重跑 `./setup`（或 `/gstack-upgrade`）。对于 `cannot locate`，用 bash 或 zsh 运行该技能（macOS 与 Linux 的默认 shell），或告诉辅助脚本 gstack 装在哪里：

```bash
export GSTACK_ROOT=~/.claude/skills/gstack   # 你的安装目录；里面应有 bin/
```

如果你看到 `gstack: sourcing gstack-codex-probe is deprecated ...`，说明升级前渲染的技能仍在 source 这个探测脚本。在 2026-10-21 当天或之后发布某个版本之前它会继续工作；现在就运行 `/gstack-upgrade` 重新渲染你的技能。

**预期结果**。在任何 shell 里，`~/.claude/skills/gstack/bin/gstack-codex-probe select-model exec` 都会打印 `CODEX_SEL: <model>`（并在 stderr 上打印 `CODEX_MODEL: <model> (exec; source: ...)`），预检打印的 `CODEX_MODE` 也不再是 `helper_unavailable`。`gstack-codex-probe help` 会列出所有子命令。

<a id="codex-sandbox-unavailable"></a>
### `Codex outside review unavailable: Codex's sandbox could not start here (...)`

**含义**。Codex 在 Linux 沙箱（bubblewrap）里运行每条命令。许多容器和 devcontainer 里内核不允许非特权用户命名空间，于是沙箱无法启动，Codex 尝试的每条命令都会失败。gstack 如实报告这一点，而不是相信一份什么都没读到的评审。`CODEX_MODE: sandbox_unavailable` 是免费预检在任何付费调用之前发现的同一情况。

**保留了什么**。没有发送任何东西去评审，或该评审已被丢弃。你的代码与文件未被改动。

**修法**。为该容器启用非特权用户命名空间（Docker 需要一条允许它们的 seccomp 配置），或在一个你信任的容器里，让 Codex 在这个 shell 中不带沙箱运行：

```bash
export GSTACK_CODEX_NO_SANDBOX=1
```

**预期结果**。启用命名空间后，下一次评审打印 `OUTSIDE_STATUS: completed`。设置 `GSTACK_CODEX_NO_SANDBOX=1` 时，每次评审都会打印 `WARNING: GSTACK_CODEX_NO_SANDBOX=1: ...`，因为此时 Codex 能读写你的用户可以读写的任何内容。只有精确值 `1` 有效，且只从你的 shell 环境读取。

<a id="outside-review-commands-failed"></a>
### `... outside review unavailable: the reviewer could not run commands or read the diff (...)`

**含义**。评审者尝试运行命令但一条都没成功，或它的回答说自己无法运行命令或读取 diff。在那之后写下的 "no issues found" 不是评审。

**保留了什么**。什么都没有；回答显示在上面，但不计入。

**修法**。阅读上面评审者的 stderr，修复它指出的问题，然后重跑。

**预期结果**。`OUTSIDE_STATUS: completed` 且带有一行 `VERDICT:`。

<a id="outside-review-execution-failed"></a>
### `... outside review unavailable: the reviewer process failed (exit N: ...)`

**含义**。提供商 CLI 以非零码退出。括号里是 stderr 的第一行。

**保留了什么**。部分输出显示在上面；不计入。

**修法**。按提供商诊断修复原因（重新登录、修正模型、检查网络），然后重跑。

**预期结果**。`OUTSIDE_STATUS: completed`。

<a id="outside-review-timeout"></a>
### `... outside review unavailable: the reviewer hit its time limit and was stopped (exit 124)`

**含义**。提供商未在期限内完成，被停止了。

**保留了什么**。部分输出显示在上面；不计入。

**修法**。缩小范围后重跑，或检查提供商状态与你的网络。

**预期结果**。`OUTSIDE_STATUS: completed`。

<a id="outside-review-empty-response"></a>
### `... outside review unavailable: the reviewer returned no response`

**含义**。提供商成功退出但没有返回任何内容。

**修法**。阅读上面的 stderr，然后重跑。

**预期结果**。`OUTSIDE_STATUS: completed`。

<a id="outside-review-refused"></a>
### `... outside review unavailable: the reviewer declined to review`

**含义**。提供商以拒绝代替评审作了回答。

**修法**。重跑；若再次拒绝，就依赖原生评审。

**预期结果**。`OUTSIDE_STATUS: completed`。

<a id="outside-review-not-reviewed"></a>
### `... outside review unavailable: the reviewer reported that it could not complete the review (VERDICT: NOT_REVIEWED)`

**含义**。评审者以 `VERDICT: NOT_REVIEWED` 结束，因为它无法检视 diff 或无法完成评审。gstack 把这个记号当作 `unavailable`，无论其上方解释用什么语言，绝不算 `clean` 或 `findings`。

**保留了什么**。完整解释显示在上面；不计入评审覆盖。

**修法**。阅读上面评审者的解释，修好它指名的环境或输入，然后重跑评审。

**预期结果**。`OUTSIDE_STATUS: completed`，且为 `VERDICT: CLEAN` 或 `VERDICT: FINDINGS`。

<a id="outside-review-cyber-policy"></a>
### `... outside review unavailable: OpenAI declined the review under its cyber-security policy (cyber_policy) (...)`

**含义**。OpenAI 把评审简报标记为可能的网络安全风险并拒绝了它（Capy 转述为 `OpenAI key declined the request:
cyber_policy: ...`）。这不是认证、配额或模型问题；同一份简报发给另一个 OpenAI 模型也是同样答复：在
2026-11-13 的测试里，GPT-6.1 Sol 与 GPT-6 Astra 都拒绝了同样两份简报。

**修法**。在 GPT-6 Astra 上把简报改写成只读的正确性评审再重跑一次（不要攻击者角色扮演，不要利用代码
或复现；每个缺陷写成 file:line、代码在什么条件下返回错误答案、以及最小的修法），或原样在 Gemini 4
Carbon 上重跑。Capy 的 /gstack-ship 自己会把两者都做一遍：该趟先打印
`RETRY: reader=outside-voice/astra-read-only ...`；若 Astra 也拒绝，再打印
`RETRY: reader=outside-voice/gemini-4-carbon ...`。重试模型的家族若已经是该车道或原生评审者的家族
（例如 OpenAI 或 Google 车道）则跳过，因为 Step 11 拒绝任一家族的外部声音。其他宿主的外部声音
（Codex CLI、api 运行器）只报告这个原因；需要手工重跑。当每次尝试都被拒绝时，`RETRY: exhausted`
与 Step 11 记录的 `outside_note` 会说明缺少第二家族的读取：原生评审照常运行，PR 正文把这个缺口列为
覆盖缺失，绝不算通过。

**预期结果**。`OUTSIDE_RECORD: ... "outside_status":"completed","outside_note":"second-family read by ..."`。

<a id="outside-review-pre-dispatch-incompatible"></a>
### `... blocked: the rendered review brief was blocked before dispatch as incompatible with host or policy requirements (...)`

**含义**。一份渲染好的评审简报在派发之前（`sent` 从未被记录）就被判定与宿主或策略要求不兼容
（`kind=pre_dispatch_incompatible`）。这与派发之后、`sent` 已记录才返回的提供商拒绝
（`kind=returned_refusal`，如 `cyber_policy_refused` 或 `review_refused`）不同。两种情况下强制评审都
保持不完整（`review_complete=false`），`gstack-review-dispatch verify` 失败即关闭（`VERIFY: dirty`），
而且只要 checkout 运行记录或 `--ledger` 带着未解决的被阻评审，`gstack-ship-receipt write` 就拒绝盖章
回执。

**修法**。不要编辑渲染好的简报、重试被拒操作、改道另一个模型，或盖一张替代回执。用
`gstack-review-dispatch incompatible --ledger <ledger> --role <role> --pass <p> --reason "<detail>"`
干净地记录这次失败，然后用 `gstack-ship-receipt stop --run <run> --ledger <ledger>` 与
`gstack-ship-receipt result` 记录本地的受阻停止，并上报车道所有者，在其更新提示模板或 diff 范围之后
再开新一轮评审。

**预期结果**。`REVIEW_BLOCKED: kind=pre_dispatch_incompatible ... review_complete=false next_action=escalate_to_owner_for_brief_or_scope_repair` 与 `GSTACK_RESULT: skill=ship status=blocked ...`；在受阻的运行记录或台账未解决期间，不写任何 ship 回执。

<a id="outside-review-truncated"></a>
### `... outside review unavailable: the reviewer hit its output token limit and the response is cut off (...)`

**含义**。api 运行器的提供商在输出 token 上限处停止（Anthropic `stop_reason: max_tokens`、OpenAI `finish_reason: length`），于是评审在句中截断，其发现可能丢失。

**修法**。用更大的 `--max-tokens` 重跑（`gstack-outside-voice run` 或 `gstack-autoplan run`），或缩短提示词。`gstack-autoplan run` 默认向两家提供商都发送 16384，而 OpenAI 会把推理 token 计入其中；`gstack-outside-voice run` 仅向 Anthropic 发送该默认值。

**预期结果**。`OUTSIDE_STATUS: completed`。

<a id="outside-review-missing-markers"></a>
### `... outside review unavailable: the response lacks the markers this gate requires (...)`

**含义**。回答中没有门禁要检查的内容：一行把动作与理由配对的 `Recommendation:`（或一个 `## Recommendation` 标题，其后第一个非空行是带 `because` 理由的普通句子）、一对 `SCORE:`/`AMBIGUITIES:`、autoplan 的 `INPUT: <phase> <sha256>` 行与 `gstack-findings` 围栏，或严重度标签。`gstack-outside-voice run` 会按 autoplan 的 RESULT FORMAT（`--gate autoplan`）评判携带该格式的提示，所以报告 `missing review completion recommendation` 的 autoplan 第二模型评审来自早于该修复的 gstack：重跑之前先读它的结果文件。

**修法**。重跑评审。

**预期结果**。`OUTSIDE_STATUS: completed`。

<a id="outside-review-missing-verdict"></a>
### `... outside review: ran, verdict unverified (the review does not end with the required VERDICT line)`

**含义**。评审者完成了，但最后一行不是 `VERDICT: CLEAN`、`VERDICT: FINDINGS` 或
`VERDICT: NOT_REVIEWED`。gstack 只从这行读取通过，绝不从 "No issues found" 这类散文读取，所以该评审
是 `unverified`（[结论如何被读取](#outside-review-verdict)）。在结论行出现之前渲染的技能给出的回复也会
落在这里。

**保留了什么**。完整回答显示在上面，其中的 P0 或 P1 发现仍会阻断。

**修法**。阅读上面的输出并自行判断；它不算通过，/gstack-ship 和 /review 会把它列为覆盖缺失。从当前
技能重跑评审（`./setup` 会重新渲染它们），其提示会索要这行。

<a id="outside-review-unverified"></a>
### `... outside review: ran, verdict unverified (...)` / `OUTSIDE_STATUS: unverified` / `GATE: UNVERIFIED`

**含义**。评审报告了发现，或以 `VERDICT: FINDINGS` 结束，但没有任何发现带有可读的严重度标签或标注，
所以从它读不出通过或失败（[结论如何被读取](#outside-review-verdict)）。

**保留了什么**。完整回答显示在上面。

**修法**。阅读上面的输出并自行判断。它不算通过，/gstack-ship 和 /review 会把它列为覆盖缺失。

<a id="outside-review-unparsed-severity"></a>
### `... outside review: ran, verdict unverified (the review labels a finding with a P0-P3 severity in a form the parser cannot read (line N: "..."))` / `REASON: unparsed_severity`

**含义**。回复在某行行首放了一个 P0-P3 记号——本应是发现标签的位置——但形式不是 gstack 能读出单一严重度的样子，例如 `## P1/P2 findings` 或 `- P2/P3 nits`。gstack 不会去猜适用哪个严重度，所以结论是 unverified 而不是 `clean`。括号里引用的行（也以 `UNPARSED:` 打印）是第一个这样的标签。当同一回复还带有可读的 P0 或 P1 发现时，该发现会阻断（`VERDICT: findings`、退出码 3），未解析的行仍会打印。

**保留了什么**。完整回复显示在上面。

**修法**。阅读引用的行与回复并自行判断；它不算通过。重跑评审，要求评审者把每个发现标注为 `[P1] <title>` 或 `P1: <title>`。要复查一份已保存或已修正的回复，在你的 gstack checkout 里运行：

```bash
bun lib/outside-review-result.ts --verdict execution reply.md
```

（那些门禁用 `review` 或 `structured`。）

**预期结果**。`VERDICT: findings` 或 `VERDICT: clean`，带一个 P0-P3 的 `FINDINGS:` 值，且没有 `UNPARSED:` 行。

<a id="outside-review-unverified-verdict"></a>
### `... outside review: ran, verdict unverified (the reviewer's own verdict does not say the change is ready (Verdict: ...))` / `REASON: unverified_verdict`

**含义**。回复最后一行 `Verdict:` 既不是批准也不是 `not ready`，例如 `Verdict: Can't verify (one changed file excluded ...)`；或者它批准了，但同时又说什么内容被排除、阻断、跳过、未运行或无法核实，或者提出了问题。评审者没有说评审已完成且变更已就绪，所以 gstack 不把它算作 `clean`。括号里是引用的结论。除各类批准外，只有精确的 `NO_FINDINGS` 记号才算 clean 结论。

`/codex` consult 或 challenge 的回答若其结论是选择一个选项（`Verdict: go with B`、`Verdict: Proceed with the plan`），则有意标为 `unverified`：consult 是建议，不是通过/失败的评审，因此没有可报告的"通过"。读回答本身即可；没有结论行的回答保持 `clean`。

**保留了什么**。完整回复显示在上面。

**修法**。阅读该结论与回复并自行判断；它不算通过。修复结论指出的问题（漏出评审的文件、无法运行的测试套件），然后重跑评审。要复查一份已保存的回复，在你的 gstack checkout 里运行 `bun lib/outside-review-result.ts --verdict execution reply.md`。

**预期结果**。`VERDICT: clean` 或 `VERDICT: findings`，且最后一行结论批准该变更或写着 `not ready`。

<a id="codex-model-unusable"></a>
### `CODEX_MODE: model_unusable` / `MODEL_UNUSABLE`

**含义**。Codex 拒绝了选定的模型：账号无权使用（HTTP 400）、模型已退役，或自定义提供商的 `base_url` 有误（HTTP 404）。`CODEX_MODEL:` 行会指明模型及其来源。

**修法**。选择你的账号可用的模型，或修正提供商：

```bash
export GSTACK_CODEX_MODEL=<supported-model>
# 或编辑 ${CODEX_HOME:-~/.codex}/config.toml 中的 model / base_url
```

**预期结果**。`CODEX_MODE: ready`。

<a id="codex-quota-exhausted"></a>
### `CODEX_MODE: quota_exhausted` / `MODEL_QUOTA_EXHAUSTED`

**含义**。Codex 拒绝了调用，因为其背后的账号到达了用量上限（`You've hit your usage limit` 或 `insufficient_quota`）。标记下面一行是 Codex 自己的消息，含重置时间与购买更多额度的入口。模型选择没有问题。gstack 把外部覆盖报告为 unavailable，绝不算通过，并将该结果缓存 15 分钟，因此本次运行的其余部分（以及其他技能）不会再调用 Codex。HINT 行写明还剩多少分钟。

**修法**。等待 Codex 消息中的重置时间，或为该账号充值、升级套餐。要换一个账号，重新登录：

```bash
codex login
```

要在 gstack 的 15 分钟缓存到期前复查（例如刚充值完），可以让单次检查跳过缓存结果，或直接删除它：

```bash
export GSTACK_CODEX_PROBE_RETRY=1   # 之后记得再取消该变量
# 或
rm -f ~/.gstack/.codex-model-probe  # <state root>/.codex-model-probe
```

**预期结果**。重置之后（或 `codex login` 之后——它会改变认证签名并立即重新探测），`CODEX_MODE: ready`。

<a id="codex-rate-limited"></a>
### `CODEX_MODE: unverified (rate_limited)` / `MODEL_PROBE_RATE_LIMITED` / `unavailable: Codex rate-limited the review`

**含义**。Codex 返回了 HTTP 429（请求过多），通常几秒内自行恢复。它与 `quota_exhausted` 是不同状态，且从不缓存。探测时出现 429，评审仍会运行，由其自身结果决定；评审过程中出现 429 则该次评审失败，属于覆盖缺失，绝不算通过。

**修法**。一分钟后重跑评审。若 429 持续出现，到提供商控制台检查该账号或 API key 的速率限制。

**预期结果**。`CODEX_MODE: ready`，评审完成。

<a id="outside-review-budget-exhausted"></a>
### `unavailable: the provider refused the review with HTTP 402 (payment required) or a Claude Code usage limit`

**含义**。第二模型评审（Codex，或 Codex 会话里的 Claude Code）抵达了它的提供商，而提供商以 HTTP 402
Payment Required 拒绝了调用，或 Claude Code 停在其用量上限上。key 背后的钱用完了：提供商前面的计量
代理或网关达到了它的额度，或账号的积分或配额耗尽。登录是成功的，所以这不是认证失败——即使提供商的
消息提到 API key。gstack 把外部覆盖报告为 unavailable，绝不算通过。

**修法**。检查提供商前面那个代理或网关的额度（其控制台或管理页），或在提供商的账单页查看账号的配额
与积分。调高它或等它重置，然后重跑评审。重新登录（`codex login`、`claude auth login`）没有用。

**预期结果**。评审完成并显示 `OUTSIDE_STATUS: completed`。

<a id="codex-mode-unverified"></a>
### `CODEX_MODE: unverified` / `MODEL_PROBE_INCONCLUSIVE`

**含义**。简短的模型检查超时或遇到网络错误，gstack 未能确认模型可用。评审仍会运行，并检查其自身结果。

**修法**。此刻无需处理。若评审随后失败，其消息会说明原因。

<a id="codex-auth-failed"></a>
### `CODEX_MODE: not_authed` / `AUTH_FAILED`

**含义**。没有找到 Codex 凭据：没有 `CODEX_API_KEY`、没有 `OPENAI_API_KEY`、没有 `auth.json`，也没有 `config.toml` 里自定义提供商的 `env_key` 所指的已设置环境变量。

**修法。**

```bash
codex login
```

或导出你的提供商 `env_key` 所指的变量。

**预期结果**。`CODEX_MODE: ready`。

<a id="codex-mode-offline"></a>
### `CODEX_MODE: offline`

**含义**。`GSTACK_OFFLINE` 被设为有效值（除空、`0`、`false`、`off`、`no` 之外的任何值，如
`GSTACK_OFFLINE=1`）。`gstack-codex-probe preflight` 与技能预检块都会跳过 Codex CLI、认证、沙箱与
模型检查，且不记录 `codex_auth_failed`。显式退出（`GSTACK_NO_VOICE=1`、`CODEX_MODE=disabled` 或
`codex_reviews=disabled`）与在同一宿主内运行（`under_codex` / `under_current_harness`）仍然优先。
外部覆盖报告为 unavailable，绝不算通过；带原生回退的工作流会使用它，独立 `/review` 则干净地跳过
Codex 一趟。

**修法**。要重新启用 Codex 外部评审，取消 `GSTACK_OFFLINE`（或设 `GSTACK_OFFLINE=0`）并重跑评审。

**预期结果**。`CODEX_MODE: ready`。

<a id="outside-review-disabled"></a>
### `Codex review skipped (codex_reviews disabled)` / `CODEX_MODE: disabled`

**含义**。你关闭了外部评审。这是 `not run`，绝不算通过，也不是故障。

**修法**。要重新开启：

```bash
gstack-config set codex_reviews enabled
```

<a id="outside-review-consent-missing"></a>
### `outside review: not run (outside reviews are turned off ... ). Fix: gstack-config set codex_reviews enabled ...` / `OUTSIDE_STATUS: not_run reason=consent_missing`

**含义**。发送环节本身拒绝了。`gstack-codex-probe run-with-timeout`、`gstack-claude-code`、`gstack-outside-voice` 与无人值守的 `gstack-autoplan` 运行器，在把仓库内容发给外部模型之前都会读取 `codex_reviews`。当它是 `disabled`，或配置文件存在但读不出来（或值不是 `enabled`/`disabled`）时，它们打印这一行，不启动任何 CLI，也不发起任何 API 请求。未设置 `codex_reviews` 表示默认值 `enabled`，此时一台机器上的第一次发送会打印下面的[通知](#codex-review-notice)。你按名字主动要求的评审（`/codex`、`/claude-code`）会传入 `--user-invoked`，照常运行。这是 `not run`，绝不算通过，也不是故障；`/autoplan` 把它记录为该阶段的外部结果（`status: disabled`、`outcome: not_run`、`reason: consent_missing`）。

两个环境变量可以在不改 `config.yaml` 的情况下为一个会话关闭外部评审，且优先于已存储的 `enabled`：
`GSTACK_NO_VOICE=1`（或 `true`，任意大小写）与 `CODEX_MODE=disabled`。自动发送
（`run-with-timeout`、`gstack-outside-voice`、`gstack-claude-code`）与自动计划评审探测
（`role-ready`）会以 `OUTSIDE_CONSENT: consent_missing`（退出码 3）拒绝，并让你取消该变量。你按名字
主动要求的评审（`/codex`、`/claude-code`）仍会运行。

**修法**。要重新允许外部评审：

```bash
gstack-config set codex_reviews enabled
gstack-config get --stored codex_reviews   # enabled、disabled、unset 或 unreadable（退出码 2）
```

若 stored 读取以 2 退出，修复它所指 `config.yaml` 中的权限问题或格式错误的 `codex_reviews` 行，然后重跑。

<a id="codex-review-notice"></a>
### `NOTICE: gstack outside reviews send the review prompt and code to Codex (...) using ...`

**含义**。外部评审默认开启。一台机器上的第一次评审会说明哪家提供商接收你的提示词与代码、哪个登录或 key 为其付费。它只显示一次（gstack 会在其状态目录记录 `.codex-review-notice-shown`），且从不阻断评审。

**修法**。如果这正是你想要的，无需处理。要停止把代码发给 Codex：

```bash
gstack-config set codex_reviews disabled
```

**预期结果**。之后的评审打印 `Codex review skipped (codex_reviews disabled)` 或 `CODEX_MODE: disabled`，/gstack-ship 和 /review 显示外部评审未运行。

---

<a id="outside-voice-unavailable"></a>
### `Outside voice unavailable: <cause>. Fix: <fix>. Continuing to ... (OUTSIDE_VOICE_UNAVAILABLE)`

**含义**。`/plan-ceo-review`、`/plan-eng-review` 或 `/plan-devex-review` 在没有第二意见的情况下运行了。外部提供者（Codex，或 Codex 宿主下的 Claude Code）没跑成或失败，原生兜底也交不出有界评审。该兜底在后台分发内建的 Plan 子 agent、旁边放一个五分钟后台计时器，先结束的一方把另一方停掉。cause 点名缺的是哪块：`Plan agent type not offered`、`TaskStop not offered`、`background tasks unavailable`、`no complete report within five minutes`、或失败状态。评审日志行把同一 cause 记作 `unavailable_reason`。Claude Code 2.1.277 移除了兜底从前用的 TaskOutput 工具，所以在较老的 gstack 上，当前 Claude Code 的每次原生兜底都终结于此。

**保留了什么**。原生计划评审本身是完整的。该行以 `status: unavailable` 记录，绝不记成干净评审；迟到或部分的评审者结果不计入。

**修法**。修好行内点名的提供者：安装它，或跑 `codex login`（你的终端或 Git Bash）。原生兜底的，用 Claude Code 2.1.277+ 并启用后台任务（取消 `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS`，不开裸模式）。然后重跑评审。

**预期结果**。一份 `OUTSIDE VOICE (...)` 报告；提供者运行时则是 `CODEX SAYS (plan review — outside voice)`。

## /gstack-ship、/review 与 /document-release

<a id="ship-no-version-source"></a>
### `Shipped without a version change: no version source is configured (no VERSION file, no .gstack/version-path). ...`

**含义**。/gstack-ship 没有找到自己可掌管的版本文件：没有 `VERSION`、没有 `.gstack/version-path`，或版本由发布自动化掌管（release-please、Changesets、semantic-release、workspace monorepo、占位的 package.json 版本）。对版本号提升而言这是 `not run`。

**保留了什么**。其余一切照常发布。没有版本提升、没有 CHANGELOG 版本标题、没有 `vX.Y.Z` 的 PR 标题前缀。

**修法**。要让 /gstack-ship 管理版本发布，创建 `VERSION`，或固定该文件：

```bash
echo package.json > .gstack/version-path && git add .gstack/version-path
```

**预期结果**。下一次 /gstack-ship 会提升该文件的版本并写入 CHANGELOG 标题。

<a id="ship-version-source-broken"></a>
### `gstack-version-bump: classify: version source is broken: <path> ...`

**含义**。固定的版本文件不存在、为空、不可读，或不含可解析的版本号。/gstack-ship 会停下，而不是编造 `0.0.0.0`。

**保留了什么**。什么都没写入。

**修法**。修复该文件，或改正 `--version-path` / `.gstack/version-path`。

**预期结果**。`gstack-version-bump classify` 打印当前版本。

<a id="review-base-stale"></a>
### `BASE_REFRESH: stale <rev>` / `Base coverage: stale at <rev>`

**含义**。/review 没有刷新 base 分支，于是它对照你本地的 `origin/<base>`（该 ref 缺失时为本地
`<base>`）在 `<rev>` 处做了评审。设了 `GSTACK_OFFLINE=1` 或没有配置 `origin` 远端时它会跳过抓取；
抓取失败（离线、无凭据，或只读的 `.git`——例如 Codex 的沙箱）时报告 stale。

**修法**。取消 `GSTACK_OFFLINE`，需要时添加 `origin` 远端，或在沙箱外运行
`git fetch origin <base>`；若 base 已前进，再重跑 /review。

<a id="review-content-changed"></a>
### `review_freshness: STALE content changed during review: the tree moved from <start> to <end> while <skill> ran ...` / **评审记录缺失或不匹配**

**含义**。工作树在该趟的 `gstack-review-log --start` 与它记录的那一行之间发生了变化：评审者还在读的时候，一次编辑、提交或合并落了进来。评审者可能没有看到那次变化，所以该行的 `review_binding.state` 是 `changed`。评审记录用 `gstack-wtree --review` 做指纹，它会跳过不含任何已跟踪文件的未跟踪根点目录（绝不会是 `.github/` 或 `.gstack/`），所以仅一个测试车道的草稿目录不会移动树。Step 11.5 无法绑定它，会插入 `9 → 10 → 11 → 11.5`。再次记录同样的结果也无法修复。

**修法**。从一趟开始，直到其中每个评审者都已返回且其行已记录，保持 checkout 冻结（不编辑、不提交、不合并、不推送）。若趟中变化是你自己对这趟发现的修复，则记录该趟时带 `"converged":false`，并把修复记为 `"action":"fixed"`。此后 `gstack-review-plan` 会挑选复跑，而不再是修复检查（GST-3562 起）：第 1 轮之后的修复会在该范围上获得完整的第 2 轮，超过两轮后分支分发门禁会以 `PR_ROUND_CAP` 停下，交由 Captain/所有者处置。Step 11.5 绑定那一趟的记录。在同一个冻结的树上重跑 Step 11 的原生趟。

**预期结果**。`gstack-review-read` 显示两条记录位于同一棵树上，`review_freshness` 为 `CURRENT`，Step 11.5 继续进入 Step 12。

<a id="ship-preflight-run-open"></a>
### `STOP: /gstack-ship run <id> is open on this checkout and past its preflight (<record>; state …, beat_age …; …) ...`

**含义**。在一个已有一趟 /gstack-ship 通过 Steps 1-3 且尚未结束的 checkout 上，又运行了完整的
`gstack-ship-preflight`（Steps 1-3）。完整预检会把 base 合并进工作树，而那一趟运行的评审读者会 diff
这棵树，所以这次合并会作废它们的通过（gbrain-evals#317）。/gstack-ship 会传入 `--run <id>`
（Step 1：前言中的 `SESSION_ID`；`ship/DRIVER.md` Phase 2：运行目录的名字）。Steps 1-3 一旦成功，
预检就在 checkout 的运行记录（git 目录的 `gstack-ship-run`，
[ship-policy.md](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md#what-ends-a-run)）
里打开该运行。该运行保持打开，直到一条 gstack 命令结束它：`gstack-ship-release finish` 移除记录，
`gstack-ship-receipt stop` 把它标记为已停止，`gstack-skill-end` 把它标记为已结束，
`gstack-ship-run abandon` 结束一个已停止工作的运行。没有计时器会结束它，所以在 CI 上等了两小时的
运行仍然阻断（GST-3260）。另一个运行的已停止、已结束或已放弃记录绝不阻断：新运行会替换它。旧版
gstack 写下的裸标记（状态 `legacy`）与 gstack 读不了的记录（状态 `unreadable`）都按打开阻断。
/gstack-ship 自己的第一次预检、或 Step 3 STOP 之后的重跑绝不会被拒。记录里已指名的 `--run` 会以
`/gstack-ship run <id> already
ended on this checkout`（或 `already stopped`）停下：一个运行 id 只指一趟 /gstack-ship 运行。

**保留了什么**。什么都没运行：没有 fetch、没有合并，树未被触碰。

**修法**。用 `gstack-ship-preflight --tests-only` 重跑 Step 5（它绝不合并），或让那趟 /gstack-ship
走完。若那趟运行已不再工作，用 STOP 打印的 `gstack-ship-run abandon` 命令结束它——从它最早打印该
命令的时刻起
（[ship-run-abandon-refused](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#ship-run-abandon-refused)），
然后重跑。复用的 `--run` id 需要一个新 id。

**预期结果**。预检继续到 `STATUS:` 与 `MERGE:`。

<a id="ship-preflight-run-unrecorded"></a>
### `STOP: cannot record /gstack-ship run <id> on this checkout's lease (...)`

**含义**。给了 `--run`，但 `gstack-lease touch` 无法在 checkout 的租约上打开该运行，例如一个活进程正持有它的锁。若不记录，之后的完整预检就无法被拒绝，所以预检在 fetch 之前停下，而不是在无保护状态下继续。

**保留了什么**。什么都没运行：没有 fetch、没有合并。

**修法**。按括号里 `gstack-lease` 行所说的做（等待持有 `<git dir>/gstack-leases/.lock` 的进程），然后重跑。

<a id="ship-lane-not-carried"></a>
### `STOP: SHIP_LANE_NOT_CARRIED: lane <label> did not carry from a verified CI run at this tree, and preflight never starts a mapped lane on its own ...`

**含义**。`gstack-ship-preflight`——完整或 `--tests-only`——收到一条车道，其确切命令被
`origin/<base>` 的 `.gstack/pregate.json` 映射在 `ship_lanes_from` 里，而这棵树上没有已验证的 CI
运行承接它：STOP 上方那行 `CI_CARRY: none
label=<label> (<reason>)` 说明了原因（`no_run`：CI 还没跑过这棵树；`dirty_tree`：有未提交的工作；
`tree_mismatch`：该运行测试的是分支与 main 的合并，但在这里算不到任何提交）。当只有 base 前进时，
测试了分支合上更新 main 的 `pull_request` 运行仍然承接：合并的对象就是这次推送的 head，且分支自身
在其中增删的行与 head 在相同位置逐字节相同，所以 main 没改分支所改的行、也没改其旁边的行。这是
安全的，因为该运行测试的恰是分支在更新 main 上的变更，而落地会用 `land.merged_ci` 检查真正落地的树
（[ship-policy.md](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md#ci-carry-base-moved)）。
当这条规则拒绝时，`CARRY_DIAGNOSIS:` 行说明原因：main 也改了分支所改的行或其旁边的行，或合并对象是
另一个提交。被映射的车道是完整测试套件，在小机器上可能要花大半个小时（gbrain #9662：4 CPU 上 50
分钟的 unit 车道），所以无论原因如何，预检绝不自行启动它（GST-3019；GST-3277 之前完整预检会启动）。

**保留了什么**。什么都没运行：无论映射与否，没有任何车道启动。它上方的预门禁行是预门禁自己的结论。

**修法**。按那些 `NEXT:` 行做。提交并推送树，分发它们指名的工作流
（`gh workflow run <workflow> --ref <branch>`），用 `gstack-ci-carry wait --base <base>` 等待，等它
打印 `CI_WAIT: green` 后带着 `--tests-only` 与相同的 `--lane` flag 重跑，此时该车道即被承接（用同一
`--run` 重跑完整预检会因打开的运行而停下）。没有 `workflow_dispatch` 触发器的工作流、或不接受分发的
运行配置无法分发，`NEXT:` 行会如此说明：把 `origin/<base>` 合进分支并推送，或者在你无法推送的
pull request 上请其作者代做。想在这台机器上跑该车道，就用 `--tests-only` 与 `--run-uncarried-here`
重跑。

**预期结果**。`LANE: <label> carried run=<id>/<attempt> …`；带 `--run-uncarried-here` 时则是本地运行的
`LANE: <label> pass …`。

<a id="ship-base-unknown"></a>
### `STOP: SHIP_BASE_UNKNOWN: --base <base> names no commit here ...`

**含义**。`gstack-ship-preflight --audit --base <base>` 无法把 base 解析到提交。形如提交 sha 的值
（7 到 64 个十六进制字符）会先按本 checkout 持有的提交尝试，再试 `origin/<base>`。GST-3019 之前
sha 被读作 `origin/<sha>`，什么都解析不到并打印 `CONTEXT: … files=0`——一个看起来像分支没有改动的
空 diff。

**保留了什么**。什么都没运行：没有写入任何 diff、提交清单、覆盖图或计划查询。

**修法**。在 `git fetch origin
+refs/heads/<name>:refs/remotes/origin/<name>` 之后传 base 分支名，或传一个本 checkout 持有的提交
sha（没有就先 `git fetch origin <sha>`），然后重跑。

**预期结果**。对照该 base 的 diff 显示 `CONTEXT: diff=… files=<n> commits=<n>`。

<a id="review-fingerprint-tmpdir"></a>
### `gstack-wtree: cannot create a temp index under <dir>; set TMPDIR to a writable directory` / `gstack-review-log: cannot create a private object directory under <dir>; no working-tree fingerprint. Set TMPDIR to a writable directory.`

**含义**。/review 在一个私有的临时对象目录里为工作树做指纹（Codex 的沙箱把 `.git` 设为只读）。临时目录无法创建，所以这次评审没有指纹，后续步骤无法复用其证据。

**修法**。`export TMPDIR=<一个可写目录>`，然后再次运行 /review。

<a id="review-fingerprint-stage"></a>
### `gstack-wtree: cannot stage the working tree: <git error>`

**含义**。指纹的对象写不进去。独立运行的 `gstack-wtree` 会写进仓库的对象存储。

**修法**。通过 /review 运行它（`gstack-review-log` 会提供私有对象目录），或把 `.git/objects` 设为可写。

<a id="plan-audit-not-run"></a>
### `Plan completion audit: not run (no plan is bound to this branch and no docs/designs/ file matches). Fix: ...`

**含义**。/gstack-ship 与 /review 会按照绑定到 PR 分支的方案（plan mode、/autoplan，或 PR 正文里的一行 `Plan: <path>`）来审计 PR。既没有绑定的方案、也没有匹配的 `docs/designs/` 文件时，它们不再挑最新的无关方案；该审计为 `not run`。

**修法**。把 `Plan: docs/designs/<file>.md` 加进 PR 正文，或运行 /autoplan。

**预期结果**。下一次 /gstack-ship 或 /review 会打印针对该方案的审计。

<a id="plan-eng-review-not-persisted"></a>
### `PERSISTED: no` / `PERSIST: gstack-review-log '{...}'` / `no saved Eng Review: run the PERSIST: line ...`

**含义**。/plan-eng-review 运行在了调用方禁止写入的地方（例如一个委派的 agent 让评审者保持只读，于是它无法编辑自己评判的方案）。评审已完成：它以 `DONE` 加 `PERSISTED: no` 结束，记录遥测 `success`，并在回复中返回完整报告与决策台账。什么都没有保存，所以 /gstack-ship 的就绪面板没有 Eng Review 记录，并以 "no saved Eng Review" 报告 NOT CLEARED。真正的失败（一次被允许的保存失败、证据过期）仍会以 `BLOCKED` 结束。

**保留了什么**。回复里带着完整报告；它的最后一行是填好本次评审取值的 review-log 命令。

**修法**。在被评审的仓库里，去掉 `PERSIST: ` 前缀后运行回复的最后一行：

```bash
~/.claude/skills/gstack/bin/gstack-review-log '{"skill":"plan-eng-review",...}'
```

或在一个允许它写报告与日志的地方重跑 /plan-eng-review。

**预期结果**。`gstack-review-read` 列出 `plan-eng-review` 条目，/gstack-ship 的面板显示 Eng Review 行（状态为 `clean` 时即 CLEAR）。

<a id="learnings-bun-missing"></a>
### `gstack-learnings-search: bun not found on PATH, so learnings could not be read. Fix: ...`

**含义**。learnings 搜索（以及 `gstack-timeline-read`，即"时间线"）需要 Bun。它以 127 退出，而不是装作"没有 learnings"。

**修法**。从 https://bun.sh 安装 Bun，然后 `cd <gstack checkout> && ./setup`。

**预期结果**。技能重新打印你先前的 learnings。

<a id="learnings-unavailable"></a>
### `LEARNINGS: unavailable (<first stderr line>)`

**含义**。某个技能的 learnings 查询失败了（常见原因是缺 Bun）。技能以前在这里什么都不显示，看起来像"没有 learnings"。

**保留了什么**。你的 learnings 文件未被触碰；技能在没有它们的情况下继续。

**修法**。阅读括号里的原因。如果它说的是 Bun，安装后重跑 `./setup`。

<a id="log-tmpdir-unwritable"></a>
### `gstack-learnings-log: could not create a temp file in <dir>, so the learning was not recorded. Fix: ...`

**含义**。learnings、question 与 preference 日志通过 `${TMPDIR:-/tmp}` 里的临时文件写入。一个阻止它的沙箱以前会默默丢弃该条目。

**修法**。`export TMPDIR=<一个可写目录>` 后重新记录。

<a id="learnings-append-failed"></a>
### `gstack-learnings-log: could not append to <file> (<reason>), so the learning was not recorded.`

**含义**。条目通过了校验，但把它追加进项目的 `learnings.jsonl` 失败了（括号里的原因是底层错误，例如
权限或磁盘空间错误）。它以 1 退出，且该条目什么都不写。

**修法**。让 `<file>` 及其目录可写（或腾出磁盘空间），然后重新记录。

<a id="plan-tune-not-calibrated"></a>
### `CALIBRATION: not calibrated: no recorded signals`

**含义**。你记录的回答没有匹配到任何心理特征信号，/plan-tune 没有可校准的依据。它不再显示 "calibrated"。

**修法**。回答更多已注册的问题，然后运行 `gstack-developer-profile --derive`。

<a id="artifact-case-collision"></a>
### `ARTIFACTS_SYNC: attention: case-collision held=<N> names=<names>. Artifact paths differ only by letter case, ...`

**含义**。artifacts 仓库里存在仅大小写不同的路径，例如 `projects/MyApp/` 与 `projects/myapp/`。Mac 或 Windows 磁盘会把它们存成同一个文件，于是那边的 git 会以另一种拼写暂存写入，同步会报告成功，而一种拼写保持已修改状态，其他机器读到的是过期数据（#3220）。现在同步会扣住（hold）此类路径下所有排队的文件而不是暂存：文件留在队列里，其余一切继续同步，状态是 `collision` 而不是 `ok`。当只有一种拼写被跟踪时，该拼写继续同步，只有新别名被扣住；当两种都尚未被跟踪时，两者都等待。`<names>` 是冲突的文件夹或文件名；`gstack-brain-sync
--status` 会在 `message` 里列出被扣住的路径。一个会把新别名推到远端的本地提交（两台机器同时创建了两种拼写）会被拒绝，状态为 `error`，并保留在本地。

不会自动修复任何东西。slug 解析与技能启动不受影响；只有同步在扣文件。

**修法**。在一台机器上，手工保留一种拼写：

1. 选择要保留的拼写：`gstack-slug` 今天在该项目里打印的那种。如果该项目会解析出不同拼写（远端 URL 有两种写法，或同一文件夹既以 `~/code/MyApp` 又以 `~/code/myapp` 访问），先让它稳定：修正远端 URL 的大小写，或设置 `GSTACK_PROJECT_SLUG`。
2. 把另一种拼写下已跟踪的文件并入保留的那种。两种拼写都要从 git 读，因为 Mac 的工作树只会显示其中一种；工作文件也要读，因为它们保存着被扣住、未同步的写入。下面的循环覆盖被放弃拼写的已跟踪文件与其未跟踪文件（从未同步的被扣写入）。它会折叠 JSONL 日志（拼接并去掉重复行），其余每个文件都打印出来由你决定：

   ```bash
   cd ~/.gstack
   keep=projects/MyApp; drop=projects/myapp
   { git -c core.ignorecase=false ls-files -- "$drop"; git -c core.ignorecase=false ls-files --others -- "$drop"; } | sort -u | while IFS= read -r f; do
     rel=${f#"$drop"/}
     case "$rel" in *.jsonl) ;; *) echo "decide by hand: $f"; continue ;; esac
     { git show ":$keep/$rel"; git show ":$f"; cat "$keep/$rel" "$f"; } 2>/dev/null | awk '!seen[$0]++' > "$HOME/.gstack-fold.tmp"
     mkdir -p "$keep/$(dirname "$rel")" && mv "$HOME/.gstack-fold.tmp" "$keep/$rel"
     git -c core.ignorecase=false add -f -- "$keep/$rel"
     git -c core.ignorecase=false rm -q --cached --ignore-unmatch -- "$f"
     echo "folded: $keep/$rel"
   done
   ```

   对它打印的每个文件（Markdown、`decisions.active.json` 之类的 JSON 快照），比较 `git show ":$keep/<file>"` 与 `git show ":$drop/<file>"`，把要保留的内容写入 `"$keep/<file>"`，然后执行同样的 `git -c core.ignorecase=false add -f -- "$keep/<file>"` 与 `git -c core.ignorecase=false rm -q --cached --ignore-unmatch -- "$drop/<file>"`。绝不拼接 JSON 快照。然后提交并推送：

   ```bash
   git -c core.ignorecase=false commit -m "repair: fold $drop into $keep"
   git push origin HEAD
   ```

   在 Linux 上两个文件夹在磁盘上是分开的：提交后，检查 `git -c core.ignorecase=false ls-files --others -- "$drop"` 列出的都是你已折叠或已移动的内容，然后删除被放弃的文件夹（`rm -r "$drop"`）。在 Mac 或 Windows 上它们是同一个文件夹，什么都不要删。
3. 清除被放弃拼写的扣留记录并把保留的文件排队：对 `--status` 列出的每个被扣路径执行 `gstack-brain-sync --skip-file <dropped path>`，然后对每行 `folded:` 与你手工移动的每个文件执行 `gstack-brain-enqueue <kept path>`，最后执行 `gstack-brain-sync --once`。
4. 在其余每台机器上，让下一次技能启动拉取这次修复（或运行 `git -C ~/.gstack pull`）。当不再有仅大小写不同的已跟踪路径时，这一行就会消失。

<a id="skill-start-former-bucket"></a>
### `gstack: earlier data for this project is in projects/<slug> (a worktree's old bucket). Merge it: ...`

**含义**。本项目更早的 learnings、决策或 checkpoint 存在于一个不再是本 checkout 活动桶的旧桶里——例如 linked worktree 的旧桶、checkout 远端 URL 更换前用的桶，或新机器隔离时被搁置的无主 legacy 桶。

**修法**。合并它们（日志会去重、冲突会列出、不覆盖任何东西）：

```bash
gstack-slug --adopt-legacy --from <slug>
```

或停止提醒：`gstack-slug --adopt-legacy --dismiss <slug>`。

---

<a id="review-required-no-readers"></a>
### `gstack-review-plan: not run (commits after the reviewed head would ship with no reviewer ...) (review_required_no_readers)`

**含义**。一次完整评审趟（`--last full`）之后，计划被告知这一步什么都没修：没有 `--fixed-blocking`、
`--fixed-below`、`--touched-gate` 或 `--blocking-open`。但 `--range-base` 显示 PR 自被评审的 head 之后
有了自己的新提交。在那里规划 `done` 会让这些提交在没有评审者的情况下发布，所以计划拒绝
（退出码 3）且不打印计划；`gstack-review-dispatch pass` 会在创建任何读者之前停下。这条拒绝出现之前，
一趟第 2 轮的 /gstack-ship 可能报告评审已完成却什么都没读（GST-3187）。

**修法**。传入与该步骤所改内容相符的 flag 再规划：修了阻断项用 `--fixed-blocking`，修了门槛之下的
问题用 `--fixed-below`，修复编辑了门禁类路径用 `--touched-gate`。门禁类编辑本身现在就会在该范围上
规划一趟完整评审。若 `--range-base` 之后的提交不是评审修复，就把评审实际读过的 head 作为
`--range-base` 传入。

<a id="spawn-output-incomplete"></a>
### `SPAWN_OUTPUT_INCOMPLETE`

**含义**。gstack 运行了一条命令（通常是 git 或 gh），而命令的结果带着错误，所以其输出可能不完整。
常见原因是 ENOBUFS：输出超过了读取上限（maxBuffer）。Bun 可能以退出状态 0 报告它且输出中途被截断，
所以无论状态说什么，gstack 都把这次读取当作失败。看到这一行的扫描器、门禁或 git 读取会停下或报告
失败，而不是只评判其输入的一部分。该行指名命令与错误。

**修法**。重跑一次。若复现，说明输出真的有那么大：缩小该命令读取的提交范围或路径，然后重跑。
普通大小的仓库上复现的话，请带着该行指名的命令上报 gstack 维护者。

## 设计技能

<a id="design-not-available"></a>
### `DESIGN_NOT_AVAILABLE: <path> --version exited <code>` (or `timed out after 10s`, `is not installed`, `no timeout/gtimeout/perl ...`)

**含义**。设计技能现在会在宣称 `DESIGN_READY` 之前，以 10 秒期限运行 `"$D" --version`。退出码 137 表示 macOS 在启动时杀掉了该二进制（代码签名有问题）；setup 会把同一情况打印为 `design unavailable: <bin> is killed at launch (exit 137) after re-signing`。

**保留了什么**。没有生成任何东西，也没有任何花费。

**修法**。重跑 setup，它会重建并重新签名该二进制：

```bash
cd <gstack checkout> && ./setup
```

若消息指出缺少 timeout 工具，安装 coreutils（`gtimeout`）或 perl。

**预期结果**。下一个设计技能打印 `DESIGN_READY`。

<a id="design-image-model-invalid"></a>
### `GSTACK_DESIGN_IMAGE_MODEL="<value>" is not a gpt-image model name ...` (or `... is not a Gemini model name, and the design provider is gemini`)

**含义**。设计二进制在发出任何请求之前，就拒绝了与所选提供商不匹配的模型覆盖。在 OpenAI 上，图像工具的模型必须是 `gpt-image-*` 名称；在 Gemini 上，`GSTACK_DESIGN_IMAGE_MODEL` 与 `GSTACK_DESIGN_MODEL` 必须是 `gemini-*` 名称。Gemini 对某个模型返回 404 也指向这里。

**修法**。`unset GSTACK_DESIGN_IMAGE_MODEL GSTACK_DESIGN_MODEL` 以使用默认值，或设置为所选提供商和你的 key 都可用的模型。

<a id="design-no-image-key"></a>
### `No image API key found (OpenAI or Gemini).`

**含义**。`$D` 既没找到 OpenAI key（`~/.gstack/openai.json`、`OPENAI_API_KEY`），也没找到 Gemini key（`~/.gstack/gemini.json`、`GEMINI_API_KEY`）。设计技能会回退到 HTML 线框图。

**保留了什么**。没有发送任何东西，也没有任何花费。

**修法**。到 https://aistudio.google.com/apikey 创建一个 Gemini key，并为它的 Google Cloud 项目开通计费（Gemini 图像模型没有免费档），然后 `export GEMINI_API_KEY=<key>` 或 `printf %s "$KEY" | $D setup --provider gemini --key-stdin`。

**预期结果**。下一个设计命令打印 `Using Gemini key from ...`。

<a id="design-provider-invalid"></a>
### `GSTACK_DESIGN_PROVIDER="<value>" is not a design provider (expected openai or gemini).`

**修法**。`export GSTACK_DESIGN_PROVIDER=gemini`（或 `openai`），或 `unset GSTACK_DESIGN_PROVIDER` 让 `$D` 自己挑（设置了 OpenAI key 就用 OpenAI，否则用 Gemini）。

<a id="design-provider-no-key"></a>
### `GSTACK_DESIGN_PROVIDER=<provider> but no <Provider> key was found`

**含义**。你显式选择了一个提供商而它没有 key，于是 `$D` 在任何请求之前停下，而不是悄悄改用另一个。

**修法**。设置该提供商的 key（`GEMINI_API_KEY` 或 `OPENAI_API_KEY`），运行 `$D setup --provider <provider>`，或取消设置 `GSTACK_DESIGN_PROVIDER`。

<a id="design-gemini-key-rejected"></a>
### `Gemini API error (400|403, model <model>, key from <source>): ...`

**含义**。Google 拒绝了该 key（`API_KEY_INVALID`），或该 key 的 Google Cloud 项目未开启 Generative Language API。消息只指出 key 的来源，绝不会显示 key 本身。

**修法**。到 https://aistudio.google.com/apikey 创建一个 key 并运行 `$D setup --provider gemini`，或为该 key 的项目启用 Generative Language API。想改用 OpenAI：`export GSTACK_DESIGN_PROVIDER=openai`。

<a id="design-gemini-quota"></a>
### `Gemini API error (429 ...): ... no image quota left today`

**含义**。该 key 在此模型上的每日配额已用尽，或该 key 没有计费。Google 没有为任何 Gemini 图像模型提供
免费档，所以没有计费的 key 在第一次图像请求上会得到带 `limit: 0` 的 429；`$D` 随后会说
`Gemini image models have no free tier`。`$D` 不会重试这种情况；短暂的 429 会按 Google 建议的延迟后
重试。

**修法**。在 Google AI Studio 为该 key 启用计费，等待每日重置，或 `export GSTACK_DESIGN_PROVIDER=openai`。

<a id="design-taste-profile-unavailable"></a>
### `TASTE_PROFILE_UNAVAILABLE: could not resolve the project slug (gstack-slug failed). Fix: run ./setup.`

**含义**。/design-consultation 与 /design-shotgun 会加载你的品味档案。这条消息说明档案找不到，而不是装作你没有档案。

**修法**。`cd <gstack checkout> && ./setup`。

<a id="design-variant-save-failed"></a>
### `cannot save paid image to <path>: <code> (<cause>). Image bytes were received; saved a recovery copy to <tmp path>. Fix: ...`

**含义**。付费图像生成成功了，但把它写入输出路径失败（磁盘、权限，或到 `-999` 为止的每个名字都已被占用）。gstack 绝不会为同一张图付两次费，也绝不覆盖已有图像。

**保留了什么**。图像还在，位于打印出来的临时目录恢复路径。

**修法**。按打印出的修法处理（腾出磁盘空间、把文件夹设为可写，或换一个新的 `--output`），然后把恢复文件复制到你想要的位置。

---

## 记忆与 gbrain

下面的每条消息也收录于 [docs/gbrain-sync-errors.md](/gbrain-sync-errors/)，并有更详细的说明，以及逐页摄入消息（`FAILED`、`re-queued`、`quarantined`、reconcile 进度、保留在本机的提示）。

<a id="gbrain-db-unreachable"></a>
### `database host unreachable (<code> <host>); your gbrain config is unchanged. Fix: check network or VPN, then re-run /sync-gbrain.`

**含义**。连接你的 gbrain 数据库时的 DNS 或连接错误。它以前看起来像配置坏了，而 setup 在离线时会剥离 brain 功能。

**修法**。恢复网络或 VPN，然后 `/sync-gbrain`。

<a id="memory-ingest-unattributed-failures"></a>
### `[memory-ingest] ERR: gbrain reported N failure(s) it did not attribute to a staged page ... Refusing to advance state.`

**保留了什么**。没有任何东西被标记为已保存，所以也不会丢失。三次这样的运行之后，gstack 会对批次做二分，并把破坏批次的页面隔离。

**修法**。重新运行 `/sync-gbrain`。

<a id="memory-reconcile-not-run"></a>
### `[memory-ingest] reconcile: not run (...)`

**含义**。升级之后，gstack 会复查它曾标记为已保存的转录，并重新导入 brain 里缺失的那些。该检查需要本地 gbrain。

**修法**。`/setup-gbrain`，然后 `gstack-memory-ingest --reconcile`（`--dry-run` 预览）。

<a id="memory-ingest-locked"></a>
### `[memory-ingest] ERR: another memory ingest (pid <N>) is writing <state file>; not run.`

**修法**。等它结束，然后重新运行 `/sync-gbrain`。

<a id="memory-ingest-state-unsaved"></a>
### `[memory-ingest] ERR: could not save ingest state <path>: <error>.`

**修法**。修复你 gstack 状态根目录下的权限或腾出磁盘空间，然后 `/sync-gbrain`。

<a id="memory-ingest-transcript-checkout"></a>
### `[memory-ingest] kept N transcript page(s) for <repo> on this machine: gbrain source <id> ...`

在托管式 gbrain brain（0.60+）上，一次导入只会落入绑定到本宿主所拥有 checkout 的 source，所以 gstack 会在导入前把每个转录 source 绑定到它自己的 checkout `<state root>/gbrain-transcript-sources/<id>/`。该分区留在本机、未打戳，在下列情况下等以后一次运行再导入：

- **被其他所有者持有**：该 source 绑定到了另一台宿主或另一个目录。gstack 绝不接管它。用 `gbrain sources writer status --source <id> --json` 检查；由所有者释放（在持有宿主上 `gbrain sources writer transfer prepare <id>`），或由你在这里重新绑定：`gbrain sources set-path <id> <checkout>`。
- **状态根目录是临时的**（`GSTACK_EPHEMERAL=1`）：绑定会指向一个随机器消失的目录。用持久根目录运行：`GSTACK_STATE_ROOT=<持久目录> gstack-memory-ingest --bulk`。
- **绑定到了 gstack 的 checkout，但它缺失或未激活**：从状态根目录的备份恢复该 checkout，或按 `gbrain doctor --json` 处理。
- **无法绑定**：消息带有 gbrain 的拒绝原因；用上面的 writer status 命令检查该 source。

<a id="gbrain-artifacts-not-indexed"></a>
### `curated artifacts pushed to git, but gbrain source <id> has 0 indexed pages. Fix: gbrain sync --source <id>, then re-run /sync-gbrain`

**修法**。`gbrain sync --source <id>`，然后 `/sync-gbrain`。

<a id="gbrain-dream-skipped"></a>
### `dream: skipped — the installed gbrain cannot run only the resolve_symbol_edges phase, and the full dream cycle costs about 35 minutes ...`

**含义**。`/sync-gbrain --dream`（以及 `--full` 的自动构建）现在只运行调用图阶段。你的 gbrain 无法限定该阶段，所以什么都没运行。

**修法**。`gstack-gbrain-install`，然后 `/sync-gbrain --dream`。或自己跑完整循环：`gbrain dream --source <id>`。

<a id="gbrain-cycle-freshness-unknown"></a>
### `call graph for <source>: unknown: installed gbrain does not expose cycle_freshness`

**修法**。`gstack-gbrain-install`。

<a id="gbrain-path-unavailable"></a>
### `[gbrain-sync] gbrain source <id>: path unavailable (<path>); gstack skips it.`

**含义**。某个已删除 worktree 的代码 source。gstack 绝不会自行删除它。

**修法**。先预览，再删除 gstack 能证明属于本机的那些：

```bash
gstack-gbrain-sync --prune-gone-worktrees --dry-run
gstack-gbrain-sync --prune-gone-worktrees
```

---

## iOS QA

<a id="ios-launch-env-invalid"></a>
### `ios-qa launch: GSTACK_IOS_LAUNCH_ENV ... so the app was not launched (<detail>); fix: ... (IOS_LAUNCH_ENV_INVALID)`

**含义**。`gstack-ios-qa-daemon` 每次启动被测应用时，都会把 `GSTACK_IOS_LAUNCH_ENV` 转发给
`xcrun devicectl device process launch --environment-variables`。该值必须是一个 JSON 对象，键为
环境变量名、值为字符串，且不得设置 `GSTACK_` 变量（该命名空间属于调试桥）。其他任何东西（非法
JSON、数组、数字值、`GSTACK_` 键）都会拒绝启动，因为在缺少某个受环境变量控制（env-gated）的调试桥
所需变量的情况下启动，看起来会像一个没有桥的正常应用。detail 只指名键与类型，绝不显示值。加入于
v1.91.101.0 之后的第一个发布。

**修法**。在启动守护进程的 shell 里（Mac 的终端，或带设备的 Mac 上的 Claude Code）：

```bash
export GSTACK_IOS_LAUNCH_ENV='{"DEBUG_BRIDGE":"1"}'
```

或 `unset GSTACK_IOS_LAUNCH_ENV`，然后重启 `gstack-ios-qa-daemon`。

## 推送守卫（脱敏）

<a id="redact-postgres-default-pair"></a>
### `db.url_with_password` HIGH on a default `postgres`/`postgres` login whose host is a service name like `@db` (pre-push BLOCKED)

**含义**。默认的 `postgres:postgres` 组合只在 `localhost` 或 `127.0.0.1` 上豁免。像 `@db` 这样的服务名说明不了 URL 最终部署在哪里，所以仍然阻断。

**修法**。在本地与 CI 配置里使用 `postgres://postgres:postgres@localhost:5432/...`，或从环境变量读取 URL。若凭据是真的，轮换它。单次绕过：`GSTACK_REDACT_PREPUSH=skip git push`。若该 URL 是经过评审、公开的仅开发用途值，把它列进[`.gstack-redact-allowlist`](#redact-allowlist)。

<a id="redact-basic-auth-reserved-host"></a>
### `creds.basic_auth_url` HIGH on a test URL whose host is `localhost`, an IP or a made-up name

**含义**。`http://` 或 `https://` URL 里的密码只在主机名是 RFC 2606 与 RFC 6761 为文档和测试保留的名字时豁免（`example`、`example.com`、
`example.net`、`example.org` 及其子域、`*.test`、`*.invalid`，任意大小写，端口可选），或 URL 是字面的
文档形式 `user:pass@host`（可带 `:port`）。`localhost`、`*.localhost`、IP 地址以及其他所有名字仍然
阻断，因为本地与 staging 的密码常常是真的。带第二个 `@` 或主机后跟 `\` 的 URL 也阻断：解析器可能把它
发给与它点名的不同的主机。用户名或密码里出现 `\`、`?` 或 `#` 也一样，主机后跟制表符或换行加更多主机
文本亦然。闭引号之后，URL 只有在 `,` `;` `:`、闭括号、空格加单词、行注释或行尾之前才算结束；其他任何
东西（`+`、`.replace(...)`、第二个字面量、块注释）都可能把它接上更多文本，所以阻断（#4909）。`.env`
或 YAML 文件里的裸 URL 在换行处结束。被豁免的 URL 仍会报告，作为 LOW 发现
`creds.basic_auth_url_reserved_host`，所以 gstack 逐发现脱敏的输出（遥测错误文本、发布的 PR 文本）
继续保持对其脱敏；LOW 发现绝不阻断推送或预门禁。

**修法**。把假凭据放进保留主机上的 fixture，例如 `proxy.example:8080` 或 `svc.test`。若凭据是真的，
轮换它。必须用其他主机的、经过评审的 fixture 放进策略的 `allowlist`
（[docs/pregate.md](https://github.com/garrytan/gstack/blob/main/docs/pregate.md#allowlist)）或
[`.gstack-redact-allowlist`](#redact-allowlist)。

<a id="redact-allowlist"></a>
### `.gstack-redact-allowlist (<n> entries) suppressed <m> finding(s) in this push`

**含义**。被推送的提交在仓库根带有 `.gstack-redact-allowlist`。每一行（去除首尾空白后；`#` 开头为注释）是一个精确的匹配区间：`db.url_with_password` 对应整个 `postgres://USER:PASSWORD@host:port` URL，键模式对应键本身，`pii.email` 对应地址。只有当发现的匹配文本与某条目完全相等时才被抑制，所以只有密码、子串或另一个键仍然会报告并阻断。hook 从每个被推送的提交读取该文件，绝不读工作树，并忽略超过 64 KiB 的文件。每次携带条目的推送都会打印这一行以及每个被抑制发现的文件与行号。它与 `gstack.redact.allowEmail` 并存，后者仍是本地设置。

**修法**。若列出的每个抑制都是评审过的值，无需处理。删除不再适用的条目；轮换真实的凭据。

<a id="redact-version-as-ip"></a>
### `pii.ip_public` MEDIUM on a four-part version number

**含义**。该行没有把值声明为版本号。当文本从仓库内部经过 `gstack-post` 时，等于根 `VERSION` 或 `## [x.y.z.w]` / `## vx.y.z.w` CHANGELOG.md 标题的四段版本号在哪里出现都豁免，所以在那里该发现表示这个四元组不是本仓库的发布版本（或该帖子发在 checkout 之外）。

**修法**。写成 `version: 1.2.3.4`、`"version": "..."` 或 `v1.2.3.4`。紧跟 `gstack` 之后命名的 gstack 发布（`gstack 1.94.4.0`，安装检查的 `gstack: ok 1.94.4.0 for=ship`）同样豁免，但仅限主版本 0 到 2。同一行上，与 `VERSION` 文件名或路径、或与一个三段版本号之间只隔着几个引号、括号、箭头或空格（或单词 `to`）的四元组也豁免（`path.join(dir, "VERSION"), "1.98.0.0\n"`、`echo 1.98.0.0 > VERSION`、`v1.97.2 to 1.98.0.0`），只含这个四元组的 `VERSION` 文件同样豁免（GST-2047）。两者之间有其他单词、或唯一邻居是另一个四元组的，发现保留。MEDIUM 发现不阻断推送。

<a id="redact-run-id-as-phone"></a>
### `pii.phone.e164` MEDIUM on a receipt token or a GitHub Actions run id

**含义**。全数字标识符会被读成电话号码：恰好全为数字的 12 位十六进制回执 sha（`tree`、`head`、`gated_tree` 或 `predecessor` 的值），或写在 `gstack-post` 无法与普通数字区分之处的 11 位 GitHub Actions 运行 id。`gstack-post` 只对它在这些位置找到的精确 token 做白名单：

- 紧跟在 `tree`、`gated_tree`、`head` 或 `predecessor` 之后、以 `=` 或空格相连的 12 位值（`tree=704992822996`、`tree 704992822996`）；
- 紧跟在 `review_loop_grant` 或 `review_loop_exception` 之后、以空格、`=` 或 `:` 相连的全数字 sha（`review_loop_grant 367120488513`），使所有者经 `gstack-approvals add` 的授权记录得以通过。扫描器本身豁免它（`lib/redact-patterns.ts` 的 `isReviewLoopSha`），且只有那个位置算数：同样的数字出现在别处，或 token 之后带 `+`、空格或横线的号码，仍会报告；
- `/actions/runs/<id>` URL 之内或作为该链接文字的 11 位 id；
- 当 `actions/runs/` 位于行首或跟在空白、`/`、`(`、`[`、`<` 或引号之后时，带或不带主机的 `actions/runs/<id>` 路径里的任何 id（`see actions/runs/41629861820`；`sales-actions/runs/…` 不算），以及 CI carry 或 run clear 打印的 `runs=<id>/<attempt>` 列表里的每个 11 或 12 位 id（`runs=41629861819/1,41629861820/2`；`run=` 同理）。扫描器本身对两者豁免（`isCiRunIdentifier`），且只有该形状算数：每个 id 都要带一到三位数字的 `/<attempt>`，所以 `runs=4155550123`、`runs=4155550123/1`、`runs=+14155550123/1` 以及行内其他位置的电话号码仍会报告（GST-1227）；
- 同一行紧跟运行词之后、中间可带 `:`、`#` 或 `=` 的 11 位 id：运行词为 `run`、`runs`、`screen`、`screens`、`gate`、`gates`、`backstop`、`bisect`、`rerun`、`dispatched`、`dispatch`、`failed`、`passed`（`failed 40269992077 | rerun passed 40287239206`、`gate 40323989742`、`run #19368712345`）；`id`、`job`、`attempt`、`workflow` 这类泛词什么也不豁免。该位置在扫描器本身中豁免（`lib/redact-patterns.ts` 的 `isCiRunIdentifier`），所以 `gstack-approvals add`、`gstack-decision-trail` 与预门禁密钥检查也接受它，不只是 `gstack-post`。紧跟运行词之后、不带 `+` 写出的国家号码在那里会被读成运行 id；这是"运行 id 不是电话号码"这一裁定所接受的残留；
- 11 位 id 是某个 camelCase 运行标识符所点名键或赋值的整个值（`runId: <id>`、`RunGithubID: <id>`、`workflowRunID = <id>`、`lastRun := <id>`），或是某个名字以 `Run` 加 `Id`、`Detection`、`Status`、`Result`、`Attempt`、`Log`、`Job` 或 `Artifact` 结尾的调用、且前面只有普通标识符参数的实参（`resolveRunDetection(t, db, d, <id>, ...)`）。扫描器本身豁免它（`isCiRunIdentifier`）。普通的 `"run": <n>` 键、`runner` 或 `brunId`、同一值里 id 后面还有其他文字、以及任何在 id 的 80 字符之内出现电话词（`phone`、`tel`、`mobile`、`cell`、`contact`、`call` 等）的行仍会报告（#4861）；
- `github.com` URL 片段末尾的纯数字 GitHub 评论、评审或时间线事件 id（`https://github.com/<owner>/<repo>/issues/<n>#issuecomment-<id>`、`/pull/<n>#pullrequestreview-<id>`、`/commit/<sha>#commitcomment-<id>`、`/discussions/<n>#discussioncomment-<id>`、`#event-<id>`、`#issue-<id>`、`#ref-issue-<id>`、`#ref-pullrequest-<id>`），或 `OWNER_REF` 形状的 GitHub 评论锚点出现的任何地方（例如 `gstack-approvals rule --owner-ref`：`<CODE>:issuecomment-<id>`、`<CODE>:pullrequestreview-<id>`、`<CODE>:commitcomment-<id>`、`<CODE>:discussioncomment-<id>`）。扫描器本身对两者豁免（`lib/redact-patterns.ts` 的 `isGithubCommentIdentifier`）。任何 `+`、分隔符、尾部延续（`#issuecomment-1234567890-14155552671`）、`github.com` URL 之外的裸片段、非 GitHub 主机，或同一行其他位置的电话号码仍会报告（#5233）；
- 经 `, `、` and `、` & `、` or ` 或 `、` 链接在被豁免 id 之后的每个 11 位 id，中间可带 `(#1234)`（`screen 40269992077 (#3434) and 40275443393 (#3453)`）；
- 发布回执的运行 id 字段（`ci_carried[].run`、`flaky_exception[].runs`、`issues.flakes[].run`）里的运行 id——位于回执写入器渲染的 `gstack-ship-receipt` 块内：该块必须闭合、通过回执 schema，并与 `renderReceiptBlock` 的输出逐字节一致。只有这些值算数，且只有当它们是运行 id（11 到 20 位数字，可带 `/attempt`）时：散文里的同一数字、块旁边的、任何其他键下的、运行 id 字段装着其他文本的、10 位数字的，以及手写的、schema 无效或畸形的块仍会报告（GST-2047）；
- 同一个写入器渲染的块内，`run` 值是 `gstack-skill-start` 铸出的会话 id 时（`<pid>-<epoch>-<8 hex>`，例如 `1234567-1794900000-0a1b2c3d`），以及 `pregate` 值（`@<tree> (<n> checks, current for <head>)`）与 `requires_remote` 值（`heads=`、`tree=`）里的 12 位十六进制 sha（#4480）；
- 在闭合的 `gstack-receipt-runs` 块（回执下方列出的更早 /gstack-ship 运行）里——该块在任何其他围栏代码块之外打开——某行 JSON 与其 `JSON.stringify` 渲染逐字节一致、带 40 位十六进制 `head` 且 `run` 呈那个会话 id 形状时的顶层 `run` 值（#4725）。同一行其他字段里的电话号码、任何其他形状的 `run`、其他键下的会话 id、带空格或重排的行，以及位于另一围栏内或未闭合的块仍会报告。约 1/10 的会话 id 也通过卡号校验和，所以这个 `run` 值与上面回执的会话 id `run` 也会跳过 `pii.cc`——但仅当整个卡形数字串都落在该值之内；其他字段里的卡号、或任何其他形状的 `run` 仍会询问；
- 在以 `SHIP_RECEIPT:`、`CI_CARRY:`、`PREGATE:` 或 `READY_RECEIPT:` 开头（裸行、前面有 `- `、`* ` 或 `> `，或前面有反引号）且处于任何围栏代码块之外的行上，`heads=`、`head=`、`tree=`、`gated_tree=`、`predecessor=`、`carried_from=` 或 `base_red=` 之后的 12 位十六进制 sha 列表、每个 `ci_carried=<lane>:<run>/<attempt>` 项的运行 id，以及上述 pregate 形状的 sha（#4480）。同一值出现在没有该前缀的行上、出现在手写或非回执代码块内的回执前缀行上，或回执行上其他位置的电话号码仍会报告。
- 在渲染出的 `## Approvals` 表（表头、其分隔线，以及 `render` 写下的收尾脚注 `Source: gstack-approvals record for …`）里，Covers 单元格是完整修复检查轮次授权范围的行的 `stop=` 运行 id（GST-3246）。同样数字出现在其他单元格、散文里，或没有该脚注的表格仍会报告。

不带任何上述上下文的裸 11 位数字、10 位国家号码以及 E.164 的 `+14155551234` 仍会报告，所以该发现意味着 id 孤立出现、没有运行词（`the id is 40269992077`、`40269992077 failed`），或跟在一个非运行词之后（`see 40323989742`）。

另外，扫描器会跳过恰好是 2 的幂（2^30 到 2^49）、比这样的幂小一、或十一个 32 位哈希与 PRNG 常量之一的裸数字（Knuth 乘法哈希、黄金比例常数、glibc 与 Numerical Recipes 的 LCG、FNV-1a、MurmurHash2 与 3、MT19937 种子器、最大 32 位素数；`lib/redact-patterns.ts` 的 `isNumericConstant`）。只有不带分隔符的精确数字豁免：同样的数字带 `+`、空格、横线、点或括号仍会报告。

**修法**。把 id 写在运行词旁边（`run 40269992077`）或写成 `/actions/runs/` 链接。其他情况，用拒绝所打印的 `TOKEN:` 行以 `--confirm <token>` 重跑；MEDIUM 发现不阻断推送。

<a id="host-publish"></a>
### 宿主发布

**含义**。一行 `HOST_PUBLISH:` 表示没有任何东西经 gh 发出。在 Capy（`GSTACK_CAPY=1`）上，机器的
`gh` 以所有者本人的 GitHub 账号登录，所以 gstack 在那里绝不通过它写 GitHub（GST-3183）。
`gstack-post`（所有写操作）与带 `--pr` 的 `gstack-ship-receipt stub`、`stop`、`claim`、`carry` 会照旧
跑完所有检查，然后把它们本要发送的确切标题与正文写进一个新的私有目录
`<state root>/publish/<op>-<target>-<random>/<part>.md`（mode 0600，因此一次交接绝不会覆盖另一个还在
等待发布的交接），并打印一行：
`HOST_PUBLISH: <op> <target> repo=<owner/name> [host=<host>] [to=<comment id>] [base=<branch>] [head=<branch>] [draft] body-file=<path> [title-file=<path>] (...)`，
点名 gh 本来会从 checkout 算出的一切：`repo=` 总是有（用 `gh repo view
--json nameWithOwner,url` 读取，因此 fork checkout 的 `gh repo set-default` 或 `GH_REPO` 会像 gh 的写
入那样被尊重；GitLab 上的 `gstack-post` 用 origin 远端）、非 github.com 时的 `host=`、一条回复的
评论，以及新 PR 的 base、head（未传 `--head` 时为当前分支）与 draft 状态。还没有任何东西抵达
GitHub。当仓库无法解析时，命令拒绝且不打印该行，因为没有仓库的交接会落到宿主工具默认的任何仓库上。
`gstack-release-stamp open` 在推送 `release/<version>` 之后为新发布 PR（`pr-create`）做同样的事。
/gstack-ship 的测试失败分诊不打印 `HOST_PUBLISH:` 行：在 Capy 上它保留自己的 issue 标题与正文文件、
打印它们在哪里，且不运行 `gh issue create`。

**修法**。在下一个 gstack 步骤之前，用宿主的 PR 工具发布点名的文件，总是传 `repo=`（Capy 的 `repo`
参数），让多仓库或 fork 线程编辑正确的 pull request；宿主工具够不到的 `host=` 交给工作的所有者。用
`pr-body` 和 `pr-title` 配 Capy 的 `tools.pr.edit`，`pr-comment` 和 `reply` 配 `tools.pr.comment`，
`pr-create` 配 `tools.pr.create`。Capy 没有 GitHub issue 工具，所以 `issue-create` 或对某个 issue 的
`issue-comment` 要交给工作的所有者。绝不要自己运行 `gh` 写操作。

<a id="gstack-post-pr-body-merge"></a>
### `gstack-post pr-body` kept sections the body file did not contain

**含义**。`pr-body` 按 `## ` 小节把文件合并进 PR 当前正文，而不是覆盖：文件中的小节替换同名小节（标题大小写不敏感比较），````gstack-ship-receipt```` 块自成一个小节，所以回执重写只替换回执，文件未重写的小节留在原地，新小节追加在其后。当文件是一份完整帖子时，第一个 `## ` 标题之上的文本属于文件：如 /gstack-ship 组合的、位于其第一个 `## ` 小节之上的回执块。此时当前回执与第一个标题之间的任何行都会被文件自己回执之下的文本替换，文件没有则被丢弃。第一份回执或标题之上的开头文本（一段话、机器人的徽标如 `<!-- capy-badge:start -->…<!-- capy-badge:end -->`，或没有 `## ` 标题时的整个正文）逐字节保留，新回执落在它正下方；只有文件自己带来的开头行才会替换它（GST-1227）。在其第一份回执或标题之后结束正文的 Capy 徽标（`<!-- capy-badge:start -->` 到 `<!-- capy-badge:end -->`，在代码围栏之外，其后只有空行）自成一块：其上方小节被重写时它留在末尾，新小节放在它上方，只有文件带来的徽标排在最后且只出现一次。其余所有标记块、后面带文字的徽标以及未闭合的徽标标记都留在它们所在的小节里。部分帖子（`## ` 小节之上没有回执，如车道发 `## Screenshots`）与没有 `## ` 小节的文件（只有回执或只有文本的帖子）不动那些文本，所以人工引言或回执下的 `Review-loop exception:` 行得以保留。一行 stderr 说明替换、保留、新增与丢弃了什么——被丢弃的块带其第一行，或当脱敏扫描标记它时略去该行（`gstack-post: pr-body merged by section: replaced ship receipt, What changed; kept leading text, Why; added Tests; dropped trailing text ("Old note under the receipt")`）。因此只含第一个小节的正文文件不会再抹掉 PR 的其余部分，过期备注也不会再留在新回执下面。要撤下旧引言，用 `--replace` 发整个正文，或带来新的开头行。脱敏扫描在合并后的字节上运行，所以 MEDIUM 或 HIGH 发现可能来自被保留的小节；`RULE:` 行的 `LINE:` 在合并后的文本里。当前正文读不出来时（`gh pr view --json body` 失败）什么都不发，退出码 3。当前正文中某标题被文件重写多次（如 gstack-evals#19 那样，早先的描述粘在新标题之下的 `---` 后面）时，文件的小节匹配不到唯一副本，于是什么都不发，退出码 64：`gstack-post: the PR's current body holds "What changed" more than once, so the file's copy matches no single section; nothing was posted. Rerun with --replace and the whole body`。合并会替换其中一份而把过期的另一份留在旁边。

**修法**。若保留的小节正是想要的，无需处理。要用文件覆盖整个正文，加 `--replace` 重跑。要丢弃某个小节，用 `--replace` 发正文或在托管方编辑。对重复标题拒绝，写出你想要的完整正文（若早先的描述应保留，就给它一个自己的标题，如 `## Original description`），并用 `--replace` 发送。

<a id="redact-prepush-email"></a>
### `MEDIUM  pii.email  <file>:<line>` from the pre-push hook

**含义**。推送的行新增了一个既不是你的、也不在目标提交元数据里的电子邮件地址。该 hook 不报告你自己的地址（`git config user.email`）、列在 `gstack.redact.allowEmail` 里的地址，以及被推送提交的历史、被替换的远端尖端的历史，以及（对推送到已配置远端的新分支）该远端跟踪引用的历史中的作者与提交者地址（含 mailmap）。只有另一个远端才知道的地址仍会报告。如果 hook 还打印了 `existing-email suppression was limited for this push`，说明它没能在 5 秒内读完历史，已知作者也可能被列出。

package@version 风格的带 `@` 文件名不是地址，绝不报告：`@` 之后的部分是版本或 tag（一个无点标签或点分版本，绝不是域名）后跟没有任何顶级域名使用的扩展名，或全数字点分版本后跟兼作顶级域名的扩展名（`lib/redact-patterns.ts` 的 `looksLikeAtFilename`）。以真实地址命名的文件、全数字域名上的地址、以及顶级域名兼作文件扩展名的地址仍会报告。

**修法**。移除该地址，或为本仓库放行：`git config --add gstack.redact.allowEmail <address>`。若它是你自己的地址，检查 `git config user.email`。该白名单只覆盖 `pii.email`；它绝不会放行 HIGH 发现。

## Agent 宿主（gstack-harness）

`bin/gstack-harness` 把 gstack 的技能注册进 gstack 所安装的 agent 宿主（OpenClaw、Hermes、Dot 或其他；QM 暂不可用），并把它写的每个文件记录到 `$GSTACK_STATE_ROOT/harness/<id>.ledger`。每条错误行以错误码和指向本节的链接结尾。各宿主的安装、校验与卸载步骤见 [docs/hosts.md](/hosts/#agent-harnesses)。

<a id="harness-unknown-target"></a>
### `gstack-harness: unknown harness "<name>"` (HARNESS_UNKNOWN_TARGET)

名字不是 openclaw、hermes、dots、generic、qm、muse、grok 之一。gstack 不认识的宿主，用 `generic` 加 `--skills-dir` 或 `--context`，或用 `--print` 拿到可粘贴的路由技能与上下文块。

<a id="harness-no-destination"></a>
### `gstack-harness: <harness> has no default skills folder` (HARNESS_NO_DESTINATION)

`generic` 没有默认位置，gstack 也从不猜测你的上下文文件。传 `--skills-dir <dir>`（宿主读取的 Agent Skills 目录）或 `--context <file>`（宿主每个会话加载的文件），或 `--print` 什么都不写。

<a id="harness-mode-unsupported"></a>
### `gstack-harness: Hermes does not support --skills router` (HARNESS_MODE_UNSUPPORTED)

Hermes 的技能索引只列出以其技能树中文件夹形式注册的技能，router 模式会让其余 gstack 技能从模型可见的清单里消失（Hermes 的 `skill_view` 仍能按名字加载未列出的技能，但没有任何东西告诉模型它存在）。去掉 `--skills` 采用宿主默认（Hermes：all；OpenClaw：hybrid；dots 与 generic：router）。OpenClaw 接受 router、hybrid 或 all。

<a id="harness-unsafe-destination"></a>
### `gstack-harness: refusing to write into <dir>: <why>` (HARNESS_UNSAFE_DESTINATION)

目标是你的家目录、文件系统根、gstack 检出内部、符号链接（或在 gstack 自己目录原位置持有符号链接），或含制表符/换行符的路径。没有写入任何东西。改选宿主自己的技能目录，如 `--skills-dir ~/.openclaw/skills`。

<a id="harness-unowned-entry"></a>
### `gstack-harness: <path> already exists and gstack did not write it` / `a skill named <name> already exists at <path>` (HARNESS_UNOWNED_ENTRY)

gstack 只替换其台账记录在案的自己写的文件。同名目录或技能是你（或其他工具）的，而宿主按名字解析技能，所以 gstack 停手而不是遮蔽它。改名或挪走该条目后重新注册。

同一代码也会拦下 `register <harness> --context <file>`：文件里 `<!-- gstack:begin harness-routing -->` 或 `<!-- gstack:end harness-routing -->` 行没有恰好一个配对，或 gstack 块被人编辑过。删掉这些标记行（留好你要的内容后连中间行一起删），再注册。

<a id="harness-context-refused"></a>
### `gstack-harness: refusing to write the gstack block into <file>: <why>` (HARNESS_CONTEXT_REFUSED)

`--context` 只往你点名的文件写路由块，两类文件在写入前即被拒绝。`SOUL.md`（任意大小写）是宿主的身份文件（Hermes 与 OpenClaw 每个会话都加载它），gstack 绝不编辑。对 Hermes，新的 `.hermes.md`、`HERMES.md`、`AGENTS.override.md`、`AGENTS.md` 或 `CLAUDE.md` 若会压过 Hermes 当前加载的规则文件同样被拒：Hermes 只加载一种项目上下文类型，先到先得（`.hermes.md`/`HERMES.md`，然后 `AGENTS.md` 链，然后 `CLAUDE.md`，最后 `.cursorrules`），同一目录取先找到的名字（`.hermes.md` 先于 `HERMES.md`，`AGENTS.override.md` 先于 `AGENTS.md`），并取向 git 根上行走的最近的 `.hermes.md`/`HERMES.md`——新建它会遮住那些规则。改点名 Hermes 已经加载的文件（报错会指出），或 `$HERMES_HOME` 里对每个会话生效的文件。

<a id="harness-render-failed"></a>
### `gstack-harness: could not render <harness> skills: ...` (HARNESS_RENDER_FAILED)

宿主技能是从本检出用 `scripts/gen-skill-docs.ts` 渲染的。在检出里跑 `bun install` 再注册；生成器输出的最后几行附在消息里。

<a id="harness-budget-exceeded"></a>
### `gstack-harness: router description is <n> bytes` / `context block is <n> bytes` (HARNESS_BUDGET_EXCEEDED)

路由技能描述（至多 300 字节）与上下文块（至多 600 字节）会进每个会话，所以 gstack 拒绝让它们变大。这是 gstack 的 bug：带上字节数报告。

<a id="harness-not-registered"></a>
### `gstack-harness: no registration named "<name>"` (HARNESS_NOT_REGISTERED)

`$GSTACK_STATE_ROOT/harness` 下没有该宿主或 id 的台账。`gstack-harness status` 列出本机每个注册及其 id。

<a id="harness-hook-unsupported"></a>
### `gstack-harness: <harness> has no start hook` / `the start hook goes into the <harness> profile <dir>, and this registration uses another skills folder` (HARNESS_HOOK_UNSUPPORTED)

[启动钩子](/hosts/#start-hook)只面向 OpenClaw 与 Hermes，且要写进宿主 profile 自己的插件目录——宿主扫描的那一个。`--skills-dir` 指到别处的注册没有 gstack 能信任的 profile；`OPENCLAW_CONFIG_PATH` 指向别的配置时 OpenClaw 从 profile 之外读设置，gstack 的设置改动落不进去——所以 `--start-hook` 被拒绝、什么都不写。`OPENCLAW_CONFIG_PATH` 指向 profile 自己的 `openclaw.json`（解析符号链接后比对）不算拒绝。不带 `--skills-dir` 注册（设 `OPENCLAW_STATE_DIR` 或 `HERMES_HOME` 选定 profile），取消 `OPENCLAW_CONFIG_PATH` 或指向 profile 自己的 `openclaw.json`，或去掉 `--start-hook`。当开关来自 `GSTACK_HARNESS_START_HOOK` 或 `harness_start_hook` 而非 flag 时，注册拿不到钩子，`gstack-harness register` 与 `./setup --host` 以退出码 4 给出原因（`HARNESS_HOOK_INACTIVE`，`start hook is off`）；刷新只打印。

<a id="harness-hook-choice-invalid"></a>
### `gstack-harness: GSTACK_HARNESS_START_HOOK="<value>" is not on or off` (HARNESS_HOOK_CHOICE_INVALID)

启动钩子开关接受 `on` 或 `off`（`GSTACK_HARNESS_START_HOOK` 也接受 `1` 或 `0`）。没有注册任何东西。修正取值，或取消该变量让每次注册保留各自已保存的选择。

<a id="harness-hook-owned-elsewhere"></a>
### `gstack-harness: a gstack-start plugin already exists at <dir> and this registration did not write it` (HARNESS_HOOK_OWNED_ELSEWHERE)

每个宿主 profile 只有一个启动钩子，归写入它的 gstack 注册所有——这样移除一个安装永远带不走另一个安装的钩子。该目录不在本次注册的台账里：是另一个 gstack 检出或状态根写的，或有人手工造的。没有写入任何东西。从写入它的那份 gstack 安装跑 `gstack-harness register <harness> --no-start-hook`（它的 `gstack-harness status` 显示钩子），或把目录挪开后重新注册。

<a id="harness-hook-inactive"></a>
### `gstack-harness: <harness> start hook is written: <why>. Turn it on: <command>` (HARNESS_HOOK_INACTIVE, exit 4)

技能已注册、启动钩子文件已就位，但钩子在宿主里未激活。gstack 经宿主自己的 CLI 打开钩子再读回确认，所以这意味着：宿主还没有配置（`no OpenClaw config at <path> yet` 或 `no Hermes config at <path> yet`：先跑 `openclaw onboard` 或 `hermes setup`，再 `gstack-harness refresh`；在此之前 gstack 不跑任何宿主命令，因为 CLI 会创建一个只含 gstack 插件设置的配置）；CLI 不在 `PATH`；它的某条命令失败或超时（消息引用其最后输出）；或宿主设置拦下了插件：OpenClaw 设了 `plugins.allow` 但没有 `gstack-start`、`gstack-start` 在 `plugins.deny` 里，或 `hooks.allowPromptInjection: false`。gstack 绝不编辑你的 allow/deny 清单。跑打印出的命令，再 `gstack-harness status`；再次 `--start-hook` 会重试整步。`./setup --host` 因同样原因退出 4。刷新与升级会自行重试不报失败，你在宿主里禁用插件后即停止。

同一代码带 `start hook is off: <why>` 表示你经 `GSTACK_HARNESS_START_HOOK` 或 `harness_start_hook` 请求钩子，但本次注册无法接受（自定义 `--skills-dir`、`OPENCLAW_CONFIG_PATH` 指向别的配置、或不安全的插件目录）；消息写明修法。

<a id="harness-qm-credentials"></a>
### `gstack-harness: no QM admin credential in the environment` / `... needs --yes` (HARNESS_QM_CREDENTIALS)

向 QM 注册 gstack 会发布一个组织技能包，所以需要组织管理员凭据与显式 `--yes`。在环境里设 `GSTACK_QM_URL` 与 `GSTACK_QM_ADMIN_TOKEN`（或 `GSTACK_QM_SIGNING_SECRET` 配 `GSTACK_QM_ADMIN_ACTOR`），跑 `gstack-harness register qm --yes`。gstack 绝不询问、打印或存储凭据；消息改而展示准确的请求。凭据就位后注册仍会在下一检查处停下：QM 还无法导入 gstack（[HARNESS_QM_PACK_TOO_LARGE](#harness-qm-pack-too-large)）。

<a id="harness-qm-api"></a>
### `gstack-harness: <METHOD> /v1/admin/skill-packs... returned HTTP <code>` / `... failed: timed out after 60 s` (HARNESS_QM_API)

QM 的管理 API 拒绝或未应答。gstack 创建前会先列出包并重试一次，重跑不会造出第二个包。确认 URL 指向 QM core、凭据是组织管理员；`gstack-harness status` 显示是否记录了包 id。

<a id="harness-qm-pack-too-large"></a>
### `gstack-harness: gstack at <sha> is <n> MiB in <n> files; nothing was sent to QM` / `QM refused the pack: pack exceeds max bytes (33554432)` (HARNESS_QM_PACK_TOO_LARGE)

QM 注册暂不可用。QM 的技能包导入会克隆整个仓库、逐文件读完才挑技能，且默认拒绝超过 32 MiB 或 5,000 文件的包。gstack 仓库更大（约 73 MiB、4,300 文件），所以 gstack 先查大小、什么都不发。QM 自己拒绝时（另一套限额的 QM），已创建的包会留在组织里但没有技能：`gstack-harness unregister qm --remote` 归档它。过渡期方案：把 `gstack-harness register generic --print` 的输出贴进 QM agent 的指令里。

## 模块配置组（gstack-modules）

这些错误码来自 `bin/gstack-modules` 与 `gen-skill-docs --loadout/--modules`（指南：[loadouts.md](https://github.com/garrytan/gstack/blob/main/docs/loadouts.md)）。每个都在写入任何东西之前以退出码 2 结束，且没有一个回退到 `full` 配置组：评测组里静默渲染成 `full` 测的就是对照组了。例外是安装期提示 `LOADOUT_INVALID_MODEL`、`LOADOUT_MISMATCH` 与 `LOADOUT_FALLBACK`（来自 `bin/gstack-modules install`、Capy 安装器与 `gstack-skill-start`）：安装从不因它们失败，改而提供 `full`。

<a id="loadouts-invalid"></a>
### `LOADOUTS_INVALID: modules/loadouts.json …`

**含义**。`modules/loadouts.json` 不可读，或引用了不存在的模块、基础配置组、层级或默认项，排除了钉定模块，或把一个模型 id 映射到两个层级。**修法**。改正点名的条目，跑 `bin/gstack-modules validate` 直到打印 `LOADOUTS: ok`；`git checkout -- modules/loadouts.json` 恢复提交在库的文件。

<a id="loadout-unknown"></a>
### `LOADOUT_UNKNOWN: "<name>" is not a loadout (valid: …)`

**含义**。`--loadout` 或 `--modules` 的首个 token 在 `modules/loadouts.json` 里没有对应配置组。**修法**。用 `valid:` 清单里的名字（`bin/gstack-modules list` 会打印）；`full` 永远存在。

<a id="loadout-invalid-model"></a>
### `LOADOUT_INVALID_MODEL: "<id>" is not a plain model id; using full`

**含义**。给安装器的（`--model`）或 `GSTACK_MODEL` 里的模型 id 规范化后不是纯 id（小写字母、数字、`.`、`_`、`-`，至多 80 字符），因此不会进入任何启动文件或启动行。提供的是完整技能；没有失败。**修法**。按你的模型清单所写的形态传 id，如 `--model claude-opus-5-5` 或 `--model anthropic/claude-opus-5-5`（[配置组](https://github.com/garrytan/gstack/blob/main/docs/loadouts.md#how-gstack-picks-a-loadout)）。

<a id="loadout-mismatch"></a>
### `LOADOUT_MISMATCH: <baked id> vs <running id>: read <full root>/<skill>/SKILL.md now`

**含义**。你打开的技能是为另一模型渲染的 lite 版，而 `GSTACK_MODEL` 表明本会话跑的是另一个模型。lite 只在烘焙它的模型上做过度量。**修法**。改读点名的完整版 SKILL.md。要杜绝复发，用本会话的模型跑安装器（`scripts/install.sh --model <id>`），并从它打印的 `SKILL_ROOT` 读技能。

<a id="loadout-fallback"></a>
### `LOADOUT_FALLBACK: <reason>; serving full`

**含义**。lite 树没能发布（渲染或悬挂引用失败、状态根不可写、或已发布文件夹的文件与 `loadout.lock.json` 不再一致），安装器改而提供完整技能并打印它们的 `SKILL_ROOT`。其他一切未变。**修法**。修好点名的成因；文件变动的文件夹，删掉 `<state root>/loadouts/<loadout>-<digest>` 重跑安装器即可重新发布。

<a id="module-spec-invalid"></a>
### `MODULE_SPEC_INVALID: …`

**含义**。`--modules` 的某个 token 不是 `-<模块 id>` 或 `+<模块 id>`；同时给了 `--loadout` 和 `--modules`；`gen:skill-docs` 收到含排除项的选择但没给 `--out-dir`；或渲染 flag 缺失或格式错误。**修法**。按 `<loadout>,-<id>,+<id>` 写（如 `full,-section:office-hours/second-opinion`），并传 `bin/gstack-modules --help` 列出的 flag。

<a id="module-unknown"></a>
### `MODULE_UNKNOWN: "<id>" is not a module`

**含义**。该 id 不对应任何技能、小节、overlay 或 preamble 片段。**修法**。从 `bin/gstack-modules list` 复制 id。

<a id="module-pinned"></a>
### `MODULE_PINNED: <id> is pinned and can never be excluded`

**含义**。该选择删掉了安全契约必需的模块：启动命令（`preamble:bash`）、规划模式规则、提问格式、完成状态、无人值守 profile、/gstack-ship 的评审门禁、路由技能或 `/gstack-upgrade`。**修法**。从选择里去掉 `-<id>`；`bin/gstack-modules list --pinned` 打印全部钉定 id。

<a id="module-exclusion-unsafe"></a>
### `MODULE_EXCLUSION_UNSAFE: <id>: referenced by <file>:<line>`

**含义**。渲染出的树仍指向配置组排除掉的模块，照着走的 agent 会去读一个不存在的文件。**修法**。把引用方模块也排除，或在模板里把引用骨架文字包进 `{{IF_SECTION:<id>}}…{{/IF_SECTION}}`（该小节加载时文字原样渲染）。没有发布任何东西；改完重跑。

<a id="render-failed"></a>
### `RENDER_FAILED: gen-skill-docs failed: …`

**含义**。该配置组的生成环节本身失败（未解析的占位符、超限的技能、缺失的小节）。**修法**。修好点名的模板或模块再重跑。暂存目录已删除，`--out-dir` 未变。

<a id="render-dest-not-owned"></a>
### `RENDER_DEST_NOT_OWNED: <dir> exists and holds no loadout.lock.json`

**含义**。`--out-dir` 是一个非空目录且不是先前 `gstack-modules render` 写的，替换它可能删掉别人的文件。**修法**。换新的或空目录，或先前某次渲染的目录。

## 按仓库清理（gstack-clean）

这些错误码来自 `bin/gstack-clean`：回收 `<repo>/.gstack/tmp/` 里的旧 codex 暂存、超 1 MB 的 browse 日志，`--audit-days N` 时还回收旧的 browse 审计条目。不传 `--apply` 什么都不改；`gstack-clean --help` 列出它碰哪些东西。

<a id="gstack-clean-usage"></a>
### `gstack-clean: an unknown flag or a bad --audit-days value … (GSTACK_CLEAN_USAGE)`

**含义**。flag 不是 `--apply`、`--audit-days N`、`--json`、`--help` 之一，或 `--audit-days` 收到的不是 1–99999 的整数天。输出行引用坏值，最后一行是用法行。退出码 2；没有读取或改动任何东西。**修法**。例如 `gstack-clean --audit-days 30`。

<a id="gstack-clean-target-refused"></a>
### `gstack-clean: the folder to clean is not a safe per-repo .gstack folder … (GSTACK_CLEAN_TARGET_REFUSED)`

**含义**。gstack-clean 只清理运行目录对应的 `<git toplevel>/.gstack`。git 检出之外拒绝；`.gstack` 是符号链接拒绝；`BROWSE_STATE_FILE` 指向别的目录的 `browse.json` 拒绝；目录是、含有或位于 gstack 状态根（默认 `~/.gstack`，你的学习记录与设置所在）之内也拒绝。退出码 3；没有碰任何东西。**修法**。在仓库内运行；取消 `BROWSE_STATE_FILE`（或指向本仓库的 `.gstack/browse.json`）；把符号链接形态的 `.gstack` 换成真实目录。

<a id="gstack-clean-partial"></a>
### `FAILED <path> <errno>` … `(GSTACK_CLEAN_PARTIAL)`

**含义**。一次或多次删除/截断失败，通常是 `EACCES` 或 `EPERM`（只读文件或目录）或 `EBUSY`（别的程序占着文件）。其余动作全部完成。退出码 1。**修法**。重跑安全：修好每个 FAILED 路径的权限，或等占用它的程序结束，再跑 `gstack-clean --apply`。

<a id="gstack-clean-internal"></a>
### `gstack-clean: unexpected gstack-clean failure … (GSTACK_CLEAN_INTERNAL)`

**含义**。gstack-clean 遇到了未预期的错误；输出行已点名。退出码 1。出错前的改动保留成立，且每一处都在改动前核验过。**修法**。重跑一次；复现则把打印的错误报给 gstack 维护者。

<a id="runaway-usage"></a>
### `RUNAWAY_USAGE: …` (gstack-runaway)

**含义**。`gstack-runaway` 收到：无命令、未知命令、`--thread` 与 `--dir` 同时给或都不给、无值 flag、解析不了的 `--now`、或不存在的路径。退出码 2；没有读取任何东西。**修法**。跑 `gstack-runaway --help`，传入 /runaway-stopper 抓取程序写的文件。

<a id="runaway-input"></a>
### `RUNAWAY_INPUT: file=<path> …` (gstack-runaway)

**含义**。该线程的文件不是合法 JSON，或缺 `cost.tokens`、可解析的 `created_at` 或数值型 `tasks[].cost.tokens`。该线程被跳过（绝不计入 OK），清扫的其余部分照跑，`SWEEP:` 把它计为 `unreadable`，退出码 1。**修法**。用 `tools.thread.get` 重新抓取该线程（完整对象，不要摘要），重跑扫描。

<a id="gstack-pr-wait"></a>
## gstack-pr-wait

`gstack-pr-wait <pr> [--repo owner/name] [--until green|ready|any-change]
[--interval SECONDS] [--timeout MINUTES] [--exclude CHECK,...]` 监视一个 pull request，每个真实事件向 stdout 打印一行、前缀 `#<pr>`；进度与可恢复错误走 stderr。`/land-and-deploy` 第 3 步以 `--until green` 运行它。退出码 0 表示 `--until` 条件已满足或 PR 已合并；退出码 1 和 2 以下方两个代码之一结束。`green` 对 head 上每个检查做门禁，与 `gstack-ci-gate` 同判，两者绝不会不一致。两者都像 `gstack-ship-queue ready` 那样读每个检查套件的每次尝试：重跑尝试没有创建任何作业的失败检查（GitHub 的默认清单此时会把它藏起来）与在任何作业创建之前就失败的工作流运行（`check failed: <workflow>
(run <id>, no jobs)`）都会挡住 `green`，而重跑通过则清除其失败。当一次运行替换了被取消的运行时（带 `concurrency: cancel-in-progress` 的工作流），`gstack-pr-wait` 也按更新的那次运行评判检查：通过、或运行中按 pending 算，与 `ready` 一致；旧失败旁边有更新的通过仍会阻断。基础分支要求的检查（rulesets 与经典分支保护）在其出现前按 pending 计。`--exclude <check,...>` 把点名的非必需检查排除在裁决之外，与 `gstack-ci-gate --exclude` 一致：pending 时既不扣住 `green`、失败时也不阻断，首次轮询会记录 `excluded from the verdict: <names>`；必需检查不可排除（`exclude refused for required check <name>`）且照常门禁；必需检查来源读不出时什么都不排除（`exclude refused for
<names>: the required checks could not be read`），如同 `gstack-ci-gate` 拒绝其覆盖项。经典保护读取上的 403（无管理员 scope 的 token）记日志跳过，rulesets 读取仍会点名必需检查。评审机器人两张清单是配置项：`gstack-config set pr_wait_gating_bots greptile,macroscope` 与 `pr_wait_advisory_bots coderabbit`（`none` 清空清单）；机器人拥有以其名字开头的登录名和提及它的检查；advisory 机器人的评审绝不等待，其检查则与其他检查一样参与门禁。循环是同步的，Ctrl-C 与 `kill` 立即停住；留下的锁在该 pid 消失后由下一个该 PR 的监视者接管。

<a id="pr-wait-blocked"></a>
### `#<pr> stopped: action needed (PR_WAIT_BLOCKED)`

**含义**。退出码 1。不对 PR 做改动条件就无法满足：上方各行指明是哪种。某检查失败（名字与链接；基础分支要求时报 `required check failed`）；合并状态为 DIRTY（分支与基点冲突）；PR 未合并就被关闭；`--until ready` 被未解决的评审线程或 BEHIND 分支挡住；GitHub 连续十次轮询不可达，或返回非瞬态错误（`gstack-pr-wait stopped: <gh message>`）；或 `--timeout`（默认 60 分钟）到点而条件未满足（`gstack-pr-wait stopped: no green after 60
minutes; still pending: <checks>`）。

**修法**。按点名行行动：修好坏掉的检查并推送，rebase 或更新分支，解决线程，或读 gh 消息。超时后判断 pending 的检查值不值得等，再重新开始；`--timeout 0` 表示无限等待。然后再次启动 `gstack-pr-wait`；其状态文件记得已报告过的内容，只有新事件会打印。因 gh 错误停下的监视者，在 `gh auth status` 通过后即可干净重启。

<a id="pr-wait-refused"></a>
### `gstack-pr-wait: the watcher did not start, or a local error stopped it before a verdict — ... (PR_WAIT_REFUSED)`

**含义**。退出码 2，绝不给出对 PR 的裁决。目标不是 PR 号或 URL；`--repo` 不是 `owner/name`；从检出读不出仓库；当前 `gh` 登录读不了该 PR；选项未知；已有另一个 `gstack-pr-wait` 进程（行内点名其 pid）从同一状态根监视此 PR——再来一个会打出重复事件；或本地错误（`a local error stopped the watch before a verdict: <message>`，例如状态根不可写）终结了进程。退出码 1 保留给 `PR_WAIT_BLOCKED`，本地故障绝不会被误读成需要行动的 PR。

**修法**。传 PR 号或 URL 与 `--repo owner/name`，查 `gh auth status`，修好点名的本地错误，或等运行中的监视者结束。点名的 pid 没有任何事件送达时，`kill <pid>` 重开；pid 已死的锁无需这一步即可接管。

## gstack-error-capture

`gstack-error-capture` 为 `/devex-review` 第 3 步运行一个目标 CLI：无终端、环境洗净、临时 HOME 独立，打印一条脱敏后的 JSON 记录。它自身的失败打印一行 stderr：`gstack-error-capture: <什么>; fix: <修法> (<CODE>)`，不输出记录。退出码 2 是用法错误，3 是拒绝，1 是辅助程序失败。`gstack-error-capture --help` 列出全部 flag 与代码。

<a id="dx-capture-usage"></a>
### `gstack-error-capture: ... (DX_CAPTURE_USAGE)`

**含义**。gstack-error-capture 的参数格式错误：未知 flag、flag 缺值、没有 `--`、或 `--` 后没有命令。退出码 2。

**修法**。按 `gstack-error-capture [--deadline <s>] [--max-bytes <n>] [--pass-env NAME,...] [--copy-config <path>] [--cwd <dir>] [--approved] [--launch-check] -- <cmd> [args]` 重跑：flag 在 `--` 之前，命令及其参数在之后。

<a id="dx-capture-bad-deadline"></a>
### `gstack-error-capture: ... (DX_CAPTURE_BAD_DEADLINE)`

**含义**。--deadline 不是正的秒数（至多 3600，最多 3 位小数）。退出码 2。

**修法**。用 `--deadline 20` 重跑。

<a id="dx-capture-bad-max-bytes"></a>
### `gstack-error-capture: ... (DX_CAPTURE_BAD_MAX_BYTES)`

**含义**。--max-bytes 不是 1 到 1048576 的整数。退出码 2。

**修法**。用 `--max-bytes 65536` 重跑。

<a id="dx-capture-bad-pass-env"></a>
### `gstack-error-capture: ... (DX_CAPTURE_BAD_PASS_ENV)`

**含义**。--pass-env 点名了无效或未设置的变量，或隔离环境自有的变量（PATH、HOME、XDG_CONFIG_HOME、TERM、USERPROFILE）。退出码 2。

**修法**。用 `--pass-env NAME（NAME 须在调用环境里已设置）`重跑。

<a id="dx-capture-bad-cwd"></a>
### `gstack-error-capture: ... (DX_CAPTURE_BAD_CWD)`

**含义**。--cwd 不是已存在的目录。退出码 2。

**修法**。用 `--cwd <已存在目录> --approved` 重跑。

<a id="dx-capture-approval-required"></a>
### `gstack-error-capture: ... (DX_CAPTURE_APPROVAL_REQUIRED)`

**含义**。给了 --pass-env、--copy-config 或 --cwd 却没给 --approved；它们会把凭据或真实文件交予目标。退出码 3。

**修法**。请用户批准点名的变量、文件或目录，然后加 --approved。

<a id="dx-capture-config-refused"></a>
### `gstack-error-capture: ... (DX_CAPTURE_CONFIG_REFUSED)`

**含义**。--copy-config 点名了不存在的文件、符号链接、非常规文件、HOME 之外的路径、重复项、或超过 1 MiB 的文件。退出码 3。

**修法**。用 `--copy-config <$HOME 下的常规文件、无符号链接>` 重跑。

<a id="dx-capture-not-found"></a>
### `gstack-error-capture: ... (DX_CAPTURE_NOT_FOUND)`

**含义**。命令解析不到可执行文件；记录携带 launch "not_found"，什么都没跑。退出码 1。

**修法**。安装该命令，或在 -- 后传其绝对路径。

<a id="dx-capture-temp-dir"></a>
### `gstack-error-capture: ... (DX_CAPTURE_TEMP_DIR)`

**含义**。gstack 状态根下的 0700 私有隔离目录创建失败。退出码 1。

**修法**。把 `$GSTACK_STATE_ROOT/error-capture` 变为你所有的可写目录（不能是符号链接），再重跑。

<a id="dx-capture-containment-unavailable"></a>
### `gstack-error-capture: ... (DX_CAPTURE_CONTAINMENT_UNAVAILABLE)`

**含义**。本平台不支持进程组或 Windows Job 隔离；什么都没跑。退出码 1。

**修法**。在 Linux、macOS 或支持 Job 对象的 Windows 上运行采集。

<a id="dx-capture-supervisor-failed"></a>
### `gstack-error-capture: ... (DX_CAPTURE_SUPERVISOR_FAILED)`

**含义**。截止时间监督进程在给出结果前失败。退出码 1。

**修法**。同一命令重跑一次；复现则跑 bin/gstack-qa-deadline --help 检查监督进程。

<a id="dx-capture-interrupted"></a>
### `gstack-error-capture: ... (DX_CAPTURE_INTERRUPTED)`

**含义**。辅助程序收到 SIGINT、SIGTERM 或 SIGHUP；目标进程组被杀，未打印记录。退出码 1。

**修法**。不要打断，重跑同一命令。

<a id="dx-capture-redaction-failed"></a>
### `gstack-error-capture: ... (DX_CAPTURE_REDACTION_FAILED)`

**含义**。完成的记录仍命中某项密钥检查，因此什么都没打印。退出码 1。

**修法**。不要再加 --pass-env 重跑；把命令名报给 gstack 维护者。

<a id="dx-capture-internal"></a>
### `gstack-error-capture: ... (DX_CAPTURE_INTERNAL)`

**含义**。辅助程序意外失败；输出行点名错误类与第一帧栈。退出码 1。

**修法**。重跑一次；复现则把打印的栈帧报给 gstack 维护者。

## 文风检查（gstack-prose-lint）

`bin/gstack-prose-lint` 读取 /gstack-ship 即将发布的文字、一条 CHANGELOG 条目（第 13 步）以及作者写在 PR 正文里的小节（第 19 步：经 `--sections` 指定的 `## Why`、`## What changed` 与 `## Blast radius`），质量门禁工作流还会对 `CHANGELOG.md` 的 `[Unreleased]` 块跑它。它只裁决正则表达式能裁决的东西：autopilot 词汇、"not just X, but Y" 句式、隐喻名词、当连词用的冒号、复述本行内容的粗体标签、代替句子的箭头或缺失冠词，以及未闭合的围栏或 HTML 注释（`unclosed-block`）——因为其后的内容都没被读到。围栏代码、行内代码、URL、HTML 注释与引号内的词从不读取，所以 `## Why` 里引用的问题原文由作者自己措辞。在其他任何地方（模板、文档、本文件）它都只是报告：跑一跑、读一读、保留你的破折号。

<a id="prose-lint-found"></a>
### `PROSE_LINT_FOUND`

**含义**。一次带门禁的运行（`--gate`）在给定文本中发现了至少一个特征。结尾块上方的每行 `PROSE: <file>:<line> <rule> "<match>" (<hint>)` 指出规则名与该改写成什么；`PROSE_LINT: found=<n>` 统计条数。带 `--unreleased` 只读 `## [Unreleased]` 块；带 `--base <ref>` 只读工作树自合并基点以来新增的行；带 `--sections <a,b>` 只读那些 `## ` 标题下的文字（`--gate` 之下，一个标题都不存在的文件以退出码 2 结束而非通过：草稿丢了标题）。

**修法**。按提示逐行改写草稿中点名的行（`1.6740 → 1.7010` 这类量测和 `before → after` 标题不算发现），然后重跑同一命令。PR 正文里工具原样生成的部分（审批表、issue 链接、评审发现、覆盖图）在 `--sections` 之外、从不读取——在那里出现发现说明 compose 块被编辑过：恢复它的 `--sections` 清单。某条规则反复误报正确文字，就是 `lib/prose-lint.ts` 的 bug：带上那个句子提 issue。

## 平实标题（gstack-plain-title）

这些错误码来自 `bin/gstack-plain-title`——/gstack-ship、gstack-post 与 "Plain title" CI 检查都运行它，让 PR 标题、分支名、PR 开头、changelog 条目与提交主题用日常的话说出改了什么。规则在 [ship-policy.md](https://github.com/garrytan/gstack/blob/main/docs/ship-policy.md#plain-titles)；词表是仓库的 `.gstack/plain-titles.json`。每条发现打印为 `PLAIN_TITLE: <CODE> <kind> "<match>" — <hint>`，只点名匹配到的词，绝不引用整个标题或正文。

<a id="plain-title-refused"></a>
### `PLAIN_TITLE: PLAIN_TITLE_REFUSED <kind> "<match>" — …`

**含义**。PR 标题的前部（在一个可选的尾部引用组如 `(GST-1713)` 或 `(#4122)` 之前的所有内容）含有追踪器代码、策略 `terms` 清单里的词，或 `word(scope):` 前缀。退出码 1；gstack-post 什么都不发，CI 检查失败。**修法**。把标题改写成一句平常话，说清这次改动对项目的使用者意味着什么，例如 "Stop gstack from hitting GitHub's rate limit while it waits on PRs (GST-1713)"。编辑标题会重跑 CI 检查。

<a id="plain-branch-refused"></a>
### `PLAIN_TITLE: PLAIN_BRANCH_REFUSED <kind> "<match>" — …`

**含义**。分支名在最后一段之前含有追踪器代码或清单词。连字符与下划线视作空格；最末尾的一个追踪器代码没问题（`capy/github-rate-limit-gst-1713`）；gstack 生成的分支（`release/`、`wave/`、`gstack-land-repair/`）豁免。/gstack-ship 在第一次推送前就拒绝它；CI 只警告，因为已推送的分支无法原地改名。**修法**。下一个分支用平常的话命名；这一个，只在 PR 还没推送时才另开新分支。

<a id="plain-opening-refused"></a>
### `PLAIN_TITLE: PLAIN_OPENING_REFUSED <kind> "<match>" — …`

**含义**。PR 正文可读的部分（`<!-- gstack:agent-notes -->` 标记之上的所有内容）没有以平实段落开头：它以标题、代码块、列表、表格、HTML 或图片开头，或点名了追踪器代码或清单词。/gstack-ship 拒绝它；在有策略的仓库里，对 `body_since` 日期当天或之后创建的 PR，CI 同样拒绝。**修法**。正文以最多三行平实的话开头：这次改动对用户意味着什么、为什么，以及读者必须做什么。把代码与记录移到结尾的 Agent notes 小节。

<a id="plain-body-refused"></a>
### `PLAIN_BODY: PLAIN_BODY_REFUSED <kind> "<match>" — …`

**含义**。PR 正文按 gstack-post 发布的方式折叠后破坏了平实形态（docs/writing-prs.md）。`visible-lines`：第一次折叠之前显示了超过三行或 600 字符。`unfolded`：第一次折叠与 Agent notes 小节之间有文字在折叠之外，或有一个 `## ` 标题保持展开而 `.gstack/plain-titles.json` 的 `unfolded_headings` 没有列出它（`<!-- gstack-post: keep-unfolded -->` 行只在没有该文件的仓库里让小节保持展开）。`term`：Agent notes 小节之上出现了清单词（代码片段、代码块、链接与引文跳过）。`receipt-placement`：/gstack-ship 回执位于 Agent notes 小节之外，或该小节之后还有文字。在带 `.gstack/plain-titles.json` 的仓库、且对 `body_since` 日期当天或之后创建的 PR：gstack-post 以 4 退出、什么都不发，Plain title CI 检查失败；其他地方与评论，这些只是警告。**修法**。按该行所说改写正文文件：先是最多三行平实的话，其余每个小节都放在 `## ` 标题下（gstack-post 会折叠它；`gstack-post fold --body-file F` 可不发帖预览结果），记录放 Agent notes 小节。另一个检查需要保持展开的小节放进 `unfolded_headings`（docs/writing-prs.md#sections-kept-open）。然后再次发布；编辑过的正文会重跑 CI 检查。

<a id="plain-changelog-refused"></a>
### `PLAIN_TITLE: PLAIN_CHANGELOG_REFUSED <kind> "<match>" — …`

**含义**。changelog 条目含有追踪器代码，或其粗体导语含有清单词。代码片段、代码块、链接与引文跳过。**修法**。从条目中去掉追踪器代码，把粗体导语改写成日常的话。

<a id="plain-commit-refused"></a>
### `PLAIN_TITLE: PLAIN_COMMIT_REFUSED <kind> "<match>" — … (warning only)`

**含义**。PR 上某个提交主题违反标题规则。这总是警告：main 上的 squash 提交采用 PR 标题，而标题检查已经守护它。**修法**。之后的提交主题写成平实句子；现在无需改写。

<a id="plain-policy-invalid"></a>
### `gstack-plain-title: .gstack/plain-titles.json is not valid JSON or breaks the schema … (PLAIN_POLICY_INVALID)`

**含义**。策略文件解析失败、有未知键、`codes` 条目不是合法正则或匹配空文本、`allow` 条目没有理由，或 `since` 不是日期。退出码 3；没有检查任何东西。**修法**。修好该行点名的键，然后运行 `gstack-plain-title validate`。

<a id="docs-only-error"></a>
### `DOCS_ONLY: error (DOCS_ONLY_ERROR: git … ; fix: …)`

**含义**。`gstack-docs-only` 读不出这次变更。常见原因是缺一个 ref：CI 只检出了一个提交，或从未抓取 `origin/<base>`。它以 2 退出、写入 `docs_only=false`，于是每个调用方都跑完整套件。**修法**。抓取两个提交（合并 ref 上用 `fetch-depth: 2` 的 `actions/checkout`，或 `git fetch origin <base>`），然后重跑。见 [pregate.md](https://github.com/garrytan/gstack/blob/main/docs/pregate.md#docs-only)。

## E2E 数字孪生回执码

这些错误码来自 `bin/gstack-e2e-receipt`（`lib/e2e-receipt.ts`、`lib/e2e-receipt-cli.ts`）。完整指南见
[docs/digital-twin.md](https://github.com/garrytan/gstack/blob/main/docs/digital-twin.md)。

<a id="e2e-usage"></a>
### `E2E_USAGE`
**含义**。CLI 参数无效或缺必需 flag（退出码 2）。**修法**。运行 `gstack-e2e-receipt --help` 查看支持的子命令与必需 flag。

<a id="e2e-input-version"></a>
### `E2E_INPUT_VERSION`
**含义**。`.gstack/e2e.json` 或回执文件的 `schema_version` 不受支持（退出码 2）。**修法**。使用 `schema_version: 1`，并用 `gstack-e2e-receipt run` 重新生成回执。

<a id="e2e-secret-detected"></a>
### `E2E_SECRET_DETECTED`
**含义**。在持久化之前，捕获的日志、孪生观察或元数据中出现了高严重度密钥或真实凭据；未写入任何日志（退出码 1）。**修法**。把真实凭据换成合成测试 token（`sk_test_*`），去掉密钥日志，重跑。

<a id="e2e-internal"></a>
### `E2E_INTERNAL`
**含义**。意外的内部 CLI、进程派生或文件系统错误（退出码 1）。**修法**。查看 stderr 找底层系统错误，确认套件命令存在，重跑。

<a id="e2e-scenario-failed"></a>
### `E2E_SCENARIO_FAILED`
**含义**。E2E 驱动以非零退出、报告了失败或出错的场景，或发出了自相矛盾或重复的场景行（退出码 1）。**修法**。检查运行目录里失败场景的输出，修好缺陷，重跑。

<a id="e2e-timeout"></a>
### `E2E_TIMEOUT`
**含义**。套件撞上硬性期限并被终止（退出码 1）。**修法**。修好挂起的孪生或驱动进程（绑定临时的 `127.0.0.1:0` 端口并加空闲退出计时器），或调高 `.gstack/e2e.json` 的 `timeout_ms`。

<a id="e2e-zero-run"></a>
### `E2E_ZERO_RUN`
**含义**。套件干净退出但没有记录任何已执行场景（退出码 1）。**修法**。核对测试选择器，并把场景记录发进 `$GSTACK_E2E_OBS_DIR`，让至少一个场景执行。

<a id="e2e-contract-violation"></a>
### `E2E_CONTRACT_VIOLATION`
**含义**。一个或多个数字孪生在运行期间记录了线上契约校验违规（退出码 1）。**修法**。检查失败请求上的 RFC 9457 JSON 指针与详情，对齐客户端负载或固定契约，重跑。

<a id="e2e-unmatched-route"></a>
### `E2E_UNMATCHED_ROUTE`
**含义**。某个数字孪生收到了未声明路由的 HTTP 请求（退出码 1）。**修法**。把缺失的操作加进固定契约与孪生路由器，或修正客户端端点路径，然后重跑。

<a id="e2e-twin-unused"></a>
### `E2E_TWIN_UNUSED`
**含义**。必需或已声明的数字孪生在没有显式 `expected_requests: 0` 的情况下零请求（退出码 1）。**修法**。确认应用经孪生的 `BASE_URL` 环境变量路由外部调用，并实际用到该服务。

<a id="e2e-non-loopback-twin"></a>
### `E2E_NON_LOOPBACK_TWIN`
**含义**。某个数字孪生 URL 不是 `http://` 回环 origin（`127.0.0.1`、`localhost` 或 `[::1]`）（退出码 1）。**修法**。把本地孪生绑定到 `http://127.0.0.1:0`，并在发送请求之前对任何非回环 `BASE_URL` 覆盖失败即关闭。

<a id="e2e-live-parity-stale"></a>
### `E2E_LIVE_PARITY_STALE`
**含义**。每服务的 `contract_parity.checked_at` 早于 `max_parity_age_days` 或被设在未来（`--require-live-parity` 生效时退出码 3；否则只是建议性警告）。**修法**。运行沙箱契约刷新或 Pact 提供者验证检查，并经 `--parity` 传入新鲜的 parity 文件。

<a id="e2e-live-parity-unverified"></a>
### `E2E_LIVE_PARITY_UNVERIFIED`
**含义**。必需的真实契约 parity 是 `local-only`，或缺少已验证的操作、来源与 `evidence_sha256`（退出码 3）。**修法**。对照真实沙箱、Pact broker 或 spec diff 验证固定契约，并记录其 `contract_parity` 证据。

<a id="e2e-missing-run"></a>
### `E2E_MISSING_RUN`
**含义**。已声明的 E2E 套件对当前树没有已验证的观察回执或 CI 回执（退出码 4）。**修法**。在干净的目标树上运行 `gstack-e2e-receipt run --suite <name>`，然后再验证或发布。

<a id="e2e-self-reported"></a>
### `E2E_SELF_REPORTED`
**含义**。回执是经 `import` 创建的（`execution_mode: "self-reported"`），永远不能当作已验证执行通过（退出码 4）。**修法**。直接在 `gstack-e2e-receipt run --suite <name> -- <cmd>` 下运行套件以记录观察到的执行。

<a id="e2e-tree-dirty"></a>
### `E2E_TREE_DIRTY`
**含义**。运行期间 git 工作树有未提交的已跟踪更改（退出码 4）。**修法**。提交或丢弃已跟踪的编辑，在干净的树上重跑 `gstack-e2e-receipt run`。

<a id="e2e-stale-receipt"></a>
### `E2E_STALE_RECEIPT`
**含义**。回执的 `tree_sha` 与目标树不符，或其规范 `artifact_sha256` 未通过完整性校验（退出码 4）。**修法**。在当前目标提交上重跑 `gstack-e2e-receipt run`；绝不手工编辑回执。

<a id="e2e-contract-pin-changed"></a>
### `E2E_CONTRACT_PIN_CHANGED`
**含义**。回执记录之后，磁盘上的固定契约文件变了、丢失了，或越出了仓库根（退出码 4）。**修法**。让契约文件保持仓库相对且无符号链接，更新任何固定契约后重跑 `gstack-e2e-receipt run`。

<a id="e2e-contract-unverified"></a>
### `E2E_CONTRACT_UNVERIFIED`
**含义**。某孪生的 `contract_manifest` 为空或 `unverified`、`strict_contract_validation: false`，或 `no_claim` 陈述为空（退出码 4）。**修法**。用 `strict_contract_validation: true` 固定随附契约文件，并在 `no_claim` 里写明未覆盖的提供方行为。

<a id="e2e-partial-skip"></a>
### `E2E_PARTIAL_SKIP`
**含义**。一个或多个场景被跳过，或 `.gstack/e2e.json` 里的预期场景没有执行（退出码 4）。**修法**。去掉计划外的跳过，确保 `expected_scenarios` 声明的每个场景都运行并通过。

<a id="e2e-log-oversize"></a>
### `E2E_LOG_OVERSIZE`
**含义**。捕获的套件输出超过了有界的密钥扫描字节上限，无法安全验证（退出码 4）。**修法**。减少 E2E 套件里啰嗦的调试日志，让 stdout/stderr 保持在有界扫描上限内，然后重跑。

## CI 审计码

这些错误码来自 `bin/gstack-ci-audit`（`lib/ci-audit/*`）。用法与退出码细节见
[docs/ci-audit.md](https://github.com/garrytan/gstack/blob/main/docs/ci-audit.md)。

<a id="ci-audit-usage"></a>
### `CI_AUDIT_USAGE`
**含义**。传给 `gstack-ci-audit` 的 CLI 参数无效或有未知 flag（退出码 2）。**修法**。运行 `gstack-ci-audit --help` 查看支持的子命令与选项。

<a id="ci-audit-config-invalid"></a>
### `CI_AUDIT_CONFIG_INVALID`
**含义**。`.gstack/ci-audit.json` 未通过 schema 校验、`schema_version` 不受支持，或含有不允许的键（退出码 2）。**修法**。修好报告的字段，或运行 `gstack-ci-audit init-config` 写一个合法的 schema v1 文件。

<a id="ci-audit-csv-invalid"></a>
### `CI_AUDIT_CSV_INVALID`
**含义**。提供的提供商账单 CSV 解析不了或缺必需列（退出码 2）。**修法**。从提供商控制台导出新的用量或账单 CSV，并核对其表头行。

<a id="ci-audit-csv-period-mismatch"></a>
### `CI_AUDIT_CSV_PERIOD_MISMATCH`
**含义**。请求的审计日期窗口与所供账单 CSV 内的日期不重叠（退出码 2）。**修法**。省略显式日期 flag 让窗口自动对齐 CSV，或提供该期间的 CSV。

<a id="ci-audit-base-ref-missing"></a>
### `CI_AUDIT_BASE_REF_MISSING`
**含义**。`gstack-ci-audit diff` 解析不了其 `--base` git ref，常见于 depth-1 的浅 CI 检出（退出码 2）。**修法**。运行 `git fetch --no-tags --depth=1 origin refs/heads/<branch>:refs/remotes/origin/<branch>` 后重跑。

<a id="ci-audit-unsafe-output-path"></a>
### `CI_AUDIT_UNSAFE_OUTPUT_PATH`
**含义**。输出或配置路径越出了允许目录、穿过了符号链接，或指向非常规文件（退出码 2）。**修法**。把报告写在仓库内或你所有的、无符号链接的私有目录里。

<a id="ci-audit-run-unavailable"></a>
### `CI_AUDIT_RUN_UNAVAILABLE`
**含义**。此离线优先构建不提供 GitHub Actions 运行时分析（`run` / `cache`）（退出码 2）。**修法**。离线运行 `gstack-ci-audit static` 或 `gstack-ci-audit diff --base <ref>`，或等运行时支持可用时升级 gstack。

<a id="ci-audit-gh-missing"></a>
### `CI_AUDIT_GH_MISSING`
**含义**。`run` 或 `speed` 里没有可用于 GitHub API 请求的 `gh`、`GH_TOKEN` 或 `GITHUB_TOKEN`（退出码 3）。**修法**。安装 `gh` 并用 `gh auth login` 认证，或导出 `GH_TOKEN` / `GITHUB_TOKEN`。

<a id="ci-audit-gh-unauthenticated"></a>
### `CI_AUDIT_GH_UNAUTHENTICATED`
**含义**。GitHub API 凭据缺失或被拒（退出码 3）。**修法**。运行 `gh auth login`，或导出带只读 `actions: read` 与 `contents: read` 权限的 `GH_TOKEN` / `GITHUB_TOKEN`。

<a id="ci-audit-repo-not-found"></a>
### `CI_AUDIT_REPO_NOT_FOUND`
**含义**。目标仓库没找到，或 token 缺读权限（退出码 3）。**修法**。核对 `owner/repo` 名字，并给 token 授予 `actions: read` 与 `contents: read`。

<a id="ci-audit-rate-limit-low"></a>
### `CI_AUDIT_RATE_LIMIT_LOW`
**含义**。剩余 GitHub API 配额低于本次审计计划中的未缓存调用数（退出码 3）。**修法**。等重置时间戳后重试一次（缓存的 v2 作业页会自动复用），或用 `--days`、`--runs 50`、`--workflow <path>` 缩小范围（CI 里用 `GITHUB_TOKEN` 每小时 1,000 次时，优先 `--runs 50 --workflow <path>`）。

<a id="ci-audit-gh-api-error"></a>
### `CI_AUDIT_GH_API_ERROR`
**含义**。采集期间 GitHub API 返回了错误（退出码 3）。**修法**。核对 stderr 上打印的 HTTP 状态与 `X-GitHub-Request-Id`，确认 scope，重跑。

<a id="ci-audit-truncated"></a>
### `CI_AUDIT_TRUNCATED`
**含义**。历史采集触及调用上限、期限或不可拆分的 1 秒突发，覆盖不完整（退出码 4）。**修法**。调高 `--max-list-calls`、`--max-job-calls` 或 `--deadline-s`，或传 `--allow-partial` 接受下界报告。

<a id="ci-audit-incomplete"></a>
### `CI_AUDIT_INCOMPLETE`
**含义**。零个工作流可解析，或某个请求的输入来源失败（退出码 4）。**修法**。修好 stderr 上打印的 YAML 语法、大小或锚点错误；若本就要部分输出则传 `--allow-partial`。

<a id="ci-audit-internal"></a>
### `CI_AUDIT_INTERNAL`
**含义**。发生意外的内部错误；已脱敏的栈跟踪保存在 `$GSTACK_STATE_ROOT/projects/<slug>/ci-audit/error-*.log`（退出码 70）。**修法**。查看 stderr 上的脱敏跟踪日志路径；可复现就上报。

## 移植与迁移 CLI（`gstack-port`）

<a id="port-slice-missing-parity"></a>
### `PORT_SLICE_MISSING_PARITY` (exit 1)

**含义**。某个移植切片缺少所需的 CI 运行 parity 测试覆盖，或跳过了必需的 parity 文件/臂。（副作用：
`none`，恢复方式：`fix_code`，最大重试：0。）

**修法**。在每个配置的臂上补齐或运行所列的必需 parity 测试文件，然后重跑 gstack-port。

<a id="port-slice-oversized"></a>
### `PORT_SLICE_OVERSIZED` (exit 1)

**含义**。排除测试、fixture 与锁文件 glob 之后，某个移植切片超过了 cap_source_lines。（副作用：`none`，
恢复方式：`fix_code`，最大重试：0。）

**修法**。把超限单元拆成不高于 cap_source_lines 的更小可评审切片，重跑。

<a id="port-slice-strict-mixed"></a>
### `PORT_SLICE_STRICT_MIXED` (exit 1)

**含义**。某个移植切片把严格路径（共享代码、锁文件、CI 工作流、迁移或严格成员）与非严格移植源文件混在
一起。（副作用：`none`，恢复方式：`fix_code`，最大重试：0。）

**修法**。把严格路径的改动移进它自己的专属切片 PR，重跑 check-slice。

<a id="port-slice-scc-oversized"></a>
### `PORT_SLICE_SCC_OVERSIZED` (exit 1)

**含义**。某个强连通依赖环超过了 cap_source_lines，无法装进一个切片。（副作用：`none`，恢复方式：
`fix_code`，最大重试：0。）

**修法**。先在建议的 cycle_break 边处用一个薄接口切片打断依赖环，再重跑 plan。

<a id="port-slice-verify-failed"></a>
### `PORT_SLICE_VERIFY_FAILED` (exit 1)

**含义**。plan --verify 找不到一个能让每个切片在源行上限内通过 verify_cmd 与 smoke_cmd 的顺序。
（副作用：`none`，恢复方式：`fix_code`，最大重试：0。）

**修法**。阅读所列条目与诊断，然后进一步拆分点名的文件，或加一条 plan_hints（co_land 或 land_after）
再重跑 plan --verify；上限绝不提高。

<a id="port-status-warn"></a>
### `PORT_STATUS_WARN` (exit 1)

**含义**。port status 在 --strict-warnings 之下报告了警告（缺口阈值、打开切片上限、过期引用或未知
打开数）。（副作用：`none`，恢复方式：`fix_code`，最大重试：0。）

**修法**。落地打开的切片、刷新远端引用，或解决所列警告，再开新的主干工作。

<a id="port-sync-overdue"></a>
### `PORT_SYNC_OVERDUE` (exit 1)

**含义**。base 到主干的同步滞后超过 limits.sync_hours，而 base 还有未合并提交。（副作用：`none`，
恢复方式：`retry_after_sync`，最大重试：1。）

**修法**。先跑 gstack-port sync --dry-run 预览冲突，把主干与 base 同步后再继续移植工作。

<a id="port-sync-conflicts"></a>
### `PORT_SYNC_CONFLICTS` (exit 1)

**含义**。检出之外的 base 到主干合并产生了按风险层排序的冲突。（副作用：`none`，恢复方式：
`fix_code`，最大重试：0。）

**修法**。从 Tier 1（共享路径）开始解决所列冲突，或在干净的主干检出上带 --materialize-conflicts 重跑。

<a id="port-sync-raced"></a>
### `PORT_SYNC_RACED` (exit 1)

**含义**。在 compare-and-swap 引用更新完成之前，目标主干引用被并发移动。（副作用：`none`，恢复方式：
`retry_after_sync`，最大重试：2。）

**修法**。抓取更新后的主干引用，针对最新提交重跑 gstack-port sync。

<a id="port-multi-merge-base"></a>
### `PORT_MULTI_MERGE_BASE` (exit 1)

**含义**。交叉合并历史使主干与 base 之间产生了多个合并基点。（副作用：`none`，恢复方式：
`ask_human`，最大重试：0。）

**修法**。人工审计所列合并基点提交、理顺历史，再运行自动同步。

<a id="port-parity-failed"></a>
### `PORT_PARITY_FAILED` (exit 1)

**含义**。parity 验证在一个或多个配置的臂或测试文件上失败。（副作用：`none`，恢复方式：`fix_code`，
最大重试：0。）

**修法**。检查已脱敏的 parity diff 或测试失败输出，修好分歧，重跑验证。

<a id="port-audit-survivors"></a>
### `PORT_AUDIT_SURVIVORS` (exit 1)

**含义**。一个或多个可达的注入变异体在 parity 套件中存活。（副作用：`state_root_only`，恢复方式：
`fix_code`，最大重试：0。）

**修法**。补上能抓住每个存活变异体 ID 的 parity 断言，重跑 gstack-port audit。

<a id="port-gap-regression"></a>
### `PORT_GAP_REGRESSION` (exit 1)

**含义**。base 分支的某次改动引入了签入基线未覆盖的新拒绝调用。（副作用：`none`，恢复方式：
`fix_code`，最大重试：0。）

**修法**。移植新增的调用，或按配置的接受策略更新基线。

<a id="port-gap-baseline-weakened"></a>
### `PORT_GAP_BASELINE_WEAKENED` (exit 1)

**含义**。某次改动削弱了签入的拒绝调用基线：抬高了计数或加了未接受的已知缺口行。（副作用：`none`，
恢复方式：`fix_code`，最大重试：0。）

**修法**。恢复基线计数，或移植该调用，让能力缺口只棘轮式下降。

<a id="port-base-stale"></a>
### `PORT_BASE_STALE` (exit 1)

**含义**。候选或 `--onto` 提交落后活着的 base 分支超过 `limits.max_base_behind`。（副作用：`none`，
恢复方式：`retry_after_sync`，最大重试：1。）

**修法**。抓取并合并或 rebase 到最新 base 提交（`behind=0`），然后重跑 gstack-port。

<a id="port-slice-blob-revert"></a>
### `PORT_SLICE_BLOB_REVERT` (exit 1)

**含义**。某切片把一个已修改文件回退到已被取代的 base blob、从未同步的主干覆盖并发的 base 编辑，或
删除了 base 上改过的文件。（副作用：`none`，恢复方式：`fix_code`，最大重试：0。）

**修法**。对着活的 base 用 `gstack-port cut`（三方合并）重切；有意回退则加 `Port-Revert-Reason`
trailer（CI 里加维护者批准标签）。

<a id="port-slice-unexplained-delete"></a>
### `PORT_SLICE_UNEXPLAINED_DELETE` (exit 1)

**含义**。某切片在没有精确路径 `Port-Delete-Reason` 提交 trailer 的情况下删除、改名出覆盖范围或用
符号链接替换了测试或守卫文件（或删除了未列入计划的路径）。（副作用：`none`，恢复方式：`fix_code`，
最大重试：0。）

**修法**。恢复被删的测试或守卫文件，或在
`Port-Delete-Reason: <path> -- <reason>` 提交 trailer 里写明确切的仓库相对路径。

<a id="port-cut-conflict"></a>
### `PORT_CUT_CONFLICT` (exit 1)

**含义**。把切片以树级三方方式集成到活的 base 上产生了合并冲突。（副作用：`none`，恢复方式：
`fix_code`，最大重试：0。）

**修法**。经 `gstack-port sync` 把主干与活的 base 同步，必要时刷新计划，重跑 `gstack-port cut`。

<a id="port-cut-predecessor-unlanded"></a>
### `PORT_CUT_PREDECESSOR_UNLANDED` (exit 1)

**含义**。一个或多个前置切片或更早的 `file_parts` 尚未落到目标 base。（副作用：`none`，恢复方式：
`retry_after_sync`，最大重试：0。）

**修法**。先把所列前置切片落到 base，或传 `--onto <predecessor-branch>` 做叠放的本地切割。

<a id="port-gap-baseline-stale"></a>
### `PORT_GAP_BASELINE_STALE` (exit 1)

**含义**。签入的拒绝调用基线所列行的计数超过当前代码库。（副作用：`none`，恢复方式：`fix_code`，
最大重试：0。）

**修法**。把过期的基线行棘轮下调，与已减少的拒绝调用计数对齐。

<a id="port-usage"></a>
### `PORT_USAGE` (exit 2)

**含义**。CLI 参数无效、flag 不兼容，或 --base 与 config.base_branch 冲突。（副作用：`none`，恢复
方式：`fix_input`，最大重试：0。）

**修法**。跑 gstack-port --help 核对 flag；有意指向不同 base ref 时传 --override-base。

<a id="port-command-unavailable"></a>
### `PORT_COMMAND_UNAVAILABLE` (exit 2)

**含义**。这个 gstack-port 子命令在本发布中尚未提供。（副作用：`none`，恢复方式：`rerun_upgrade`，
最大重试：0。）

**修法**。跑 gstack-port --help 看本发布提供的命令，或运行 /gstack-upgrade。

<a id="port-config-invalid"></a>
### `PORT_CONFIG_INVALID` (exit 2)

**含义**。.gstack/port.json 或被引用的目录未通过严格 schema 校验。（副作用：`none`，恢复方式：
`fix_input`，最大重试：0。）

**修法**。修好报告的 JSON 指针字段，或跑 gstack-port init-config --detect 生成合法的
schema_version 1 配置。

<a id="port-base-ref-missing"></a>
### `PORT_BASE_REF_MISSING` (exit 2)

**含义**。所需的 base 或主干 git ref 在本地解析不了。（副作用：`none`，恢复方式：`fix_input`，最大
重试：1。）

**修法**。抓取 base 与主干分支（git fetch --no-tags origin <base> <trunk>），或显式传
--base <ref>。

<a id="port-shallow-clone"></a>
### `PORT_SHALLOW_CLONE` (exit 2)

**含义**。仓库是浅克隆或带 promisor 远端的部分克隆，无法证明合并基点或完整历史。（副作用：`none`，
恢复方式：`fix_input`，最大重试：1。）

**修法**。先抓取完整历史（git fetch --unshallow，或 fetch-depth: 0 的 actions/checkout）再重跑。

<a id="port-git-too-old"></a>
### `PORT_GIT_TOO_OLD` (exit 2)

**含义**。本机 git 版本低于检出外 merge-tree 操作所需。（副作用：`none`，恢复方式：`fix_input`，
最大重试：0。）

**修法**。把本机 git 升到 2.38 或更新，重跑 gstack-port。

<a id="port-git-identity-missing"></a>
### `PORT_GIT_IDENTITY_MISSING` (exit 2)

**含义**。未配置 git 提交者身份（GIT_COMMITTER_IDENT），无法创建同步提交。（副作用：`none`，恢复
方式：`fix_input`，最大重试：0。）

**修法**。配置 git user.name 与 user.email（或 GIT_COMMITTER_NAME/GIT_COMMITTER_EMAIL）再重跑 sync。

<a id="port-dirty-worktree"></a>
### `PORT_DIRTY_WORKTREE` (exit 2)

**含义**。需要干净工作树的场合，检出有未提交或未跟踪的更改。（副作用：`none`，恢复方式：
`fix_input`，最大重试：0。）

**修法**。提交、stash 或丢弃本地更改，再带 --materialize-conflicts 重跑。

<a id="port-trunk-checked-out"></a>
### `PORT_TRUNK_CHECKED_OUT` (exit 2)

**含义**。拒绝更新主干分支引用，因为它当前在某个 worktree 中被检出。（副作用：`none`，恢复方式：
`fix_input`，最大重试：0。）

**修法**。用 git merge --ff-only <candidate_sha> 显式快进那个检出，或先把它切离主干分支。

<a id="port-unsafe-path"></a>
### `PORT_UNSAFE_PATH` (exit 2)

**含义**。某个配置或请求的路径越出仓库/状态根，或穿过符号链接。（副作用：`none`，恢复方式：
`fix_input`，最大重试：0。）

**修法**。用不带父级穿越或符号链接的仓库相对路径，重跑 gstack-port。

<a id="port-unsafe-ci-event"></a>
### `PORT_UNSAFE_CI_EVENT` (exit 2)

**含义**。拒绝在高权限 CI 事件（pull_request_target 或 workflow_run）下执行候选代码适配器命令。
（副作用：`none`，恢复方式：`fix_input`，最大重试：0。）

**修法**。把候选代码运行器（check-slice --run-parity、sync、audit）移到只读权限的非特权
pull_request 作业。

<a id="port-untrusted-receipt"></a>
### `PORT_UNTRUSTED_RECEIPT` (exit 2)

**含义**。拒绝了一个切片 parity 回执：它被跟踪在候选提交内，或未通过树 OID 绑定。（副作用：`none`，
恢复方式：`fix_input`，最大重试：0。）

**修法**。经 check-slice --run-parity 在 $GSTACK_STATE_ROOT 下生成回执，不要把回执提交进 PR 树。

<a id="port-audit-resume-mismatch"></a>
### `PORT_AUDIT_RESUME_MISMATCH` (exit 2)

**含义**。要续跑的审计日志与当前树 OID、配置哈希、目录哈希或变异体 ID 集不匹配。（副作用：`none`，
恢复方式：`fix_input`，最大重试：0。）

**修法**。不带 --resume 开始一次全新的 gstack-port audit，或传与输入完全一致的 --resume <run_id>。

<a id="port-tolerance-wildcard"></a>
### `PORT_TOLERANCE_WILDCARD` (exit 2)

**含义**。parity 容差不得使用全局通配符或重叠的字段规则。（副作用：`none`，恢复方式：`fix_input`，
最大重试：0。）

**修法**。把每条 parity 容差限定到明确的用例文件与互不重叠的 JSON 字段路径。

<a id="port-commands-disabled"></a>
### `PORT_COMMANDS_DISABLED` (exit 3)

**含义**。仓库适配器命令默认禁用，需要显式选择加入。（副作用：`none`，恢复方式：`ask_human`，最大
重试：0。）

**修法**。审阅将执行的确切 argv 元组之后，先征得用户同意再带 --allow-repo-commands 重跑。

<a id="port-sync-locked"></a>
### `PORT_SYNC_LOCKED` (exit 3)

**含义**。另一个 gstack-port sync 进程当前持有每主干锁。（副作用：`none`，恢复方式：
`retry_after_lock`，最大重试：2。）

**修法**。等活动中的 sync 进程结束再重跑 gstack-port sync。

<a id="port-sync-push-rejected"></a>
### `PORT_SYNC_PUSH_REJECTED` (exit 3)

**含义**。把已验证的候选提交快进推送到远端主干分支被拒绝。（副作用：`none`，恢复方式：
`retry_after_sync`，最大重试：2。）

**修法**。抓取远端主干分支并重跑 gstack-port sync，让候选包含远端最新提交。

<a id="port-adapter-failed"></a>
### `PORT_ADAPTER_FAILED` (exit 3)

**含义**。某个配置的适配器命令（setup_cmd、build_cmd、deps_cmd、gap_cmd 或 mutants_cmd）以非零退出。
（副作用：`local_worktree_only`，恢复方式：`fix_code`，最大重试：1。）

**修法**。检查已脱敏的适配器输出，修好命令或环境前提，重跑。

<a id="port-adapter-timeout"></a>
### `PORT_ADAPTER_TIMEOUT` (exit 3)

**含义**。某适配器命令超过超时，其进程组被终止。（副作用：`local_worktree_only`，恢复方式：
`fix_input`，最大重试：1。）

**修法**。优化适配器命令，或调高 .gstack/port.json 的 commands.timeout_ms 再重跑。

<a id="port-audit-baseline-failed"></a>
### `PORT_AUDIT_BASELINE_FAILED` (exit 3)

**含义**。未修改的基线在任何变异体注入之前就没过 setup、build 或 parity 测试。（副作用：
`state_root_only`，恢复方式：`fix_code`，最大重试：0。）

**修法**。先让基线 parity 套件在所报臂与文件上通过，再跑 gstack-port audit。

<a id="port-base-fetch-failed"></a>
### `PORT_BASE_FETCH_FAILED` (exit 3)

**含义**。在评估或切割切片之前，抓取配置的远端 base 分支失败。（副作用：`none`，恢复方式：
`retry_after_sync`，最大重试：1。）

**修法**。核实远端连通性与分支名，重跑 gstack-port（离线时本地可传 `--no-fetch`）。

<a id="port-parity-harness-failed"></a>
### `PORT_PARITY_HARNESS_FAILED` (exit 3)

**含义**。parity 运行器框架崩溃，或在比较产品字节之前未能发出合法信封。（副作用：`none`，恢复方式：
`fix_code`，最大重试：1。）

**修法**。修好 parity 运行器调用或产物目录设置，重跑。

<a id="port-audit-incomplete"></a>
### `PORT_AUDIT_INCOMPLETE` (exit 4)

**含义**。变异审计覆盖不完整：过期、无法构建、超时或零可达的变异体。（副作用：`state_root_only`，
恢复方式：`fix_code`，最大重试：0。）

**修法**。更新过期或无法构建的变异体定义，让每个预期变异体 ID 都干净执行并对账。

<a id="port-adapter-output-cap"></a>
### `PORT_ADAPTER_OUTPUT_CAP` (exit 4)

**含义**。适配器 stdout 或 stderr 超过 commands.max_output_bytes，输出被终止并扣留。（副作用：
`none`，恢复方式：`fix_input`，最大重试：0。）

**修法**。降低适配器日志详细度，或调高 commands.max_output_bytes（或传最高 128 MiB 的
--max-output-bytes），重跑。

<a id="port-slice-uncountable-source"></a>
### `PORT_SLICE_UNCOUNTABLE_SOURCE` (exit 4)

**含义**。port_paths 或 shared_paths 下的字节级二进制文件无法按行计数以执行切片上限。（副作用：
`none`，恢复方式：`fix_input`，最大重试：0。）

**修法**。把 UTF-16/二进制源码转成 UTF-8 文本，或把有意的二进制资产明确归类到 paths.fixture_globs
或 paths.binary_source_allow_globs 下。

<a id="port-internal"></a>
### `PORT_INTERNAL` (exit 70)

**含义**。gstack-port 遇到意外的内部错误，并在状态根下写了已脱敏的跟踪日志。（副作用：
`state_root_only`，恢复方式：`inspect_trace`，最大重试：0。）

**修法**。查看打印到 stderr 的脱敏错误跟踪定位；可复现就提 bug 报告。

## 卸载

### `gstack-uninstall: refusing to delete <folder>: <checkout> has uncommitted changes` (or `has commits no remote-tracking branch contains`, `registers the locked worktree <path>`)

`gstack-uninstall` 会先检查它准备删除的每个文件夹（各宿主的 gstack 安装、全局与项目级、gstack 生成的 Claude 每技能文件夹，以及 `~/.gstack`），再动手删除。其中一个里面的 git checkout 持有无处可寻的工作，于是卸载以退出码 2 停止，什么都没删。变体 `is a git checkout git cannot read`、`has a status git cannot read`、`has a history git cannot read` 与 `has worktrees git cannot list (gstack-uninstall needs git 2.36 or later)` 表示 git 无法证明该 checkout 可以安全删除；最后一种请把 git 升级到 2.36 或更新。

修法：提交并推送该 checkout 的工作，或把 checkout 挪出 `<folder>`。想让锁定的 worktree 一起走就用 `git worktree unlock <path>` 解锁。然后重跑 `gstack-uninstall`。当前仓库 `.gstack-worktrees/` 下的 checkout 有自己的检查，`--force-worktrees` 可放宽；这一条没有覆盖开关。[docs/uninstall.md](/uninstall/#option-1-run-the-uninstall-script)

### `gstack-uninstall: refusing to delete <folder>: it holds <path>, which this uninstall keeps`

`<folder>` 是卸载本要删除的文件夹（一个 gstack 安装，或当前仓库的 `.gstack/` 或 `.gstack-worktrees/`），而 `<path>` 是本次运行承诺保留的状态：带 `--keep-state` 时是 `~/.gstack`、你的状态根，或当前仓库的 `.gstack/` 或 `.gstack-worktrees/`；不带时是 `GSTACK_STATE_ROOT`、`GSTACK_HOME`、`GSTACK_STATE_DIR` 或 `CLAUDE_PLUGIN_DATA` 选定的状态根，此时该行以 `(selected by <VAR>)` 结尾。常见原因是在 gstack checkout 自身内部运行 `gstack-uninstall --keep-state`，或状态根被挪进了仓库的 `.gstack/` 或 `.gstack-worktrees/`。

修法：带 `--keep-state` 重跑；在 `<folder>` 之外运行 `gstack-uninstall`（例如 `cd ~ && ~/.claude/skills/gstack/bin/gstack-uninstall --keep-state`）；或先把 `<path>` 挪出 `<folder>`。[docs/uninstall.md](/uninstall/#option-1-run-the-uninstall-script)

---

## 已迁移的 crew 与自动化锚点

编队（crew）、预门禁、发布队列、回执、token 预算、无人值守产物与现场波次的排查小节已迁移到
[crew/docs/troubleshooting.md](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md)。
这些兼容锚点把旧版 gstack 安装与保存的日志重定向到编队指南里对应的小节。

<!-- gstack:moved-crew-anchors:start -->
<a id="amendment-not-settleable"></a>[`amendment-not-settleable`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#amendment-not-settleable) · <a id="amendment-unknown"></a>[`amendment-unknown`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#amendment-unknown) · <a id="answer-by-required"></a>[`answer-by-required`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#answer-by-required) · <a id="approval-citation-missing"></a>[`approval-citation-missing`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#approval-citation-missing) · <a id="approval-class-found"></a>[`approval-class-found`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#approval-class-found) · <a id="approval-classes-invalid"></a>[`approval-classes-invalid`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#approval-classes-invalid)

<a id="approval-diff-unreadable"></a>[`approval-diff-unreadable`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#approval-diff-unreadable) · <a id="approval-import-unanswered"></a>[`approval-import-unanswered`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#approval-import-unanswered) · <a id="approval-record-invalid"></a>[`approval-record-invalid`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#approval-record-invalid) · <a id="approval-record-no-branch"></a>[`approval-record-no-branch`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#approval-record-no-branch) · <a id="approval-record-secret"></a>[`approval-record-secret`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#approval-record-secret) · <a id="approval-record-unavailable"></a>[`approval-record-unavailable`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#approval-record-unavailable)

<a id="approval-record-write-failed"></a>[`approval-record-write-failed`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#approval-record-write-failed) · <a id="approval-ruling-run-open"></a>[`approval-ruling-run-open`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#approval-ruling-run-open) · <a id="approval-source-unavailable"></a>[`approval-source-unavailable`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#approval-source-unavailable) · <a id="archive-gh-read-failed"></a>[`archive-gh-read-failed`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#archive-gh-read-failed) · <a id="archive-policy-unreadable"></a>[`archive-policy-unreadable`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#archive-policy-unreadable) · <a id="archive-pr-not-merged"></a>[`archive-pr-not-merged`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#archive-pr-not-merged)

<a id="archive-pr-state-unknown"></a>[`archive-pr-state-unknown`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#archive-pr-state-unknown) · <a id="archive-reads-stale"></a>[`archive-reads-stale`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#archive-reads-stale) · <a id="archive-reads-unparsed"></a>[`archive-reads-unparsed`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#archive-reads-unparsed) · <a id="archive-thread-mismatch"></a>[`archive-thread-mismatch`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#archive-thread-mismatch) · <a id="arg-limit"></a>[`arg-limit`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#arg-limit) · <a id="artifact-count-mismatch"></a>[`artifact-count-mismatch`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#artifact-count-mismatch)

<a id="artifact-dangling-ref"></a>[`artifact-dangling-ref`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#artifact-dangling-ref) · <a id="artifact-dependency-cycle"></a>[`artifact-dependency-cycle`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#artifact-dependency-cycle) · <a id="artifact-duplicate-id"></a>[`artifact-duplicate-id`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#artifact-duplicate-id) · <a id="artifact-gate-unsettled"></a>[`artifact-gate-unsettled`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#artifact-gate-unsettled) · <a id="artifact-guard-line-missing"></a>[`artifact-guard-line-missing`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#artifact-guard-line-missing) · <a id="artifact-invalid-json"></a>[`artifact-invalid-json`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#artifact-invalid-json)

<a id="artifact-journal-mismatch"></a>[`artifact-journal-mismatch`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#artifact-journal-mismatch) · <a id="artifact-machine-path"></a>[`artifact-machine-path`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#artifact-machine-path) · <a id="artifact-malformed-jsonl"></a>[`artifact-malformed-jsonl`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#artifact-malformed-jsonl) · <a id="artifact-missing"></a>[`artifact-missing`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#artifact-missing) · <a id="artifact-not-autoplan-run"></a>[`artifact-not-autoplan-run`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#artifact-not-autoplan-run) · <a id="artifact-owner-words"></a>[`artifact-owner-words`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#artifact-owner-words)

<a id="artifact-path-escape"></a>[`artifact-path-escape`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#artifact-path-escape) · <a id="artifact-public-target-exists"></a>[`artifact-public-target-exists`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#artifact-public-target-exists) · <a id="artifact-reviewer-missing"></a>[`artifact-reviewer-missing`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#artifact-reviewer-missing) · <a id="artifact-run-interrupted"></a>[`artifact-run-interrupted`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#artifact-run-interrupted) · <a id="artifact-schema"></a>[`artifact-schema`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#artifact-schema) · <a id="artifact-stale"></a>[`artifact-stale`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#artifact-stale)

<a id="artifact-unbound-id"></a>[`artifact-unbound-id`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#artifact-unbound-id) · <a id="artifact-unsupported-version"></a>[`artifact-unsupported-version`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#artifact-unsupported-version) · <a id="attempt-mismatch"></a>[`attempt-mismatch`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#attempt-mismatch) · <a id="auq-substance-panel"></a>[`auq-substance-panel`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#auq-substance-panel) · <a id="backstop-freeze-stands"></a>[`backstop-freeze-stands`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#backstop-freeze-stands) · <a id="backstop-red-frozen"></a>[`backstop-red-frozen`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#backstop-red-frozen)

<a id="banned-term-found"></a>[`banned-term-found`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#banned-term-found) · <a id="banned-terms-invalid"></a>[`banned-terms-invalid`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#banned-terms-invalid) · <a id="base-contains-head"></a>[`base-contains-head`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#base-contains-head) · <a id="base-red-pause-expired"></a>[`base-red-pause-expired`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#base-red-pause-expired) · <a id="base-red-repro-error"></a>[`base-red-repro-error`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#base-red-repro-error) · <a id="base-red-unconfigured"></a>[`base-red-unconfigured`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#base-red-unconfigured)

<a id="base-red-unnamed"></a>[`base-red-unnamed`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#base-red-unnamed) · <a id="base-red-wait-timeout"></a>[`base-red-wait-timeout`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#base-red-wait-timeout) · <a id="brief-input-missing"></a>[`brief-input-missing`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#brief-input-missing) · <a id="budget-cap-reached"></a>[`budget-cap-reached`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#budget-cap-reached) · <a id="budget-check-skipped"></a>[`budget-check-skipped`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#budget-check-skipped) · <a id="budget-ledger-invalid"></a>[`budget-ledger-invalid`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#budget-ledger-invalid)

<a id="budget-meter-unavailable"></a>[`budget-meter-unavailable`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#budget-meter-unavailable) · <a id="budget-reading-missing"></a>[`budget-reading-missing`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#budget-reading-missing) · <a id="budget-reading-rejected"></a>[`budget-reading-rejected`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#budget-reading-rejected) · <a id="captain-brief-incomplete"></a>[`captain-brief-incomplete`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#captain-brief-incomplete) · <a id="captain-brief-will-reopen"></a>[`captain-brief-will-reopen`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#captain-brief-will-reopen) · <a id="cause-provider-stall"></a>[`cause-provider-stall`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#cause-provider-stall)

<a id="ceo-only-after-init"></a>[`ceo-only-after-init`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#ceo-only-after-init) · <a id="ceo-only-conflict"></a>[`ceo-only-conflict`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#ceo-only-conflict) · <a id="ceo-only-no-gate"></a>[`ceo-only-no-gate`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#ceo-only-no-gate) · <a id="changelog-duplicate-heading"></a>[`changelog-duplicate-heading`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#changelog-duplicate-heading) · <a id="changelog-fragment-invalid"></a>[`changelog-fragment-invalid`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#changelog-fragment-invalid) · <a id="changelog-section-missing"></a>[`changelog-section-missing`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#changelog-section-missing)

<a id="changelog-top-mismatch"></a>[`changelog-top-mismatch`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#changelog-top-mismatch) · <a id="checkpoint-invalid"></a>[`checkpoint-invalid`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#checkpoint-invalid) · <a id="checkpoint-overlap"></a>[`checkpoint-overlap`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#checkpoint-overlap) · <a id="checkpoint-target-exists"></a>[`checkpoint-target-exists`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#checkpoint-target-exists) · <a id="choice-id-mismatch"></a>[`choice-id-mismatch`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#choice-id-mismatch) · <a id="choice-page-leak"></a>[`choice-page-leak`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#choice-page-leak)

<a id="ci-carry-rerun-malformed"></a>[`ci-carry-rerun-malformed`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#ci-carry-rerun-malformed) · <a id="ci-carry-tree-log-unbound"></a>[`ci-carry-tree-log-unbound`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#ci-carry-tree-log-unbound) · <a id="ci-superseded"></a>[`ci-superseded`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#ci-superseded) · <a id="collect-same-family"></a>[`collect-same-family`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#collect-same-family) · <a id="consensus-missing"></a>[`consensus-missing`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#consensus-missing) · <a id="contributor-source-unavailable"></a>[`contributor-source-unavailable`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#contributor-source-unavailable)

<a id="cost-unknown"></a>[`cost-unknown`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#cost-unknown) · <a id="decision-trail-start-required"></a>[`decision-trail-start-required`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#decision-trail-start-required) · <a id="detector-corpora-stale"></a>[`detector-corpora-stale`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#detector-corpora-stale) · <a id="docs-audit-blocked"></a>[`docs-audit-blocked`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#docs-audit-blocked) · <a id="docs-result-invalid"></a>[`docs-result-invalid`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#docs-result-invalid) · <a id="docs-run-folder-missing"></a>[`docs-run-folder-missing`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#docs-run-folder-missing)

<a id="draft-direction-unresolved"></a>[`draft-direction-unresolved`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#draft-direction-unresolved) · <a id="eval-arm-duplicate"></a>[`eval-arm-duplicate`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#eval-arm-duplicate) · <a id="eval-arms-unresolved"></a>[`eval-arms-unresolved`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#eval-arms-unresolved) · <a id="eval-budget-exhausted"></a>[`eval-budget-exhausted`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#eval-budget-exhausted) · <a id="eval-dry-run-failed"></a>[`eval-dry-run-failed`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#eval-dry-run-failed) · <a id="eval-gate-over-cap"></a>[`eval-gate-over-cap`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#eval-gate-over-cap)

<a id="eval-gate-unpriced"></a>[`eval-gate-unpriced`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#eval-gate-unpriced) · <a id="eval-judge-unchecked"></a>[`eval-judge-unchecked`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#eval-judge-unchecked) · <a id="eval-model-denied"></a>[`eval-model-denied`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#eval-model-denied) · <a id="eval-model-generation-unresolved"></a>[`eval-model-generation-unresolved`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#eval-model-generation-unresolved) · <a id="eval-model-old-generation"></a>[`eval-model-old-generation`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#eval-model-old-generation) · <a id="eval-models-invalid"></a>[`eval-models-invalid`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#eval-models-invalid)

<a id="eval-plan-stale"></a>[`eval-plan-stale`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#eval-plan-stale) · <a id="eval-price-missing"></a>[`eval-price-missing`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#eval-price-missing) · <a id="eval-quick-look-no-number"></a>[`eval-quick-look-no-number`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#eval-quick-look-no-number) · <a id="eval-report-no-answer-only"></a>[`eval-report-no-answer-only`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#eval-report-no-answer-only) · <a id="eval-report-no-gstack-row"></a>[`eval-report-no-gstack-row`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#eval-report-no-gstack-row) · <a id="eval-report-third-model-unnamed"></a>[`eval-report-third-model-unnamed`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#eval-report-third-model-unnamed)

<a id="eval-aa-failed"></a>[`eval-aa-failed`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#eval-aa-failed) · <a id="eval-aa-inconclusive"></a>[`eval-aa-inconclusive`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#eval-aa-inconclusive) · <a id="eval-grader-lock-invalid"></a>[`eval-grader-lock-invalid`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#eval-grader-lock-invalid) · <a id="eval-grader-tampered"></a>[`eval-grader-tampered`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#eval-grader-tampered) · <a id="eval-report-unplanted-zero"></a>[`eval-report-unplanted-zero`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#eval-report-unplanted-zero) · <a id="eval-selftest-failed"></a>[`eval-selftest-failed`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#eval-selftest-failed) · <a id="eval-selftest-inconclusive"></a>[`eval-selftest-inconclusive`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#eval-selftest-inconclusive) · <a id="eval-stage0-unproven"></a>[`eval-stage0-unproven`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#eval-stage0-unproven) · <a id="evidence-bundle-invalid"></a>[`evidence-bundle-invalid`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#evidence-bundle-invalid) · <a id="evidence-identity-unknown"></a>[`evidence-identity-unknown`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#evidence-identity-unknown) · <a id="evidence-too-large"></a>[`evidence-too-large`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#evidence-too-large) · <a id="evidence-unverified"></a>[`evidence-unverified`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#evidence-unverified)

<a id="execution-unknown"></a>[`execution-unknown`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#execution-unknown) · <a id="failure-cause-newer"></a>[`failure-cause-newer`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#failure-cause-newer) · <a id="fetch-rerun-blocked"></a>[`fetch-rerun-blocked`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#fetch-rerun-blocked) · <a id="fetch-rerun-spent"></a>[`fetch-rerun-spent`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#fetch-rerun-spent) · <a id="fetch-violation"></a>[`fetch-violation`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#fetch-violation) · <a id="first-use-no-private-drive"></a>[`first-use-no-private-drive`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#first-use-no-private-drive)

<a id="first-use-plan-unready"></a>[`first-use-plan-unready`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#first-use-plan-unready) · <a id="first-use-play-spec-incomplete"></a>[`first-use-play-spec-incomplete`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#first-use-play-spec-incomplete) · <a id="first-use-record-invalid"></a>[`first-use-record-invalid`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#first-use-record-invalid) · <a id="first-use-refused"></a>[`first-use-refused`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#first-use-refused) · <a id="first-use-same-family"></a>[`first-use-same-family`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#first-use-same-family) · <a id="fix-check-open"></a>[`fix-check-open`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#fix-check-open)

<a id="gate-ahead-attempt-invalid"></a>[`gate-ahead-attempt-invalid`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#gate-ahead-attempt-invalid) · <a id="gate-finding-open-unattended"></a>[`gate-finding-open-unattended`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#gate-finding-open-unattended) · <a id="gate-owner-reply-mismatch"></a>[`gate-owner-reply-mismatch`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#gate-owner-reply-mismatch) · <a id="gate-rec-stale"></a>[`gate-rec-stale`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#gate-rec-stale) · <a id="gate-reply-unparsed"></a>[`gate-reply-unparsed`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#gate-reply-unparsed) · <a id="gate-reuse-not-eligible"></a>[`gate-reuse-not-eligible`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#gate-reuse-not-eligible)

<a id="gate-rev-stale"></a>[`gate-rev-stale`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#gate-rev-stale) · <a id="grant-spent"></a>[`grant-spent`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#grant-spent) · <a id="grant-unknown"></a>[`grant-unknown`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#grant-unknown) · <a id="gstack-version-changed"></a>[`gstack-version-changed`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#gstack-version-changed) · <a id="guard-enforced"></a>[`guard-enforced`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#guard-enforced) · <a id="guard-not-installed"></a>[`guard-not-installed`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#guard-not-installed)

<a id="handoff-pin-moved"></a>[`handoff-pin-moved`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#handoff-pin-moved) · <a id="headroom-alarm"></a>[`headroom-alarm`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#headroom-alarm) · <a id="history-policy-violation"></a>[`history-policy-violation`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#history-policy-violation) · <a id="history-read-failed"></a>[`history-read-failed`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#history-read-failed) · <a id="issue-links-missing"></a>[`issue-links-missing`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#issue-links-missing) · <a id="issue-lookup-failed"></a>[`issue-lookup-failed`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#issue-lookup-failed)

<a id="issue-unreadable"></a>[`issue-unreadable`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#issue-unreadable) · <a id="lane-conflict"></a>[`lane-conflict`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#lane-conflict) · <a id="lane-ref-unavailable"></a>[`lane-ref-unavailable`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#lane-ref-unavailable) · <a id="meter-scope-parent"></a>[`meter-scope-parent`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#meter-scope-parent) · <a id="migration-collision"></a>[`migration-collision`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#migration-collision) · <a id="model-family-conflict"></a>[`model-family-conflict`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#model-family-conflict)

<a id="office-hours-probe-refused"></a>[`office-hours-probe-refused`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#office-hours-probe-refused) · <a id="outside-runner-unavailable"></a>[`outside-runner-unavailable`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#outside-runner-unavailable) · <a id="outside-voice-record-withheld"></a>[`outside-voice-record-withheld`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#outside-voice-record-withheld) · <a id="overlay-wrong-answer"></a>[`overlay-wrong-answer`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#overlay-wrong-answer) · <a id="owner-reply-required"></a>[`owner-reply-required`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#owner-reply-required) · <a id="paid-case-several-owners"></a>[`paid-case-several-owners`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#paid-case-several-owners) · <a id="pass-rates-unknown-flag"></a>[`pass-rates-unknown-flag`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#pass-rates-unknown-flag) · <a id="phase-not-awaiting"></a>[`phase-not-awaiting`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#phase-not-awaiting) · <a id="plan-amend-pending"></a>[`plan-amend-pending`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#plan-amend-pending)

<a id="plan-exempt-unknown"></a>[`plan-exempt-unknown`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#plan-exempt-unknown) · <a id="plan-not-approved"></a>[`plan-not-approved`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#plan-not-approved) · <a id="plan-record-missing"></a>[`plan-record-missing`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#plan-record-missing) · <a id="plan-sections-invalid"></a>[`plan-sections-invalid`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#plan-sections-invalid) · <a id="plan-store-unavailable"></a>[`plan-store-unavailable`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#plan-store-unavailable) · <a id="plan-unresolved"></a>[`plan-unresolved`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#plan-unresolved)

<a id="policy-containment"></a>[`policy-containment`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#policy-containment) · <a id="policy-exists"></a>[`policy-exists`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#policy-exists) · <a id="policy-floor-above-stable"></a>[`policy-floor-above-stable`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#policy-floor-above-stable) · <a id="policy-gstack-too-old"></a>[`policy-gstack-too-old`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#policy-gstack-too-old) · <a id="policy-invalid"></a>[`policy-invalid`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#policy-invalid) · <a id="policy-source-unavailable"></a>[`policy-source-unavailable`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#policy-source-unavailable)

<a id="pr-round-cap"></a>[`pr-round-cap`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#pr-round-cap) · <a id="pr-shots-identical"></a>[`pr-shots-identical`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#pr-shots-identical) · <a id="pr-shots-input-not-found"></a>[`pr-shots-input-not-found`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#pr-shots-input-not-found) · <a id="pr-shots-input-refused"></a>[`pr-shots-input-refused`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#pr-shots-input-refused) · <a id="pr-shots-render-failed"></a>[`pr-shots-render-failed`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#pr-shots-render-failed) · <a id="pregate-config-invalid"></a>[`pregate-config-invalid`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#pregate-config-invalid)

<a id="pregate-environment"></a>[`pregate-environment`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#pregate-environment) · <a id="pregate-gstack-too-old"></a>[`pregate-gstack-too-old`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#pregate-gstack-too-old) · <a id="pregate-guard-failed"></a>[`pregate-guard-failed`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#pregate-guard-failed) · <a id="pregate-head-policy-loosens"></a>[`pregate-head-policy-loosens`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#pregate-head-policy-loosens) · <a id="pregate-incomplete"></a>[`pregate-incomplete`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#pregate-incomplete) · <a id="pregate-lane-failed"></a>[`pregate-lane-failed`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#pregate-lane-failed)

<a id="pregate-literals"></a>[`pregate-literals`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#pregate-literals) · <a id="pregate-no-lane"></a>[`pregate-no-lane`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#pregate-no-lane) · <a id="pregate-no-lane-own-policy"></a>[`pregate-no-lane-own-policy`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#pregate-no-lane-own-policy) · <a id="pregate-no-policy"></a>[`pregate-no-policy`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#pregate-no-policy) · <a id="pregate-pin-refused"></a>[`pregate-pin-refused`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#pregate-pin-refused) · <a id="pregate-receipt-invalid"></a>[`pregate-receipt-invalid`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#pregate-receipt-invalid)

<a id="pregate-remote-uncleared"></a>[`pregate-remote-uncleared`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#pregate-remote-uncleared) · <a id="pregate-secrets"></a>[`pregate-secrets`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#pregate-secrets) · <a id="pregate-stale"></a>[`pregate-stale`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#pregate-stale) · <a id="pregate-stalled"></a>[`pregate-stalled`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#pregate-stalled) · <a id="pregate-strays"></a>[`pregate-strays`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#pregate-strays) · <a id="pregate-time-limit-hit"></a>[`pregate-time-limit-hit`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#pregate-time-limit-hit)

<a id="pregate-diff-guard"></a>[`pregate-diff-guard`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#pregate-diff-guard) · <a id="pregate-timing-assertion"></a>[`pregate-timing-assertion`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#pregate-timing-assertion) · <a id="prereg-diagnostic-untested"></a>[`prereg-diagnostic-untested`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#prereg-diagnostic-untested) · <a id="prereg-incomplete"></a>[`prereg-incomplete`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#prereg-incomplete) · <a id="prereg-no-gstack-arm"></a>[`prereg-no-gstack-arm`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#prereg-no-gstack-arm) · <a id="preregistration-not-ancestor"></a>[`preregistration-not-ancestor`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#preregistration-not-ancestor) · <a id="push-git-failed"></a>[`push-git-failed`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#push-git-failed)

<a id="push-refused"></a>[`push-refused`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#push-refused) · <a id="push-rejected"></a>[`push-rejected`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#push-rejected) · <a id="queue-base-red-no-train"></a>[`queue-base-red-no-train`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-base-red-no-train) · <a id="queue-base-unfetched"></a>[`queue-base-unfetched`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-base-unfetched) · <a id="queue-gate-disposition"></a>[`queue-gate-disposition`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-gate-disposition) · <a id="queue-gate-missing"></a>[`queue-gate-missing`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-gate-missing)

<a id="queue-land-base-busy"></a>[`queue-land-base-busy`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-land-base-busy) · <a id="queue-land-checks"></a>[`queue-land-checks`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-land-checks) · <a id="queue-land-conflict"></a>[`queue-land-conflict`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-land-conflict) · <a id="queue-land-drift"></a>[`queue-land-drift`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-land-drift) · <a id="queue-land-locked"></a>[`queue-land-locked`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-land-locked) · <a id="queue-land-merged-checks"></a>[`queue-land-merged-checks`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-land-merged-checks)

<a id="queue-land-not-clean"></a>[`queue-land-not-clean`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-land-not-clean) · <a id="queue-land-pin-moved"></a>[`queue-land-pin-moved`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-land-pin-moved) · <a id="queue-land-stamped"></a>[`queue-land-stamped`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-land-stamped) · <a id="queue-land-unverified"></a>[`queue-land-unverified`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-land-unverified) · <a id="queue-not-ready"></a>[`queue-not-ready`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-not-ready) · <a id="queue-plan-mismatch"></a>[`queue-plan-mismatch`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-plan-mismatch)

<a id="queue-post-merge-red"></a>[`queue-post-merge-red`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-post-merge-red) · <a id="queue-proof-missing"></a>[`queue-proof-missing`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-proof-missing) · <a id="queue-ready-note-unpushed"></a>[`queue-ready-note-unpushed`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-ready-note-unpushed) · <a id="queue-receipt-base-mismatch"></a>[`queue-receipt-base-mismatch`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-receipt-base-mismatch) · <a id="queue-receipt-conditional"></a>[`queue-receipt-conditional`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-receipt-conditional) · <a id="queue-receipt-depth-raised"></a>[`queue-receipt-depth-raised`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-receipt-depth-raised)

<a id="queue-receipt-exception-invalid"></a>[`queue-receipt-exception-invalid`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-receipt-exception-invalid) · <a id="queue-receipt-missing"></a>[`queue-receipt-missing`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-receipt-missing) · <a id="queue-receipt-stale"></a>[`queue-receipt-stale`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-receipt-stale) · <a id="queue-receipt-targeted-missing"></a>[`queue-receipt-targeted-missing`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-receipt-targeted-missing) · <a id="queue-screen-not-run"></a>[`queue-screen-not-run`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-screen-not-run) · <a id="queue-screen-red"></a>[`queue-screen-red`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-screen-red)

<a id="queue-screen-stale-ref"></a>[`queue-screen-stale-ref`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-screen-stale-ref) · <a id="queue-stale"></a>[`queue-stale`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-stale) · <a id="queue-stamp-not-stamp-only"></a>[`queue-stamp-not-stamp-only`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-stamp-not-stamp-only) · <a id="queue-train-base-red"></a>[`queue-train-base-red`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-train-base-red) · <a id="queue-train-bisect-capped"></a>[`queue-train-bisect-capped`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-train-bisect-capped) · <a id="queue-train-conflict"></a>[`queue-train-conflict`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-train-conflict)

<a id="queue-train-dispatch-unknown"></a>[`queue-train-dispatch-unknown`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-train-dispatch-unknown) · <a id="queue-train-doctor-findings"></a>[`queue-train-doctor-findings`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-train-doctor-findings) · <a id="queue-train-free-red"></a>[`queue-train-free-red`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-train-free-red) · <a id="queue-train-frozen"></a>[`queue-train-frozen`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-train-frozen) · <a id="queue-train-incomplete"></a>[`queue-train-incomplete`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-train-incomplete) · <a id="queue-train-init-refused"></a>[`queue-train-init-refused`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-train-init-refused)

<a id="queue-train-land-method"></a>[`queue-train-land-method`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-train-land-method) · <a id="queue-train-moved"></a>[`queue-train-moved`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-train-moved) · <a id="queue-train-off"></a>[`queue-train-off`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-train-off) · <a id="queue-train-pending"></a>[`queue-train-pending`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-train-pending) · <a id="queue-train-prefix-invalid"></a>[`queue-train-prefix-invalid`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-train-prefix-invalid) · <a id="queue-train-rebuild-refused"></a>[`queue-train-rebuild-refused`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-train-rebuild-refused)

<a id="queue-train-red"></a>[`queue-train-red`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-train-red) · <a id="queue-train-red-on-main"></a>[`queue-train-red-on-main`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-train-red-on-main) · <a id="queue-train-spend-cap"></a>[`queue-train-spend-cap`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-train-spend-cap) · <a id="queue-train-stack-red"></a>[`queue-train-stack-red`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-train-stack-red) · <a id="queue-train-stale"></a>[`queue-train-stale`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-train-stale) · <a id="queue-train-stamp-mismatch"></a>[`queue-train-stamp-mismatch`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-train-stamp-mismatch)

<a id="queue-train-tree-mismatch"></a>[`queue-train-tree-mismatch`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-train-tree-mismatch) · <a id="queue-train-unattributed"></a>[`queue-train-unattributed`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-train-unattributed) · <a id="queue-train-unstamped"></a>[`queue-train-unstamped`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-train-unstamped) · <a id="queue-train-untrusted"></a>[`queue-train-untrusted`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-train-untrusted) · <a id="queue-train-waiting"></a>[`queue-train-waiting`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-train-waiting) · <a id="queue-verify-mismatch"></a>[`queue-verify-mismatch`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-verify-mismatch)

<a id="queue-wave-conflict"></a>[`queue-wave-conflict`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-wave-conflict) · <a id="queue-wave-dependent"></a>[`queue-wave-dependent`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-wave-dependent) · <a id="queue-wave-duplicate"></a>[`queue-wave-duplicate`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-wave-duplicate) · <a id="queue-wave-moved"></a>[`queue-wave-moved`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-wave-moved) · <a id="queue-wave-not-merged"></a>[`queue-wave-not-merged`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-wave-not-merged) · <a id="queue-wave-size"></a>[`queue-wave-size`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-wave-size)

<a id="queue-wave-unknown"></a>[`queue-wave-unknown`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#queue-wave-unknown) · <a id="ready-screen-choice-required"></a>[`ready-screen-choice-required`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#ready-screen-choice-required) · <a id="reality-receipt-missing"></a>[`reality-receipt-missing`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#reality-receipt-missing) · <a id="reality-receipt-unresolved"></a>[`reality-receipt-unresolved`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#reality-receipt-unresolved) · <a id="reality-row-missing"></a>[`reality-row-missing`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#reality-row-missing) · <a id="receipt-abandoned-refused"></a>[`receipt-abandoned-refused`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#receipt-abandoned-refused)

<a id="receipt-blocker-open"></a>[`receipt-blocker-open`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#receipt-blocker-open) · <a id="receipt-carry-pregate-stale"></a>[`receipt-carry-pregate-stale`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#receipt-carry-pregate-stale) · <a id="receipt-carry-product-changed"></a>[`receipt-carry-product-changed`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#receipt-carry-product-changed) · <a id="receipt-carry-recheck"></a>[`receipt-carry-recheck`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#receipt-carry-recheck) · <a id="receipt-carry-refused"></a>[`receipt-carry-refused`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#receipt-carry-refused) · <a id="receipt-carry-scoped-review"></a>[`receipt-carry-scoped-review`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#receipt-carry-scoped-review)

<a id="receipt-carry-tree-mismatch"></a>[`receipt-carry-tree-mismatch`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#receipt-carry-tree-mismatch) · <a id="receipt-docs-audit-read"></a>[`receipt-docs-audit-read`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#receipt-docs-audit-read) · <a id="receipt-git-too-old"></a>[`receipt-git-too-old`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#receipt-git-too-old) · <a id="receipt-invalid"></a>[`receipt-invalid`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#receipt-invalid) · <a id="receipt-missing"></a>[`receipt-missing`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#receipt-missing) · <a id="receipt-prose-mismatch"></a>[`receipt-prose-mismatch`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#receipt-prose-mismatch)

<a id="receipt-public-repo"></a>[`receipt-public-repo`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#receipt-public-repo) · <a id="recover-api-unavailable"></a>[`recover-api-unavailable`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#recover-api-unavailable) · <a id="recover-decrypt-failed"></a>[`recover-decrypt-failed`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#recover-decrypt-failed) · <a id="recover-exists"></a>[`recover-exists`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#recover-exists) · <a id="recover-gone"></a>[`recover-gone`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#recover-gone) · <a id="regen-command-failed"></a>[`regen-command-failed`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#regen-command-failed)

<a id="regen-containment"></a>[`regen-containment`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#regen-containment) · <a id="regen-deps-missing"></a>[`regen-deps-missing`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#regen-deps-missing) · <a id="regen-registry-invalid"></a>[`regen-registry-invalid`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#regen-registry-invalid) · <a id="regen-stale"></a>[`regen-stale`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#regen-stale) · <a id="release-stamp-empty"></a>[`release-stamp-empty`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#release-stamp-empty) · <a id="release-stamp-invalid"></a>[`release-stamp-invalid`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#release-stamp-invalid)

<a id="repo-commands-not-allowed"></a>[`repo-commands-not-allowed`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#repo-commands-not-allowed) · <a id="restamp-conflict"></a>[`restamp-conflict`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#restamp-conflict) · <a id="restamp-merge-conflict"></a>[`restamp-merge-conflict`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#restamp-merge-conflict) · <a id="restamp-not-staged"></a>[`restamp-not-staged`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#restamp-not-staged) · <a id="restamp-output-outside-allowed"></a>[`restamp-output-outside-allowed`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#restamp-output-outside-allowed) · <a id="restamp-predecessor-moved"></a>[`restamp-predecessor-moved`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#restamp-predecessor-moved)

<a id="restamp-release-tool-failed"></a>[`restamp-release-tool-failed`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#restamp-release-tool-failed) · <a id="restamp-unstaged-edits"></a>[`restamp-unstaged-edits`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#restamp-unstaged-edits) · <a id="restamp-version-source"></a>[`restamp-version-source`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#restamp-version-source) · <a id="result-findings-missing"></a>[`result-findings-missing`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#result-findings-missing) · <a id="result-receipt-missing"></a>[`result-receipt-missing`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#result-receipt-missing) · <a id="review-diff-too-large"></a>[`review-diff-too-large`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#review-diff-too-large)

<a id="review-diff-unreadable"></a>[`review-diff-unreadable`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#review-diff-unreadable) · <a id="review-exclude-keep-too-large"></a>[`review-exclude-keep-too-large`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#review-exclude-keep-too-large) · <a id="review-exclude-reference"></a>[`review-exclude-reference`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#review-exclude-reference) · <a id="review-loop-exception-invalid"></a>[`review-loop-exception-invalid`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#review-loop-exception-invalid) · <a id="review-plan-stopped"></a>[`review-plan-stopped`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#review-plan-stopped) · <a id="review-scope-input"></a>[`review-scope-input`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#review-scope-input)

<a id="review-scope-ledger"></a>[`review-scope-ledger`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#review-scope-ledger) · <a id="review-scope-range"></a>[`review-scope-range`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#review-scope-range) · <a id="review-status-mismatch"></a>[`review-status-mismatch`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#review-status-mismatch) · <a id="route-bounded-refused"></a>[`route-bounded-refused`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#route-bounded-refused) · <a id="route-mechanical-refused"></a>[`route-mechanical-refused`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#route-mechanical-refused) · <a id="route-sidecar-refused"></a>[`route-sidecar-refused`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#route-sidecar-refused)

<a id="run-locked"></a>[`run-locked`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#run-locked) · <a id="run-not-initialized"></a>[`run-not-initialized`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#run-not-initialized) · <a id="sealed-output-refused"></a>[`sealed-output-refused`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#sealed-output-refused) · <a id="security-finding-in-body"></a>[`security-finding-in-body`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#security-finding-in-body) · <a id="shadow-before-answer"></a>[`shadow-before-answer`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#shadow-before-answer) · <a id="ship-base-red-fixer"></a>[`ship-base-red-fixer`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#ship-base-red-fixer)

<a id="ship-run-abandon-refused"></a>[`ship-run-abandon-refused`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#ship-run-abandon-refused) · <a id="ship-run-record-unreadable"></a>[`ship-run-record-unreadable`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#ship-run-record-unreadable) · <a id="sink-flush-failed"></a>[`sink-flush-failed`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#sink-flush-failed) · <a id="spend-cap-exceeded"></a>[`spend-cap-exceeded`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#spend-cap-exceeded) · <a id="stable-release-unknown"></a>[`stable-release-unknown`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#stable-release-unknown) · <a id="state-matrix-incomplete"></a>[`state-matrix-incomplete`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#state-matrix-incomplete)

<a id="stop-unbound"></a>[`stop-unbound`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#stop-unbound) · <a id="tasks-supersede-refused"></a>[`tasks-supersede-refused`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#tasks-supersede-refused) · <a id="ubi-attach-unknown"></a>[`ubi-attach-unknown`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#ubi-attach-unknown) · <a id="ubi-create-unknown"></a>[`ubi-create-unknown`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#ubi-create-unknown) · <a id="ubi-recovery-required"></a>[`ubi-recovery-required`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#ubi-recovery-required) · <a id="ubi-recovery-unavailable"></a>[`ubi-recovery-unavailable`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#ubi-recovery-unavailable)

<a id="ubi-sink-invalid"></a>[`ubi-sink-invalid`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#ubi-sink-invalid) · <a id="vendored-absent-local"></a>[`vendored-absent-local`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#vendored-absent-local) · <a id="vendored-absent-upstream"></a>[`vendored-absent-upstream`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#vendored-absent-upstream) · <a id="vendored-fetch-failed"></a>[`vendored-fetch-failed`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#vendored-fetch-failed) · <a id="vendored-manifest-invalid"></a>[`vendored-manifest-invalid`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#vendored-manifest-invalid) · <a id="vendored-mismatch"></a>[`vendored-mismatch`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#vendored-mismatch)

<a id="built-absent-inputs"></a>[`built-absent-inputs`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#built-absent-inputs) · <a id="built-absent-local"></a>[`built-absent-local`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#built-absent-local) · <a id="built-absent-rebuilt"></a>[`built-absent-rebuilt`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#built-absent-rebuilt) · <a id="built-failed"></a>[`built-failed`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#built-failed) · <a id="built-mismatch"></a>[`built-mismatch`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#built-mismatch) · <a id="built-mode"></a>[`built-mode`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#built-mode) · <a id="built-not-cached"></a>[`built-not-cached`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#built-not-cached)

<a id="vendored-mode"></a>[`vendored-mode`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#vendored-mode) · <a id="vendored-not-allowlisted"></a>[`vendored-not-allowlisted`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#vendored-not-allowlisted) · <a id="vendored-unreachable"></a>[`vendored-unreachable`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#vendored-unreachable) · <a id="wtree-unavailable"></a>[`wtree-unavailable`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#wtree-unavailable)

<a id="receipt-review-incomplete"></a>[`receipt-review-incomplete`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#receipt-review-incomplete) · <a id="stage-resume-stale-tree"></a>[`stage-resume-stale-tree`](https://github.com/garrytan/gstack/blob/main/crew/docs/troubleshooting.md#stage-resume-stale-tree)
<!-- gstack:moved-crew-anchors:end -->
