---
title: "修复常见问题"
description: "如何搭建特定用例并解决工作流评估的常见问题。"
---


如何搭建特定用例并解决工作流评估的常见问题。

## 组合多个触发器 <a id="combining-multiple-triggers"></a>

如果工作流里已经有另一个触发器，你就会有两个潜在的起点：那个触发器和[评估触发器](/integrations/builtin/core-nodes/n8n-nodes-base-evaluationtrigger/)。要确保无论哪个触发器执行，工作流都按预期工作，你需要把这两条分支合并起来。

<figure><img src="/img/NoZXMucG5n-merging-trigger-branches.png" alt=""><figcaption><p>合并两条触发器分支的逻辑，使它们具有相同的数据格式，并能从单个节点引用。</p></figcaption></figure>

具体做法：

1. **获取另一个触发器的数据格式**：
   * 执行那个触发器。
   * 打开它，进入其输出面板的 JSON 视图。
   * 点击右侧的**复制**（copy）按钮。
2. **把评估触发器的数据整形为相同格式**：
   * 在评估触发器之后插入一个 [Edit Fields（Set）节点](/integrations/builtin/core-nodes/n8n-nodes-base-set/)，并把它们连接起来。
   * 把它的模式改为 **JSON**。
   * 把你的数据粘贴进"JSON"字段，去掉首尾两行的 `[` 和 `]`。
   * 把字段类型切换为 **Expression**。
   * 从输入面板把触发器数据拖进来完成映射。
   * 对于字符串，务必替换整个值（包括引号），并在表达式末尾加上 `.toJsonString()`。
3. **用"No-op"节点合并分支**：插入一个 [No-op 节点](/integrations/builtin/core-nodes/n8n-nodes-base-noop/)，把另一个触发器和 Set 节点都连到它上面。"No-op"节点只是原样输出它收到的输入。
4. **在工作流的其余部分引用"No-op"节点的输出**：由于两条路径都会以相同格式经过这个节点，你可以确信输入数据始终存在。

## 避免评估破坏聊天 <a id="avoiding-evaluation-breaking-the-chat"></a>

n8n 的内部聊天会读取工作流中最后执行的节点的输出数据。添加带["set outputs"操作](/integrations/builtin/core-nodes/n8n-nodes-base-evaluation/#set-outputs)的评估节点后，这份数据可能不符合预期格式，甚至不再包含聊天响应。

![Agent 节点的第二个输出分支连接到一个 No-op 节点，位置安排使其最后执行](/img/FuY2gucG5n-add-second-output-branch.png)

解决办法是从你的智能体引出一条额外的分支。在 n8n 中[位置靠下的分支更晚执行](/build/flow-logic/understand-execution-order/)，也就是说挂到这条分支上的任何节点都会最后执行。这里可以用一个 no-op 节点，因为它只需要把智能体的输出传递下去。

## 计算指标时访问工具数据 <a id="accessing-tool-data-when-calculating-metrics"></a>

有时你需要知道智能体已执行的子节点中发生了什么，例如检查它是否执行了某个工具。你无法用表达式直接引用这些节点，但可以启用智能体中的 **Return intermediate steps** 选项。这会添加一个名为 `intermediateSteps` 的额外输出字段，供后续节点使用：

![启用返回中间步骤](/img/GVwcy5wbmc-enable-return-intermediate-steps.png)

## 同一工作流中的多个评估 <a id="multiple-evaluations-in-the-same-workflow"></a>

每个工作流只能设置一个评估。换句话说，每个工作流只能有一个评估触发器。

即便如此，你仍然可以用不同的评估测试工作流的不同部分：把这些部分放进[子工作流](/build/flow-logic/break-workflows-into-smaller-parts/)，再分别对每个子工作流进行评估。

## 处理不一致的结果 <a id="dealing-with-inconsistent-results"></a>

指标常常带有噪声：对同一个工作流多次运行评估，结果可能不同。这是因为工作流本身可能返回不同结果，或者任何基于 LLM 的指标天然存在波动。

你可以通过复制数据集中的行来弥补，让每行在数据集中出现多次。这意味着每个输入实际上会运行多次，从而抹平各种波动。

## 相关资源

* [测试并改进 AI 工作流](/build/integrate-ai/test-and-improve-ai-workflows/)
* [理解为什么要测试](/build/integrate-ai/test-and-improve-ai-workflows/understand-why-to-test/)
* [运行快速评估](/build/integrate-ai/test-and-improve-ai-workflows/run-quick-evaluations/)
* [用指标衡量质量](/build/integrate-ai/test-and-improve-ai-workflows/use-metrics-to-measure-quality/)

