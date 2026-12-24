---
title: "基于 Git 的晋升"
description: "环境如何使用 Git 仓库和分支、n8n 支持哪些 Git 提供方，以及如何排查 Git 连接问题。"
---


环境如何使用 Git 仓库和分支、n8n 支持哪些 Git 提供方，以及如何排查 Git 连接问题。

采用基于 Git 的晋升时，变更通过一个 Git 仓库在 n8n 实例之间流动。每个环境就是一个仓库加一个分支。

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

## n8n 会向仓库写入什么

n8n 把被晋升的内容存储在仓库根目录的 `n8n/` 文件夹里。该文件夹存放一个 [n8n 包](/build/manage-workflows/n8n-packages/)：晋升时导出，应用时导入。n8n 不会改动该文件夹以外的任何内容，因此仓库里还可以放其他文件，例如 CI 配置。

## 直接提交与特性分支

根据设置不同，实例把变更晋升到环境时，要么：

* 直接提交到该环境的分支。
* 把每次晋升推送到一个名为 `n8n-promotion/<timestamp>` 的特性分支，该分支基于环境的分支创建。n8n 绝不强制推送（force-push）。使用特性分支时，环境的分支必须已存在于 Git 托管服务上。

从该环境应用变更的实例读取的是环境的分支，因此只有当有人合并特性分支之后，它们才能看到这些变更。

## 提供方

提供方（provider）保存 n8n 连接和认证你的 Git 托管服务所需的细节。同一实例上的多个环境可以共用同一个提供方。提供方类型决定了你能获得哪些功能：

| 功能                                       | Generic Git                       | GitLab                                                                                   |
| ------------------------------------------ | ------------------------------------- | ---------------------------------------------------------------------------------------- |
| 认证方式                                   | SSH 密钥，或用户名加访问令牌 | 访问令牌                                                                             |
| 从列表中挑选仓库和分支                     | 否                                    | 是                                                                                      |
| 晋升审查                                   | 否                                    | 是：GitLab 合并请求同步到 n8n，变更的可视化差异显示在**收件箱**中 |

GitHub、Bitbucket 和其他 Git 托管服务通过 Generic Git 接入，不支持仓库列表和晋升审查。

## 自托管的 n8n

* 如果你的 GitLab 实例位于内网，请在 [SSRF 防护](/deploy/host-n8n/configure-n8n/security/enable-ssrf-protection/)中用 `N8N_SSRF_ALLOWED_HOSTNAMES` 或 `N8N_SSRF_ALLOWED_IP_RANGES` 放行它，以便调用 GitLab API。
* 如果你的 Git 托管服务使用私有证书颁发机构签发的证书，请为 Git 设置 `GIT_SSL_CAINFO` 或 `GIT_SSL_CAPATH`，并为 API 调用[配置自定义证书颁发机构](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/configure-custom-ssl-certificate-authorities/)。
* 要获取详细日志，请设置 `N8N_LOG_SCOPES=promotions`。

## 故障排查

### 无法完成 Git 操作（Could not complete the Git operation）

请检查：

* 提供方里的认证信息是否正确、是否已过期。
* 使用 SSH 时，部署密钥（deploy key）是否拥有写权限。
* 分支是否存在于 Git 托管服务上。
* 仓库 URL 是否符合所用认证类型的格式。参见[Generic Git](/administer/environments/git-based-promotion/generic-git/)。

### 连接自托管 Git 主机时的证书错误

对于通过 HTTPS 访问的自托管 GitLab，请按[自托管的 n8n](#自托管的-n8n)的说明把两项都配置好：

* **Git 操作：**设置 `GIT_SSL_CAINFO` 或 `GIT_SSL_CAPATH`。n8n 不会把其他 Git SSL 变量（例如 `GIT_SSL_NO_VERIFY`）传给 Git。
* **GitLab API 调用：**配置自定义证书颁发机构。

Git 证书失败只会显示为"Could not complete the Git operation"。这些设置不适用于 SSH 远程仓库。不要关闭证书校验。

## 本节内容

* [Generic Git](/administer/environments/git-based-promotion/generic-git/)：通过 SSH 或 HTTPS 连接任意 Git 仓库。
* [GitLab](/administer/environments/git-based-promotion/gitlab/)：用访问令牌连接 GitLab，并以合并请求的形式审查晋升。

## 相关资源

* [环境](/administer/environments/)
* [规划你的环境](/administer/environments/plan-your-environments/)
* [你的第一次晋升](/administer/environments/first-promotion/)
* [晋升变更](/administer/environments/promote-changes/)
* [应用变更](/administer/environments/apply-changes/)
* [晋升审查](/administer/environments/promotion-reviews/)
* [已知限制](/administer/environments/known-limitations/)
* [从环境（Classic）升级](/administer/environments/upgrade-from-environments-classic/)
