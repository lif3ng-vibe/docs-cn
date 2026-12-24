---
title: "Reference data"
---


Referencing data, or data mapping, means accessing information from previous nodes in your workflow. This allows you to use output from earlier steps as input for later nodes, creating dynamic workflows that pass data through multiple operations.

When you reference data, you're not changing it. You're pointing to values that already exist so you can use them in node parameters, expressions, or custom code.

If you want to change the data you're referencing, see [Transforming data](/build/work-with-data/transform-data/approaches-for-transforming-data/).

## How to reference data <a id="how-to-reference-data"></a>

The main way to reference data is using [expressions](/build/work-with-data/expressions-versus-data-nodes/#expressions). You can create expressions by typing them in a parameter's field or dragging and dropping fields from the Input panel in the UI. Expressions will automatically figure out the correct item to use using [item linking](/build/work-with-data/reference-data/link-data-items/).

## In this section

* [Use the UI mapper](/build/work-with-data/reference-data/use-the-ui-mapper/): reference data by dragging and dropping fields in the editor.
* [Reference previous nodes](/build/work-with-data/reference-data/reference-previous-nodes/): methods for working with the input of the current node and the output of previous nodes.
* [Link data items](/build/work-with-data/reference-data/link-data-items/): how items link back to the items that generated them.

## Related resources

* [Work with data](/build/work-with-data/)
* [Understand n8n's data structure](/build/work-with-data/understand-n8ns-data-structure/)
* [Expressions versus data nodes](/build/work-with-data/expressions-versus-data-nodes/)
* [Transform data](/build/work-with-data/transform-data/)
* [Filter out unwanted data](/build/work-with-data/filter-out-unwanted-data/)
* [Pin and mock data](/build/work-with-data/pin-and-mock-data/)
* [Handle special data types](/build/work-with-data/handle-special-data-types/)
* [Data tables](/build/work-with-data/data-tables/)

