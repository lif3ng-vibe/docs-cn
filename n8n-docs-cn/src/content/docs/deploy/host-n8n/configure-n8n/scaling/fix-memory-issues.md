---
title: "解决内存问题"
---


n8n 不限制每个节点可获取和处理的数据量。这带来了自由，但当工作流执行所需的内存超过可用内存时，就会导致错误。本页说明如何识别并避免这些错误。

:::note
**仅适用于自托管的 n8n**

本页介绍[自托管 n8n](/deploy/host-n8n/) 时的内存相关错误。如需了解 [n8n Cloud](/deploy/use-n8n-cloud/) 的内存限制，请参阅 [Cloud 数据管理](/deploy/use-n8n-cloud/configure-cloud/manage-your-data/)。
:::

## 识别内存不足的情况 <a id="identifying-out-of-memory-situations"></a>

在某些内存不足的情况下，n8n 会通过错误信息提醒你。例如 **Execution stopped at this node (n8n may have run out of memory while executing it)**（执行已在此节点停止——n8n 在执行该节点时可能已耗尽内存）这类信息。

出现 **Problem running workflow**（工作流运行出错）、**Connection Lost**（连接丢失）或 **503 Service Temporarily Unavailable**（503 服务暂时不可用）等错误信息，说明某个 n8n 实例已不可用。

自托管 n8n 时，服务器日志里你还可能看到 **Allocation failed - JavaScript heap out of memory**（内存分配失败——JavaScript 堆内存溢出）这类错误信息。

在 n8n Cloud 上或使用 n8n 的 Docker 镜像时，遇到此类问题 n8n 会自动重启。而用 npm 运行 n8n 时，你可能需要手动重启。

## 常见原因 <a id="typical-causes"></a>

当某次工作流执行所需的内存超过 n8n 实例的可用内存时，就会出现这类问题。以下因素会增加工作流执行的内存占用：

* [JSON 数据](/build/work-with-data/understand-n8ns-data-structure/)的数量。
* 二进制数据的大小。
* 工作流中的节点数量。
* 有些节点内存开销较大：[Code](/integrations/builtin/core-nodes/n8n-nodes-base-code/) 节点和旧版 Function 节点会显著增加内存消耗。
* 手动或自动执行工作流：手动执行会增加内存消耗，因为 n8n 会为前端复制一份数据。
* 同时运行的其他工作流。

## 避免内存不足的情况 <a id="avoiding-out-of-memory-situations"></a>

遇到内存不足的情况时，有两种选择：要么增加 n8n 可用的内存，要么降低内存消耗。

### 增加可用内存 <a id="increase-available-memory"></a>

自托管 n8n 时，增加 n8n 可用内存意味着为你的 n8n 实例配置更多内存。这可能产生额外的托管服务费用。

在 n8n Cloud 上，你需要升级到更大的套餐。

### 降低内存消耗 <a id="reduce-memory-consumption"></a>

这种方法更复杂，需要重构引发问题的工作流。本节给出一些降低内存消耗的指导建议，但并非所有建议都适用于所有工作流。

* 把要处理的数据拆成更小的块。例如，不要每次执行获取 10,000 行，而是每次执行处理 200 行。
* 尽量避免使用 Code 节点。
* 处理较大量数据时避免手动执行。
* 把工作流拆分成子工作流，并确保每个子工作流只向父工作流返回有限的数据。

拆分工作流乍看之下有些反直觉，因为它通常至少要增加两个节点：用 [Loop Over Items](/integrations/builtin/core-nodes/n8n-nodes-base-splitinbatches/) 节点把条目拆成更小的批次，用 [Execute Workflow](/integrations/builtin/core-nodes/n8n-nodes-base-executeworkflow/) 节点启动子工作流。

不过，只要子工作流负责每个批次的重活、之后只向主工作流返回很小的结果集，就能降低内存消耗。这是因为子工作流只在内存中保存当前批次的数据，处理完内存即被释放。

### 增大老生代内存 <a id="increase-old-memory"></a>

这适用于自托管的 n8n。遇到 **JavaScript heap out of memory**（JavaScript 堆内存溢出）错误时，为 V8 JavaScript 引擎的老生代（old memory）区域分配更多内存往往很有用。为此，可通过 CLI 或 `NODE_OPTIONS` [环境变量](https://nodejs.org/api/cli.html#node_optionsoptions)设置相应的 [V8 选项](https://nodejs.org/api/cli.html#--max-old-space-sizesize-in-megabytes) `--max-old-space-size=SIZE`。

## 相关资源

* [扩缩容](/deploy/host-n8n/configure-n8n/scaling/)
* [测量性能](/deploy/host-n8n/configure-n8n/scaling/measure-performance/)
* [启用队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)
* [控制并发](/deploy/host-n8n/configure-n8n/scaling/control-concurrency/)
* [管理执行数据](/deploy/host-n8n/configure-n8n/scaling/manage-execution-data/)
* [处理二进制数据](/deploy/host-n8n/configure-n8n/scaling/handle-binary-data/)
* [使用外部存储](/deploy/host-n8n/configure-n8n/scaling/use-external-storage/)
