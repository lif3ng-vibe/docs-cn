---
title: "Block specific nodes"
description: "Prevent your n8n users from accessing specific nodes."
---


Prevent your n8n users from accessing specific nodes.

For security reasons, you may want to block your users from accessing or working with specific n8n nodes. This is helpful if your users might be untrustworthy.

Use the `NODES_EXCLUDE` environment variable to prevent your users from accessing specific nodes.

To block nodes per project, or without restarting n8n, use [node and credential type policies](/administer/policies-and-limits/control-node-availability/) instead. `NODES_EXCLUDE` stops n8n from loading a node at all, so it's the stronger option for nodes that must never run.

## Exclude nodes <a id="exclude-nodes"></a>

Update your `NODES_EXCLUDE` environment variable to include an array of strings containing any nodes you want to block your users from using.

For example, setting the variable this way:

```
NODES_EXCLUDE: "[\"n8n-nodes-base.executeCommand\", \"n8n-nodes-base.readWriteFile\"]"
```

Blocks the [Execute Command](/integrations/builtin/core-nodes/n8n-nodes-base-executecommand/) and [Read/Write Files from Disk](/integrations/builtin/core-nodes/n8n-nodes-base-readwritefile/) nodes.

Your n8n users won't be able to search for or use these nodes.

:::caution
**`NODES_EXCLUDE` replaces the default list**

By default, n8n blocks the **Execute Command** (`n8n-nodes-base.executeCommand`) and **Local File Trigger** (`n8n-nodes-base.localFileTrigger`) nodes. When you set `NODES_EXCLUDE`, your value replaces that default instead of adding to it. The example above unblocks **Local File Trigger**. To keep both default nodes blocked and block more, include them in your list:

```
NODES_EXCLUDE: "[\"n8n-nodes-base.executeCommand\", \"n8n-nodes-base.localFileTrigger\", \"n8n-nodes-base.readWriteFile\"]"
```

:::

:::note
**Git node**

From n8n 3.8.0, n8n disables the [Git](/integrations/builtin/core-nodes/n8n-nodes-base-git/) node. When you upgrade, n8n removes it if no workflows use it. If workflows use it, they keep running, but you can't add or edit Git nodes. To enable it, set `N8N_OVERRIDE_SOFT_EXCLUDE` and restart n8n:

```
N8N_OVERRIDE_SOFT_EXCLUDE: "[\"n8n-nodes-base.git\"]"
```

:::

## Suggested nodes to block <a id="suggested-nodes-to-block"></a>

The nodes that can pose security risks vary based on your use case and user profile. Here are some nodes you might want to start with:

* [Execute Command](/integrations/builtin/core-nodes/n8n-nodes-base-executecommand/)
* [Read/Write Files from Disk](/integrations/builtin/core-nodes/n8n-nodes-base-readwritefile/)

## Enable nodes that are blocked by default <a id="enable-nodes-that-are-blocked-by-default"></a>

n8n blocks some nodes by default in two different ways:

* Some nodes, like **Execute Command** and **Local File Trigger**, are in the default `NODES_EXCLUDE` list. To enable them, remove them from the list: `NODES_EXCLUDE: "[]"`
* From n8n 3.8.0, n8n disables the **Git** node. `NODES_EXCLUDE` doesn't control this. To enable it, set `N8N_OVERRIDE_SOFT_EXCLUDE` to this value: `N8N_OVERRIDE_SOFT_EXCLUDE: "[\"n8n-nodes-base.git\"]"`

## Related resources <a id="related-resources"></a>

* [Security](/deploy/host-n8n/configure-n8n/security/): audit, harden, and restrict a self-hosted instance.
* [Nodes environment variables](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/nodes/): more information on this environment variable.
* [Configuration](/deploy/host-n8n/configure-n8n/basic-configuration/): how to set environment variables.

