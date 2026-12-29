---
title: Moyai
sidebar_label: 概览
description: 给一个自托管编码智能体派任务，在隔离的工作区里运行命令，并审查它产出的文件或拉取请求。
hide_table_of_contents: true
---

import styles from '@site/src/components/Moyai/styles.module.css';

Moyai 是一个自托管的编码智能体（coding agent）。你可以在浏览器里、或从已连接的 Slack 工作区给它派任务。例如，让它修复一个失败的测试。它能检出已连接的仓库、修改代码、在沙箱中运行测试，并为你发起一个拉取请求（pull request）供审查。

{/* Keep gateway setup bookmarks from earlier versions of this page. */}
<span id="how-moyai-uses-litellm" />
<span id="step-1-add-the-models" />
<span id="step-2-create-a-virtual-key-for-moyai" />
<span id="step-3-set-the-gateway-in-moyai" />
<span id="step-4-do-a-test-of-the-connection" />
<span id="troubleshooting" />
<span id="prerequisites" />

[用 Docker 运行你的第一个任务](./moyai/setup.md) · [了解 Moyai 如何执行任务](./moyai/architecture.md)

## 选择你的基础设施

本地试用可以使用搭配 Modal 的 [Docker 快速上手](./moyai/setup.md)。首次部署到 AWS 时，请按 [EC2 快速上手](./moyai/aws.md)操作：Moyai 跑在一台 EC2 主机上，智能体命令则在 Lambda MicroVM 中执行。

如果你有 EKS 集群，可以[用 Helm 安装 Moyai](./moyai/helm.md)。AWS 托管的算力用 Lambda MicroVM，或者用相互隔离的 Kubernetes pod，把智能体命令留在你自己的集群内。

<figure className={styles.figure}>
  <img src="/img/moyai/composer.png" alt="Moyai 聊天输入框，请求创建、运行并保存一个 Python 文件。" width="1100" height="675" />
  <figcaption>全新 Moyai 工作区中的第一个任务。你可以在接入仓库之前先试一试。</figcaption>
</figure>

## 托管与费用 {#see-agent-spend}

Moyai 应用与 worker 都由你自己托管。worker 通过你的 LiteLLM 网关调用模型，并把 shell 命令发送到一台隔离的计算机上。只要 worker 在线，关闭浏览器后任务仍会继续运行。

<span id="track-spend" />

你需要为模型调用、沙箱算力和存储付费。管理员可以在 **Settings → Spend & usage** 中查看记录在案的模型费用。[Moyai 如何核算模型成本](./moyai/architecture.md#cost-accounting)

<span id="more-information" />

要搭建共享的安装实例，可以选择 [Docker Compose、Kubernetes 或 AWS](./moyai/deployment.md)。Moyai 目前处于 [Beta](../development_stages.md#generally-available正式发布) 阶段。
