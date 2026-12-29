---
title: "构建你的第一个工作流"
description: "在 n8n 中创建你的第一个工作流，并学习一些关键概念。"
---


在 n8n 中创建你的第一个工作流，并学习一些关键概念。

在这个快速开始教程中，你将构建一个工作流：每天早上获取柏林的天气，并把它转换成一份人人都能一眼看懂的简短报告。工作流会把每份报告保存到一个数据表中，随时间积累出一份天气日志。

![每天 8 点的定时触发器，连接到 Get Berlin weather、Add weather report 和 Save weather log](/img/bG93LnBuZw-build-your-first-workflow.png)

运行时，你的工作流会生成如下报告：

```
The temperature in Berlin is 6.8 degrees C and it's currently cloudy.
```

你将使用 n8n Assistant 来构建它——它能把一段提示词变成一个可运行的工作流，整个过程不到五分钟。如果你更愿意逐个节点手动搭建，文末的可选章节会带你手动完成同一个工作流。

你也可以跟着这个视频操作：

[▶ 嵌入视频 / 内容](https://www.youtube.com/embed/0BzaIm7Fwyo)

除了 n8n 本身，你不需要任何编程经验。天气数据来自 Mockingbird——n8n 为教程提供的示例数据服务，因此你得到的结果会和本指南类似。

## 开始之前

你需要一个 n8n 实例。二选一：

* **n8n Cloud**：[注册免费试用](https://go.n8n.io/ekXKXJ)，或
* **自托管**：按照[托管 n8n](/deploy/host-n8n/)指南操作，然后用你自己的 AI 提供商账户[设置 n8n Assistant](/deploy/host-n8n/configure-n8n/set-up-n8n-assistant/)

## 使用 n8n Assistant 构建工作流

:::note
**功能可用性**

n8n Assistant 可用于：

* **n8n Cloud**： Starter、Pro
* **自托管**： Community、Registered Community、Business、Enterprise
  :::

n8n Assistant 的企业级就绪程度有限。它支持哪些企业版能力，参见 [n8n Assistant](/build/ways-of-building-workflows/n8n-assistant/)。

:::note
你的结果可能与本指南中的截图有所不同。
:::

n8n Assistant 根据提示词构建工作流。你描述自己想要什么，逐步确认，最终得到一个可以打开、编辑并发布的工作流。

1. 登录你的 n8n 实例，在左侧菜单中选择**新对话**（New chat），与 n8n Assistant 交谈。

   ![左侧菜单中选中 New chat，n8n Assistant 聊天框已打开](/img/C0wMS5wbmc-build-your-first-workflow-assistant-01.png)
2. 输入以下提示词（或口述），然后点击发送箭头：

   ```
   Build a workflow called Weather Log that runs every day at 8 AM:
   - Get the weather for Berlin from https://mockingbird.n8n.io/v1/weather/berlin
   - Add a report field that contains the city, temperature, and conditions e.g. The temperature in Berlin is 10°C. It's currently overcast.
   - Save the report to a new data table
   ```

   ![在 n8n Assistant 聊天框中输入天气工作流提示词](/img/C0wMi5wbmc-build-your-first-workflow-assistant-02.png)

   <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p>Mockingbird 是一个示例 API，提供约 40 个欧洲城市的天气数据。其他城市会返回错误。</p></div>
3. 对 n8n Assistant 的每次授权请求，都选择**仅允许一次**（Allow once）来批准。在它构建工作流的过程中，你可以在聊天右侧的画布上看到进度。

   ![n8n Assistant 请求用户授权](/img/C0wMy5wbmc-build-your-first-workflow-assistant-03.png)
4. 如果 n8n Assistant 提示执行，请批准该执行。否则，让 n8n Assistant 为你运行一次测试。

   ![n8n Assistant 请求运行实测，画布上显示已完成的工作流](/img/C0wNC5wbmc-build-your-first-workflow-assistant-04.png)
5. 如果 n8n Assistant 提示，请选择**发布并启用定时**（Publish and enable the schedule）——因为只有发布之后，工作流才会每天 8 点自动运行。否则，让 n8n Assistant 替你发布。

   ![用户请求 assistant 发布工作流](/img/C0wNS5wbmc-build-your-first-workflow-assistant-05.png)
6. 选择右侧面板顶部的 `weather log` 数据表，检查工作流是否按预期运行。否则，让 n8n Assistant 为你展示该数据表。

   ![右侧面板顶部选中 weather log 标签](/img/C0wNi5wbmc-build-your-first-workflow-assistant-06.png)
7. 在左侧菜单中选择 **Personal**（个人项目）查看该工作流。n8n Assistant 会把所有工作流保存在 **Personal** 下。

   ![weather log 列在 Personal 下方，标记为已发布](/img/C0wNy5wbmc-build-your-first-workflow-assistant-07.png)

## 你的工作流做了什么

在画布上打开 **weather log**，你会看到四个[节点](/build/understand-workflows/workflow-components/work-with-nodes/)，每个节点只做一件事，并把结果传给下一个：

| 节点                   | 作用                                                                                                                                                                                                                                                                                            |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Every day at 8 AM**  | 一个 [Schedule Trigger](/integrations/builtin/core-nodes/n8n-nodes-base-scheduletrigger/)（定时触发器）节点，每天 8 点启动工作流。                                                                                                                                         |
| **Get Berlin weather** | 一个 [HTTP Request](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/) 节点，从 Mockingbird API 获取天气。                                                                                                                                    |
| **Add weather report** | 一个 [Edit Fields (Set)](/integrations/builtin/core-nodes/n8n-nodes-base-set/)（编辑字段）节点，用于生成 `report` 文本，并通过[表达式](/build/work-with-data/transform-data/expressions-for-data-transformation/)引入实时天气数值。 |
| **Save weather log**   | 一个 [Data table](/integrations/builtin/core-nodes/n8n-nodes-base-datatable/)（数据表）节点，把报告作为新行插入表中。                                                                                                                                         |

:::note
节点名称由 n8n Assistant 自行决定，你的名称可能与上面不同。
:::

## 可选：亲手构建这个工作流

本章节不使用 n8n Assistant，逐个节点手动搭建 weather log 工作流。

你最终会得到第二个工作流，由同样四个节点构成：**Every day at 8 AM**、**Get Berlin weather**、**Add weather report** 和 **Save weather log**。过程中你还会创建一个新的数据表。

### 1. 创建工作流

1. 在左侧菜单中选择 **Personal**，然后选择**创建工作流**（Create workflow）。这会打开画布——你将在这里搭建工作流，本章节的大部分内容也都发生在这里。

   ![左侧菜单中的 Personal 和创建工作流按钮](/img/LTAxLnBuZw-build-your-first-workflow-optional-01-01.png)
2. 点击工作流名称，把它改成 `Weather Log 2`（或者更有创意的名字）。点击画布任意位置即可保存名称。

### 2. 让它每天 8 点运行

你将使用：**Schedule Trigger**

搭建工作流时，第一个要回答的问题是：这个工作流应该如何启动？按定时启动，比如每天 8 点？用户提交表单时？还是 Telegram 这类应用发来消息时？

在本例中，你将把它设置为每天 8 点运行。搭建过程中，你会自己运行工作流来测试。最后发布之后，定时器就会替你运行它：

1. 选择**添加第一步**（Add first step），然后选择**定时**（On a schedule）。

   ![On a schedule 选项](/img/LTAxLnBuZw-build-your-first-workflow-optional-02-01.png)
2. 在节点详情视图的 **Trigger at Hour**（触发小时）字段中选择 `8am`。点击右上角的关闭按钮关闭窗口。

   ![Trigger at Hour 设为 8 AM](/img/LTAyLnBuZw-build-your-first-workflow-optional-02-02.png)
3. 选中 **Schedule Trigger** 节点，按空格键打开重命名对话框，把它重命名为 `Every day at 8 AM`。

   ![重命名后的 Schedule Trigger](/img/LTAzLnBuZw-build-your-first-workflow-optional-02-03.png)

### 3. 获取柏林的天气

你将使用：**HTTP Request**

触发器就位了，接下来获取天气。**HTTP Request** 节点向一个网址（称为端点，endpoint）发送请求，并返回该地址提供的数据。以这种方式共享数据的服务就是 API。

1. 点击触发器后面的 **+**，在 **Search nodes**（搜索节点）框中输入 `http`，然后选择 **HTTP Request**。

   ![搜索结果中的 HTTP Request](/img/LTAxLnBuZw-build-your-first-workflow-optional-03-01.png)
2. 把 `https://mockingbird.n8n.io/v1/weather/berlin` 粘贴到节点详情视图的 **URL** 字段中。

   ![URL 字段中的 Mockingbird URL](/img/LTAyLnBuZw-build-your-first-workflow-optional-03-02.png)

   <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p>Mockingbird 是一个示例 API，提供约 40 个欧洲城市的天气数据。其他城市会返回错误。</p></div>
3. 点击 **Execute step**（执行步骤）。你应该能在输出中看到柏林的天气，包括下一步会用到的 `city`、`temp_c` 和 `condition` 字段。

   ![柏林天气输出](/img/LTAzLnBuZw-build-your-first-workflow-optional-03-03.png)
4. 把节点重命名为 `Get Berlin weather`。

### 4. 把天气变成报告

你将使用：**Edit Fields (Set)**

接下来，你将把天气数据转换成一份人人都能一眼看懂的简短报告。

1. 点击 **Get Berlin weather** 后面的 **+**，选择 **Data transformation**（数据转换）分类，然后选择 **Edit Fields (Set)**。

   ![Data transformation 分类下的 Edit Fields (Set)](/img/LTAxLnBuZw-build-your-first-workflow-optional-04-01.png)
2. 在节点详情视图中间点击 **Add Field**（添加字段）。在 **Name**（名称）中输入 `report`。

   ![Add Field 按钮](/img/LTAxLnBuZw-build-your-first-workflow-optional-04-02-01.png)

   ![名为 report 的字段](/img/LTAyLnBuZw-build-your-first-workflow-optional-04-02-02.png)
3. 在 **Value**（值）中输入 `The temperature in`，然后从左侧输入面板把 `city` 拖进来。放入字段后，n8n 会把 **Value** 切换到 **Expression**（表达式）模式，你会看到：

   ```
   The temperature in {{ $json.city }}
   ```

   ![把 city 拖入 Value 字段](/img/LTAzLnBuZw-build-your-first-workflow-optional-04-03.png)

   <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>什么是表达式？</strong></p><p><code>{{ $json.city }}</code> 是一个占位符，称为表达式。工作流运行时，n8n 会把它替换成真实值。输入面板显示的是 <strong>Get Berlin weather</strong> 的输出，也就是这个节点的输入。你只需把字段拖进来而不用手动输入，字段下方的预览会显示最终的句子。更多信息参见 <a href="/build/work-with-data/expressions-versus-data-nodes/#expressions">Expressions</a>（表达式）。</p></div>
4. 把 `temp_c` 拖进来，并更新文字为：

   ```
   The temperature in {{ $json.city }} is {{ $json.temp_c }}°C.
   ```

   ![包含城市和气温的 Value](/img/LTAxLnBuZw-build-your-first-workflow-optional-04-04-01.png)

   在末尾加上 `It's currently`，再把 `condition` 拖进来：

   ```
   The temperature in {{ $json.city }} is {{ $json.temp_c }}°C. It's currently {{ $json.condition }}.
   ```

   ![包含城市、气温和天气状况的 Value](/img/LTAyLnBuZw-build-your-first-workflow-optional-04-04-02.png)
5. 把节点重命名为 `Add weather report`，然后点击 **Execute step**。

### 5. 保存数据

你将使用：**Data table**

数据已经获取并格式化好了，现在该存储它了。这个过程中你还会创建一个数据表。

1. 在 **Add weather report** 之后添加一个 **Data table** 节点，并选择 **Insert row**（插入行）作为操作。

   ![Insert row 操作](/img/LTAxLnBuZw-build-your-first-workflow-optional-05-01.png)
2. 打开节点，在 **Data table** 下拉框中选择**创建新数据表**（Create new data table）：

   ![创建新数据表](/img/LTAyLnBuZw-build-your-first-workflow-optional-05-02.png)

   会打开一个新的浏览器标签页。
3. 输入 `weather log 2` 作为数据表名称（或者起个有创意的名字！），然后点击 **Create**（创建）：

   ![为新数据表命名](/img/LTAzLnBuZw-build-your-first-workflow-optional-05-03.png)
4. 点击右上角的 **Add Column**（添加列），输入 `report`，再次点击 **Add Column**。来自 `Add weather report` 节点的数据将保存到这一列。

   ![给新数据表添加列](/img/LTA0LnBuZw-build-your-first-workflow-optional-05-04.png)

   回到工作流标签页。
5. 在 **Data table** 列表中选择刚创建的数据表，并把 **Mapping Column Mode**（列映射模式）改为 **Map Automatically**（自动映射）。**Add weather report** 的 `report` 字段与数据表中的列同名，所以 n8n 会自动帮你映射。

   ![选中数据表并设置为 Map Automatically 的 Data table 节点](/img/LTA1LnBuZw-build-your-first-workflow-optional-05-05.png)
6. 把节点重命名为 `Save weather log`。

### 6. 测试并发布工作流

工作流已经完成。先测试，然后发布，让它每天 8 点运行。

1. 点击画布下方的 **Execute**（执行）进行测试。你应该会看到四个节点上都出现绿色对勾：

   ![执行成功的工作流运行](/img/LTAxLnBuZw-build-your-first-workflow-optional-06-01.png)
2. 前往 **Personal** > **Data tables**（数据表）查看新行。
3. 在画布顶栏点击 **Publish**（发布），按提示发布工作流。

   ![发布工作流](/img/LTAzLnBuZw-build-your-first-workflow-optional-06-03.png)

## 下一步

* 学习 [n8n Academy 课程](https://go.n8n.io/gfzWgF)。
* 在[工作流模板](https://n8n.io/workflows/)中探索更多示例。

## 相关资源

* [n8n 文档]()
* [选择 n8n 的使用方式](/choose-how-to-use-n8n/)
* [构建你的第一个智能体](/build-your-first-agent/)
* [使用 n8n Assistant](/build/ways-of-building-workflows/n8n-assistant/)
* [学习路径](/learning-paths/)
* [关键概念术语表](/key-concept-glossary/)
