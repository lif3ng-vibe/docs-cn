---
title: "集群节点"
---


了解 n8n 中的集群节点（cluster nodes），并浏览集群节点库。

[集群节点](/key-concept-glossary/#cluster-node-n8n)是在 n8n 工作流中协同工作以提供某项功能的一组节点。你不是使用单个节点，而是使用一个[根节点](/key-concept-glossary/#root-node-n8n)和一个或多个[子节点](/key-concept-glossary/#sub-node-n8n)来扩展该节点的功能。

![一个工作流图：一个根节点连接到两个子节点](/img/2Rlcy5wbmc-root-sub-nodes.png)

## 根节点 <a id="root-nodes"></a>

每个集群都从一个[根节点](#user-content-fn-1)[^1]开始。

## 子节点 <a id="sub-nodes"></a>

每个根节点都可以挂载一个或多个子节点[^2]。

[^1]: 每个 n8n 集群节点都包含一个根节点，由它定义集群的主要功能。一个或多个子节点挂载到该根节点上，以扩展其功能。

[^2]: n8n 集群节点由连接到根节点的一个或多个子节点组成。子节点扩展根节点的功能，提供对特定服务或资源的访问，或提供特定类型的专用处理，例如计算器功能。
