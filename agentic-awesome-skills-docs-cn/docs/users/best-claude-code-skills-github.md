# 如何在 GitHub 上寻找 Claude Code 技能

要在 Claude Code 里排查一个失败的测试，先阅读 [systematic-debugging](https://aaskills.tech/skill/systematic-debugging/) 的指令。如果原因已经明确、你需要保住修复成果，可以对比 [test-driven-development](https://aaskills.tech/skill/test-driven-development/)。要处理拉取请求，则检视 [code-review-checklist](https://aaskills.tech/skill/code-review-checklist/)。

## 应该打开哪个仓库？

| 你想检视什么 | 仓库 | 关注什么 |
| --- | --- | --- |
| Anthropic 发布的示例 | [anthropics/skills](https://github.com/anthropics/skills) | 示例性的目录结构，以及该示例的具体条款 |
| 其他开发团队与社区的参考技能 | [VoltAgent/claude-code-skills](https://github.com/VoltAgent/claude-code-skills) | 指向原始发布者的链接，及其当前的指令 |
| 面向不同 Claude 客户端的社区目录 | [karanb192/awesome-claude-skills](https://github.com/karanb192/awesome-claude-skills) | 每个条目面向的客户端，以及它期望的设置 |
| Claude 可以在本地检索的发布版本目录 | [sickn33/agentic-awesome-skills](https://github.com/sickn33/agentic-awesome-skills) | 确切的技能 ID、它的文件，以及一个可以配合 [AAS Core](aas-core.md) 审阅的技术栈提案 |

Agentic Awesome Skills 维护这份对比。我们在 2026 年 12 月 21 日检查过链接的这些仓库。目录中的一条推荐，只是你自己[审查来源与许可证](security-and-antivirus.md)的起点。

## 如何在 Claude Code 中测试候选技能？

选择一个有已知失败的小项目。例如：一个测试单独运行通过，却在另一个测试修改了当前时区之后失败。把两个测试都交给 Claude，不要透露原因，并要求它在改动文件之前先复现差异。

有用的结果是：说明测试的执行顺序、定位时区在哪里被修改，并检查恢复时区能否消除失败。如果 Claude 无法运行测试，就问它：哪个观察能证实它的假设。用同一个项目和同样的权限，对比每个候选给出的证据。

本地项目选择请参照 [Claude Code 安装配置](claude-code-skills.md)，或[从 GitHub 安装一个经过审阅的技能](getting-started.md#从-github-安装单个技能)。要对比发现与安装工具，参见 [AAS 与 skills.sh 的对比](aas-vs-skills-sh.md)。
