---
title: "使用外部存储"
description: "为 n8n 实例在外部存储二进制数据和执行数据。"
---


为你的 n8n 实例在外部存储二进制数据和执行数据。

:::note
**功能可用性**

外部存储适用于：

* **自托管**：Business、Enterprise

n8n Cloud 不提供此功能。
:::

n8n 可以把工作流执行产生的二进制数据和执行数据存储在外部。当你不想依赖数据库或文件系统存放大量数据时，这个功能很有用。

## 将 n8n 的二进制数据存入 S3 <a id="storing-n8ns-binary-data-in-s3"></a>

n8n 支持 [AWS S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html) 作为外部存储，存放工作流执行产生的二进制数据。你也可以使用其他 S3 兼容服务，如 Cloudflare R2 和 Backblaze B2，但 n8n 不官方支持这些服务。

:::note
**功能可用性**

S3 二进制数据存储适用于：

* **自托管**：Business、Enterprise

n8n Cloud 不提供此功能。

启用外部存储之前，请先激活你的[许可证密钥](/deploy/host-n8n/configure-n8n/manage-your-license/)。没有有效许可证时，n8n 无法以 `s3` 二进制数据模式启动：请把 `N8N_DEFAULT_BINARY_DATA_MODE` 设为其他模式，或升级套餐。
:::

### 配置 <a id="setup"></a>

按照 [AWS 文档](https://docs.aws.amazon.com/AmazonS3/latest/userguide/creating-bucket.html)创建并配置一个桶（bucket）。你可以使用以下策略，把 `<bucket-name>` 替换成你创建的桶的名称：

```json
{
 "Version": "2012-10-17",
 "Statement": [
  {
   "Sid": "VisualEditor0",
   "Effect": "Allow",
   "Action": ["s3:*"],
   "Resource": ["arn:aws:s3:::<bucket-name>", "arn:aws:s3:::<bucket-name>/*"]
  }
 ]
}
```

设置桶级别的生命周期配置，让 S3 自动删除旧的二进制数据。n8n 把二进制数据的清理委托给 S3，因此除非你想无限期保留二进制数据，否则必须设置生命周期配置。

如果桶里还存放执行数据，添加规则前请先阅读[二进制数据与执行数据共用存储时的生命周期规则](#二进制数据与执行数据共用存储时的生命周期规则)。

桶创建完成后，你会得到主机地址、桶名称和区域，以及访问密钥 ID 和秘密访问密钥。需要在 n8n 的环境中设置它们：

```sh
export N8N_EXTERNAL_STORAGE_S3_HOST=... # example: s3.us-east-1.amazonaws.com
export N8N_EXTERNAL_STORAGE_S3_BUCKET_NAME=...
export N8N_EXTERNAL_STORAGE_S3_BUCKET_REGION=...
export N8N_EXTERNAL_STORAGE_S3_ACCESS_KEY=...
export N8N_EXTERNAL_STORAGE_S3_ACCESS_SECRET=...
```

:::note
**无区域**

如果你的服务商不要求区域，可以把 `N8N_EXTERNAL_STORAGE_S3_BUCKET_REGION` 设为 `'auto'`。
:::

## 校验并更新你的 S3 桶区域格式（自 n8n 2.6.4 起） <a id="validate-and-update-your-s3-bucket-region-format-v264-onward"></a>

自 n8n 2.6.4 起，环境变量 `N8N_EXTERNAL_STORAGE_S3_BUCKET_REGION` 的取值必须满足以下条件：

* 只能包含字母数字字符（`a-z`、`A-Z`、`0-9`）和连字符（`-`）。
* 不能包含下划线（`_`）或其他特殊字符。

不满足这些条件时，即使存储端点可达、且在旧版本中原本工作正常，n8n 也会因连接错误而启动失败。

如果升级到 n8n 2.6.4 后 S3 连接失败，请检查你的区域取值是否符合这些条件，然后重新部署 n8n。

让 n8n 把二进制数据存入 S3：

```sh
export N8N_AVAILABLE_BINARY_DATA_MODES=filesystem,s3
export N8N_DEFAULT_BINARY_DATA_MODE=s3
```

:::note
**自动检测认证**

要自动检测用于 S3 调用认证的凭据，请把 `N8N_EXTERNAL_STORAGE_S3_AUTH_AUTO_DETECT` 设为 `true`。这将使用默认的[凭据提供程序链](https://docs.aws.amazon.com/sdk-for-javascript/v3/developer-guide/setting-credentials-node.html#credchain)。
:::

重启服务器以加载新配置。

### 用法 <a id="usage"></a>

启用 S3 后，n8n 会把所有新的二进制数据写入 S3 桶并从中读取。n8n 按以下格式把二进制数据写入你的 S3 桶：

```
workflows/<workflow-id>/executions/<execution-id>/binary_data/<binary-file-id>
```

只要 `filesystem` 仍列在 `N8N_AVAILABLE_BINARY_DATA_MODES` 中，先前存放在文件系统里的旧二进制数据就会继续从文件系统读取。

如果你把二进制数据存入 S3 后又切换到 filesystem 模式，只要 `s3` 仍列在 `N8N_AVAILABLE_BINARY_DATA_MODES` 中且 S3 凭据仍有效，实例就会继续读取存放在 S3 中的数据。

:::note
**二进制数据清理**

二进制数据清理只作用于当前启用的二进制数据模式。例如，实例曾把数据存到 S3，后来切换到 filesystem 模式，那么 n8n 只会清理 filesystem 中的二进制数据。未来这一点可能会改变。
:::

### S3 存储的升级最佳实践 <a id="upgrade-best-practices-for-s3-storage"></a>

使用 S3 或 S3 兼容存储时：

1. 同时把所有 n8n 组件（main、worker、runner）升级到同一版本，避免协议不兼容。
2. 对于本地部署或走 HTTP 的 S3 兼容存储，设置 `N8N_EXTERNAL_STORAGE_S3_PROTOCOL=http`，并在主机配置中带上协议。
3. 只使用受支持的环境变量名：访问密钥请使用 `N8N_EXTERNAL_STORAGE_S3_ACCESS_KEY`。

较新的 n8n 版本有更严格的校验和协议处理。旧配置在升级后可能需要更新。

## 将 n8n 的二进制数据存入 Azure Blob Storage

n8n 支持 [Azure Blob Storage](https://learn.microsoft.com/en-us/azure/storage/blobs/storage-blobs-introduction) 作为外部存储，存放工作流执行产生的二进制数据。它与[外部执行数据存储](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/external-data-storage/#azure-blob-storage)使用同一套 Azure Blob 配置，因此同一个容器可以同时存放二进制数据和执行数据。

:::note
**功能可用性**

用于二进制数据的 Azure Blob Storage 适用于：

* **自托管**：Business、Enterprise

n8n Cloud 不提供此功能。

启用外部存储之前，请先激活你的[许可证密钥](/deploy/host-n8n/configure-n8n/manage-your-license/)。没有有效许可证时，n8n 无法以 `azure` 二进制数据模式启动：请把 `N8N_DEFAULT_BINARY_DATA_MODE` 设为其他模式，或升级套餐。
:::

### Azure 配置

按照 [Azure 文档](https://learn.microsoft.com/en-us/azure/storage/blobs/storage-quickstart-blobs-portal)在 Azure 存储账户中创建一个 blob 容器。

在 n8n 的环境中设置容器名称。`N8N_EXTERNAL_STORAGE_AZURE_CONTAINER_NAME` 始终必填：

```sh
export N8N_EXTERNAL_STORAGE_AZURE_CONTAINER_NAME=...
```

认证方面，n8n 支持连接字符串、账户名和密钥，或托管标识（`DefaultAzureCredential`）。完整的认证变量列表及 n8n 检查它们的顺序，请参阅 [外部数据存储环境变量 | Azure Blob Storage](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/external-data-storage/#azure-blob-storage)。

n8n 把二进制数据的清理委托给 Azure，因此请设置[生命周期管理策略](https://learn.microsoft.com/en-us/azure/storage/blobs/lifecycle-management-overview)来自动删除旧的二进制数据。除非你想无限期保留二进制数据，否则必须设置生命周期策略。策略设置在存储账户上。没有 `prefixMatch` 的规则会作用于账户中的所有 blob，因此请用以容器名开头的 `prefixMatch` 把每条规则限定到你的容器。

如果容器里还存放执行数据，添加策略前请先阅读[二进制数据与执行数据共用存储时的生命周期规则](#二进制数据与执行数据共用存储时的生命周期规则)。

让 n8n 把二进制数据存入 Azure Blob Storage：

```sh
export N8N_AVAILABLE_BINARY_DATA_MODES=filesystem,azure
export N8N_DEFAULT_BINARY_DATA_MODE=azure
```

重启服务器以加载新配置。

### Azure 用法

启用 Azure Blob Storage 后，n8n 会把所有新的二进制数据写入容器并从中读取。n8n 按以下格式把二进制数据写入你的容器：

```
workflows/<workflow-id>/executions/<execution-id>/binary_data/<binary-file-id>
```

只要 `filesystem` 仍列在 `N8N_AVAILABLE_BINARY_DATA_MODES` 中，先前存放在文件系统里的旧二进制数据就会继续从文件系统读取。

如果你把二进制数据存入 Azure Blob Storage 后又切换到 filesystem 模式，只要 `azure` 仍列在 `N8N_AVAILABLE_BINARY_DATA_MODES` 中且 Azure 凭据仍有效，实例就会继续读取存放在 Azure 中的数据。

## 将 n8n 的执行数据存入 S3

n8n 也可以把执行数据存入 S3。

按二进制数据的[配置](#setup)一节所述配好 S3 桶和凭据，然后让 n8n 把执行数据存入 S3：

```sh
export N8N_EXECUTION_DATA_STORAGE_MODE=s3
```

在[队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)下，请在所有实例（包括 worker）上设置 `N8N_EXECUTION_DATA_STORAGE_MODE` 和 `N8N_EXTERNAL_STORAGE_S3_*` 变量。

:::caution
**启动需要许可证**

S3 执行数据存储需要带有效[许可证密钥](/deploy/host-n8n/configure-n8n/manage-your-license/)的 Business 或 Enterprise 套餐。在没有有效许可证的情况下设置 `N8N_EXECUTION_DATA_STORAGE_MODE=s3`，n8n 将无法启动。要让 n8n 重新启动，请把模式切回 `database` 或 `filesystem`，或恢复有效的许可证。
:::

启用 S3 执行数据存储后，n8n 会按以下格式把每次新执行的数据写入你的 S3 桶：

```
workflows/<workflow-id>/executions/<execution-id>/execution_data/bundle.json
```

n8n 会记录每次执行的数据存放在哪里，因此切换模式不会破坏数据。旧的执行仍可从数据库或文件系统读取；之后即使切换回其他模式，只要桶配置仍在，存入 S3 的执行也保持可读。

n8n 自行清理 S3 中的执行数据，使用标准的[执行记录清理](/deploy/host-n8n/configure-n8n/scaling/manage-execution-data/#enable-executions-pruning)设置（即 `EXECUTIONS_DATA_*` 变量）。与二进制数据不同，执行数据不依赖 S3 生命周期规则。不要为执行数据添加生命周期规则，否则可能删除 n8n 仍在引用的数据。

如果你使用 [terraform-aws-n8n](https://github.com/n8n-io/terraform-aws-n8n) 模块在 AWS 上部署 n8n，模块专属的配置方法请参阅 [在 AWS 上配置企业版功能](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/use-enterprise-features-on-aws/#execution-data-in-s3)。

要在同时存放执行数据的桶中让二进制数据过期，请阅读[二进制数据与执行数据共用存储时的生命周期规则](#二进制数据与执行数据共用存储时的生命周期规则)。

## 二进制数据与执行数据共用存储时的生命周期规则

当你用同一个服务商存放二进制数据和执行数据时，两者共用同一个 S3 桶（`N8N_EXTERNAL_STORAGE_S3_BUCKET_NAME`）或 Azure 容器（`N8N_EXTERNAL_STORAGE_AZURE_CONTAINER_NAME`）。两类数据在同一执行下位于相同的前缀之下：

```
workflows/<workflow-id>/executions/<execution-id>/binary_data/<binary-file-id>
workflows/<workflow-id>/executions/<execution-id>/execution_data/bundle.json
```

S3 的键前缀过滤器和 Azure 的 `prefixMatch` 过滤器都从对象名开头开始匹配。在 Azure 上，前缀还以容器名开头。没有任何单一前缀能只覆盖全部二进制数据而不覆盖执行数据，n8n 也不会按数据类型给对象打标签。因此，作用于整个桶或容器的生命周期规则可能让两类数据同时过期。

### 执行数据保留在数据库或文件系统时让二进制数据过期

如果执行数据保留在数据库或文件系统中，n8n 就不会把新的执行数据写入桶或容器。此时，限定在 `workflows/` 前缀的生命周期规则可以让来自执行的二进制数据过期：

* **S3**：把规则的前缀过滤器设为 `workflows/`。
* **Azure**：把 `prefixMatch` 设为 `<container-name>/workflows/`。不设 `prefixMatch` 时，规则会作用于存储账户中的所有 blob，而不只是该容器。

这种做法有以下局限：

* 桶或容器里可能还残留早期配置的执行数据。切换 `N8N_EXECUTION_DATA_STORAGE_MODE` 不会移动已有的执行数据。生命周期规则可能删除 n8n 仍在引用的数据，因此添加规则前请先检查是否存在 `execution_data/` 对象。
* 生命周期规则依据对象时间戳，而不是执行完成时间。n8n 从执行完成时起计算执行年龄，而二进制数据可能写入得更早。把过期年龄设成与 `EXECUTIONS_DATA_MAX_AGE` 一致，并不能保证 n8n 保留的每次执行其二进制数据都仍然可用。过期年龄设得太短，可能删掉 n8n 仍保留的执行的二进制数据。
* [执行记录清理](/deploy/host-n8n/configure-n8n/scaling/manage-execution-data/#enable-executions-pruning)会跳过已标注的执行以及状态为 `new`、`running` 或 `waiting` 的执行。这些执行在 n8n 中保留的时间可能超过任何过期年龄，却在规则到期时丢失二进制数据。
* 并非所有二进制数据都来自执行。n8n 会把 Chat Hub 和智能体的附件存放在同一个桶或容器中，位于 `chat-hub/` 和 `agents/` 前缀下。这些文件不取决于执行年龄，且 n8n 仍在引用它们。作用于整个桶或容器的规则也会让它们过期，因此请把规则限定在 `workflows/`。

### 执行数据同样存放在对象存储时让二进制数据过期

如果你把 `N8N_EXECUTION_DATA_STORAGE_MODE` 设为 `s3` 或 `azure`，并且把二进制数据也存在同一个服务商处，n8n 不提供只让二进制数据过期的生命周期配置。不要添加让桶或容器中当前对象过期的生命周期规则，因为它也会让 n8n 仍在引用的执行数据过期。

把执行数据保留在数据库中，可以避免执行数据包与二进制数据存放在一起。

### 对象版本控制与生命周期规则

开启版本控制后，过期或被 n8n 删除的对象会以旧版本的形式留存，而你仍需为存储它们付费。清理旧版本与让当前对象过期是两件独立的事：

* **S3**：n8n 删除对象时不带版本 ID，这会在启用版本控制的桶中添加一个删除标记。请添加 `NoncurrentVersionExpiration` 规则来移除旧版本。参阅 [S3 生命周期配置元素](https://docs.aws.amazon.com/AmazonS3/latest/userguide/intro-lifecycle-rules.html)。
* **Azure**：blob 版本控制是存储账户级设置，生命周期策略作用于整个存储账户。请添加针对以前版本的操作，并用以容器名加斜杠开头的 `prefixMatch` 限定规则范围，例如 `<container-name>/`。参阅 [Azure 生命周期策略结构](https://learn.microsoft.com/en-us/azure/storage/blobs/lifecycle-management-policy-structure)。

## 相关资源

* [扩缩容](/deploy/host-n8n/configure-n8n/scaling/)
* [测量性能](/deploy/host-n8n/configure-n8n/scaling/measure-performance/)
* [启用队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)
* [控制并发](/deploy/host-n8n/configure-n8n/scaling/control-concurrency/)
* [管理执行数据](/deploy/host-n8n/configure-n8n/scaling/manage-execution-data/)
* [处理二进制数据](/deploy/host-n8n/configure-n8n/scaling/handle-binary-data/)
* [解决内存问题](/deploy/host-n8n/configure-n8n/scaling/fix-memory-issues/)
