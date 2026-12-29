---
title: "创建工作流模板"
description: "创建、测试并向 n8n 模板库提交工作流模板。"
---


创建、测试并向 n8n 模板库提交工作流模板。

把能解决实际问题的工作流（workflow）提交到 [n8n 模板库](https://n8n.io/workflows/)，与大家分享。

一个模板包含一个工作流和配置说明。其他人应当能够导入它、按你的说明操作，并得到预期结果。Creator portal 会自动生成标题和描述，所以你不需要自己撰写。

## 本节内容

* [模板提交指南](/contribute/create-templates/submission-guidelines/)：选择一个有价值的问题，检查你的成果，并在提交前测试工作流。
* [为模板添加便签](/contribute/create-templates/sticky-note-guidelines/)：在画布上说明工作流及其配置。
* [工作流模板创意](/contribute/create-templates/workflow-template-ideas/)：找到一个用例，并将其发展成完整的解决方案。

## 提交模板

提交模板需要一个[创作者账号](https://creators.n8n.io/register)。

1. 查看[提交指南](/contribute/create-templates/submission-guidelines/)，选择一个能为模板库增值的用例。
2. 搭建你的工作流。给节点起描述性的名称，并添加所需的便签（sticky note）。
3. 从头到尾完整测试工作流，包括你的说明所覆盖的路径和输入。
4. [将工作流导出为 JSON](/build/manage-workflows/export-and-import/)。移除密钥、个人数据，以及指向你自己账号或资源的引用。
5. 把该 JSON 导入一个全新的工作流，按你自己写的配置说明操作并检查输出。补齐任何缺失的配置步骤或依赖。
6. 登录 [Creator portal](https://creators.n8n.io/login)，提交该 JSON。

:::note
**欢迎使用 AI 辅助**

你可以用 AI 来搭建工作流、撰写配置说明。提交前请逐一检查每个部分、测试导出的工作流并修正说明。结果由你负责。
:::

## 模板审核

n8n 会依据模板指南审核提交的内容。如果你的模板符合要求，n8n 会发布它并向你发送确认邮件；如果需要修改，n8n 会通过邮件发送反馈。

新创作者一次只能提交一个模板。请等 n8n 审核通过你的提交后，再提交下一个。

当 n8n 审核通过你的三个模板后，你就成为认证创作者（verified creator）。认证创作者会在网站上获得徽章，可以一次提交最多四个模板的批次，还能提供付费模板。

## 提供付费模板

你必须先成为认证创作者，才能提供付费模板。免费模板和付费模板适用同样的质量、测试和文档要求。

你需要负责追踪付款、在他人购买后交付模板，并保证买家始终能获取模板。未交付付费模板可能导致账号被暂停或封禁。

## 相关资源

* [为 n8n 做贡献](/contribute/contribute-to-n8n/)
* [创建节点](/connect/create-nodes/)
* [n8n 文档贡献指南](/contribute/contribution-guide-for-n8n-docs/)
* [获取帮助的途径](/contribute/where-to-get-help/)
* [使用模板](/build/ways-of-building-workflows/use-templates/)
