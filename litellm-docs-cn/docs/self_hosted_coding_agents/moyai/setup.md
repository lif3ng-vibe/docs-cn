---
title: 运行你的第一个 Moyai 任务
sidebar_label: Docker 快速上手
description: 用 Docker 在笔记本上启动 Moyai，连接 LiteLLM 模型与 Modal 沙箱，并下载智能体创建的文件。
---

import styles from '@site/src/components/Moyai/styles.module.css';

本快速上手在你的笔记本上运行 Moyai，用你的 LiteLLM 网关做模型调用，并在你的 Modal 工作区里执行命令。你会让智能体写一个 Python 文件、运行它，并把它返回给你下载。你需要 Docker、一把 LiteLLM 虚拟密钥（virtual key）和一对 Modal 令牌。模型用量由模型提供商计费，Modal 按用量计费。

## 1. 连接模型与沙箱 {#configure-litellm}

在你的 LiteLLM 网关里，选一个支持 **Responses API** 与工具调用的模型。在 **Virtual Keys** 中创建一把能访问该模型的密钥，使用网关暴露的确切模型名。在 Modal 中，为你要执行命令的工作区创建一个令牌。[LiteLLM 虚拟密钥](/docs/proxy/virtual_keys) · [Modal 令牌设置](https://modal.com/settings/tokens)

在 **Bash** shell 中，替换下面三个示例值。使用网关的 HTTPS API base，包含 `/v1`。Moyai 容器必须能访问到它。

```bash
export LITELLM_API_BASE=https://gateway.example.com/v1
export AGENT_MODEL=your-gateway-model
export MODAL_TOKEN_ID=your-modal-token-id
```

输入两个机密值，并为本地 `admin` 账户选一个密码。这些提示不会回显你输入的内容。

```bash
read -rsp 'LiteLLM virtual key: ' LITELLM_API_KEY && echo
read -rsp 'Modal token secret: ' MODAL_TOKEN_SECRET && echo
read -rsp 'Choose a Moyai sign-in password: ' WORKSPACE_PASSWORD && echo
export LITELLM_API_KEY MODAL_TOKEN_SECRET WORKSPACE_PASSWORD
```

## 2. 启动 Moyai

在同一个 shell 里运行。Docker 会把应用绑定到你的笔记本，并为你的数据创建一个命名卷。首次启动时本地 Temporal 服务器要启动，可能需要几分钟。

```bash
docker run -d --name moyai --init --restart unless-stopped \
  --stop-timeout 90 -p 127.0.0.1:8787:8787 -v moyai-data:/data \
  -e WORKSPACE_PASSWORD -e LITELLM_API_BASE -e LITELLM_API_KEY \
  -e AGENT_MODEL -e MODAL_TOKEN_ID -e MODAL_TOKEN_SECRET \
  ghcr.io/berriai/moyai:quickstart \
  moyai dev --host 0.0.0.0 --port 8787
```

打开[你笔记本上的 Moyai](http://localhost:8787)，用你选的密码以 `admin` 登录。

## 3. 创建并下载一个文件 {#check-the-model-connection}

在一个新会话里发送这条任务。它会同时检验模型连接和沙箱。

> 创建 /workspace/hello.py，打印 Hello from Moyai。运行它，并保存 hello.py 供下载。

在结果里找到 `Hello from Moyai`。在对话中打开 **hello.py**；也可以选择 **Open side panel → Add panel tab (+) → Files** 并选中它。选择 **Download original** 保存一份副本。在同一个对话里，让智能体修改问候语并再次运行。

<figure className={styles.figure} style={{maxWidth: 409}}>
  <img src="/img/moyai/file-task.png" alt="在 Moyai 中打开的 hello.py 文件，显示其 Python 源码与 Download original 控件。" width="409" height="200" />
  <figcaption>快速上手任务保存的文件。</figcaption>
</figure>

要结束试用，运行 `docker stop moyai`。再次运行 `docker start moyai` 可重新打开。保留 `moyai-data` 卷即可保留你的账户、对话和已保存的文件。

## 检查模型用量 {#track-spend}

以管理员身份打开 **Settings → Spend & usage** 查看已记录的用量。一个任务可能发起多次模型请求。尚未到达的网关成本会显示为 unknown。[模型成本核算](./architecture.md#cost-accounting)

## 故障排查

| 症状 | 检查什么 |
| --- | --- |
| 登录页打不开 | 运行 `docker ps -a --filter name=moyai` 和 `docker logs --tail 50 moyai` 检查启动情况。 |
| 第一次模型调用失败 | 从容器内检查网关 URL、密钥的模型访问权限，以及对 Responses 与工具调用的支持。容器内的 `localhost` 指容器自身。 |
| Moyai 有回答但无法执行命令 | 检查 Modal 令牌 ID 与 secret 是否属于同一个工作区，且该工作区能创建沙箱。第一个任务可能需要先构建工作区镜像。 |

要搭建带 PostgreSQL 与私有对象存储的常驻部署，参见[为团队部署 Moyai](./deployment.md)。
