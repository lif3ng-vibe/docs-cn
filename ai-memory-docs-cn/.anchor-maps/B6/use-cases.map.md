# B6 锚点映射——use-cases.md（B6 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
上游 docs/use-cases.md（245 行英文）为新增页：H1 `Use Cases` 落进 frontmatter title「使用场景」，H1 不在正文重复。本页正文**只有 H1、没有任何 ## / ### 节**——全部内容是一个 16 条的场景清单（粗体场景引语 + 说明 + 嵌入列表项的 ```bash 块），故下表无 ## / ### 行，也无页内锚点需要重算；中文成品 94 行（整段密集列表），逐段完整翻译，无概括缩写。
本页无自锚链接。站内出链 2 处：`managed-workstreams.md` → `/managed-workstreams/`（已落地，链接文字沿用其 title「托管跨外壳（harness）工作流」）、`docs/auto-improve-eval-gates.md` → `/auto-improve-eval-gates/`（已落地）。
代码块（列表项内缩进的 ```bash）保留命令原文，仅译 `#` 注释；`ai-memory write-page` 行内的 body 字面量、路径、环境变量不译。

## Use Cases | 使用场景 | 使用场景
