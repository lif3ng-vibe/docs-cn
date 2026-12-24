---
title: "Install verified community nodes"
---


:::note
**Limited to n8n instance owners and admins**

The n8n instance owner and admin accounts can install and manage verified community nodes. The instance owner is the person who sets up and manages user management. All members of an n8n instance can use already installed community nodes in their workflows.
:::

## Install a community node <a id="install-a-community-node"></a>

To install a [verified community node](/connect/create-nodes/deploy-your-node/submit-community-nodes/#submit-your-node-for-verification-by-n8n):

1. Go to the **Canvas** and open the **nodes panel** (either by selecting '+' or pressing ++n++).
2. **Search** for the node that you're looking for. If there is a matching verified community node, you will see a **More from the community** section at the bottom of the nodes panel.
3. Select the node you want to install. This takes you to a detailed view of the node, showing all the supported actions.
4. Select **install**. This will install the node for your instance and enable all members to use it in their workflows.
5. You can now add the node to your workflows.

:::note
**Enable installation of verified community nodes**

If you don't want verified community nodes to appear in the nodes panel, turn **Verified community nodes** off in **Instance settings** in the [n8n Cloud console](/deploy/use-n8n-cloud/use-the-cloud-console/). If you're self-hosting, use [environment variables](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/nodes/) to control the availability of this feature.
:::

## Uninstall a community node <a id="uninstall-a-community-node"></a>

To uninstall a community node:

1. Go to **Instance settings** > **Community nodes**.
2. On the node you want to install, select **Options** <img src="https://139179334-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2FBKcbOzIWja8NfqKDcqHc%2Fuploads%2Fgit-blob-f19a4d097d364587b73864eaed77b12bfd8f516b%2Fthree-dot-options-menu.png?alt=media" alt="Three dots options menu" data-size="line">.
3. Select **Uninstall package**.
4. Select **Uninstall Package** in the confirmation modal.

