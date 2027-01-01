---
title: "诊断报告呈现"
description: "交互式终端上 `ai-memory status` 与 `ai-memory doctor` 人类可读报告的分节、配色与折行规则，以及 `status --json` 附加字段的含义。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/diagnostics.md"
---


在交互式终端上，`ai-memory status` 与 `ai-memory doctor` 把人类可读报告分组成若干小节，并用颜色标注计数与判定。交互式报告行共享一个最小两列边距，并按空格折行以适配终端宽度，同时保持长 token 完整。所有诊断字段、警告与修复命令保持可见。

把 stdout 重定向、设置 `NO_COLOR`（包括空值）、或设置 `TERM=dumb`，都会让 stdout 保留原始的纯文本报告。JSON 输出不变。这些呈现控制作用于 stdout 上的报告；stderr 上的 tracing 继续沿用既有的日志配置。

`status --json` 包含服务器的 `write_queue`（`[queued, capacity]`）与 `wiki_format` 字段。队列深度显示写入是否正在落后；wiki 格式包含迁移状态，以及仍在磁盘上的任何迁移前备份。较旧的服务器不报告这些字段时，它们会被省略。

当服务器报告文件路径索引结果时，`status --json` 保留全部十二个 `ingest.file_path_*` 计数器，包括为零的那些。比较带同一 `ingest.started_ms` 值的快照，即可度量同一服务器进程内的变化。较旧的服务器可以省略这些字段。
