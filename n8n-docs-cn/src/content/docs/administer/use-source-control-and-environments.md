---
title: "Environments (Classic)"
description: "Overview of source control and environments in n8n"
---


Overview of source control and environments in n8n

n8n uses Git-based source control to support environments. Linking your n8n instances to a Git repository lets you create multiple n8n environments, backed by Git branches.

:::note
**Feature availability**

Environments (Classic) are available on:

* **n8n Cloud:** Enterprise
* **Self-hosted:** Business, Enterprise

Environments (Classic) are available from n8n 1.1.0.

* You must be an n8n instance owner or instance admin to enable and configure source control.
* Instance owners and instance admins can push changes to and pull changes from the connected repository.
* Project admins can push changes to the connected repository. They can't pull changes from the repository.
  :::

:::note
**New version available**

These pages cover Environments (Classic). For the new version, see [Environments](/administer/environments/). Environments are available on n8n Cloud Enterprise and self-hosted Enterprise from n8n 2.47.0. Environments are in Preview and may change in future releases. To compare the versions and upgrade an instance, see [Upgrade from Environments (Classic)](/administer/environments/upgrade-from-environments-classic/).
:::

## In this section

* [Understand source control](/administer/use-source-control-and-environments/understand-source-control/): how source control and environments work in n8n.
* [Work with environments](/administer/use-source-control-and-environments/work-with-environments/): the purpose of environments, and how they work in n8n.
* [Use Git in n8n](/administer/use-source-control-and-environments/use-git-in-n8n/): how n8n uses Git.
* [Choose branching patterns](/administer/use-source-control-and-environments/choose-branching-patterns/): the possible relationships between n8n instances and Git branches.
* [Set up source control](/administer/use-source-control-and-environments/set-up-source-control/): how to connect your n8n instance to Git.
* [Push and pull changes](/administer/use-source-control-and-environments/push-and-pull-changes/): send work to Git, and fetch work from Git to your instance.
* [Compare versions](/administer/use-source-control-and-environments/compare-versions/): use workflow diffs to compare local and remote changes.
* [Move work between environments](/administer/use-source-control-and-environments/move-work-between-environments/): how to copy work between different n8n instances.
* [Use environments programmatically with the public API](/administer/use-source-control-and-environments/use-environments-via-api/): preview, push, and pull source control changes using the n8n public API.
* [Tutorial: Create environments with source control](/administer/use-source-control-and-environments/tutorial-create-environments-with-source-control/): an end-to-end tutorial, setting up environments using n8n's recommended configurations.

## Related sections

* [Variables](/build/code-in-n8n/define-custom-variables/): reusable values.
* [External secrets](/administer/manage-credentials/use-external-secret-stores/): manage credentials[^1] with an external secrets vault.

## Related resources

* [Administer](/administer/readme/)
* [Manage users and access](/administer/manage-users-and-access/)
* [Manage credentials](/administer/manage-credentials/)
* [Observe and log](/administer/observe-and-log/)

[^1]: In n8n, credentials store authentication information to connect with specific apps and services. After creating credentials with your authentication information (username and password, API key, OAuth secrets, etc.), you can use the associated app node to interact with the service.

