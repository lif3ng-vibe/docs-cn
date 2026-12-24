---
title: "Local File Trigger"
---


了解如何在 n8n 中使用 Local File Trigger 节点。参考技术文档，把 Local File Trigger 节点集成到你的工作流中。

Local File Trigger 节点在检测到文件系统发生变化时启动工作流。这些变化包括文件或文件夹被添加、修改或删除。

:::caution
**安全注意事项**

在存在不受信任用户的环境中，Local File Trigger 节点可能带来重大安全风险。因此，自 n8n 2.0 起，该节点默认被[禁用](/deploy/host-n8n/configure-n8n/security/block-specific-nodes/#exclude-nodes)。
:::

:::note
**仅限自托管的 n8n**

此节点在 n8n Cloud 上不可用。
:::

## 节点参数 <a id="node-parameters"></a>

你可以通过 **Trigger On** 参数选择要监听的事件。

## 对特定文件的更改 <a id="changes-to-a-specific-file"></a>

指定文件发生更改时，节点触发。

在 **File to Watch** 中输入要监听的文件路径。

## 涉及特定文件夹的更改 <a id="changes-involving-a-specific-folder"></a>

所选文件夹中发生更改时，节点触发。

配置以下参数：

* **Folder to Watch**：输入要监听的文件夹路径。
* **Watch for**：选择要监听的更改类型。

## 节点选项 <a id="node-options"></a>

使用节点 **Options** 来包含或排除文件和文件夹。

* **Include Linked Files/Folders**：同时监听链接的文件或文件夹的更改。
* **Ignore**：要忽略的文件或路径。n8n 会匹配整个路径，而不仅是文件名。支持 [Anymatch](https://github.com/micromatch/anymatch) 语法。
* **Max Folder Depth**：监听更改时深入文件夹结构的层级。

### Ignore 示例 <a id="examples-for-ignore"></a>

忽略单个文件：

```sh
**/<fileName>.<suffix>
# For example, **/myfile.txt <a id="for-example-myfiletxt"></a>
```

忽略所监听目录中的某个子目录：

```sh
**/<directoryName>/**
# For example, **/myDirectory/** <a id="for-example-mydirectory"></a>
```

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Local File Trigger 节点的集成模板](https://n8n.io/integrations/local-file-trigger)或[搜索全部模板](https://n8n.io/workflows/)
