---
title: "Break workflows into smaller parts"
description: "Call workflows from other workflows, and split large workflows into smaller components."
---


Call workflows from other workflows, and split large workflows into smaller components.

You can reuse logic across n8n workflows by calling one workflow from another as a sub-workflow, with the **Execute Workflow** and **Execute Sub-workflow Trigger** nodes.

You can call one workflow from another workflow. This allows you to build modular, microservice-like workflows, as part of your workflow's [flow logic](/build/flow-logic/). It can also help if your workflow grows large enough to encounter [memory issues](/deploy/host-n8n/configure-n8n/scaling/fix-memory-issues/). Creating sub-workflows uses the [Execute Workflow](/integrations/builtin/core-nodes/n8n-nodes-base-executeworkflow/) and [Execute Sub-workflow Trigger](/integrations/builtin/core-nodes/n8n-nodes-base-executeworkflowtrigger/) nodes.

Sub-workflow executions don't count towards your plan's monthly execution or active workflow limits.

## Set up and use a sub-workflow <a id="set-up-and-use-a-sub-workflow"></a>

This section walks through setting up both the parent workflow and sub-workflow.

#### Create the sub-workflow <a id="create-the-sub-workflow"></a>

1. Create a new workflow.<br>

   <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>Create sub-workflows from existing workflows</strong></p><p>You can optionally create a sub-workflow directly from an existing parent workflow using the <a href="/integrations/builtin/core-nodes/n8n-nodes-base-executeworkflow/">Execute Sub-workflow</a> node. In the node, select the <strong>Database</strong> and <strong>From list</strong> options and select <strong>Create a sub-workflow</strong> in the list.</p><p>You can also extract selected nodes directly using <a href="/build/flow-logic/convert-to-sub-workflows/">Sub-workflow conversion</a> in the context menu.</p></div>
2. **Optional**: configure which workflows can call the sub-workflow:
   1. Select the **Options** <img src="https://2738857267-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FGixZThfitWP21x2gQFpD%2Fuploads%2Fgit-blob-f19a4d097d364587b73864eaed77b12bfd8f516b%2Fthree-dot-options-menu.png?alt=media" alt="Options menu" data-size="line"> menu > **Settings**. n8n opens the **Workflow settings** modal.
   2. Change the **This workflow can be called by** setting. Refer to [Workflow settings](/build/manage-workflows/configure-workflow-settings/) for more information on configuring your workflows.
3. Add the **Execute Sub-workflow** trigger node (if you are searching under trigger nodes, this is also titled **When Executed by Another Workflow**).
4. Set the **Input data mode** to choose how you will define the sub-workflow's input data:
   * **Define using fields below**: Choose this mode to define individual input names and data types that the calling workflow needs to provide. The [Execute Sub-workflow node](/integrations/builtin/core-nodes/n8n-nodes-base-executeworkflow/) or [Call n8n Workflow Tool node](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolworkflow/) in the calling workflow will automatically pull in the fields defined here.
   * **Define using JSON example**: Choose this mode to provide an example JSON object that demonstrates the expected input items and their types.
   * **Accept all data**: Choose this mode to accept all data unconditionally. The sub-workflow won't define any required input items. This sub-workflow must handle any input inconsistencies or missing values.
5. Add other nodes as needed to build your sub-workflow functionality.
6. Save the sub-workflow.

:::note
**Sub-workflow mustn't contain errors**

If there are errors in the sub-workflow, the parent workflow can't trigger it.
:::

:::note
**Load data into sub-workflow before building**

Loading data into a sub-workflow while you build it requires the ability to [load data from previous executions](/build/understand-workflows/understand-executions/debug-executions/), which is available on all n8n Cloud plans and on self-hosted Registered Community, Business, Enterprise.

If you want to load data into your sub-workflow to use while building it:

1. Create the sub-workflow and add the **Execute Sub-workflow Trigger**.
2. Set the node's **Input data mode** to **Accept all data** or define the input items using fields or JSON if they're already known.
3. In the sub-workflow [settings](/build/manage-workflows/configure-workflow-settings/), set **Save successful production executions** to **Save**.
4. Skip ahead to setting up the parent workflow, and run it.
5. Follow the steps to [load data from previous executions](/build/understand-workflows/understand-executions/debug-executions/).
6. Adjust the **Input data mode** to match the input sent by the parent workflow if necessary.

You can now pin example data in the trigger node, enabling you to work with real data while configuring the rest of the workflow.
:::

#### Call the sub-workflow <a id="call-the-sub-workflow"></a>

1. Open the workflow where you want to call the sub-workflow.
2. Add the **Execute Sub-workflow** node.
3. In the **Execute Sub-workflow** node, set the sub-workflow you want to call. You can choose a workflow from the database, by list or by ID, or paste workflow JSON with **Define Below**.<br>

   <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>Find your workflow ID</strong></p><p>Your sub-workflow's ID is the alphanumeric string at the end of its URL.</p></div>
4. Fill in the required input items defined by the sub-workflow.
5. Save your workflow.

When your workflow executes, it will send data to the sub-workflow, and run it.

You can follow the execution flow from the parent workflow to the sub-workflow by opening the Execute Sub-workflow node and selecting the **View sub-execution** link. Likewise, the sub-workflow's execution contains a link back to the parent workflow's execution to navigate in the other direction.

## How data passes between workflows <a id="how-data-passes-between-workflows"></a>

As an example, imagine you have an Execute Sub-workflow node in **Workflow A**. The Execute Sub-workflow node calls another workflow called **Workflow B**:

1. The Execute Sub-workflow node passes the data to the Execute Sub-workflow Trigger node (titled "When executed by another node" in the canvas) of **Workflow B**.
2. The last node of **Workflow B** sends the data back to the Execute Sub-workflow node in **Workflow A**.

## Sub-workflow conversion <a id="sub-workflow-conversion"></a>

See [sub-workflow conversion](/build/flow-logic/convert-to-sub-workflows/) for how to divide your existing workflows into sub-workflows.

## Related resources

* [Flow logic](/build/flow-logic/)
* [Split with conditionals](/build/flow-logic/split-with-conditionals/)
* [Merge data](/build/flow-logic/merge-data/)
* [Loop](/build/flow-logic/loop/)
* [Wait](/build/flow-logic/wait/)
* [Understand execution order](/build/flow-logic/understand-execution-order/)
* [Convert to sub-workflows](/build/flow-logic/convert-to-sub-workflows/)
* [Handle errors gracefully](/build/flow-logic/handle-errors-gracefully/)

