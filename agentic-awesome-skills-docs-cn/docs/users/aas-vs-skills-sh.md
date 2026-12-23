# Agentic Awesome Skills 与 skills.sh 的对比

用 **skills.sh** 跨发布者发现技能、比较安装热度，或通过 `skills` CLI 管理技能。当你想检视一份发布版本目录，并让智能体提出一个可以在本地校验和预览的项目级选择时，用 **Agentic Awesome Skills（AAS）**。同一次评估里两者可以并用。

## 各个项目提供什么？

| 决策 | Agentic Awesome Skills | skills.sh |
| --- | --- | --- |
| 去哪里找技能？ | 检索 [AAS 目录](https://aaskills.tech/core/)，或在已发布的合集里[按 ID 浏览](https://aaskills.tech/directory/)。 | 浏览[目录与排行榜](https://www.skills.sh/)、专题页和发布者页面。 |
| 排序能说明什么？ | Web 目录显示文本匹配。AAS Core 不给技能排序。智能体检视候选并选定确切的 ID。 | [排行榜](https://www.skills.sh/docs)使用来自 CLI 的安装遥测。受欢迎程度本身无法证明它适合你的项目。 |
| 如何分享一次选择？ | 审阅一份带有目录身份与目标的 [AAS Core 清单](aas-core.md#技术栈清单)，或选择一个打包好的[插件](plugins.md)。 | 创建或分享一个[包（pack）](https://www.skills.sh/docs/packs)，一次安装一组技能。 |
| 哪些可以复现？ | 针对其目录校验 `aas-stack.json` 并预览本地计划。安装是单独的步骤。 | 用 [skills CLI](https://github.com/vercel-labs/skills#commands) 从 `skills-lock.json` 恢复项目技能，或检查更新。 |

## 能对比两个网站上的数字吗？

[AAS Research](https://aaskills.tech/research/#methods) 对 Web 目录中的每个技能 ID 只计一次。skills.sh 上的安装次数度量的是使用热度。一个被安装很多次的技能，只要它在 AAS 里只有一个 ID，就仍只贡献一个条目。用[可下载的 AAS 数据](https://aaskills.tech/research/catalog.json)按分类检查目录覆盖面。

## 真实项目该用哪个？

假设你想让 Claude Code 评审一个 Next.js 路由。如果框架发布者有你想要遵循的指南，就从 skills.sh 开始，打开该条目背后的仓库，检查它对版本的假设。如果你需要针对你这个应用的评审计划，让 Claude Code 把 AAS 条目 [nextjs-app-router-patterns](https://aaskills.tech/skill/nextjs-app-router-patterns/) 与 [code-review-checklist](https://aaskills.tech/skill/code-review-checklist/) 同其他可能的匹配进行对比。

用每个候选执行[同一个评审任务](nextjs-app-router-code-review.md)。智能体是否在重命名后既检查了详情页又检查了列表？它是否引用了改动的行，并说明如何复现旧标题？用这些观察来挑选流程。

## 可以在两者之间迁移一次选择吗？

把两个文件当作各自独立的记录。AAS Core 校验提议技术栈中的目录 ID 与目标；skills CLI 用自己的锁文件恢复项目技能。要对比在两处都出现的条目，检查仓库、修订、完整文件夹与许可证。仅凭名称相同，无法证明两份副本一致。

安装之前，检视所有脚本，并决定由哪个项目目录或哪个智能体接收该技能。遵循 [AAS 审查清单](security-and-antivirus.md)或 [skills CLI 文档](https://www.skills.sh/docs/cli)，包括其中的遥测设置。

## 在哪里可以找到 Claude Code 的精选列表？

如果你想在选择来源之前按团队或主题浏览技能，参见 [AAS 与 VoltAgent Claude Code Skills 的对比](agentic-awesome-skills-vs-awesome-claude-skills.md)。那份指南会带你检查上游仓库，并比较一个技能的两份副本。

## 来源与范围

本对比由 AAS 项目维护。我们在 2026 年 12 月 21 日检查过 [skills.sh 文档](https://www.skills.sh/docs)、[FAQ](https://www.skills.sh/docs/faq) 与[开源 CLI](https://github.com/vercel-labs/skills)。对比覆盖的是有文档说明的工作流。我们没有做面对面的性能实测。
