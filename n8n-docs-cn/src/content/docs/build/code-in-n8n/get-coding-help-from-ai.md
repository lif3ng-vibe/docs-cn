---
title: "从 AI 获取编码帮助"
description: "使用 GPT 在 Code 节点中生成代码。"
---


使用 GPT 在 Code 节点中生成代码。

## 在 Code 节点中使用 AI <a id="use-ai-in-the-code-node"></a>

:::note
**功能可用性**

Code 节点中的 AI 辅助仅面向 n8n Cloud 用户开放，自托管（self-hosted）的 n8n 不提供该功能。
:::

:::note
**AI 生成的代码会覆盖你的代码**

如果你已经在 **Code** 标签页里写了代码，AI 生成的代码会替换它。n8n 建议把 AI 当作起点，先用它生成初始代码，再按需修改。
:::

要用 ChatGPT 在 Code 节点中生成代码：

1. 在 Code 节点中，将 **Language**（语言）设为 **JavaScript**。
2. 选择 **Ask AI**（问 AI）标签页。
3. 写下你的问题。
4. 选择 **Generate Code**（生成代码）。n8n 会把你的问题发给 ChatGPT，然后把结果显示在 **Code** 标签页中。

## 使用限制 <a id="usage-limits"></a>

试用阶段没有使用限制。如果 n8n 将该功能转正，可能会按你的套餐档次附加使用限制。

## 功能局限 <a id="feature-limits"></a>

n8n 中的 ChatGPT 实现有以下限制：

* AI 只会写操作 n8n 工作流数据的代码。你不能让它从其他来源拉取数据。
* AI 不了解你的具体数据，只知道数据结构，所以你需要告诉它诸如如何找到你想提取的数据、如何判断空值之类的信息。
* 在运行 AI 查询之前，Code 节点之前的节点必须已经执行并把数据传给 Code 节点。
* 不适用于大型输入数据结构。
* 如果 Code 节点之前有大量节点，可能会出问题。

## 写好提示词 <a id="writing-good-prompts"></a>

写好提示词（prompt）能提高拿到可用代码的概率。

一些通用技巧：

* 提供示例：如果可能，给出一份预期的输出样例。这有助于 AI 更好地理解你想要的转换或逻辑。
* 描述处理步骤：如果有需要应用于数据的特定处理步骤或逻辑，请按顺序列出来。例如："先过滤掉所有 18 岁以下的用户，然后把剩下的用户按姓氏排序。"
* 避免歧义：虽然 AI 能理解各种指令，但清晰直接的表达能确保你拿到最准确的代码。与其说"把老用户找出来"，不如说"过滤出 60 岁及以上的用户"。
* 明确说明你期望的输出。你是想转换、过滤、聚合还是排序数据？尽可能给出细节。

还有一些针对 n8n 的建议：

* 想清楚输入数据：确保 ChatGPT 知道你要访问数据中的哪些部分，以及输入数据代表什么。你可能还需要告诉 ChatGPT n8n 内置方法和变量的存在。
* 声明节点之间的交互：如果你的逻辑涉及多个节点的数据，请说明它们应该如何交互。"基于 userID 属性把 Node A 的输出与 Node B 合并"。如果你希望数据只来自某些节点、忽略其他节点，也要说清楚："只考虑 Purchases 节点的数据，忽略 Refunds 节点。"
* 确保输出与 n8n 兼容。关于 n8n 要求的数据结构，更多信息请参阅[数据结构](/build/work-with-data/understand-n8ns-data-structure/)。

### 提示词示例 <a id="example-prompts"></a>

下面这些示例展示了各种可能的提示词和任务。

#### 示例 1：在第二个数据集中查找一条数据 <a id="example-1-find-a-piece-of-data-inside-a-second-dataset"></a>

想亲自尝试该示例，请下载示例工作流并导入 n8n：

[📎 示例工作流](https://docs.n8n.io/files/BZsHPM9y1geXjgo8lA9K)


在第三个 Code 节点中输入这条提示词：

> Slack 数据里只有一条条目。输入数据代表全部 Notion 用户。有时存放邮箱的 person 属性可能为 null。我想找到这个 Slack 用户的 notionId 并返回。

看看 AI 生成的代码。

你需要的就是下面这段 JavaScript：

```js
const slackUser = $("Mock Slack").all()[0];
const notionUsers = $input.all();
const slackUserEmail = slackUser.json.email;

const notionUser = notionUsers.find(
  (user) => user.json.person && user.json.person.email === slackUserEmail
);

return notionUser ? [{ json: { notionId: notionUser.json.id } }] : [];
```

#### 示例 2：数据转换 <a id="example-2-data-transformation"></a>

想亲自尝试该示例，请下载示例工作流并导入 n8n：

[📎 示例工作流](https://docs.n8n.io/files/XWvQpSkLACM1thaCVlvy)


在 **Join items** 这个 Code 节点中输入这条提示词：

> 返回一行文本，列出所有用户名，用逗号分隔。每个用户名都用双引号包起来。

看看 AI 生成的代码。

你需要的就是下面这段 JavaScript：

```js
const items = $input.all();
const usernames = items.map((item) => `"${item.json.username}"`);
const result = usernames.join(", ");
return [{ json: { usernames: result } }];
```

#### 示例 3：汇总数据并生成 Slack 消息 <a id="example-3-summarize-data-and-create-a-slack-message"></a>

想亲自尝试该示例，请下载示例工作流并导入 n8n：

[📎 示例工作流](https://docs.n8n.io/files/7n9HxgAShumnsQBX91ly)


在 **Summarize** 这个 Code 节点中输入这条提示词：

> 为 Slack 生成一段 markdown 文本，统计已提交的 idea、feature 和 bug 的数量。提交类型保存在 property\_type 字段里，feature 对应属性 "Feature"，bug 对应属性 "Bug"，idea 对应属性 "Bug"。另外，在这条消息里按得票数列出前五名提交。链接的 markdown 用 "\<url|text>" 格式。

看看 AI 生成的代码。

你需要的就是下面这段 JavaScript：

```js
const submissions = $input.all();

// Count the number of ideas, features, and bugs
let ideaCount = 0;
let featureCount = 0;
let bugCount = 0;

submissions.forEach((submission) => {
  switch (submission.json.property_type[0]) {
    case "Idea":
      ideaCount++;
      break;
    case "Feature":
      featureCount++;
      break;
    case "Bug":
      bugCount++;
      break;
  }
});

// Sort submissions by votes and take the top 5
const topSubmissions = submissions
  .sort((a, b) => b.json.property_votes - a.json.property_votes)
  .slice(0, 5);

let topSubmissionText = "";
topSubmissions.forEach((submission) => {
  topSubmissionText += `<${submission.json.url}|${submission.json.name}> with ${submission.json.property_votes} votes\n`;
});

// Construct the Slack message
const slackMessage = `*Summary of Submissions*\n
Ideas: ${ideaCount}\n
Features: ${featureCount}\n
Bugs: ${bugCount}\n
Top 5 Submissions:\n
${topSubmissionText}`;

return [{ json: { slackMessage } }];
```

### 显式引用输入节点数据 <a id="reference-incoming-node-data-explicitly"></a>

如果你的输入数据包含嵌套字段，用点号表示法（dot notation）来引用它们可以帮助 AI 理解你想要哪些数据。

![在 Code 节点中用点号表示法引用嵌套数据的 AI 提示词，例如 personal\_info.first\_name](/img/Rpb24ucG5n-reference-data-dot-notation.png)

想亲自尝试该示例，请下载示例工作流并导入 n8n：

[📎 示例工作流](https://docs.n8n.io/files/J2sMmTTcyGQJfcHenEGg)


在第二个 Code 节点中输入这条提示词：

> "Mock data" 里的数据代表一份人员列表。对每个人员，返回一个新条目，包含 personal\_info.first\_name 和 work\_info.job\_title。

你需要的就是下面这段 JavaScript：

```js
const items = $input.all();
const newItems = items.map((item) => {
  const firstName = item.json.personal_info.first_name;
  const jobTitle = item.json.work_info.job_title;
  return {
    json: {
      firstName,
      jobTitle,
    },
  };
});
return newItems;
```

## 修正代码 <a id="fixing-the-code"></a>

AI 生成的代码可能无需任何修改就能直接用，但你也可能需要手动编辑。你需要了解 n8n 的[数据结构](/build/work-with-data/understand-n8ns-data-structure/)。n8n 的内置方法与变量也可能帮上忙。

### 相关资源 <a id="related-resources"></a>

* [n8n 中的代码](/build/code-in-n8n/)
* [使用 Code 节点](/build/code-in-n8n/using-the-code-node/)
* [使用内置捷径](/build/code-in-n8n/use-built-in-shortcuts/)
* [定义自定义变量](/build/code-in-n8n/define-custom-variables/)
* [Cookbook（代码手册）](/build/code-in-n8n/cookbook/)

Pluralsight 提供了一份关于[如何用 ChatGPT 写代码](https://www.pluralsight.com/blog/software-development/how-use-chatgpt-programming-coding)的简短指南，其中包含提示词示例。
