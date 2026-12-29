---
title: "在环境之间迁移工作"
description: "如何把更改从一个环境迁移到另一个环境。"
---


如何把更改从一个环境迁移到另一个环境。

把工作从一个 n8n 实例发送到另一个实例的步骤，取决于你使用单个 Git 分支还是多个分支。

:::note
**功能可用性**

环境（经典版）可用于：

* **n8n Cloud**：企业版
* **自托管**：Business、企业版

环境（经典版）自 n8n 1.1.0 起可用。
:::

:::note
**新版本已推出**

这些页面介绍的是环境（经典版）。新版本参见 [环境](/administer/environments/)。环境自 n8n 2.47.0 起在 n8n Cloud 企业版和自托管企业版上可用。环境目前处于 Preview 阶段，未来版本可能变化。要对比两个版本并升级实例，参见 [从环境（经典版）升级](/administer/environments/upgrade-from-environments-classic/)。
:::

## 单分支 <a id="single-branch"></a>

如果你只有单个 Git 分支，复制工作的步骤是：

1. 把工作从一个实例推送到 Git 分支。
2. 登录另一个实例，从 Git 拉取这些工作。你可以[自动化拉取](#automatically-send-changes-to-n8n)。

## 多分支 <a id="multiple-branches"></a>

如果你有多个 Git 分支，就需要在 Git 提供方处合并分支，才能在环境之间复制工作。你无法在 n8n 中直接在环境之间复制工作。

常见模式是：

1. 在你的开发实例中完成工作。
2. 把工作推送到 Git 中的开发分支。
3. 把开发分支合并到生产分支。具体做法参见你的 Git 提供方的文档：
   * [GitHub：创建 pull request](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/creating-a-pull-request)
   * [GitLab：创建 merge request](https://docs.gitlab.com/ee/user/project/merge_requests/creating_merge_requests.html)
   * [Git：基本的分支与合并](https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging)
4. 在你的生产 n8n 实例中拉取这些更改。你可以[自动化拉取](#automatically-send-changes-to-n8n)。

## 自动把更改发送到 n8n <a id="automatically-send-changes-to-n8n"></a>

你可以使用 `/source-control/pull` API 端点自动化复制工作流程中的一部分。在合并更改之后调用该 API：

```curl
curl --request POST \
	--location '<YOUR-INSTANCE-URL>/api/v1/source-control/pull' \
	--header 'Content-Type: application/json' \
	--header 'X-N8N-API-KEY: <YOUR-API-KEY>' \
	--data '{"force": true}'
```

这意味着你可以在合并后用 GitHub Action 或 GitLab CI/CD 自动向生产实例拉取更改。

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

## 相关资源

* [使用源码管理与环境](/administer/use-source-control-and-environments/)
* [了解源码管理](/administer/use-source-control-and-environments/understand-source-control/)
* [使用环境](/administer/use-source-control-and-environments/work-with-environments/)
* [在 n8n 中使用 Git](/administer/use-source-control-and-environments/use-git-in-n8n/)
* [选择分支模式](/administer/use-source-control-and-environments/choose-branching-patterns/)
* [设置源码管理](/administer/use-source-control-and-environments/set-up-source-control/)
* [推送与拉取更改](/administer/use-source-control-and-environments/push-and-pull-changes/)
* [比较版本](/administer/use-source-control-and-environments/compare-versions/)
* [通过 public API 以编程方式使用环境](/administer/use-source-control-and-environments/use-environments-via-api/)
* [教程：使用源码管理创建环境](/administer/use-source-control-and-environments/tutorial-create-environments-with-source-control/)
