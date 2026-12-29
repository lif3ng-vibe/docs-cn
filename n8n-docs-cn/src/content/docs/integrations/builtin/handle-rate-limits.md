---
title: "处理速率限制"
---


如何在使用 n8n 集成时处理 API 速率限制（rate limit）。

当节点触发 API 速率限制时会报错：可以打开 **Retry On Fail** 进行短间隔重试，或者用 **Loop Over Items** 和 **Wait** 以暂停方式分批发起请求。**Retry On Fail** 最多重试 5 次，每次间隔不超过 5 秒。

API[^1] 速率限制是对请求频率的限制。例如，API 可能限制你每分钟或每天能发起的请求数量。

API 还可能限制单次请求能发送的数据量，或单次响应能返回的数据量。

## 识别速率限制问题 <a id="identify-rate-limit-issues"></a>

当 n8n 节点触发速率限制时会报错。n8n 会在节点输出面板中显示错误信息，其中包括来自服务的错误信息。

如果 n8n 收到服务返回的 429 错误（请求过多），错误信息为 **The service is receiving too many requests from you**。

要查看你所使用服务的速率限制，请参阅该服务的 API 文档。

## 处理集成中的速率限制 <a id="handle-rate-limits-for-integrations"></a>

在 n8n 的集成中处理速率限制有两种方式：使用 Retry On Fail 设置，或者组合使用 [Loop Over Items](/integrations/builtin/core-nodes/n8n-nodes-base-splitinbatches/) 和 [Wait](/integrations/builtin/core-nodes/n8n-nodes-base-wait/) 节点：

* Retry On Fail 会在 API 请求尝试之间加入暂停。
* 用 Loop Over Items 和 Wait 可以把请求数据拆成更小的块，并在请求之间暂停。

### 启用 Retry On Fail <a id="enable-retry-on-fail"></a>

启用 Retry On Fail 后，如果请求第一次失败，节点会自动重试。

1. 打开节点。
2. 选择 **Settings**。
3. 打开 **Retry On Fail** 开关。
4. 配置重试设置。例如，如果 API 允许每秒一个请求，就把 **Wait Between Tries (ms)** 设为 `1000`，让每次重试之间等待 1 秒。

**Retry On Fail 的局限**：**Wait Between Tries** 上限为 5000 ms（5 秒），**Max Tries** 上限为 5 次。HTTP Request 节点不会自动遵循 API 的 `Retry-After` 响应头。对于需要更长延迟的速率限制，请使用分批处理，或将 Loop Over Items 与 Wait 节点组合使用来控制请求频率。

### 使用 Loop Over Items 和 Wait <a id="use-loop-over-items-and-wait"></a>

用 Loop Over Items 节点把输入条目分批，用 Wait 节点在每次请求之间插入暂停。

1. 把 Loop Over Items 节点加在调用 API 的节点之前。配置方法参见 [Loop Over Items](/integrations/builtin/core-nodes/n8n-nodes-base-splitinbatches/)。
2. 把 Wait 节点加在调用 API 的节点之后，再把它连回 Loop Over Items 节点。配置方法参见 [Wait](/integrations/builtin/core-nodes/n8n-nodes-base-wait/)。

例如，要在使用 OpenAI 时处理速率限制，把节点连成循环：

1. 把 **Loop Over Items** 节点的 **loop** 输出连到 **OpenAI** 节点。
2. 把 **OpenAI** 节点连到 **Wait** 节点。
3. 把 **Wait** 节点连回 **Loop Over Items** 节点。

每轮循环把一批条目发送给 OpenAI，然后暂停，再处理下一批：

![用 Loop Over Items 和 Wait 节点控制 OpenAI API 请求节奏的工作流](/img/dhaXQucG5n-loop-wait.png)

## 在 HTTP Request 节点中处理速率限制 <a id="handle-rate-limits-in-the-http-request-node"></a>

HTTP Request 节点内置了处理速率限制和大量数据的设置。

### 分批发送请求 <a id="batch-requests"></a>

用 **Batching** 选项控制节点在暂停前发送多少个请求。**Batch Interval** 设置控制批次之间的延迟。

1. 在 HTTP Request 节点中，选择 **Add Option** > **Batching**。
2. 把 **Items per Batch** 设为每批要处理的输入条目数。每个输入条目都会生成一个单独的 HTTP 请求。
3. 设置 **Batch Interval (ms)**，在批次之间引入延迟。例如，把 **Batch Interval (ms)** 设为 `1000`，让批次之间等待 1 秒。

### 分页获取结果 <a id="paginate-results"></a>

当需要发送的数据量超过单次响应的承受能力时，API 会对结果进行分页。更多关于 HTTP Request 节点分页的信息，参见 [HTTP Request node | Pagination](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/#pagination)。

[^1]: API（application programming interface，应用程序编程接口）提供对服务数据和功能的编程式访问。API 让软件更容易与外部系统交互，通常作为通过浏览器或 UI 访问的传统面向用户界面的替代方案。
