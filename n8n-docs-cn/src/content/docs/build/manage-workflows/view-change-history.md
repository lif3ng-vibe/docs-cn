---
title: "查看变更历史"
description: "查看并恢复工作流的过往版本。"
---


查看并恢复工作流的过往版本。

:::note
**功能可用性**

完整工作流历史在以下环境可用：

* **n8n Cloud**：Enterprise
* **自托管**：Enterprise
  :::

过去 24 小时内的版本对所有用户可用。过去五天内的版本在 n8n Cloud Pro 上可用。

使用工作流历史查看并恢复工作流的过往版本。

## 理解工作流历史 <a id="understand-workflow-history"></a>

以下情况会创建新版本：

* 保存工作流。
* 恢复旧版本。n8n 会在恢复前保存最新版本。
* 使用[源码管理](/administer/use-source-control-and-environments/)从 Git 仓库拉取。注意 n8n 把版本保存到实例数据库，而不是 Git。

修改工作流设置不会创建新版本。

:::note
**工作流历史与执行历史**

不要把工作流历史和[工作流级执行列表](/build/understand-workflows/understand-executions/view-executions-for-a-single-workflow/)混为一谈。

执行是工作流的运行。通过执行列表，你可以看到工作流当前版本过去的运行情况。你可以把之前的执行复制进编辑器，在当前工作流中[调试并重跑历史执行](/build/understand-workflows/understand-executions/debug-executions/)。

工作流历史则是工作流的过往版本：例如一个节点不同的版本，或参数设置不同的版本。
:::

## 查看工作流历史 <a id="view-workflow-history"></a>

查看工作流历史的方法：

1. 打开工作流。
2. 选择 **Workflow history** <img src="/img/b3J5LnBuZw-workflow-history.png" alt="工作流历史图标" data-size="line">。n8n 会打开一个菜单，列出已保存的工作流版本，并显示一个画布预览选中的版本。

## 恢复或复制过往版本 <a id="restore-or-copy-previous-versions"></a>

你可以恢复某个过往版本，也可以复制一份：

1. 在想恢复或复制的版本上，选择 **Options** <img src="/img/ZW51LnBuZw-three-dot-options-menu.png" alt="Options 图标" data-size="line">。
2. 选择你想做的事：
   * **Restore version**：用选中的版本替换你当前的工作流。
   * **Clone to new workflow**：基于选中的版本创建一个新工作流。
   * **Open version in new tab**：在新标签页中打开显示选中的版本。可用于对比版本。
   * **Download**：把该版本下载为 JSON。
   * **Name version**：给版本命名并添加描述。n8n 永远不会自动清理已命名的版本。更多细节参见[命名版本](/build/understand-workflows/save-and-publish-workflows/#naming-versions)。已命名版本在 n8n Cloud Pro 和 Enterprise、自托管 Business 和 Enterprise 上可用。

## 相关资源

* [管理工作流](/build/manage-workflows/)
* [配置工作流设置](/build/manage-workflows/configure-workflow-settings/)
* [为工作流打标签](/build/manage-workflows/tag-workflows/)
* [收藏条目](/build/manage-workflows/favorite-items/)
* [评审工作流](/build/manage-workflows/workflow-reviews/)
* [导出与导入](/build/manage-workflows/export-and-import/)
* [n8n 包](/build/manage-workflows/n8n-packages/)
* [与他人共享](/build/manage-workflows/share-with-others/)

