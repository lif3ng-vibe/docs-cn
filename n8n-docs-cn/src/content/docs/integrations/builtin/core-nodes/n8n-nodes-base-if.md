---
title: "If"
---


Documentation for the If node in n8n, a workflow automation platform. Includes guidance on usage, and links to examples.

Use the **If** node to split a workflow into a true branch and a false branch, based on conditions you set.

## Node versions

This page describes **node version 2.4**, the default for new **If** nodes.

| Node version             | Status    | Available from | Change type              | Summary                                                                     |
| ------------------------ | --------- | -------------- | ------------------------ | --------------------------------------------------------------------------- |
| [2.4](#node-version-2.4) | Default   | n8n 2.44.0     | Behavior changed         | With **Ignore Case** on, regex conditions match uppercase patterns too.     |
| [2.3](#node-version-2.3) | Supported | n8n 1.123.0    | Behavior changed         | **Number** conditions treat an empty string or empty array as empty, not 0. |
| [2.2](#node-version-2.2) | Supported | n8n 1.59.0     | Behavior changed         | With type conversion on, the string "false" counts as false.                |
| [2.1](#node-version-2.1) | Supported | n8n 1.56.0     | Renamed                  | **Convert types where required** moves out of **Options**.                  |
| [2](#node-version-2)     | Supported | n8n 1.21.0     | Breaking, Added, Removed | New conditions builder with more data types and AND/OR between conditions.  |
| [1](#node-version-1)     | Supported | n8n 0.2.0      | Initial                  | First node version.                                                         |

For what each status means and how to move to a newer node version, refer to [Node versions](/integrations/builtin/node-versions/).

### Choose a node version

* **New workflows**: use node version 2.4.
* **Existing workflows on node version 2 to 2.3**: there are no **Security** or **Breaking** entries on the way to node version 2.4, but the **Behavior changed** entries can send an item to the other branch.
  * To use node version 2.4, add a new **If** node and set the conditions again. Connect its **true** and **false** outputs where the old node's outputs went, then delete the old node.
  * If you used **Convert types where required** on node version 2, turn it on again in the new node.
  * If you change `typeVersion` in the workflow JSON instead, the node keeps the condition behavior of its old node version until you open it in the editor. Opening the node applies the behavior of the new node version.
* **Existing workflows on node version 1**: node version 2 has a **Breaking** change: it uses a new conditions builder. Add a new **If** node and set the conditions again. Refer to [Parameter changes in node version 2](#parameter-changes-in-node-version-2).

## Node parameters

These parameters apply to node version 2.4. Where a parameter or behavior only exists from a certain node version, its description says so.

### Conditions <a id="add-conditions"></a>

Create comparison **Conditions** for your If node.

* Use the data type dropdown to select the data type and comparison operation type for your condition. For example, to filter for dates after a particular date, select **Date & Time > is after**.
* The fields and values to enter into the condition change based on the data type and comparison you select. Refer to [Available data type comparisons](#available-data-type-comparisons) for a full list of all comparisons by data type.

Select **Add condition** to create more conditions.

Items that meet the conditions go to the **true** output. All other items go to the **false** output.

From node version 2.3, a **Number** condition treats an empty string or an empty array as an empty value, not as 0. From node version 2.4, with **Ignore Case** on, a **matches regex** or **does not match regex** condition ignores case in the pattern as well as in the value. For example, `[A-Z]` matches lowercase letters.

#### Combining conditions <a id="combining-conditions"></a>

You can choose to keep data:

* When it meets all conditions: Create two or more conditions and select **AND** in the dropdown between them.
* When it meets any of the conditions: Create two or more conditions and select **OR** in the dropdown between them.

### Convert types where required

Turn on to let n8n convert values to the condition's data type, for example the string `"10"` to the number 10. When it's off, a value that doesn't match the data type stops the node with an error.

From node version 2.2, with this turned on, the strings `"true"` and `"false"` convert to the matching boolean. From node version 2.1, this is a main parameter. Node version 2 has it in **Options**.

## Node options

### Ignore Case

Turn on to ignore letter case when the node compares text.

## Templates and examples <a id="templates-and-examples"></a>

[Browse If integration templates](https://n8n.io/integrations/if) or [search all templates](https://n8n.io/workflows/).

## Branch execution with If and Merge nodes <a id="branch-execution-with-if-and-merge-nodes"></a>

:::note
**0.236.0 and below**

n8n removed this execution behavior in n8n 1.0. This section applies to workflows using the **v0 (legacy)** workflow execution order. By default, this is all workflows built before n8n 1.0. You can change the execution order in your [workflow settings](/build/manage-workflows/configure-workflow-settings/).
:::

If you add a Merge node to a workflow containing an If node, it can result in both output data streams of the If node executing.

One data stream triggers the Merge node, which then goes and executes the other data stream.

For example, in the screenshot below there's a workflow containing an Edit Fields node, If node, and Merge node. The standard If node behavior is to execute one data stream (in the screenshot, this is the **true** output). However, due to the Merge node, both data streams execute, despite the If node not sending any data down the **false** data stream.

![A workflow with an Edit Fields node, an If node, and a Merge node connected in sequence](/img/b2RlLnBuZw-if-merge-node.png)

## Related resources <a id="related-resources"></a>

Refer to [Splitting with conditionals](/build/flow-logic/split-with-conditionals/) for more information on using conditionals to create complex logic in n8n.

If you need more than two conditional outputs, use the [Switch node](/integrations/builtin/core-nodes/n8n-nodes-base-switch/).

### Available data type comparisons <a id="available-data-type-comparisons"></a>

#### String <a id="string"></a>

String data type supports these comparisons:

* exists
* does not exist
* is empty
* is not empty
* is equal to
* is not equal to
* contains
* does not contain
* starts with
* does not start with
* ends with
* does not end with
* matches regex
* does not match regex

#### Number <a id="number"></a>

Number data type supports these comparisons:

* exists
* does not exist
* is empty
* is not empty
* is equal to
* is not equal to
* is greater than
* is less than
* is greater than or equal to
* is less than or equal to

#### Date & Time <a id="date-and-time"></a>

Date & Time data type supports these comparisons:

* exists
* does not exist
* is empty
* is not empty
* is equal to
* is not equal to
* is after
* is before
* is after or equal to
* is before or equal to

#### Boolean <a id="boolean"></a>

Boolean data type supports these comparisons:

* exists
* does not exist
* is empty
* is not empty
* is true
* is false
* is equal to
* is not equal to

#### Array <a id="array"></a>

Array data type supports these comparisons:

* exists
* does not exist
* is empty
* is not empty
* contains
* does not contain
* length equal to
* length not equal to
* length greater than
* length less than
* length greater than or equal to
* length less than or equal to

#### Object <a id="object"></a>

Object data type supports these comparisons:

* exists
* does not exist
* is empty
* is not empty

## Version history

Newest node version first. Each entry lists only what changed from the previous node version. Each **Upgrade from** note says what to check in the new node when you [move to a newer node version](/integrations/builtin/node-versions/#move-to-a-newer-node-version).

### Node version 2.4

Available from n8n 2.44.0. Default for new nodes.

* **Behavior changed**: with **Ignore Case** on, **matches regex** and **does not match regex** ignore case in the pattern too. Earlier node versions lowercase the value but not the pattern, so a pattern like `[A-Z]` never matches.

**Upgrade from node version 2.3**: check regex conditions with **Ignore Case** on. Items that went to the false branch can now go to the true branch.

### Node version 2.3

Available from n8n 1.123.0.

* **Behavior changed**: in **Number** conditions, an empty string or an empty array counts as an empty value. Earlier node versions convert them to 0, so **is empty** is false and **is equal to** 0 is true.

**Upgrade from node version 2.2**: check **Number** conditions on fields that can be empty, for example cells from a spreadsheet.

### Node version 2.2

Available from n8n 1.59.0.

* **Behavior changed**: with **Convert types where required** on, Boolean conditions read the strings `"true"` and `"false"` as booleans. Earlier node versions treat any non-empty string as true, so `"false"` counts as true.

### Node version 2.1

Available from n8n 1.56.0.

* **Renamed**: **Convert types where required** moves from **Options** to the main parameters. It's off by default.

**Upgrade from node version 2**: if you turned on **Convert types where required** in **Options**, turn on the new main parameter. If you paste the node JSON with a later node version, n8n drops the old option.

### Node version 2

Available from n8n 1.21.0.

* **Breaking**: the conditions use a new builder. To map node version 1 conditions, refer to [Parameter changes in node version 2](#parameter-changes-in-node-version-2).
* **Added**: Array and Object data types. Refer to [Available data type comparisons](#available-data-type-comparisons).
* **Added**: **Options** with **Ignore Case** and **Less Strict Type Validation**. **Less Strict Type Validation** is the earlier label of **Convert types where required**. Refer to [Changes without a new node version](#changes-without-a-new-node-version).
* **Removed**: **Combine**. Use **AND** or **OR** between conditions instead.

#### Parameter changes in node version 2

| Node version 1                                                                                                             | Node version 2 and later                                                                 |
| -------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| **Conditions** > **Boolean**, **Date & Time**, **Number**, or **String**, with **Value 1**, **Operation**, and **Value 2** | **Conditions**: pick the data type and comparison in one dropdown, then enter the values |
| **Combine**: **ALL**                                                                                                       | **AND** between conditions                                                               |
| **Combine**: **ANY**                                                                                                       | **OR** between conditions                                                                |

### Node version 1

Available from n8n 0.2.0.

* **Initial**: the first node version.

### Changes without a new node version

* **Renamed** from n8n 1.59.0: the type conversion setting has the label **Convert types where required** in node versions 2 to 2.4. In n8n 1.58.x and earlier, its label is **Less Strict Type Validation**.

