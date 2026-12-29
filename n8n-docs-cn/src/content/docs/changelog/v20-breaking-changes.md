---
title: "v2.0 破坏性变更"
description: "n8n 2.0 即将带来的破坏性变更"
---


n8n 2.0 即将带来的破坏性变更

n8n 2.0 已经发布，随之而来的是一些重要变更。本文档重点介绍这些破坏性变更（breaking changes），以及你在过渡前应当采取的措施。这些更新提升了安全性、简化了配置，并移除了旧版功能。

n8n 2.0 的发布延续了 n8n 的一贯承诺：提供安全、可靠、可直接投入生产的自动化平台。这个大版本包含重要的安全增强，并清理了已弃用的功能。

## 行为变更 <a id="behavior-changes"></a>

### 子工作流从等待状态恢复时返回预期的子工作流数据（等待 Webhook、表单、人在回路等） <a id="return-expected-sub-workflow-data-when-the-sub-workflow-resumes-from-waiting-waiting-for-webhook-for"></a>

此前，当某次执行（父执行）调用的子执行（child）中包含一个会使子执行进入等待状态的节点，并且父执行被设置为等待子执行完成时，父执行会收到错误的结果。

进入等待状态的情况包括：子执行中包含超时时间超过 65 秒的 Wait 节点、Webhook 调用、表单提交，或人在回路（human-in-the-loop）节点，例如 Slack 节点。

父工作流：![包含 Manual Trigger 并连接到 Execute Workflow 节点的父工作流](/img/xvdzEucG5n-parentworkflow1.png)

子工作流：![由 Execute Workflow Trigger 触发、先运行 Wait 节点再运行 Edit Fields 节点的子工作流](/img/mxvdy5wbmc-subworkflow.png)

n8n 1.0：父执行会把子执行的输入原样复现为自己的输出：![n8n 1.0：父执行不会收到子执行的结果](/img/cmUxLnBuZw-before1.png)

n8n 2.0：父执行会收到子执行的结果：![n8n 2.0：父执行将收到子执行的结果](/img/RlcjEucG5n-after1.png)

这样就可以在子工作流中使用人在回路节点，并在父工作流中使用其结果（例如批准或拒绝某个操作）。

**迁移路径**：检查所有调用子工作流、并期望收到子工作流输入的工作流。更新这些工作流以适配新行为——现在父工作流收到的是子工作流末端的输出。

### Start 节点已移除 <a id="start-node-removed"></a>

Start 节点已不再受支持。该节点是最初启动工作流的方式，但现在已被更具体的触发器节点取代。

**迁移路径**：根据工作流的用途替换 Start 节点：

* **手动执行**：将 Start 节点替换为 [Manual Trigger](/integrations/builtin/core-nodes/n8n-nodes-base-manualworkflowtrigger/) 节点。
* **子工作流**：如果其他工作流将此工作流作为子工作流调用，请将 Start 节点替换为 [Execute Workflow Trigger](/integrations/builtin/core-nodes/n8n-nodes-base-executeworkflowtrigger/) 节点，并激活该工作流。
* **已禁用的 Start 节点**：如果 Start 节点已被禁用，直接从工作流中删除它。

### 保存与发布工作流 <a id="saving-and-publishing-workflows"></a>

新的工作流发布系统取代了原先的激活/未激活切换开关。也就是说，旧的 "Activate/Deactivate"（激活/停用）切换开关变成了新的 "Publish/Unpublish"（发布/取消发布）按钮。这一变更让你能更好地掌控工作流变更何时上线，降低了把进行中的改动意外部署到生产环境的风险。更多信息见：[保存与发布工作流](/build/understand-workflows/save-and-publish-workflows/)。

### 因服务停用而移除的节点 <a id="removed-nodes-for-retired-services"></a>

以下节点已被移除，因为它们连接的外部服务已不再可用：

* Spontit 节点
* crowd.dev 节点
* Kitemaker 节点
* Automizy 节点

**迁移路径**：如果你的工作流使用了其中任何节点，请更新或移除这些工作流，以避免报错。

## 安全 <a id="security"></a>

### 默认禁止 Code 节点访问环境变量 <a id="block-environment-variable-access-from-code-node-by-default"></a>

为提升安全性，n8n 将默认禁止从 Code 节点访问环境变量。`N8N_BLOCK_ENV_ACCESS_IN_NODE` 的默认值现在设为 `true`。

**迁移路径**：如果你的工作流需要在 Code 节点中访问环境变量，请在环境配置中设置 `N8N_BLOCK_ENV_ACCESS_IN_NODE=false`。对于敏感数据，请改用凭据（credential）或其他安全方式，而不要使用环境变量。

### 强制实施设置文件权限 <a id="enforce-settings-file-permissions"></a>

为提升安全性，n8n 将对配置文件要求严格的文件权限。默认情况下，配置文件必须使用 `0600` 权限，即只有文件所有者可以读写。这种做法类似于 SSH 保护私钥的方式。

**迁移路径**：如需在 n8n 2.0 之前测试此行为，请设置 `N8N_ENFORCE_SETTINGS_FILE_PERMISSIONS=true`。如果你的环境不支持文件权限（例如 Windows），请设置 `N8N_ENFORCE_SETTINGS_FILE_PERMISSIONS=false` 以禁用该要求。

### 默认启用任务运行器 <a id="enable-task-runners-by-default"></a>

为提升安全性和隔离性，n8n 将默认启用[任务运行器](/deploy/host-n8n/configure-n8n/set-up-task-runners/)（task runner）。所有 Code 节点的执行都将运行在任务运行器上。

**迁移路径**：在升级到 n8n 2.0 之前，请设置 N8N\_RUNNERS\_ENABLED=true 来测试此行为。确保你的基础设施满足运行任务运行器的要求。如需更高的安全性，可以考虑使用[外部模式](/deploy/host-n8n/configure-n8n/set-up-task-runners/#external-mode)（external mode）。

### `$evaluateExpression` 在 Code 节点中不再可用 <a id="dollarevaluateexpression-no-longer-works-in-the-code-node"></a>

由于 Code 节点的执行现在默认运行在安全模式下的任务运行器上，`$evaluateExpression()` 这个便捷方法在 Code 节点内部不再可用。安全模式会禁用"将字符串当作代码求值"，而这正是表达式赖以工作的机制，因此在 Code 节点中调用 `$evaluateExpression()` 会返回 `null` 或直接报错。普通节点字段中的表达式不受影响，例如 Edit Fields (Set) 节点里的表达式。

**迁移路径**：将表达式求值移出 Code 节点，按优先顺序可选以下方式：

* 直接用 JavaScript 编写该逻辑，而不调用 `$evaluateExpression()`。
* 在 Code 节点之前的 Edit Fields (Set) 节点中求出表达式的值，然后从传入的条目（item）中读取结果。
* 如果确实没有其他选择，可设置 `N8N_RUNNERS_INSECURE_MODE=true` 来重新启用被禁用的 JavaScript 功能。这会关闭任务运行器的安全措施，不建议在生产环境使用。

未来版本可能会彻底移除 Code 节点中的 `$evaluateExpression()`，因此请把 `N8N_RUNNERS_INSECURE_MODE=true` 视为临时变通方案，而非长期解决方案。

### 从 `n8nio/n8n` Docker 镜像中移除任务运行器 <a id="remove-task-runner-from-n8nion8n-docker-image"></a>

从 n8n 2.0 开始，主镜像 `n8nio/n8n` 将不再包含用于外部模式的任务运行器。若要在外部模式下运行任务运行器，必须使用单独的 `n8nio/runners` Docker 镜像。

**迁移路径**：如果你在 Docker 中以外部模式运行任务运行器，请更新你的部署，改用 `n8nio/runners` 镜像替代 `n8nio/n8n`。

### 移除基于 Pyodide 的 Python Code 节点和工具 <a id="remove-pyodide-based-python-code-node-and-tool"></a>

n8n 将移除基于 Pyodide 的 Python Code 节点和工具，替换为[基于任务运行器](/deploy/host-n8n/configure-n8n/set-up-task-runners/)、使用原生 Python 的实现，以获得更好的安全性和性能。从 n8n 2.0 开始，Python Code 节点只能配合[外部模式](/deploy/host-n8n/configure-n8n/set-up-task-runners/#external-mode)的任务运行器使用，Python 工具也只能使用原生 Python 工具。

原生 Python Code 节点不再支持 Pyodide 版本中可用的 `_input` 等内置变量，也不支持点号访问记法。详情参见 [Code 节点文档](/integrations/builtin/core-nodes/n8n-nodes-base-code/#python-native)。

原生 Python 工具支持 `_query`，对应 AI Agent（智能体）调用该工具时传给它的输入字符串。

**迁移路径**：如果要在 Code 节点中继续使用 Python，请以外部模式配置任务运行器，并检查现有的 Python Code 节点和工具是否兼容。

### 默认禁用 ExecuteCommand 和 LocalFileTrigger 节点 <a id="disable-executecommand-and-localfiletrigger-nodes-by-default"></a>

n8n 将默认禁用 `ExecuteCommand` 和 `LocalFileTrigger` 节点，因为它们存在安全风险。这些节点允许用户运行任意命令并访问文件系统。

**迁移路径**：如果需要使用这些节点，请更新 `NODES_EXCLUDE` 环境变量，将它们从 n8n 配置的禁用节点列表中移除。例如，设置 `NODES_EXCLUDE="[]"` 可启用所有节点，或者只移除你需要的特定节点。

### 默认要求 OAuth 回调 URL 进行身份验证 <a id="require-authentication-on-oauth-callback-urls-by-default"></a>

n8n 将默认要求对 OAuth 回调端点进行身份验证。`N8N_SKIP_AUTH_ON_OAUTH_CALLBACK` 的默认值将从 `true`（无需身份验证）改为 `false`（需要身份验证）。

**迁移路径**：在升级到 n8n 2.0 之前，请设置 `N8N_SKIP_AUTH_ON_OAUTH_CALLBACK=false`，并测试你的 OAuth 集成，确保它们在启用身份验证后仍能正常工作。

### 为 N8N\_RESTRICT\_FILE\_ACCESS\_TO 设置默认值 <a id="set-default-value-for-n8nrestrictfileaccessto"></a>

n8n 将为 `N8N_RESTRICT_FILE_ACCESS_TO` 设置默认值，以控制文件操作可以发生在哪些位置。这会影响 `ReadWriteFile` 和 `ReadBinaryFiles` 节点。默认情况下，这些节点只能访问 `~/.n8n-files` 目录中的文件。

**迁移路径**：检查使用文件节点的工作流，确保它们只访问允许目录中的文件。如果需要允许访问其他目录，请将 `N8N_RESTRICT_FILE_ACCESS_TO` 环境变量设置为你要的路径。

### 将 N8N\_GIT\_NODE\_DISABLE\_BARE\_REPOS 的默认值改为 true <a id="change-the-default-value-of-n8ngitnodedisablebarerepos-to-true"></a>

出于安全考虑，Git 节点默认将阻止裸仓库（bare repository）。`N8N_GIT_NODE_DISABLE_BARE_REPOS` 的默认值设为 `true`，即除非你修改此设置，否则裸仓库会被禁用。

**迁移路径**：如果你的工作流需要使用裸仓库，请在环境配置中设置 `N8N_GIT_NODE_DISABLE_BARE_REPOS=false` 来启用它们。

## 数据 <a id="data"></a>

### 停止支持 MySQL/MariaDB <a id="drop-mysqlmariadb-support"></a>

n8n 将不再支持 MySQL 和 MariaDB 作为存储后端。这项支持自 n8n 1.0 起已被弃用。为获得最佳兼容性和长期支持，请使用 PostgreSQL。MySQL 节点将继续像以前一样受支持。

**迁移路径**：在升级到 n8n 2.0 之前，请使用数据库迁移工具把数据从 MySQL 或 MariaDB 迁移到 PostgreSQL 或 SQLite。

### 移除 SQLite 旧版驱动 <a id="remove-sqlite-legacy-driver"></a>

由于可靠性问题，n8n 将移除 SQLite 旧版驱动。池化驱动（pooling driver）将成为默认且唯一的 SQLite 驱动。池化驱动采用 WAL 模式、单个写连接和一个读连接池。我们的基准测试显示，速度最高可提升 10 倍。

**迁移路径**：`sqlite-pooled` 驱动将自动成为默认驱动。你现在就可以把 `DB_SQLITE_POOL_SIZE` 设置为大于 `0` 的值来启用池化。默认池大小将设为 `2`。

### 移除内存中的二进制数据模式 <a id="remove-in-memory-binary-data-mode"></a>

n8n 将移除 `N8N_DEFAULT_BINARY_DATA_MODE` 的 `default` 模式，该模式会在执行期间把二进制数据（binary data）保存在内存中。为了获得更好的性能和稳定性，从 n8n 2.0 起将提供以下选项：

* `filesystem`：二进制数据存储在文件系统中。常规模式下的默认选项。
* `database`：二进制数据存储在数据库中。队列模式下的默认选项。
* `s3`：二进制数据存储在兼容 S3 的存储中。

`N8N_AVAILABLE_BINARY_DATA_MODES` 设置也将被移除，此后模式仅由 `N8N_DEFAULT_BINARY_DATA_MODE` 决定。

**迁移路径**：系统会根据配置自动使用文件系统或数据库模式。请确保你的 n8n 实例有足够的磁盘空间来存储二进制数据。详情参见[二进制数据配置](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/binary-data/)。

## 配置与环境 <a id="configuration-and-environment"></a>

### 升级 dotenv <a id="upgrade-dotenv"></a>

n8n 使用 `dotenv` 库从 `.env` 文件加载环境配置。该库将从 8.6.0 版本升级到最新版本，这可能会改变 `.env` 文件的解析方式。主要的破坏性变更包括：

* 支持反引号（[#615](https://github.com/motdotla/dotenv/pull/615)）：如果你的值中包含反引号，请用单引号或双引号包裹。
* 支持多行：现在可以使用跨多行的值。
* `#` 表示注释的开始：以 # 开头的行会被视为注释。

**迁移路径**：查阅 [dotenv 更新日志](https://github.com/motdotla/dotenv/blob/master/CHANGELOG.md)，并更新你的 `.env` 文件以确保与新版兼容。

### 移除 `n8n --tunnel` 选项 <a id="remove-n8n-tunnel-option"></a>

`n8n --tunnel` 命令行选项将从 n8n 2.0 中移除。

**迁移路径**：如果你目前在开发或测试中使用 `--tunnel` 选项，请改用其他隧道方案，例如 ngrok、localtunnel 或 Cloudflare Tunnel。同时更新你的工作流和文档以反映这一变更。

### 移除 QUEUE\_WORKER\_MAX\_STALLED\_COUNT <a id="remove-queueworkermaxstalledcount"></a>

`QUEUE_WORKER_MAX_STALLED_COUNT` 环境变量以及针对已卡住任务（stalled jobs）的 Bull 重试机制将被移除，因为它们常常造成困惑，且工作不可靠。

**迁移路径**：从配置中删除这个环境变量。升级后，n8n 将不再自动重试卡住的任务。如果你需要处理卡住的任务，可以考虑实现自己的重试逻辑或监控。

### 移除 N8N\_CONFIG\_FILES <a id="remove-n8nconfigfiles"></a>

`N8N_CONFIG_FILES` 环境变量已被移除。

**迁移路径**：从配置中删除这个环境变量。将配置改为使用环境变量、`.env` 文件或基于 [`_FILE`](/deploy/host-n8n/configure-n8n/basic-configuration/#keeping-sensitive-data-in-separate-files) 的方式来管理。

## CLI 与工作流 <a id="cli-and-workflow"></a>

### 替换 CLI 命令 update:workflow <a id="replace-cli-command-updateworkflow"></a>

`update:workflow` CLI 命令将被弃用，取而代之的是两个新命令，在提供类似功能的同时更加清晰：

* `publish:workflow`，参数为 `id` 和 `versionId`（可选）
  * `--all` 参数将被移除，以防止在生产环境中意外发布工作流
* `unpublish:workflow`，参数为 `id` 和 `all`

**迁移路径**：使用新的 `publish:workflow` 命令按 ID 逐个发布工作流，并可选指定版本。取消发布则使用新的 `unpublish:workflow` 命令。这样能更清晰地掌控工作流的发布状态。

## 外部钩子 <a id="external-hooks"></a>

### 弃用前端工作流钩子 <a id="deprecated-frontend-workflow-hooks"></a>

钩子 `workflow.activeChange` 和 `workflow.activeChangeCurrent` 将被弃用，由新钩子 `workflow.published` 取代。只要工作流的某个版本被发布，新钩子就会触发。

**迁移路径**：更新你的代码，改用新的 `workflow.published` 钩子，替代 `workflow.activeChange` 和 `workflow.activeChangeCurrent`。这个钩子行为更一致，只要工作流版本被发布就会触发。

## 发布渠道 <a id="release-channels"></a>

n8n 已将发布渠道从 `latest` 和 `next` 分别更名为 `stable` 和 `beta`。

`stable` 标签指向最新的稳定版本，`beta` 标签指向最新的实验性版本。这些标签在 npm 和 Docker Hub 上均可用。目前 n8n 仍会继续用 `latest` 和 `next` 标记发布版本。这些标签将在未来的大版本中移除。

**建议**：将你的 n8n 版本固定为具体的版本号，例如 `2.0.0`。

## 报告问题 <a id="reporting-issues"></a>

如果你在升级到 n8n 2.0 的过程中遇到任何问题，请访问社区[论坛](https://community.n8n.io/)寻求帮助和支持。
