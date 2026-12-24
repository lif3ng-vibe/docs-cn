---
title: "设置日志"
---


日志是调试的重要功能。n8n 使用 [winston](https://www.npmjs.com/package/winston) 日志库。

:::note
**功能可用性**

本文介绍的所有日志选项（日志流除外）可用于：

* **n8n Cloud**：所有套餐
* **自托管**：所有版本

[日志流](/administer/observe-and-log/stream-logs-to-external-systems/)可用于：

* **n8n Cloud**：Enterprise
* **自托管**：Enterprise
  :::

## 如何在 n8n 中设置日志？ <a id="setup"></a>

要在 n8n 中设置日志，你需要设置以下环境变量（也可以在[配置文件](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)中设置这些值）

| 配置文件中的设置          | 对应环境变量            | 说明                                                                                                                                                                                                       |
| --------------------------------- | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| n8n.log.level                     | N8N\_LOG\_LEVEL             | 日志输出级别。可用选项（从低到高）为 error、warn、info 和 debug。默认值为 `info`。关于这些选项的更多信息，请参阅[日志级别](#log-levels)。                                                                  |
| n8n.log.output                    | N8N\_LOG\_OUTPUT            | 日志输出位置。可用选项为 `console` 和 `file`，可用逗号（`,`）分隔设置多个值。默认使用 `console`。                                                                                                            |
| n8n.log.file.location             | N8N\_LOG\_FILE\_LOCATION    | 日志文件位置，仅在日志输出设为 file 时使用。默认为 `<n8nFolderPath>/logs/n8n.log`。                                                                                                                          |
| n8n.log.file.fileSizeMax          | N8N\_LOG\_FILE\_SIZE\_MAX   | 每个日志文件的最大大小（MB）。默认为 16 MB。                                                                                                                                                                |
| n8n.log.file.fileCountMax         | N8N\_LOG\_FILE\_COUNT\_MAX  | 保留的日志文件数量上限。默认值为 100。使用 worker 时应设置此值。                                                                                                                                            |

```bash
# 把日志级别设为 'debug' <a id="set-the-logging-level-to-debug"></a>
export N8N_LOG_LEVEL=debug

# 把日志同时输出到控制台和日志文件 <a id="set-log-output-to-both-console-and-a-log-file"></a>
export N8N_LOG_OUTPUT=console,file

# 设置日志文件的保存位置 <a id="set-a-save-location-for-the-log-file"></a>
export N8N_LOG_FILE_LOCATION=/home/jim/n8n/logs/n8n.log

# 把每个日志文件的最大大小设为 50 MB <a id="set-a-50-mb-maximum-size-for-each-log-file"></a>
export N8N_LOG_FILE_SIZE_MAX=50

# 把保留的日志文件数量上限设为 60 <a id="set-60-as-the-maximum-number-of-log-files-to-be-kept"></a>
export N8N_LOG_FILE_COUNT_MAX=60
```

### 日志级别 <a id="log-levels"></a>

n8n 使用标准日志级别来报告：

* `silent`：什么都不输出
* `error`：只输出错误，别的不输出
* `warn`：输出错误和警告消息
* `info`：包含关于进展的有用信息
* `debug`：最详细的输出。n8n 会输出大量信息，帮助你调试问题。

## 如何在开发过程中添加日志？ <a id="development"></a>

开发过程中添加日志消息是一种良好实践，有助于调试错误。要为开发配置日志，请按下面的指南操作。

### 实现细节 <a id="implementation-details"></a>

n8n 使用位于 `workflow` 包中的 `LoggerProxy` 类。传入一个 `Logger` 实例调用 `LoggerProxy.init()`，即可在使用前完成该类的初始化。

初始化过程只发生一次。[`start.ts`](https://github.com/n8n-io/n8n/blob/master/packages/cli/src/commands/start.ts) 文件已经替你完成了这个过程。如果你要从零创建一个新命令，则需要自行初始化 `LoggerProxy` 类。

`Logger` 实现创建于 `cli` 包之后，可以通过调用导出模块中的 `getInstance` 便捷方法来获取它。

查看 [start.ts](https://github.com/n8n-io/n8n/blob/master/packages/cli/src/commands/start.ts) 文件，进一步了解这个过程的运作方式。

### 添加日志 <a id="adding-logs"></a>

`LoggerProxy` 类在项目中完成初始化后，你就可以把它导入任何其他文件并添加日志。

系统为所有日志级别提供了便捷方法，因此可以随时用 `Logger.<logLevel>('<message>', ...meta)` 的格式添加新日志，其中 `meta` 表示除 `message` 之外所需的任意附加属性。

在上面的示例中，我们使用了[上文](#log-levels)介绍的标准日志级别。`message` 参数是字符串，`meta` 是数据对象。

```js
// You have to import the LoggerProxy. We rename it to Logger to make it easier

import {
	LoggerProxy as Logger
} from 'n8n-workflow';

// Info-level logging of a trigger function, with workflow name and workflow ID as additional metadata properties

Logger.info(`Polling trigger initiated for workflow "${workflow.name}"`, {workflowName: workflow.name, workflowId: workflow.id});
```

创建新的日志记录时，有几条有用的标准值得记牢：

* 把日志消息写得尽可能人类可读。例如，始终用引号包住名称。
* 在日志消息和元数据中重复信息（如上例中的工作流名称）是有益的：消息更易搜索，元数据更易过滤。
* 在所有日志中包含多个 ID（例如 `executionId`、`workflowId` 和 `sessionId`）。
* 使用节点类型而不是节点名称（或两者都写），这样更一致，也更容易搜索。

## 前端日志可用吗？ <a id="front-end-logs"></a>

目前前端日志尚不可用。在 `editor-ui` 包中使用 `Logger` 或 `LoggerProxy` 会报错。该功能将在未来的版本中实现。

## 相关资源

* [让 n8n 持续运行](/deploy/host-n8n/keep-n8n-running/)
* [监控 n8n](/deploy/host-n8n/keep-n8n-running/monitor-n8n/)
* [排查执行计数问题](/deploy/host-n8n/keep-n8n-running/troubleshoot-execution-counts/)
* [用 Grafana 可视化指标](/deploy/host-n8n/keep-n8n-running/visualize-metrics-with-grafana/)
* [备份与恢复](/deploy/host-n8n/keep-n8n-running/backup-and-restore/)
* [更新 n8n](/deploy/host-n8n/keep-n8n-running/update-n8n/)
* [用 OpenTelemetry 追踪执行](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/)

