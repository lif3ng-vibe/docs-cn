---
title: "画布分组"
description: "在画布上把相关节点编成一组，让大型工作流保持可读。"
---


在画布上把相关节点编成一组，让大型工作流保持可读。

:::note
**功能可用性**

画布分组（Canvas Groups）自 n8n 2.28.0 起逐步推出，自 n8n 2.31.0 起在所有实例上可用。
:::

画布分组让你可以把相关节点在画布上组织成一个具名分组。把处理工作流某一部分的节点编成组、命名，然后在想要更清爽的视图时折叠它。画布分组会随工作流一起保存，因此任何打开这个工作流的人看到的都是同样的结构。折叠画布分组以获得更简洁的视图属于个人偏好，保存在你的浏览器中。你还可以为画布分组添加描述，让阅读工作流的人一眼就能看出这部分在做什么。

![一个同时包含展开与折叠画布分组的工作流，部分分组带有描述](/img/aWV3LnBuZw-canvas-groups-overview.png)

## 创建画布分组 <a id="create-a-canvas-group"></a>

1. 选中要分组的节点。在它们周围拖出一个选择框，或按住 `Ctrl/Cmd` 逐个点击节点。
2. 选择选区上方工具栏中的**分组节点**（Group nodes）图标 <img src="/img/m91cC5zdmc-group.svg" alt="分组节点图标" data-size="line">，或在选区的右键菜单中选择**分组节点**，或按 `Ctrl/Cmd` + `G`。
3. n8n 会创建画布分组并高亮名称字段，方便你立即输入名称。

只有当选区能构成一个有效的画布分组时才能分组。规则见[可以分组的范围](#what-you-can-group)。

## 命名画布分组 <a id="name-a-canvas-group"></a>

创建画布分组时，n8n 会自动分配一个默认名称（例如"Group 1"）并高亮它，你可以立即替换成更有描述性的名称，也可以保留建议的名称。

之后要重命名画布分组，先选中它并按 `Space`，或在右键菜单中选择**重命名分组**（Rename group）。对展开的分组，这会高亮名称让你就地编辑；对折叠的分组，则会打开一个对话框供你编辑名称。你也可以直接点击展开分组的名称来编辑。点击分组以外的任意位置即可保存。分组名称不能为空。

## 为画布分组添加描述 <a id="add-a-description-to-a-canvas-group"></a>

你可以为画布分组添加一段可选描述，最长 145 个字符，让阅读者不用展开分组就能了解工作流这一部分在做什么。描述会随工作流保存，在你复制分组或复制粘贴分组时也会跟随分组一起保留。

在展开的画布分组上，描述显示在名称下方。点击**添加描述**（Add description）撰写描述，输入内容后按 `Enter` 保存。

在折叠的画布分组上，名称旁边会显示一个信息图标。悬停在上面即可阅读描述。

如果想让描述无需悬停也保持可见，可以点击描述卡片上的眼睛图标将其锁定展开，或右键点击画布分组并选择**显示分组描述**（Show group description）。要一次性显示或隐藏所有描述，可使用画布右键菜单中的**显示分组描述**（Show group descriptions）或**隐藏分组描述**（Hide group descriptions）。与折叠状态一样，描述的可见性属于个人偏好，保存在你的浏览器中。

缩放得足够远时（大约低于三分之二缩放比例），描述会自动隐藏。如果导入的工作流带有超过 145 个字符的描述，n8n 会将其缩短并显示警告。

## 折叠与展开画布分组 <a id="collapse-and-expand-a-canvas-group"></a>

折叠画布分组可以隐藏其节点，只显示名称，以及描述（如有，参见[为画布分组添加描述](#add-a-description-to-a-canvas-group)）。这样能把大型工作流收缩成更易读的视图。

点击画布分组的头部即可折叠或展开它。要一次操作多个分组，可以使用画布右键菜单中的**展开所有分组**（Expand all groups）或**折叠所有分组**（Collapse all groups），或按 `Alt` + `G` 展开、`Shift` + `Alt` + `G` 折叠。当选中了分组或分组内的节点时，快捷键只作用于这些分组；未选中任何内容时，则作用于所有画布分组。

n8n 会记住你展开过哪些画布分组，并在你重新打开工作流时保持同样的视图。这个偏好保存在你的浏览器中，因此只对你和你当前的设备生效，不会随工作流保存，也不会同步到其他浏览器或其他人。

## 解散分组 <a id="ungroup"></a>

要把画布分组重新拆回独立节点，可以选择分组上方的**解散分组**（Ungroup）图标 <img src="/img/b3VwLnN2Zw-ungroup.svg" alt="解散分组图标" data-size="line">，或在右键菜单中选择**解散节点分组**（Ungroup nodes），或按 `Ctrl/Cmd` + `Shift` + `G`。节点会保留在画布上。

## 右键菜单中的分组操作 <a id="group-actions-from-the-context-menu"></a>

右键点击画布分组可打开其上下文菜单。**重命名分组**（Rename group）和**解散节点分组**（Ungroup nodes）位于顶部，其后是与多节点选区相同的操作，只是措辞针对分组（**复制分组**（Copy group）、**删除分组**（Delete group）等）。该菜单同样适用于折叠的分组，此时操作会作用于其中被隐藏的节点。

右键点击画布空白区域可以使用**展开所有分组**（Expand all groups）和**折叠所有分组**（Collapse all groups）。当你的选区包含分组时，上下文菜单会改为提供**展开所选**（Expand selected）和**折叠所选**（Collapse selected）。

## 可以分组的范围 <a id="what-you-can-group"></a>

并非每个选区都能成为画布分组。选中节点时，n8n 会检查几条规则，只有全部通过才显示**分组节点**（Group nodes）图标 <img src="/img/m91cC5zdmc-group.svg" alt="分组节点图标" data-size="line">。如果图标没有出现，请对照以下规则检查你的选区：

* 这些节点尚未属于其他画布分组。
* 选区不包含触发器（trigger）节点。触发器是工作流的起点，必须留在画布分组之外。
* 节点构成一条相连的链。不相邻的节点无法加入同一个画布分组。
* 分组外的节点只能连接到分组的首个或末个节点，不能直接连接到中间的节点。
* AI 节点与其子节点（sub-node，即聊天模型、记忆和工具）必须在同一个画布分组内。子节点连接不能跨越画布分组的边界。
* 选区至少包含两个条目。无法创建只含单个节点的画布分组。
* 便签可以和节点一起纳入画布分组。

如果已保存的工作流中包含违反这些规则的画布分组（例如导入了在别处编辑过的工作流），n8n 会在工作流保存时自动解散这些分组并显示警告。节点会保留在画布上。

## 只读工作流中的画布分组 <a id="canvas-groups-in-read-only-workflows"></a>

当工作流以只读方式展示时（例如在工作流历史或共享视图中），画布分组默认展开显示，方便你看到完整的工作流。

## 键盘快捷键 <a id="keyboard-shortcuts"></a>

| 操作                                     | 快捷键                   |
| ------------------------------------------ | -------------------------- |
| 将选中的节点分组                       | `Ctrl/Cmd` + `G`           |
| 解散选中节点的分组                     | `Ctrl/Cmd` + `Shift` + `G` |
| 展开画布分组（所选分组或全部分组）   | `Alt` + `G`                |
| 折叠画布分组（所选分组或全部分组） | `Shift` + `Alt` + `G`      |
| 重命名选中的画布分组               | `Space`                    |

## 相关资源

* [工作流组件](/build/understand-workflows/workflow-components/)
* [使用节点](/build/understand-workflows/workflow-components/work-with-nodes/)
* [连接节点](/build/understand-workflows/workflow-components/connect-nodes-together/)
* [添加注释与文档](/build/understand-workflows/workflow-components/add-notes-and-documentation/)
* [查找工作流 ID](/build/understand-workflows/workflow-components/find-your-workflow-id/)
