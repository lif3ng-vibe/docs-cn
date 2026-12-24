---
title: "源码管理"
description: "用于设置源码管理配置中默认 SSH 密钥类型的环境变量。"
---


用于设置源码管理配置中默认 SSH 密钥类型的环境变量。

:::note
**基于文件的配置**

你可以为单个变量添加 `_FILE` 后缀，将其配置放在单独的文件中提供。详情请参阅[将敏感数据保存在单独的文件中](/deploy/host-n8n/configure-n8n/basic-configuration/#keeping-sensitive-data-in-separate-files)。
:::

n8n 使用基于 Git 的源码管理来支持多环境。有关如何将 Git 仓库链接到 n8n 实例并配置源码管理的更多信息，请参阅[源码管理与环境](/administer/use-source-control-and-environments/set-up-source-control/)。

| 变量                                     | 类型   | 默认值    | 说明                                                                                                                                                                       |
| ---------------------------------------- | ------ | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_SOURCECONTROL_DEFAULT_SSH_KEY_TYPE` | String | `ed25519` | 设为 `rsa` 可让 RSA 成为[源码管理配置](/administer/use-source-control-and-environments/set-up-source-control/)中默认的 SSH 密钥类型。 |

## 相关资源

* [环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)

