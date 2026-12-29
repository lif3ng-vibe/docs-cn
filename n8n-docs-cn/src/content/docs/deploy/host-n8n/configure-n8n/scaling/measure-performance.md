---
title: "测量性能"
description: "n8n 性能与资源消耗基准测试。"
---


n8n 性能与资源消耗基准测试。

单实例下 n8n 每秒可处理多达 220 次工作流执行，还可以通过增加更多实例进一步扩容。

本文档概述 n8n 的性能基准测试，介绍影响性能的因素，并包含两个基准测试示例。

## 性能因素 <a id="performance-factors"></a>

n8n 的性能取决于以下因素：

* 工作流类型
* n8n 可用的资源
* n8n 扩缩容选项的配置方式

## 自行运行基准测试 <a id="run-your-own-benchmarking"></a>

要为你的使用场景获得准确的估算，请运行 n8n 的[基准测试框架](https://github.com/n8n-io/n8n/tree/master/packages/quality/efficiency/scale/benchmark)。该仓库包含关于基准测试的更多信息。

## 示例：单实例性能 <a id="example-single-instance-performance"></a>

该测试测量响应时间如何随每秒请求数的增加而上升，考察的是调用 Webhook 触发器节点时的响应时间。

测试环境：

* 硬件：ECS c5a.large 实例（4GB 内存）
* n8n 配置：单个 n8n 实例（以 main 模式运行，使用 Postgres 数据库）
* 工作流：Webhook 触发器节点、Edit Fields 节点

<figure><img src="/img/0yNTAucG5n-benchmarking-single-instance-100-250.png" alt=""><figcaption><p>此图展示了 Webhook 触发器节点收到的请求中有多少比例能在 100 秒内收到响应，以及该比例如何随负载变化。在高负载下，n8n 通常仍会处理数据，但响应时间会超过 100 秒。</p></figcaption></figure>

## 示例：多实例性能 <a id="example-multi-instance-performance"></a>

该测试测量响应时间如何随每秒请求数的增加而上升，考察的是调用 Webhook 触发器节点时的响应时间。

测试环境：

* 硬件：七台 ECS c5a.4xlarge 实例（每台 8GB 内存）
* n8n 配置：两个 Webhook 实例、四个 worker 实例、一个数据库实例（MySQL）、一个运行 n8n 和 Redis 的 main 实例
* 工作流：Webhook 触发器节点、Edit Fields 节点
* 多实例部署使用[队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)

<figure><img src="/img/I1MDAucG5n-benchmarking-multi-instance-500-2500.png" alt=""><figcaption><p>此图展示了 Webhook 触发器节点收到的请求中有多少比例能在 100 秒内收到响应，以及该比例如何随负载变化。在高负载下，n8n 通常仍会处理数据，但响应时间会超过 100 秒。</p></figcaption></figure>

## 相关资源

* [扩缩容](/deploy/host-n8n/configure-n8n/scaling/)
* [启用队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)
* [控制并发](/deploy/host-n8n/configure-n8n/scaling/control-concurrency/)
* [管理执行数据](/deploy/host-n8n/configure-n8n/scaling/manage-execution-data/)
* [处理二进制数据](/deploy/host-n8n/configure-n8n/scaling/handle-binary-data/)
* [使用外部存储](/deploy/host-n8n/configure-n8n/scaling/use-external-storage/)
* [解决内存问题](/deploy/host-n8n/configure-n8n/scaling/fix-memory-issues/)
