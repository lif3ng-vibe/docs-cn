---
title: "LDAP"
---


本文档介绍 n8n（一个工作流自动化平台）中的 LDAP 节点，包含使用指引与示例链接。

此节点让你能与 LDAP 服务器交互，创建、查找和更新对象。

:::note
**凭据**

此节点的身份验证信息参见 [LDAP 凭据文档](/integrations/builtin/credentials/ldap/)。
:::

## 操作 <a id="operations"></a>

* [**Compare**](#compare) 属性
* [**Create**](#create) 新条目
* [**Delete**](#delete) 条目
* [**Rename**](#rename) 现有条目的 DN
* [**Search**](#search) LDAP
* [**Update**](#update) 属性

每个操作的节点配置详情参见下方章节。

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## Compare <a id="compare"></a>

用以下参数配置此操作：

* **Credential to connect with**：选择或创建一个用于连接的 [LDAP 凭据](/integrations/builtin/credentials/ldap/)。
* **DN**：输入要比对条目的 DN（Distinguished Name，专有名称）。
* **Attribute ID**：输入要比对属性的 ID。
* **Value**：输入要比对的值。

## Create <a id="create"></a>

用以下参数配置此操作：

* **Credential to connect with**：选择或创建一个用于连接的 [LDAP 凭据](/integrations/builtin/credentials/ldap/)。
* **DN**：输入要创建条目的 DN。
* **Attributes**：添加你要创建的 **Attribute ID**/**Value** 键值对。

## Delete <a id="delete"></a>

用以下参数配置此操作：

* **Credential to connect with**：选择或创建一个用于连接的 [LDAP 凭据](/integrations/builtin/credentials/ldap/)。
* **DN**：输入要删除条目的 DN。

## Rename <a id="rename"></a>

用以下参数配置此操作：

* **Credential to connect with**：选择或创建一个用于连接的 [LDAP 凭据](/integrations/builtin/credentials/ldap/)。
* **DN**：输入要重命名条目的当前 DN。
* **New DN**：在此字段中输入条目的新 DN。

## Search <a id="search"></a>

用以下参数配置此操作：

* **Credential to connect with**：选择或创建一个用于连接的 [LDAP 凭据](/integrations/builtin/credentials/ldap/)。
* **Base DN**：输入要在其中搜索的子树的 DN。
* **Search For**：选择要搜索的目录对象类。
* **Attribute**：选择要搜索的属性。
* **Search Text**：输入要搜索的文本。用 `*` 作通配符。
* **Return All**：开启后，节点会返回全部结果；关闭后，节点最多返回设定的 **Limit** 条结果。
* **Limit**：仅在关闭 **Return All** 时可用。输入要返回的最大结果数。

### Search 选项 <a id="search-options"></a>

还可以用以下选项配置此操作：

* **Attribute Names or IDs**：输入用逗号分隔的、要返回的属性列表。可以从列表中选择，也可以用表达式指定 ID。
* **Page Size**：输入一次请求的最大结果数。设为 0 可禁用分页。
* **Scopes**：在 **Base DN** 及其以下范围内搜索潜在匹配的条目集合。可选：
  * **Base Tree**：常称为 subordinateSubtree 或 "subordinates"。选择此选项将搜索 **Base DN** 条目的下级，但不搜索 **Base DN** 条目本身。
  * **Single Level**：常称为 "one"。选择此选项将只搜索 **Base DN** 条目的直接子级。
  * **Whole Subtree**：常称为 "sub"。选择此选项将搜索 **Base DN** 条目及其任意深度的所有下级。

搜索范围的更多信息参见 [The LDAP Search Operation](https://ldap.com/the-ldap-search-operation/)。

## Update <a id="update"></a>

用以下参数配置此操作：

* **Credential to connect with**：选择或创建一个用于连接的 [LDAP 凭据](/integrations/builtin/credentials/ldap/)。
* **DN**：输入要更新条目的 DN。
* \***Update Attributes**：选择是 **Add** 新属性、**Remove** 现有属性，还是 **Replace** 现有属性。
* 然后输入你要更新的 **Attribute ID**/**Value** 键值对。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 LDAP 集成模板](https://n8n.io/integrations/ldap)或[搜索全部模板](https://n8n.io/workflows/)
