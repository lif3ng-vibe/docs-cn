# Antigravity 上下文过载与截断恢复

当 Antigravity 为当前任务加载了过多技能，并开始出现截断、上下文或轨迹转换错误时，使用本指南。

典型症状：

- 只有在存在大型技能文件夹时智能体才会崩溃
- 错误信息提到截断、上下文转换，或无法转换的轨迹/消息
- 该问题在大型仓库或长时间运行的任务上更常出现

## Linux 与 macOS 快速路径

使用激活脚本把完整技能库保持在归档状态，同时在活跃的 Antigravity 目录中只暴露你需要的技能包或技能。

1. 完全关闭 Antigravity。
2. 如果尚未克隆本仓库，请先在本地克隆一份。
3. 在克隆出的仓库中运行激活脚本。

示例：

```bash
./scripts/activate-skills.sh "Web Wizard" "Integration & APIs"
./scripts/activate-skills.sh --clear
./scripts/activate-skills.sh brainstorming systematic-debugging
```

脚本做了什么：

- 将仓库的 `skills/` 树同步到 `~/.agents/skills_library`
- 在后备存储中保留你的完整技能库
- 只将请求的技能包或技能 ID 激活到 `~/.agents/skills`
- `--clear` 会先归档当前活跃目录，再恢复所选集合

可选的环境变量覆盖：

```bash
AG_BASE_DIR=/custom/antigravity ./scripts/activate-skills.sh --clear Essentials
AG_REPO_SKILLS_DIR=/path/to/repo/skills ./scripts/activate-skills.sh brainstorming
```

## Windows 恢复

如果 Antigravity 在 Windows 上陷入重启循环，请改用 Windows 专属恢复指南：

- [windows-truncation-recovery.md](windows-truncation-recovery.md)

该指南涵盖了当宿主不断重新打开同一个损坏会话时所需的浏览器/应用存储清理。

## 预防建议

- 从一个技能包中选取 3-5 个技能开始，而不是一次性暴露完整技能库
- 在打开超大仓库之前先使用技能包激活
- 保持角色专属技术栈处于激活状态，归档其余内容
- 如果宿主存储了损坏的会话状态，先清除该宿主状态，再恢复更小的激活集合
