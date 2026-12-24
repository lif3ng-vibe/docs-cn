---
title: "Configure workflow settings"
description: "Manage settings for an individual workflow."
---


Manage settings for an individual workflow.

You can customize workflow behavior for individual workflows using workflow settings.

## Access workflow settings <a id="access-workflow-settings"></a>

To open the settings:

1. Open your workflow.
2. Select the **Workflow menu** <img src="https://3488703508-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FrPN1zU5jaYNvwH7RzxqA%2Fuploads%2Fgit-blob-513566d28f893c602d89d96c0a06037329725e61%2Fthree-dots-horizontal.png?alt=media" alt="Workflow menu icon" data-size="line"> in the upper-right corner.
3. Select **Settings**. n8n opens the **Workflow settings** modal.

## Available settings <a id="available-settings"></a>

The following settings are available:

### Execution order <a id="execution-order"></a>

Choose the execution order for multi-branch workflows:

**v1 (recommended)** executes each branch in turn, completing one branch before starting another. n8n orders the branches based on their position on the canvas[^1], from topmost to bottommost. If two branches are at the same height, the leftmost branch executes first.

**v0 (legacy)** executes the first node of each branch, then the second node of each branch, and so on.

### Error Workflow (to notify when this one errors) <a id="error-workflow-to-notify-when-this-one-errors"></a>

Select a workflow to trigger if the current workflow fails. See [error workflows](/build/flow-logic/handle-errors-gracefully/) for more details.

### This workflow can be called by <a id="this-workflow-can-be-called-by"></a>

Choose which other workflows can call this workflow.

### Timezone <a id="timezone"></a>

Sets the timezone for this workflow. The timezone setting is important for the Schedule Trigger node.

You can set your n8n instance's timezone to configure the default timezone workflows use:

* [Set a n8n Cloud instance timezone](/deploy/use-n8n-cloud/configure-cloud/set-your-timezone/)
* [Configure the timezone for self-hosted instances](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/timezone-and-localization/)

If you don't configure the workflow or instance timezone, n8n defaults to the EDT (New York) timezone.

### Save failed production executions <a id="save-failed-production-executions"></a>

Whether n8n should save failed executions for published workflows.

### Save successful production executions <a id="save-successful-production-executions"></a>

Whether n8n should save successful executions for published workflows.

### Save manual executions <a id="save-manual-executions"></a>

Whether n8n should save executions for workflows started by the user in the editor.

### Save execution progress <a id="save-execution-progress"></a>

Whether n8n should save execution data for each node.

If set to **Save**, the workflow resumes from where it stopped in case of an error. This may increase latency.

### Timeout Workflow <a id="timeout-workflow"></a>

Whether n8n should cancel the current workflow execution after a certain amount of time elapses.

When enabled, the **Timeout After** option appears. Here, you can set the time (in hours, minutes, and seconds) after which the workflow should timeout. For n8n Cloud users, n8n enforces a maximum available timeout for each plan.

### Redact production execution data <a id="redact-production-execution-data"></a>

Controls whether n8n redacts execution data from production (non-manually triggered) executions. When set to **Redact**, n8n hides the input and output data of each node and replaces it with a redacted indicator.

### Redact manual execution data <a id="redact-manual-execution-data"></a>

Controls whether n8n redacts execution data from manually triggered executions. When set to **Redact**, n8n hides the input and output data of each node and replaces it with a redacted indicator.

If your instance admin [enforces data redaction instance-wide](/deploy/host-n8n/configure-n8n/security/redact-execution-data/#instance-level-enforcement), n8n locks the settings covered by the enforced scope to **Redact**. You can't turn them off here.

Refer to [Execution data redaction](/deploy/host-n8n/configure-n8n/security/redact-execution-data/) for details on redaction policies, revealing data, and permission requirements.

### Estimated time saved <a id="estimated-time-saved"></a>

An estimate of the number of minutes each of execution of this workflow saves you.

Setting this lets n8n calculate the amount of time saved for [insights](/administer/observe-and-log/track-usage-with-insights/).

### Custom span attributes <a id="custom-span-attributes"></a>

Add custom key-value attributes to the workflow's OpenTelemetry span. Refer to [Custom span attributes](/img/cmlidXRlcw-add-custom-span-attributes.png) for details.

## Related resources

* [Manage workflows](/build/manage-workflows/)
* [Tag workflows](/build/manage-workflows/tag-workflows/)
* [Favorite items](/build/manage-workflows/favorite-items/)
* [View change history](/build/manage-workflows/view-change-history/)
* [Review workflows](/build/manage-workflows/workflow-reviews/)
* [Export and import](/build/manage-workflows/export-and-import/)
* [n8n packages](/build/manage-workflows/n8n-packages/)
* [Share with others](/build/manage-workflows/share-with-others/)

[^1]: The canvas is the main interface for building workflows in n8n's editor UI. You use the canvas to add and connect nodes to compose workflows.

