---
title: 潜在技能
description: 查找人们在 Agent 会话中反复执行的工作流，查看其背后的追踪记录，并下载一个团队可复用的技能。
---

import {ReportScreenshot as LensScreenshot} from '@site/src/components/LensReports';

# 潜在技能

{/* keep-version-note: Lens ships independently of the LiteLLM gateway. */}

当销售和客户成功团队都在为一次客户通话做准备时，他们的 Agent 可能会各自花费 token 去查找同样的未结工单和使用报告。Lens 会在多个会话之间寻找重复出现的指令，并起草一份 `SKILL.md`，让下一个人可以直接复用这些步骤。

## 查找并审阅技能

在 Internal 视图中打开 **Potential Skills** 并选择一个日期（UTC）。Lens 会查看之前七天的追踪记录。如果你有整个组织层面的使用数据权限，可以选择 **Everyone** 跨团队查看，也可以把搜索范围缩小到某个团队或某个人。

在 **Supporting traces** 下方，选择 **View trace** 可以阅读原始请求。打开 **Preview SKILL.md**，确认建议的步骤与人们实际提出的需求相符。30 天估算展示了如果加载该技能能替代每次重复解释，token 用量会如何变化。

<LensScreenshot src="/img/lens/potential-skills-demo.png" alt="Lens 建议生成“准备客户通话简报”。支撑追踪先要求列出未结阻塞项，再要求七天用量。" caption="示例数据。Lens 在三个团队的 12 条追踪记录中发现了通话准备工作流。" maxWidth="min(94%, 960px)" />

如果该标签页被锁定，工作区管理员可以打开 **Overview** 并选择 **Set up models**。如果 Lens 显示 **No skill suggested for this day**，请换一个日期或受众再试。

## 使用技能

选择 **Download SKILL.md**。对于 Codex，请将该文件保存到仓库的 `.agents/skills/` 目录下，文件夹名称与文件中的 `name` 字段保持一致。上面的示例应放在 `.agents/skills/customer-call-prep/SKILL.md`。

在该仓库中打开一个新的 Codex 会话，输入 `$` 来选择该技能。提问“为我下一次客户通话准备一份简报”，并检查简报是否在使用数据之前列出了未结阻塞项。[Codex 技能指南](https://developers.openai.com/codex/skills/)
