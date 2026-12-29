---
title: "LangChain Code"
---

了解如何在 n8n 中使用 LangChain Code 节点。参考技术文档，把 LangChain Code 节点集成到你的工作流中。

用 LangChain Code 节点导入 LangChain。也就是说，如果你需要的功能 n8n 还没提供节点，你仍然可以使用它。通过配置 LangChain Code 节点的连接点，你可以把它当作普通节点、根节点或子节点来用。

本页列出该节点的节点参数、配置指引，并提供更多资源的链接。

:::caution
**功能可用性**

LangChain Code 节点存在严重的安全问题，使用它并不安全。它从 n8n 2.35.0 起已弃用，并已从节点面板中隐藏。请避免在工作流中使用它。
:::

:::note
**n8n Cloud 上不可用**

此节点仅在自托管 n8n 上可用。
:::

## 节点参数 <a id="node-parameters"></a>

### Add Code <a id="add-code"></a>

添加你的自定义代码。选择 **Execute** 或 **Supply Data** 模式之一。两种模式只能选其一。

与[Code 节点](/integrations/builtin/core-nodes/n8n-nodes-base-code/)不同，LangChain Code 节点不支持 Python。

* **Execute**：像 n8n 自己的 Code 节点一样使用 LangChain Code 节点。它从工作流接收输入数据，处理后作为节点输出返回。此模式需要一个 main 输入和一个 main 输出。你必须在 **Inputs** 和 **Outputs** 中创建这些连线。
* **Supply Data**：把 LangChain Code 节点当作子节点使用，向根节点发送数据。它使用的输出类型不是 main。

默认情况下，你无法在此节点中加载内置或外部模块。自托管用户可以[启用内置和外部模块](/deploy/host-n8n/configure-n8n/basic-configuration/)。

### Inputs <a id="inputs"></a>

选择输入类型。

main 输入是所有 n8n 工作流中都能看到的普通连接点。如果你给节点同时设置了 main 输入和 main 输出，则必须使用 **Execute** 代码。

### Outputs <a id="outputs"></a>

选择输出类型。

main 输出是所有 n8n 工作流中都能看到的普通连接点。如果你给节点同时设置了 main 输入和 main 输出，则必须使用 **Execute** 代码。

## 节点输入与输出配置 <a id="node-inputs-and-outputs-configuration"></a>

通过配置 LangChain Code 节点的连接点（输入和输出），你可以把它当作应用节点、根节点或子节点来用。

![一个工作流中的四个 LangChain Code 节点，各自配置为不同的节点类型：应用节点、根节点、子节点、带子节点的子节点](/img/XBlcy5wbmc-create-node-types.png)

| 节点类型                                                                                                          | 输入                          | 输出                                                                        | 代码模式    |
| ----------------------------------------------------------------------------------------------------------------- | ----------------------------- | ------------------------------------------------------------------------- | ----------- |
| 应用节点。与 [Code 节点](/integrations/builtin/core-nodes/n8n-nodes-base-code/)类似。                        | Main                          | Main                                                                      | Execute     |
| 根节点                                                                                                            | Main；至少一个其他类型        | Main                                                                      | Execute     |
| 子节点                                                                                                            | -                             | 非 main 的类型。必须与你要连接的输入类型匹配。                              | Supply Data |
| 带子节点的子节点                                                                                                  | 非 main 的类型                | 非 main 的类型。必须与你要连接的输入类型匹配。                              | Supply Data |

## 内置方法 <a id="built-in-methods"></a>

n8n 提供了这些方法，让你在 LangChain Code 节点中更轻松地完成常见任务。

| 方法                                                             | 说明                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `this.addInputData(inputName, data)`                             | <p>填充指定非 main 输入的数据。常用于模拟（mock）数据。</p><ul><li><code>inputName</code> 是输入连线类型，必须是以下之一：<code>ai\_agent</code>、<code>ai\_chain</code>、<code>ai\_document</code>、<code>ai\_embedding</code>、<code>ai\_languageModel</code>、<code>ai\_memory</code>、<code>ai\_outputParser</code>、<code>ai\_retriever</code>、<code>ai\_textSplitter</code>、<code>ai\_tool</code>、<code>ai\_vectorRetriever</code>、<code>ai\_vectorStore</code></li><li><code>data</code> 包含你想添加的数据。n8n 期望的数据结构参见<a href="/build/work-with-data/understand-n8ns-data-structure/">数据结构</a>文档。</li></ul>   |
| `this.addOutputData(outputName, data)`                           | <p>填充指定非 main 输出的数据。常用于模拟（mock）数据。</p><ul><li><code>outputName</code> 是输入连线类型，必须是以下之一：<code>ai\_agent</code>、<code>ai\_chain</code>、<code>ai\_document</code>、<code>ai\_embedding</code>、<code>ai\_languageModel</code>、<code>ai\_memory</code>、<code>ai\_outputParser</code>、<code>ai\_retriever</code>、<code>ai\_textSplitter</code>、<code>ai\_tool</code>、<code>ai\_vectorRetriever</code>、<code>ai\_vectorStore</code></li><li><code>data</code> 包含你想添加的数据。n8n 期望的数据结构参见<a href="/build/work-with-data/understand-n8ns-data-structure/">数据结构</a>文档。</li></ul> |
| `this.getInputConnectionData(inputName, itemIndex, inputIndex?)` | <p>从指定的非 main 输入获取数据。</p><ul><li><code>inputName</code> 是输入连线类型，必须是以下之一：<code>ai\_agent</code>、<code>ai\_chain</code>、<code>ai\_document</code>、<code>ai\_embedding</code>、<code>ai\_languageModel</code>、<code>ai\_memory</code>、<code>ai\_outputParser</code>、<code>ai\_retriever</code>、<code>ai\_textSplitter</code>、<code>ai\_tool</code>、<code>ai\_vectorRetriever</code>、<code>ai\_vectorStore</code></li><li><code>itemIndex</code> 应始终为 <code>0</code>（该参数将用于后续功能）</li><li>如果指定的输入上连接了多个节点，请使用 <code>inputIndex</code>。</li></ul>                                            |
| `this.getInputData(inputIndex?, inputName?)`                     | 从 main 输入获取数据。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `this.getNode()`                                                 | 获取当前节点。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `this.getNodeOutputs()`                                          | 获取当前节点的输出。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `this.getExecutionCancelSignal()`                                | 用于在工作流停止时中止函数的执行。n8n 在大多数工作流中会自动处理，但如果你自行构建链或智能体，可能需要用到它。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 LangChain Code 节点文档的集成模板](https://n8n.io/integrations/langchain-code)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。
