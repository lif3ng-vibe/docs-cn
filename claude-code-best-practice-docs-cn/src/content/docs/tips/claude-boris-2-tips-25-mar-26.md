---
title: Squash 合并与 PR 体量分布（2026-03-25）
description: Claude Code 作者 Boris Cherny 于 2026 年 3 月 25 日分享的单日 266 次贡献、141 个 squash 合并 PR 及其体量分布洞察汇总。
---

本文汇总了 Claude Code 作者 Boris Cherny（[@bcherny](https://x.com/bcherny)）于 2026 年 3 月 25 日分享的洞察。

<table width="100%">
<tr>
<td><a href="/">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="/!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## 1/ 单日 266 次贡献——务必 squash 合并

Boris 晒出了他的 GitHub 贡献热力图：**3 月 24 日单日 266 次贡献**——来自 **141 个 PR，全部 squash 合并**，每个 PR 的体量中位数为 **118 行**。

- Squash 合并会把分支上的所有提交压缩成目标分支上的单个提交——保持提交历史干净且线性
- 每个 PR 对应一个提交，整块功能回滚起来很方便，也让 `git bisect` 更简单
- 在高速运转的 AI 辅助工作流下（一天 141 个 PR），squash 是务实之选——分支内部那些 "fix lint"、"try this" 式的零碎提交只是噪音

<a href="https://x.com/bcherny/status/2038552880018538749"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-3-25/1.png" alt="Boris Cherny——266 次贡献，全部 squash 合并" width="50%" /></a>

---

## 2/ PR 体量分布——保持 PR 小巧

Boris 还分享了这 141 个 PR 的体量分布，共计变更 **45,032 行**（新增 + 删除）：

| 指标 | 行数（增 + 删） | 含义 |
|--------|---------------:|---------|
| **p50** | **118** | PR 体量的中位数——半数 PR 不超过 118 行 |
| p90 | 498 | 90% 的 PR 不到 500 行 |
| **p99** | **2,978** | 只有约 1 个 PR 超过约 3000 行 |
| min | 2 | 最小的 PR——一个两行代码的快速修复 |
| max | 10,459 | 最大的单个 PR——大概率是一次迁移或生成代码 |

- **118 行的中位数**意味着即使一天 141 个 PR，绝大多数 PR 依然聚焦、可评审
- 分布明显右偏——偶尔出现的大 PR 在所难免（批量重命名、迁移），但常态依然紧凑
- 小 PR 能降低合并冲突风险、更容易评审，而且与 squash 合并搭配可以实现干净利落的回滚

<a href="https://x.com/bcherny/status/2038552880018538749"><img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/tips/assets/boris-26-3-25/2.png" alt="Boris Cherny——PR 体量分布表" width="50%" /></a>

---

## 参考资料

- [Boris Cherny（@bcherny）发布于 X——2026 年 3 月 25 日](https://x.com/bcherny)
