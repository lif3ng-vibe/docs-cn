# B9 锚点映射——design-yolo-safety-ai-jail.md（B9 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 按成品页实测提取，标题内行内代码反引号被 slugger 去除）。
上游 docs/design-yolo-safety-ai-jail.md（608 行英文，段落硬换行）为新增页：H1 `Design: safer --yolo and ai-jail integration` 落进 frontmatter title「设计：更安全的 `--yolo` 与 ai-jail 集成」，H1 不在正文重复。结构 = 状态段 1 段 + 8 个 ## 节（动机 3 项编号、非目标 3 项、「四个部分」含 6 个 ###（第 6 节为上游在「四部分」标题之外追加的 ai-jail 3.0.1+ 契约，按上游结构原位保留）、OS 支持矩阵 1 张 4 列 × 5 行表、代码形态 5 项、安全考量 4 项、测试 5 项；第 2 节含 3 个代码块，第 5 节含 CLI 表 2 列 × 4 行、开关表 4 列 × 12 行、项目 `.ai-jail` 对照表 3 列 × 3 行、清单 ASCII 块与决策表 5 列 × 2 行），全部逐段完整翻译，无跳段、无删行；清单/提示 ASCII 块与所有旗标示例原样保留不译。
本页自锚链接 0 处。站内出链 0 处：[`ai-jail`](https://github.com/akitaonrails/ai-jail) 与 [WRAPPER_INTEGRATION.md](https://github.com/akitaonrails/ai-jail/blob/v3.0.1/docs/WRAPPER_INTEGRATION.md) 为上游 GitHub 外链保持原样；`managed-workstreams.md`（行内代码指名 + 「§2」）按原文保留为行内代码、不做链接。
术语：智能体外壳（harness）、预检（preflight）、守卫（guard）、租约（lease）、授权（grant）、自动接线（auto-wire）、归因无涉；re-exec（重执行）、fail open（不译）、seatbelt/bwrap/landlock/seccomp/rlimits/lockdown、`--jail`/`--no-jail`/`--jail-map`/`--rw-map`/`--agent-state`/`--no-save-config`/`--forward-port`/`--harness`/`--true-yolo`/`--dangerously-skip-permissions`/`--unshare-net`/`--allow-host` 等旗标、`JAIL_TOGGLES`/`jail_decision`/`marked_choices`/`checked_choices`/`checklist_reason`/`JailSupport`/`JailHostFacts`/`validate_extra_folder`/`apply_yolo` 等符号、`AI_MEMORY_RUN_AUTOWIRE`/`AI_MEMORY_JAIL_NEXT_RUN`/`CLAUDE_CONFIG_DIR`/`XAI_API_KEY`/`MOONSHOT_API_KEY` 等环境变量、`bypassPermissions`/`acceptEdits`/`defaultMode`/`permissions.ask`、`~/.ai-jail`/`.ai-jail`/`jail-choices.json` 等路径、`PATH`/UTS/netns/PTY/TTS 无、TTY/EOF/argv/env、CONNECT 代理、keyring、mise、`@src/app.ts` 不译；Claude Code/Codex/Grok/Kimi/OpenCode/Pi/Crush/Omp/Kiro/Copilot/Command Code/Antigravity/Zero 不译。
粗体闭合红线核对：上游编号列表 `**No warning.**` 等改写为「**无警告**。」「**没有沙箱引导**。」「**Claude 仍会暂停**。」（句号保留在粗体内、闭合后无紧跟正文，或句读均在闭合 ** 之外）；`**`--` before the wrapped command.**` → 「**`--` 置于被包装命令之前**。」；`**When.**`/`**Launch.**`/`**Preflight.**`/`**Checklist.**`/`**Tests.**`/`**Never offered.**`/`**Security notes.**` 等 → 「**何时**。」「**启动**。」「**预检**。」「**清单**。」「**测试**。」「**从不提供**。」「**安全注记**。」；「**TTY 门控**的」闭合 ** 前为汉字、后接「的」，不触红线；全页无 `**……。**后文` 违规。

## Motivation | 动机 | 动机
## Non-goals | 非目标 | 非目标
## The four parts | 四个部分 | 四个部分
### 1. Yolo warning prompt (all OSes) | 1. Yolo 警告提示（所有操作系统） | 1-yolo-警告提示所有操作系统
### 2. ai-jail detect + offer (Linux/macOS) | 2. ai-jail 检测与提议（Linux/macOS） | 2-ai-jail-检测与提议linuxmacos
### 3. Already inside ai-jail (skip the warning, avoid double-wrap) | 3. 已在 ai-jail 内（跳过警告，避免双重包装） | 3-已在-ai-jail-内跳过警告避免双重包装
### 4. Claude's `--yolo` forces `bypassPermissions` (all OSes) | 4. Claude 的 `--yolo` 强制 `bypassPermissions`（所有操作系统） | 4-claude-的---yolo-强制-bypasspermissions所有操作系统
### 5. Choosing what the jail exposes: `--jail`, `--no-jail`, the checklist | 5. 选择狱中暴露什么：`--jail`、`--no-jail` 与清单 | 5-选择狱中暴露什么--jail--no-jail-与清单
### 6. ai-jail 3.0.1+: the wrapper contract | 6. ai-jail 3.0.1+：包装器契约 | 6-ai-jail-301包装器契约
## OS support matrix | 操作系统支持矩阵 | 操作系统支持矩阵
## Code shape | 代码形态 | 代码形态
## Security considerations | 安全考量 | 安全考量
## Testing | 测试 | 测试
