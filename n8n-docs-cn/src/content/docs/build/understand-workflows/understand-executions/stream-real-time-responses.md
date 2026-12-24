---
title: "Stream real-time responses"
description: "Build a workflow with streaming responses"
---


Build a workflow with streaming responses

:::note
**Feature availability**

Available on all plans.
:::

Streaming responses let you send data back to users as an AI Agent node generates it. This is useful for chatbots, where you want to show the user the answer as it's generated to provide a better user experience.

You can enable streaming using either:

* The [Chat Trigger](/integrations/builtin/core-nodes/n8n-nodes-langchain-chattrigger/)
* The [Webhook node](/integrations/builtin/core-nodes/n8n-nodes-base-webhook/)

In both cases, set the node's **Response Mode** to **Streaming**.

## Configure nodes for streaming <a id="configure-nodes-for-streaming"></a>

To stream data, you need to add nodes to the workflow that support streaming output. Not all nodes support this feature.

1. Choose a node that supports streaming, such as:
   * [AI agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)
   * [Respond to Webhook](/integrations/builtin/core-nodes/n8n-nodes-base-respondtowebhook/)
2. You can disable streaming in the options of these nodes. By default, they stream data whenever the executed trigger has its `Response Mode` set to `Streaming response`.

## Important information <a id="important-information"></a>

Keep in mind the following details when configuring streaming responses:

* **Trigger**: Your trigger node must support streaming and have streaming configured. Without this, the workflow behaves according to your response mode settings.
* **Node configuration**: Even with streaming enabled on the trigger, you need at least one node configured to stream data. Otherwise, your workflow will send no data.

## Related resources

* [Understand executions](/build/understand-workflows/understand-executions/)
* [Manual, partial, and production executions](/build/understand-workflows/understand-executions/types-of-executions/)
* [View all executions](/build/understand-workflows/understand-executions/view-all-executions/)
* [View executions for a single workflow](/build/understand-workflows/understand-executions/view-executions-for-a-single-workflow/)
* [Debug and re-run past executions](/build/understand-workflows/understand-executions/debug-executions/)
* [Customize executions data](/build/understand-workflows/understand-executions/customize-executions-data/)
* [Dirty nodes](/build/understand-workflows/understand-executions/understand-dirty-nodes/)

