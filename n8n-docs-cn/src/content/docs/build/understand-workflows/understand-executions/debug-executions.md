---
title: "Debug executions"
description: "How to copy execution data into your current workflow in order to debug previous executions."
---


How to copy execution data into your current workflow in order to debug previous executions.

:::note
**Feature availability**

Debugging and re-running past executions is available on:

* **n8n Cloud:** All plans
* **Self-hosted:** Registered Community, Business, Enterprise
  :::

You can load data from a previous execution into your current workflow. This is useful for debugging data from failed production executions: you can see a failed execution, make changes to your workflow to fix it, then re-run it with the previous execution data.

## Load data <a id="load-data"></a>

To load data from a previous execution:

1. In your workflow, select the **Executions** tab to view the **Executions** list.
2. Select the execution you want to debug. n8n displays options depending on whether the workflow was successful or failed:
   * For failed executions: select **Debug in editor**.
   * For successful executions: select **Copy to editor**.
3. n8n copies the execution data into your current workflow, and [pins the data](/build/work-with-data/pin-and-mock-data/) in the first node in the workflow.

:::note
**Check which executions you save**

The executions available on the **Executions** list depends on your [Workflow settings](/build/manage-workflows/configure-workflow-settings/).
:::

## Related resources

* [Understand executions](/build/understand-workflows/understand-executions/)
* [Manual, partial, and production executions](/build/understand-workflows/understand-executions/types-of-executions/)
* [View all executions](/build/understand-workflows/understand-executions/view-all-executions/)
* [View executions for a single workflow](/build/understand-workflows/understand-executions/view-executions-for-a-single-workflow/)
* [Customize executions data](/build/understand-workflows/understand-executions/customize-executions-data/)
* [Stream real-time responses](/build/understand-workflows/understand-executions/stream-real-time-responses/)
* [Dirty nodes](/build/understand-workflows/understand-executions/understand-dirty-nodes/)

