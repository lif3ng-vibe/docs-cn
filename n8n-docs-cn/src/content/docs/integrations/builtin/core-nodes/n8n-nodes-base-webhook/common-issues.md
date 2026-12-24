---
title: "常见问题"
---


本文介绍 n8n（一个工作流自动化平台）中 Webhook 节点的常见问题与疑问，包含问题的具体说明和建议的解决方法。

以下是 [Webhook 节点](/integrations/builtin/core-nodes/n8n-nodes-base-webhook/)的一些常见问题与疑问，以及建议的解决方法。

## 监听多个 HTTP 方法 <a id="listen-for-multiple-http-methods"></a>

默认情况下，Webhook 节点只接受使用单一方法的调用。例如，它可以接受 GET 或 POST 请求，但不能同时接受两者。如果要接受多种方法的调用：

1. 打开节点 **Settings**。
2. 开启 **Allow Multiple HTTP Methods**。
3. 回到 **Parameters**。默认情况下，节点现在接受 GET 和 POST 调用。可以在 **HTTP Methods** 字段中添加其他方法。

Webhook 节点为每个方法提供一个输出，因此可以根据方法执行不同的操作。

## 用 HTTP Request 节点触发 Webhook 节点 <a id="use-the-http-request-node-to-trigger-the-webhook-node"></a>

[HTTP Request](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) 节点向你指定的 URL 发出 HTTP 请求。

1. 创建一个新工作流。
2. 把 HTTP Request 节点添加到工作流中。
3. 从 **Request Method** 下拉列表中选择一个方法。例如，如果你的 Webhook 节点中 **HTTP method** 选的是 GET，就在 HTTP Request 节点中选择 GET 作为请求方法。
4. 复制 Webhook 节点中的 URL，粘贴到 HTTP Request 节点的 **URL** 字段中。
5. 如果 webhook 节点使用的是测试 URL：先执行带 Webhook 节点的工作流。
6. 执行 HTTP Request 节点。

## 用 curl 触发 Webhook 节点 <a id="use-curl-to-trigger-the-webhook-node"></a>

可以用 [curl](https://curl.se/) 发出触发 Webhook 节点的 HTTP 请求。

:::note
在示例中，把 `<https://your-n8n.url/webhook/path>` 替换为你的 webhook URL。\
示例发出的是 GET 请求。你可以使用在 **HTTP Method** 中设置的任意 HTTP 方法。
:::

发出不带任何参数的 HTTP 请求：

```sh
curl --request GET <https://your-n8n.url/webhook/path>
```

发出带 body 参数的 HTTP 请求：

```sh
curl --request POST <https://your-n8n.url/webhook/path> --data 'key=value'
```

发出带 header 参数的 HTTP 请求：

```sh
curl --request GET <https://your-n8n.url/webhook/path> --header 'key=value'
```

发出用于发送文件的 HTTP 请求：

```sh
curl --request POST <https://your-n8n.url/webhook/path> --form 'key=@/path/to/file'
```

把 `/path/to/file` 替换为你要发送的文件的路径。

## 发送 string 类型的响应 <a id="send-a-response-of-type-string"></a>

默认情况下，响应格式为 JSON 或数组。要发送 string 类型的响应：

1. 选择 **Response Mode** > **When Last Node Finishes**。
2. 选择 **Response Data** > **First Entry JSON**。
3. 选择 **Add Option** > **Property Name**。
4. 输入包含响应内容的属性名。默认为 `data`。
5. 把 [Edit Fields 节点](/integrations/builtin/core-nodes/n8n-nodes-base-set/)连接到 Webhook 节点。
6. 在 Edit Fields 节点中，选择 **Add Value** > **String**。
7. 在 **Name** 字段中输入属性名。该名称应与第 4 步的属性名一致。
8. 在 **Value** 字段中输入字符串值。
9. 把 **Keep Only Set** 开关打开（绿色）。

调用 Webhook 时，它会发送来自 Edit Fields 节点的字符串响应。

## Test URL 与 Production URL 的区别 <a id="test-url-versus-production-url"></a>

n8n 会为每个 Webhook 节点生成两个 **Webhook URL**：**Test URL** 和 **Production URL**。

构建或测试工作流时使用 **Test URL**。准备好在生产环境中使用 webhook URL 后，改用 **Production URL**。

| **URL 类型**   | **如何触发**                                                               | **监听时长**                  | **编辑器 UI 中是否显示数据**？ |
| -------------- | -------------------------------------------------------------------------- | ----------------------------- | :--------------------------: |
| Test URL       | 选择 **Listen for test event** 并从来源触发一个测试事件。                  | 120 秒                        |               ✅              |
| Production URL | 发布工作流                                                                 | 直到工作流取消发布            |               ❌              |

更多信息参见[工作流开发](/integrations/builtin/core-nodes/n8n-nodes-base-webhook/workflow-development/)。

## 白名单中的 IP 地址无法连接 <a id="ip-addresses-in-whitelist-are-failing-to-connect"></a>

如果无法从 IP 白名单中的地址连接，请检查 n8n 是否运行在反向代理之后。

如果是，请把 `N8N_PROXY_HOPS` [环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)设置为 n8n 前面反向代理的层数。

## 每个路径和方法只能有一个 webhook <a id="only-one-webhook-per-path-and-method"></a>

n8n 只允许为每个路径和 HTTP 方法组合注册一个 webhook（例如对 `/my-request` 的 `GET` 请求）。这样可以避免无法确定由哪个 webhook 接收请求的问题。

如果收到提示所选路径和方法已被占用的消息，可以：

* 取消发布包含冲突 webhook 的工作流。
* 修改其中一个冲突 webhook 的路径和/或方法。

## n8n Cloud 上的超时 <a id="timeouts-on-n8n-cloud"></a>

n8n Cloud 使用 Cloudflare 防御恶意流量。如果 webhook 未能在 100 秒内响应，传入请求会以 [524 状态码](https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-524/)失败。

因此，对于可能超过此限制的长时间运行的任务，你可能需要配置两个独立的 webhook 来引入轮询逻辑：

* 一个 webhook 启动长时间运行的任务并立即响应。
* 另一个 webhook 供你按时间间隔调用，查询任务状态，并在任务完成后获取结果。
