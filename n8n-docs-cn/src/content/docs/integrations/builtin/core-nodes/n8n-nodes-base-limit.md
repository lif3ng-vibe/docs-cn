---
title: "Limit"
---


Documentation for the Limit node in n8n, a workflow automation platform. Includes guidance on usage, and links to examples.

Use the Limit node to remove items beyond a defined maximum number. You can choose whether n8n takes the items from the beginning or end of the input data.

## Node parameters <a id="node-parameters"></a>

Configure this node using the following parameters.

### Max Items <a id="max-items"></a>

Enter the maximum number of items that n8n should keep. If the input data contains more than this value, n8n removes the items.

### Keep <a id="keep"></a>

If the node has to remove items, select where it keeps the input items from:

* **First Items**: Keeps the **Max Items** number of items from the beginning of the input data.
* **Last Items**: Keeps the **Max Items** number of items from the end of the input data.

## Templates and examples <a id="templates-and-examples"></a>

[Browse Limit integration templates](https://n8n.io/integrations/limit) or [search all templates](https://n8n.io/workflows/)

## Related resources <a id="related-resources"></a>

Learn more about [data structure and data flow](/build/work-with-data/) in n8n workflows.

