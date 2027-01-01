---
title: "基准测试（benchmarks）"
description: "ai-memory 已发布的检索质量数字一览，带完整出处（commit、数据集 sha256、硬件、模式），全部由仓库内评测框架产出，复现方法见 evals/README.md。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/README.md"
---

本页收录 ai-memory 已发布的检索质量数字，带完整出处（provenance：commit、数据集 sha256、硬件与模式）。这里的每个数字都由仓库内的评测框架（harness）产出；`evals/README.md` 说明如何复现它们：

```bash
cargo build --release -p ai-memory-cli
cargo run --release -p ai-memory-eval -- retrieval --fetch
```

## 基线

| 日期 | 数据集 | 模式 | 总体 hit@5 | 文件 |
|---|---|---|---|---|
| **2026-12-27** | LongMemEval-S (v1) | **零 LLM FTS + 观察流（3.8.5 发布）** | **0.953** | [longmemeval-s-3.8.5-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.8.5-release.md) |
| **2026-12-27** | LongMemEval-S (v1) | **本地嵌入 + 观察流（3.8.5 发布）** | **0.936** | [longmemeval-s-3.8.5-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.8.5-release.md) |
| **2026-12-27** | LongMemEval-S (v1) | **零 LLM FTS + 观察流（3.8.4 发布）** | **0.953** | [longmemeval-s-3.8.4-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.8.4-release.md) |
| **2026-12-27** | LongMemEval-S (v1) | **本地嵌入 + 观察流（3.8.4 发布）** | **0.945** | [longmemeval-s-3.8.4-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.8.4-release.md) |
| **2026-12-24** | LongMemEval-S (v1) | **零 LLM FTS + 观察流（3.8.2 发布）** | **0.953** | [longmemeval-s-3.8.2-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.8.2-release.md) |
| **2026-12-24** | LongMemEval-S (v1) | **本地嵌入 + 观察流（3.8.2 发布）** | **0.940** | [longmemeval-s-3.8.2-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.8.2-release.md) |
| **2026-12-23** | LongMemEval-S (v1) | **零 LLM FTS + 观察流（3.8.1 发布）** | **0.953** | [longmemeval-s-3.8.1-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.8.1-release.md) |
| **2026-12-23** | LongMemEval-S (v1) | **本地嵌入 + 观察流（3.8.1 发布）** | **0.943** | [longmemeval-s-3.8.1-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.8.1-release.md) |
| **2026-12-22** | LongMemEval-S (v1) | **零 LLM FTS + 观察流（3.8.0 发布）** | **0.953** | [longmemeval-s-3.8.0-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.8.0-release.md) |
| **2026-12-22** | LongMemEval-S (v1) | **本地嵌入 + 观察流（3.8.0 发布）** | **0.943** | [longmemeval-s-3.8.0-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.8.0-release.md) |
| **2026-12-21** | LongMemEval-S (v1) | **零 LLM FTS + 观察流（3.7.7 发布）** | **0.953** | [longmemeval-s-3.7.7-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.7.7-release.md) |
| **2026-12-21** | LongMemEval-S (v1) | **本地嵌入 + 观察流（3.7.7 发布）** | **0.940** | [longmemeval-s-3.7.7-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.7.7-release.md) |
| **2026-12-21** | LongMemEval-S (v1) | **零 LLM FTS + 观察流（3.7.6 发布）** | **0.953** | [longmemeval-s-3.7.6-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.7.6-release.md) |
| **2026-12-21** | LongMemEval-S (v1) | **本地嵌入 + 观察流（3.7.6 发布）** | **0.940** | [longmemeval-s-3.7.6-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.7.6-release.md) |
| **2026-12-12** | LongMemEval-S (v1) | **零 LLM FTS + 观察流（3.7.5 发布）** | **0.953** | [longmemeval-s-3.7.5-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.7.5-release.md) |
| **2026-12-12** | LongMemEval-S (v1) | **本地嵌入 + 观察流（3.7.5 发布）** | **0.943** | [longmemeval-s-3.7.5-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.7.5-release.md) |
| **2026-12-02** | LongMemEval-S (v1) | **零 LLM FTS + 观察流（3.7.0 发布）** | **0.953** | [longmemeval-s-3.7.0-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.7.0-release.md) |
| **2026-12-02** | LongMemEval-S (v1) | **本地嵌入 + 观察流（3.7.0 发布）** | **0.945** | [longmemeval-s-3.7.0-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.7.0-release.md) |
| **2026-11-18** | LongMemEval-S (v1) | **零 LLM FTS + 观察流（3.5.0 发布）** | **0.953** | [longmemeval-s-3.5.0-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.5.0-release.md) |
| **2026-11-18** | LongMemEval-S (v1) | **本地嵌入 + 观察流（3.5.0 发布）** | **0.940** | [longmemeval-s-3.5.0-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.5.0-release.md) |
| **2026-11-06** | LongMemEval-S (v1) | **零 LLM FTS + 观察流（3.4.3 发布）** | **0.951** | [longmemeval-s-3.4.3-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.4.3-release.md) |
| **2026-11-06** | LongMemEval-S (v1) | **本地嵌入 + 观察流（3.4.3 发布）** | **0.943** | [longmemeval-s-3.4.3-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.4.3-release.md) |
| **2026-11-04** | LongMemEval-S (v1) | **零 LLM FTS + 观察流（3.4.0 发布）** | **0.951** | [longmemeval-s-3.4.0-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.4.0-release.md) |
| **2026-11-04** | LongMemEval-S (v1) | **本地嵌入 + 观察流（3.4.0 发布）** | **0.940** | [longmemeval-s-3.4.0-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.4.0-release.md) |
| **2026-11-03** | LongMemEval-S (v1) | **零 LLM FTS + 观察流（3.3.3 发布）** | **0.951** | [longmemeval-s-3.3.3-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.3.3-release.md) |
| **2026-11-03** | LongMemEval-S (v1) | **本地嵌入 + 观察流（3.3.3 发布）** | **0.943** | [longmemeval-s-3.3.3-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.3.3-release.md) |
| **2026-11-03** | LongMemEval-S (v1) | **零 LLM FTS + 观察流（3.3.2 发布）** | **0.951** | [longmemeval-s-3.3.2-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.3.2-release.md) |
| **2026-11-03** | LongMemEval-S (v1) | **本地嵌入 + 观察流（3.3.2 发布）** | **0.938** | [longmemeval-s-3.3.2-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.3.2-release.md) |
| **2026-10-29** | LongMemEval-S (v1) | **零 LLM FTS + 观察流（3.3.0 发布）** | **0.951** | [longmemeval-s-3.3.0-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.3.0-release.md) |
| **2026-10-29** | LongMemEval-S (v1) | **本地嵌入 + 观察流（3.3.0 发布）** | **0.945** | [longmemeval-s-3.3.0-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.3.0-release.md) |
| **2026-10-26** | LongMemEval-S (v1) | **零 LLM FTS + 观察流（3.2.6 发布）** | **0.951** | [longmemeval-s-3.2.6-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.2.6-release.md) |
| **2026-10-26** | LongMemEval-S (v1) | **本地嵌入 + 观察流（3.2.6 发布）** | **0.945** | [longmemeval-s-3.2.6-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.2.6-release.md) |
| **2026-10-25** | LongMemEval-S (v1) | **零 LLM FTS + 观察流（3.2.4 发布）** | **0.951** | [longmemeval-s-3.2.4-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.2.4-release.md) |
| **2026-10-25** | LongMemEval-S (v1) | **本地嵌入 + 观察流（3.2.4 发布）** | **0.945** | [longmemeval-s-3.2.4-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.2.4-release.md) |
| **2026-10-22** | LongMemEval-S (v1) | **零 LLM FTS + 观察流（3.2.2 发布）** | **0.951** | [longmemeval-s-3.2.2-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.2.2-release.md) |
| **2026-10-22** | LongMemEval-S (v1) | **本地嵌入 + 观察流（3.2.2 发布）** | **0.945** | [longmemeval-s-3.2.2-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.2.2-release.md) |
| **2026-10-22** | LongMemEval-S (v1) | **零 LLM FTS + 观察流（3.2.1 发布）** | **0.951** | [longmemeval-s-3.2.1-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.2.1-release.md) |
| **2026-10-22** | LongMemEval-S (v1) | **本地嵌入 + 观察流（3.2.1 发布）** | **0.949** | [longmemeval-s-3.2.1-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.2.1-release.md) |
| **2026-10-22** | LongMemEval-S (v1) | **零 LLM FTS + 观察流（3.2.0 发布）** | **0.951** | [longmemeval-s-3.2.0-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.2.0-release.md) |
| **2026-10-22** | LongMemEval-S (v1) | **本地嵌入 + 观察流（3.2.0 发布）** | **0.938** | [longmemeval-s-3.2.0-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.2.0-release.md) |
| **2026-10-20** | LongMemEval-S (v1) | **零 LLM FTS + 观察流（3.1.2 发布）** | **0.951** | [longmemeval-s-3.1.2-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.1.2-release.md) |
| **2026-10-20** | LongMemEval-S (v1) | **本地嵌入 + 观察流（3.1.2 发布）** | **0.947** | [longmemeval-s-3.1.2-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.1.2-release.md) |
| **2026-10-16** | LongMemEval-S (v1) | **零 LLM FTS + 观察流（3.1 发布）** | **0.951** | [longmemeval-s-3.1.0-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.1.0-release.md) |
| **2026-10-16** | LongMemEval-S (v1) | **本地嵌入 + 观察流（3.1 发布）** | **0.940** | [longmemeval-s-3.1.0-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.1.0-release.md) |
| **2026-10-15** | LongMemEval-S (v1) | **零 LLM FTS + 观察流（3.0.1 发布）** | **0.951** | [longmemeval-s-3.0.1-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.0.1-release.md) |
| **2026-10-15** | LongMemEval-S (v1) | **本地嵌入 + 观察流（3.0.1 发布）** | **0.943** | [longmemeval-s-3.0.1-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.0.1-release.md) |
| **2026-10-13** | LongMemEval-S (v1) | **零 LLM FTS + 观察流（3.0.0 发布；默认开启）** | **0.951** | [longmemeval-s-3.0.0-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.0.0-release.md) |
| **2026-10-13** | LongMemEval-S (v1) | **本地嵌入 + 观察流（3.0.0 发布；默认开启）** | **0.945** | [longmemeval-s-3.0.0-release.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.0.0-release.md) |
| 2026-09-21 | LongMemEval-S (v1) | 本地嵌入（历史 2.4 RC） | 0.815 | [retrieval-ab-r2.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/retrieval-ab-r2.md) |
| 2026-09-21 | LongMemEval-S (v1) | 零 LLM、停用词过滤 FTS（2.4 RC） | 0.666 | [retrieval-ab-r2.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/retrieval-ab-r2.md) |
| 2026-09-01 | LongMemEval-S (v1) | 本地嵌入（2.0 默认，此前值） | 0.823 | [longmemeval-s-2026-09-01-local.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-2026-09-01-local.md) |
| 2026-09-01 | LongMemEval-S (v1) | 零 LLM、停用词过滤 FTS（此前值） | 0.668 | [longmemeval-s-2026-09-01-fts.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-2026-09-01-fts.md) |
| 2026-09-01 | LongMemEval-S (v1) | 零 LLM（2.0 之前的 FTS） | 0.617 | [longmemeval-s-2026-09-01.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-2026-09-01.md) |

3.8.0 次版本发布跑在每一个切片上都与 3.7.7 的 FTS 数字持平。本地 `hit@5` 从 0.940 移动到 0.943，本地 `hit@1` 从 0.755 移动到 0.766；本地查询 p95 从 312 ms 升至 354 ms，已开 #3143 为 3.9 跟踪此事。详见 [3.8.0 发布报告](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.8.0-release.md)。

3.7.7 补丁版本发布跑在每一个切片上都与 3.7.6 的 FTS 数字持平。本地 `hit@5` 维持在 0.940，本地 `hit@1` 从 0.757 移动到 0.755，处于逐次运行方差之内。详见 [3.7.7 发布报告](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.7.7-release.md)。

3.7.6 补丁版本发布跑在每一个切片上都与 3.7.5 的 FTS 数字持平。本地 `hit@5` 从 0.943 移动到 0.940，本地 `hit@1` 从 0.753 移动到 0.757，两者都在逐次运行方差之内。详见 [3.7.6 发布报告](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.7.6-release.md)。

3.7.5 补丁版本发布跑在每一个切片上都与 3.7.0 的 FTS 数字持平。本地 `hit@5` 在其逐次运行方差之内从 0.945 移动到 0.943，本地 `hit@1` 从 0.766 移动到 0.753，回到 3.5.0 的数值；评测框架现在对每个问题把每个 haystack 会话各重放一次，因此摄取的语料略有不同。详见 [3.7.5 发布报告](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.7.5-release.md)。

3.4.0 次版本发布跑在总体与每一个切片上都与 3.3.3 的 FTS 数字持平，本地 `hit@5` 在其逐次运行方差之内从 0.943 移动到 0.940；本地跑现在冷嵌入（`--no-embedding-cache`）。完整 FTS 摄取在一台繁忙的主机上跑得更慢，而在同一样本上交替运行 3.3.3 与 3.4.0 两个服务器显示出相同的吞吐。详见 [3.4.0 发布报告](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.4.0-release.md)。

3.3.3 补丁版本发布跑在每一个切片上都与 3.3.2 的 FTS 数字持平，本地 `hit@5` 在其逐次运行方差之内从 0.938 移动到 0.943。摄取吞吐取决于服务器数据目录所在的存储（评测框架遵循 `TMPDIR`）；在同一存储上背靠背测量，3.3.2 与 3.3.3 的摄取速率相同。详见 [3.3.3 发布报告](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.3.3-release.md)。

3.3.2 补丁版本发布跑保住了 FTS `hit@5` 与 `hit@10`，并在路径拆分变更（#1922）之后返回的上下文少了约 3%。本地 `hit@5` 从 0.945 移动到 0.938；重跑那些发生移动的问题显示其中大多数在完全相同的代码上也会翻转，所以这一移动是 #1854 中跟踪的逐次运行方差。详见 [3.3.2 发布报告](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.3.2-release.md)。

3.3.0 次版本发布跑发现 FTS 在每一个准确率与召回 cutoff 上都与 3.2.6 完全一致，且本地 `hit@5` 保持分毫不差。本地 `hit@10` 与 `recall@10` 各移动了 0.007，略微超出文档记录的总体噪声带，已在 #1854 中跟踪。出处、每个切片与显式阈值评估详见 [3.3.0 发布报告](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.3.0-release.md)。

3.2.6 补丁版本发布跑发现 FTS 在每一个准确率与召回 cutoff 上都与 3.2.4 完全一致。本地嵌入在总体上保持相同的 `hit@5` 与 `hit@10`，而 `recall@10` 有所改善。出处、切片移动与对负载敏感的延迟对比详见 [3.2.6 发布报告](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.2.6-release.md)。

3.2.4 补丁版本发布跑发现 FTS 在每一个准确率 cutoff 上都与 3.2.2 完全一致，本地嵌入在总体与每一个切片上的 `hit@5` 都没有变化。本地 `hit@1` 与 `hit@10` 有所改善。出处与对负载敏感的延迟、摄取对比详见 [3.2.4 发布报告](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.2.4-release.md)。

3.2.2 补丁版本发布跑发现 FTS 在每一个问题上都与 3.2.1 完全一致。本地嵌入 `hit@5` 从 0.949 移动到 0.945，处于预登记（pre-registered）的总体噪声带之内；两个发生变化的问题仍在前十之内，`hit@10` 从 0.968 改善到 0.974。出处、每个切片与显式阈值评估详见 [3.2.2 发布报告](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.2.2-release.md)。

3.2.1 补丁版本发布跑恢复了 3.2.0 的本地嵌入准确率，并记录了尚存的边界问题波动。容量修复的测量与受控延迟的后续跟进详见 [3.2.1 发布报告](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.2.1-release.md)。

2026-10-22 的次版本发布跑发现 FTS 在每一个问题上都与 3.1.2 完全一致。本地嵌入 `hit@5` 从 0.947 跌到 0.938（五个问题丢失、一个获得），查询延迟更高、摄取时间延长 75%。这超出了 +/-0.005 的噪声带，已作为下一次发布待判定的可能回归加以跟踪。每个切片、摄取性能、疑似 commit 与出处详见 [3.2.0 发布报告](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.2.0-release.md)。

2026-10-20 的补丁版本发布跑相对 3.1 没有发现检索回归。FTS 在每一个准确率 cutoff 上都完全一致。本地嵌入 `hit@5` 从 0.940 改善到 0.947，延迟与上下文大小保持稳定。每个切片、摄取性能、命令与确切出处详见 [3.1.2 发布报告](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.1.2-release.md)。

2026-10-16 的次版本发布跑相对 3.0.1 没有发现实质的检索回归。FTS 在每一个总体 cutoff 上都完全一致。本地嵌入 `hit@5` 从 0.943 移动到 0.940，处于预登记的 +/-0.005 噪声带之内；其延迟与上下文大小保持稳定。每个切片、摄取性能、命令与显式的测量后 commit 边界详见 [3.1 发布报告](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.1.0-release.md)。

2026-10-15 的补丁版本重跑相对 3.0.0 没有发现检索回归。FTS 准确率完全一致（`hit@5` 0.951），本地嵌入从 0.945 移动到 0.943，处于 +/-0.005 的总体噪声带之内。查询 p50/p95：FTS 从 13/112 ms 改善到 12/101 ms，本地嵌入从 99/232 ms 改善到 98/228 ms。切片结果、摄取性能、命令与确切出处详见 [3.0.1 发布报告](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.0.1-release.md)。

2026-10-13 的行是 3.0.0 发布基准：在候选发布代码上跑全部 470 个问题，并在同一构建上对比观察流关闭与开启（[发布报告](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-3.0.0-release.md)）。零 LLM FTS `hit@5` 从 0.662 → 0.951（hit@1 0.511 → 0.857、hit@10 0.687 → 0.972；139 个问题获得、3 个丢失），本地嵌入从 0.800 → 0.945（hit@1 0.543 → 0.766；72 个获得、4 个丢失）。前五个命中的上下文 token 上升 3.8%（FTS）与 17.0%（本地）；这两个百分比是从全部命中总额按比例折算的，而 3.8 起的报告直接测量前五个命中。对照上一次已发布的版本数字（2.4/2.6：FTS 0.666、本地 0.815），即 +0.285 与 +0.130，且每个切片都有改善。观察流关闭的本地基线（0.800 对 0.815）在 [#1263](https://github.com/akitaonrails/ai-memory/issues/1263) 中跟踪。这些数字来自 2026-10-13 修正后的评测框架，它以每个会话自己的 session id 重放各问题的会话；最早发布的观察流数字（0.666 → 0.868）出自一个跨问题复用这些 id 的评测框架，导致少数会话没有页面。细节与命令见下文的分解报告。

2026-09-21（2.4 RC）的重跑显示默认排序没有回归：本地 `hit@5` 0.823 → 0.815、FTS `hit@5` 0.668 → 0.666，都在逐次运行噪声之内保持一致。2.4 的老化/检索功能为选择启用且默认关闭，因此默认检索不变。完整的三元组与出处见 [retrieval-ab-r2.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/retrieval-ab-r2.md)。

2.0 的检索工作分两步有测量的改动，把总体 hit@5 从 0.617 → 0.823（+20.6 个点；hit@1 0.449 → 0.536、recall@5 0.472 → 0.680）：先从裸查询的 FTS OR 连接中剔除停用词（hit@5 +5.1、hit@1 +8.5），再引入带正确 masked-mean 池化的进程内本地嵌入器。仅池化修复一项就比 padded-attention 实现高出约 6.6 个点，这正是校准测试抓出来的。每个中间数字都在下一项变更落地之前、在这套评测框架上测得。

## 分解：管线 vs 组件

[longmemeval-s-decomposition-2026-10-12.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/longmemeval-s-decomposition-2026-10-12.md) 把管线数字拆成捕获成本、排序质量与评测框架伪影。把每个原始会话整个索引（组件模式，仅排序）时，零 LLM FTS 在全部 470 个问题上得 0.972 `hit@5`，而经随产品发布的捕获路径是 0.662。差距并不在 2 KB 摘录上限：恰好容纳捕获文本的页面得分仍为 0.968。差距在零 LLM 的会话页面上——它只索引 80 字符的回合标题、不索引任何助手文本。评测框架的逐回合日期前缀占用了每个标题的大约一半，这是评测框架的伪影，而非生产捕获的问题。观察流收复了几乎全部 FTS 差距（0.662 → 0.951）。

## A/B 对比（R2）

[2026-10-15 的整编逐字保真跑](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/consolidation-literal-fidelity-2026-10-15.md)在同一模型上、跨三次运行对比默认投影（projection）与选择启用的 `verbatim_residue` 请求。逐字残留把生成会话投影的事实损失从 8/15 降到 3/15，并稳定收复页面上 1/5 新出现的可见事实，同时不改变保留事实的召回、解析率或凭空捏造计数。它是一个提示输入基准，与上文的检索基线相互独立。

评测框架还能在同一问题集上对两份配置做 A/B，并报告准确率 + 延迟 + 上下文 token 的三元组，附 baseline→candidate 差值（见 [retrieval-ab-r2.md](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/retrieval-ab-r2.md)）。该文件发布了 2026-09-21（2.4 RC）跑的全数据集 A/B（FTS 基线 → 本地候选，470 个问题计分）：本地嵌入相对零 LLM FTS 增加 +0.149 hit@5 / +0.254 recall@10，p50 延迟约 90 ms；基线对基线的确定性检查干净（所有准确率/token 差值均为 `0.000`）。

## 怎么读这些数字

- **证据覆盖度。** `hit@k` 把任何一个证据会话都计入，`recall@k` 度量找到的比例，`recall-all@k` 则要求每个证据会话都出现在前 k 个不同的已检索会话之中。每个指标按问题取平均；弃答问题不计入。省略 `recall-all@k` 的历史报告不能确立完整证据召回。
- **mode: local embeddings** 是 2.0 的默认：进程内 all-MiniLM 嵌入器（无需 API key、无出站流量），与 FTS5 + 实体 + 图融合**m18536ode: zero-llm** 是确定性的下限（`embedding_provider = "none"`，或任何无法加载模型的宿主机）：仅 FTS5 + 实体/图。
- **可比性。** 我们的 `hit@5` 就是其他系统发布为 R@5 的统计量（前 5 中出现任何一个证据会话）。doobidoo/mcp-memory-service 发布 0.804 R@5。agentmemory 发布 95.2% `recall_any@5`（2026 年 4 月），其测量方式是把每个完整原始会话直接整个索引（BM25 加向量，重排器关闭），属于组件测量。我们的管线数字还要为捕获付出成本，所以与组件数字不同口径；甚至我们的组件数字也使用不同的索引与文档构造。我们的 grep 引擎在全部 470 个问题上复现了 agentmemory 的 grep 适配器，因此问题集与指标一致，但不就两个系统之间的排序做任何主张。细节见分解报告。agentmemory 的 2026-10-09 基线追加 84.68% strict recall-all@5 与 452/470 any-hit，其作者声明这些数字不支持任何竞争性主张。MemPalace 发布 96.6% R@5（raw）与 450 个留出问题上的 98.4%，同样是纯检索数字、出自不同的评测框架。Mem0、Zep、Hindsight 与 EverOS 发布端到端 QA 准确率——由一个 LLM 从检索到的上下文作答、另一个 LLM 评判答案；那是与 `hit@5` 不同的指标。[`comparison.md`](/comparison/) 列出了各自的设置。
- **发布政策。** 触及检索的发布会在最终候选发布上重跑本基准一次，并把每个切片与上一个发布对比（AGENTS.md，项目维护规则）。数字下降不阻塞发布：数字照常发布，并开出 issue 交给下一次发布去判断它是否为回归。要看哪些问题发生了移动，对两次运行的已保存报告运行 `ai-memory-eval retrieval-compare`（[evals/README.md](https://github.com/akitaonrails/ai-memory/blob/main/evals/README.md)）；当两份已保存报告都包含 `recall_all_at` 时，`retrieval-compare` 会把 `recall-all@k` 各列（`base recall-all`、`cand recall-all`、`Δ recall-all`、`all +/−`）与 `hit@k`、分数制 `recall@k` 并排成对，并列出多会话完成翻转（`0.0 <-> 1.0`），即使某问题的首个命中停留在同一 cutoff 上也不例外。
- **预登记（pre-registration）。** 在候选发布跑之前，在该发布的跟踪 issue 里写下这次跑要说明什么：问题、对这次变更重要的切片，以及每一项的预期方向。评判结果要对照逐次运行噪声（总体约 ±0.005，小切片上 ±0.02–0.03），而不是某个百分比阈值。先写下预期，可以防止一次跑被按对自己有利的方式解读；未达到预期的结果仍然遵循发布政策。这个想法来自 #1255。

## 跑得更快

完整的发布基准是对全部 470 个计分问题的两次跑（零 LLM FTS 与本地嵌入）。2026 年 10 月对摄取路径的剖析发现，大部分墙上时间花在 wiki git 检查点上，而检索从不读它们：每次 SessionEnd 都运行 `commit_all`，每次提交都要遍历一棵随运行不断增长的 wiki 树与对象数据库，而逐事件的 `log.md` 追加还要排在同一个提交互斥锁后面。在 100 问前缀上，这两个阶段分别占服务器端摄取时间的 55% 与 38%。下面两项改动由此而来，且两者都不触及任何已发布数字。

### 跳过 wiki 检查点（发布跑）

把 `AI_MEMORY_EVAL_SKIP_WIKI_CHECKPOINTS=1` 经评测框架通用的 `--server-env` 逃生口传给 eval 服务器，服务器就会跳过 SessionEnd 的 wiki 自动提交。检索从不读 git 历史（markdown 文件与 SQLite 索引才是事实来源），因此准确率、查询延迟与上下文 token 都不变。已在 16 问与 100 问前缀上验证：每个 hit@k 与 recall@k 都与默认跑逐位一致，100 问 FTS 的墙上时间从 155.9 s 降到 12.1 s。该变量会出现在报告的配置行（`env:AI_MEMORY_EVAL_SKIP_WIKI_CHECKPOINTS=1`）里，所以用过它的跑会自我声明。准确率、延迟与上下文 token 数字仍与更早的版本可比；只有摄取墙上时间不同，因为 2026 年 10 月之前的跑为提交付了成本。该变量是仅供 eval 使用的逃生口，不是受支持的产品配置：没有任何产品路径设置它，它唯一的读取者是服务器的启动检查。

```bash
ai-memory-eval retrieval \
  --server-bin target/release/ai-memory \
  --concurrency 6 --http-timeout-secs 900 \
  --server-env AI_MEMORY_RETRIEVAL__OBSERVATION_STREAM=true \
  --server-env AI_MEMORY_EVAL_SKIP_WIKI_CHECKPOINTS=1

ai-memory-eval retrieval \
  --server-bin target/release/ai-memory \
  --concurrency 6 --http-timeout-secs 900 \
  --embeddings local \
  --server-env AI_MEMORY_RETRIEVAL__OBSERVATION_STREAM=true \
  --server-env AI_MEMORY_EVAL_SKIP_WIKI_CHECKPOINTS=1
```

### 跨运行复用 haystack 嵌入（本地模式）

本地嵌入的摄取几乎全是花在嵌入 haystack 页面上的 CPU 时间，而 haystack 在每次运行中都相同。因此评测框架把它算出的每个文档向量保存在 `evals/.cache/embeddings/`（已被 gitignore）里，并在下一次运行时把存储的向量交还。键是嵌入器的提供方、模型身份与维度，再加上被嵌入文本的 sha256，所以不同模型或维度绝不会读到彼此的向量。哈希会跳过 RFC 3339 UTC 时间戳（`2026-11-04T17:26:19Z`）。服务器用它自己的时钟给每个重放的钩子事件打时间戳，而会话页面会列出这些时间，所以不做掩码时没有任何页面文本会在两次运行之间重复：不带掩码的键在第二次运行时为每个页面都存了一个新向量。因此缓存跑用来给页面排序的向量是第一次运行算出的，对应的文本只在那些墙上时间上不同。页面文本的任何其他改动——包括数据集自带的日期——都算未命中，会现场嵌入。被缓存的只有文档嵌入：查询嵌入、排序与融合都现场运行，所以缓存跑度量的仍是被测代码。

评测框架通过仅供 eval 的服务器变量 `AI_MEMORY_EVAL_EMBEDDING_CACHE_DIR` 为本地嵌入默认启用该缓存。与上面的检查点变量一样，没有产品路径设置它，服务器只在启动时读取一次，且 `config.toml` 中没有它。零 LLM 跑没有嵌入器，从不使用它。`report.json` 的 `embedding_cache` 字段记录缓存是否启用，即便是没有缓存命中的首次运行也会记录。

传 `--no-embedding-cache` 即可得到完全冷的运行。即使 `--server-env` 或 `--candidate-server-env` 设置了缓存目录，这也会禁用缓存。改动嵌入代码之后，要么冷跑，要么删掉缓存目录（默认 `evals/.cache/embeddings/`）。键标识的是模型，检测不到把文本变成向量的那段代码的变化。

以下在 `--stratify 40 --embeddings local`（230 个问题、跳过检查点）上测得，机器是那台 32 线程基准机，期间其他构建把它的平均负载维持在 10 到 90 之间，所以请把墙上时间当作参考值：

| 运行 | 墙上时间 | 每问题摄取 p50 | 查询 p50 / p95 | 嵌入向量数 |
|---|---:|---:|---:|---:|
| 冷跑，填充缓存 | 1,015 s | 22.5 s | 123 / 264 ms | 11,012 |
| 缓存命中 | 132 s | 3.2 s | 70 / 116 ms | 0 |
| 再次缓存 | 135 s | 3.2 s | 66 / 124 ms | 0 |
| 冷跑，`--no-embedding-cache` | 963 s | 21.2 s | 113 / 294 ms | 11,012 |

两次缓存跑在每一个问题的 `hit@k`、`recall@k`、`recall-all@k` 与检索到的会话上，都与填充缓存的那次跑一致。只有上下文 token 移动了，最多在 3 个问题上差 3 个 token，因为摘录片段带着重放时的墙上时间。同一代码树的三次冷跑两两相比，在 10 到 12 个问题的 `hit@k`、19 到 23 个问题的 `recall@k` 上存在差异，而总体 `hit@5` 始终落在 0.935-0.943 之内。这个散布就是 #1854 跟踪的本地模式方差。缓存跑复现的是填充缓存的那一次冷跑，所以在同一份缓存上对比的两个构建，只在构建本身不同的地方才不同。缓存跑的查询延迟也会下降，因为查询不再与嵌入工作抢资源，所以缓存跑的延迟与摄取数字不能拿去和冷跑的对比。已发布的版本数字出自冷跑（AGENTS.md，项目维护规则）。

### 两种模式背靠背跑，不要同时跑

两个评测框架进程完全独立（各自的服务器、临时数据目录与运行目录），并发跑与串行跑的得分完全一致：一对并发与串行的 100 问对比显示零排序差异。但跳过检查点之后，FTS 跑只要几分钟，而本地跑会用嵌入工作占满 CPU。在 32 线程基准机上的反复试验中，共享机器使本地那一腿慢了 20–45%，所以先跑 FTS，再跑本地。只有在真正有核心余量的硬件上，并发执行才划算。

### 迭代跑（绝不用于发布对比）

`--sample N`（前 N 个问题，一个切片）、`--stratify N`（每种问题类型前 N 个，每个切片）与 `--question-id a,b,c`（选定的问题）是为迭代与冒烟跑准备的；`evals/README.md` 逐一说明。一个可行的工作循环是：先用 `--stratify 5`（30 个计分问题、每个切片）看方向，再按 id 跑那些失败的问题。发布对比遵循上文的发布政策、保持全 470；子集数字绝不落入 `docs/benchmarks/`。

### 可以预期什么

在基准硬件（Ryzen 9 7950X3D，32 线程）上、跳过检查点时：FTS 跑几分钟内结束（在 282 问前缀上持续约 5,400 items/s）；本地嵌入跑受嵌入器限制、约 19 页/s，半小时左右结束。机器上还有其他工作时，墙上时间的逐次运行散布预期约 ±15%；准确率噪声是上文 ±0.005 的噪声带，与墙上时间无关。

## 本地构建者的测量

[问答上下文准入草案](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/query-answer-context-draft.md)为 #1684 记录了合成的提示尺寸与本地调试计时。它不测量检索质量、答案准确率或提供方 token 用量。

[Raw-RAG 本地模型冒烟对比](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/raw-rag-local-2026-11-05.md)把选择启用的 `--engine raw-rag` 评测器基线（#2017）与现有各摄取模式，放在四个 coding-v1 问题与一个六问 LongMemEval-S 样本上做对比，附[逐问题 CSV](https://github.com/akitaonrails/ai-memory/blob/main/docs/benchmarks/raw-rag-local-2026-11-05.csv)。它是一项诊断，不是发布基准，也不是对论文分数的复现。
