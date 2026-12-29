---
title: "n8n CLI"
description: "n8n CLI 是一个轻量级客户端，用于通过公共 API 以编程方式与 n8n 交互。"
---


n8n CLI 是一个轻量级客户端，用于通过公共 API 以编程方式与 n8n 交互。

**n8n CLI** 是一个轻量级命令行客户端，通过 [n8n API](/connect/n8n-api/) 与运行中的 n8n 实例通信。它可以在任何有网络访问权限的机器上运行，并使用 API 密钥进行身份验证。

可以使用 API CLI 来：

* 列出和查看工作流
* 从 JSON 创建工作流
* 查看最近的执行
* 创建凭据
* 管理项目

所有操作都会遵循用户的权限和 API 密钥的权限范围（scope）。

## n8n CLI 与服务器 CLI 的对比 <a id="n8n-cli-versus-server-cli"></a>

如果你需要管理 n8n 实例（备份、许可证管理、紧急重置），请查看[服务器 CLI](/deploy/host-n8n/configure-n8n/use-the-command-line/)——一个与 n8n 运行在同一台机器上的内置工具。

| 维度                       | n8n CLI                     | 服务器 CLI                          |
| ------------------------ | --------------------------- | -------------------------------- |
| **运行位置**                 | 任何有网络访问权限的机器                | 与 n8n 同一台机器                      |
| **身份验证**                 | API 密钥                      | 直接访问数据库                          |
| **是否要求 n8n 运行中**         | 是                           | 否（大多数操作不要求）                      |
| **最适合**                  | 开发者、集成、AI 智能体               | 实例运维人员、备份、紧急情况                   |
| **权限**                   | 遵循用户角色和 API 密钥权限范围          | 绕过访问控制                           |

## 安装 n8n-cli <a id="install-n8n-cli"></a>

```bash
# 使用 npx 直接运行（零安装） <a id="use-directly-with-npx-zero-install"></a>
npx @n8n/cli workflow list

# 或全局安装 <a id="or-install-globally"></a>
npm install -g @n8n/cli
```

## 连接到你的实例 <a id="connect-to-your-instance"></a>

```bash
n8n-cli config set-url https://your-instance.n8n.cloud
n8n-cli config set-api-key YOUR_API_KEY
n8n-cli config show
```

* 配置会保存到 `~/.n8n-cli/config.json`，文件权限受限（`0600`）。
* 在 **n8n > 实例设置 > n8n API** 中获取你的 API 密钥

也可以跳过配置文件，改用环境变量：

```bash
export N8N_URL=https://your-instance.n8n.cloud
export N8N_API_KEY=your_api_key
```

## 内联标志 <a id="inline-flags"></a>

```bash
n8n-cli --url=https://my-n8n.app.n8n.cloud --api-key=n8n_api_xxxxx workflow list
```

### 解析顺序 <a id="resolution-order"></a>

1. 命令行标志（`--url`、`--api-key`）
2. 环境变量（`N8N_URL`、`N8N_API_KEY`）
3. 配置文件（`~/.n8n-cli/config.json`）

## 命令 <a id="commands"></a>

每个命令都支持 `--help` 查看详细用法。

| 主题                  | 命令                                                                                                 |
| ------------------- | -------------------------------------------------------------------------------------------------- |
| `workflow`          | `list`、`get`、`create`、`update`、`delete`、`activate`、`deactivate`、`tags`、`transfer`                  |
| `execution`         | `list`、`get`、`retry`、`stop`、`delete`                                                               |
| `credential`        | `list`、`get`、`schema`、`create`、`delete`、`transfer`                                                 |
| `project`           | `list`、`get`、`create`、`update`、`delete`、`members`、`add-member`、`remove-member`                     |
| `tag`               | `list`、`create`、`update`、`delete`                                                                  |
| `variable`          | `list`、`create`、`update`、`delete`                                                                  |
| `data-table`        | `list`、`get`、`create`、`delete`、`rows`、`add-rows`、`update-rows`、`upsert-rows`、`delete-rows`         |
| `user`              | `list`、`get`                                                                                       |
| `config`            | `set-url`、`set-api-key`、`show`                                                                     |
| `source-control`    | `pull`                                                                                             |
| `package (preview)` | `export`、`import`、`import-selection`                                                               |
| `skill`             | `install`                                                                                          |
| `audit`             | （顶层命令）                                                                                             |
| `login` / `logout`  | （顶层命令）                                                                                             |

## 输出格式 <a id="output-formats"></a>

所有命令都通过 `--format` 支持三种输出格式：

| 格式      | 标志                         | 适用场景                |
| ------- | -------------------------- | ------------------- |
| 表格      | -`-format=table`（默认）       | 需要人类可读的终端输出         |
| JSON    | `--format=json`            | 管道传给 jq、程序化使用       |
| 仅 ID    | `--format=id-only`         | 管道传给 xargs、编写脚本     |

### 示例 <a id="examples"></a>

* 人类可读的表格

  ```bash
  n8n-cli workflow list
  ```
* 供脚本使用的 JSON

  ```bash
  n8n-cli workflow list --format=json | jq '.[] | select(.active) | .id'
  ```
* 将 ID 管道传给另一个命令

  ```bash
  n8n-cli workflow list --format=id-only | xargs -I{} n8n-cli workflow deactivate {}
  ```

## 作为技能（skill）与 Claude Code 配合使用 <a id="use-as-skill-with-claude-code"></a>

安装该技能，让 Claude 始终知道如何使用 n8n-cli：

```bash
n8n-cli skill install --global
```

然后在 Claude Code 中输入 `/n8n-cli` 即可加载它。此后 Claude 无需 MCP 就能代表你创建、更新和管理工作流。

## 示例 <a id="examples"></a>

### 列出和查看工作流 <a id="list-and-inspect-workflows"></a>

```bash
n8n-cli workflow list
n8n-cli workflow get <id>
```

### 从 JSON 创建工作流 <a id="create-a-workflow-from-json"></a>

```bash
cat workflow.json | n8n-cli workflow create --stdin
```

### 查看最近的执行 <a id="check-recent-executions"></a>

```bash
n8n-cli execution list --status=error --limit=10
```

### 创建凭据 <a id="create-a-credential"></a>

```bash
n8n-cli credential schema gmailOAuth2  # see required fields first
n8n-cli credential create --type=gmailOAuth2 --name='My Gmail' --file=cred.json
```

### 管理项目 <a id="manage-projects"></a>

```bash
n8n-cli project create --name="My Project"
n8n-cli workflow transfer <id> --project=<projectId>
```

### 导出和导入包 <a id="export-and-import-packages"></a>

:::note
**预览状态**

`package` 命令目前处于预览（Preview）阶段，后续版本可能发生变化。
:::

```bash
n8n-cli package export --workflow-id=<workflow-id> --output=export.n8np
n8n-cli package export --project-id=<project-id> --output=project.n8np
n8n-cli package import --file=export.n8np --conflict-policy=fail
n8n-cli package import --file=export.n8np --project-id=<project-id> --conflict-policy=skip
n8n-cli package import --file=export.n8np --project-id=<project-id> --data-table-schema-conflict-policy=overwrite-non-destructive
```

包的构成参阅 [n8n packages](/build/manage-workflows/n8n-packages/)，所有可用标志参阅[导入包](/build/manage-workflows/n8n-packages/import-a-package/)。

## 相关资源

* [连接](/connect/readme/)
* [n8n API](/connect/n8n-api/)
* [连接 n8n MCP 服务器](/connect/connect-to-n8n-mcp-server/)
* [Workflow SDK](/connect/workflow-sdk/)
* [连接 n8n 文档 MCP 服务器](/connect/connect-to-n8n-docs-mcp-server/)
* [创建节点](/connect/create-nodes/)
