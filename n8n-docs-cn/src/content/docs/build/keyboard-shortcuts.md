---
title: "键盘快捷键"
description: "n8n 中可用的键盘快捷键。"
---


n8n 中可用的键盘快捷键。

n8n 为部分操作提供了键盘快捷键。

## 工作流控制 <a id="workflow-controls"></a>

* **Ctrl/Cmd** + **Alt** + **n**：新建工作流
* **Ctrl/Cmd** + **o**：打开工作流
* **Ctrl/Cmd** + **s**：保存当前工作流
* **Ctrl/Cmd** + **z**：撤销
* **Ctrl/Cmd** + **shift** + **z**：重做
* **Ctrl/Cmd** + **Enter**：执行工作流

## 画布 <a id="canvas"></a>

### 移动画布 <a id="move-the-canvas"></a>

* **Ctrl/Cmd** + **鼠标左键** + 拖动：移动节点视图
* **Ctrl/Cmd** + **鼠标中键** + 拖动：移动节点视图
* **Space** + 拖动：移动节点视图
* **鼠标中键** + 拖动：移动节点视图
* 触屏上双指操作：移动节点视图

### 画布缩放 <a id="canvas-zoom"></a>

* **+** 或 **=**：放大
* **-** 或 **\_**：缩小
* **0**：重置缩放级别
* **1**：缩放以适配整个工作流
* **Ctrl/Cmd** + **鼠标滚轮**：放大/缩小

### 画布上的节点 <a id="nodes-on-the-canvas"></a>

* 在节点上**双击**：打开节点详情
* 在子工作流节点上按 **Ctrl/Cmd** + **双击**：在新标签页中打开子工作流
* **Alt** + **g**：展开所有分组
* **Shift** + **Alt** + **g**：收起所有分组
* **Ctrl/Cmd** + **a**：全选节点
* **Ctrl/Cmd** + **v**：粘贴节点
* **Shift** + **s**：添加便签

### 画布中选中一个或多个节点时 <a id="with-one-or-more-nodes-selected-in-canvas"></a>

* **Alt** + **g**：展开选中的分组（选中分组内的节点时同样有效）
* **Shift** + **Alt** + **g**：收起选中的分组（选中分组内的节点时同样有效）
* **ArrowDown**：选中当前节点下方的同级节点
* **ArrowLeft**：选中当前节点左侧的节点
* **ArrowRight**：选中当前节点右侧的节点
* **ArrowUp**：选中当前节点上方的同级节点
* **Ctrl/Cmd** + **c**：复制
* **Ctrl/Cmd** + **g**：将选中的节点编组
* **Ctrl/Cmd** + **shift** + **g**：取消选中节点的编组
* **Ctrl/Cmd** + **x**：剪切
* **D**：停用
* **Delete**：删除
* **Enter**：打开
* **F2**：重命名
* **P**：固定节点中的数据。更多信息请参阅[数据固定](/build/work-with-data/pin-and-mock-data/)。
* **Shift** + **ArrowLeft**：选中当前节点左侧的所有节点
* **Shift** + **ArrowRight**：选中当前节点右侧的所有节点
* **Space**：重命名选中的分组
* 在子工作流节点上按 **Ctrl/Cmd** + **Shift** + **o**：在新标签页中打开子工作流

## 节点面板 <a id="node-panel"></a>

* **N**：打开节点面板
* **Enter**：将选中的节点插入工作流
* **Escape**：关闭节点面板

### 节点面板分类 <a id="node-panel-categories"></a>

* **Enter**：将节点插入工作流、收起/展开分类、打开子分类
* **ArrowRight**：展开分类、打开子分类
* **ArrowLeft**：收起分类、关闭子分类视图

## 节点内部 <a id="within-nodes"></a>

* **=**：在空的参数输入框中，此快捷键会切换到表达式（expression）[^1]模式。

## 命令栏 <a id="command-bar"></a>

命令栏（Command Bar）让你在 n8n 全局快速执行操作和导航。使用 **Ctrl/Cmd + K** 打开它，或点击画布上的放大镜图标。命令会根据你当前所处的视图和权限自动调整。

* **工作流操作**：添加节点、保存、测试、整理、发布/取消发布、复制、导入/导出、归档、删除
* **资源导航**：创建并打开工作流、凭据、数据表、项目；访问最近使用的资源
* **执行操作**：调试、复制、重试、停止或删除执行
* **常规导航**：访问模板、变量、洞察、设置、帮助资源和文档

## 相关资源

* [构建](/build/readme/)
* [理解工作流](/build/understand-workflows/)
* [构建并管理智能体](/build/build-and-manage-agents/)
* [构建工作流的方式](/build/ways-of-building-workflows/)
* [管理工作流](/build/manage-workflows/)
* [流程逻辑](/build/flow-logic/)
* [处理数据](/build/work-with-data/)
* [n8n 中的代码](/build/code-in-n8n/)
* [集成 AI](/build/integrate-ai/)

[^1]: 在 n8n 中，表达式让你可以通过执行 JavaScript 代码来动态填充节点参数。你不必提供静态值，而是可以用 n8n 表达式语法，基于来自先前节点、其他工作流或 n8n 环境的数据来定义值。

