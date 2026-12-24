---
title: "工作流"
description: "用于配置 n8n 中工作流的环境变量，包括默认命名、入门引导偏好、标签管理和调用方策略设置。"
---


用于配置 n8n 中工作流的环境变量，包括默认命名、入门引导偏好、标签管理和调用方策略设置。

:::note
**基于文件的配置**

你可以为单个变量添加 `_FILE` 后缀，将其配置放在单独的文件中提供。详情请参阅[将敏感数据保存在单独的文件中](/deploy/host-n8n/configure-n8n/basic-configuration/#keeping-sensitive-data-in-separate-files)。
:::

| 变量                                        | 类型    | 默认值                   | 说明                                                                                                                                                                                                                        |
| ------------------------------------------- | ------- | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_ONBOARDING_FLOW_DISABLED`              | Boolean | `false`                  | 是否在创建新工作流时禁用入门引导提示（true）或不禁用（false）。                                                                                                                                                             |
| `N8N_WORKFLOW_ACTIVATION_BATCH_SIZE`        | Number  | `1`                      | 启动期间同时发布（激活）多少个工作流。                                                                                                                                                                                      |
| `N8N_WORKFLOW_CALLER_POLICY_DEFAULT_OPTION` | String  | `workflowsFromSameOwner` | 哪些工作流可以调用某个工作流。可选值：`any`、`none`、`workflowsFromAList`、`workflowsFromSameOwner`。此功能需要[工作流共享](/build/manage-workflows/share-with-others/)。 |
| `N8N_WORKFLOW_TAGS_DISABLED`                | Boolean | `false`                  | 是否禁用工作流标签（true）或启用标签（false）。                                                                                                                                                                             |
| `WORKFLOWS_DEFAULT_NAME`                    | String  | `My workflow`            | 新工作流使用的默认名称。                                                                                                                                                                                                    |

## 相关资源

* [环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)

