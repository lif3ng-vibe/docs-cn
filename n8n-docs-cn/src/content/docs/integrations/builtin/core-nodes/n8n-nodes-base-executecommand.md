---
title: "Execute Command"
---


本文档介绍 n8n（一个工作流自动化平台）中的 Execute Command 节点，包含使用指引与示例链接。

Execute Command 节点在运行 n8n 的主机上执行 shell 命令。

:::caution
**安全注意事项**

在存在不受信任用户的环境中，Execute Command 节点可能带来重大安全风险。因此，从 n8n 2.0 起，该节点默认被[禁用](/deploy/host-n8n/configure-n8n/security/block-specific-nodes/#exclude-nodes)。
:::

:::note
**由哪个 shell 执行命令**？

此节点在主机的默认 shell 中执行命令。例如，Windows 上是 `cmd`，macOS 上是 `zsh`。

如果你用 Docker 运行 n8n，命令会在 n8n 容器内运行，而不是在 Docker 宿主机上。

如果你使用[队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)，生产模式下命令会在正在执行任务的 worker 上运行；手动执行时则在主实例上运行，除非你把 `OFFLOAD_MANUAL_EXECUTIONS_TO_WORKERS` 设为 `true`。
:::

:::note
**功能可用性**

Execute Command 节点在以下环境可用：

* **自托管**：所有版本

该节点在 n8n Cloud 上不可用。
:::

## 节点参数 <a id="node-parameters"></a>

使用以下参数配置节点。

### Execute Once <a id="execute-once"></a>

选择节点是只执行一次（开启），还是对收到的每个条目各执行一次（关闭）。

### Command <a id="command"></a>

输入要在主机上执行的命令。下方章节给出了运行[多条命令](#run-multiple-commands)和 [cURL 命令](#run-curl-command)的示例。

#### 运行多条命令 <a id="run-multiple-commands"></a>

在一个 Execute Command 节点中运行多条命令，可用以下两种方法之一：

* 把每条命令写在一行内，用 `&&` 分隔。例如，你可以用 `&&` 把切换目录（cd）命令和列表（ls）命令组合起来。

  ```bash
  cd bin && ls
  ```
* 每条命令单独占一行。例如，你可以在切换目录（cd）命令的下一行写列表（ls）命令。

  ```bash
  cd bin
  ls
  ```

#### 运行 cURL 命令 <a id="run-curl-command"></a>

你也可以使用 [HTTP Request](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) 节点发起 cURL 请求。

如果你想在 Execute Command 节点中运行 curl 命令，需要基于现有的 n8n 镜像构建一个 Docker 镜像。默认的 n8n Docker 镜像使用 Alpine Linux。

:::note
**`apk` 未包含在 n8n 镜像中**

`apk` 包管理器已从官方 n8n Docker 镜像中移除。要安装 `curl` 这类软件包，你需要先从全新的 Alpine 基础镜像恢复 `apk`，如下所示。
:::

1. 创建一个名为 `Dockerfile` 的文件。
2. 把下面的代码片段添加到 Dockerfile 中。

```shell
   FROM n8nio/n8n
   USER root

   # Restore the apk package manager (removed from the base image)
   COPY --from=alpine:3.22 /sbin/apk /sbin/apk
   COPY --from=alpine:3.22 /lib/apk /lib/apk
   COPY --from=alpine:3.22 /usr/lib/libapk* /usr/lib/

   RUN apk add --no-cache curl
   USER node
```

3. 在同一文件夹中执行以下命令构建 Docker 镜像。

```shell
   docker build -t n8n-curl .
```

4. 替换你之前使用的 Docker 镜像。例如，把 `n8nio/n8n` 替换为 `n8n-curl`。
5. 运行新构建的 Docker 镜像。现在你就可以用 Execute Command 节点执行 curl 了。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 n8n-nodes-base.executecommand 集成模板](https://n8n.io/integrations/execute-command)或[搜索全部模板](https://n8n.io/workflows/)

## 常见问题 <a id="common-issues"></a>

常见问题与建议的解决方案参见 [常见问题](/integrations/builtin/core-nodes/n8n-nodes-base-executecommand/common-issues/)。
