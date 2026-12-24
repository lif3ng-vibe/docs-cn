---
title: "常见问题"
---


本文档列出 n8n（一个工作流自动化平台）中 HTTP Request 节点的常见问题与疑问，包含问题描述及建议的解决方案。

以下是 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)的一些常见错误与问题，以及排查或解决步骤。

## Bad request - please check your parameters <a id="bad-request-please-check-your-parameters"></a>

当节点收到表示请求错误的 400 错误时，会显示此错误。此错误最常出现在以下情况：

* 你在 **Query Parameter** 中使用了无效的名称或值。
* 你在 **Query Parameter** 中传数组值，但数组格式不正确。请尝试使用 [**Array Format in Query Parameters**](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/#array-format-in-query-parameters) 选项。

请查阅你所用服务的 API 文档，正确设置查询参数的格式。

## The resource you are requesting could not be found <a id="the-resource-you-are-requesting-could-not-be-found"></a>

当输入的端点 **URL** 无效时，会显示此错误。

原因可能是 URL 拼写错误，或 API 已弃用。请查阅你所用服务的 API 文档，确认端点有效。

## Connection refused (ECONNREFUSED) <a id="connection-refused-econnrefused"></a>

当节点访问了网络上的一台主机，但目标端口上没有监听程序时，会显示此错误。TCP 连接被主动拒绝。这不是 DNS 故障、超时，也不是防火墙丢弃。

在自托管 n8n 上，最常见的原因是 Docker 网络。在 n8n 容器内部，`localhost` 和 `127.0.0.1` 指向容器自身，而不是宿主机。节点向 `http://localhost:5000` 发出的请求会落到 n8n 容器的 5000 端口上，那里没有任何程序监听。

要解决此问题，请用容器能路由到的名称来访问目标：

* **目标在宿主机上，Docker Desktop（Mac 或 Windows）**：在 **URL** 字段中使用 `http://host.docker.internal:<port>`。Docker Desktop 会自动添加这个主机名。
* **目标在宿主机上，Linux**：给容器传入 `--add-host=host.docker.internal:host-gateway`，或在 `docker-compose.yml` 中设置 `extra_hosts`：

  ```yaml
  services:
    n8n:
      image: n8nio/n8n
      extra_hosts:
        - "host.docker.internal:host-gateway"
  ```

  [MySQL 节点](/integrations/builtin/app-nodes/n8n-nodes-base-mysql/common-issues/#cant-connect-to-a-local-mysql-server-when-using-docker)文档中也记录了相同的修复方法。
* **目标是同一 Compose 栈中的另一个容器**：用服务名作为主机名，例如 `http://my-api:5000`。引用容器的内部端口，而不是发布的 `ports:` 映射。

还有一个独立原因出现在 Node.js 17 及以上版本，即使不使用 Docker 也可能出现：`localhost` 会先解析为 IPv6 地址 `::1`，然后才是 `127.0.0.1`。如果目标只绑定在 `127.0.0.1` 上，IPv6 尝试会被拒绝，而回退到 IPv4 在 HTTP Request 节点内并不总能成功。

请在 **URL** 字段中改用 `http://127.0.0.1:<port>`，而不是 `localhost`。

在重新运行工作流之前，可以先进入 n8n 容器，用 `wget` 试一下该 URL 来验证修复效果：

```sh
docker exec -it n8n wget -qO- http://host.docker.internal:5000/health
```

如果容器内的 `wget` 成功，HTTP Request 节点也会成功。如果 `wget` 也返回 "connection refused"，那原因在网络或目标服务，而不是 n8n。

在 n8n Cloud 上，工作流运行在 n8n 的基础设施上。没有 `localhost`，也没有通向你机器上服务的路径。请通过隧道把仅限本地访问的目标暴露出去，并在 HTTP Request 节点中使用公开 URL。

## JSON parameter need to be an valid JSON <a id="json-parameter-need-to-be-an-valid-json"></a>

当你以 JSON 传参、但格式不是有效 JSON 时，会显示此错误。

要解决此问题，请检查你输入的 JSON 是否存在以下问题：

* 用 JSON 检查器或语法解析器测试你的 JSON，找出缺少引号、多逗号或少逗号、数组格式错误、多括号或少括号等问题。
* 如果你在节点中使用了 **Expression**，请确保把整个 JSON 用双层花括号包裹，例如：

  ```
  {{
      {
      "myjson":
      {
          "name1": "value1",
          "name2": "value2",
          "array1":
              ["value1","value2"]
      }
      }
  }}
  ```

## Forbidden - perhaps check your credentials <a id="forbidden-perhaps-check-your-credentials"></a>

当节点收到表示身份验证失败的 403 错误时，会显示此错误。

要解决此问题，请检查所选凭据，确保可以用它完成身份验证。你可能需要：

* 更新权限或作用域（scope），让你的 API key 或账号能执行所选操作。
* 换一种方式设置通用凭据的格式。
* 重新生成一个具有相应权限或作用域的 API key 或令牌。

## 429 - The service is receiving too many requests from you <a id="id-429-the-service-is-receiving-too-many-requests-from-you"></a>

当节点从所调用的服务收到 [429 错误](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/429)时，会显示此错误。这通常意味着你已触发该服务的速率限制。更多信息参见[处理 API 速率限制](/integrations/builtin/handle-rate-limits/)页面。

要解决此错误，可以使用 HTTP Request 节点的以下内置选项：

### Batching <a id="batching"></a>

用此选项分批发送请求，并在批次之间引入延迟。

1. 在 HTTP Request 节点中，选择 **Add Option > Batching**。
2. 把 **Items per Batch** 设为每批要处理的输入条目数。每个输入条目都会生成一个单独的 HTTP 请求。
3. 把 **Batch Interval (ms)** 设为请求之间的延迟（毫秒）。例如，要每秒向 API 发送一个请求，把 **Batch Interval (ms)** 设为 `1000`。

### Retry on Fail <a id="retry-on-fail"></a>

用此选项在失败尝试后重试节点。

1. 在 HTTP Request 节点中，进入 **Settings** 并启用 **Retry on Fail**。
2. 把 **Max Tries** 设为 n8n 重试节点的最大次数。
3. 把 **Wait Between Tries (ms)** 设为重试之间期望的延迟（毫秒）。例如，要在重试请求前等待一秒，把 **Wait Between Tries (ms)** 设为 `1000`。

## Your uploaded file arrives with the wrong file name <a id="your-uploaded-file-arrives-with-the-wrong-file-name"></a>

当你以 **Body Content Type** 设为 **Form-Data** 的方式发送文件时，n8n 会从二进制数据中取 `multipart/form-data` 部分的文件名，而不是从 **Name** 字段取。**Name** 只设置表单字段名。如果二进制数据没有文件名，n8n 会发送 `file`。

当接收 API 按文件名而不是表单字段名识别上传内容，或要求特定名称或扩展名时，这一点很重要。请求能到达，但 API 会拒绝它，通常报 400 错误说缺少文件。例如，[Convert to File 节点](/integrations/builtin/core-nodes/n8n-nodes-base-converttofile/)的 **Convert to Text File** 操作默认把输出命名为 `file.txt`，于是期望 `index.html` 的 API 就找不到它。

要解决此问题，请在 HTTP Request 节点之前在二进制数据上设置文件名：

* 在 Convert to File 节点中，把 **File Name** 选项设为 API 期望的名称。
* 在 [Code 节点](/integrations/builtin/core-nodes/n8n-nodes-base-code/)中，在二进制属性上设置文件名：

```javascript
for (const item of $input.all()) {
	item.binary.data.fileName = 'index.html';
}
return $input.all();
```

n8n 会把二进制数据上存储的 MIME 类型复制到该部分的 `Content-Type` 中，所以如果你的 API 会检查它，也要一并设置。

## Unsupported media type (415) when you send a file <a id="unsupported-media-type-415-when-you-send-a-file"></a>

当 API 期望 `multipart/form-data` 而请求体不是 multipart 时，会显示此错误。

**Body Content Type > n8n Binary File** 会把文件作为整个请求体发送。n8n 把 `Content-Type` 设为二进制数据上存储的 MIME 类型（没有则设为 `application/octet-stream`），并且不会添加 multipart 封装和边界（boundary）。只接受 multipart 上传的 API 会拒绝这种请求。

要把同一个文件作为 multipart 上传发送：

1. 把 **Body Content Type** 设为 **Form-Data**。
2. 添加一个 **Body Parameters** 条目，把它的 **Type** 设为 **n8n Binary File**。
3. 把 **Name** 设为 API 文档中的表单字段名。
4. 把 **Input Data Field Name** 设为存放文件的二进制属性，例如 `data`。
