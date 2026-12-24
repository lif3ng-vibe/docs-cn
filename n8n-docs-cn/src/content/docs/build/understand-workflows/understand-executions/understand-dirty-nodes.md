---
title: "Understand dirty nodes"
description: "What dirty nodes are and how they affect workflow execution."
---


What dirty nodes are and how they affect workflow execution.

A **dirty node** is a node that executed successfully in the past, but whose output n8n now considers stale or unreliable. They're labeled like this to indicate that if the node executes again, the output may be different. It may also be the point where a [partial execution](/build/understand-workflows/understand-executions/types-of-executions/#partial-executions) starts from.

## How to recognize dirty node data <a id="how-to-recognize-dirty-node-data"></a>

In the canvas of the workflow editor, you can identify dirty notes by their different-colored border and a yellow triangle in place of the previous green tick symbol. For example:

![A node on the canvas with a yellow border and a yellow triangle icon instead of the usual green success tick](/img/nZhcy5wbmc-dirty-node-canvas.png)

In the node editor view, the output panel also displays a yellow triangle on the output panel. If you hover over the triangle, a tooltip appears with more information about why n8n considers the data stale:

![Node editor's output panel showing a yellow triangle icon with a tooltip explaining why the data is stale](/img/XRvci5wbmc-dirty-node-editor.png)

## Why n8n marks nodes dirty <a id="why-n8n-marks-nodes-dirty"></a>

There are several reasons why n8n might flag execution data as stale. For example:

* Inserting or deleting a node: labels the first node that follows the inserted node dirty.
* Modifying node parameters: labels the modified node dirty.
* Adding a connector: labels the destination node of the new connector dirty.
* Deactivating a node: labels the first node that follows the deactivated node dirty.

<details>

<summary>Other reasons n8n marks nodes dirty</summary>

* Unpinning a node: labels the unpinned node dirty.
* Modifying pinned data: labels the node that comes after the pinned data dirty.
* If any of the above actions occur inside a loop, also labels the first node of the loop dirty.

For sub-nodes, also labels any executed parent nodes (up to and including the root) when:

* Editing an executed sub-node
* Adding a new sub-node
* Disconnecting or deleting a sub-node
* Deactivating a sub-node
* Activating a sub-node

</details>

* When deleting a connected node in a workflow:

  ![Workflow canvas before you delete a connected node, with all nodes showing green success ticks](/img/ZvcmUucG5n-dirty-before.png)
* The next node in the sequence becomes dirty:

  ![Workflow canvas after you delete the node, with the next node in the sequence now marked dirty with a yellow border](/img/nRlci5wbmc-dirty-after.png)

When using loops (with the [Loop over Items](/integrations/builtin/core-nodes/n8n-nodes-base-splitinbatches/) node), when any node within the loop is dirty, the initial node of the loop is also considered dirty:

![Loop Over Items node marked dirty because a node inside its loop is dirty](/img/b29wLnBuZw-dirty-loop.png)

## Resolving dirty nodes <a id="resolving-dirty-nodes"></a>

Executing a node again clears its dirty status. You can do this manually by triggering the whole workflow, or by running a [partial execution](/build/understand-workflows/understand-executions/types-of-executions/#partial-executions) with **Execute step** on the individual node or any node which follows it.

## Related resources

* [Understand executions](/build/understand-workflows/understand-executions/)
* [Manual, partial, and production executions](/build/understand-workflows/understand-executions/types-of-executions/)
* [View all executions](/build/understand-workflows/understand-executions/view-all-executions/)
* [View executions for a single workflow](/build/understand-workflows/understand-executions/view-executions-for-a-single-workflow/)
* [Debug and re-run past executions](/build/understand-workflows/understand-executions/debug-executions/)
* [Customize executions data](/build/understand-workflows/understand-executions/customize-executions-data/)
* [Stream real-time responses](/build/understand-workflows/understand-executions/stream-real-time-responses/)

