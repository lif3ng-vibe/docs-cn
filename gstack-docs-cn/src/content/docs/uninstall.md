---
title: "卸载"
---


## 方案 1：运行卸载脚本

如果 gstack 装在你的机器上：

```bash
~/.claude/skills/gstack/bin/gstack-uninstall
```

它会处理技能、符号链接、宿主注册（`gstack-harness` 写进 OpenClaw、Hermes、某个 Dot 或其他宿主的文件——依据各自的台账——外加[启动 hook](/hosts/#start-hook)，通过宿主自己的 CLI 关掉）、gstack 在 Codex 的 `${CODEX_HOME:-~/.codex}/hooks.json` 里的条目（你自己的 hook 原样保留）、全局状态（`~/.gstack/`）、项目本地状态、browse 守护进程和临时文件。用 `--keep-state` 保留配置和分析数据；它也会保留仓库的 `.gstack/` 和 `.gstack-worktrees/`。用 `--force` 跳过确认。

卸载只删除它能证明是 gstack 装的条目。确认预览、安全检查和实际删除用的是同一份清单，所以预览里没出现的东西绝不会被删。技能文件夹里任何不能证明属于 gstack 的东西——比如你自己写的 `gstack-*` 文件夹、指向别处的符号链接、普通文件，或把 gstack 文件和你自己的文件混在一起的文件夹——都原地保留，并列入 `Left in place (not provably gstack-managed)`。如果某个条目在预览和删除之间发生了变化、不再像 gstack 管理的，卸载以退出码 2 停止，什么也不删。

普通卸载会保留 `.gstack/` 下被 git 跟踪的文件（比如 ship policy），只删除 git 忽略的那些。当 `.gstack-worktrees/` 下某个检出有未提交变更、有分支或标签都不持有的提交、或不是本仓库注册的 worktree 时，卸载在删除任何东西之前就以退出码 2 停止。传 `--force-worktrees` 可以照删不误。每个检出都会被检查，包括在 `.gstack-worktrees/` 下另一个检出里面创建的 worktree。干净检出里的 git submodule 只有当它持有的每个提交都在某个远端跟踪分支上时才随之删除；否则它会拦停卸载。锁定的 worktree（`git worktree lock`）总会拦停卸载，`--force-worktrees` 也不例外；想删掉就先用 `git worktree unlock <path>` 解锁。`git worktree list` 失败时卸载同样停止，`--force-worktrees` 也一样；git 早于 2.36、无法用 `-z` 列出 worktree 时也是如此。你确认之后、真正删除之前，检查会再跑一遍，所以在确认提示等待期间被你改过的检出会被保留：卸载以退出码 2 退出，什么也不删。从 gstack 安装目录内部运行时，`.gstack/` 若持有自己的 git 仓库也会拦停卸载，因为删掉安装会把它一起带走。自身就是 git 仓库的 `.gstack/` 会被保留并附一条说明，因为它的提交可能不存在于任何别处。当 `.gstack-worktrees` 是符号链接时，卸载只移除链接本身、绝不跟进，链接指向的文件夹和那里的 worktree 都保留。

在删除任何东西之前，卸载还会检查它准备删除的每一个文件夹：各宿主的 gstack 安装（全局与项目本地）、gstack 生成的 Claude 各技能文件夹，以及 `~/.gstack`。其中任何一个里面的 git 检出若有未提交变更、有远端跟踪分支与任一远端抓取（`FETCH_HEAD`，stable 渠道升级落下的地方）都不持有的提交、或有锁定的 worktree，卸载就以退出码 2 停止并点名该检出。当待删文件夹位于某个跟踪其中文件、或在那里有暂存或未提交变更的 git 仓库之内时，卸载也停止。持有本次运行要保留的东西的文件夹同样如此：嵌在 `.gstack/`、`.gstack-worktrees/` 或另一个计划删除目标里面的迁移后状态根目录（`GSTACK_STATE_ROOT`、`GSTACK_HOME`、`GSTACK_STATE_DIR` 或 `CLAUDE_PLUGIN_DATA`）——或者 `--keep-state` 时，包含 `~/.gstack`、你的状态根目录、或当前仓库 `.gstack/` / `.gstack-worktrees/` 的安装（比如你从 gstack 检出内部运行时）——都会在删除任何东西之前被拒绝（退出码 2）；用 `--keep-state` 重跑，或把状态根目录挪到待删文件夹之外。把工作推走或挪走，或从安装外部运行卸载，然后再重跑（[故障排查](/troubleshooting/#uninstall)）。

## 方案 2：手动移除（本地没有仓库）

如果你没有 clone 仓库（比如当初是经 Claude Code 粘贴安装的，后来删掉了 clone）：

```bash
# 0. 会为未保存的 git 工作停下来的删除：每个文件夹只有在内部没有任何
#    git 检出带未提交变更、带远端跟踪分支与任一远端抓取都不持有的提交、
#    或带锁定的 worktree 时才删除。符号链接只解除链接。
# checkout $1 的某个远端做一次抓取所写下的 FETCH_HEAD 提交。
gstack_remote_fetch_heads() (
  cd "$1" || exit 0
  git remote | while IFS= read -r n; do git remote get-url --all "$n"; done |
    sed -E 's#^([a-z+]+://)?[^@/]+@#\1#; s#/+$##; s#\.git$##' |
    awk 'NR == FNR { u[$0]; next } { n = split($0, a, " of "); if (n > 1 && (a[n] in u)) print $1 }' - "$(git rev-parse --git-path FETCH_HEAD)" 2>/dev/null
)
gstack_rm_checked() {
  local d g r s ok
  for d in "$@"; do
    if [ -L "$d" ]; then rm -f -- "$d"; continue; fi
    [ -d "$d" ] || continue
    ok=1
    while IFS= read -r -d '' g; do
      r=${g%/.git}
      s=$(git -C "$r" status --porcelain --untracked-files=all) && [ -z "$s" ] &&
        s=$(git -C "$r" rev-list -n 1 --all --not --remotes $(gstack_remote_fetch_heads "$r")) && [ -z "$s" ] &&
        git -C "$r" worktree list --porcelain -z >/dev/null 2>&1 &&
        ! git -C "$r" worktree list --porcelain -z | tr '\0' '\n' | grep -q '^locked' ||
        { echo "kept $d: $r has uncommitted changes, unpushed commits or a locked worktree" >&2; ok=0; break; }
    done < <(find "$d" -name .git -prune -print0 2>/dev/null)
    [ "$ok" = 1 ] && rm -rf -- "$d"
  done
  return 0
}

# 1. 停止 browse 守护进程
pkill -f "gstack.*browse" 2>/dev/null || true

# 2. 移除 SKILL.md 指向 gstack/ 的各技能目录
#    （用 rm -rf 而非 rmdir——装好的目录里还有运行时资源链接）
find ~/.claude/skills -mindepth 1 -maxdepth 1 -type d ! -name gstack 2>/dev/null |
while IFS= read -r dir; do
  link="$dir/SKILL.md"
  [ -L "$link" ] || continue
  target=$(readlink "$link" 2>/dev/null) || continue
  case "$target" in
    gstack/*|*/gstack/*)
      rm -rf "$dir"
      ;;
  esac
done
# gstack 创建的目录带有 .gstack-owned 标记（这是 Windows 上唯一的信号，
# 那里的安装是文件复制，没有符号链接可读）
for marker in ~/.claude/skills/*/.gstack-owned; do
  [ -f "$marker" ] && rm -rf "$(dirname "$marker")"
done
# 别名技能以副本安装（没有符号链接可检测）——按名字移除
rm -rf ~/.claude/skills/_gstack-command ~/.claude/skills/connect-chrome 2>/dev/null

# 3. 移除 gstack
gstack_rm_checked ~/.claude/skills/gstack

# 4. 移除全局状态
gstack_rm_checked ~/.gstack

# 5. 移除各集成（从未装过的跳过）
gstack_rm_checked "${CODEX_HOME:-$HOME/.codex}/skills/gstack"*
gstack_rm_checked ~/.factory/skills/gstack*
gstack_rm_checked ~/.kiro/skills/gstack*
gstack_rm_checked "${OPENCLAW_STATE_DIR:-$HOME/.openclaw}/skills/gstack"* "${OPENCLAW_STATE_DIR:-$HOME/.openclaw}/skills/.gstack-skills"
gstack_rm_checked "${HERMES_HOME:-$HOME/.hermes}/skills/gstack"
gstack_rm_checked ~/.cursor/skills/gstack*
gstack_rm_checked ~/.config/opencode/skills/gstack*
gstack_rm_checked ~/.gemini/antigravity-cli/skills/gstack*
gstack_rm_checked ~/.gemini/skills/gstack*

# 6. 移除临时文件
rm -f /tmp/gstack-* 2>/dev/null

# 7. 按项目清理（在每个项目根目录下运行；用到第 0 步的 gstack_rm_checked）
gstack_rm_checked .claude/skills/gstack .agents/skills/gstack* .factory/skills/gstack*
# browse 状态：只删除 git 忽略的文件，所以 ship policy 这类被跟踪的文件，
# 以及自身就是 git 仓库的 .gstack/，都会保留。
git clean -fdXq -- .gstack 2>/dev/null
# worktree，最深的先删：只有当它没有未提交变更、没有分支或标签缺着的提交、
# 内部也没有检出时才删除。git 会拒绝锁定项。凡打印为保留的都还有工作：
# 先存好，再重跑。
root=$(git rev-parse --show-toplevel)
git worktree list --porcelain | sed -n 's/^worktree //p' | sort -r |
while IFS= read -r wt; do
  case "$wt" in "$root/.gstack-worktrees/"*) ;; *) continue ;; esac
  if [ -z "$(git -C "$wt" status --porcelain --untracked-files=all)" ] &&
     [ -z "$(git -C "$wt" log --oneline -1 HEAD --not --branches --tags)" ] &&
     [ -z "$(find "$wt" -mindepth 2 -name .git -print -quit)" ]; then
    git worktree remove "$wt" || echo "kept $wt"
  else
    echo "kept $wt: it holds work or another checkout"
  fi
done
find .gstack-worktrees -depth -type d -empty -delete 2>/dev/null || true
```

凡 `gstack_rm_checked` 打印为保留的都还有工作：推走或挪走，然后重跑那一步。绝不要手动 `rm -rf .gstack-worktrees`：那里的检出可能持有未提交的工作、分支都没有的提交，或内嵌的另一个 worktree，`rm -rf` 会把它们全部删掉。上面循环保留的东西，请自行检查并决定去留。

手动移除会把 gstack 的 hook 条目留在 `~/.claude/settings.json` 里（卸载脚本会替你全部清掉，包括 `_gstack_source` 标签被剥掉的条目）。编辑该文件，删除每一条命令路径指向 `.claude/skills/gstack/` 的 hook：SessionStart 自动更新 hook、AskUserQuestion PreToolUse/PostToolUse hook、Stop hook（会话时间线、默认开启的技能契约，外加你选择开启过的 verify-gate）、默认开启的破坏性命令 PreToolUse hook、你选择开启过的技能路由 UserPromptSubmit hook，以及你开启过的 /plan-ceo-review 和 /autoplan 技能门禁 hook。留着不删的话，安装目录一旦消失，它们会在每个匹配事件上报错。

在 Codex 上，手动移除还会把 gstack 的 hook 留在 `${CODEX_HOME:-~/.codex}/hooks.json` 里：破坏性命令 `PreToolUse` hook、`/freeze` 的 `PreToolUse` hook、技能契约 `Stop` hook，以及你选择开启过的技能路由 `UserPromptSubmit` hook。只删 gstack 的处理器——即组的 `hooks` 列表里 `command` 指向 `skills/gstack/hosts/codex/hooks/` 的条目——你自己的处理器和文件其余部分保持原样。Codex 按位置记住你信任过哪些 hook，所以：

- 如果 gstack 的处理器是它所在组里唯一的一个，而你自己的组在同一事件里排在它后面，就把该组原地保留为 `{ "hooks": [] }`。你的 hook 位置不变，信任也保持。（卸载脚本会替你这么做。）
- 如果 gstack 的组是该事件里最后一组、且只装着 gstack 的处理器，就整组删除。如果里面还有你自己的一个，就只删 gstack 的处理器。
- 如果你自己的某个处理器在同一组里排在 gstack 的后面，删除 gstack 的处理器会让它上移一位，所以要在 Codex 里用 `/hooks` 重新信任它。

如果 OpenClaw 或 Hermes 的[启动 hook](/hosts/#start-hook) 开着（新注册的默认状态），手动移除还会让它的 `gstack-start` 插件保持开启。用
`openclaw config unset plugins.entries.gstack-start` 或 `hermes plugins
disable gstack-start` 关掉，然后删除
`${OPENCLAW_STATE_DIR:-~/.openclaw}/extensions/gstack-start` 或
`${HERMES_HOME:-~/.hermes}/plugins/gstack-start`。

## 清理 CLAUDE.md

卸载脚本不会编辑 CLAUDE.md。在每个加过 gstack 的项目里，把 `## gstack` 一节删掉；如果旧版 gstack 加过 `## Skill routing` 一节，也一并删掉。

## Playwright

`~/Library/Caches/ms-playwright/`（macOS）会保留原样，因为其他工具可能共用它。确认没别的东西需要后可以手动删掉。

## Aside

gstack 从不安装 Aside，所以也从不卸载它。留着或删掉都随你，就像任何其他应用一样。

