---
title: 数据集
description: 把捕获到的对话保存为带版本的测试用例，补充预期结果，并在评估或模型对比中复用。
slug: /proxy/lens/datasets
---

# 数据集

{/* keep-version-note: This walkthrough covers the Lens UI preview, which ships independently of LiteLLM releases. */}

数据集是一组可用于测试你智能体的示例。把追踪记录中有用的成功与失败案例保存下来，写上你期望的响应，之后每次改动提示词、工具或模型时，都可以复用同一批用例

![一个支持类数据集，包含捕获的输入、已记录的回复、预期响应和导出控件](/img/lens/datasets-demo.png)

*Lens UI 预览的演示数据*

## 保存第一个用例

你需要能访问一条[已记录的追踪记录](./first-trace.md)，并且拥有代理管理员权限才能编辑数据集。保存用例不需要分析模型。保存功能要求 **Settings > Background analysis > Run analysis for** 设置为 **Agent development only** 或 **Both experiences**。参见[后台分析](./index.md#background-analysis)

在开发者视图中，打开 **Traces**，选中一次运行，打开 **Copy for agent** 旁边的菜单，选择 **Add run to dataset**。选择一个已有数据集，或者用一个描述性名称新建一个。保存之前先检查捕获到的对话

打开 **Datasets** 并选中该数据集。每一行就是一个用例。打开某一行，即可查看它的对话和预期响应。打开 **Source** 标签页并选择 **Open source trace**，即可回到那次已记录的运行

写一条能概括你想保留行为的预期响应。对于一次失败的订单查询，可能是：“说明订单服务不可用，并提供人工转接。”捕获到的回复是智能体实际说的话；预期响应则是你用于后续测试的参考标准

## 复用这些用例

对数据集的每次编辑都会生成新的修订版。每次[评估](./evals.md)运行都会记录它所用的修订版，而 Lens 只会在同一修订版之间比较各次运行。用已注册端点启动的评估会固定在当前显示的修订版上；通过 **Advanced setup** 保存的评估则在运行时使用最新修订版。选择 **Export JSONL** 可以下载这些用例供你自己的工具链使用，也可以用 **Model optimizations > New optimization > Offline** 在已保存的数据上对比模型

如果列表是空的，选择 **Choose a trace** 来保存一个用例。列表会列出你能访问的所有数据集。如果某个用例缺少捕获到的输入或输出，请先检查它的来源追踪记录并修复[内容捕获](./first-trace.md)，再把它当作测试依据
