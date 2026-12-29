---
title: "运行快速评估"
description: "在开发过程中使用轻量评估，对照已知测试用例检查执行结果，构建可靠的基于 LLM 的工作流。"
---


在开发过程中使用轻量评估，对照已知测试用例检查执行结果，构建可靠的基于 LLM 的工作流。

:::note
**功能可用性**

轻量评估在以下环境可用：

* **n8n Cloud**：所有套餐
* **自托管**：注册社区版、Business、Enterprise
  :::

## 什么是轻量评估？ <a id="what-are-light-evaluations"></a>

搭建工作流时，你常常想用少量示例测试它，了解其表现并加以改进。在工作流开发的这个阶段，逐个查看每个示例的工作流输出通常就足够了。此时还不需要投入精力去搭建更正式的[评分或指标](/build/integrate-ai/test-and-improve-ai-workflows/use-metrics-to-measure-quality/)。

轻量评估让你可以把测试数据集中的示例逐条跑过你的工作流，并把输出写回数据集。之后你可以并排查看这些输出，与预期输出（如果有）进行直观比较。

## 工作原理 <a id="how-it-works"></a>

:::note
**Google Sheets 凭据**

评估使用数据表或 Google Sheets 存储测试数据集。要使用 Google Sheets 作为数据集来源，请配置 [Google Sheets 凭据](/integrations/builtin/credentials/google/)。
:::

轻量评估在工作流的"Editor"（编辑器）标签页中进行，不过你会在"Evaluations"（评估）标签页里找到设置说明。

步骤：

1. 创建数据集
2. 把数据集接入工作流
3. 把工作流输出写回数据集
4. 运行评估

下面的讲解会用一个为新收到的支持工单分配类别和优先级的示例工作流。

![示例 AI 工作流](/img/bG93LnBuZw-example-ai-workflow.png)

### 1. 创建数据集 <a id="id-1-create-a-dataset"></a>

创建一个数据表或 Google Sheet，放入少量工作流示例。数据集应包含以下列：

* 工作流输入
* （可选）预期的或正确的工作流输出
* 实际输出

实际输出列留空即可，评估时会填充它们。

<figure><img src="/img/XNldC5wbmc-sample-dataset.png" alt=""><figcaption><p>支持工单分类工作流的一个<a href="https://docs.google.com/spreadsheets/d/1uuPS5cHtSNZ6HNLOi75A2m8nVWZrdBZ_Ivf58osDAS8/edit?gid=294497137#gid=294497137">示例数据集</a>。</p></figcaption></figure>

### 2. 把数据集接入你的工作流 <a id="id-2-wire-the-dataset-up-to-your-workflow"></a>

#### 插入评估触发器以引入数据集 <a id="insert-an-evaluation-trigger-to-pull-in-your-dataset"></a>

[评估触发器](/integrations/builtin/core-nodes/n8n-nodes-base-evaluationtrigger/)每次运行都会输出一个条目，代表数据集中的一行。

点击评估触发器左侧的"Evaluate all"按钮，会让工作流按顺序运行多次，数据集的每一行各运行一次。这是评估触发器的一种特殊行为。

在接线调试阶段，你往往只想运行一次。可以通过以下任一方式实现：

* 把触发器的"Max rows to process"设为 1
* 点击触发器上的"Execute node"按钮（而不是"Evaluate all"按钮）

#### 把触发器接入你的工作流 <a id="wire-the-trigger-up-to-your-workflow"></a>

现在可以把评估触发器连接到工作流的其余部分，并引用它输出的数据。至少要在工作流后续用到数据集的输入列。

如果你的工作流中有多个触发器，需要[把它们的分支合并起来](/build/integrate-ai/test-and-improve-ai-workflows/fix-common-issues/#combining-multiple-triggers)。

<figure><img src="/img/2dlci5wbmc-connecting-evaluation-trigger.png" alt=""><figcaption><p>加入评估触发器并接线后的支持工单分类工作流。</p></figcaption></figure>

### 3. 把工作流输出写回数据集 <a id="id-3-write-workflow-outputs-back-to-dataset"></a>

要在评估运行时填充数据集的输出列：

* 插入[评估节点](/integrations/builtin/core-nodes/n8n-nodes-base-evaluation/)的"Set outputs"操作
* 把它接到工作流中已产出待评估输出之后的位置
* 在节点参数中，把工作流输出映射到正确的数据集列

<figure><img src="/img/5vZGUucG5n-connecting-set-outputs-node.png" alt=""><figcaption><p>加入"set outputs"节点并接线后的支持工单分类工作流。</p></figcaption></figure>

### 4. 运行评估 <a id="id-4-run-evaluation"></a>

点击评估触发器左侧的 **Execute workflow** 按钮。工作流会运行多次，数据集的每一行各运行一次：

![Execute workflow 按钮](/img/HRvbi5wbmc-execute-workflow-button.png)

在数据表或 Google Sheet 中查看每次执行的输出，必要时可通过工作流的"executions"标签页检查执行详情。

当数据集的示例数量超过少量级别后，考虑使用[基于指标的评估](/build/integrate-ai/test-and-improve-ai-workflows/use-metrics-to-measure-quality/)来获得数值化的表现视图。另请参阅[技巧与常见问题](/build/integrate-ai/test-and-improve-ai-workflows/fix-common-issues/)。

## 相关资源

* [测试并改进 AI 工作流](/build/integrate-ai/test-and-improve-ai-workflows/)
* [理解为什么要测试](/build/integrate-ai/test-and-improve-ai-workflows/understand-why-to-test/)
* [用指标衡量质量](/build/integrate-ai/test-and-improve-ai-workflows/use-metrics-to-measure-quality/)
* [修复常见问题](/build/integrate-ai/test-and-improve-ai-workflows/fix-common-issues/)

