---
title: "日志"
description: "用于配置日志记录和诊断数据的环境变量。"
---


用于配置日志记录和诊断数据的环境变量。

:::note
**基于文件的配置**

你可以为单个变量添加 `_FILE` 后缀，将其配置放在单独的文件中提供。详情请参阅[将敏感数据保存在单独的文件中](/deploy/host-n8n/configure-n8n/basic-configuration/#keeping-sensitive-data-in-separate-files)。
:::

本页列出用于设置调试日志的环境变量。详情请参阅[n8n 中的日志记录](/deploy/host-n8n/keep-n8n-running/set-up-logging/)。

## n8n 日志 <a id="n8n-logs"></a>

| 变量                            | 类型                                                           | 默认值                              | 说明                                                                                                                                                                                                                            |
| ------------------------------- | -------------------------------------------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_LOG_LEVEL`                 | Enum string: `info`, `warn`, `error`, `debug`                  | `info`                              | 日志输出级别。详情请参阅[日志级别](/deploy/host-n8n/keep-n8n-running/set-up-logging/#log-levels)。                                                                                          |
| `N8N_LOG_OUTPUT`                | Enum string: `console`, `file`                                 | `console`                           | 日志输出位置。多个值以逗号分隔提供。                                                                                                                                                                                            |
| `N8N_LOG_FORMAT`                | Enum string: `text`, `json`                                    | `text`                              | 使用的日志格式。`text` 输出人类可读的消息；`json` 每行输出一个 JSON 对象，包含消息、级别、时间戳和所有元数据。这对生产环境监控和调试都很有用。                                                                                   |
| `N8N_LOG_CRON_ACTIVE_INTERVAL`  | Number                                                         | `0`                                 | 记录当前活跃 cron 任务的间隔（分钟）。设为 `0` 则禁用。                                                                                                                                                                         |
| `N8N_LOG_FILE_COUNT_MAX`        | Number                                                         | `100`                               | 保留日志文件的最大数量。                                                                                                                                                                                                        |
| `N8N_LOG_FILE_SIZE_MAX`         | Number                                                         | `16`                                | 每个日志文件的最大大小（MB）。                                                                                                                                                                                                  |
| `N8N_LOG_FILE_LOCATION`         | String                                                         | `<n8n-directory-path>/logs/n8n.log` | 日志文件位置。需要将 N8N\_LOG\_OUTPUT 设置为 `file`。                                                                                                                                                                           |
| `DB_LOGGING_ENABLED`            | Boolean                                                        | `false`                             | 是否启用数据库专用日志记录。                                                                                                                                                                                                    |
| `DB_LOGGING_OPTIONS`            | Enum string: `query`, `error`, `schema`, `warn`, `info`, `log` | `error`                             | 数据库日志输出级别。要启用全部日志，请指定 `all`。参阅 [TypeORM 日志选项](/img/WxvZ2dpbmc-5-logging.png)                                      |
| `DB_LOGGING_MAX_EXECUTION_TIME` | Number                                                         | `0`                                 | n8n 记录警告前的最长执行时间（毫秒）。设为 `0` 则禁用长时间运行查询警告。                                                                                                                                                       |
| `CODE_ENABLE_STDOUT`            | Boolean                                                        | `false`                             | 设为 `true` 可将 Code 节点通过 `console.log` 或 `print` 输出的日志发送到进程的 stdout，仅对生产执行生效。                                                                                                                        |
| `NO_COLOR`                      | any                                                            | `undefined`                         | 设为任意值即可输出不带 ANSI 颜色的日志。更多信息请参阅 [no-color.org 网站](https://no-color.org/)。                                                                                                                             |

## 日志流 <a id="log-streaming"></a>

有关此功能的更多信息请参阅[日志流](/administer/observe-and-log/stream-logs-to-external-systems/)。

| 变量                                             | 类型    | 默认值        | 说明                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------------------------------ | ------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `N8N_EVENTBUS_CHECKUNSENTINTERVAL`               | Number  | `0`           | 检查未发送事件消息的频率（毫秒）。在极少数情况下可能会重复发送同一条消息。设为 `0` 则禁用。                                                                                                                                                                                                                                                                                                             |
| `N8N_EVENTBUS_LOGWRITER_SYNCFILEACCESS`          | Boolean | `false`       | 是否所有文件访问都在线程内同步进行（true 表示是，false 表示否）。                                                                                                                                                                                                                                                                                                                                       |
| `N8N_EVENTBUS_LOGWRITER_KEEPLOGCOUNT`            | Number  | `3`           | 保留的事件日志文件数量。                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `N8N_EVENTBUS_LOGWRITER_MAXFILESIZEINKB`         | Number  | `10240`       | 事件日志文件在开启新文件之前的最大大小（千字节）。                                                                                                                                                                                                                                                                                                                                                      |
| `N8N_EVENTBUS_LOGWRITER_LOGBASENAME`             | String  | `n8nEventLog` | 事件日志文件的基本名。设置了 `N8N_EVENTBUS_LOGWRITER_LOGFULLPATH` 时会被忽略。                                                                                                                                                                                                                                                                                                                          |
| `N8N_EVENTBUS_LOGWRITER_LOGFULLPATH`             | String  | `''`          | 事件日志文件的绝对路径。必须以 `.log` 结尾。设置后该路径将原样使用，并覆盖 `N8N_EVENTBUS_LOGWRITER_LOGBASENAME` 与默认的按进程后缀。当多个进程共享同一可写文件系统时，可用它为每个 n8n 进程指定唯一的事件日志路径。详情请参阅[按进程划分的事件日志文件](/administer/observe-and-log/stream-logs-to-external-systems/#per-process-event-log-files)。 |
| `N8N_EVENTBUS_LOGWRITER_MAXTOTALMESSAGESPERFILE` | Number  | `500000`      | 恢复期间从单个事件日志文件解析的最大行数。当事件日志文件包含大量无效行时，可限制内存占用。                                                                                                                                                                                                                                                                                                              |

### 通过环境变量管理日志流目标 <a id="manage-log-streaming-destinations-from-environment-variables"></a>

将 `N8N_LOG_STREAMING_MANAGED_BY_ENV` 设为 `true`，即可通过环境变量管理日志流目标。激活机制的运作方式请参阅[使用环境变量管理实例设置](/deploy/host-n8n/configure-n8n/manage-settings-using-environment-variables/)，每种目标的 JSON 结构请参阅[使用环境变量配置日志流目标](/administer/observe-and-log/stream-logs-to-external-systems/#configure-using-environment-variables)。

| 变量                               | 类型        | 默认值  | 说明                                                                                                                                                                        |
| ---------------------------------- | ----------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_LOG_STREAMING_MANAGED_BY_ENV` | Boolean     | `false` | 设为 `true` 即可通过环境变量管理日志流。为 `true` 时，n8n 会在每次启动时应用日志流变量，并锁定 UI 中对应的控件。                                                             |
| `N8N_LOG_STREAMING_DESTINATIONS`   | JSON string | -       | 日志流目标的 JSON 数组。每个目标都是一个对象，其 `type` 为 `webhook`、`syslog` 或 `sentry`，并包含该类型对应的配置。                                                         |

## 相关资源

* [环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)

