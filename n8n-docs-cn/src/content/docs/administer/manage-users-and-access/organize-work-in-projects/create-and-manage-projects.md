---
title: "Create and manage projects"
description: "Create projects, add and remove project members, delete projects, and favorite projects in n8n."
---


Create projects, add and remove project members, delete projects, and favorite projects in n8n.

Create a project to group workflows and credentials, then manage who can access it and what happens to its data when you delete it.

:::note
**Feature availability**

Team projects are available on:

* **n8n Cloud:** Starter (1 project), Pro (3 projects), Enterprise (unlimited)
* **Self-hosted:** Business (6 projects), Enterprise (unlimited)

They aren't available on the Community and Registered Community editions.
:::

## Create a project <a id="create-a-project"></a>

Instance owners and instance admins can create projects.

To create a project:

1. Select <img src="https://1614847662-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FwMJrGrimpx3PxCJpUswm%2Fuploads%2Fgit-blob-a47910ee526fed1a81f6e9872b40dd80df8ae8c8%2Fplus.png?alt=media" alt="Plus icon" data-size="line"> **Add project**.
2. Fill out the project settings.
3. Select **Save**.

## Add and remove users in a project <a id="add-and-remove-users-in-a-project"></a>

Project admins can add and remove users.

To add a user to a project:

1. Select the project.
2. Select **Project settings**.
3. Under **Project members**, browse for users or search by username or email address.
4. Select the user you want to add.
5. Check the [role type](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-project-roles/) and change it if needed.
6. Select **Save**.

To remove a user from a project:

1. Select the project.
2. Select **Project settings**.
3. Select the **Options menu** <img src="https://1614847662-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FwMJrGrimpx3PxCJpUswm%2Fuploads%2Fgit-blob-f19a4d097d364587b73864eaed77b12bfd8f516b%2Fthree-dot-options-menu.png?alt=media" alt="Options menu icon" data-size="line"> for the user you want to remove, then select **Remove user**.
4. Select **Save**.

## Delete a project <a id="delete-a-project"></a>

To delete a project:

1. Select the project.
2. Select **Project settings**.
3. Select **Delete project**.
4. Choose what to do with the project's workflows, credentials, and data tables. You can select:
   * **Transfer its workflows, credentials and data tables to another project**: n8n prompts you to choose a project to move the data to.
   * **Delete its workflows, credentials and data tables**: n8n prompts you to confirm that you want to delete all the data in the project.

:::danger
**Deleting a project with the API**

The n8n UI asks what to do with a project's workflows, credentials, and data tables when you delete it. The public API doesn't. When you delete a project with the API (`DELETE /projects/{projectId}`), n8n permanently deletes its workflows, credentials, and data tables.

To keep this data, transfer it to another project first. You can also delete the project in the UI and choose to transfer its data. Refer to the [API reference](https://docs.n8n.io/connect/n8n-api/access-and-organization/projects) for full, up-to-date information about API endpoints and parameters.
:::

## Favorite a project <a id="favorite-a-project"></a>

You can favorite a team project to pin it for quick access. Open the project and select the star icon in the project header, or select its **Options menu** <img src="https://1614847662-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FwMJrGrimpx3PxCJpUswm%2Fuploads%2Fgit-blob-f19a4d097d364587b73864eaed77b12bfd8f516b%2Fthree-dot-options-menu.png?alt=media" alt="Options menu icon" data-size="line"> and select **Favorite**. See [Favorite items](/build/manage-workflows/favorite-items/) for details, including how to favorite workflows, folders, and data tables the same way.

## Related resources

* [Organize work in projects](/administer/manage-users-and-access/organize-work-in-projects/)
* [Move workflows and credentials](/administer/manage-users-and-access/organize-work-in-projects/move-workflows-and-credentials/)
* [Understand project roles](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-project-roles/)

