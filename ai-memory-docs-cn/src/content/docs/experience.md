---
title: "经验环节（experience pass）：跨会话抽象"
description: "跨会话的经验环节并排读取一个项目最近 N 份会话摘要，提出逐会话评审看不见的跨轨迹知识。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/experience.md"
---

*2.0 第 6 项*。逐会话的自动改进一次只评审一条轨迹，因此它看不见四个会话重复了同一工作流、看不见操作者反复重申一条没有任何页面记录的偏好，也看不见最近的会话与一条已存决策相矛盾。经验环节（experience pass）会**并排**读取一个项目最近 N 份会话摘要，并提出这类跨轨迹的知识。

## 为什么叫 experience

它是 2026 年智能体记忆文献最终选定的 Reflection→Experience 步骤（综述的第三阶段；TriMem 的叙事层）：原始捕获 → 逐会话摘要 → 从各轨迹蒸馏出的持久知识。该环节瞄准 pattern/procedure/preference/architecture 页面——正是这些页面让第 50 个会话比第 5 个更便宜。

## 何时开启——以及何时不开启

选择启用，默认关闭：

```toml
[auto_improve.scheduler]
experience_every_sessions = 5   # 每新完成 5 个会话后运行一次
experience_sessions = 10        # 读取最近 10 份会话摘要
```

当逐会话的自动改进已经对你生效、且项目有真实的会话历史时开启它（会话页面少于节奏下限的作用域会被跳过）。项目尚年轻时（跨会话模式需要足够的会话来比较）或未配置 LLM 时把它关着：该环节依托 LLM 运行，零 LLM 的默认路径从不运行它。

## 提案长什么样

在操作者反复于运行评测框架（eval harness）之前重建 release 二进制的八个会话之后，该环节可能暂存：

```markdown
# _pending/auto-improve/…-procedures-eval-run.md   (confidence 0.86)

## Proposed: procedures/eval-run.md

Before benchmarking, rebuild the release server first — the harness
spawns `target/release/ai-memory`, and a stale binary silently
benchmarks old code.

    cargo build --release -p ai-memory-cli
    cargo run --release -p ai-memory-eval -- retrieval

Evidence: sessions 2026-08-28 ("rebuilt release, numbers changed"),
2026-08-30 ("forgot the rebuild again — rerun").
```

在有人批准之前，它一直待在 `_pending/` 里（配合 `require_approval = true`），与所有其他自动改进提案走同一条评审流程。

## 它的成本与守卫它的机制

每次节奏触发、每个项目一次 LLM 调用。该环节以 `[auto_improve].max_input_tokens` 作为近似按字节/4 计的输入预算，并像 bootstrap 一样为估算误差保留 20% 余量。系统文本、响应 schema、框架语与截断标记都计入该估算。会话摘要至少保留可用内容配额的一半；最近的标题、可修补上下文与被拒绝的提案分享其余部分。已配置的逐会话页面上限仍然生效。截断会在警告里报告。若预算装不下已配置的会话总体，该环节跳过其提供方调用并保持节奏锚点不变，让稍后的 tick 可以重试。这一启发式不是分词器，也不保证提供方的精确 token 数。每份提案都流经**完全相同**的机器：JSON-schema 约束的输出、校验、置信度下限、评测门（eval gate）、拒绝缓冲（被否决的想法会展示给后续运行，因此不会被再次提出），以及带 sidecar 的待写入暂存——因此每份提案都可评审，且没有一份会被静默应用。`require_approval` 原样适用。系统提示词要求证据**至少横跨两个会话**，并点名它们；单会话发现是逐会话评审器（reviewer）的职责，在这里会被拒绝。

节奏以启用时刻为锚：对旧存量开启该环节不会重新消化历史；它等待接下来的 `experience_every_sessions` 个新完成会话。
