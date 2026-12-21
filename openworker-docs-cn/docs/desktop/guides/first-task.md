# 创建你的第一份会议简报

把三段简短的会议记录变成一份可以审阅、保存和持续完善的简报。

你会让 OpenWorker 从中找出决策、待解问题和后续步骤，然后把结果保存为 `brief.md`。这个任务只用到本地文件和你选择的模型，不需要连接 Slack、电子邮件或任何其他服务。

## 设置你的模型

下载并打开适用于 [macOS](https://download.openworker.com/mac) 或 [Windows](https://download.openworker.com/windows) 的 OpenWorker。

在初始设置中选择一个模型提供商并完成连接。如果你已经打开过应用，请前往 **设置 → 模型与密钥**（Settings → Models & Keys）。你可以使用自己的云提供商密钥，也可以使用本地模型服务器（例如 Ollama）。在本练习中，本地模型需要支持工具调用。

在消息输入框（composer）中选择一个已连接的模型。就本任务而言，你可以跳过其他应用的连接，也不必登录 OpenWorker 账户。

## 打开示例文件夹

[下载示例会议记录](../samples/meeting-notes.zip)并在电脑上解压 ZIP。请把三个 Markdown 文件放在同一个 `meeting-notes` 文件夹中。这些是为本指南虚构的会议记录。

| 文件 | 内容 |
|---|---|
| `01-kickoff.md` | 发布目标、范围与初步决策 |
| `02-design-review.md` | 设计反馈、一个无障碍问题及其负责人 |
| `03-launch-check.md` | 就绪检查、一个待解问题与后续步骤 |

用默认的 **OpenWorker** 协作者（coworker）开始一个 **新建会话**（New session）。在开始视图中，选择 **分析目录中的文件**（Analyze the files in a directory），然后选中你解压出的 `meeting-notes` 文件夹。启用 **允许写入（读写）**（Allow writing (read-write)），并点击 **添加**（Add），这样 OpenWorker 才能把简报保存到该文件夹。

这个快捷方式可能会预填一条建议消息。请把它替换为下文的请求。发送之前，在输入框的模式菜单中选择 **请求审批**（Ask for approval）。

<details>
<summary>已经在会话中，或者看不到这个快捷方式？</summary>

打开该会话的 **访问权限**（Access）部分，选择 **授予文件夹访问权限…**（Give access to a folder…），选中 `meeting-notes`，启用 **允许写入（读写）**，然后点击 **添加**。回到输入框，选择 **请求审批**。

请在本练习中使用这个示例文件夹，这样智能体既能拿到所需的上下文，又不会接触到无关的文档。

</details>

## 请求生成简报

粘贴以下请求并发送：

```text
Read the three meeting notes in the meeting-notes folder I shared.

Create a concise brief with:
- the launch goal and decisions made;
- open questions and risks;
- next steps, with an owner and due date when the notes provide one.

Say when an owner or date is missing. Include the source filename for
each decision and next step so I can check it.

Save the result as brief.md in that same meeting-notes folder. Leave
the original notes unchanged. Ask before writing the brief, and do not
send it anywhere or connect to any other service.
```

这条请求的有效之处在于 **预期结果**、**原始材料**、**保存位置** 和 **边界条件**。在自己的任务中，也可以沿用同样的模式。

## 复核建议执行的操作

在 OpenWorker 读取会议记录时，留意工具活动的进展。读取操作可能不需要审批卡片。如果它提出问题，请在对话中回答。

当写入或命令需要审批时，先看清它要做什么。就本任务而言，预期改动是在你解压出的 `meeting-notes` 文件夹中新建 `brief.md`。如果操作的路径和内容与你的请求一致，就批准它。如果它提出的是无关改动，请拒绝，并说明应该改成什么。

如果没有出现审批卡片，请检查当前模式和已保存的权限。在提示词中要求审批只是表达你的偏好；实际如何复核操作，由应用的模式与权限规则决定。

## 检查生成的文件

用 Finder 或文件资源管理器打开 `meeting-notes` 文件夹中的 `brief.md`。Markdown 文件可以用文本编辑器阅读。聊天里一句“已保存”并不能代替你亲自检查文件。

简报应当包含示例记录中的这些细节：

- 首次发布是 **只读预览**（read-only preview），编辑工作暂缓。
- **Priya** 负责键盘导航修复，截止时间为 **周四**。
- **Sam** 负责冒烟测试，截止时间为 **周五**。
- 支持交接仍缺一位负责人，发布日期也尚未确定。

核对来源文件名，并确认原始记录未被改动。措辞与格式会随你使用的模型而有所不同。

## 在同一个会话中继续完善

接着发送一条后续请求：

```text
Make the brief easier to scan. Put the next steps in a table, and mark
anything without an owner or due date as “Needs a decision”. Update
only brief.md in the meeting-notes folder, and ask before changing it.
```

复核建议的修改，然后重新打开文件。会话会保留之前的对话内容，因此你无需重复完整请求，就能继续完善这项工作。

<details>
<summary>如果任务卡住了</summary>

- **无法发送消息**：请检查是否已连接提供商，并已选定模型。
- **读不到会议记录**：请检查 ZIP 是否已解压，以及解压出的文件夹是否出现在会话的访问权限部分。
- **写入被拒绝**：请检查该文件夹是否具有读写权限，模式是否为 **请求审批**（Ask for approval）而非 **讨论**（Discuss）或 **规划**（Plan）。
- **回复只出现在聊天中**：请让 OpenWorker 把 `brief.md` 保存到共享的 `meeting-notes` 文件夹，然后留意审批请求。
- **本地模型能描述工具却不使用它们**：请改用支持工具调用的模型，并检查其服务器配置。

报告问题时，请附上操作系统、应用版本、模型/提供商以及脱敏后的报错信息。切勿包含 API 密钥或会议记录中的私密内容。

</details>
