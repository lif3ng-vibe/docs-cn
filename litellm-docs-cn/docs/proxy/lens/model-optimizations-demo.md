---
title: 模型优化演示
description: 通过示例流量和结果，体验 Live、Shadow 和 Offline 三种模型对比。
slug: /proxy/lens/model-optimizations-demo
---

# 模型优化演示

{/* keep-version-note: This walkthrough uses Lens demo data, independent of a LiteLLM release. */}

Lens 的 **Demo data**（演示数据）模式为模型优化提供合成的流量、对比、数据集和 runner 连接。对比、连接和评分都在你的浏览器中模拟。

演示从四个已完成的优化开始，分别对应不同的 Agent：支持（support）使用真实用户反馈，销售（sales）使用实时 LLM 评审，研究（research）使用 Shadow，发布评审（release reviews）使用 Offline。

## 开始

打开 Lens，在顶栏打开 **Demo data**，在其旁选择 **Developer**，然后打开 **Model optimizations**。如果不想登录就想四处看看，可以在 Lens 登录页选择 **Explore demo data**。

## 演练

1. 打开 **Model optimizations**，查看任意一个已完成的示例。
2. 选择 **New optimization > Live**。设置 Agent、流量百分比和模型预设。选择 **User feedback** 或 **LLM judge**，然后启动。评审抽样在 **Advanced** 下方。试一下 **Pause**、**Resume** 和 **Finish test**。
3. 选择 **New optimization > Shadow**。选择模型并启动。Lens 会把最终的模型调用与已记录的追踪上下文进行对比。
4. 打开 **Datasets > Customer support > Optimize models**。保留 **Final model call** 并运行对比。批处理会自动完成。打开一个案例即可对比答案，或跟随 **Open source trace**。
5. 创建一个 Offline 对比并选择 **Full agent > Connect agent**。保留示例 runner URL 并选择 **Connect runner**。运行这次对比即可展示完整 Agent 路径。连接和执行都是模拟的；不会有请求发送到 runner URL。
6. 在 Shadow 或 Offline 结果中使用 **Start live test**，可以把推荐的模型带入 Live 设置。

预设会排除所选 Agent 无法使用的模型。案例结果包括成功的回答、质量退化，以及已有的工具限制。服务成本和评分都是合成的。

## 重置与持久化

在演示之前，可以在模型优化列表上使用 **Reset demo**。它会恢复四个已完成的示例，并清除演示对比、runner 连接、数据集编辑和 eval 定义。

对比、连接、数据集修订和 eval 定义都会保存在浏览器中。再次打开 Model optimizations 时，Offline 批处理会继续进行。Live 和 Shadow 流量则在该区块打开期间持续推进。

数据集支持编辑、修订历史、添加追踪案例和 JSONL 导出。已有的 Evals 区块包含一个示例 eval 和一个模拟的 **Run eval** 操作。信号设置可以在演示会话内修改。
