---
title: "GitLab"
description: "使用访问令牌把环境连接到 GitLab，从列表挑选仓库和分支，并以 GitLab 合并请求的形式审查晋升。"
---


使用访问令牌把环境连接到 GitLab，从列表挑选仓库和分支，并以 GitLab 合并请求的形式审查晋升。

GitLab 提供方把环境连接到 GitLab.com 或自管理 GitLab 实例上的仓库。它会列出你的仓库和分支，并支持基于合并请求的晋升审查，你可以在 n8n 中直观地审查这些变更。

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

## GitLab 支持哪些功能

| 功能                                       | 是否支持                                                                                |
| ------------------------------------------ | ---------------------------------------------------------------------------------------- |
| 认证方式                                   | 访问令牌                                                                             |
| 从列表中挑选仓库和分支                     | 是                                                                                      |
| 把每次晋升推送到特性分支                   | 是，通过合并请求                                                                |
| 晋升审查                                   | 是：GitLab 合并请求同步到 n8n，变更的可视化差异显示在**收件箱**中 |

## 创建访问令牌

n8n 只需要一个 GitLab 令牌。可以创建 classic 访问令牌或细粒度个人访问令牌。无论选择哪种，令牌所属用户在仓库上至少要有 Developer 角色，因为 n8n 只列出该用户拥有这一角色的仓库。要把晋升审查合并到受保护分支，该用户还需要拥有分支保护规则允许合并的角色，默认为 Maintainer。

### Classic 访问令牌

创建一个具有 `api` 和 `write_repository` 作用域的个人、群组或项目访问令牌。n8n 建议使用群组访问令牌，因为它不与可能离职的个人绑定。

### 细粒度个人访问令牌

如果你的 GitLab 版本支持，请使用细粒度个人访问令牌。

1. 在 GitLab 中开始创建新的细粒度个人访问令牌。参见 GitLab 文档中的 [Fine-grained personal access tokens](https://docs.gitlab.com/auth/tokens/fine_grained_access_tokens/)。
2. 在**群组和项目访问**下，选择**仅限我所属的特定群组或项目**，并添加仓库所在的项目或群组。
3. 在**添加资源权限**下，添加下表中的每一个资源并选择其权限。令牌需要全部这些权限。在资源选择器中，每个资源位于一个**资源访问**标签页和一个类别之下。
4. 选择**生成令牌**，并复制该令牌。

| 资源访问标签页        | 类别                 | 资源              | 权限                         | n8n 用它来                                                      |
| --------------------- | -------------------- | ----------------- | ---------------------------- | ------------------------------------------------------------------- |
| **User**              | **System Access**    | **User**          | Read                         | 校验令牌                                                     |
| **User**              | **Projects**         | **Project**       | Read                         | 列出仓库                                                   |
| **Group and project** | **Repository**       | **Branch**        | Create、Read、Delete         | 列出分支、推送特性分支，并在合并后删除它们 |
| **Group and project** | **Repository**       | **Code**          | Download、Push               | 读取仓库内容并向仓库推送                                |
| **Group and project** | **Repository**       | **Merge Request** | Create、Read、Approve、Merge | 发起、批准和合并晋升审查                          |
| **Group and project** | **Project Planning** | **Work Item**     | Create、Read                 | 在合并请求上添加批准备注，并读取其评论   |

## 设置 GitLab 提供方

1. 在**连接 GitLab** 对话框中，输入**名称**、**GitLab 基础 URL**（例如 `https://gitlab.com` 或 `https://gitlab.example.com`）以及**访问令牌**。
2. 选择**继续**。
3. 在环境设置中，从列表里挑选**仓库**和**分支**。

对于位于内网或使用私有证书颁发机构的自管理 GitLab 实例，参见[基于 Git 的晋升](/administer/environments/git-based-promotion/#self-hosted-n8n)。

## 以合并请求进行晋升审查

要以合并请求的形式审查晋升，请在你晋升到的环境上开启**在 GitLab 中打开合并请求**。关于如何审查和批准它们，参见[使用 GitLab 的晋升审查](/administer/environments/promotion-reviews/#promotion-reviews-with-gitlab)。

## 相关资源

* [基于 Git 的晋升](/administer/environments/git-based-promotion/)
* [Generic Git](/administer/environments/git-based-promotion/generic-git/)
* [晋升审查](/administer/environments/promotion-reviews/)
* [规划你的环境](/administer/environments/plan-your-environments/)
