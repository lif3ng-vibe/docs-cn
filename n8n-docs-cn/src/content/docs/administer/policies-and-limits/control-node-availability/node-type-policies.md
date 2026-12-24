---
title: "节点类型策略"
description: "使用节点类型策略控制用户可以在实例或项目中添加、发布和运行哪些节点。"
---


使用节点类型策略控制用户可以在实例或项目中添加、发布和运行哪些节点。

节点类型策略决定用户可以添加、发布和运行哪些节点。它的运作方式与所有类型策略相同。规则、默认值以及实例与项目策略如何叠加，参见 [节点与凭据策略](/administer/policies-and-limits/control-node-availability/)。

:::note
**预览状态**

节点类型策略目前处于预览（Preview）阶段，未来版本可能发生变化。请避免在生产环境中依赖它们。Preview 的含义参见 [了解功能可用性](/administer/understand-feature-availability/#feature-maturity-preview-ga-deprecated-and-removed)。
:::

## 节点选择器

节点类型策略选择器以两种方式之一匹配节点：

| 选择器                                             | 匹配对象                           | 示例                                         |
| -------------------------------------------------- | --------------------------------- | -------------------------------------------- |
| `{ "kind": "name", "value": "<node-type>" }`       | 一个节点类型，按其确切名称。 | `n8n-nodes-base.executeCommand`              |
| `{ "kind": "package", "value": "<package-name>" }` | 某个包中的所有节点。          | `n8n-nodes-base`, `@n8n/n8n-nodes-langchain` |

要找到一个节点的类型名称，在画布上选中该节点并复制，粘贴到文本编辑器里，读取 `type` 字段。

`name` 规则还会匹配该节点的工具版本。例如，针对 `n8n-nodes-base.gmail` 的规则也会阻止智能体使用的 **Gmail Tool**。

## 节点在编辑器中被阻止时用户会看到什么

当某个节点在项目中被阻止时，该项目中的用户会看到：

* **节点面板：**浏览时不会出现被阻止的节点。它们仍会出现在搜索结果末尾，带有一个锁图标。用户无法添加它们。
* **画布：**工作流中已有的被阻止节点会显示 **Restricted** 标签。
* **节点详情：**n8n 会用 **This node is restricted** 替代该节点的参数。用户可以根据阻止该节点的策略选择 **Contact instance admin** 或 **Contact project admin**，也可以选择 **Replace node**。对话框会列出哪些人，参见 [向管理员申请被阻止类型的访问权限](/administer/policies-and-limits/control-node-availability/#ask-an-admin-for-access-to-a-blocked-type)。
* **发布与运行：**n8n 会拒绝该操作，并列出每个被阻止的节点类型，按 **Restricted on this instance** 和 **Restricted in this project** 分组。在 n8n 能定位到节点的地方，**Show in workflow** 会选中它。如果保存会给工作流引入它原本没有的被阻止节点类型，n8n 会以同样的方式拒绝保存。

## 节点在智能体中被阻止时用户会看到什么

* **工具选择器：**被阻止的节点出现在列表末尾，带有一个锁图标。用户无法添加它们。Chat Hub 工具的行为相同。
* **聊天：**n8n 会拒绝对被阻止工具的调用，并把该步骤标记为受限。智能体会告诉用户它无法完成什么。
* **保存与发布：**n8n 会拒绝保存引入了被阻止工具的智能体，也会拒绝发布使用被阻止工具的智能体。
* **AI 构建器：**如果 AI 构建器添加了被阻止的节点，n8n 会拒绝保存。

## 设置节点类型策略

要设置节点类型策略，可以使用针对[实例](/administer/policies-and-limits/control-node-availability/set-a-policy-in-the-ui/)或[项目](/administer/policies-and-limits/control-node-availability/set-a-project-policy-in-the-ui/)的 UI，也可以使用 [public API](/administer/policies-and-limits/control-node-availability/set-a-policy-with-the-api/)。

## 相关资源

* [节点与凭据策略](/administer/policies-and-limits/control-node-availability/)
* [凭据类型策略](/administer/policies-and-limits/control-node-availability/credential-type-policies/)
* [在 UI 中设置实例策略](/administer/policies-and-limits/control-node-availability/set-a-policy-in-the-ui/)
* [在 UI 中设置项目策略](/administer/policies-and-limits/control-node-availability/set-a-project-policy-in-the-ui/)
* [使用 API 设置策略](/administer/policies-and-limits/control-node-availability/set-a-policy-with-the-api/)
