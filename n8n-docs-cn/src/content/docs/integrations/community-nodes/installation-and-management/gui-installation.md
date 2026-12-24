---
title: "通过 GUI 安装"
---


:::note
**仅限所有者和管理员用户**

在自托管的 n8n 实例上，只有 Owner 或 Admin 角色的用户才能从 npm 安装和管理社区节点。实例所有者是设置和管理用户管理功能的人。
:::

## 安装社区节点 <a id="install-a-community-node"></a>

要从 npm 安装社区节点：

1. 进入 **Instance settings** > **Community nodes**。
2. 选择 **Install**。
3. 找到你要安装的节点：
   1. 选择 **Browse**。n8n 会打开 npm 搜索结果页，显示所有带 `n8n-community-node-package` 关键字标签的 npm 包。
   2. 浏览结果列表。你可以过滤结果，或添加更多关键字。
   3. 找到想要的包后，记下包名。如果要安装特定版本，也记下版本号。
   4. 回到 n8n。
4. 输入 npm 包名，也可以附带版本号或 dist-tag。例如，假设有一个社区节点用于访问名为 "Storms" 的天气 API。包名是 n8n-node-storms，它有三个主要版本。<br>

   * 要安装名为 n8n-node-weather 的包的最新版本：在 **Enter npm package name** 中输入 `n8n-nodes-storms`。
   * 要安装 2.3 版本：在 **Enter npm package name** 中输入 `n8n-node-storms@2.3`。
   * 要从 `beta` 这样的 dist-tag 安装：在 **Enter npm package name** 中输入 `n8n-node-storms@beta`。包作者发布的任何 [npm dist-tag](https://docs.npmjs.com/cli/commands/npm-dist-tag) 都可以用，例如 `beta`、`next` 或 `latest`。

   <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>dist-tag 只在安装时解析一次</strong></p><p>用 dist-tag 安装包时，n8n 会在那一刻把该标签解析为它的当前版本。后续更新不会跟随这个 dist-tag。例如，如果你安装 <code>n8n-node-storms@beta</code>，而 <code>beta</code> 指向版本 <code>2.0.0-beta.1</code>，n8n 会安装那个具体版本。之后的更新会与已安装的 semver 版本比较，而不是与 <code>beta</code> 标签比较。</p></div>
5. 同意使用社区节点的[风险](/integrations/community-nodes/risks/)：选择 **I understand the risks of installing unverified code from a public source.**
6. 选择 **Install**。n8n 会安装该节点，并返回 **Instance settings** 中的 **Community nodes** 列表。

:::note
**屏蔽列表中的节点**

n8n 维护着一个社区节点屏蔽列表，会阻止你安装其中的节点。更多信息参见 [n8n 社区节点屏蔽列表](/integrations/community-nodes/blocklist/)。
:::

## 卸载社区节点 <a id="uninstall-a-community-node"></a>

要卸载社区节点：

1. 进入 **Instance settings** > **Community nodes**。
2. 在你想卸载的节点上，选择 **Options** <img src="/img/ZW51LnBuZw-three-dot-options-menu.png" alt="Three dots options menu" data-size="line">。
3. 选择 **Uninstall package**。
4. 在确认弹窗中选择 **Uninstall Package**。

## 升级社区节点 <a id="upgrade-a-community-node"></a>

:::caution
**版本中的破坏性变更**

节点开发者可能在新版本中引入破坏性变更。破坏性变更指会破坏既有功能的更新。视节点开发者选择的版本管理方式而定，升级到带破坏性变更的版本可能导致所有使用该节点的工作流出问题。升级节点时务必小心。如果升级引发问题，你可以[降级](#downgrade-a-community-node)。
:::

\### 升级到最新版本

你可以在 **Instance settings** > **Community nodes** 的节点列表中把社区节点升级到最新版本。

当社区节点有新版本可用时，n8n 会在该节点上显示 **Update** 按钮。点击该按钮即可升级到最新版本。

### 升级到指定版本 <a id="upgrade-to-a-specific-version"></a>

要升级到指定版本（非最新版本），先卸载该节点，再重新安装，并确保指定目标版本。具体操作参见[安装](#install-a-community-node)说明。

## 降级社区节点 <a id="downgrade-a-community-node"></a>

如果社区节点的某个特定版本有问题，你可能想回滚到之前的版本。

为此，先卸载该社区节点，再重新安装并指定目标节点版本。具体操作参见[安装](#install-a-community-node)说明。
