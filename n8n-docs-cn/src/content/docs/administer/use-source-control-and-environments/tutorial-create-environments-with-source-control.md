---
title: "教程：使用源码管理创建环境"
description: "如何使用 n8n 的源码管理功能创建环境。"
---


如何使用 n8n 的源码管理功能创建环境。

本教程端到端地讲解搭建环境的过程。你会创建两个环境：开发环境和生产环境。教程使用 GitHub 作为 Git 提供方，其他提供方的流程类似。

:::note
**功能可用性**

环境（经典版）可用于：

* **n8n Cloud**：企业版
* **自托管**：Business、企业版

环境（经典版）自 n8n 1.1.0 起可用。

* 你必须是 n8n 实例所有者或实例管理员才能启用和配置源码管理。
* 实例所有者和实例管理员可以向已连接的仓库推送更改、从仓库拉取更改。
* 项目管理员可以向已连接的仓库推送更改，但不能从仓库拉取更改。
  :::

:::note
**新版本已推出**

这些页面介绍的是环境（经典版）。新版本参见 [环境](/administer/environments/)。环境自 n8n 2.47.0 起在 n8n Cloud 企业版和自托管企业版上可用。环境目前处于 Preview 阶段，未来版本可能变化。要对比两个版本并升级实例，参见 [从环境（经典版）升级](/administer/environments/upgrade-from-environments-classic/)。
:::

n8n 的环境功能构建在版本控制软件 Git 之上。你把一个 n8n 实例连接到一个 Git 分支，并使用推送-拉取模式在环境之间迁移工作。你应该对环境与 Git 有一些了解。如果需要更多信息，参见：

* [n8n 中的环境](/administer/use-source-control-and-environments/work-with-environments/)：环境的用途，以及它在 n8n 中的运作方式。
* [Git 与 n8n](/administer/use-source-control-and-environments/use-git-in-n8n/)：Git 概念与 n8n 中的源码管理。

## 选择你的源码管理模式 <a id="choose-your-source-control-pattern"></a>

在设置源码管理和环境之前，你需要规划你的环境，以及它们与 Git 分支的对应关系。n8n 支持多种[分支模式](/administer/use-source-control-and-environments/choose-branching-patterns/)。就环境而言，你需要在两种模式之间做出选择：多实例多分支，或多实例单分支。本教程两种都会讲到。

:::note
**建议：不要向同一个 n8n 实例既推送又拉取**

你可以把工作从实例推送到分支，再拉取到同一个实例。n8n 不建议这样做。为了降低合并冲突和覆盖工作的风险，请尽量建立工作单向流动的流程：要么只流向 Git，要么只来自 Git，不要两者兼有。
:::

### 多实例、多分支 <a id="multiple-instances-multiple-branches"></a>

![开发 n8n 实例连接到开发分支，生产实例连接到生产分支](/img/Wx0aS5wbmc-vc-multi-multi.png)

这种模式的优势：

* 多了一层保护，避免变更误入生产环境。你必须先在 GitHub 上发起 pull request，才能在环境之间复制工作。
* 支持两个以上的实例。

缺点是在环境之间复制工作需要更多手动步骤。

### 多实例、单分支 <a id="multiple-instances-one-branch"></a>

![开发和生产两个 n8n 实例都连接到同一个 Git 分支](/img/1vbmUucG5n-vc-multi-one.png)

这种模式的优势是：当你从一个实例推送时，其他环境立刻就能拿到工作。

缺点是：

* 如果误推送，工作有可能进入你的生产实例。如果你[使用 GitHub Action 自动拉取](/administer/use-source-control-and-environments/tutorial-create-environments-with-source-control/#optional-use-a-github-action-to-automate-pulls)到生产环境，就必须使用多实例多分支模式，或者格外小心，绝不推送不想进入生产的工作。
* 对同一个实例既推送又拉取可能导致数据丢失，因为执行这些操作时更改会被覆盖。你应该建立流程，确保内容单向流动。

## 搭建你的仓库 <a id="set-up-your-repository"></a>

选定模式之后，你需要搭建 GitHub 仓库。

**多分支**


1. [创建一个新仓库](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository)。
   * 确保仓库是私有的，除非你想让自己的工作流、标签、变量存根和凭据存根暴露在互联网上。
   * 创建仓库时附带 README，这样你就能立即创建分支。
2. 创建一个名为 `production` 的分支和另一个名为 `development` 的分支。具体指引参见[在仓库中创建与删除分支](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/creating-and-deleting-branches-within-your-repository)。


**单分支**

[创建一个新仓库](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository)。

* 确保仓库是私有的，除非你想让自己的工作流、标签、变量存根和凭据存根暴露在互联网上。
* 创建仓库时附带 README。这会创建 `main` 分支，你将连接到它。


## 把你的 n8n 实例连接到仓库 <a id="connect-your-n8n-instances-to-your-repository"></a>

创建两个 n8n 实例：一个用于开发，一个用于生产。

### 在 n8n 中配置 Git <a id="configure-git-in-n8n"></a>

1. 前往 **Instance settings**（实例设置）> **Environments**（环境）。
2. 选择你的连接方式：
   * **SSH**：在 **Git repository URL** 中输入你仓库的 SSH URL（例如 `git@github.com:username/repo.git`）。
   * **HTTPS**：在 **Git repository URL** 中输入你仓库的 HTTPS URL（例如 `https://github.com/username/repo.git`）。
3. 根据连接方式配置认证：
   * **SSH**：n8n 支持 ED25519 和 RSA 公钥算法，默认使用 ED25519。如果你的 Git 托管平台要求 RSA，请在 **SSH Key** 下选择 **RSA**。复制这个 SSH 密钥。
   * **HTTPS**：输入你的凭据：
     * **Username**：你的 Git 提供方用户名。
     * **Token**：来自你的 Git 提供方的个人访问令牌（PAT）。

### 设置部署密钥 <a id="set-up-a-deploy-key"></a>

使用来自 n8n 的 SSH 密钥为仓库创建一个部署密钥（deploy key），即可设置 SSH 访问。该密钥必须拥有写权限。具体指引参见 [GitHub | 管理部署密钥](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/managing-deploy-keys)。

### 连接 n8n 并配置实例 <a id="connect-n8n-and-configure-your-instance"></a>

**多分支**


1. 在 n8n 的 **Instance settings** > **Environments** 中，选择 **Connect**。n8n 会连接到你的 Git 仓库。
2. 在 **Instance settings** 下，选择当前 n8n 实例要使用的分支。把生产分支连接到生产实例，把开发分支连接到开发实例。
3. 仅生产实例：选择 **Protected instance**，防止用户在此实例中编辑工作流。
4. 选择 **Save settings**。


**单分支**


1. 在 n8n 的 **Instance settings** > **Environments** 中，选择 **Connect**。
2. 在 **Instance settings** 下，选择 main 分支。
3. 仅生产实例：选择 **Protected instance**，防止用户在此实例中编辑工作流。
4. 选择 **Save settings**。


## 从开发环境推送工作 <a id="push-work-from-development"></a>

在你的开发实例中，创建一些工作流、标签、变量和凭据。

要把工作推送到 Git：

1. 在主菜单中选择 **Push** <img src="/img/ljb24ucG5n-push-icon.png" alt="推送图标" data-size="line">。
2. 在 **Commit and push changes** 弹窗中，选择要推送的工作流和数据表。你可以按状态（新增、修改、删除）过滤，也可以搜索条目。n8n 会自动推送标签、变量存根和凭据存根。

   n8n 推送的是工作流当前保存的版本，而不是已发布的版本。之后你需要在远程服务器上单独发布版本。
3. 输入提交信息。它应当是一句话，描述你正在做的更改。
4. 选择 **Commit and Push**。n8n 会把工作发送到 Git，完成后显示成功消息。

## 拉取工作到生产环境 <a id="pull-work-to-production"></a>

现在你的工作已经在 GitHub 上了。如果你使用多分支结构，它在开发分支上；如果你选择了单分支结构，它在 main 上。

**多分支**


1. 在 GitHub 中，创建一个把 development 合并到 production 的 pull request。
2. 合并这个 pull request。
3. 在你的生产实例中，在主菜单中选择 **Pull** <img src="/img/ljb24ucG5n-pull-icon.png" alt="拉取图标" data-size="line">。


**单分支**

在你的生产实例中，在主菜单中选择 **Pull** <img src="/img/ljb24ucG5n-pull-icon.png" alt="拉取图标" data-size="line">。


<details>

<summary>查看截图</summary>

<figure><img src="/img/9zZWQucG5n-pull-push-menu-closed.png" alt=""><figcaption><p>菜单收起时的拉取与推送按钮</p></figcaption></figure>

<figure><img src="/img/cGVuLnBuZw-pull-push-menu-open.png" alt=""><figcaption><p>菜单展开时的拉取与推送按钮</p></figcaption></figure>

</details>

### 可选：使用 GitHub Action 自动化拉取 <a id="optional-use-a-github-action-to-automate-pulls"></a>

如果你不想登录生产实例手动拉取，可以使用 [GitHub Action](https://docs.github.com/en/actions/creating-actions/about-custom-actions) 和 [n8n API](/connect/n8n-api/)，在你每次向 production 或 main 分支推送新工作时自动拉取。

GitHub Action 示例：

```yaml
name: CI
on:
  # Trigger the workflow on push or pull request events for the "production" branch
  push:
    branches: [ "production" ]
  # Allows you to run this workflow manually from the Actions tab
  workflow_dispatch:
jobs:
  run-pull:
    runs-on: ubuntu-latest
    steps:
      - name: PULL
				# Use GitHub secrets to protect sensitive information
        run: >
          curl --location '${{ secrets.INSTANCE_URL }}/version-control/pull' --header
          'Content-Type: application/json' --header 'X-N8N-API-KEY: ${{ secrets.INSTANCE_API_KEY }}'
```

## 后续步骤 <a id="next-steps"></a>

进一步了解：

* [n8n 中的环境](/administer/use-source-control-and-environments/work-with-environments/)和 [Git 与 n8n](/administer/use-source-control-and-environments/use-git-in-n8n/)
* [源码管理模式](/administer/use-source-control-and-environments/choose-branching-patterns/)

## 相关资源

* [使用源码管理与环境](/administer/use-source-control-and-environments/)
* [了解源码管理](/administer/use-source-control-and-environments/understand-source-control/)
* [使用环境](/administer/use-source-control-and-environments/work-with-environments/)
* [在 n8n 中使用 Git](/administer/use-source-control-and-environments/use-git-in-n8n/)
* [选择分支模式](/administer/use-source-control-and-environments/choose-branching-patterns/)
* [设置源码管理](/administer/use-source-control-and-environments/set-up-source-control/)
* [推送与拉取更改](/administer/use-source-control-and-environments/push-and-pull-changes/)
* [比较版本](/administer/use-source-control-and-environments/compare-versions/)
* [在环境之间迁移工作](/administer/use-source-control-and-environments/move-work-between-environments/)
* [通过 public API 以编程方式使用环境](/administer/use-source-control-and-environments/use-environments-via-api/)
