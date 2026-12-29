---
title: "Common issues"
---


本文档记录自动化工作流平台 n8n 中 Ollama Chat Model 节点的常见问题与疑问，包含问题详情和建议的解决方法。

以下是 [Ollama Chat Model 节点](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatollama/)的一些常见错误和问题，以及解决或排查它们的步骤。

## 处理参数 <a id="processing-parameters"></a>

Ollama Chat Model 节点是一个子节点[^1]。在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括[根节点](#user-content-fn-2)[^2]）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 name 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 name 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。

## 无法连接远程 Ollama 实例 <a id="cant-connect-to-a-remote-ollama-instance"></a>

Ollama Chat Model 节点支持 Bearer token 身份验证，可连接到经过身份验证的代理（如 Open WebUI）背后的远程 Ollama 实例。

对于需要远程身份验证的连接，请在 Ollama 凭据中同时配置远程 URL 和 API 密钥。

更多信息参见 [Ollama 凭据说明](/integrations/builtin/credentials/ollama/)。

## 使用 Docker 时无法连接本地 Ollama 实例 <a id="cant-connect-to-a-local-ollama-instance-when-using-docker"></a>

Ollama Chat Model 节点使用 [Ollama 凭据](/integrations/builtin/credentials/ollama/)定义的 base URL 连接本地托管的 Ollama 实例。当你在 Docker 中运行 n8n 或 Ollama 时，需要配置网络，让 n8n 能连接到 Ollama。

Ollama 通常监听 `localhost`（本地网络地址）上的连接。在 Docker 中，默认情况下每个容器都有自己的 `localhost`，只能在容器内部访问。如果 n8n 或 Ollama 运行在容器中，它们就无法通过 `localhost` 连接。

解决方案取决于这两个组件的托管方式。

### 如果只有 Ollama 在 Docker 中 <a id="if-only-ollama-is-in-docker"></a>

如果只有 Ollama 运行在 Docker 中，请在容器内将 Ollama 绑定到 `0.0.0.0`，使其监听所有网络接口（官方镜像已经这样配置了）。

运行容器时，使用 `-p` 标志[发布端口](https://docs.docker.com/engine/network/port-publishing/)。Ollama 默认运行在 11434 端口，因此你的 Docker 命令应类似下面这样：

```shell
docker run -d -v ollama:/root/.ollama -p 11434:11434 --name ollama ollama/ollama
```

配置 [Ollama 凭据](/integrations/builtin/credentials/ollama/)时，`localhost` 地址应该可以直接使用（把 **base URL** 设为 `http://localhost:11434`）。

### 如果只有 n8n 在 Docker 中 <a id="if-only-n8n-is-in-docker"></a>

如果只有 n8n 运行在 Docker 中，请在主机上将 Ollama 绑定到 `0.0.0.0`，使其监听所有网络接口。

如果你在 **Linux** 的 Docker 中运行 n8n，请在启动容器时使用 `--add-host` 标志把 `host.docker.internal` 映射到 `host-gateway`。例如：

```shell
docker run -it --rm --add-host host.docker.internal:host-gateway --name n8n -p 5678:5678 -v n8n_data:/home/node/.n8n n8nio/n8n
```

如果你用的是 Docker Desktop，这一步会自动配置。

配置 [Ollama 凭据](/integrations/builtin/credentials/ollama/)时，使用 `host.docker.internal` 作为主机地址，而不是 `localhost`。例如，要绑定默认端口 11434，可以把 base URL 设为 `http://host.docker.internal:11434`。

### 如果 Ollama 和 n8n 运行在不同的 Docker 容器中 <a id="if-ollama-and-n8n-are-running-in-separate-docker-containers"></a>

把两个容器连接到同一个用户自定义的桥接网络。更多信息参见 Docker 的[桥接网络驱动文档](https://docs.docker.com/engine/network/drivers/bridge/)。Docker 默认的桥接网络无法解析容器名称。在默认桥接网络上使用容器名可能导致 `ENOTFOUND` 错误，即使 Ollama 正在运行也一样。

在 Ollama 容器内，把它配置为监听 `0.0.0.0`。官方 Ollama 镜像已使用此设置。

要连接已有的容器，请按以下步骤操作。把 `<ollama-container>` 和 `<n8n-container>` 替换为你已有容器的名称。运行 `docker ps` 可以查看它们的名称。

1. 创建共享网络：

   ```shell
   docker network create n8n-ollama
   ```
2. 连接 Ollama 容器：

   ```shell
   docker network connect n8n-ollama <ollama-container>
   ```
3. 连接 n8n 容器：

   ```shell
   docker network connect n8n-ollama <n8n-container>
   ```
4. 在 [Ollama 凭据](/integrations/builtin/credentials/ollama/)中，把 **Base URL** 设为 `http://<ollama-container>:11434`。把 `<ollama-container>` 替换为你的 Ollama 容器名称。例如，容器名为 `ollama` 时，使用 `http://ollama:11434`。

两个容器必须都在运行。同一网络上的容器可以直接通信，因此无需把 Ollama 的端口发布到主机。

### 如果 Ollama 和 n8n 运行在同一个 Docker 容器中 <a id="if-ollama-and-n8n-are-running-in-the-same-docker-container"></a>

如果 Ollama 和 n8n 运行在同一个 Docker 容器中，`localhost` 地址不需要任何特殊配置。你可以把 Ollama 配置为监听 localhost，并把 [n8n 中的 Ollama 凭据](/integrations/builtin/credentials/ollama/)的 base URL 配置为使用 localhost：`http://localhost:11434`。

## 报错：connect ECONNREFUSED ::1:11434 <a id="error-connect-econnrefused-111434"></a>

当你的电脑启用了 IPv6，而 Ollama 监听的是 IPv4 地址时，会出现此错误。

要修复它，请把 [Ollama 凭据](/integrations/builtin/credentials/ollama/)中的 base URL 改为连接 `127.0.0.1`（IPv4 专用的本地地址），而不是可能解析为 IPv4 或 IPv6 的 `localhost` 别名：`http://127.0.0.1:11434`。

## Ollama 与 HTTP/HTTPS 代理 <a id="ollama-and-httphttps-proxies"></a>

Ollama 的配置不支持自定义 HTTP agent。这使得很难在自定义 HTTP/HTTPS 代理后面使用 Ollama。视你的代理配置而定，即使设置了 `HTTP_PROXY` 或 `HTTPS_PROXY` 环境变量，它也可能完全无法工作。

更多信息参见 [Ollama 的 FAQ](https://docs.ollama.com/faq#how-do-i-use-ollama-behind-a-proxy)。

[^1]: n8n 集群节点由连接到根节点的一个或多个子节点组成。子节点扩展根节点的功能，提供对特定服务或资源的访问，或提供特定类型的专用处理（例如计算器功能）。

[^2]: 每个 n8n 集群节点包含一个定义集群主要功能的根节点。一个或多个子节点连接到根节点，以扩展其功能。
