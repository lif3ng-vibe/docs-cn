---
title: "版本对比"
description: "对比 n8n 自托管的套餐与版本：Community、Registered Community、Business 和 Enterprise。"
---


对比 n8n 自托管的套餐与版本：Community、Registered Community、Business 和 Enterprise。

每种自托管安装运行的都是同一底层产品。你可以一直使用免费的社区版（Community edition），也可以免费注册解锁额外功能，或订阅付费套餐获取许可证密钥来解锁该套餐的功能。

* **社区版（Community edition）**：免费版本。没有许可证密钥时 n8n 就以此运行。
* **注册社区版（Registered Community edition）**：免费社区版加上通过注册邮箱解锁的额外功能。依然免费。
* **Business** 和 **Enterprise** 套餐：付费套餐。订阅后你会获得许可证密钥，解锁对应套餐的功能。

:::note
**套餐、版本还是许可证？**

**版本**（edition）**指你运行的自托管软件的变体：Community、Registered Community、Business 或 Enterprise**。套餐（plan）指你购买的付费订阅层级，适用于自托管或 [n8n Cloud](/deploy/use-n8n-cloud/start-your-free-trial/)。订阅付费套餐后，你会获得一个**许可证**（license）密钥，解锁该套餐的功能。注册免费社区版同样需要使用许可证密钥。定义详见[术语表](/key-concept-glossary/#edition-n8n)。
:::

:::note
**定价页面才是唯一权威来源**

各套餐和版本的具体功能可能变化。最新的功能划分请查看[定价页面](https://n8n.io/pricing/)。本页只解释各套餐和版本是什么、它们之间的主要差异，并非完整功能列表。
:::

套餐与平台限制如何叠加功能成熟度（Preview、GA、已弃用、已移除）以及 n8n 版本号，请参阅[了解功能可用性](/administer/understand-feature-availability/)。

## 社区版 <a id="community-edition"></a>

社区版包含 n8n 几乎完整的功能集，但不包括以下功能：

* [自定义变量](/build/code-in-n8n/define-custom-variables/)
* [环境](/administer/use-source-control-and-environments/)
* [外部密钥](/administer/manage-credentials/use-external-secret-stores/)
* [二进制数据的外部存储](/deploy/host-n8n/configure-n8n/scaling/use-external-storage/)
* [日志流](/administer/observe-and-log/stream-logs-to-external-systems/)（[日志记录](/deploy/host-n8n/keep-n8n-running/set-up-logging/)功能*是*包含的）
* [Multi-main 模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/#multi-main-setup)（[队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)*是*包含的）
* [团队项目](/administer/manage-users-and-access/organize-work-in-projects/)
* SSO（[SAML](/deploy/host-n8n/configure-n8n/security/configure-sso/)、[OIDC](/administer/manage-users-and-access/verify-user-identity/use-oidc/)、[LDAP](/administer/manage-users-and-access/verify-user-identity/connect-ldap/)）
* 共享（[工作流](/build/manage-workflows/share-with-others/)与[凭据](/administer/manage-credentials/share-credentials-securely/)）（只有实例所有者和创建者本人能访问工作流和凭据）
* [使用 Git 进行版本控制](/administer/use-source-control-and-environments/)

这些功能在自托管的 Business 和 Enterprise 套餐中可用，部分在 n8n Cloud 上也可用。最新的功能划分请查看[定价](https://n8n.io/pricing/)。

## 注册社区版 <a id="registered-community-edition"></a>

用你的邮箱注册社区版，即可获得免费的许可证密钥。它会为社区版解锁以下功能：

* 文件夹：把工作流整理进清晰的文件夹
* [在编辑器中调试](/build/understand-workflows/understand-executions/debug-executions/)：处理工作流时复制并固定[^1]执行数据
* [自定义执行数据](/build/understand-workflows/understand-executions/customize-executions-data/)：保存、查找并标注执行元数据

注册新的社区版实例时，在首次创建账号的过程中选择相应选项即可。

注册已有的社区版实例：

1. 在左侧菜单底部选择 **Instance settings**。
2. 选择 **Plan & usage**。
3. 选择 **Unlock**，输入你的邮箱，然后选择 **Send me a free license key**。
4. 到你输入的账号对应邮箱中查收。

拿到许可证密钥后，点击许可证邮件中的按钮激活，或前往 **Instance settings** > **Plan & usage** 并选择 **Enter activation key**。

## Business 与 Enterprise 套餐 <a id="business-and-enterprise-editions"></a>

Business 和 Enterprise 套餐会解锁社区版不包含的付费功能，例如 SSO、环境、外部密钥和日志流。Enterprise 套餐还提供安全、扩展和治理方面最先进的功能。在企业范围内落地 Enterprise 的指南请参阅 [Enterprise Hub](/enterprise-hub/)。

订阅付费套餐后，你会获得许可证密钥来解锁该套餐的功能。把密钥添加到你的实例即可激活。如何获取和激活密钥请参阅[管理你的许可证](/deploy/host-n8n/configure-n8n/manage-your-license/)。各套餐包含的功能请查看[定价页面](https://n8n.io/pricing/)。

## 哪种套餐或版本适合你 <a id="which-edition-is-right-for-you"></a>

* 想免费自托管 n8n 并获得几乎完整的功能集，用**社区版**。
* **注册**你的社区版（免费），还能额外获得文件夹、编辑器内调试和自定义执行数据。
* 需要 SSO、环境、项目或外部密钥等付费功能时，订阅 **Business** 或 **Enterprise** 套餐。如果完全不想管理基础设施，可以考虑改用 [n8n Cloud](/deploy/use-n8n-cloud/start-your-free-trial/)。

## 相关资源

* [托管 n8n](/deploy/host-n8n/)
* [安装选项](/deploy/host-n8n/install-options/)
* [配置 n8n](/deploy/host-n8n/configure-n8n/)
* [保持 n8n 运行](/deploy/host-n8n/keep-n8n-running/)
* [了解架构](/deploy/host-n8n/understand-the-architecture/)
* [作为 OEM 集成部署](/deploy/host-n8n/deploy-as-an-oem-integration/)
* [使用 AI starter kit 部署](/deploy/host-n8n/deploy-with-the-ai-starter-kit/)

[^1]: 数据固定让你在工作流开发期间临时冻结节点的输出数据，从而用可预测的数据开发工作流，不必反复请求外部服务。生产工作流会忽略固定数据，并在每次执行时请求新数据。
