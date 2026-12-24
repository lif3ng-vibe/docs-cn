---
title: "凭据类型策略"
description: "使用凭据类型策略控制工作流在实例或项目中可以使用哪些凭据类型。"
---


使用凭据类型策略控制工作流在实例或项目中可以使用哪些凭据类型。

凭据类型策略决定工作流可以使用哪些凭据类型。它的运作方式与所有类型策略相同。规则、默认值以及实例与项目策略如何叠加，参见 [节点与凭据策略](/administer/policies-and-limits/control-node-availability/)。

:::note
**预览状态**

凭据类型策略目前处于预览（Preview）阶段，未来版本可能发生变化。请避免在生产环境中依赖它们。Preview 的含义参见 [了解功能可用性](/administer/understand-feature-availability/#feature-maturity-preview-ga-deprecated-and-removed)。
:::

## 凭据选择器

凭据类型策略选择器以三种方式之一匹配凭据类型：

| 选择器                                                 | 匹配对象                                                     | 示例             |
| ----------------------------------------------------- | ----------------------------------------------------------- | ---------------- |
| `{ "kind": "name", "value": "<credential-type>" }`    | 一个凭据类型，按其确切名称。                     | `slackApi`       |
| `{ "kind": "package", "value": "<package-name>" }`    | 某个包中的所有凭据类型。                         | `n8n-nodes-base` |
| `{ "kind": "extends", "value": "<credential-type>" }` | 一个凭据类型及其上构建的所有类型，不限层级。 | `oAuth2Api`      |

只有凭据类型策略接受 `extends` 选择器。节点类型策略中包含 `extends` 的规则会被拒绝。

针对 `oAuth2Api` 的 `extends` 规则会匹配 `googleOAuth2Api`、`googleSheetsOAuth2Api`，以及构建在 `oAuth2Api` 之上的所有其他凭据类型。而针对 `oAuth2Api` 的 `name` 规则只匹配通用的 OAuth2 凭据。

规则顺序仍然起决定作用。把针对 `googleSheetsOAuth2Api` 的 `allow` 规则放在针对 `oAuth2Api` 的 `extends` `deny` 规则之前，Google Sheets 凭据仍可使用。放在之后的话，这条 `allow` 规则永远不会匹配，且 `PUT` 的响应中会包含一条 `shadowed` 警告。

要找到一个凭据类型的名称，可以复制一个使用该凭据的节点，粘贴到文本编辑器里。节点 `credentials` 字段中的键名就是凭据类型名称。

## 仅凭据节点

有些节点（例如 **VirusTotal**、**Sysdig** 和 **Zabbix**）构建在 **HTTP Request** 节点之上，并绑定了一种凭据类型。只有当 **HTTP Request** 节点及其凭据类型都可用时，你才能添加这类节点。

要阻止这类节点，请针对其凭据类型编写一条凭据类型规则。例如，针对 `virusTotalApi` 的规则会阻止 **VirusTotal** 节点，同时保持 **HTTP Request** 和 **Sysdig** 可用。n8n 会拒绝针对这些节点的 `n8n-creds-base.*` 节点类型规则，请改用凭据类型规则。

## 凭据类型被阻止时用户会看到什么

当某个凭据类型在项目中被阻止时，该项目中的用户会看到：

* **凭据列表：**被阻止类型的凭据会显示 **Restricted** 标签。**Can't be used** 过滤器会列出它们。
* **画布：**使用被阻止类型凭据的节点会显示一个警告图标。悬停在图标上可以查看原因。
* **凭据选择器：**在节点的凭据下拉框中，被阻止类型的凭据会显示锁图标，用户无法选中。用户无法从该下拉框创建这种类型的新凭据。在凭据类型选择器中，被阻止的类型会显示 **Restricted on this instance** 或 **Restricted in this project**。
* **凭据弹窗：**弹窗顶部的提示说明该凭据类型已受限、工作流无法使用它。提示会说明原因：
  * 该凭据类型在实例上受限。
  * 该凭据类型在此项目中受限。
  * 该凭据类型在此项目中需要审批。拥有项目 **Admin** 角色的用户可以放行它。
* **智能体模型选择器：**凭据类型全部被阻止的提供方会显示受限标记。
* **保存：**n8n 会拒绝引入被阻止凭据类型的工作流保存。
* **创建凭据：**n8n 会拒绝创建被阻止类型的凭据。
* **发布与运行：**n8n 会拒绝该操作，并列出每个被阻止的凭据类型。

当节点类型策略阻止了所有能使用某个凭据的节点，且 **HTTP Request** 节点被阻止或无法使用该凭据类型时，该凭据也会显示为受限。你仍然可以创建这个凭据，但工作流无法使用它。

## 设置凭据类型策略

要设置凭据类型策略，可以使用针对[实例](/administer/policies-and-limits/control-node-availability/set-a-policy-in-the-ui/)或[项目](/administer/policies-and-limits/control-node-availability/set-a-project-policy-in-the-ui/)的 UI，也可以使用 [public API](/administer/policies-and-limits/control-node-availability/set-a-policy-with-the-api/)。

## 相关资源

* [节点与凭据策略](/administer/policies-and-limits/control-node-availability/)
* [节点类型策略](/administer/policies-and-limits/control-node-availability/node-type-policies/)
* [在 UI 中设置实例策略](/administer/policies-and-limits/control-node-availability/set-a-policy-in-the-ui/)
* [在 UI 中设置项目策略](/administer/policies-and-limits/control-node-availability/set-a-project-policy-in-the-ui/)
* [使用 API 设置策略](/administer/policies-and-limits/control-node-availability/set-a-policy-with-the-api/)
