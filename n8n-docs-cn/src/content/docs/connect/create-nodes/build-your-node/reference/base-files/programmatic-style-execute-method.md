---
title: "Programmatic-style execute method"
description: "A reference document for the programmatic-style execute() method of the node base file."
---


A reference document for the programmatic-style execute() method of the node base file.

The main difference between the declarative and programmatic styles is how they handle incoming data and build API requests. The programmatic style requires an `execute()` method, which reads incoming data and parameters, then builds a request. The declarative style handles requests using the `routing` key in the `operations` object.

The `execute()` method creates and returns an instance of `INodeExecutionData`.

:::caution
**Paired items**

You must include input and output item pairing information in the data you return. For more information, refer to [Paired items](/connect/create-nodes/build-your-node/reference/item-linking/).
:::

## Related resources

* [Base files](/connect/create-nodes/build-your-node/reference/base-files/)
* [Structure](/connect/create-nodes/build-your-node/reference/base-files/structure/)
* [Standard parameters](/connect/create-nodes/build-your-node/reference/base-files/standard-parameters/)
* [Declarative-style parameters](/connect/create-nodes/build-your-node/reference/base-files/declarative-style-parameters/)
* [Programmatic-style parameters](/connect/create-nodes/build-your-node/reference/base-files/programmatic-style-parameters/)

