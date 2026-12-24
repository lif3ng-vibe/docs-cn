---
title: "用指标衡量质量"
description: "使用基于指标的评估，随时间推移衡量、评分并改进生产环境 AI 工作流的表现。"
---


使用基于指标的评估，随时间推移衡量、评分并改进生产环境 AI 工作流的表现。

:::note
**功能可用性**

基于指标的评估在以下环境可用：

* **n8n Cloud**：Pro、Enterprise
* **自托管**：Enterprise

在 n8n Cloud Starter 和自托管注册社区版上，基于指标的评估可用于单个工作流。
:::

### 什么是基于指标的评估？ <a id="what-are-metric-based-evaluations"></a>

当你的工作流准备好部署后，你往往想在比[搭建阶段](/build/integrate-ai/test-and-improve-ai-workflows/run-quick-evaluations/)更多的示例上测试它。

例如，当生产执行开始暴露出边缘情况时，你会想把它们加进测试数据集，确保它们被覆盖到。

对于从生产数据构建的大型数据集，光靠肉眼查看结果很难了解表现。你必须进行测量。基于指标的评估可以为每次测试运行赋予一个或多个分数，供你与之前的运行比较。单个分数会汇总起来，衡量在整个数据集上的表现。

借助该功能，你可以运行计算指标的评估，跟踪这些指标在多次运行之间的变化，并深入分析变化的原因。

指标可以是确定性函数（例如两个字符串之间的距离），也可以用 AI 来计算。指标通常涉及检查输出与*参考输出*（reference output，也称 ground truth）的差距。为此，数据集必须包含这份参考输出。不过有些评估并不需要参考输出（例如检查文本的情感倾向或毒性）。

## 工作原理 <a id="how-it-works"></a>

:::note
**Google Sheets 凭据**

评估使用数据表或 Google Sheets 存储测试数据集。要使用 Google Sheets 作为数据集来源，请配置 [Google Sheets 凭据](/integrations/builtin/credentials/google/)。
:::

1. 搭建[轻量评估](/build/integrate-ai/test-and-improve-ai-workflows/run-quick-evaluations/)
2. 在工作流中添加指标
3. 运行评估并查看结果

### 1. 搭建轻量评估 <a id="id-1-set-up-light-evaluation"></a>

按照[搭建说明](/build/integrate-ai/test-and-improve-ai-workflows/run-quick-evaluations/)创建数据集并接入你的工作流，把输出写回数据集。

以下步骤沿用轻量评估文档中的支持工单分类工作流。Webhook 触发器，或获取数据集行的 Evaluation Trigger，把工单传给一个 AI 智能体，由它计算消息的类别和优先级。随后 Evaluation 节点把输出写回数据集：

![带 Webhook 与数据集触发器、AI Agent 和 Set outputs 评估节点的支持工单分类工作流](/img/bG93LnBuZw-light-evaluation-workflow.png)

### 2. 在工作流中添加指标 <a id="id-2-add-metrics-to-workflow"></a>

指标是给工作流输出打分时使用的维度。它们通常会把实际工作流输出与参考输出进行比较。虽然有时直接用代码就能算，但更常见的做法是用 AI 计算指标。在 n8n 中，指标始终是数字。

你需要在工作流产出输出之后的位置添加计算指标的逻辑。你的指标用到的任何参考输出，都可以作为一列加进数据集。这能确保工作流中拿得到它们，因为评估触发器会把它们输出出来。

使用 **Set Metrics** 操作来计算：

* **Correctness**（AI-based）：回答的含义是否与给定的参考答案一致。采用 1 到 5 的量表，5 为最佳。
* **Helpfulness**（AI-based）：响应是否回答了给定的问题。采用 1 到 5 的量表，5 为最佳。
* **String Similarity**：回答与参考答案的接近程度，逐字符测量（编辑距离）。返回 0 到 1 之间的分数。
* **Categorization**：回答是否与参考答案完全一致。匹配返回 1，否则返回 0。
* **Tools Used**：本次执行是否使用了工具。返回 0 到 1 之间的分数。

你还可以添加自定义指标。只需在工作流中算出指标，然后映射进 Evaluation 节点。使用 **Set Metrics** 操作，并在 Metric 中选择 **Custom Metrics**，即可设置要返回的指标名称和值。

例如：

* [RAG 文档相关性](https://n8n.io/workflows/4273)：使用向量数据库时，检索到的文档是否与问题相关。

计算指标会增加延迟和成本，因此你可能只想在运行评估时计算，而在生产执行时避免。做法是把指标逻辑放到一个["check if evaluating"操作](/integrations/builtin/core-nodes/n8n-nodes-base-evaluation/#check-if-evaluating)之后。

![Check if evaluating 节点](/img/aW5nLnBuZw-check-if-evaluating.png)

### 3. 运行评估并查看结果 <a id="id-3-run-evaluation-and-view-results"></a>

切换到工作流的 **Evaluations** 标签页，点击 **Run Test** 按钮。评估随即开始。评估完成后，会显示每个指标的汇总分数。

点击某次测试运行所在的行，可以查看每个测试用例的结果。点击单个测试用例会打开产出它的那次执行（在新标签页中）。

#### 并行运行测试用例 <a id="run-test-cases-in-parallel"></a>

在支持并发的套餐上，**Run Test** 是一个分体式按钮。右侧的下拉箭头会打开一个带滑块的弹窗，控制同时运行多少个测试用例。

<figure><img src="/img/W5jeS5wbmc-run-test-concurrency.png" alt=""><figcaption><p>并发弹窗，滑块位于最多 5 个并行测试用例中的 3 个。</p></figcaption></figure>

默认上限取决于你的套餐：

| 套餐                                         | 并行测试用例上限 |
| -------------------------------------------- | --------------------------- |
| 自托管社区版、n8n Cloud Pro         | 1（顺序执行）              |
| 自托管 Business                         | 3                           |
| n8n Cloud Enterprise、自托管 Enterprise | 5                           |

上限为 `1` 时，下拉箭头和弹窗会被隐藏，**Run Test** 是一个普通按钮——按顺序运行，与早期版本完全相同。

自托管实例可以用 [`N8N_CONCURRENCY_EVALUATION_LIMIT`](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/executions/) 环境变量覆盖该上限，不受套餐档位影响。

:::note
**LLM 速率限制**

更高的并发可以加快评估运行，但也更容易触发上游 LLM 的速率限制。如果看到速率限制错误，请调低滑块。
:::

## 相关资源

* [测试并改进 AI 工作流](/build/integrate-ai/test-and-improve-ai-workflows/)
* [理解为什么要测试](/build/integrate-ai/test-and-improve-ai-workflows/understand-why-to-test/)
* [运行快速评估](/build/integrate-ai/test-and-improve-ai-workflows/run-quick-evaluations/)
* [修复常见问题](/build/integrate-ai/test-and-improve-ai-workflows/fix-common-issues/)

