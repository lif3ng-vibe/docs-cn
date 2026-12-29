---
title: "外部钩子"
description: "把外部钩子集成到自托管 n8n 实例的环境变量。"
---


把外部钩子集成到自托管 n8n 实例的环境变量。

:::note
**基于文件的配置**

你可以为单个变量名追加 `_FILE`，把它的配置放到单独的文件里。详情请参阅[把敏感数据保存在单独的文件中](/deploy/host-n8n/configure-n8n/basic-configuration/#keeping-sensitive-data-in-separate-files)。
:::

你可以定义外部钩子（external hooks），让 n8n 在特定操作运行时执行它们。包括可用钩子和文件格式在内的完整参考请参阅[外部钩子](/deploy/host-n8n/configure-n8n/external-hooks/)。

| Variable                        | Type   | Default | Description                                                                                                                            |
| ------------------------------- | ------ | ------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `EXTERNAL_HOOK_FILES`           | String | -       | 包含后端外部钩子的文件。多个文件以 `EXTERNAL_HOOK_FILES_SEPARATOR` 定义的字符分隔。 |
| `EXTERNAL_HOOK_FILES_SEPARATOR` | String | `:`     | `EXTERNAL_HOOK_FILES` 的分隔字符。在 Windows 上使用 `;`，以避免与 `C:\` 这类盘符路径冲突。               |
| `EXTERNAL_FRONTEND_HOOKS_URLS`  | String | -       | 包含前端外部钩子的文件的 URL。多个 URL 以冒号分隔（"`:`"）。                             |

## 相关资源

* [环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)
