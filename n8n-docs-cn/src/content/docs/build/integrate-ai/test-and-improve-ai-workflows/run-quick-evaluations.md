---
title: "Run quick evaluations"
description: "Use light evaluations during development to build reliable LLM-based workflows by checking the results of executing against known test cases."
---


Use light evaluations during development to build reliable LLM-based workflows by checking the results of executing against known test cases.

:::note
**Feature availability**

Light evaluations are available on:

* **n8n Cloud:** All plans
* **Self-hosted:** Registered Community, Business, Enterprise
  :::

## What are light evaluations? <a id="what-are-light-evaluations"></a>

When building your workflow, you often want to test it with a handful of examples to get a sense of how it performs and make improvements. At this stage of workflow development, looking over workflow outputs for each example is often enough. The benefits of setting up more [formal scoring or metrics](/build/integrate-ai/test-and-improve-ai-workflows/use-metrics-to-measure-quality/) don't yet justify the effort.

Light evaluation allows you to run the examples in a test dataset through your workflow one-by-one, writing the outputs back to your dataset. You can then examine those outputs next to each other, and visually compare them to the expected outputs (if you have them).

## How it works <a id="how-it-works"></a>

:::note
**Credentials for Google Sheets**

Evaluations use data tables or Google Sheets to store the test dataset. To use Google Sheets as a dataset source, configure a [Google Sheets credential](/integrations/builtin/credentials/google/).
:::

Light evaluations take place in the 'Editor' tab of your workflow, although you’ll find instructions on how to set it up in the 'Evaluations' tab.

Steps:

1. Create a dataset
2. Wire the dataset up to the workflow
3. Write workflow outputs back to dataset
4. Run evaluation

The following explanation will use a sample workflow that assigns a category and priority to incoming support tickets.

![Example AI workflow](/img/bG93LnBuZw-example-ai-workflow.png)

### 1. Create a dataset <a id="id-1-create-a-dataset"></a>

Create a data table or Google Sheet with a handful of examples for your workflow. Your dataset should contain columns for:

* The workflow input
* (Optional) The expected or correct workflow output
* The actual output

Leave the actual output column or columns blank, since you'll be filling them during the evaluation.

<figure><img src="https://3488703508-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FrPN1zU5jaYNvwH7RzxqA%2Fuploads%2Fgit-blob-a1efdbb68a9a7e5fdca79aaee38539d9b6728a23%2Fsample-dataset.png?alt=media" alt=""><figcaption><p>A <a href="https://docs.google.com/spreadsheets/d/1uuPS5cHtSNZ6HNLOi75A2m8nVWZrdBZ_Ivf58osDAS8/edit?gid=294497137#gid=294497137">sample dataset</a> for the support ticket classification workflow.</p></figcaption></figure>

### 2. Wire the dataset up to your workflow <a id="id-2-wire-the-dataset-up-to-your-workflow"></a>

#### Insert an evaluation trigger to pull in your dataset <a id="insert-an-evaluation-trigger-to-pull-in-your-dataset"></a>

Each time the [evaluation trigger](/integrations/builtin/core-nodes/n8n-nodes-base-evaluationtrigger/) runs, it will output a single item representing one row of your dataset.

Clicking the 'Evaluate all' button to the left of the evaluation trigger will run your workflow multiple times in sequence, once for each row in your dataset. This is a special behavior of the evaluation trigger.

While wiring the trigger up, you often only want to run it once. You can do this by either:

* Setting the trigger's 'Max rows to process' to 1
* Clicking on the 'Execute node' button on the trigger (rather than the 'Evaluate all' button)

#### Wire the trigger up to your workflow <a id="wire-the-trigger-up-to-your-workflow"></a>

You can now connect the evaluation trigger to the rest of your workflow and reference the data that it outputs. At a minimum, you need to use the dataset’s input column(s) later in the workflow.

If you have multiple triggers in your workflow you will need to [merge their branches together](/build/integrate-ai/test-and-improve-ai-workflows/fix-common-issues/#combining-multiple-triggers).

<figure><img src="https://3488703508-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FrPN1zU5jaYNvwH7RzxqA%2Fuploads%2Fgit-blob-f5fc41085c2d911bec0617baa039840101305ebd%2Fconnecting-evaluation-trigger.png?alt=media" alt=""><figcaption><p>The support ticket classification workflow with the evaluation trigger added in and wired up.</p></figcaption></figure>

### 3. Write workflow outputs back to dataset <a id="id-3-write-workflow-outputs-back-to-dataset"></a>

To populate the output column(s) of your dataset when the evaluation runs:

* Insert the 'Set outputs' action of the [evaluation node](/integrations/builtin/core-nodes/n8n-nodes-base-evaluation/)
* Wire it up to your workflow at a point after it has produced the outputs you're evaluating
* In the node's parameters, map the workflow outputs into the correct dataset column

<figure><img src="https://3488703508-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FrPN1zU5jaYNvwH7RzxqA%2Fuploads%2Fgit-blob-2ae99c409511c742d6c91f79995e683388730753%2Fconnecting-set-outputs-node.png?alt=media" alt=""><figcaption><p>The support ticket classification workflow with the 'set outputs' node added in and wired up.</p></figcaption></figure>

### 4. Run evaluation <a id="id-4-run-evaluation"></a>

Click on the **Execute workflow** button to the left of the evaluation trigger. The workflow will execute multiple times, once for each row of the dataset:

![Execute workflow button](/img/HRvbi5wbmc-execute-workflow-button.png)

Review the outputs of each execution in the data table or Google Sheet, and examine the execution details using the workflow's 'executions' tab if you need to.

Once your dataset grows past a handful of examples, consider [metric-based evaluation](/build/integrate-ai/test-and-improve-ai-workflows/use-metrics-to-measure-quality/) to get a numerical view of performance. See also [tips and common issues](/build/integrate-ai/test-and-improve-ai-workflows/fix-common-issues/).

## Related resources

* [Test and improve AI workflows](/build/integrate-ai/test-and-improve-ai-workflows/)
* [Understand why to test](/build/integrate-ai/test-and-improve-ai-workflows/understand-why-to-test/)
* [Use metrics to measure quality](/build/integrate-ai/test-and-improve-ai-workflows/use-metrics-to-measure-quality/)
* [Fix common issues](/build/integrate-ai/test-and-improve-ai-workflows/fix-common-issues/)

