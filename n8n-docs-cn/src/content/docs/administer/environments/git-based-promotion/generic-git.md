---
title: "Generic Git"
description: "使用 SSH 部署密钥或用户名加访问令牌，把环境连接到任意 Git 仓库，包括 GitHub 和 Bitbucket。"
---


使用 SSH 部署密钥或用户名加访问令牌，把环境连接到任意 Git 仓库，包括 GitHub 和 Bitbucket。

Generic Git 提供方通过 URL 把环境连接到任意 Git 仓库，包括 GitHub 和 Bitbucket 上的仓库。它使用 SSH 密钥，或用户名加访问令牌进行认证。

:::note
**功能可用性**

环境在以下套餐可用：

* **n8n Cloud：**企业版
* **自托管：**企业版

环境自 n8n 2.47.0 起可用。本页介绍的是环境（Environments），而不是当前默认的源码管理功能[环境（Classic）](/administer/use-source-control-and-environments/)。
:::

:::note
**预览状态**

环境目前处于预览（Preview）阶段，未来版本可能发生变化。在为生产实例配置之前，请先在测试实例上试用。关于预览阶段的含义，参见[了解功能可用性](/administer/understand-feature-availability/#feature-maturity-preview-ga-deprecated-and-removed)。
:::

## Generic Git 支持哪些功能

| 功能                                       | 是否支持                                                       |
| ------------------------------------------ | --------------------------------------------------------------- |
| 认证方式                                   | SSH 密钥，或用户名加访问令牌                           |
| 从列表中挑选仓库和分支                     | 否。你需要手动输入仓库 URL 和分支。                    |
| 把每次晋升推送到特性分支                   | 是                                                             |
| 晋升审查                                   | 否。需要有人在 Git 托管服务上手动合并特性分支。 |

## 使用 SSH 密钥连接

1. 在**连接 Generic Git** 对话框中，输入**名称**，并把**认证方式**设为 **SSH 密钥**。
2. 选择 **SSH 密钥类型**。n8n 会生成密钥对。
3. 选择**继续**，然后选择**复制部署密钥**。
4. 在你的 Git 托管服务上，把该密钥作为拥有写权限的部署密钥（deploy key）添加到仓库。

Bitbucket Cloud 只提供只读的仓库访问密钥，因此连接 Bitbucket Cloud 请使用用户名加访问令牌，或者把部署密钥添加到 Bitbucket 账户而不是仓库。账户级密钥会让 n8n 访问该账户可访问的所有仓库，所以请使用专用账户。

:::caution
请使用以 `ssh://` 开头的 SSH 仓库 URL，例如 `ssh://git@github.com/acme/n8n.git`。环境（Classic）接受的 `git@github.com:acme/n8n.git` 形式不可用。
:::

要更换密钥，请编辑该提供方并选择**生成新密钥**。把新密钥添加到你的 Git 托管服务，然后在那里移除旧密钥。

## 使用用户名和访问令牌连接

1. 在**连接 Generic Git** 对话框中，输入**名称**，并把**认证方式**设为**用户名和密码**。
2. 输入**用户名**，并在**密码或访问令牌**中填入一个对仓库拥有写权限的访问令牌。
3. 选择**继续**。

请使用不含凭据信息的 HTTPS 仓库 URL，例如 `https://github.com/acme/n8n.git`。

### 令牌需要的权限

Generic Git 只执行 Git 命令，不调用你的 Git 托管服务的 API。令牌需要对仓库代码的读写权限。如果你把每次晋升推送到特性分支，它还需要创建分支的权限。

常见 Git 托管服务：

| Git 托管服务    | 用户名                  | 令牌                                                                                                                                                                                   |
| --------------- | ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GitHub          | 你的 GitHub 用户名    | 针对该仓库的细粒度个人访问令牌，授予 **Contents**：**Read and write**。这同时也覆盖了创建分支的权限。                                                        |
| GitLab          | 你的 GitLab 用户名    | 具有 `write_repository` 作用域的个人、群组或项目访问令牌。如果是细粒度个人访问令牌，请添加 **Code**：**Download**、**Push**，以及 **Branch**：**Create**。 |
| Bitbucket Cloud | 你的 Bitbucket 用户名 | 具有 `read:repository:bitbucket` 和 `write:repository:bitbucket` 作用域的 API 令牌。                                                                                                 |

你无法更改提供方的认证方式。要切换，请另建一个提供方。

## 相关资源

* [基于 Git 的晋升](/administer/environments/git-based-promotion/)
* [GitLab](/administer/environments/git-based-promotion/gitlab/)
* [规划你的环境](/administer/environments/plan-your-environments/)
