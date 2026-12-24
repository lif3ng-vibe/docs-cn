---
title: "以 canvas-only 模式部署 n8n"
description: "N8N\_CANVAS\_ONLY 环境变量如何隐藏 n8n 的导航和工作流设置，只显示工作流画布。"
---


N8N\_CANVAS\_ONLY 环境变量如何隐藏 n8n 的导航和工作流设置，只显示工作流画布。

在 canvas-only 模式下，打开工作流时只会看到该工作流的画布。会跳转到其他页面的元素（例如命令栏）都会被隐藏。

:::note
**功能可用性**

Canvas-only 模式自 n8n 2.15.0 起可用。
:::

## 开启 canvas-only 模式

将 `N8N_CANVAS_ONLY` 设为 `true`：

```bash
export N8N_CANVAS_ONLY=true
```

Canvas-only 模式作用于整个实例，无法只对单个工作流或单个用户开启。

## canvas-only 模式下有哪些变化

在工作流详情页面上，canvas-only 模式会隐藏：

* **画布页眉**。工作流名称、面包屑导航、保存控件和标签不再显示。
* **左侧菜单**。n8n 的主导航不再可见。
* **悬浮元素**。命令栏和"询问 AI 助手"按钮不再显示。
* **键盘快捷键**。canvas-only 模式下以下快捷键被禁用：Ctrl/Cmd + S（保存）、Ctrl/Cmd + Alt + N（新建工作流）、Ctrl/Cmd + P（发布）、Ctrl/Cmd + U（取消发布）、Ctrl/Cmd + K（命令栏）

n8n 保持以下内容可见：

* **工作流画布及其节点**。你仍然可以平移、缩放和编辑工作流。
* **标签栏**，用于在编辑器、执行和评估之间切换。它悬浮在屏幕顶部附近，而不是位于页眉内。
* **日志面板**，用于显示各个节点的执行日志。
* **节点创建面板。**"添加节点"面板仍可从画布打开，位置调整为屏幕顶部而不是页眉下方。

## 相关资源

* [配置 n8n](/deploy/host-n8n/configure-n8n/)

