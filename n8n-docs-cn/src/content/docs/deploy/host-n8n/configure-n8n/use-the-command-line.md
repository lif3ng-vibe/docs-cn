---
title: "使用命令行"
description: "Server CLI（n8n 内置命令行界面）中可用的命令。"
---


Server CLI（n8n 内置命令行界面）中可用的命令。

**Server CLI** 是一个内置的命令行界面，运行在与 n8n 安装相同的机器上。它为管理任务提供直接的数据库访问，即使 n8n 没有运行也能执行大多数命令。

:::note
**n8n CLI**

想从远程机器以编程方式与 n8n 交互，或与智能体（AI agent）集成？请查看 [n8n CLI](/connect/readme/)。
:::

## 何时用 Server CLI 还是 n8n CLI <a id="when-to-use-server-cli-vs-n8n-cli"></a>

| 功能                     | Server CLI                                                    | n8n CLI                                                  |
| ------------------------ | ------------------------------------------------------------- | -------------------------------------------------------- |
| **运行位置**             | 与 n8n 同一台机器                                             | 任何有网络访问的机器                                     |
| **认证方式**             | 直接访问数据库                                                | API 密钥                                                 |
| **是否要求 n8n 正在运行** | 否（大多数命令）                                             | 是                                                       |
| **最适合**               | 实例运维人员、备份、迁移                                      | 程序员、AI 智能体、远程管理                              |
| **安全模型**             | 绕过访问控制                                                  | 遵守用户权限和 API 密钥作用域                            |
| **用例示例**             | 备份/恢复、许可证管理、紧急密码重置                           | 通过代码进行工作流自动化和凭据管理                       |

## 运行 CLI 命令 <a id="running-cli-commands"></a>

自托管的 n8n 可以使用 CLI 命令。根据你安装 n8n 的方式，运行命令的方法有所不同：

* npm：`n8n` 命令可直接使用。下文的示例采用这种方式。
* Docker：`n8n` 命令在你的 Docker 容器内可用：

  ```sh
  docker exec -u node -it <n8n-container-name> <n8n-cli-command>
  ```

## 启动工作流 <a id="start-a-workflow"></a>

你可以使用 CLI 直接启动工作流。

按 ID 执行一个已保存的工作流：

```bash
n8n execute --id <ID>
```

## 发布或取消发布工作流 <a id="publish-or-unpublish-a-workflow"></a>

你可以使用 CLI 发布或取消发布工作流。在 n8n 2.0 中，[原先的 active/inactive 切换开关](/changelog/v20-breaking-changes/)已被发布/取消发布模型取代。使用 `publish:workflow` 和 `unpublish:workflow` 可以从 CLI 更改工作流的发布状态。

:::note
**更改何时生效**

这些命令会修改你的 n8n 数据库。正在运行的 n8n 何时应用更改取决于你的部署方式：

* 如果 `N8N_USE_WORKFLOW_PUBLICATION_SERVICE` 处于开启状态（默认值），运行中的实例无需重启即可应用更改。它默认每 15 秒检查一次变更。如果 n8n 未运行，则会在启动时应用更改。
* 否则，请重启 n8n 以应用更改。
  :::

### 发布工作流 <a id="publish-a-workflow"></a>

使用 `publish:workflow` 按 ID 发布工作流。你也可以传入某个历史版本的 `versionId` 来发布该版本。

`publish:workflow` 会执行与在编辑器中发布时相同的检查，例如节点校验和 webhook 路径冲突。如果工作流未通过检查，该命令不会发布它，并打印原因。

:::caution
**重新发布已发布的工作流**

如果 `N8N_USE_WORKFLOW_PUBLICATION_SERVICE` 为 `false`，`publish:workflow` 会拒绝发布已处于发布状态的工作流。请先取消发布，再重新发布，然后重启 n8n。
:::

命令标志：

| 标志        | 说明                                                                        |
| ----------- | --------------------------------------------------------------------------- |
| --help      | 帮助提示。                                                                  |
| --id        | 要发布的工作流 ID。必填。                                                   |
| --versionId | 可选的版本 ID。省略时发布当前草稿。                                         |

:::note
**没有 `--all` 标志**

与已弃用的 `update:workflow` 命令不同，`publish:workflow` 不支持 `--all`。这是有意为之：防止在生产环境中意外批量发布工作流。请按 ID 逐个发布工作流。
:::

按 ID 发布工作流的当前草稿：

```bash
n8n publish:workflow --id=<ID>
```

发布工作流的某个特定历史版本：

```bash
n8n publish:workflow --id=<ID> --versionId=<VERSION_ID>
```

### 取消发布工作流 <a id="unpublish-a-workflow"></a>

使用 `unpublish:workflow` 可以按 ID 取消发布工作流，或一次性取消发布所有工作流。

命令标志：

| 标志   | 说明                                                             |
| ------ | ---------------------------------------------------------------- |
| --help | 帮助提示。                                                       |
| --id   | 要取消发布的工作流 ID。不能与 `--all` 同用。                     |
| --all  | 取消发布所有工作流。不能与 `--id` 同用。                         |

按 ID 取消发布工作流：

```bash
n8n unpublish:workflow --id=<ID>
```

取消发布所有工作流：

```bash
n8n unpublish:workflow --all
```

### update:workflow（已弃用） <a id="updateworkflow-deprecated"></a>

:::caution
**功能可用性**

`update:workflow` 命令自 n8n 2.0 起已弃用并将被移除。请改用 [`publish:workflow`](#publish-a-workflow) 和 [`unpublish:workflow`](#unpublish-a-workflow)。详情参见 [n8n 2.0 破坏性变更](/changelog/v20-breaking-changes/)。
:::

按 ID 将某个工作流的 active 状态设为 false：

```bash
n8n update:workflow --id=<ID> --active=false
```

按 ID 将某个工作流的 active 状态设为 true：

```bash
n8n update:workflow --id=<ID> --active=true
```

这会发布工作流的当前版本，检查与限制与 [`publish:workflow`](#publish-a-workflow) 相同。

将所有工作流的 active 状态设为 false：

```bash
n8n update:workflow --all --active=false
```

将所有工作流的 active 状态设为 true：

```bash
n8n update:workflow --all --active=true
```

## 导出实体 <a id="export-entities"></a>

你可以使用 CLI 从 n8n 导出数据库实体。借助这套工具，你可以把所有实体类型从一种数据库类型（例如 SQLite）导出，再导入到另一种数据库类型（例如 Postgres）。

命令标志：

| 标志                                | 说明                                                                                           |
| ----------------------------------- | ---------------------------------------------------------------------------------------------- |
| --help                              | 帮助提示。                                                                                     |
| --outputDir                         | 输出目录路径                                                                                   |
| --includeExecutionHistoryDataTables | 包含执行历史数据表；这些表默认不导出，因为它们可能非常大                                       |

```bash
n8n export:entities --outputDir=./outputs --includeExecutionHistoryDataTables=true
```

## 导出工作流与凭据 <a id="export-workflows-and-credentials"></a>

你可以使用 CLI 从 n8n 导出工作流和凭据。

:::note
**规划完整备份**

`--backup` 标志只导出工作流和凭据。自托管实例的完整备份包含哪些内容、如何恢复，参见[备份与恢复](/deploy/host-n8n/keep-n8n-running/backup-and-restore/)。
:::

命令标志：

| 标志         | 说明                                                                                                                                                                                                |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| --help       | 帮助提示。                                                                                                                                                                                          |
| --all        | 导出所有工作流/凭据。                                                                                                                                                                               |
| --backup     | 为备份设置 --all --pretty --separate。可选设置 --output。                                                                                                                                           |
| --id         | 要导出的工作流 ID。                                                                                                                                                                                 |
| --projectId  | 导出指定项目的工作流或凭据，包括与其共享的条目。不能与 `--all` 或 `--id` 同用。跳过实例级凭据。                                                                                                     |
| --output, -o | 输出文件名；使用单独文件时为目录。                                                                                                                                                                  |
| --pretty     | 以更易读的格式输出。                                                                                                                                                                                |
| --separate   | 每个工作流导出一个文件（便于版本管理）。必须用 --output 指定目录。                                                                                                                                  |
| --decrypted  | 以明文格式导出凭据。（仅限凭据。）                                                                                                                                                                  |
| --version    | 要导出的特定历史版本的版本 ID。（仅限工作流，不能与 `--all` 或 `--published` 同用。）                                                                                                               |
| --published  | 导出工作流已发布/激活的版本，而不是当前草稿。与 `--all` 组合时，未发布的工作流会被跳过。（仅限工作流，不能与 `--version` 同用。）                                                                    |

### 工作流 <a id="workflows"></a>

把所有工作流导出到标准输出（终端）：

```bash
n8n export:workflow --all
```

按 ID 导出工作流并指定输出文件名：

```bash
n8n export:workflow --id=<ID> --output=file.json
```

把所有工作流以单个文件导出到指定目录：

```bash
n8n export:workflow --all --output=backups/latest/file.json
```

使用 `--backup` 标志把所有工作流导出到指定目录（详见上文）：

```bash
n8n export:workflow --backup --output=backups/latest/
```

#### 导出特定的工作流版本 <a id="export-a-specific-workflow-version"></a>

传入工作流某个历史版本的 `versionId` 并配合 `--version`，即可导出该版本：

```bash
n8n export:workflow --id=<ID> --version=<VERSION_ID> --output=workflow-v1.json
```

#### 导出工作流的已发布版本 <a id="export-the-published-version-of-a-workflow"></a>

使用 `--published` 导出工作流当前已发布/激活的版本，而不是当前草稿：

```bash
n8n export:workflow --id=<ID> --published --output=published.json
```

可以把 `--published` 与 `--all` 组合，导出每个工作流的已发布版本。没有已发布版本的工作流会被跳过：

```bash
n8n export:workflow --all --published --output=workflows.json
```

:::note
**版本元数据**

导出工作流时，n8n 会包含一个 `versionMetadata` 属性，其中带有该版本在工作流历史中的名称和描述。导入命令会在导入时把这条数据保留到工作流历史表中。当前工作流的名称和描述不会被覆盖。
:::

### 凭据 <a id="credentials"></a>

把所有凭据导出到标准输出（终端）：

```bash
n8n export:credentials --all
```

按 ID 导出凭据并指定输出文件名：

```bash
n8n export:credentials --id=<ID> --output=file.json
```

把所有凭据以单个文件导出到指定目录：

```bash
n8n export:credentials --all --output=backups/latest/file.json
```

使用 `--backup` 标志把所有凭据导出到指定目录（详见上文）：

```bash
n8n export:credentials --backup --output=backups/latest/
```

以明文格式导出所有凭据。当你需要从一个安装迁移到另一个安装、而两者的配置文件使用了不同的加密密钥时，可以用这个方法。

:::caution
**敏感信息**

文件中的所有敏感信息都是可见的。
:::

```bash
n8n export:credentials --all --decrypted --output=backups/decrypted.json
```

## 导入实体 <a id="import-entities"></a>

你可以使用此命令导入之前 `export:entities` 命令导出的实体，从而把实体导入到与导出时不同的数据库类型。当前支持的数据库类型包括：SQLite、Postgres。

导入前数据库应为空，可以用 `--truncateTables` 参数强制清空。

命令标志：

| 标志             | 说明                                               |
| ---------------- | -------------------------------------------------- |
| --help           | 帮助提示。                                         |
| --inputDir       | 存放待导入输出文件的输入目录                       |
| --truncateTables | 导入前清空表                                       |

```bash
n8n import:entities --inputDir ./outputs --truncateTables true
```

## 导入工作流与凭据 <a id="import-workflows-and-credentials"></a>

你可以使用 CLI 向 n8n 导入工作流和凭据。

:::caution
**更新 ID**

导出工作流和凭据时，n8n 也会导出它们的 ID。如果现有数据库中存在相同 ID 的工作流和凭据，它们将被覆盖。要避免这种情况，请在导入前删除或修改这些 ID。
:::

可用标志：

| 标志                  | 说明                                                                                                                                                                                                    |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| --help                | 帮助提示。                                                                                                                                                                                              |
| --input               | 输入文件名；使用 --separate 时为目录。                                                                                                                                                                  |
| --projectId           | 把工作流或凭据导入指定项目。不能与 `--userId` 同用。                                                                                                                                                    |
| --separate            | 从 --input 提供的目录导入 `*.json` 文件。                                                                                                                                                               |
| --userId              | 把工作流或凭据导入指定用户。不能与 `--projectId` 同用。                                                                                                                                                 |
| --skipMigrationChecks | 跳过迁移校验检查。                                                                                                                                                                                      |
| --activeState         | 控制导入工作流的激活状态。接受 `false`（默认，停用所有导入的工作流）或 `fromJson`（使用每个工作流 JSON 中的 `active` 字段；仅多主模式支持）。                                                             |

:::note
**迁移到 SQLite**

n8n 将工作流和凭据名称限制在 128 个字符以内，但 SQLite 不强制大小限制。

这可能导致导入过程中出现类似 **Data too long for column name** 的错误。

遇到这种情况，你可以在 n8n 界面中修改名称后重新导出，或在导入前直接编辑 JSON 文件。
:::

### 工作流 <a id="workflows"></a>

:::caution
**已知问题：导入后 cron 触发器仍在运行**

导入一个先前已激活的工作流时，其行为因你运行的模式而异。这是一个已知 bug。

在多主模式和队列模式实例上，先前已激活工作流的 cron 触发器会在导入时被停用。

在非多主模式实例上，先前已激活工作流的 cron 触发器会保持运行，直到你重启 n8n 实例。
:::

从指定文件导入工作流：

```bash
n8n import:workflow --input=file.json
```

从指定目录把所有工作流文件作为 JSON 导入：

```bash
n8n import:workflow --separate --input=backups/latest/
```

:::note
**导入时的版本元数据**

如果导入的文件包含 `versionMetadata` 属性（由针对特定版本或已发布版本的导出添加），n8n 会把该历史名称和描述保留在工作流历史表中。当前工作流实体的名称和描述保持不变。
:::

默认情况下，`import:workflow` 会停用每个导入的工作流。若要改为保留每个 JSON 文件中的 `active` 字段，请传入 `--activeState=fromJson`（仅多主模式和队列模式支持）：

```bash
n8n import:workflow --separate --input=backups/latest/ --activeState=fromJson
```

### 凭据 <a id="credentials"></a>

从指定文件导入凭据：

```bash
n8n import:credentials --input=file.json
```

从指定目录把所有凭据文件作为 JSON 导入：

```bash
n8n import:credentials --separate --input=backups/latest/
```

## 许可证 <a id="license"></a>

### 清除 <a id="clear"></a>

从 n8n 数据库中清除你现有的许可证，并把 n8n 重置为默认功能：

```sh
n8n license:clear
```

如果你的许可证包含[浮动权益（floating entitlement）](#user-content-fn-1)[^1]，运行此命令还会尝试把它们释放回资源池，供其他实例使用。

### 信息 <a id="info"></a>

显示现有许可证的信息：

```sh
n8n license:info
```

## 用户管理 <a id="user-management"></a>

你可以使用 n8n CLI 重置用户管理。这会把用户管理恢复到初始设置前的状态，因此实例所有者的设置界面会再次运行。

该命令会：

* 删除除实例所有者之外的所有用户账户，包括待处理的邀请。服务账户会保留。
* 清除所有者的邮箱、姓名和密码。所有者的 MFA 设置和 API 密钥会保留。
* 保留所有工作流和凭据，并把工作流和项目凭据的所有权转移到所有者的个人项目。实例级凭据仍归实例所有。

该命令不是事务性的。如果中途失败，已经完成的所有权变更会保留。任何其他用户绑定了 SAML、OIDC 或 LDAP 身份时命令会失败。对于 LDAP，请先运行 `n8n ldap:reset`，它会删除所有 LDAP 用户（参见[禁用 LDAP](#disable-ldap)）。目前没有移除 SAML 或 OIDC 用户的 CLI 命令。命令执行完毕后请重启 n8n。

如果你忘记了密码，又没有配置 SMTP 来通过邮件重置密码，可以使用此命令。

```sh
n8n user-management:reset
```

### 为用户禁用 MFA <a id="disable-mfa-for-a-user"></a>

如果用户丢失了恢复码，你可以使用此命令为其禁用 MFA。之后该用户就能重新登录并再次设置 MFA。

```sh
n8n mfa:disable --email=johndoe@example.com
```

### 禁用 LDAP <a id="disable-ldap"></a>

你可以使用下面的命令重置 LDAP 设置。

```sh
n8n ldap:reset
```

## 卸载社区节点与凭据 <a id="uninstall-community-nodes-and-credentials"></a>

你可以使用 n8n CLI 管理[社区节点](/integrations/community-nodes/installation-and-management/)。目前只能卸载社区节点和凭据，这在某个社区节点导致不稳定时很有用。

命令标志：

| 标志         | 说明                                                                                                                       |
| ------------ | -------------------------------------------------------------------------------------------------------------------------- |
| --help       | 显示 CLI 帮助。                                                                                                            |
| --credential | 凭据类型。查看节点的 `<NODE>.credential.ts` 文件并取 `name` 的值即可获得。                                                 |
| --package    | 社区节点的包名。                                                                                                           |
| --uninstall  | 卸载该节点。                                                                                                               |
| --userId     | 拥有该凭据的用户 ID。自托管部署请查询数据库；n8n Cloud 请使用你的 API 密钥查询 API。                                       |

### 节点 <a id="nodes"></a>

按包名卸载社区节点：

```sh
n8n community-node --uninstall --package <COMMUNITY_NODE_NAME>
```

例如，要卸载 [Evolution API 社区节点](https://www.npmjs.com/package/n8n-nodes-evolution-api)，输入：

```sh
n8n community-node --uninstall --package n8n-nodes-evolution-api
```

### 凭据 <a id="credentials"></a>

卸载社区节点的凭据：

```sh
n8n community-node --uninstall --credential <CREDENTIAL_TYPE> --userId <ID>
```

例如，要卸载 [Evolution API 社区节点凭据](https://www.npmjs.com/package/n8n-nodes-evolution-api)，访问该[仓库](https://github.com/oriondesign2015/n8n-nodes-evolution-api)并打开 `credentials/EvolutionApi.credentials.ts` 文件，找到 `name` 的值：

```sh
n8n community-node --uninstall --credential evolutionApi --userId 1234
```

## 重放已搁置的执行台账行

:::note
**功能可用性**

`execution-ledger:replay` 命令自 n8n 3.7.0 起可用。
:::

使用 `execution-ledger:replay` 可以在不重跑工作流的情况下更新执行计数。例如，要重放 `workflow_statistics` 步骤中搁置的行：

```sh
n8n execution-ledger:replay --step workflow_statistics
```

必须用 `--step` 指定一个步骤。前提条件以及如何选择要重放的步骤，参见[重放搁置的执行台账行](/deploy/host-n8n/keep-n8n-running/troubleshoot-execution-counts/#replay-parked-execution-ledger-rows)。

## 安全审计 <a id="security-audit"></a>

你可以在 n8n 实例上运行[安全审计](/deploy/host-n8n/configure-n8n/security/run-security-audits/)，检测常见的安全问题。

```sh
n8n audit
```

## 相关资源

* [配置 n8n](/deploy/host-n8n/configure-n8n/)

[^1]: 在 n8n 中，权益（entitlement）会在特定时间段内授予 n8n 实例访问套餐受限功能的能力。
