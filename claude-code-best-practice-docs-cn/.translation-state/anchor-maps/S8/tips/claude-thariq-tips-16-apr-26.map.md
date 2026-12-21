# 锚点映射 — tips/claude-thariq-tips-16-apr-26

格式：原英文标题 | 中文标题 | 新锚点（github-slugger，小写、空格转 -、CJK 保留、全角标点去除；slug 已用仓库内 node_modules/github-slugger 实测）

Using Claude Code: Session Management & 1M Context — Thariq | Thariq：会话管理与 1M 上下文（2026-04-16） | （正文一级标题已删，由 frontmatter title 渲染）
Context | 背景 | 背景
A Quick Primer on Context, Compaction & Context Rot | 上下文、压缩与上下文腐化快速入门 | 上下文压缩与上下文腐化快速入门
Every Turn Is a Branching Point | 每一轮对话都是一个分支点 | 每一轮对话都是一个分支点
When to Start a New Session | 何时开启新会话 | 何时开启新会话
Rewinding Instead of Correcting | 用回退代替纠正 | 用回退代替纠正
Compacting vs. Fresh Sessions | 压缩与全新会话的取舍 | 压缩与全新会话的取舍
What Causes a Bad Compact? | 什么会导致糟糕的压缩？ | 什么会导致糟糕的压缩
Subagents & Fresh Context Windows | 子代理与全新上下文窗口 | 子代理与全新上下文窗口
Summary | 总结 | 总结
Sources | 参考资料 | 参考资料

> 本页正文无页内 `#锚点` 跳转链接，无需改写入链。正文无 `[x](y.md)` 型站内相对链接：`../` 表格返回链接改为 `/`；`../!/claude-jumping.svg` 改为 `/!/claude-jumping.svg`；19 张 `assets/thariq-26-4-16/*.png` 站内没有，按规范改指 GitHub blob（tips/assets/thariq-26-4-16/N.png @ cee187ab）；x.com 外链原样保留；`/rewind`、`/clear`、`/compact` 等命令与 `/compact focus on the auth refactor, drop the test debugging` 示例按规范不译。
