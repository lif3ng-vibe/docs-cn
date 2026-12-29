---
title: "二进制数据"
description: "用环境变量为自托管 n8n 实例自定义二进制数据的存储模式和路径。"
---


用环境变量为自托管 n8n 实例自定义二进制数据的存储模式和路径。

:::note
**基于文件的配置**

你可以为单个变量名追加 `_FILE`，把它的配置放到单独的文件里。详情请参阅[把敏感数据保存在单独的文件中](/deploy/host-n8n/configure-n8n/basic-configuration/#keeping-sensitive-data-in-separate-files)。
:::

默认情况下，n8n 把二进制数据存储在文件系统中，队列模式下则存入数据库。在自托管的 Business 和 Enterprise 套餐中，你可以选择改用外部服务。使用外部存储存放二进制数据的更多信息请参阅[外部存储](/deploy/host-n8n/configure-n8n/scaling/use-external-storage/)。

| Variable                                 | Type   | Default                                 | Description                                                                                                                                                                                                                                                                                                                                                                                               |
| ---------------------------------------- | ------ | --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_AVAILABLE_BINARY_DATA_MODES`        | String | `filesystem`                            | 可用的二进制数据模式列表，逗号分隔。                                                                                                                                                                                                                                                                                                                                                    |
| `N8N_BINARY_DATA_DATABASE_MAX_FILE_SIZE` | Number | `512`                                   | 当 `N8N_DEFAULT_BINARY_DATA_MODE` 为 `database` 时，n8n 可存储的单个文件的最大大小（单位 MiB）。不能超过数据库单列的上限 `1024`，更大的文件会存储失败。                                                                                                                                                                                                                    |
| `N8N_BINARY_DATA_STORAGE_PATH`           | String | `N8N_USER_FOLDER/storage`               | 已弃用。请改用 `N8N_STORAGE_PATH`。n8n 存放二进制数据的路径。                                                                                                                                                                                                                                                                                                                        |
| `N8N_DEFAULT_BINARY_DATA_MODE`           | String | `filesystem`（队列模式下为 `database`） | 默认的二进制数据模式。设为 `filesystem` 使用文件系统，`s3` 使用 AWS S3，`azure` 使用 Azure Blob Storage，`database` 使用数据库。注意，二进制数据清理只作用于当前启用的二进制数据模式。例如，实例之前把数据存在 S3，后来切换到 filesystem 模式，n8n 只会清理文件系统中的二进制数据。这一点未来可能变化。 |

## 相关资源

* [环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)
