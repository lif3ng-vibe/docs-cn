---
title: "构建你的第一个智能体"
description: "在 n8n 中创建你的第一个智能体，并学习一些关键概念。"
---


在 n8n 中创建你的第一个智能体，并学习一些关键概念。

在这个快速开始教程中，你将构建 Weather Buddy——一个智能体（AI agent），它会回答关于欧洲城市今日天气的问题，并给出实用建议，比如要不要带伞。

:::note
**功能可用性**

智能体可用范围：

* **n8n Cloud：** 所有套餐
* **自托管：** 所有版本

自托管从 n8n 2.32.3 起支持智能体。
:::

:::note
**Preview 状态**

智能体目前处于 Preview（预览）阶段，未来版本可能会有变化。Preview 的含义参见[理解功能可用性](/administer/understand-feature-availability/#feature-maturity-preview-ga-deprecated-and-removed)。
:::

工作流每次运行都遵循相同的固定步骤。智能体则会读取每个请求并自行决定要做什么，比如查哪个城市、给出什么建议。这让智能体比工作流更灵活，但可预测性更低。

![Weather Buddy 在智能体聊天中回答关于在柏林是否要带伞的问题](/img/ZW50LnBuZw-build-your-first-agent.png)

当你向智能体提问时，会得到类似这样的回复：

```
You: Do I need my umbrella in Berlin?
Weather Buddy: Yes, take an umbrella. There's drizzle in Berlin today. It's 1.9°C and feels like 1.8°C, so wear a warm coat too.
```

你将使用 n8n Assistant 来构建它——它能把一段提示词变成一个可运行的智能体。然后你会在工作流中调用这个智能体，让它与你其他的自动化协同工作。

本指南是[构建你的第一个工作流](/build-your-first-workflow/)的续篇，但你不必先完成那一篇。如果你更愿意亲手构建智能体，文末的可选章节会带你在 Agent Builder 中完成同一个智能体。

你也可以跟着这个视频操作：

[▶ 嵌入视频 / 内容](https://youtu.be/BX8XrZW120s)

你不需要任何编程经验。天气数据来自 Mockingbird——n8n 为教程提供的示例数据服务，因此你得到的结果会和本指南类似。

## 开始之前

你需要一个 n8n 实例：

* **n8n Cloud**：[注册免费试用](https://go.n8n.io/7fbx9N)，或
* **自托管**：按照[托管 n8n](/deploy/host-n8n/)指南安装 n8n

要用 n8n Assistant 构建智能体，你还需要先设置好 n8n Assistant。自托管时，用你自己的 AI 提供商账户[设置 n8n Assistant](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/)。如果亲手构建智能体，则不需要 n8n Assistant。

无论用哪种方式构建，你的智能体都需要一个 AI 模型来回答问题。在 n8n Cloud 上，你可以使用 n8n 的[网关额度](/build/understand-workflows/use-gateway-credits/)。自托管时，请准备一个来自 OpenAI 或 Anthropic 等提供商的 API 密钥。

## 使用 n8n Assistant 构建智能体

:::note
你的智能体的回复可能与本指南中的不同，截图也可能不同。
:::

n8n Assistant 根据提示词构建智能体。你描述智能体应该做什么，逐步确认，最终得到一个可以测试、编辑并发布的智能体。

1. 登录你的 n8n 实例，在左侧菜单中选择**新对话**（New chat），与 n8n Assistant 交谈。

   ![左侧菜单中选中 New chat，n8n Assistant 聊天框已打开](/img/C0wMS5wbmc-build-your-first-agent-assistant-01.png)
2. 输入以下提示词（或口述），然后点击发送箭头：

   ```
   Build an agent called Weather Buddy that answers questions about today's weather in European cities:
   - Get the weather from https://mockingbird.n8n.io/v1/weather/<city>, using the city in the question
   - Answer in one or two sentences with practical advice, like whether to take an umbrella or wear shorts
   - If a city isn't supported, say so
   ```

   ![在 n8n Assistant 聊天框中输入 Weather Buddy 提示词](/img/C0wMi5wbmc-build-your-first-agent-assistant-02.png)

   <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p>Mockingbird 是一个示例 API，提供 40 个欧洲城市的天气数据。其他城市会返回错误，并列出支持的城市。</p></div>
3. 对 n8n Assistant 的每次授权请求，选择**始终允许**（Always allow）或**仅允许一次**（Allow once）来批准。在它构建智能体的过程中，你可以在聊天右侧看到进度。

   ![n8n Assistant 构建 Weather Buddy 时请求授权](/img/C0wMy5wbmc-build-your-first-agent-assistant-03.png)
4. 在 Weather Buddy 上选择 **Test agent**（测试智能体）。或者让 n8n Assistant 替你测试智能体。

   ![Weather Buddy 上的 Test agent 按钮，位于 n8n Assistant 聊天旁](/img/ZW50LnBuZw-build-your-first-agent-assistant-04-test-agent.png)

   输入 `Do I need my umbrella in Berlin?`。你应该会得到一句或两句话的回复，说明柏林今天的天气，并给出带伞建议。

   ![Weather Buddy 对带伞问题的回复](/img/C0wNC5wbmc-build-your-first-agent-assistant-04.png)
5. 输入 `Will I be okay wearing shorts in London today?`。你应该会得到基于伦敦今日气温的回答。

   ![Weather Buddy 对短裤问题的回复](/img/C0wNS5wbmc-build-your-first-agent-assistant-05.png)
6. 输入 `What about New York?`。Mockingbird 没有纽约的天气数据，所以 Weather Buddy 应该会说它无法回答。

   ![Weather Buddy 表示不支持纽约](/img/C0wNi5wbmc-build-your-first-agent-assistant-06.png)
7. 在顶栏选择 **Publish**（发布），然后在 **Publish agent**（发布智能体）对话框中选择 **Publish**。或者让 n8n Assistant 替你发布。发布之后，已发布的工作流、渠道和定时任务就能使用 Weather Buddy 了。

   ![Publish agent 对话框及其中的 Publish 按钮](/img/C0wNy5wbmc-build-your-first-agent-assistant-07.png)
8. 在左侧菜单中选择 **Personal**，然后选择 **Agents**（智能体）标签查看 Weather Buddy。

   ![Agents 标签中列出的 Weather Buddy，标记为已发布](/img/C0wOC5wbmc-build-your-first-agent-assistant-08.png)

## 你的智能体做了什么

在 Agent Builder 中打开 **Weather Buddy**，你会看到 n8n Assistant 设置好的三个部分：

| 组成部分          | 作用                                                                                                                                                                                                                                                                                                                                                                       |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Model**（模型） | [语言模型](/build/build-and-manage-agents/#choose-a-model)，读取每个问题，决定要做什么，并写出回复。                                                                                                                                                                                                                                               |
| **Instructions**（指令） | [指令](/build/build-and-manage-agents/#write-instructions)告诉智能体它的任务：用一两句话回答天气问题并给出实用建议，答不上来时如实说明。                                                                                                                                                                                                          |
| Weather tool（天气工具） | 一个[工具](/build/build-and-manage-agents/#add-tools)，从 Mockingbird 获取某个城市今天的天气。城市由智能体从问题中提取。n8n Assistant 也可能把它构建成一个供智能体调用的小工作流，而不是单个 HTTP 请求。如果是这样，你还会在 **Personal** 中看到 Weather Buddy 旁边多出那个工作流。 |

:::note
模型、指令和工具的名称由 n8n Assistant 自行决定，你的可能与表中不同。
:::

### 智能体与工作流的区别

工作流每次都按相同顺序运行相同步骤。[构建你的第一个工作流](/build-your-first-workflow/)里的天气工作流每天 8 点获取柏林天气，因为这是你告诉它的。它从不自己做任何决定。

Weather Buddy 没有固定步骤。你每次给它发消息，模型都会读取你的问题并决定要做什么：

* **查询哪个城市**：它从你的问题中找出城市，并传给天气工具。
* **是否需要调用工具**：像"我是不是也该带太阳镜？"这样的追问可能不需要重新查询。
* **天气对你意味着什么**：下雨意味着带伞，寒冷干燥的日子意味着穿外套。这两条规则都不是你写的。
* **出了问题怎么办**：当 Mockingbird 对纽约返回错误时，智能体会告诉你它无法回答，而不是编造天气。

如果你事先就知道步骤，就用工作流。如果请求每次都不同、需要自己摸索出步骤，就用智能体。两者配合得很好：[从工作流中使用你的智能体](#从工作流中使用你的智能体)展示了一个向 Weather Buddy 请求建议的工作流。想看两者的对比，可以观看[构建和管理智能体](/build/build-and-manage-agents/#video-how-agents-fit-with-workflows-and-ai)中的视频。

## 从工作流中使用你的智能体

工作流可以给你的智能体发消息，并在后续步骤中使用它们的回复。本章节中，你将构建一个工作流，询问你的新智能体 Weather Buddy 在柏林该穿什么。你可以用这样的工作流每天早上给自己发送这份建议。

**Message an Agent** 节点只会列出与工作流位于同一项目中的智能体，所以请在 Weather Buddy 所在的项目中创建这个工作流。

1. 在左侧菜单中选择 **Personal**，然后选择**创建工作流**（Create workflow）。这会打开画布。

   ![左侧菜单中的 Personal 和 Create workflow 按钮](/img/LTAxLnBuZw-build-your-first-agent-workflow-01.png)
2. 点击工作流名称，把它改成 `What to wear`。点击画布任意位置即可保存名称。
3. 选择**添加第一步**（Add first step），然后选择**定时**（On a schedule）。
4. 在 **Trigger at Hour**（触发小时）字段中选择 **8am**。工作流发布后，它每天 8 点运行。
5. 点击面板顶部的节点名称，把它改成 `Every day at 8 AM`。然后关闭节点详情视图。

   ![Every day at 8 AM 节点，Trigger at Hour 设为 8 AM](/img/LTA0LnBuZw-build-your-first-agent-workflow-04.png)
6. 点击触发器后面的 **+**，选择 **AI**，然后选择 **Message an Agent**。或者在 **Search nodes**（搜索节点）框中输入 `message an agent`，从结果中选择它。

   ![AI Nodes 列表顶部的 Message an Agent](/img/LTA1LnBuZw-build-your-first-agent-workflow-05.png)
7. 在 **Agent**（智能体）列表中选择 **Weather Buddy**。

   ![Agent 列表中选中的 Weather Buddy](/img/LTA2LnBuZw-build-your-first-agent-workflow-06.png)

   如果列表为空，说明工作流和智能体不在同一个项目里。把工作流移动到 Weather Buddy 所在的项目即可。
8. 在 **Message**（消息）字段中输入 `What should I wear in Berlin today?`。

   ![Message 字段中输入的问题](/img/LTA3LnBuZw-build-your-first-agent-workflow-07.png)
9. 点击 **Execute step**（执行步骤）。你应该能在输出面板的 `text` 字段中看到 Weather Buddy 的回复，比如建议穿一件保暖的外套。

   ![节点输出 text 字段中 Weather Buddy 的回复](/img/LTA4LnBuZw-build-your-first-agent-workflow-08.png)

你自己运行工作流时，它发消息给的是智能体的当前草稿。工作流发布后，每天 8 点的定时任务发消息给的是智能体的已发布版本，所以修改 Weather Buddy 之后要重新发布。

## 可选：亲手构建这个智能体

本章节不使用 n8n Assistant，直接在 Agent Builder 中手动搭建 Weather Buddy。

你最终会得到第二个智能体，具有同样的三个部分：模型、指令和天气工具。在 n8n Cloud 上，模型可以使用 n8n 的[网关额度](/build/understand-workflows/use-gateway-credits/)。自托管时，你需要一个来自 OpenAI 或 Anthropic 等提供商的 API 密钥。

### 1. 创建智能体

Agent Builder 是你设置和测试智能体的地方。你的每次修改都会被 n8n 实时保存到草稿中。

1. 在左侧菜单中选择 **Personal**，然后选择 **Agents**（智能体）标签。

   ![Personal 下的 Agents 标签](/img/LTAxLnBuZw-build-your-first-agent-optional-01-01.png)
2. 选择 **Create agent**（创建智能体）。n8n 会打开 Agent Builder，其中是一个空白草稿，左侧有一个聊天窗口。

   ![Agent Builder 中的空白智能体，左侧打开了聊天窗口](/img/LTAyLnBuZw-build-your-first-agent-optional-01-02.png)
3. 关闭左侧的聊天窗口。它和 n8n Assistant 一样根据提示词构建智能体，本章节用不到它。
4. 点击顶部的智能体名称（一开始类似 **Untitled 2**），把它改成 `Weather Buddy 2`。

### 2. 选择模型

第一个要回答的问题是：由哪个模型来思考？模型就是那个读取每条消息、决定调用哪些工具并写出回复的语言模型。不同提供商和模型在速度、成本以及遵循指令的能力上各有差异。

1. 打开 **Model**（模型）字段，选择一个提供商和模型。如果该提供商需要凭据，按提示创建一个。

   ![Model 字段中已选择提供商和模型](/img/LTAxLnBuZw-build-your-first-agent-optional-02-01.png)

### 3. 编写指令

接下来，告诉智能体它的任务是什么。指令就是智能体的系统提示词：它描述智能体的角色、应答方式，以及答不上来时该怎么做。

把以下指令粘贴到 **Instructions**（指令）字段中：

```
You're Weather Buddy. You answer questions about today's weather in European cities.
- Use the weather tool to get today's weather for the city in the question.
- Answer in one or two sentences with practical advice, like whether to take an umbrella or wear shorts.
- If the weather tool says a city isn't supported, say so.
```

![Instructions 字段中的 Weather Buddy 指令](/img/LTAxLnBuZw-build-your-first-agent-optional-03-01.png)

### 4. 添加天气工具

智能体已经知道自己的任务，但还看不到天气。工具是智能体可以执行的操作。在这里，工具负责从 Mockingbird 获取天气，城市则由智能体填入。

1. 在 Capabilities（能力）下选择 **Add tool**（添加工具），搜索 **HTTP Request**，然后选择它旁边的 **Set up**（设置）。

   ![工具选择器中的 HTTP Request](/img/LTAxLnBuZw-build-your-first-agent-optional-04-01.png)
2. 工具名称输入 `getWeather`，描述输入 `Gets today's weather for a European city`。智能体会读取描述来判断何时使用这个工具。
3. 在 **URL** 字段中输入 `https://mockingbird.n8n.io/v1/weather`。
4. 开启 **Send Query Parameters**（发送查询参数）。**Specify Query Parameters**（指定查询参数）保持为 **Using Fields Below**（使用下方字段）。
5. 在 **Query Parameters**（查询参数）下的 **Name**（名称）字段中输入 `city`。
6. 点击 **Value**（值）字段旁边的**由模型定义此参数**（Let the model define this parameter）图标。字段会显示 **Defined by agent**（由智能体定义），下方出现一个 **Description**（描述）字段。
7. 在 **Description**（描述）字段中输入 `City name in English, lowercase, for example paris`。智能体会读取描述来决定发送什么，因此它会发送 `munich` 而不是 `München`。

   ![city 查询参数，其值由智能体定义并附带描述](/img/LTA3LnBuZw-build-your-first-agent-optional-04-07.png)

   <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>"Defined by agent"（由智能体定义）是做什么的？</strong></p><p>它把这个值交给智能体来定。当 Weather Buddy 调用工具时，它会从问题中读出城市，并作为 <code>city</code> 查询参数发送给 Mockingbird。更多信息参见 <a href="/build/integrate-ai/ai-examples/use-ai-for-parameters/">Let AI specify tool parameters</a>（让 AI 指定工具参数）。</p></div>
8. 选择 **Save**（保存）。

### 5. 测试、定时并发布智能体

智能体已经完成。先测试，再给它一个定时任务让它每天早上查天气，然后发布它，让工作流、渠道和定时任务都能使用它。

1. 选择 **Test agent**（测试智能体）。n8n 会打开一个与你草稿智能体的聊天窗口，所以测试前不需要先发布。

   ![Agent Builder 旁边打开的测试聊天窗口](/img/LTAxLnBuZw-build-your-first-agent-optional-05-01.png)
2. 输入 `Do I need my umbrella in Berlin?`。你应该会得到一句或两句话的回复，说明柏林今天的天气。要确认智能体用到了工具，可以展开回复上方的工具调用并查找 `getWeather`，或者查看 **Sessions**（会话）标签。

   ![Weather Buddy 2 在测试聊天中回答带伞问题](/img/LTAyLnBuZw-build-your-first-agent-optional-05-02.png)
3. 在 **Triggers**（触发器）下选择 **Add schedule**（添加定时）。

   ![Agent Builder 中 Triggers 下的 Add schedule](/img/LTAzLnBuZw-build-your-first-agent-optional-schedule-03.png)
4. 在 **What to do**（要做什么）字段中输入 `What's the weather like in Berlin?`。把 **Schedule**（定时）设置为 **Daily**（每天）**8:00 AM**（按你所在时区），然后选择 **Save**（保存）。

   ![New schedule 对话框，设置为每天 8 点运行](/img/LTA0LnBuZw-build-your-first-agent-optional-schedule-04.png)
5. 在顶栏选择 **Publish**（发布）。只有发布智能体之后，定时任务才会运行。

   ![Agent Builder 顶栏中的 Publish 按钮](/img/LTAzLnBuZw-build-your-first-agent-optional-05-03.png)

要从工作流中给 Weather Buddy 2 发消息，请按照[从工作流中使用你的智能体](#从工作流中使用你的智能体)操作，并在 **Agent**（智能体）列表中选择 **Weather Buddy 2**。

## 下一步

* 在 Agent Builder 之外与 Weather Buddy 聊天：发布后，选择**新对话**（New chat），从 n8n Assistant 切换到 Weather Buddy。它的聊天窗口会打开，等待你的第一个问题。参见[构建和管理智能体](/build/build-and-manage-agents/)。
* 学习 n8n Academy 上的 [Introduction to Agents](https://go.n8n.io/zY4dbN) 课程。
* 在[工作流模板](https://n8n.io/workflows/)中探索更多示例。

## 相关资源

* [n8n 文档]()
* [选择 n8n 的使用方式](/choose-how-to-use-n8n/)
* [构建你的第一个工作流](/build-your-first-workflow/)
* [构建和管理智能体](/build/build-and-manage-agents/)
* [**Message an Agent** 节点](/integrations/builtin/core-nodes/n8n-nodes-base-messageanagent/)
* [使用 n8n Assistant](/build/ways-of-building-workflows/n8n-assistant/)
* [学习路径](/learning-paths/)
* [关键概念术语表](/key-concept-glossary/)
