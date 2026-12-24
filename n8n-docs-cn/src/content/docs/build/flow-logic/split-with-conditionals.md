---
title: "Split with conditionals"
description: "Split workflows into multiple paths using If and Switch"
---


Split workflows into multiple paths using If and Switch

You add conditional logic to an n8n workflow with the **IF** or **Switch** node, which splits one branch into several, for example by whether an issue is urgent.

Splitting uses the [IF](/integrations/builtin/core-nodes/n8n-nodes-base-if/) or [Switch](/integrations/builtin/core-nodes/n8n-nodes-base-switch/) nodes. It turns a single-branch workflow into a multi-branch workflow. This is a key piece of n8n's [flow logic](/build/flow-logic/).

Compare these workflows:

![Diagram comparing a linear bug-report workflow with one that branches by urgency and support plan](/img/bG93LnBuZw-single-multi-branch-workflow.png)

The first workflow is linear: a user submits a bug and the workflow emails support. The second workflow starts the same way but splits depending on whether the user marked the issue urgent, then splits again by the user's support plan.

This is the power of splitting and conditional nodes in n8n.

Refer to the [IF](/integrations/builtin/core-nodes/n8n-nodes-base-if/) or [Switch](/integrations/builtin/core-nodes/n8n-nodes-base-switch/) documentation for usage details.

After splitting, you can [merge the branches back together](/build/flow-logic/merge-data/). The [execution order](/build/flow-logic/understand-execution-order/) of a multi-branch workflow depends on how you arrange the branches on the canvas.

## Related resources

* [Flow logic](/build/flow-logic/)
* [Merge data](/build/flow-logic/merge-data/)
* [Loop](/build/flow-logic/loop/)
* [Wait](/build/flow-logic/wait/)
* [Understand execution order](/build/flow-logic/understand-execution-order/)
* [Break workflows into smaller parts](/build/flow-logic/break-workflows-into-smaller-parts/)
* [Convert to sub-workflows](/build/flow-logic/convert-to-sub-workflows/)
* [Handle errors gracefully](/build/flow-logic/handle-errors-gracefully/)

