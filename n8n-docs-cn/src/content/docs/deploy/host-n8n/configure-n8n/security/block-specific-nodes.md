---
title: "屏蔽特定节点"
description: "阻止你的 n8n 用户访问特定节点。"
---


阻止你的 n8n 用户访问特定节点。

出于安全考虑，你可能想阻止用户访问或使用特定的 n8n 节点。如果你的用户可能不可信，这样做很有帮助。

使用 `NODES_EXCLUDE` 环境变量来阻止用户访问特定节点。

如果要按项目屏蔽节点，或者不想重启 n8n，请改用[节点与凭据类型策略](/administer/policies-and-limits/control-node-availability/)。`NODES_EXCLUDE` 会直接让 n8n 不加载某个节点，因此对于绝不能运行的节点，它是更强硬的选项。

## 屏蔽节点 <a id="exclude-nodes"></a>

更新你的 `NODES_EXCLUDE` 环境变量，在其中加入一个字符串数组，包含你想阻止用户使用的所有节点。

例如，把变量设置成这样：

```
NODES_EXCLUDE: "[\"n8n-nodes-base.executeCommand\", \"n8n-nodes-base.readWriteFile\"]"
```

就会屏蔽 [Execute Command](/integrations/builtin/core-nodes/n8n-nodes-base-executecommand/) 和 [Read/Write Files from Disk](/integrations/builtin/core-nodes/n8n-nodes-base-readwritefile/) 节点。

你的 n8n 用户将无法搜索或使用这些节点。

:::caution
**`NODES_EXCLUDE` 会替换默认列表**

默认情况下，n8n 会屏蔽 **Execute Command**（`n8n-nodes-base.executeCommand`）和 **Local File Trigger**（`n8n-nodes-base.localFileTrigger`）节点。设置 `NODES_EXCLUDE` 时，你设置的值会替换这份默认列表，而不是在它基础上追加。上面的示例会解除对 **Local File Trigger** 的屏蔽。要在保持这两个默认节点屏蔽的同时屏蔽更多节点，请把它们也写进你的列表：

```
NODES_EXCLUDE: "[\"n8n-nodes-base.executeCommand\", \"n8n-nodes-base.localFileTrigger\", \"n8n-nodes-base.readWriteFile\"]"
```

:::

:::note
**Git 节点**

从 n8n 3.8.0 起，n8n 会禁用 [Git](/integrations/builtin/core-nodes/n8n-nodes-base-git/) 节点。升级时，如果没有工作流使用它，n8n 会将其移除；如果有工作流使用它，这些工作流会继续运行，但你无法再添加或编辑 Git 节点。要重新启用它，请设置 `N8N_OVERRIDE_SOFT_EXCLUDE` 并重启 n8n：

```
N8N_OVERRIDE_SOFT_EXCLUDE: "[\"n8n-nodes-base.git\"]"
```

:::

## 建议屏蔽的节点 <a id="suggested-nodes-to-block"></a>

可能带来安全风险的节点因你的使用场景和用户画像而异。以下是一些可以考虑先屏蔽的节点：

* [Execute Command](/integrations/builtin/core-nodes/n8n-nodes-base-executecommand/)
* [Read/Write Files from Disk](/integrations/builtin/core-nodes/n8n-nodes-base-readwritefile/)

## 启用默认被屏蔽的节点 <a id="enable-nodes-that-are-blocked-by-default"></a>

n8n 默认以两种不同方式屏蔽部分节点：

* 有些节点（如 **Execute Command** 和 **Local File Trigger**）位于默认的 `NODES_EXCLUDE` 列表中。要启用它们，把它们从列表中移除即可：`NODES_EXCLUDE: "[]"`
* 从 n8n 3.8.0 起，n8n 会禁用 **Git** 节点。这不归 `NODES_EXCLUDE` 管。要启用它，请把 `N8N_OVERRIDE_SOFT_EXCLUDE` 设为这个值：`N8N_OVERRIDE_SOFT_EXCLUDE: "[\"n8n-nodes-base.git\"]"`

## 相关资源 <a id="related-resources"></a>

* [安全](/deploy/host-n8n/configure-n8n/security/)：对自托管实例进行审计、加固和限制。
* [Nodes 环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/nodes/)：关于此环境变量的更多信息。
* [配置](/deploy/host-n8n/configure-n8n/basic-configuration/)：如何设置环境变量。
