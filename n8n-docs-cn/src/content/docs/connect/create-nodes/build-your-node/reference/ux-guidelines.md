---
title: "UX 指南"
---


你的节点 UI 必须符合这些指南，才有资格成为[经过验证的社区节点](/connect/create-nodes/deploy-your-node/submit-community-nodes/#submit-your-node-for-verification-by-n8n)候选。

## 凭据 <a id="credentials"></a>

API key 和敏感凭据应始终使用密码字段。

### OAuth <a id="oauth"></a>

如果服务支持 OAuth 凭据，务必包含它。

## 节点结构 <a id="node-structure"></a>

### 应包含的操作 <a id="operations-to-include"></a>

尽量为每种资源类型包含 **CRUD** 操作。

尽量在节点的每种资源中包含常见操作。n8n 用一些 CRUD 操作来保持体验一致，并允许用户对资源执行基本操作。建议的操作有：

* **Create**
* **Create or Update（Upsert）**
* **Delete**
* **Get**
* **Get Many**：当支持某些过滤或搜索时也会使用
* **Update**

注意事项：

1. 这些操作既可以作用于资源本身，也可以作用于资源内部的某个实体（例如 Google Sheet 中的一行）。当操作的是资源内部的实体时，必须在操作名中指明**该实体的名称**。
2. 具体命名可能因节点和资源而异。详情请查看以下指南。

### 资源定位器 <a id="resource-locator"></a>

* 尽可能使用资源定位器（Resource Locator）组件。它能为用户提供好得多的 UX。当你需要选择单个条目时，资源定位器组件通常最有用。
* 资源定位器组件的默认选项应为 `From list`（如果可用）。

### 与其他节点保持一致 <a id="consistency-with-other-nodes"></a>

* 保持 UX 一致：n8n 力求让自身 UX 保持一致。这意味着要遵循现有的 UX 模式，尤其是最新的新建节点或经过大幅改版的节点所用的模式。
* 检查相似的节点：例如，如果你在开发一个数据库节点，值得去看看 Postgres 节点。

### 排序选项 <a id="sorting-options"></a>

* 你可以通过为用户提供排序选项，来增强某些 "Get Many" 操作。
* 把排序放在一个专门的 collection 中（位于 "Options" collection 之下）。参考 [Airtable Record:Search](https://github.com/n8n-io/n8n/blob/92e2a8e61a4189025e5d4bac8be81576b624fe85/packages/nodes-base/nodes/Airtable/v2/actions/record/search.operation.ts#L85-L135) 的示例。

## 节点功能 <a id="node-functionality"></a>

### 删除操作的输出 <a id="deleting-operations-output"></a>

删除某个条目（如记录或行）时，返回一个只含单个对象的数组：`{"deleted": true}`。这是给用户的确认，表明删除已成功，并且该条目会继续触发下一个节点。

### 简化输出字段 <a id="simplifying-output-fields"></a>

#### 普通节点：Simplify 参数 <a id="normal-nodes-simplify-parameter"></a>

当端点返回的数据超过 10 个字段时，添加 "Simplify" 布尔参数，以返回最多包含 10 个字段的简化版输出。

* n8n 的主要问题之一可能是数据量大小，而 Simplify 参数通过减小数据规模来缓解这一问题。
* 在简化模式下选择最有用的字段输出，并把最常用的字段排在最前面。
* 在 Simplify 模式下，通常最好把嵌套字段拍平（flatten）
* 显示名称：`Simplify`
* 描述：`Whether to return a simplified version of the response instead of the raw data`

#### AI 工具节点：Output 参数 <a id="ai-tool-nodes-output-parameter"></a>

当端点返回的数据超过 10 个字段时，添加带 3 种模式的 'Output' 选项参数。

在 AI 工具节点中，让用户能更细粒度地选择要输出的字段。原因在于工具可能会耗尽上下文窗口，而且字段太多会让它产生混淆，所以最好只传递它需要的字段。

选项：

* **Simplified**：与上文描述的 "Simplify" 参数效果相同。
* **Raw**：返回所有可用字段。
* **Selected fields**：显示一个多选参数，用于选择要加入输出并发送给智能体（AI agent）的字段。默认情况下，该选项始终返回记录/实体的 ID。

## 文案 <a id="copy"></a>

### 大小写规范 <a id="text-case"></a>

节点的 `name`、`parameters display names`（标签）、`dropdown titles` 使用 **Title Case**。Title Case 是指把每个单词的首字母大写，但某些小词除外，例如冠词和短介词。

节点的 `action` 名称、节点 `descriptions`、`parameters descriptions`（tooltip）、`hints`、`dropdown descriptions` 使用 **Sentence case**。

### 术语 <a id="terminology"></a>

* **使用第三方服务的术语**：尽量与你所对接服务使用的术语保持一致（例如 Notion 的 'blocks'，而不是 Notion 的 'paragraphs'）。
* **使用 UI 中的术语**：坚持使用服务用户界面中的术语，而不是 API 或技术文档中的术语（例如，在 Trello 中你是"归档（archive）"卡片，但在 API 里它们显示为 "closed"。这种情况下，你应该用 "archive"）。
* **不用技术行话**：能用简单词语就不要用技术行话。例如用 "field" 而不是 "key"。
* **命名一致**：为某个东西选定一个术语后一直沿用。例如，不要混用 "directory" 和 "folder"。

### 占位符 <a id="placeholders"></a>

在参数占位符（placeholder）中插入内容示例通常很有帮助。这些示例应以 "e.g." 开头，并且字段中的演示内容使用**驼峰命名（camel case）**。

可直接复用的占位符示例：

* image：`e.g. https://example.com/image.png`
* video：`e.g. https://example.com/video.mp4`
* search term：`e.g. automation`
* email：`e.g. nathan@example.com`
* Twitter 用户（或类似）：`e.g. n8n`
* 名和姓：`e.g. Nathan Smith`
* 名：`e.g. Nathan`
* 姓：`e.g. Smith`

### 操作的 name、action 和 description <a id="operations-name-action-and-description"></a>

* **name**：这是节点在画布上打开时，下拉选择中显示的名称。必须使用 title case，且不必包含资源（例如 "Delete"）。
* **action**：这是用户选择节点的面板中显示的操作名称。必须是 sentence case，并且必须包含资源（例如 "Delete record"）。
* **description**：这是节点在画布上打开时，下拉选择中显示在名称下方的副文本。必须使用 sentence case，并且必须包含资源。它可以补充一点信息，并使用与基本资源/操作不同的措辞（例如 "Retrieve a list of users"）。
* 如果操作作用于的实体不是资源本身（例如 Google Sheet 中的一行），请在操作名中指明（例如 "Delete Row"）。

一般而言，理解操作的**对象**是什么很重要。有时，操作的对象就是资源本身（例如用 `Sheet:Delete` 删除一个 Sheet）。

另一些情况下，操作的对象不是资源，而是资源内部包含的东西（例如 `Table:Delete rows`，这里资源是表，但你实际操作的是表内部的行）。

#### 命名 `name` <a id="naming-name"></a>

这是节点在画布上打开时，下拉选择中显示的名称。

* 参数：`name`
* 大小写：Title Case

命名指南：

* **不要重复资源**（若上方已有资源选择）：资源通常显示在操作上方，因此没必要在操作中重复它（当操作对象就是资源本身时就是这种情况）。
  * 例如：`Sheet:Delete` → 无需在 `Delete` 中重复 `Sheet`，因为 n8n 已在上方的字段中显示 `Sheet`，而你要删除的就是这个 Sheet。
* **若上方没有资源选择，则指明资源**：有些节点没有资源选择（因为只有一种资源）。这种情况下，请在操作中指明资源。
  * 例如：`Delete Records` → 在 Airtable 中没有资源选择，所以最好在 Delete 操作中指明将删除的是记录。
* **若操作对象不是资源，则指明操作对象**：有时操作的对象不是资源。这种情况下，也要在操作中指明该对象。
  * 例如：`Table:Get Columns` → 要指明 `Columns`，因为资源是 `Table`，而操作的对象是 `Columns`。

#### 命名 `action` <a id="naming-action"></a>

这是用户选择节点的面板中显示的操作名称。

* 参数：`action`
* 大小写：Sentence case

命名指南：

* **省略冠词**：为了缩短文本，去掉冠词（a、an、the…）。
  * **正确**：`Update row in sheet`
  * **错误**：`Update a row in a sheet`
* **重复资源**：这种情况下可以重复资源。即使资源在列表中可见，用户也可能没注意到，在操作标签中重复它是很有用的。
* **若操作对象不是资源，则指明操作对象**：与操作 name 相同。这种情况下，你无需重复资源。
  * 例如：`Append Rows` → 你必须指明 `Rows`，因为行才是你实际追加的目标。不要加上资源（`Sheet`），因为你并不是在向资源追加。

#### 命名 `description` <a id="naming-description"></a>

这是节点在画布上打开时，下拉选择中显示在名称下方的副文本。

* 参数：`description`
* 大小写：Sentence case

命名指南：

* 如果可能，提供比操作 `name` 中更多信息
* 使用不同的措辞，帮助用户更好地理解操作在做什么。有些人可能理解不了操作中使用的文字（也许英语不是他们的母语），使用替代措辞可以帮到他们。

#### 词汇表 <a id="vocabulary"></a>

n8n 使用一套通用词汇，以及针对相似应用组（例如数据库或电子表格）的一些特定语境词汇。

通用词汇的灵感来自 CRUD 操作：

* **Clear**
  * 删除资源的全部内容（清空资源）。
  * 描述：`Delete all the <CHILD_ELEMENT>s inside the <RESOURCE>`
* **Create**
  * 创建资源的一个新实例。
  * 描述：`Create a new <RESOURCE>`
* **Create or Update**
  * 创建资源的新实例，或更新现有实例。
  * 描述：`Create a new <RESOURCE> or update an existing one (upsert)`
* **Delete**
  * "Delete" 有两种不同用法：
    1. 删除一个资源：
       * 描述：`Delete a <RESOURCE> permanently`（只有确实如此时才使用 "permanently"）
    2. 删除资源**内部**的某个东西（例如一行）：
       * 这种情况下，**务必指明操作对象**：例如 `Delete Rows` 或 `Delete Records`。
       * 描述：`Delete a <CHILD_ELEMENT> permanently`
* **Get**
  * "Get" 有两种不同用法：
    1. 获取一个资源：
       * 描述：`Retrieve a <RESOURCE>`
    2. 获取资源**内部**的条目（例如记录）：
       * 这种情况下，**务必指明操作对象**：例如 `Get Row` 或 `Get Record`。
       * 描述：`Retrieve a <CHILD_ELEMENT> from the/a <RESOURCE>`
* **Get Many**
  * "Get Many" 有两种不同用法：
    1. 获取资源列表（不过滤）：
       * 描述：`Retrieve a list of <RESOURCE>s`
    2. 获取资源**内部**的条目列表（例如记录）：
       * 这种情况下，**务必指明操作对象**：例如 `Get Many Rows` 或 `Get Many Records`。
       * 可以省略 `Many`：`Get Many Rows` 可以写成 `Get Rows`。
       * 描述：`List all <CHILD_ELEMENT>s in the/a <RESOURCE>`
* **Insert** 或 **Append**
  * 在资源内部添加某个东西。
  * 数据库节点使用 `insert`。
  * 描述：`Insert <CHILD_ELEMENT>(s) in a <RESOURCE>`
* **Insert or Update** 或 **Append or Update**
  * 在资源内部添加或更新某个东西。
  * 数据库节点使用 `insert`。
  * 描述：`Insert <CHILD_ELEMENT>(s) or update an existing one(s) (upsert)`
* **Update**
  * "Update" 有两种不同用法：
    1. 更新一个资源：
       * 描述：`Update one or more <RESOURCE>s`
    2. 更新资源**内部**的某个东西（例如一行）：
       * 这种情况下，**务必指明操作对象**：例如 `Update Rows` 或 `Update Records`。
       * 描述：`Update <CHILD_ELEMENT>(s) inside a <RESOURCE>`

### 引用参数名和字段名 <a id="referring-to-parameter-and-field-name"></a>

在文案中需要引用参数名或字段名时，用单引号包裹它们（例如 "Please fill the `'name'` parameter"）。

### 布尔组件的描述 <a id="boolean-description"></a>

布尔组件的描述以 'Whether...' 开头。

## 错误 <a id="errors"></a>

### 总体理念 <a id="general-philosophy"></a>

错误是用户痛苦的来源。因此，n8n 始终希望告诉用户：

* **发生了什么**：对错误以及哪里出了问题的描述。
* **如何解决问题**：或至少如何摆脱卡住的状态、继续顺利使用 n8n。n8n 不希望用户一直被阻塞，所以要把这里当作引导他们走向成功的机会。

### 输出面板中的错误结构 <a id="error-structure-in-the-output-panel"></a>

#### 错误消息——发生了什么 <a id="error-message-what-happened"></a>

这条消息向用户解释发生了什么，以及当前阻碍执行完成的问题。

* 如果你有触发错误的参数的 `displayName`，请把它包含在错误消息或描述中（或两者都包含）。
* 条目索引：如果你有触发错误的条目的 ID，请在错误消息后附上 `[Item X]`。例如 `The ID of the release in the parameter "Release ID" for could not be found [item 2]`。
* 避免使用 "error"、"problem"、"failure"、"mistake" 这类词。

#### 错误描述——如何解决或摆脱困境 <a id="error-description-how-to-solve-or-get-unstuck"></a>

描述向用户解释如何解决问题、需要在节点配置中改什么（如果需要的话），或者如何摆脱卡住的状态。在这里，你应该引导他们走向下一步，帮助他们解除阻塞。

避免使用 "error"、"problem"、"failure"、"mistake" 这类词。

## 相关资源

* [节点构建参考](/connect/create-nodes/build-your-node/reference/)
