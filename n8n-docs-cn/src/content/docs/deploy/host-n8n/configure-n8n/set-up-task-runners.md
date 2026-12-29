---
title: "设置任务运行器"
description: "如何配置任务运行器，使用内部或外部运行器进程来执行任务。"
---


如何配置任务运行器，使用内部或外部运行器进程来执行任务。

任务运行器（task runner）是一种以安全、高效的方式执行任务的通用机制。它用于在 [Code 节点](/integrations/builtin/core-nodes/n8n-nodes-base-code/)中执行用户提供的 JavaScript 和 Python 代码。

本文介绍任务运行器的工作原理，以及如何进行配置。

:::caution
**在生产环境中务必使用任务运行器**

任务运行器是用户提供的代码与 n8n 之间唯一的隔离层。如果没有它，或仅使用[内部模式](#internal-mode)，任何能编辑工作流的人都可能读到你的数据库、[加密密钥](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/set-a-custom-encryption-key/)、已存储的凭据以及环境变量。

在生产环境中，以及任何持有敏感数据的实例上，请使用[外部模式](#external-mode)，并配合[加固任务运行器](/deploy/host-n8n/configure-n8n/security/harden-task-runners/)中的各项措施。为节省托管成本而跳过外部模式，只在那些除可信或模拟数据之外不持有任何内容的隔离实例上才是合理的取舍。
:::

## 工作原理 <a id="how-it-works"></a>

任务运行器功能由以下组件构成：一个或多个任务运行器、一个任务代理（task broker）以及一个任务请求方（task requester）。

![任务运行器概览](/img/ZXB0LnBuZw-task-runner-concept.png)

任务运行器通过 WebSocket 连接连接到任务代理。任务请求方向代理提交任务请求，可用的任务运行器可以领取该请求并执行。

运行器执行任务并把结果提交给任务请求方。任务代理负责协调运行器与请求方之间的通信。

n8n 实例（main 和 worker）充当代理。此场景中的 Code 节点就是任务请求方。

## 任务运行器模式 <a id="task-runner-modes"></a>

任务运行器有两种模式：内部模式和外部模式。

### 内部模式 <a id="internal-mode"></a>

在内部模式下，n8n 实例以子进程方式启动任务运行器，这在设计上就是不安全的。n8n 进程负责监控并管理任务运行器的生命周期。任务运行器进程与 n8n 共享相同的 `uid` 和 `gid`。

:::caution
**功能可用性**

内部模式自 n8n 3.0 起已被弃用，并将在未来版本中移除。当以内部模式运行时（包括未设置 `N8N_RUNNERS_MODE` 的情况），n8n 会在启动时记录一条弃用警告。请迁移到[外部模式](#external-mode)，以获得更安全的隔离和更好的扩展性。

不建议在生产环境使用内部模式。由于运行器与 n8n 以同一用户身份运行在同一主机上，逃逸出运行器沙箱的代码将拥有与 n8n 相同的访问权限，包括访问已存储的凭据（见本页顶部的警告）。只在不持有敏感数据的隔离实例上使用内部模式。
:::

### 外部模式 <a id="external-mode"></a>

在外部模式下，由一个[启动器应用（launcher）](https://github.com/n8n-io/task-runner-launcher)按需启动任务运行器并管理其生命周期。通常做法是：在 n8n 旁边添加一个 sidecar 容器，运行包含启动器、JS 任务运行器和 Python 任务运行器的 [`n8nio/runners`](https://hub.docker.com/r/n8nio/runners) 镜像。这个 sidecar 容器独立于 n8n 实例。启动器暴露一个健康检查端点，用于监控任务运行器进程。

![以 sidecar 容器方式部署的任务运行器](/img/b2RlLnBuZw-task-runner-external-mode.png)

使用[队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)时，每个 worker 都需要有自己的任务运行器 sidecar 容器。

## 设置外部模式 <a id="setting-up-external-mode"></a>

在外部模式下，你需要在 n8n 旁边以 sidecar 容器方式运行 `n8nio/runners` 镜像。下面提供一个 docker compose 作为参考。请注意 `n8nio/runners` 镜像的版本必须与 `n8nio/n8n` 镜像一致，且 n8n 版本必须 >=1.111.0。

```yaml
services:
  n8n:
    image: n8nio/n8n:1.111.0
    container_name: n8n-main
    environment:
      - N8N_RUNNERS_ENABLED=true
      - N8N_RUNNERS_MODE=external
      - N8N_RUNNERS_BROKER_LISTEN_ADDRESS=0.0.0.0
      - N8N_RUNNERS_AUTH_TOKEN=your-secret-here
      - N8N_NATIVE_PYTHON_RUNNER=true
    ports:
      - "5678:5678"
    volumes:
      - n8n_data:/home/node/.n8n
    # etc.

  task-runners:
    image: n8nio/runners:1.111.0
    container_name: n8n-runners
    environment:
      - N8N_RUNNERS_TASK_BROKER_URI=http://n8n-main:5679
      - N8N_RUNNERS_AUTH_TOKEN=your-secret-here
      # etc.
    depends_on:
      - n8n

volumes:
  n8n_data:
```

配置分为三层：n8n 容器、runners 容器，以及 runners 容器内部的启动器。

### 在外部模式下配置 n8n 容器 <a id="configuring-n8n-container-in-external-mode"></a>

以下是以外部模式运行的 n8n 容器上可设置的主要环境变量：

:::caution
**功能可用性**

`N8N_RUNNERS_ENABLED` 自 n8n 2.0 起已被弃用，你不再需要设置它。n8n 1.x 仍然支持该变量，此时必须将其设为 `true` 才能启用任务运行器。在 1.x 上不启用任务运行器，会让 Code 节点脚本直接在 n8n 主进程内运行，完全没有隔离。任何持有敏感凭据或数据的实例都不要这样做。
:::

| 环境变量                                               | 说明                                                                                                                                                                          |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_RUNNERS_ENABLED=true`                             | 启用任务运行器。自 n8n 2.0 起弃用，n8n 1.x 仍支持。                                                                                                                           |
| `N8N_RUNNERS_MODE=external`                            | 以外部模式使用任务运行器。                                                                                                                                                    |
| `N8N_RUNNERS_AUTH_TOKEN=<random secure shared secret>` | 任务运行器连接代理时所用的共享密钥。                                                                                                                                          |
| `N8N_RUNNERS_BROKER_LISTEN_ADDRESS=0.0.0.0`            | 默认情况下，任务代理只监听 localhost。使用多容器时（例如配合 Docker Compose），它需要能接受外部连接。                                                                          |

完整的环境变量列表参见[任务运行器环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/task-runners/)。

### 在外部模式下配置 runners 容器 <a id="configuring-runners-container-in-external-mode"></a>

以下是以外部模式运行的 runners 容器上可设置的主要环境变量：

| 环境变量                                               | 说明                                                                                                                                                                                                                        |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_RUNNERS_AUTH_TOKEN=<random secure shared secret>` | 任务运行器连接代理时所用的共享密钥。                                                                                                                                                                                        |
| `N8N_RUNNERS_TASK_BROKER_URI=localhost:5679`           | n8n 实例内任务代理服务器的地址。                                                                                                                                                                                            |
| `N8N_RUNNERS_AUTO_SHUTDOWN_TIMEOUT=15`                 | 任务运行器进程在关闭前等待的非活动秒数。当有新任务需要执行时，启动器会自动再次启动运行器。设为 `0` 可禁用自动关闭。                                                                                                          |

完整的环境变量列表参见[任务运行器环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/task-runners/)。

### 在外部模式下配置 runners 容器中的启动器 <a id="configuring-launcher-in-runners-container-in-external-mode"></a>

启动器从 runners 容器的环境中读取环境变量，并执行以下操作：

* 把启动器自身环境中的环境变量传递给所有运行器（`allowed-env`）
* 在特定运行器上设置特定的环境变量（`env-overrides`）

传递和设置哪些环境变量由 runners 镜像内置的[启动器配置文件](https://github.com/n8n-io/n8n/blob/master/docker/images/runners/n8n-task-runners.json)定义。该配置文件位于容器内的 `/etc/task-runners.json`。想进一步了解启动器配置文件，请参阅[配置文件文档](https://github.com/n8n-io/task-runner-launcher/blob/main/docs/setup.md#config-file)。

默认的启动器配置文件是锁定的，但你可以编辑该文件，例如把一方或三方模块加入允许列表。要自定义启动器配置文件，请挂载到以下路径：

```
path/to/n8n-task-runners.json:/etc/n8n-task-runners.json
```

## 添加额外的依赖 <a id="adding-extra-dependencies"></a>

### 1. 扩展 `n8nio/runners` 镜像 <a id="id-1-extend-the-n8niorunners-image"></a>

你可以扩展 `n8nio/runners` 镜像来为运行器添加额外的依赖。至少需要 `n8nio/runners:1.121.0` 才能这样做。

```dockerfile
FROM n8nio/runners:1.121.0
USER root
RUN cd /opt/runners/task-runner-javascript && pnpm add moment uuid
RUN cd /opt/runners/task-runner-python && uv pip install numpy pandas
COPY n8n-task-runners.json /etc/n8n-task-runners.json
USER runner
```

你还必须把所有一方或三方包加入允许列表，供 Code 节点使用。方法是编辑扩展镜像中的配置文件 `n8n-task-runners.json`，把这些包加进去。

```json
{
  "task-runners": [
    {
      "runner-type": "javascript",
      "env-overrides": {
        "NODE_FUNCTION_ALLOW_BUILTIN": "crypto",         // <-- allowlist Node.js builtin modules here
        "NODE_FUNCTION_ALLOW_EXTERNAL": "moment,uuid",   // <-- allowlist third-party JS packages here
      }
    },
    {
      "runner-type": "python",
      "env-overrides": {
        "PYTHONPATH": "/opt/runners/task-runner-python",
        "N8N_RUNNERS_STDLIB_ALLOW": "json",              // <-- allowlist Python standard library packages here
        "N8N_RUNNERS_EXTERNAL_ALLOW": "numpy,pandas"     // <-- allowlist third-party Python packages here
      }
    }
  ]
}
```

* `NODE_FUNCTION_ALLOW_BUILTIN`：允许的 Node 内置模块的逗号分隔列表。
* `NODE_FUNCTION_ALLOW_EXTERNAL`：允许的 JS 包的逗号分隔列表。
* `N8N_RUNNERS_STDLIB_ALLOW`：允许的 Python 标准库包的逗号分隔列表。
* `N8N_RUNNERS_EXTERNAL_ALLOW`：允许的 Python 包的逗号分隔列表。

### 2. 构建你的自定义镜像 <a id="id-2-build-your-custom-image"></a>

例如，在 n8n 仓库根目录下执行：

```bash
docker buildx build \
  -f docker/images/runners/Dockerfile \
  -t n8nio/runners:custom \
  .
```

### 3. 运行镜像 <a id="id-3-run-the-image"></a>

例如：

```bash
docker run --rm -it \
  -e N8N_RUNNERS_AUTH_TOKEN=test \
  -e N8N_RUNNERS_LAUNCHER_LOG_LEVEL=debug \
  -e N8N_RUNNERS_TASK_BROKER_URI=http://host.docker.internal:5679 \
  -p 5680:5680 \
  n8nio/runners:custom
```

## 相关资源

* [配置 n8n](/deploy/host-n8n/configure-n8n/)
