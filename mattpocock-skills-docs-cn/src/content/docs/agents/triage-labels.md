---
title: "triage-labels：分诊标签对照表"
source: "https://github.com/mattpocock/skills/blob/main/docs/agents/triage-labels.md"
---

# 分诊标签（Triage Labels）

这套技能用五个规范分诊角色（triage role）说话。这个文件把这些角色映射到本仓库工单追踪器（issue tracker）实际使用的标签字符串。

| mattpocock/skills 里的标签 | 本追踪器里的标签 | 含义 |
| --- | --- | --- |
| `needs-triage` | `needs-triage` | 维护者需要评估这个工单（issue） |
| `needs-info` | `needs-info` | 等待报告者补充更多信息 |
| `ready-for-agent` | `ready-for-agent` | 规格完整，可以交给 AFK 智能体 |
| `ready-for-human` | `ready-for-human` | 需要人来实现 |
| `wontfix` | `wontfix` | 不做处理 |

当某个技能提到一个角色（例如「打上 AFK-ready 分诊标签」）时，使用这张表里对应的标签字符串。

在判定一个工单的状态之前，先对照 [`SCOPE.md`](https://github.com/mattpocock/skills/blob/main/SCOPE.md) 评估每一条。被拒绝的工单以 "not planned" 关闭。
