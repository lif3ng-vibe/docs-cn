---
title: "Flow logic"
description: "How to represent logic in n8n workflows."
---


How to represent logic in n8n workflows.

n8n allows you to represent complex logic in your workflows.

## In this section <a id="in-this-section"></a>

* [Split with conditionals](/build/flow-logic/split-with-conditionals/): route items down different branches with the IF and Switch nodes.
* [Merge data](/build/flow-logic/merge-data/): combine multiple data streams back into one.
* [Loop](/build/flow-logic/loop/): repeat an action until a condition is met, or until all items are processed.
* [Wait](/build/flow-logic/wait/): pause a workflow's execution and resume it later.
* [Understand execution order](/build/flow-logic/understand-execution-order/): learn how n8n decides which branch runs first in a multi-branch workflow.
* [Break workflows into smaller parts](/build/flow-logic/break-workflows-into-smaller-parts/): call one workflow from another to build modular, microservice-like workflows.
* [Convert to sub-workflows](/build/flow-logic/convert-to-sub-workflows/): turn part of an existing workflow into a reusable sub-workflow.
* [Handle errors gracefully](/build/flow-logic/handle-errors-gracefully/): set up an error workflow to respond to execution failures.

## Related sections <a id="related-sections"></a>

You need some understanding of [Data](/build/work-with-data/) in n8n, including [Data structure](/build/work-with-data/understand-n8ns-data-structure/) and [Data flow within nodes](/build/work-with-data/understand-n8ns-data-structure/#how-data-flows-within-nodes).

When building your logic, you'll use n8n's [Core nodes](/integrations/builtin/core-nodes/), including:

* Splitting: [IF](/integrations/builtin/core-nodes/n8n-nodes-base-if/) and [Switch](/integrations/builtin/core-nodes/n8n-nodes-base-switch/).
* Merging: [Merge](/integrations/builtin/core-nodes/n8n-nodes-base-merge/), [Compare Datasets](/integrations/builtin/core-nodes/n8n-nodes-base-comparedatasets/), and [Code](/integrations/builtin/core-nodes/n8n-nodes-base-code/).
* Looping: [IF](/integrations/builtin/core-nodes/n8n-nodes-base-if/) and [Loop Over Items](/integrations/builtin/core-nodes/n8n-nodes-base-splitinbatches/).
* Waiting: [Wait](/integrations/builtin/core-nodes/n8n-nodes-base-wait/).
* Creating sub-workflows: [Execute Workflow](/integrations/builtin/core-nodes/n8n-nodes-base-executeworkflow/) and [Execute Workflow Trigger](/integrations/builtin/core-nodes/n8n-nodes-base-executeworkflowtrigger/).
* Error handling: [Stop And Error](/integrations/builtin/core-nodes/n8n-nodes-base-stopanderror/) and [Error Trigger](/integrations/builtin/core-nodes/n8n-nodes-base-errortrigger/).

## Related resources

* [Build](/build/readme/)
* [Understand workflows](/build/understand-workflows/)
* [Build and manage agents](/build/build-and-manage-agents/)
* [Ways of building workflows](/build/ways-of-building-workflows/)
* [Manage workflows](/build/manage-workflows/)
* [Work with data](/build/work-with-data/)
* [Code in n8n](/build/code-in-n8n/)
* [Integrate AI](/build/integrate-ai/)
* [Keyboard shortcuts](/build/keyboard-shortcuts/)

