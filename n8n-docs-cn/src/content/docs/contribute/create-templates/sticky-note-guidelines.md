---
title: "为模板添加便签"
description: "用便签记录模板的行为、配置和工作流分区。"
---


用便签记录模板的行为、配置和工作流分区。

添加便签，让他人在工作流画布上就能理解并配置你的模板。

每个模板都需要一张主概览便签。包含四个及以上节点的工作流还需要分区便签，用来给相关节点分组。

## 添加主概览便签

在画布左上角使用一张黄色便签。写 100 到 300 个词，并使用以下标题：

* `### How it works`：描述工作流的用途、触发器、主要阶段和结果。
* `### Setup`：列出所需的账号、凭据（credential）、资源以及需要配置的值。
* `### Customization`：可选地说明他人可以做的实用修改。

要提供足够的上下文，让人不必回到模板库页面就能使用该工作流。说明这个工作流能帮到谁、会产生什么结果，以及有哪些限制。

下面的示例展示了一个线索收集工作流的结构。请根据你自己的工作流进行调整，并验证每一个步骤：

```markdown
### How it works
This workflow helps sales teams process incoming lead submissions. It checks
required fields, looks for an existing contact in HubSpot, and creates or updates
the matching record. It sends qualified leads to a Slack channel and routes
incomplete submissions for manual review. Matching by email avoids creating a
new contact for each submission from the same person.

### Setup
Connect your HubSpot and Slack credentials. In the configuration node, set the
destination channel and qualification rules. Configure your form to send the
expected name, email, and company fields to the workflow. Send a test submission,
then check the HubSpot record and Slack message. Also test an existing contact
and a submission with a missing email address before publishing the workflow.

### Customization
Change the qualification rules to match your sales process. Update the Slack
message to include the fields your team uses when reviewing a lead.
```

## 用分区便签为节点分组

对于包含四个及以上节点的工作流，使用白色便签（在深色模式下显示为灰色）来标识相关的分区。

拉伸每张便签，使其覆盖或标注多个节点。使用简短的标题，例如 `## Validate lead data`，必要时最多再写两行简短说明。每张便签保持在 50 个词以内。

解释分区的用途，而不是重复罗列每个节点的名称。例如，说明哪些记录符合某个分支的条件，或者工作流为什么要转换某个字段。

## 突出显示关键的配置步骤

你可以用红色警告便签来提醒人们注意关键的配置步骤或风险。把它放在它所针对的那一个节点上方。警告便签要少用。

例如，说明在运行发送消息的节点之前，必须先修改目标地址。

## 添加操作演示视频

对于复杂的工作流或面向初学者的模板，可以考虑添加一个配置演示视频。书面说明仍要保持完整，让人不看视频也能使用该模板。

要在便签中嵌入 YouTube 视频，使用 `@[youtube](RScKsGfrhs4)`，并把 `RScKsGfrhs4` 替换成你的视频 ID。

你可以把[便签生成工作流](https://n8n.io/workflows/13868-auto-generate-sticky-notes-and-rename-nodes/)作为起点。提交前，请按照这些要求检查生成的便签和节点名称。

添加便签后，按照[提交指南](/contribute/create-templates/submission-guidelines/)来测试并准备你的模板。

## 相关资源

* [创建工作流模板](/contribute/create-templates/)
* [模板提交指南](/contribute/create-templates/submission-guidelines/)
* [工作流模板创意](/contribute/create-templates/workflow-template-ideas/)
* [添加注释与文档](/build/understand-workflows/workflow-components/add-notes-and-documentation/)
