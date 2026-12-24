---
title: "Push and pull changes"
description: "Send work to Git, and fetch work from Git to your instance."
---


Send work to Git, and fetch work from Git to your instance.

Use push and pull to send your work to Git and fetch changes from Git to your n8n instance.

:::note
**Feature availability**

Environments (Classic) are available on:

* **n8n Cloud:** Enterprise
* **Self-hosted:** Business, Enterprise

Environments (Classic) are available from n8n 1.1.0.
:::

:::note
**New version available**

These pages cover Environments (Classic). For the new version, see [Environments](/administer/environments/). Environments are available on n8n Cloud Enterprise and self-hosted Enterprise from n8n 2.47.0. Environments are in Preview and may change in future releases. To compare the versions and upgrade an instance, see [Upgrade from Environments (Classic)](/administer/environments/upgrade-from-environments-classic/).
:::

This document assumes some familiarity with Git concepts and terminology. Refer to [Git and n8n](/administer/use-source-control-and-environments/use-git-in-n8n/) for an introduction to how n8n works with Git.

:::note
**Recommendation: don't push and pull to the same n8n instance**

You can push work from an instance to a branch, and pull to the same instance. n8n doesn't recommend this. To reduce the risk of merge conflicts and overwriting work, try to create a process where work goes in one direction: either to Git, or from Git, but not both.
:::

## Fetch other people's work <a id="fetch-other-peoples-work"></a>

:::note
**n8n roles control which users can pull (fetch) changes**

You must be an instance owner or instance admin to pull changes from git.
:::

To pull work from Git, select **Pull** <img src="https://1614847662-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FwMJrGrimpx3PxCJpUswm%2Fuploads%2Fgit-blob-48755d1a037ee367e5205304c20598fa890889fa%2Fpull-icon.png?alt=media" alt="Pull icon" data-size="line"> in the main menu.

<details>

<summary>View screenshot</summary>

<figure><img src="https://2738857267-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FGixZThfitWP21x2gQFpD%2Fuploads%2Fgit-blob-98a82c8be4b7330fdc9f319a5471025b0c074331%2Fpull-push-menu-closed.png?alt=media" alt=""><figcaption><p>Pull and push buttons when menu is closed</p></figcaption></figure>

<figure><img src="https://2738857267-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FGixZThfitWP21x2gQFpD%2Fuploads%2Fgit-blob-32ef0c500c113d20ae64455432c0d9bd3f6acb2c%2Fpull-push-menu-open.png?alt=media" alt=""><figcaption><p>Pull and push buttons when menu is open</p></figcaption></figure>

</details>

n8n may display a warning about overriding local changes. Select **Pull and override** to override your local work with the content in Git.

When the changes include new variable or credential stubs, n8n notifies you that you need to populate the values for the items before using them.

:::note
**How deleted resources are handled**

When workflows, credentials, variables, tags, and data tables are deleted from the repository, your local versions of these resources aren't deleted automatically. Instead, when you pull repository changes, n8n notifies you about any outdated resources and asks if you'd like to delete them.
:::

### Workflow and credential owner may change on pull <a id="workflow-and-credential-owner-may-change-on-pull"></a>

When you pull from Git to an n8n instance, n8n tries to assign workflows and credentials to a matching user or project.

If the original owner is a user:

If the same owner is available on both instances (matching email), the owner remains the same. If the original owner isn't on the new instance, n8n sets the user performing the pull as the workflow owner.

If the original owner is a [project](/administer/manage-users-and-access/set-permissions-and-roles-rbac/):

n8n matches the project by its ID. If no project with that ID exists on the new instance, n8n creates one with the same ID and name. The user who pulls becomes its project admin. n8n then imports the workflows and credentials into the project.

### Auto publish workflows on pull <a id="auto-publish-workflows-on-pull"></a>

When pulling, you can choose to automatically publish workflows using the **Auto-publish pulled version** dropdown in the pull modal. This has three modes:

* **Off** (default): Don't attempt to publish any workflows. Workflows keep their current local publish state, except a workflow that's archived in Git: n8n unpublishes it.
* **If workflow already published**: Only attempt to publish workflows that are already published on this instance. New workflows aren't published.
* **On**: Attempt to publish all pulled workflows, including new ones.

The pull modal always starts with **Auto-publish pulled version** set to **Off**. n8n doesn't remember your choice or let you set a different default, so choose the mode each time you pull. To pull with the same mode every time, call the [pull endpoint of the API](/administer/use-source-control-and-environments/use-environments-via-api/) and set `autoPublish`.

n8n never auto publishes archived workflows, regardless of the auto publish setting.

After a pull with auto publish enabled, n8n displays a results modal showing which workflows were successfully published and which failed. Publishing can fail if a workflow has validation errors or missing credentials.

Auto publish is also available through the [API](/connect/n8n-api/api-reference/) using the `autoPublish` parameter on the pull endpoint, with values `none`, `published`, or `all`.

### Pulling may cause brief service interruption <a id="pulling-may-cause-brief-service-interruption"></a>

If **Auto-publish pulled version** publishes a workflow that's already published, n8n unpublishes it while pulling, then republishes it with the pulled changes. This may result in a few seconds of downtime for the workflow.

With **Auto-publish pulled version** set to **Off**, n8n doesn't do this. A published workflow keeps running its current published version, and the pulled changes don't go live until you publish them. The exception is a workflow that's archived in Git: n8n unpublishes it so it stops running.

## Send your work to Git <a id="send-your-work-to-git"></a>

:::note
**n8n roles control which users can push changes**

You must be an instance owner, instance admin, or project admin to push changes to git.
:::

To push work to Git:

1. Select **Push** <img src="https://2738857267-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FGixZThfitWP21x2gQFpD%2Fuploads%2Fgit-blob-1209b96071e902f51f10f21f3744e2ada861a5cf%2Fpush-icon.png?alt=media" alt="Push icon" data-size="line"> in the main menu.
2. In the **Commit and push changes** modal, select which workflows and data tables you want to push. You can filter by status (new, modified, deleted) and search for items. n8n automatically pushes tags, and variable and credential stubs.

   n8n pushes the current saved version, not the published version, of the workflow. You need to then separately publish versions on the remote server.
3. Enter a commit message. This should be a one sentence description of the changes you're making.
4. Select **Commit and Push**. n8n sends the work to Git, and displays a success message on completion.

## What gets committed <a id="what-gets-committed"></a>

n8n commits the following to Git:

* Workflows, including their tags and the email address of the workflow owner. You can choose which workflows to push.
* Credential stubs - ID, name and type. Any other fields are included only if they are [expressions](https://docs.n8n.io/data/expressions/). You can choose which credentials to push.
* Variable stubs: ID, name, and type. n8n never pushes variable values. After you pull, set the values of new variables on the target instance.
* Data table schemas (table name and column definitions, not row data). You can choose which data tables to push.
* Projects
* Folders

## Merge behaviors and conflicts <a id="merge-behaviors-and-conflicts"></a>

n8n's implementation of source control is opinionated. It resolves merge conflicts for credentials and variables automatically. n8n can't detect conflicts on workflows.

### Workflows <a id="workflows"></a>

You have to explicitly tell n8n what to do about workflows when pushing or pulling. The Git repository acts as the source of truth.

When pulling, you might get warned that your local copy of a workflow differs from Git, and if you accept, your local copy would be overridden. Be careful not to lose relevant changes when pulling.

When you push, your local workflow will override what's in Git, so make sure that you have the most up to date version or you risk overriding recent changes.

To prevent the issue described above, you should immediately push your changes to a workflow once you finish working on it. Then it's safe to pull.

To avoid losing data:

* Design your source control setup so that workflows flow in one direction. For example, make edits on a development instance, push to Git, then pull to production. Don't make edits on the production instance and push them.
* Don't push all workflows. Select the ones you need.
* Be cautious about manually editing files in the Git repository.

### Credentials, variables and workflow tags <a id="credentials-variables-and-workflow-tags"></a>

Credentials and variables can't have merge issues, as n8n chooses the version to keep.

On pull:

* If the tag, variable or credential doesn't exist, n8n creates it.
* If the tag, variable or credential already exists, n8n doesn't update it, unless:
  * You set the value of a variable using the API or externally. The new value overwrites any existing value.
  * The credential name has changed. n8n uses the version in Git.
  * The name of a tag has changed. n8n updates the tag name. Be careful when renaming tags as tag names are unique and this could cause database issues when it comes to uniqueness during the pull process.

On push:

* n8n overwrites the entire variables and tags files.
* If a credential already exists, n8n overwrites it with the changes, but doesn't apply these changes to existing credentials on pull.

### Data tables <a id="data-tables"></a>

n8n syncs data table schemas (table structure and column definitions) across environments. Row data isn't synced.

On push:

* You can select which data tables to include.
* n8n exports the table name, column names, column types, and column order.

On pull:

* n8n creates data tables that don't exist locally.
* n8n updates existing data tables to match the schema in Git: it adds new columns and removes columns that no longer exist in the remote version. n8n keeps the data in the remaining columns.
* n8n matches data tables by their name within a project. If you delete and recreate a data table with the same name in the source environment, or create it manually with the same name in both environments, n8n treats it as the same table: it reconciles the local table's ID to the incoming one, updates the schema like any other change, and keeps the local rows.
* If a data table exists locally but not in Git, pulling deletes it, including all its row data. Interactive pulls list the table as **Deleted** in the confirmation dialog before anything happens. Pulls that use the force option, for example, through the API or in automated setups, delete the table without asking. To keep such a table, push it before pulling.

:::caution
**Column removal causes data loss**

If a pulled data table has columns removed compared to your local version, n8n deletes those columns and their data. This can't be undone. n8n displays a warning in the pull modal when this will happen.
:::

:::note
**Manage credentials with an external secrets vault**

If you need different credentials on different n8n environments, use [external secrets](/administer/manage-credentials/use-external-secret-stores/).
:::

## Troubleshooting

### Cannot push onto read-only branch

n8n shows this error when **Protected instance** is on for the instance. It doesn't come from a rule on the Git branch. A protected instance can pull but can't push, such as a production instance. Push from your development instance instead, or clear **Protected instance** under **Instance settings** > **Environments** and select **Save settings**. This also lets people edit workflows on that instance.

## Related resources

* [Use source control and environments](/administer/use-source-control-and-environments/)
* [Understand source control](/administer/use-source-control-and-environments/understand-source-control/)
* [Work with environments](/administer/use-source-control-and-environments/work-with-environments/)
* [Use Git in n8n](/administer/use-source-control-and-environments/use-git-in-n8n/)
* [Choose branching patterns](/administer/use-source-control-and-environments/choose-branching-patterns/)
* [Set up source control](/administer/use-source-control-and-environments/set-up-source-control/)
* [Compare versions](/administer/use-source-control-and-environments/compare-versions/)
* [Move work between environments](/administer/use-source-control-and-environments/move-work-between-environments/)
* [Use environments programmatically with the public API](/administer/use-source-control-and-environments/use-environments-via-api/)
* [Tutorial: Create environments with source control](/administer/use-source-control-and-environments/tutorial-create-environments-with-source-control/)

