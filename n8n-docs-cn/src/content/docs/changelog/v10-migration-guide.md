---
title: "v1.0 迁移指南"
description: "n8n 1.0 的新特性"
---


n8n 1.0 的新特性

本文档汇总了在更新到 n8n 1.0 之前你需要了解的内容。

n8n 1.0 的发布标志着 n8n 迈向一个里程碑：让 n8n 可以用于严苛的生产环境。n8n 1.0 凝聚了过去四年里为把 n8n 打造成最易用、最强大、最灵活的自动化工具而付出的努力。n8n 1.0 现已可用于生产环境。

## 新特性 <a id="new-features"></a>

### Code 节点中的 Python 支持 <a id="python-support-in-the-code-node"></a>

虽然 JavaScript 仍是默认语言，但你现在也可以在 [Code 节点](/build/code-in-n8n/using-the-code-node/)中选择 Python 作为选项，甚至使用[众多 Python 模块](https://pyodide.org/en/stable/usage/packages-in-pyodide.html#packages-in-pyodide)。请注意，在 n8n 1.0 之前添加到工作流中的 Code 节点无法使用 Python。

[PR #4295](https://github.com/n8n-io/n8n/pull/4295)、[PR #6209](https://github.com/n8n-io/n8n/pull/6209)

### 执行顺序 <a id="execution-order"></a>

n8n 1.0 为多分支工作流引入了新的执行顺序：

在多分支工作流中，n8n 需要确定各分支上节点的执行顺序。过去，n8n 会先执行每个分支的第一个节点，再执行每个分支的第二个节点，依此类推（广度优先）。新的执行顺序确保每个分支完整执行完毕后才开始下一个分支（深度优先）。分支按照它们在画布上的位置自上而下执行。如果两个分支处于同一高度，最左边的分支先执行。

过去，多输入节点只要在第一个输入上收到数据就会持续执行。连接到多输入节点第二个输入的节点不管是否收到数据都会自动执行。n8n 1.0 引入的新执行顺序简化了这一行为：现在，节点只有在收到数据时才会执行，多输入节点至少需要在一个输入上收到数据才能执行。

你现有的工作流会继续沿用旧顺序，而新工作流将按照 n8n 1.0 的顺序执行。你可以在[工作流设置](/build/manage-workflows/configure-workflow-settings/)中为每个工作流配置执行顺序。

[PR #4238](https://github.com/n8n-io/n8n/pull/4238)、[PR #6246](https://github.com/n8n-io/n8n/pull/6246)、[PR #6507](https://github.com/n8n-io/n8n/pull/6507)

## 弃用 <a id="deprecations"></a>

### MySQL 与 MariaDB <a id="mysql-and-mariadb"></a>

n8n 已弃用对 MySQL 和 MariaDB 作为 n8n 存储后端的支持。这些数据库系统的用户很少，却需要持续的开发与维护投入。n8n 建议迁移到 PostgreSQL，以获得更好的兼容性和长期支持。

[PR #6189](https://github.com/n8n-io/n8n/pull/6189)

### EXECUTIONS\_PROCESS 与 "own" 模式 <a id="executionsprocess-and-own-mode"></a>

过去，你可以使用 `EXECUTIONS_PROCESS` 环境变量指定执行是在 `main` 进程中运行，还是在各自的 `own` 进程中运行。该选项和 `own` 模式现已弃用，并将在未来的 n8n 版本中移除。原因是它增加了代码复杂度，带来的收益却微乎其微。从 n8n 1.0 开始，`main` 将成为新的默认值。

请注意，`main` 模式下的执行启动速度远快于 `own` 模式。但如果工作流占用的内存超过可用内存，它可能会让整个 n8n 应用崩溃，而不仅仅是其中的 worker 线程。为缓解这一风险，请确保分配足够的系统资源，或配置[队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)将执行分配到多个 worker（工作进程）上。

[PR #6196](https://github.com/n8n-io/n8n/pull/6196)

## 破坏性变更 <a id="breaking-changes"></a>

### Docker <a id="docker"></a>

#### 权限变更 <a id="permissions-change"></a>

使用基于 Docker 的部署时，n8n 进程现在由用户 `node` 运行，而不是 `root`。这一变更提升了安全性。

如果在启动 n8n 时容器日志中出现权限错误，你可能需要在 Docker 主机上执行以下命令来更新权限：

```bash
docker run --rm -it --user root -v ~/.n8n:/home/node/.n8n --entrypoint chown n8nio/base:16 -R node:node /home/node/.n8n
```

#### 镜像移除 <a id="image-removal"></a>

我们已移除 Debian 和 RHEL 镜像。如果你之前使用的是这些镜像，就需要更换所用镜像。除非你基于其中某个镜像制作了自定义镜像，否则不应出现任何错误。

#### 入口点变更 <a id="entrypoint-change"></a>

容器的入口点已变更，你不再需要指定 n8n 命令。如果你之前运行的是 `n8n worker --concurrency=5`，现在则为 `worker --concurrency=5`。

[PR #6365](https://github.com/n8n-io/n8n/pull/6365)

### 表达式错误导致的工作流失败 <a id="workflow-failures-due-to-expression-errors"></a>

工作流执行可能因表达式中的语法错误或运行时错误而失败，例如引用了不存在的节点。虽然表达式此前已在前端抛出错误，但这一变更确保 n8n 在后端也抛出错误——此前这些错误在后端会被静默忽略。为了接收工作流失败的通知，n8n 建议在工作流设置中配置"错误工作流"（error workflow）。

[PR #6352](https://github.com/n8n-io/n8n/pull/6352)

### 强制所有者账户 <a id="mandatory-owner-account"></a>

此变更使[用户管理](/administer/manage-users-and-access/)成为强制要求，并移除对其他身份验证方法（如 BasicAuth 和 External JWT）的支持。请注意，[n8n.cloud](https://n8n.cloud/) 或自定义套餐允许的用户数量仍取决于你的订阅。

[PR #6362](https://github.com/n8n-io/n8n/pull/6362)

### 自定义节点的安装目录 <a id="directory-for-installing-custom-nodes"></a>

n8n 将不再从其全局 `node_modules` 目录加载自定义节点。相反，你必须将它们安装（或链接）到 `~/.n8n/custom`（或由 `N8N_CUSTOM_EXTENSIONS` 定义的目录）。作为 npm 包的自定义节点将位于 `~/.n8n/nodes`。如果你有通过 `npm link` 链接到全局 `node_modules` 目录的自定义节点，需要重新链接，改为链接到 `~/.n8n/nodes`。

[PR #6396](https://github.com/n8n-io/n8n/pull/6396)

### WebSockets <a id="websockets"></a>

`N8N_PUSH_BACKEND` 环境变量可用于配置向用户界面推送更新的两种可用方法之一：`sse` 和 `websocket`。从 n8n 1.0 开始，默认方法为 `websocket`。

[PR #6196](https://github.com/n8n-io/n8n/pull/6196)

### 日期转换函数 <a id="date-transformation-functions"></a>

n8n 提供多种作用于日期的转换函数。这些函数可能返回 JavaScript `Date` 或 Luxon `DateTime` 对象。在新行为下，返回类型始终与输入一致：对 `Date` 调用日期转换函数会返回 `Date`；对 `DateTime` 对象调用则会返回 `DateTime` 对象。

要找出可能受此变更影响的工作流和节点，可以使用这个[实用工作流](https://n8n.io/workflows/1929-v1-helper-find-params-with-affected-expressions/)。

更多关于日期转换函数的信息，请参阅[官方文档](/build/work-with-data/transform-data/expression-reference/)。

[PR #6435](https://github.com/n8n-io/n8n/pull/6435)

### 执行数据保留 <a id="execution-data-retention"></a>

从 n8n 1.0 开始，所有成功、失败和手动的工作流执行默认都会保存。这些设置可以在每个工作流的"工作流设置"（Workflow Settings）中修改，也可以通过相应的环境变量进行全局配置。此外，`EXECUTIONS_DATA_PRUNE` 设置将默认启用，`EXECUTIONS_DATA_PRUNE_MAX_COUNT` 设为 10,000。这些默认设置旨在防止使用 SQLite 时性能下降。请务必根据自身需求和系统容量进行配置。

[PR #6577](https://github.com/n8n-io/n8n/pull/6577)

### 移除 N8N\_USE\_DEPRECATED\_REQUEST\_LIB <a id="removed-n8nusedeprecatedrequestlib"></a>

旧版 `request` 库已被弃用一段时间了。从 n8n 1.0 起，通过设置 `N8N_USE_DEPRECATED_REQUEST_LIB` 环境变量在 HTTP Request 节点中回退到该库的能力已被完全移除。HTTP Request 节点现在始终使用新的 `HttpRequest` 接口。

如果你开发自定义节点，请参阅 [HTTP 请求辅助函数](/connect/create-nodes/build-your-node/reference/http-request-helpers/)了解迁移到新接口的更多信息。

[PR #6413](https://github.com/n8n-io/n8n/pull/6413)

### 移除 WEBHOOK\_TUNNEL\_URL <a id="removed-webhooktunnelurl"></a>

从 n8n 0.227.0 起，n8n 已将 `WEBHOOK_TUNNEL_URL` 配置选项重命名为 `WEBHOOK_URL`。在 n8n 1.0 中，`WEBHOOK_TUNNEL_URL` 已被移除。请更新你的配置以改用新名称。有关此配置选项的更多信息，请参阅[相关文档](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/configure-webhook-urls-with-reverse-proxy/)。

[PR #1408](https://github.com/n8n-io/n8n/pull/1408)

### 移除 Node 16 支持 <a id="remove-node-16-support"></a>

n8n 现在要求 Node 18.17.0 或更高版本。

## 更新到 n8n 1.0 <a id="updating-to-n8n-10"></a>

1. 对 n8n 进行完整备份。
2. n8n 建议在更新到 n8n 1.x 之前先更新到最新的 n8n 0.x 版本。这样你可以把潜在问题准确定位到具体的发布版本。确认 n8n 0.x 能正常启动后，再进行下一步。
3. 仔细阅读上文的[弃用](#deprecations)和[破坏性变更](#breaking-changes)章节，评估它们可能对你的部署造成的影响。
4. 更新到 n8n 1.0：
   * Beta 阶段（2023 年 7 月 24 日之前）：如果使用 Docker，拉取 `next` Docker 镜像。
   * 2023 年 7 月 24 日之后：如果使用 Docker，拉取 `latest` Docker 镜像。
5. 如果遇到任何问题，重新部署之前的 n8n 版本并恢复备份。

## 报告问题 <a id="reporting-issues"></a>

如果在更新到 n8n 1.0 的过程中遇到任何问题，请在社区[论坛](https://community.n8n.io/)寻求帮助。

## 致谢 <a id="thank-you"></a>

我们想借此机会向所有用户一直以来的支持和反馈表示感谢。你们的贡献对我们把 n8n 打造成最好的自动化工具来说无比宝贵。随着 n8n 1.0 及后续版本的发布，我们期待继续与你们携手前行。感谢你成为我们旅程的一部分！
