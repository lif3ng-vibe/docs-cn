---
title: "Share credentials securely"
description: "Share credentials within an organization."
---


Share credentials within an organization.

:::note
**Feature availability**

Credential sharing is available on:

* **n8n Cloud:** All plans
* **Self-hosted:** Business, Enterprise
  :::

You can share a credential directly with other users to use in their own workflows. Or share a credential in a project[^1] for all members of that project to use. Any users using a shared credential won't be able to view or edit the credential details.

You don't need to share your own credentials to use them in a team project you're a member of. Share a credential when other people need to run or publish workflows with it. Refer to [Use personal credentials in projects](/administer/manage-credentials/use-personal-credentials-in-projects/) for how personal credentials work in team projects and who a workflow run acts as.

Users can share credentials they created and own. Only project admins can share credentials created in and owned by a project. Instance owners and instance admins can view and share all credentials on an instance. On the **Sharing** tab, only the credential's owner, or users with permission to share credentials, can change who the credential is shared with.

Refer to [Instance roles](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-instance-roles/) for more information about owners and admins.

In [projects](/administer/manage-users-and-access/set-permissions-and-roles-rbac/), a user's role controls how they can interact with the workflows and credentials associated to the projects they're a member of.

:::note
**Sharing end-user credentials**

Sharing an [end-user credential](/administer/manage-credentials/end-user-credentials/) shares the credential itself, not a connection. Users you share it with connect their own account, they don't use yours.
:::

## Keep credentials isolated between projects

A credential created in a team project is available only to members of that project until someone shares it. When projects separate teams or customers, share a credential across projects only when another project needs it. Review the **Sharing** tab to check who can use it.

For values that differ for each team or customer, such as a separate API key for each customer, store them in an external secrets vault instead of copying credentials between projects. External secrets require an Enterprise plan. Refer to [Use external secret stores](/administer/manage-credentials/use-external-secret-stores/#using-external-secrets-in-projects).

To change which project owns a credential, move it. Moving a credential removes all its existing sharing. Refer to [Move workflows and credentials](/administer/manage-users-and-access/organize-work-in-projects/move-workflows-and-credentials/).

## Share a credential <a id="share-a-credential"></a>

To share a credential:

1. From the left menu, select either **Overview** or a project.
2. Select **Credentials** to see a list of your credentials.
3. Select the credential you want to share.
4. Select **Sharing**.
5. In the **Share with projects or users** dropdown, browse or search for the user or project with which you want to share your credentials.
6. Select a user or project.
7. Select **Save** to apply the changes.

People you share a credential with get the **Can use** role: they can run and publish workflows with it, but can't see or edit its details.

## Understand the Sharing tab

The **Sharing** tab lists everyone with access to the credential, and every project that uses it:

* **Shared projects:** members can use the credential, according to their [project role](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-project-roles/).
* **Projects that use it without a share:** a member added their personal credential to one of the project's workflows. The project has the **Can view** label, so its members can see the credential on the workflow but can't use or edit it. Members you shared the credential with directly can still use it. To give the whole project access, select **Share**.

In team projects, Owners and Admins follow the same sharing rules as everyone else: they can use your credential only after you share it with them. Their instance role only extends to their own personal space.

## Remove access to a credential <a id="remove-access-to-a-credential"></a>

To unshare a credential:

1. From the left menu, select either **Overview** or a project.
2. Select **Credentials** to see a list of your credentials.
3. Select the credential you want to unshare.
4. Select **Sharing**.
5. Select **trash icon**<img src="https://1614847662-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FwMJrGrimpx3PxCJpUswm%2Fuploads%2Fgit-blob-3e59223f23216d4a14726e8ab618776bf6dd61ab%2Fdelete-node.png?alt=media" alt="Trash icon" data-size="line"> on the user or project you want to remove from the list of shared users and projects.
6. Select **Save** to apply the changes.

## Related resources

* [Manage credentials](/administer/manage-credentials/)
* [Use personal credentials in projects](/administer/manage-credentials/use-personal-credentials-in-projects/)
* [End-user credentials](/administer/manage-credentials/end-user-credentials/)
* [Credential overwrites](/administer/manage-credentials/credential-overwrites/)
* [Use external secret stores](/administer/manage-credentials/use-external-secret-stores/)
* [Automatic OAuth client registration](/administer/manage-credentials/automatic-oauth-client-registration/)

[^1]: n8n projects allow you to separate workflows, variables, and credentials into separate groups for easier management. Projects make it easier for teams to collaborate by sharing and compartmentalizing related resources.

