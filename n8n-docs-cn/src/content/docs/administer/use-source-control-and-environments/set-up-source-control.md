---
title: "设置源码管理"
description: "把 n8n 连接到你的 Git 提供方。"
---


把 n8n 连接到你的 Git 提供方。

把一个 Git 仓库连接到 n8n 实例，并配置你的源码管理。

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

n8n 使用源码管理来提供环境。更多信息参见 [n8n 中的环境](/administer/use-source-control-and-environments/work-with-environments/)。

## 前提条件 <a id="prerequisites"></a>

要在 n8n 中使用源码管理，你需要一个 Git 仓库，支持以下任一方式：

* SSH 访问（使用部署密钥 deploy key），或
* HTTPS 访问（使用个人访问令牌 PAT）

本文假定你熟悉 Git 和你的 Git 提供方。

## 第 1 步：搭建仓库与分支 <a id="step-1-set-up-your-repository-and-branches"></a>

对于全新部署：

1. 创建一个供 n8n 使用的新仓库。
2. 创建你需要的分支。例如，如果你计划为测试和生产分别搭建不同的环境，就为每个环境各建一个分支。

要决定你的场景需要哪些分支，参见 [分支模式](/administer/use-source-control-and-environments/choose-branching-patterns/)。

## 第 2 步：在 n8n 中配置 Git <a id="step-2-configure-git-in-n8n"></a>

1. 前往 **Instance settings**（实例设置）> **Environments**（环境）。
2. 选择你的连接方式：
   * **SSH**：在 **Git repository URL** 中输入你仓库的 SSH URL（例如 `git@github.com:username/repo.git`）。
   * **HTTPS**：在 **Git repository URL** 中输入你仓库的 HTTPS URL（例如 `https://github.com/username/repo.git`）。
3. 根据连接方式配置认证：
   * **SSH**：n8n 支持 ED25519 和 RSA 公钥算法，默认使用 ED25519。如果你的 Git 托管平台要求 RSA，请在 **SSH Key** 下选择 **RSA**。复制这个 SSH 密钥。
   * **HTTPS**：输入你的凭据：
     * **Username**：你的 Git 提供方用户名。
     * **Token**：来自你的 Git 提供方的个人访问令牌（PAT）。

## 第 3 步：设置认证 <a id="step-3-set-up-authentication"></a>

根据你选择的连接方式配置认证。

### SSH 认证（使用部署密钥） <a id="ssh-authentication-using-deploy-keys"></a>

使用来自 n8n 的 SSH 密钥为仓库创建一个部署密钥（deploy key），即可设置 SSH 访问。该密钥必须拥有写权限。

步骤取决于你的 Git 提供方。常见提供方的帮助链接：

* [GitHub | 管理部署密钥](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/managing-deploy-keys)
* [GitLab | 部署密钥](https://docs.gitlab.com/ee/user/project/deploy_keys/)

### HTTPS 认证（使用个人访问令牌） <a id="https-authentication-using-personal-access-tokens"></a>

创建一个拥有仓库访问权限的个人访问令牌（PAT）。

常见提供方创建 PAT 的帮助链接：

* [GitHub | 管理个人访问令牌](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens)
* [GitLab | 个人访问令牌](https://docs.gitlab.com/ee/user/profile/personal_access_tokens.html)
* [Bitbucket | 应用密码](https://support.atlassian.com/bitbucket-cloud/docs/app-passwords/)

你的令牌需要的权限：

* 仓库读写权限
* Contents 读写（GitHub）
* 源码拉取/推送（GitLab）

#### 使用私有证书颁发机构的 Git 托管平台

:::note
**功能可用性**

Git 连接的私有证书颁发机构支持自 n8n 2.40.0 起可用。
:::

如果你的 Git 托管平台使用的证书来自私有证书颁发机构（CA），请把 n8n 实例上的 `GIT_SSL_CAINFO` 环境变量设为一个包含 CA 证书的 PEM 文件路径。Git 使用自己的信任库，因此 n8n 的[自定义证书颁发机构](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/configure-custom-ssl-certificate-authorities/)配置对 Git 连接不生效。如果你把证书保存在用 `c_rehash` 建立索引的目录里，请改用 `GIT_SSL_CAPATH` 指向该目录。

这个文件或目录会替换 Git 的默认信任库。如果实例还要连接公共 Git 托管平台，请把它们的根证书一并包含进来。

## 第 4 步：连接 n8n 并配置实例 <a id="step-4-connect-n8n-and-configure-your-instance"></a>

1. 在 n8n 的 **Instance settings** > **Environments** 中，选择 **Connect**。n8n 会连接到你的 Git 仓库。
2. 在 **Instance settings** 下，选择当前 n8n 实例要使用的分支。
3. **可选**：选择 **Protected instance**，防止用户在此实例中编辑受源码管理的资源。这对保护生产实例很有用。它具体阻止什么（包括手动运行和数据表），参见 [保护生产实例](/administer/environments/protect-a-production-instance/)。
4. **可选**：为实例选择一个自定义颜色。它会显示在菜单里源码管理推送与拉取按钮旁边，帮助用户知道自己当前在哪个实例中。
5. 选择 **Save settings**。

## 故障排查

### 连接自托管 Git 托管平台时出现证书错误

如果连接失败并出现证书校验错误（例如 `SSL certificate problem: unable to get local issuer certificate`），说明 Git 不信任你的 Git 托管平台的证书。请把签署该证书的证书颁发机构添加到实例上。参见 [使用私有证书颁发机构的 Git 托管平台](#使用私有证书颁发机构的-git-托管平台)。

不要关闭证书校验。那会去掉 HTTPS 对连接被窃听的保护。

### SSH 主机密钥校验失败

n8n 会在第一次连接时存储你的 Git 服务器的主机密钥。如果服务器的密钥发生变化（例如服务器迁移之后），n8n 会停止连接并显示 `Host key verification failed`。如果你预期到这次变更，请在 **Instance settings** > **Environments** 中选择 **Disconnect Git**，然后重新连接。断开连接会重置已存储的主机密钥。

## 相关资源

* [使用源码管理与环境](/administer/use-source-control-and-environments/)
* [了解源码管理](/administer/use-source-control-and-environments/understand-source-control/)
* [使用环境](/administer/use-source-control-and-environments/work-with-environments/)
* [在 n8n 中使用 Git](/administer/use-source-control-and-environments/use-git-in-n8n/)
* [选择分支模式](/administer/use-source-control-and-environments/choose-branching-patterns/)
* [推送与拉取更改](/administer/use-source-control-and-environments/push-and-pull-changes/)
* [比较版本](/administer/use-source-control-and-environments/compare-versions/)
* [在环境之间迁移工作](/administer/use-source-control-and-environments/move-work-between-environments/)
* [通过 public API 以编程方式使用环境](/administer/use-source-control-and-environments/use-environments-via-api/)
* [教程：使用源码管理创建环境](/administer/use-source-control-and-environments/tutorial-create-environments-with-source-control/)
