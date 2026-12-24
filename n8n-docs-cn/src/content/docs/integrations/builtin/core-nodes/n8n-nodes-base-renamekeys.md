---
title: "Rename Keys"
---


这里是 n8n（工作流自动化平台）Rename Keys 节点的文档，包含使用指引和示例链接。

使用 Rename Keys 节点重命名 n8n 中键值对（key-value pair）的键。

## 节点参数 <a id="node-parameters"></a>

使用 Rename Keys 节点可以重命名一个或多个键。选择 **Add new key** 按钮来重命名一个键。

为每个键输入：

* **Current Key Name**：要重命名的键的当前名称。
* **New Key Name**：要分配给该键的新名称。

## 节点选项 <a id="node-options"></a>

选择是否使用 **Regex** 正则表达式来识别要重命名的键。使用此选项时，还需要输入：

* 要使用的 **Regular Expression**。
* **Replace With**：输入要分配给匹配 **Regular Expression** 的键的新名称。
* 你还可以选择这些 Regex 专属选项：
  * **Case Insensitive**：设置正则表达式是区分大小写（关闭）还是不区分大小写（开启）。
  * **Max Depth**：输入替换键的最大深度，`-1` 表示无限制，`0` 表示仅顶层。

:::caution
**Regex 的影响**

使用正则表达式会影响所有匹配该表达式的键，包括你已重命名的键。
:::

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Rename Keys 的集成模板](https://n8n.io/integrations/rename-keys)或[搜索全部模板](https://n8n.io/workflows/)
