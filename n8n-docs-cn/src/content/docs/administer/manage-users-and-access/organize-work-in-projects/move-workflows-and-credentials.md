---
title: "移动工作流与凭据"
description: "在 n8n 中把工作流和凭据在项目或用户之间移动，这会改变它们的归属。"
---


在 n8n 中把工作流和凭据在项目或用户之间移动，这会改变它们的归属。

把工作流或凭据移动到另一个项目或用户，即可更改其所有者。

工作流和凭据的所有者可以把它们移动到其他有权访问的用户或项目。

:::caution
**移动会撤销共享**

移动工作流或凭据会移除它们已有的全部共享，这可能影响共享了这些资源的其他工作流。
:::

## 移动工作流或凭据 <a id="move-workflows-and-credentials-between-projects-or-users"></a>

1. 选择**工作流菜单**<img src="/img/ZW51LnBuZw-three-dot-options-menu.png" alt="工作流菜单图标" data-size="line">或**凭据菜单**<img src="/img/ZW51LnBuZw-three-dot-options-menu.png" alt="凭据菜单图标" data-size="line"> > **移动**。<br>

   <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>移动带凭据的工作流</strong></p><p>移动一个带有你有权共享的凭据的工作流时，你可以选择一并共享这些凭据。这样能确保工作流继续访问执行所需的凭据。n8n 会指出无法移动的凭据（即你没有权限共享的凭据）。</p></div>
2. 选择要移动到的项目或用户。
3. 选择**下一步**。
4. 确认你了解移动的影响：如果目标项目中没有工作流所需的凭据，工作流可能停止运行，且 n8n 会移除当前所有单独共享。
5. 确认移动。

把工作流移动到另一个项目时，[工作流执行限制](/administer/policies-and-limits/limit-workflow-executions/#what-happens-when-you-move-a-workflow-to-another-project)会把过去的执行计入原项目。目标项目的限额从下一次执行开始生效。

## 相关资源

* [在项目中组织工作](/administer/manage-users-and-access/organize-work-in-projects/)
* [创建与管理项目](/administer/manage-users-and-access/organize-work-in-projects/create-and-manage-projects/)
* [在项目中使用个人凭据](/administer/manage-credentials/use-personal-credentials-in-projects/)
