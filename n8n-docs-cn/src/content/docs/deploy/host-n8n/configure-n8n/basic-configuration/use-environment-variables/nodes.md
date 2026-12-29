---
title: "节点"
description: "用于配置自托管 n8n 中节点管理和节点专属限制的环境变量。"
---


用于配置自托管 n8n 中节点管理和节点专属限制的环境变量。

:::note
**基于文件的配置**

你可以为单个变量添加 `_FILE` 后缀，将其配置放在单独的文件中提供。详情请参阅[将敏感数据保存在单独的文件中](/deploy/host-n8n/configure-n8n/basic-configuration/#keeping-sensitive-data-in-separate-files)。
:::

本页列出在 n8n 中管理节点[^1]的环境变量配置选项，包括指定要加载或排除的节点、在 Code 节点中导入内置或外部模块、启用社区节点，以及配置节点专属限制。

## 节点与社区节点设置 <a id="nodes-and-community-node-settings"></a>

| 变量                                      | 类型             | 默认值                                                                     | 说明                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ----------------------------------------- | ---------------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_COMMUNITY_PACKAGES_AUTH_TOKEN`       | String           | -                                                                          | 私有 npm registry 的身份验证令牌。与 `N8N_COMMUNITY_PACKAGES_REGISTRY` 配合使用，在从私有 registry 安装社区节点时对请求进行身份验证。                                                                                                                                                                                                                                                                                                   |
| `N8N_COMMUNITY_PACKAGES_ENABLED`          | Boolean          | `true`                                                                     | 启用（true）或禁用（false）安装和加载社区节点的功能。设为 false 时，无论各自设置如何，已验证和未验证的社区包都将不可用。                                                                                                                                                                                                                                                                                                               |
| `N8N_COMMUNITY_PACKAGES_PREVENT_LOADING`  | Boolean          | `false`                                                                    | 阻止（true）或允许（false）在实例启动时加载已安装的社区节点。当某个有故障的节点导致实例无法启动时可以使用此变量。                                                                                                                                                                                                                                                                                                                        |
| `N8N_COMMUNITY_PACKAGES_REGISTRY`         | String           | `https://registry.npmjs.org`                                               | 用于拉取社区包的 NPM registry URL（需要许可证）。                                                                                                                                                                                                                                                                                                                                                                                       |
| `N8N_CUSTOM_EXTENSIONS`                   | String           | -                                                                          | 指定包含你的自定义节点的目录路径。                                                                                                                                                                                                                                                                                                                                                                                                      |
| `N8N_OVERRIDE_SOFT_EXCLUDE`               | Array of strings | -                                                                          | 当 n8n 因安全原因禁用某些节点类型或将其视为已弃用时，仍然保持可用的节点类型，例如 `N8N_OVERRIDE_SOFT_EXCLUDE: "[\"n8n-nodes-base.git\"]"`。所列节点的 AI 工具版本也同样保持可用。在每个 n8n 进程（包括 worker 和 webhook 进程）上设置相同的值，然后重启 n8n。与 `NODES_INCLUDE` 不同，它不会限制其他节点的加载。自 n8n 3.8.0 起可用。 |
| `N8N_PYTHON_ENABLED`                      | Boolean          | `true`                                                                     | 是否在 Code 节点上启用 Python 执行。                                                                                                                                                                                                                                                                                                                                                                                                    |
| `N8N_UNVERIFIED_PACKAGES_ENABLED`         | Boolean          | `false`                                                                    | 当 `N8N_COMMUNITY_PACKAGES_ENABLED` 为 true 时，此变量控制是否启用从 NPM registry 安装和使用未验证社区节点（true）或禁用（false）。                                                                                                                                                                                                                                                                                                      |
| `N8N_VERIFIED_PACKAGES_ENABLED`           | Boolean          | `true`                                                                     | 当 `N8N_COMMUNITY_PACKAGES_ENABLED` 为 true 时，此变量控制是在节点面板中显示已验证社区节点以供安装和使用（true），还是将其隐藏（false）。                                                                                                                                                                                                                                                                                                |
| `NODE_FUNCTION_ALLOW_BUILTIN`             | String           | -                                                                          | 允许用户在 Code 节点中导入指定的内置模块。使用 \* 表示允许全部。n8n 默认禁用导入模块。                                                                                                                                                                                                                                                                                                                                                  |
| `NODE_FUNCTION_ALLOW_EXTERNAL`            | String           | -                                                                          | 允许用户在 Code 节点中导入指定的外部模块（来自 `n8n/node_modules`）。n8n 默认禁用导入模块。                                                                                                                                                                                                                                                                                                                                             |
| `NODES_ERROR_TRIGGER_TYPE`                | String           | `n8n-nodes-base.errorTrigger`                                              | 指定用作错误触发器（Error Trigger）的节点类型。                                                                                                                                                                                                                                                                                                                                                                                         |
| `NODES_EXCLUDE`                           | Array of strings | `[\"n8n-nodes-base.executeCommand\", \"n8n-nodes-base.localFileTrigger\"]` | 指定不加载哪些节点。例如，要阻止加载在用户不可信时可能构成安全风险的节点：`NODES_EXCLUDE: "[\"n8n-nodes-base.executeCommand\", \"@n8n/n8n-nodes-langchain.lmChatDeepSeek\"]"`。要启用全部节点，请指定 `NODES_EXCLUDE: "[]"`。                                                                                                                                                                                                             |
| `NODES_INCLUDE`                           | Array of strings | -                                                                          | 指定要加载哪些节点。                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `NODES_MERGE_SQL_SANDBOX_MEMORY_LIMIT_MB` | Number           | `64`                                                                       | Merge 节点 SQL 沙箱的内存限制（MB）。当"通过 SQL 合并"（Combine by SQL）在大数据集上失败且实例内存充足时，可调高此值。                                                                                                                                                                                                                                                                                                                   |

## 压缩节点设置 <a id="compression-node-settings"></a>

| 变量                                               | 类型   | 默认值      | 说明                                                                 |
| -------------------------------------------------- | ------ | ----------- | -------------------------------------------------------------------- |
| `N8N_COMPRESSION_NODE_MAX_DECOMPRESSED_SIZE_BYTES` | Number | `268435456` | 解压输出的最大总大小（字节）。默认为 256 MiB。                       |
| `N8N_COMPRESSION_NODE_MAX_ZIP_ENTRIES`             | Number | `1000`      | ZIP 压缩包允许的最大条目数。                                         |

## 管理已安装的社区包 <a id="manage-installed-community-packages"></a>

:::note
**功能可用性**

通过环境变量管理已安装社区包的功能自 n8n 2.21.0 起可用。
:::

通过环境变量预先配置要安装的[社区包](/integrations/community-nodes/installation-and-management/)。`*_MANAGED_BY_ENV` 模式请参阅[使用环境变量管理实例设置](/deploy/host-n8n/configure-n8n/manage-settings-using-environment-variables/)。

| 变量                                    | 类型        | 默认值  | 说明                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| --------------------------------------- | ----------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_COMMUNITY_PACKAGES_MANAGED_BY_ENV` | Boolean     | `false` | 设为 `true` 即可通过环境变量管理已安装的社区包。为 `true` 时，n8n 会在每次启动时将已安装的包与 `N8N_COMMUNITY_PACKAGES` 对齐：安装缺失的包、修正版本，并**卸载所有已安装但不在列表中的包**。**社区节点**设置页面将变为只读：启用期间你无法在 UI 中安装、更新或卸载包。                                                                                                                                     |
| `N8N_COMMUNITY_PACKAGES`                | JSON string | -       | 要安装的社区包的 JSON 数组。每一项都是一个对象，包含 `name`（必填）以及可选的 `version` 和 `checksum` 字段。也可以把版本嵌入名称中，写成 `<package-name>@<version>`。各字段的完整说明请参阅[环境变量安装](/integrations/community-nodes/installation-and-management/environment-variable-installation/)。                                                                                   |

## 相关资源

* [环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)

[^1]: 在 n8n 中，节点是你组合起来创建工作流的独立组件。节点定义工作流何时运行，让你能够获取、发送和处理数据，可以定义流程控制逻辑，并能连接外部服务。

