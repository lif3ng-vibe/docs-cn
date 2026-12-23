---
title: 追踪记录
description: 沿模型调用和工具调用追踪一个缓慢的开发者请求。使用瀑布图和网关计时，找出请求把时间花在了哪里。
slug: /proxy/lens/traces
---

# 追踪记录 {#traces-and-agents}

{/* keep-version-note: This walkthrough covers the Lens UI preview, which ships independently of LiteLLM releases. */}

一条追踪记录（trace）记录了一次智能体运行，包括它的输入、响应、模型调用和工具调用。开发者视图和 Internal 视图使用同一个追踪查看器。在 Internal 视图中，从[用量总览](./company-usage.md)或[洞察](./insights.md)打开一个会话来排查花费。在[开发者视图](./agent-development.md)中，打开 **Traces** 或在 **Agents** 中按智能体浏览。

## 检查请求耗时

1. 在 **Traces** 中搜索该开发者的追踪 ID，或按智能体和时间找到这次运行。
2. 选择 **Steps → Waterfall**。顺着响应所等待的步骤看下去。选择一个条形可以看到它的 **Duration**。相互重叠的条形是并行执行的。如果一次仓库搜索花了 8 秒才让模型开始工作，就去排查那个搜索工具。
3. 对于经过 LiteLLM 的缓慢模型调用，选择模型步骤。在 **Request → Spend log** 下，如果出现了匹配的 `request_id`，就复制它。在网关的 **Logs** 中搜索这个 ID 并打开对应条目。比较 **Duration** 和 **LiteLLM Overhead**，并检查 **Retries**。如果开销占了等待时间的大部分，就去排查网关。对于启动缓慢的流式响应，在可用时查看 **Time to First Token**。

如果你拿到了网关响应，可以比较其中[延迟响应头](../response_headers.md#%E5%BB%B6%E8%BF%9F%E5%93%8D%E5%BA%94%E5%A4%B4)里的 `x-litellm-response-duration-ms` 和 `x-litellm-overhead-duration-ms`。举例来说，假设一次未缓存、非流式的调用花了 8000 ms，其中网关开销为 100 ms。在提供商只尝试一次的情况下，提供商往返耗时约 7.9 秒（含网络时间）。

如果你只有模型步骤的耗时，那么网关、提供商和网络之间的拆分就无从得知。如果开发者感受到的等待比追踪记录显示的更长，请比较同一请求在客户端侧的计时。

## 连接智能体

在开发者视图中，打开 **Agents > Connect agent**。选择 **Through the LiteLLM gateway** 或 **Standalone Lens**，然后把说明复制进你的编码智能体；或者选择 **Your own agent** 并挑选一个框架。把你的智能体运行一次。[第一条追踪记录指南](./first-trace.md)提供了可直接复制的示例，并说明了该使用哪个追踪密钥和端点

当还没有连接任何智能体时，**Traces > Connect agent** 会打开同样的设置。追踪密钥只发送遥测数据，并不会授予读取追踪记录的权限

## 检查一次运行

在 **Traces** 中打开一次运行。**Thread** 是默认视图，把对话放在最前面。要查看各个模型调用和工具调用及其输入输出、计时和属性，请使用 **Steps**

![Thread 视图中一条已捕获的支持对话，可用 Steps 进行细致检查](/img/lens/traces-demo.png)

*Lens UI 预览的 Demo 数据*

打开一个标记（flag）或被引用的 span，会直接带你到相关步骤。只有当埋点记录了共享会话时，才会显示更早的对话轮次。缺失的提示词文本或成本不会被重建：内容必须被捕获过，成本则需要匹配到的计费数据

在开发者视图中，打开 **Copy for agent** 旁边的菜单并选择 **Add run to dataset**，把一条有用的运行保存为[测试用例](./datasets.md)。在模型或智能体步骤上，使用 **Add this turn to dataset**。保存需要代理管理员权限。智能体下拉框显示列表当前按哪个智能体过滤。选择 **All agents** 可查看所有智能体

如果列表为空，检查你的范围和日期范围，关闭 **Demo data**，然后按照[追踪记录故障排查](./first-trace.md)操作。演示模式只显示示例数据，不会验证你的追踪连接
