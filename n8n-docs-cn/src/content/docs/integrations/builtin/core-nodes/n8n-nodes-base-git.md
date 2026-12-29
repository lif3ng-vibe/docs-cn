---
title: "Git"
---


本文档介绍 n8n（一个工作流自动化平台）中的 Git 节点，包含使用指引与示例链接。

[Git](https://git-scm.com/) 是一个免费开源的分布式版本控制系统，能快速高效地处理从小到大的各种项目。

:::caution
**安全注意事项**

Git 节点可以在主机上运行命令。如果你的实例中有不受信任的用户，这就是一种安全风险。因此从 n8n 3.8.0 起，n8n 默认[禁用](/deploy/host-n8n/configure-n8n/security/block-specific-nodes/#exclude-nodes)该节点。
:::

:::note
**功能可用性**

Git 节点在以下环境可用：

* **自托管**：所有版本

n8n Cloud 实例上不可用。
:::

:::note
**凭据**

此节点的身份验证信息参见 [Git 凭据文档](/integrations/builtin/credentials/git/)。
:::

## 操作 <a id="operations"></a>

* **Add**：把文件或文件夹加入提交。执行 [git add](https://git-scm.com/docs/git-add)。
* **Add Config**：添加配置属性。执行 [git config](https://git-scm.com/docs/git-config) 的 set 或 add。
* **Clone** 仓库：执行 [git clone](https://git-scm.com/docs/git-clone)。
* **Commit** 文件或文件夹到 git。执行 [git commit](https://git-scm.com/docs/git-commit)。
* **Fetch** 远程仓库。执行 [git fetch](https://git-scm.com/docs/git-fetch)。
* **List Config**：返回当前配置。执行 [git config](https://git-scm.com/docs/git-config) 查询。
* **Log**：返回 git 提交历史。执行 [git log](https://git-scm.com/docs/git-log)。
* **Pull** 远程仓库：执行 [git pull](https://git-scm.com/docs/git-pull)。
* **Push** 到远程仓库：执行 [git push](https://git-scm.com/docs/git-push)。
* **Push Tags** 到远程仓库：执行 [git push --tags](https://git-scm.com/docs/git-push#Documentation/git-push.txt---tags)。
* 返回当前仓库的 **Status**：执行 [git status](https://git-scm.com/docs/git-status)。
* **Switch Branch**：执行 [git switch](https://git-scm.com/docs/git-switch)。
* 创建新的 **Tag**：执行 [git tag](https://git-scm.com/docs/git-tag)。
* **User Setup**：设置用户。

每个操作的参数与选项详情参见下方章节。

## Add <a id="add"></a>

用以下参数配置此操作：

* **Repository Path**：输入 git 仓库的本地路径。
* **Paths to Add**：在此字段中输入用逗号分隔的、要添加的文件或文件夹路径列表。你可以使用绝对路径，或相对于 **Repository Path** 的相对路径。

## Add Config <a id="add-config"></a>

用以下参数配置此操作：

* **Repository Path**：输入 git 仓库的本地路径。
* **Key**：输入要设置的键名称。
* **Value**：输入要设置的键的值。

### Add Config 选项 <a id="add-config-options"></a>

add config 操作新增 **Mode** 选项。选择在本地配置中是 **Set**（设置）还是 **Append**（追加）该设置。

## Clone <a id="clone"></a>

用以下参数配置此操作：

* **Repository Path**：输入 git 仓库的本地路径。
* **Authentication**：选择 **Authenticate** 传入凭据，选择 **None** 则不使用身份验证。
  * **Credential for Git**：如果选择 **Authenticate**，你必须选择或创建供节点使用的凭据。更多信息参见 [Git 凭据](/integrations/builtin/credentials/git/)。
* **New Repository Path**：输入你想存放克隆仓库的本地路径。
* **Source Repository**：输入要克隆的仓库的 URL 或路径。

## Commit <a id="commit"></a>

用以下参数配置此操作：

* **Repository Path**：输入 git 仓库的本地路径。
* **Message**：在此字段中输入要使用的提交信息。

### Commit 选项 <a id="commit-options"></a>

commit 操作新增 **Paths to Add** 选项。要提交所有"已添加"的文件和文件夹，请留空此字段。要提交特定的"已添加"文件和文件夹，请在此字段中输入用逗号分隔的文件或文件夹路径列表。

你可以使用绝对路径，或相对于 **Repository Path** 的相对路径。

## Fetch <a id="fetch"></a>

此操作只要求你在 **Repository Path** 参数中输入 git 仓库的本地路径。

## List Config <a id="list-config"></a>

此操作只要求你在 **Repository Path** 参数中输入 git 仓库的本地路径。

## Log <a id="log"></a>

用以下参数配置此操作：

* **Repository Path**：输入 git 仓库的本地路径。
* **Return All**：开启后，节点会返回全部结果；关闭后，节点最多返回设定的 **Limit** 条结果。
* **Limit**：仅在关闭 **Return All** 时可用。输入要返回的最大结果数。

### Log 选项 <a id="log-options"></a>

log 操作新增 **File** 选项。在此字段中输入想要获取历史记录的文件或文件夹路径。

你可以使用绝对路径，或相对于 **Repository Path** 的相对路径。

## Pull <a id="pull"></a>

此操作只要求你在 **Repository Path** 参数中输入 git 仓库的本地路径。

## Push <a id="push"></a>

用以下参数配置此操作：

* **Repository Path**：输入 git 仓库的本地路径。
* **Authentication**：选择 **Authenticate** 传入凭据，或选择 **None** 不使用身份验证。
  * 如果选择 **Authenticate**，你必须选择或创建供节点使用的 **Credential for Git**。更多信息参见 [Git 凭据](/integrations/builtin/credentials/git/)。

### Push 选项 <a id="push-options"></a>

push 操作新增 **Target Repository** 选项。在此字段中输入要推送到的仓库的 URL 或路径。

## Push Tags <a id="push-tags"></a>

此操作只要求你在 **Repository Path** 参数中输入 git 仓库的本地路径。

## Status <a id="status"></a>

此操作只要求你在 **Repository Path** 参数中输入 git 仓库的本地路径。

## Switch Branch <a id="switch-branch"></a>

用以下参数配置此操作：

* **Repository Path**：输入 git 仓库的本地路径。
* **Branch Name**：输入你要切换到的分支名称。

## Tag <a id="tag"></a>

用以下参数配置此操作：

* **Repository Path**：输入 git 仓库的本地路径。
* **Name**：在此字段中输入要创建的标签名称。

## User Setup <a id="user-setup"></a>

此操作只要求你在 **Repository Path** 参数中输入 git 仓库的本地路径。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Git 集成模板](https://n8n.io/integrations/git)或[搜索全部模板](https://n8n.io/workflows/)
