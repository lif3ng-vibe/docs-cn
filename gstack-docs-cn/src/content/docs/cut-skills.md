---
title: "被我们删掉的技能：普通提示词赢了它们"
---


一个 gstack 技能只有在你朴素地直接问 agent 不如它时才留下。我们在 [gstack-evals](https://github.com/garrytan/gstack-evals) 里公开检验这一点；技能输了，我们就删掉它。在本页上“输”的意思是：一条朴素的请求找到了更多东西，或者花更少的钱做得一样好。

这些技能正是依这样的证据被移除的。每一条都给出测试、数字与结果链接，并说明其局限。升级 gstack 即会移除它们；你自己的同名技能不受影响。

| 技能 | 移除时间 | 它做什么 | 测试发现了什么 | 结果 |
|---|---|---|---|---|
| `/cso` | 2026-11-25，[v1.104.0.0](https://github.com/garrytan/gstack/pull/4833) | 安全审计（OWASP 与 STRIDE） | 在真实已发布的安全通告上，一句朴素的“审计这个仓库的安全问题”在三次尝试里点名的通告比 /cso 更多。最后一次：Claude Opus 5.5 带 /cso 点名 51 个中的 8 个，朴素为 51 个中的 12 个（-7.8 分，95% 区间 -19.6 到 +2.0）；particle-1 为 52 个中的 7 个对 52 个中的 13 个（-11.5，区间 -21.6 到 -3.6）。 | [最后一次尝试](https://github.com/garrytan/gstack-evals/blob/main/wiki/board/2026-11-25-geva-589-cso-longlist-results/README.md)、[记分卡](https://github.com/garrytan/gstack-evals/blob/main/README.md) |
| `/investigate` | 2026-11-07 | 修复前逐步的根因调试 | 在朴素 Claude Opus 5.5 约一半概率能修好的 18 个真实 bug 上，各试 20 次：带 /investigate 通过 50.0%，不带为 47.2%（+2.8 分，95% 区间 -5.8 到 +11.4），且每个通过的修复多花约 43% 的钱（$1.24 对 $0.86）。 | [结果](https://github.com/garrytan/gstack-evals/blob/c90ab277/wiki/board/2026-11-07-geva-380-r3c-results.md) |

## 这些数字说了什么、没说什么

- **/cso**：Opus 的区间排除了测试所寻找的收益，但其本身并未显示亏损；particle-1 的区间全部在零以下。标注哪些通告被抓到的评审模型，是对照另一个模型的标签核验的，不是对照人。
- **/investigate**：该测试分不清约 3 分的提升与零，且只能探测到 10 分以上的提升。它排除的是大收益，不是小收益。测试只在一个模型上跑：Claude Opus 5.5。

## 改用什么

- 要做安全评审，让你的 agent 审计代码的安全问题，或运行 [`/review`](/skills/#review)。
- 遇到 bug，让 agent 去修。[`/build-check`](/skills/#build-check) 在你干活的同时跑你的检查，[`/qa`](/skills/#qa) 测试一个运行中的站点、API 或 CLI，并修掉发现的问题。

## 其余技能

gstack 的其他每个部分都有证据状态：有帮助、无差别、有害、安全护栏或未测。[docs/skills.md](/skills/) 的技能表显示每个技能的状态，[docs/inventory.md](https://github.com/garrytan/gstack/blob/main/docs/inventory.md) 列出每个部分及其依据或待测计划。多数技能仍未测，因此这份清单同时就是下一步要度量的东西的清单。
