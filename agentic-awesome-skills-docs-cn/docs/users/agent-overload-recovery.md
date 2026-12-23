# 如何预防智能体上下文过载并在 Antigravity 中恢复

把可检索的技能库与每次对话实际加载的指令分开。如果智能体在一次大型安装之后开始截断消息，就在全新会话中，分别带着和不带这些新启用的技能，运行同一个短任务并对比结果。移动任何文件夹之前，先保全本地的改动。

## 如何判断是不是技能引起的问题？

记录报错信息与当前激活的技能目录。尽量通过客户端设置停用新装的技能包，重启客户端，然后重复同样的请求。如果停用技能包后问题依旧，先检查对话长度、附件文件与工具输出的大小，再去改动其他目录。

在 Antigravity 中，错误信息可能提到截断、上下文转换或无法转换的轨迹。更有力的线索是：只有当大型技能文件夹存在时才能复现的崩溃。

## Linux 与 macOS 快速路径

[Antigravity 激活脚本](../../scripts/activate-skills.sh)会管理一个活跃目录和一个后备技能库。它的默认目录 `~/.agents/skills` 可能与其他客户端共用。先核对这些路径、审查脚本内容，并把个人技能备份到这两个目录之外。

1. 完全关闭 Antigravity。
2. 打开一个[经过审阅的检出](getting-started.md#准备-github-发布版本检出)，检视你计划激活的技能。
3. 如果你同意把当前活跃集合移入归档，就在检出根目录运行下面的命令。不带 `--clear` 时，既有技能保持激活。

```bash
./scripts/activate-skills.sh --clear systematic-debugging
```

这条命令会把仓库中的技能复制到 `~/.agents/skills_library`，把活跃目录的内容移入一个带日期的归档，并在 `~/.agents/skills` 中激活 `systematic-debugging`。检查脚本的输出以及它激活了哪些文件。重启 Antigravity，并重复最初那个短任务。

如果你使用自定义路径，运行前请检查脚本的 `AG_BASE_DIR`、`AG_SKILLS_DIR`、`AG_LIBRARY_DIR` 与 `AG_REPO_SKILLS_DIR` 设置。

## Windows 恢复

如果 Windows 上的 Antigravity 不断重新打开同一个损坏的会话，请按照 [Windows 恢复指南](windows-truncation-recovery.md)进行备份与清理。

## 预防建议

- 在 Codex 或 Claude Code 中，先[使用本地目录](aas-core.md)检视候选技能，再安装。可检索的条目不需要激活任何技能文件夹。
- 在自定义宿主中，[加载清单](discovery-manifest.md)，按需获取当前任务所需的指令。
- 分阶段恢复经过审阅的技能，并重复同样的检查。记录第一次复现问题的变更。
