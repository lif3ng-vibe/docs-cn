---
title: "Export and import"
description: "Different ways to export and import workflows in n8n."
---


Different ways to export and import workflows in n8n.

n8n saves workflows in JSON format. You can export your workflows as JSON files or import JSON files into your n8n library. You can export and import workflows in several ways.

:::caution
**Sharing credentials**

Exported workflow JSON files include [credential](/key-concept-glossary/#credential-n8n) names and IDs. While IDs aren't sensitive, the names could be, depending on how you name your credentials. HTTP Request nodes may contain authentication headers when imported from cURL. Remove or anonymize this information from the JSON file before sharing to protect your credentials.
:::

## Copy-Paste <a id="copy-paste"></a>

You can copy and paste a workflow or parts of it by selecting the nodes you want to copy to the clipboard (`Ctrl + c` or `cmd +c`) and pasting it (`Ctrl + v` or `cmd + v`) into the Editor UI.

To select all nodes or a group of nodes, click and drag: ![Select a group of nodes](/img/2Rlcy5naWY-selectingnodes.gif)

## From the Editor UI menu <a id="from-the-editor-ui-menu"></a>

From the Canvas header, select the Workflow menu <img src="https://3488703508-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FrPN1zU5jaYNvwH7RzxqA%2Fuploads%2Fgit-blob-513566d28f893c602d89d96c0a06037329725e61%2Fthree-dots-horizontal.png?alt=media" alt="Workflow menu icon" data-size="line"> to see the following options:

* **Export JSON**: Downloads your current workflow as a JSON file to your computer.
* **Import JSON**: Imports a workflow as a JSON file from your computer.

:::note
The **Import from URL** option was removed in n8n 3.0. To import a workflow that's hosted online, download the JSON file and use **Import JSON**, or copy the JSON and paste it onto the canvas.
:::

## From the command line <a id="from-the-command-line"></a>

### Using the n8n CLI

The `n8n-cli package` commands bundle workflows into a portable `.n8np` file you can import into another instance. See [n8n packages](/build/manage-workflows/n8n-packages/), and [Export a package](/build/manage-workflows/n8n-packages/export-a-package/) for the available options. n8n packages are in Preview and may change in future releases.

:::note
The n8n CLI is the method n8n recommends for moving workflows between instances from the command line. It runs from any machine with network access, carries the folders, projects, and references a workflow needs, and checks an import before writing anything.
:::

### Using the Server CLI

* Export: See the [export commands](/deploy/host-n8n/configure-n8n/use-the-command-line/#export-entities) for exporting workflows or credentials.
* Import: See the [import commands](/deploy/host-n8n/configure-n8n/use-the-command-line/#import-entities) for importing workflows or credentials.

:::note
n8n recommends the [n8n CLI](#using-the-n8n-cli) over the Server CLI export and import commands for new work. We plan to deprecated Server CLI export and import commands, though this is not yet scheduled.
:::

## From the n8n API

The n8n API can export and import [n8n packages](/build/manage-workflows/n8n-packages/), which carry workflows along with the folders, projects, and references they need. n8n packages are in Preview and may change in future releases.

To move a single workflow as JSON instead, use the workflow endpoints in the [n8n API](/connect/n8n-api/).

## Related resources

* [Manage workflows](/build/manage-workflows/)
* [Configure workflow settings](/build/manage-workflows/configure-workflow-settings/)
* [Tag workflows](/build/manage-workflows/tag-workflows/)
* [Favorite items](/build/manage-workflows/favorite-items/)
* [View change history](/build/manage-workflows/view-change-history/)
* [Review workflows](/build/manage-workflows/workflow-reviews/)
* [n8n packages](/build/manage-workflows/n8n-packages/)
* [Share with others](/build/manage-workflows/share-with-others/)

