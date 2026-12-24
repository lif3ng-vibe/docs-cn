---
title: "理解为什么要测试"
description: "使用 n8n 评估构建可靠的 AI 工作流。通过比较已知测试用例的输出，为你的 LLM 驱动的工作流建立信心。"
---


使用 n8n 评估构建可靠的 AI 工作流。通过比较已知测试用例的输出，为你的 LLM 驱动的工作流建立信心。

## 什么是评估？ <a id="what-are-evaluations"></a>

评估（evaluation）是检验 AI 工作流可靠性的关键手段。它决定了你交付的是一个时灵时不灵的概念验证，还是一个稳固的生产工作流。无论在搭建阶段还是部署到生产之后，它都很重要。

评估的基础是把测试数据集跑过你的工作流。这个数据集包含多个测试用例。每个测试用例含有工作流的一个示例输入，通常还包含预期输出。

评估让你能够：

* **在一系列输入上测试你的工作流**，从而了解它在边缘情况下的表现
* **放心地做出修改**，而不会在无意间把别处改坏
* **比较表现**，跨不同模型或提示词进行对比

以下视频解释了评估是什么、为什么有用、如何工作：

[▶ 嵌入的视频 / 内容](https://www.youtube.com/embed/5LlF196PKaE)

## 为什么需要评估？ <a id="why-is-evaluation-needed"></a>

AI 模型与代码有着根本区别。代码是确定性的，你可以推理它。LLM 则很难做到这一点，因为它们是黑盒。替代办法是*测量* LLM 的输出：把数据跑进去，观察输出。

只有当你用能准确覆盖生产环境中所有边缘情况的多个输入运行过模型之后，才能建立起"模型表现可靠"的信心。

## 两种评估类型 <a id="two-types-of-evaluation"></a>

### 轻量评估（部署前） <a id="light-evaluation-pre-deployment"></a>

构建一个干净、全面的数据集并不容易。在初始搭建阶段，只生成少量示例往往就足够了。这些示例足以把工作流迭代到可发布的状态（或概念验证）。你可以通过直观比较结果来感受工作流的质量，而不必搭建正式的指标。

### 基于指标的评估（部署后） <a id="metric-based-evaluation-post-deployment"></a>

工作流部署之后，就更容易从生产执行中构建更大、更有代表性的数据集。发现某个 bug 时，你可以把导致它的输入加入数据集。修复 bug 时，重要的是把整个数据集重新跑一遍工作流，作为[回归测试](https://en.wikipedia.org/wiki/Regression_testing)，确认修复没有在无意间把别的东西改坏。

由于测试用例太多，无法逐个人工检查，评估会使用指标来衡量输出质量——指标是表示某一特定特征的数值。这也让你能够跟踪各次运行之间的质量变化。

### 评估类型对比 <a id="comparison-of-evaluation-types"></a>

|                                                                                          | 轻量评估（部署前）              | 基于指标的评估（部署后）             |
| ---------------------------------------------------------------------------------------- | ---------------------------------------------- | ----------------------------------------------------- |
| <p><strong>每次迭代带来的</strong><br><strong>性能提升</strong></p> | 大                                          | 小                                                 |
| **数据集规模**                                                                         | 小                                          | 大                                                 |
| **数据集来源**                                                                      | <p>人工生成<br>AI 生成<br>其他</p> | <p>生产执行<br>AI 生成<br>其他</p> |
| **实际输出**                                                                       | 必需                                       | 必需                                              |
| **预期输出**                                                                     | 可选                                       | 必需（通常）                                    |
| **评估** **指标**                                                                | 可选                                       | 必需                                              |

## 了解更多 <a id="learn-more"></a>

* [轻量评估](/build/integrate-ai/test-and-improve-ai-workflows/run-quick-evaluations/)：最适合在开发过程中用手工挑选的测试用例评估你的 AI 工作流。
* [基于指标的评估](/build/integrate-ai/test-and-improve-ai-workflows/use-metrics-to-measure-quality/)：进阶评估，用评分和指标配合大型数据集，在生产环境中保持性能与正确性。
* [技巧与常见问题](/build/integrate-ai/test-and-improve-ai-workflows/fix-common-issues/)：了解如何搭建特定评估用例，以及如何绕开常见问题。

## 相关资源

* [测试并改进 AI 工作流](/build/integrate-ai/test-and-improve-ai-workflows/)
* [运行快速评估](/build/integrate-ai/test-and-improve-ai-workflows/run-quick-evaluations/)
* [用指标衡量质量](/build/integrate-ai/test-and-improve-ai-workflows/use-metrics-to-measure-quality/)
* [修复常见问题](/build/integrate-ai/test-and-improve-ai-workflows/fix-common-issues/)

