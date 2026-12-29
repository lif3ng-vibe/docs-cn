---
title: "固定与模拟数据"
description: "在开发过程中模拟和固定 n8n 工作流数据的几种方式。"
---


在开发过程中模拟和固定 n8n 工作流数据的几种方式。

开发工作流时，你可能希望在不反复调用外部系统、不接触真实数据的情况下测试自己的逻辑。n8n 提供了两个相关的功能来帮你做到这一点：

* **数据模拟**（data mocking）：创建或模拟测试数据，无需连接真实数据源
* **数据固定**（data pinning）：保存测试数据（模拟的或真实的），在后续的工作流执行中复用它，而不是重新拉取数据

两种方式都能在开发过程中节省时间和资源，帮助你使用一致的数据集，并保护线上系统免受反复测试调用的干扰。

:::note
**仅限开发使用**

数据固定和模拟是帮助你在开发期间测试工作流的功能。生产工作流执行不支持数据固定。
:::

## 数据模拟的方式 <a id="data-mocking-approaches"></a>

创建开发期间要用的测试数据。你可以通过以下几种方式创建模拟数据：

### 使用 Code 或 Edit Fields 节点生成自定义数据 <a id="generate-custom-data-using-the-code-or-edit-fields-nodes"></a>

你可以使用 [Code 节点](/integrations/builtin/core-nodes/n8n-nodes-base-code/)或 [Edit Fields (Set) 节点](/integrations/builtin/core-nodes/n8n-nodes-base-set/)在工作流中创建自定义数据集。

在 Code 节点中，你可以创建任何想要的数据集，并把它作为节点输出返回。在 Edit Fields 节点中，选择**添加字段**（Add fields）来添加你的自定义数据。

Edit Fields 节点适合小型测试。要创建更复杂的数据集，请使用 Code 节点。

**适用场景**：你需要完全掌控测试数据的结构和取值，或者想用特定的数据模式测试边界情况。

### 从 Customer Datastore 节点输出示例数据集 <a id="output-a-sample-data-set-from-the-customer-datastore-node"></a>

Customer Datastore 节点提供了一份可供操作的假数据集。添加并执行该节点即可查看这些数据。

**适用场景**：你在探索 n8n 时需要一些测试数据，而手头没有真实的使用场景。

当你创建或拿到想要在多次工作流执行中复用的测试数据后，可以使用[数据固定](#data-pinning)把它保存下来，保证测试的一致性。

## 数据固定 <a id="data-pinning"></a>

你可以在工作流开发期间"固定"数据。数据固定指保存某个节点的输出数据，并在后续的工作流执行中使用这份保存的数据，而不是重新拉取新数据。

在处理来自外部系统的数据时，你可以用它来避免反复请求外部系统。这能节省时间和资源：

* 如果你的工作流依赖外部系统触发（例如一次 Webhook 调用），能固定数据就意味着不必在每次测试工作流时都动用外部系统。
* 如果外部资源有数据量或用量限制，在测试期间固定数据可以避免消耗你的资源配额。
* 你可以先拉取并固定想要测试的数据，然后放心地确信所有工作流测试用的都是同一份数据。
* 你可以先用上面的方式模拟测试数据，再固定它，以便在多次执行之间复用。

只有拥有单一主输出的节点才能固定数据（"error" 输出不算在内）。

### 固定数据 <a id="pin-data"></a>

要在节点中固定数据：

1. 运行节点以加载数据。
2. 在 **OUTPUT** 视图中，选择**固定数据**（Pin data）<img src="/img/dG9uLnBuZw-data-pinning-button.png" alt="固定数据图标" data-size="line">。数据固定生效后，该按钮会被禁用，并在 **OUTPUT** 视图中显示一条"This data is pinned"横幅。

:::note
**输出二进制数据的节点**

如果输出数据中包含二进制数据，则无法固定。
:::

### 取消固定数据 <a id="unpin-data"></a>

数据固定生效时，节点输出面板顶部会显示一条横幅，说明 n8n 已固定这份数据。要取消固定并在下次执行时拉取新数据，请点击横幅中的**取消固定**（Unpin）链接。

### 编辑固定数据 <a id="edit-pinned-data"></a>

n8n 允许你编辑固定数据。这意味着你可以检查不同场景，而不必为每个场景单独配置并向外部系统发送相应的数据。这让边界情况的测试更轻松。

:::note
**仅限开发使用**

数据编辑不适用于生产工作流执行。它是帮助你在开发期间测试工作流的功能。
:::

#### 编辑输出数据 <a id="edit-output-data"></a>

要编辑输出数据：

1. 运行节点以加载数据。
2. 在 **OUTPUT** 视图中，选择 **JSON** 切换到 JSON 视图。
3. 选择**编辑**（Edit）<img src="/img/RhdGEucG5n-edit-data.png" alt="编辑数据图标" data-size="line">。
4. 编辑你的数据。
5. 选择**保存**（Save）。n8n 会保存你的数据改动，并固定这份数据。

#### 使用此前执行中的数据 <a id="use-data-from-previous-executions"></a>

你可以从之前工作流执行中的节点复制数据：

1. 打开左侧菜单。
2. 选择**执行**（Executions）。
3. 浏览工作流执行列表，找到包含你想复制数据的那次执行。
4. 选择**打开历史执行**（Open Past Execution）<img src="/img/Glvbi5wbmc-open-execution.png" alt="打开历史执行图标" data-size="line">。
5. 双击你想复制其数据的节点。
6. 如果是表格布局，选择 **JSON** 切换到 JSON 视图。
7. 复制 JSON 有两种方式：
8. 像选中文字一样高亮选中你想要的 JSON，然后用 `ctrl` + `c` 复制。
9. 点击某个参数选中要复制的 JSON。然后：1. 将鼠标悬停在 JSON 上，n8n 会显示**复制**（Copy）<img src="/img/RhdGEucG5n-copy-data.png" alt="复制数据图标" data-size="line">按钮。 2. 选择**复制**（Copy）<img src="/img/RhdGEucG5n-copy-data.png" alt="复制数据图标" data-size="line">。 3. 你可以选择复制的内容：
   * **复制条目路径**（Copy Item Path）和**复制参数路径**（Copy Parameter Path）会给你访问 JSON 各部分的表单表达式。
   * **复制值**（Copy Value）：复制整个选中的 JSON。
10. 回到你正在处理的工作流：
    1. 打开左侧菜单。
    2. 选择**工作流**（Workflows）。
    3. 选择**打开**（Open）。
    4. 选择你想打开的工作流。
11. 打开你想使用已复制数据的节点。
12. 如果没有数据，运行节点以加载数据。
13. 在 **OUTPUT** 视图中，选择 **JSON** 切换到 JSON 视图。
14. 选择**编辑**（Edit）<img src="/img/RhdGEucG5n-edit-data.png" alt="编辑数据图标" data-size="line">。
15. 粘贴来自此前执行的数据。
16. 选择**保存**（Save）。n8n 会保存你的数据改动，并固定这份数据。

### 把模拟与固定结合起来 <a id="combine-mocking-with-pinning"></a>

要获得最接近真实的测试体验，你可以把模拟和固定结合起来：

1. 用上面任一模拟方式（Code 节点、Edit Fields 节点或 Customer Datastore）创建测试数据
2. 编辑测试数据，构造特定的测试场景或边界情况
3. 固定编辑后的数据，以便在多次工作流执行中复用
4. 继续用这份编辑并固定过的数据集进行开发

这种方式让你完全掌控测试数据，同时保证多次运行之间的测试一致性。

## 相关资源

* [处理数据](/build/work-with-data/)
* [理解 n8n 的数据结构](/build/work-with-data/understand-n8ns-data-structure/)
* [表达式与数据节点](/build/work-with-data/expressions-versus-data-nodes/)
* [引用数据](/build/work-with-data/reference-data/)
* [变换数据](/build/work-with-data/transform-data/)
* [过滤不需要的数据](/build/work-with-data/filter-out-unwanted-data/)
* [处理特殊数据类型](/build/work-with-data/handle-special-data-types/)
* [数据表](/build/work-with-data/data-tables/)
