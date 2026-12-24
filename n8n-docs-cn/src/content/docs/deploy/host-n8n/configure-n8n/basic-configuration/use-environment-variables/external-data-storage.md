---
title: "外部数据存储"
description: "为自托管 n8n 实例配置外部数据存储的环境变量。"
---


为自托管 n8n 实例配置外部数据存储的环境变量。

:::note
**基于文件的配置**

你可以为单个变量名追加 `_FILE`，把它的配置放到单独的文件里。详情请参阅[把敏感数据保存在单独的文件中](/deploy/host-n8n/configure-n8n/basic-configuration/#keeping-sensitive-data-in-separate-files)。
:::

使用外部存储存放二进制数据和执行数据的更多信息请参阅[外部存储](/deploy/host-n8n/configure-n8n/scaling/use-external-storage/)。

| Variable                                   | Type    | Default | Description                                                                                                                                                                                                                                                                                     |
| ------------------------------------------ | ------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_EXTERNAL_STORAGE_S3_HOST`             | String  | -       | S3 兼容外部存储中 n8n 存储桶的主机。例如 `s3.us-east-1.amazonaws.com`                                                                                                                                                                                             |
| `N8N_EXTERNAL_STORAGE_S3_BUCKET_NAME`      | String  | -       | S3 兼容外部存储中 n8n 存储桶的名称。                                                                                                                                                                                                                                       |
| `N8N_EXTERNAL_STORAGE_S3_BUCKET_REGION`    | String  | -       | S3 兼容外部存储中 n8n 存储桶的区域。例如 `us-east-1`                                                                                                                                                                                                            |
| `N8N_EXTERNAL_STORAGE_S3_ACCESS_KEY`       | String  | -       | S3 兼容外部存储的访问密钥。                                                                                                                                                                                                                                                    |
| `N8N_EXTERNAL_STORAGE_S3_ACCESS_SECRET`    | String  | -       | S3 兼容外部存储的访问密钥（secret）。                                                                                                                                                                                                                                                |
| `N8N_EXTERNAL_STORAGE_S3_AUTH_AUTO_DETECT` | Boolean | -       | 使用自动凭据检测对外部存储的 S3 调用进行认证。启用后会忽略访问密钥（access key）和访问密钥（secret），改用默认的[凭据提供程序链](https://docs.aws.amazon.com/sdk-for-javascript/v3/developer-guide/setting-credentials-node.html#credchain)。 |

## Azure Blob Storage <a id="azure-blob-storage"></a>

:::note
**功能可用性**

在 Azure Blob Storage 中存储执行数据或二进制数据可用于：

* **自托管：** Business、Enterprise

n8n Cloud 上不可用。添加你的[许可证密钥](/deploy/host-n8n/configure-n8n/manage-your-license/)以解锁该功能。
:::

要把执行数据存入 Azure Blob Storage，把 `N8N_EXECUTION_DATA_STORAGE_MODE` 设为 `azure`。要把二进制数据存入 Azure Blob Storage，把 `N8N_DEFAULT_BINARY_DATA_MODE` 设为 `azure`（请参阅[外部存储](/deploy/host-n8n/configure-n8n/scaling/use-external-storage/#storing-n8ns-binary-data-in-azure-blob-storage)）。同一个容器可以同时存放两者。配置以下变量；`N8N_EXTERNAL_STORAGE_AZURE_CONTAINER_NAME` 始终必填。

认证方式在以下三种中任选其一。n8n 按此顺序检查：

1. **连接字符串**：设置 `N8N_EXTERNAL_STORAGE_AZURE_CONNECTION_STRING`。它的优先级最高，设置后 n8n 会忽略账户名、密钥和自动检测。这是最简单的方式，很适合配合 Azurite 做本地测试。
2. **自动检测**：设置 `N8N_EXTERNAL_STORAGE_AZURE_ACCOUNT_NAME` 并把 `N8N_EXTERNAL_STORAGE_AZURE_AUTH_AUTO_DETECT` 设为 `true`。n8n 会通过 Azure 的 `DefaultAzureCredential` 链（托管标识、环境或 Azure CLI）认证，因此你的 n8n 配置中不含任何密钥。最适合在 Azure 上的生产环境使用。
3. **账户名和密钥**：设置 `N8N_EXTERNAL_STORAGE_AZURE_ACCOUNT_NAME` 和 `N8N_EXTERNAL_STORAGE_AZURE_ACCOUNT_KEY`。

只有使用自定义端点（例如 Azurite 或主权云）时才需要设置 `N8N_EXTERNAL_STORAGE_AZURE_ENDPOINT`。

| Variable                                       | Type    | Default | Description                                                                                                                                              |
| ---------------------------------------------- | ------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_EXTERNAL_STORAGE_AZURE_CONNECTION_STRING` | String  | -       | Azure Blob Storage 的连接字符串。设置后优先于账户名和密钥。                                                       |
| `N8N_EXTERNAL_STORAGE_AZURE_ACCOUNT_NAME`      | String  | -       | 存储账户名。与账户密钥或托管标识配合使用。                                                                                       |
| `N8N_EXTERNAL_STORAGE_AZURE_ACCOUNT_KEY`       | String  | -       | 存储账户密钥。与账户名配合使用。                                                                                                          |
| `N8N_EXTERNAL_STORAGE_AZURE_CONTAINER_NAME`    | String  | -       | 用于存放执行数据和/或二进制数据的 blob 容器名称。Azure Blob Storage 必填。                                               |
| `N8N_EXTERNAL_STORAGE_AZURE_ENDPOINT`          | String  | -       | 自定义 blob 端点，例如用于 Azurite 或主权云。                                                                                       |
| `N8N_EXTERNAL_STORAGE_AZURE_AUTH_AUTO_DETECT`  | Boolean | `false` | 通过 `DefaultAzureCredential`（托管标识、环境或 Azure CLI）认证，而不是账户密钥。启用后会忽略账户密钥。 |

## 相关资源

* [环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)
