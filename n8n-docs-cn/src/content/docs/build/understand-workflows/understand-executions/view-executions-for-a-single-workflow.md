---
title: "View executions for a single workflow"
description: "View and filter all executions for the workflow currently open on the canvas."
---


View and filter all executions for the workflow currently open on the canvas.

The **Executions** list in a workflow shows all executions for that workflow.

:::note
**Deleted workflows**

When you delete a workflow, n8n deletes its execution history as well. This means you can't view executions for deleted workflows.
:::

:::note
**Execution history and workflow history**

Don't confuse the execution list with [Workflow history](/build/manage-workflows/view-change-history/).

Executions are workflow runs. With the executions list, you can see previous runs of the current version of the workflow. You can copy previous executions into the editor to [Debug and re-run past executions](/build/understand-workflows/understand-executions/debug-executions/) in your current workflow.

Workflow history is previous versions of the workflow: for example, a version with a different node, or different parameters set.
:::

## View executions for a single workflow <a id="view-executions-for-a-single-workflow"></a>

In the workflow, select the **Executions** tab in the top menu. You can preview all executions of that workflow.

:::note
**Executions using end-user credentials**

When an execution uses an [end-user credential](/administer/manage-credentials/end-user-credentials/), only the user whose connected account ran the node can see that node's data. For everyone else, including admins, the output is redacted.
:::

## Filter executions <a id="filter-executions"></a>

You can filter the executions list.

1. In your workflow, select **Executions**.
2. Select **Filters**.
3. Enter your filters. You can filter by:
   * **Status**: choose from **Failed**, **Running**, **Success**, or **Waiting**.
   * **Execution start**: see executions that started in the given time.
   * **Saved custom data**: this is data you create within the workflow using the Code node. Enter the key and value to filter. Refer to [Custom executions data](/build/understand-workflows/understand-executions/customize-executions-data/) for information on adding custom data.

:::note
**Feature availability**

Custom executions data is available on:

* **n8n Cloud:** Pro, Enterprise
* **Self-hosted:** Registered Community, Enterprise
  :::

## Retry failed workflows <a id="retry-failed-workflows"></a>

If your workflow execution fails, you can retry the execution. To retry a failed workflow:

1. Open the **Executions** list.
2. For the workflow execution you want to retry, select **Refresh** <img src="https://3488703508-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FrPN1zU5jaYNvwH7RzxqA%2Fuploads%2Fgit-blob-f422242e07871bf736b704bb4a47df45b43dbd70%2Frefresh.png?alt=media" alt="Refresh icon" data-size="line">.
3. Select either of the following options to retry the execution:
   * **Retry with currently saved workflow**: Once you make changes to your workflow, you can select this option to execute the workflow with the previous execution data.
   * **Retry with original workflow**: If you want to retry the execution without making changes to your workflow, you can select this option to retry the execution with the previous execution data.

## Related resources

* [Understand executions](/build/understand-workflows/understand-executions/)
* [Manual, partial, and production executions](/build/understand-workflows/understand-executions/types-of-executions/)
* [View all executions](/build/understand-workflows/understand-executions/view-all-executions/)
* [Debug and re-run past executions](/build/understand-workflows/understand-executions/debug-executions/)
* [Customize executions data](/build/understand-workflows/understand-executions/customize-executions-data/)
* [Stream real-time responses](/build/understand-workflows/understand-executions/stream-real-time-responses/)
* [Dirty nodes](/build/understand-workflows/understand-executions/understand-dirty-nodes/)

