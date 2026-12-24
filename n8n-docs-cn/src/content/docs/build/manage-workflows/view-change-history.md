---
title: "View change history"
description: "View and restore previous versions of your workflow."
---


View and restore previous versions of your workflow.

:::note
**Feature availability**

Full workflow history is available on:

* **n8n Cloud:** Enterprise
* **Self-hosted:** Enterprise
  :::

Versions from the last 24 hours are available for all users. Versions from the last five days are available on n8n Cloud Pro.

Use workflow history to view and restore previous versions of your workflows.

## Understand workflow history <a id="understand-workflow-history"></a>

n8n creates a new version when you:

* Save your workflow.
* Restore an old version. n8n saves the latest version before restoring.
* Pull from a Git repository using [Source control](/administer/use-source-control-and-environments/). Note that n8n saves versions to the instance database, not to Git.

Changes to workflow settings do not create a new version.

:::note
**Workflow history and execution history**

Don't confuse workflow history with the [Workflow-level executions list](/build/understand-workflows/understand-executions/view-executions-for-a-single-workflow/).

Executions are workflow runs. With the executions list, you can see previous runs of the current version of the workflow. You can copy previous executions into the editor to [Debug and re-run past executions](/build/understand-workflows/understand-executions/debug-executions/) in your current workflow.

Workflow history is previous versions of the workflow: for example, a version with a different node, or different parameters set.
:::

## View workflow history <a id="view-workflow-history"></a>

To view a workflow's history:

1. Open the workflow.
2. Select **Workflow history** <img src="https://3488703508-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FrPN1zU5jaYNvwH7RzxqA%2Fuploads%2Fgit-blob-a8e7ec9a91dc1491d7e6a0f4e3695e5ff1bc1d93%2Fworkflow-history.png?alt=media" alt="Workflow history icon" data-size="line">. n8n opens a menu showing the saved workflow versions, and a canvas with a preview of the selected version.

## Restore or copy previous versions <a id="restore-or-copy-previous-versions"></a>

You can restore a previous workflow version, or make a copy of it:

1. On the version you want to restore or copy, select **Options** <img src="https://3488703508-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FrPN1zU5jaYNvwH7RzxqA%2Fuploads%2Fgit-blob-f19a4d097d364587b73864eaed77b12bfd8f516b%2Fthree-dot-options-menu.png?alt=media" alt="Options icon" data-size="line">.
2. Choose what you want to do:
   * **Restore version**: replace your current workflow with the selected version.
   * **Clone to new workflow**: create a new workflow based on the selected version.
   * **Open version in new tab**: open a second tab displaying the selected version. Use this to compare versions.
   * **Download**: download the version as JSON.
   * **Name version**: give the version a name and description. n8n never prunes named versions automatically. Refer to [Naming versions](/build/understand-workflows/save-and-publish-workflows/#naming-versions) for more details. Named versions are available on n8n Cloud Pro and Enterprise, and self-hosted Business and Enterprise.

## Related resources

* [Manage workflows](/build/manage-workflows/)
* [Configure workflow settings](/build/manage-workflows/configure-workflow-settings/)
* [Tag workflows](/build/manage-workflows/tag-workflows/)
* [Favorite items](/build/manage-workflows/favorite-items/)
* [Review workflows](/build/manage-workflows/workflow-reviews/)
* [Export and import](/build/manage-workflows/export-and-import/)
* [n8n packages](/build/manage-workflows/n8n-packages/)
* [Share with others](/build/manage-workflows/share-with-others/)

