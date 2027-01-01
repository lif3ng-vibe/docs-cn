---
title: "类型化关系边（typed edges）"
description: "页面可在 frontmatter 里声明「类型化」的边，说明两个页面如何相关而不只是是否相关：`causes`、`fixes`、`contradicts` 三词封闭词表；`contradicts` 直接喂给 `memory_lint`，作最强的零 LLM 矛盾发现。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/typed-edges.md"
---


页面可以向其他页面声明*类型化*的边，它说明两个页面*如何*相关，而不只是「它们是相关的」：

```yaml
---
title: Fixed the linker OOM
relations:
  fixes: ["gotchas/linker-oom.md"]
  contradicts: ["decisions/0007-static-linking.md"]
---
```

## 什么时候值得——什么时候不值得

普通 `[[wikilinks]]` 仍是默认，对「这些页面相关」来说已经够用。类型化边只在一个特定的循环里值得加：**你想让 lint 追查的矛盾**。

1. 存在一篇 gotcha 页面：`gotchas/linker-oom.md`（「内存在 32 GB 以下的机器上链接器 OOM」）。
2. 几个月后某个会话修好了它；整编器（consolidator）或你写出 `notes/linker-fix.md`，带 `relations: { fixes:
   ["gotchas/linker-oom.md"] }`，于是这篇 gotcha 的页面历史现在能显示是什么解决了它。
3. 更晚一些，新证据与某条已存储的决策不一致；新页面声明 `contradicts:`，`memory_lint` 就把这一对报告为一条 `contradiction` 发现，直到有人把它们调和。全程不涉及 LLM，因为声明本身就是信号。

如果你不用 lint、也不需要 fix/cause 链，那就不写这段 frontmatter；其他一切照旧。

## 词表（封闭）

| 关系 | 含义 |
|---|---|
| `causes` | 本页描述目标的一个成因 |
| `fixes` | 本页修复目标所描述的问题 |
| `contradicts` | 本页与目标不一致 |

这套词表刻意封闭：自由文本的关系列会变成无法查询的民间分类法（folksonomy）。词表之外的键在写入边界被跳过（并给一条警告），所以一个拼写错误无法铸出新的边类型。目标使用与 wikilink 相同的语法：`path`、`project:path`、`workspace/project:path` 或 `_global:path`（默认 workspace 里保留的 preferences 项目）；无扩展名的目标自动补上 `.md`。

## 类型化边做什么

- **`contradicts` 喂给 lint**。一条被声明的矛盾是可用的最强零 LLM 发现，因为有人（或整编器）明确说两个页面不一致。`memory_lint` 把每条边报告为一条 `contradiction` 发现，直到两个页面被调和；目标已不再解析得到的情况（过期声明）也包括在内。
- **它们以普通边的身份参与检索图**。不施加按关系区分的排序权重，因为 LongMemEval 评测框架（harness）尚未给出任何依据。数据被存储下来，是为了让未来的改动可以被度量，而不是靠猜。
- **反向链接保持干净**。指向同一目标的类型化边与普通 `[[wikilink]]` 作为不同的行共存（`links.link_type`），但页面链接列表会去重。

## 谁写入它们

- **你**，在任何页面的 frontmatter 里（wiki 文件就是纯 markdown：直接编辑它们，让监视器重建该页索引；`ai-memory reindex` 只是从 markdown 重建一个干净的存储）。
- **整编器（consolidator）**，克制地：单页整编与带 `multi_page=true` 的 `memory_consolidate` 都可以在会话证据直白陈述该关系时保留它（某条已记录的 gotcha 落地了修复；新证据与某条已存储的决策矛盾）。输出受 JSON schema 约束，并在写入边界再按词表过滤一遍。空的关系类型从 frontmatter 省略；没有 `relations` 的旧输出仍然可用。

存储细节：边搭既有 `links.link_type` 列（默认 `references`）的便车，所以这不需要任何 schema 迁移，旧存储也无需重写。
