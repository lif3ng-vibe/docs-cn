---
title: "Move workflows and credentials"
description: "Move workflows and credentials between projects or users in n8n, which changes their ownership."
---


Move workflows and credentials between projects or users in n8n, which changes their ownership.

Move a workflow or credential to another project or user to change its owner.

Workflow and credential owners can move them to other users or projects they have access to.

:::caution
**Moving revokes sharing**

Moving workflows or credentials removes all existing sharing, which can affect other workflows that share these resources.
:::

## Move a workflow or credential <a id="move-workflows-and-credentials-between-projects-or-users"></a>

1. Select **Workflow menu** <img src="https://1614847662-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FwMJrGrimpx3PxCJpUswm%2Fuploads%2Fgit-blob-f19a4d097d364587b73864eaed77b12bfd8f516b%2Fthree-dot-options-menu.png?alt=media" alt="Workflow menu icon" data-size="line"> or **Credential menu** <img src="https://1614847662-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FwMJrGrimpx3PxCJpUswm%2Fuploads%2Fgit-blob-f19a4d097d364587b73864eaed77b12bfd8f516b%2Fthree-dot-options-menu.png?alt=media" alt="Credential menu icon" data-size="line"> > **Move**.<br>

   <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>Moving workflows with credentials</strong></p><p>When moving a workflow with credentials you have permission to share, you can choose to share the credentials as well. This ensures that the workflow continues to have access to the credentials it needs to execute. n8n notes any credentials that can't be moved (credentials you don't have permission to share).</p></div>
2. Select the project or user you want to move to.
3. Select **Next**.
4. Confirm you understand the impact of the move: workflows may stop working if the credentials they need aren't available in the target project, and n8n removes any current individual sharing.
5. Confirm the move.

When you move a workflow to another project, [workflow execution limits](/administer/policies-and-limits/limit-workflow-executions/#what-happens-when-you-move-a-workflow-to-another-project) count past executions against the original project. The target project's limit applies from the next execution.

## Related resources

* [Organize work in projects](/administer/manage-users-and-access/organize-work-in-projects/)
* [Create and manage projects](/administer/manage-users-and-access/organize-work-in-projects/create-and-manage-projects/)
* [Use personal credentials in projects](/administer/manage-credentials/use-personal-credentials-in-projects/)

