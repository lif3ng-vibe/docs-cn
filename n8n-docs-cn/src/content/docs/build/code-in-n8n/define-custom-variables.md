---
title: "定义自定义变量"
description: "自定义变量让你能在 n8n 工作流中存储并复用值。"
---


自定义变量让你能在 n8n 工作流中存储并复用值。

:::note
**功能可用性**

自定义变量在以下版本可用：

* **n8n Cloud**：Pro、企业版
* **自托管**：Business、企业版

只有实例的 owner（所有者）和管理员可以创建变量。
:::

自定义变量是只读变量，你可以在 n8n 工作流中用它来存储并复用值。

:::caution
**变量的作用域与可用性**

* **全局变量**对你的 n8n 实例上的所有人可用，覆盖所有项目。
* **项目级变量**只在创建它的那个项目内可用。
* 项目级变量从 n8n 1.118.0 开始可用。之前的版本只支持从左侧菜单访问的全局变量。
  :::

## 创建变量 <a id="create-variables"></a>

你可以从概览页（overview page）或某个具体项目进入 **Variables**（变量）标签页。

创建新变量的步骤：

1. 在 **Variables** 标签页中，选择 **Add Variable**（添加变量）。
2. 输入 **Key**（键）和 **Value**（值）。键最长 50 个字符，值最长 1000 个字符。n8n 限制键和值中只能使用大小写字母、数字和下划线（`A-Z`、`a-z`、`0-9`、`_`）。
3. 选择 **Scope**（作用域）（仅在从概览页创建时可用）：
   * **Global**（全局）：该变量在 n8n 实例的所有项目中都可用。
   * **Project**（项目）：该变量只在某个具体项目内可用（你可以选择是哪个项目）。
   * 从项目页面创建时，作用域会自动设置为该项目。
4. 选择 **Save**（保存）。之后该变量就能按其作用域在工作流中使用了。

## 编辑与删除变量 <a id="edit-and-delete-variables"></a>

要编辑或删除变量：

1. 在 **Variables** 标签页中，将鼠标悬停在你想要修改的变量上。
2. 选择 **Edit**（编辑）或 **Delete**（删除）。

## 在工作流中使用变量 <a id="use-variables-in-workflows"></a>

你可以在 Code 节点和表达式[^1]中访问变量：

```javascript
// Access a variable
$vars.<variable-name>
```

所有变量都是字符串。

在工作流执行期间，n8n 会把变量替换为变量的值。如果变量没有值，n8n 会把它的值当作 `undefined` 处理。这种情况下工作流不会自动失败。

:::note
**变量优先级**

当项目级变量与全局变量的键相同时，在该项目的工作流中，项目级变量的值优先，会覆盖全局变量的值。
:::

变量是只读的，你必须通过 UI 修改它们的值。如果你需要在工作流内部设置并访问自定义数据，请使用[工作流静态数据](/build/code-in-n8n/cookbook/built-in-methods-and-variables-examples/getworkflowstaticdata/)。

## 相关资源

* [n8n 中的代码](/build/code-in-n8n/)
* [使用 Code 节点](/build/code-in-n8n/using-the-code-node/)
* [从 AI 获取编码帮助](/build/code-in-n8n/get-coding-help-from-ai/)
* [使用内置捷径](/build/code-in-n8n/use-built-in-shortcuts/)
* [Cookbook（代码手册）](/build/code-in-n8n/cookbook/)

[^1]: 在 n8n 中，表达式让你通过执行 JavaScript 代码来动态填充节点参数。你可以不提供静态值，而是使用 n8n 表达式语法，基于来自上一个节点、其他工作流或 n8n 环境的数据来定义该值。
