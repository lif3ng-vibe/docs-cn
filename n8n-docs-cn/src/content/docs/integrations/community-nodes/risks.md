---
title: "风险"
---


从 npm 安装社区节点意味着你在把来自公开来源的未验证代码安装进你的 n8n 实例。这存在一些风险。

风险包括：

* 系统安全：社区节点对运行 n8n 的机器拥有完全访问权限，可以做任何事，包括恶意操作。
* 数据安全：你使用的任何社区节点都能访问你工作流中的数据。
* 破坏性变更：节点开发者可能在新版本中引入破坏性变更。破坏性变更指会破坏既有功能的更新。视节点开发者选择的版本管理方式而定，升级到带破坏性变更的版本可能导致所有使用该节点的工作流出问题。升级节点时务必小心。

:::note
**n8n 会审核验证社区节点**

除了 npm 上公开可用的社区节点，n8n 还会对部分节点进行检查，让它们以[节点面板内验证社区节点](/integrations/community-nodes/installation-and-management/install-verified-community-nodes/)的形式提供。这些节点必须满足一套数据与系统安全要求才能获得批准。
:::

## 举报有问题的社区节点 <a id="report-bad-community-nodes"></a>

你可以把有问题的社区节点举报到 \[<security@n8n.io>]\(mailto: <security@n8n.io>)

## 禁用社区节点 <a id="disable-community-nodes"></a>

如果你在自托管 n8n，可以把 `N8N_COMMUNITY_PACKAGES_ENABLED` 设为 `false` 来禁用社区节点。在 n8n Cloud 上，实例所有者可以在 [n8n Cloud 控制台](/deploy/use-n8n-cloud/use-the-cloud-console/)的 **Instance settings** 中关闭 **Verified community nodes**。更多信息参见[故障排查](/integrations/community-nodes/troubleshooting/)。
