---
title: "安装验证社区节点"
---


:::note
**仅限 n8n 实例所有者和管理员**

n8n 实例所有者和管理员账户可以安装和管理验证社区节点。实例所有者是设置和管理用户管理功能的人。n8n 实例的所有成员都可以在自己的工作流中使用已安装的社区节点。
:::

## 安装社区节点 <a id="install-a-community-node"></a>

要安装[验证社区节点](/connect/create-nodes/deploy-your-node/submit-community-nodes/#submit-your-node-for-verification-by-n8n)：

1. 进入**画布**，打开**节点面板**（选择 '+' 或按 ++n++）。
2. **搜索**你要找的节点。如果有匹配的验证社区节点，节点面板底部会出现 **More from the community** 区块。
3. 选择你要安装的节点。这会打开该节点的详情视图，显示其支持的全部动作。
4. 选择 **install**。这会为你的实例安装该节点，并允许所有成员在工作流中使用它。
5. 现在你可以把该节点添加到你的工作流了。

:::note
**启用验证社区节点的安装**

如果你不想让验证社区节点出现在节点面板中，可以在 [n8n Cloud 控制台](/deploy/use-n8n-cloud/use-the-cloud-console/)的 **Instance settings** 中关闭 **Verified community nodes**。如果你在自托管，可以用[环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/nodes/)控制该功能的可用性。
:::

## 卸载社区节点 <a id="uninstall-a-community-node"></a>

要卸载社区节点：

1. 进入 **Instance settings** > **Community nodes**。
2. 在你想卸载的节点上，选择 **Options** <img src="/img/ZW51LnBuZw-three-dot-options-menu.png" alt="Three dots options menu" data-size="line">。
3. 选择 **Uninstall package**。
4. 在确认弹窗中选择 **Uninstall Package**。
