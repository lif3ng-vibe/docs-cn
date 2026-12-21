---
title: 用量、速率限制与用量积分
description: 解读 Claude Code 订阅套餐的用量限制与速率限制，以及触达限额后的应对手段——限额重置、每月 API 积分与用量积分（Usage Credits）。
---

了解 Claude Code 的用量限制是如何运作的，以及触达限额之后如何继续工作。

<table width="100%">
<tr>
<td><a href="/">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="/!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## 概览

Claude Code 订阅套餐（Pro、Max、Ultra、Team）设有用量限制：一个每周限额，外加大多数套餐的五小时会话限额。Max 20x 已于 2026 年 10 月 30 日更名为 **Ultra**，Max 5x 现在就叫 **Max**。以下斜杠命令可以帮助你监控和管理用量：

| 命令 | 说明 | 可用范围 |
|------|------|----------|
| `/usage` | 查看套餐限额与速率限制状态 | 订阅套餐 |
| `/usage-credits` | 在触达限额时配置用量积分（Usage Credits，按量付费的溢出额度）；v2.1.144 中由 `/extra-usage` 更名而来，旧名称仍然可用 | 订阅套餐 |
| `/rate-limit-options` | 展示限额阻塞请求时的几条出路：等待后继续、添加用量积分，或升级套餐 | 订阅套餐 |
| `/cost` | 显示当前会话的 token 用量与花费 | API key 用户 |

触达限额时，按顺序检查三件事：免费的[**限额重置**](#限额重置免费补充)、用于 API 工作的[**每月 API 积分**](#每月-api-积分maxultrateam)，然后是**用量积分**。

🎬 两则技巧的 20 秒讲解视频：[weekly-limit-reset-tip.mp4](https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/video-studio/2026-11-11-weekly-limit-reset-tip/weekly-limit-reset-tip.mp4)

---

## `/usage`——查看你的限额

显示当前套餐的用量限制与速率限制状态。适合在触达限额之前查看剩余额度还有多少。在网页端，同样的视图位于 claude.ai 的 **Settings > Usage**。

---

## 限额重置——免费补充

Anthropic 会不时向符合资格的付费套餐赠送免费的**限额重置**。使用一次即可立即恢复用量，无需等到正常的重置日。

| 类型 | 恢复内容 |
|------|----------|
| 每周重置 | 整个每周限额，恢复到满额 |
| 五小时重置 | 五小时会话限额，恢复到满额 |
| Fable 限额重置 | 仅恢复你在 Fable 模型上消耗的每周用量（如果套餐含五小时窗口，则另附一个完整的五小时窗口） |

### 如何使用

1. 在 Claude 网页版、Claude Desktop 或移动端应用中打开 **Settings > Usage**。达到限额的提示消息上也会出现同一个按钮。
2. 在 **Limit resets** 下选择 **Reset for free** 并确认。

### 关键细节

| 细节 | 说明 |
|------|------|
| 在 Claude Code 中 | 终端与 IDE 里没有这个按钮，但限额在你的账户间共享，因此在网页端完成的重置同样能解除 Claude Code 的阻塞 |
| 时机 | 不需要先触达限额。你常规的每周重置日不会改变 |
| 撤销 | 使用之后无法撤销 |
| 过期 | 显示在 Settings > Usage 中。未使用的重置会失效，取消订阅或降级套餐则会被没收 |
| 套餐资格 | 仅限"符合资格的套餐"；Anthropic 未公布固定清单 |

### 迄今发放情况

限额重置是与产品发布或补偿（make-good）绑定的一次性发放，并非周期性福利：

| 日期 | 发放内容 | 发放对象 | 到期时间 |
|------|----------|----------|----------|
| 2026 年 11 月 9 日 | Fable 5.2 发布：Fable 限额重置 | Max、Ultra 及高级席位：按在网时长发放 1–3 个（不满 6 个月：1 个，6–12 个月：2 个，超过 12 个月：3 个）。Pro 与标准 Team 席位：1 个，外加一周的 Fable 访问权限。要求在 2026 年 11 月 9 日太平洋时间上午 10:00 之前已完成订阅付费 | 太平洋时间 2027 年 3 月 8 日 11:59 PM（Max、Ultra、高级席位）；2026 年 11 月 16 日（Pro、标准 Team） |
| 2026 年 11 月 10 日 | 一次覆盖所有模型与所有限额的完整重置，起因是"a few small issues that used more limits than intended"（几个小问题意外消耗了超出预期的限额） | 所有 Pro、Max、Ultra 与 Team 订阅者 | 太平洋时间 2026 年 12 月 10 日下午 2:00 |

---

## 每月 API 积分（Max、Ultra、Team）

Max、Ultra 与 Team 套餐包含一笔用于 **Claude Platform API** 的每月积分，与你聊天及 Claude Code 的用量相互独立。

| 套餐 | 每月 API 积分 |
|------|---------------|
| Max | $100 |
| Ultra | $200 |
| Team | 每个 Standard 席位 $20、每个 Premium 席位 $100，合并计算，上限 $500 |
| Free、Pro、Enterprise | 不符合资格 |

### 如何领取

1. 前往 **Settings > Billing**（Max、Ultra）或 **Organization settings > Billing**（Team Owner 或 Primary Owner）。
2. 在 **API credits** 中选择 **Link organization**，然后选择或创建一个 Claude Console 组织。

新订阅者需要在符合资格的套餐上满七天后才能领取。你只能关联一个 Console 组织，之后如需更改必须联系支持团队。

### 积分覆盖范围

| 覆盖 | 不覆盖 |
|------|--------|
| Claude API（Messages 与 Message Batches） | 终端、IDE、桌面端或网页版中的交互式 Claude Code |
| Console Playground | 触达套餐限额之后的用量积分 |
| Claude Managed Agents | Claude on Bedrock、Vertex AI 或 Foundry |
| Claude Agent SDK 与 `claude -p`，**仅限**使用来自所关联组织的 API key 时 | 用你的套餐登录的 `claude -p`（这部分消耗套餐限额） |

积分每个计费周期刷新，且**不会结转**：未用完的积分在周期结束时过期。它们会先于任何已购积分被消耗。实践中，当 Claude Code 触达限额时，这些积分让你能继续通过 API 或 Agent SDK 构建，但它们并不能解除 Claude Code 本身的限额。

---

## `/usage-credits`——限额之外继续工作

`/usage-credits` 命令（此前为 `/extra-usage`）用于配置**按量付费的溢出计费**，让你在触达套餐限额时 Claude Code 仍能继续工作，而不是直接被挡住。

### 工作原理

1. 你触达套餐限额（五小时会话窗口或每周限额；通过验证的 Ultra 账户没有五小时限额）
2. 如果用量积分已启用且余额可用，Claude Code 会无中断地继续运行
3. 溢出的 token 按**标准 API 费率**计费，与订阅费相互独立

### 设置方法

在 CLI 中运行 `/usage-credits`。它会在浏览器中打开用量积分的计费设置；当无法打开浏览器时（例如通过 SSH），则打印出 URL（Claude Code v2.1.205 及以上）。没有计费权限的 Team 与 Enterprise 成员则改为向管理员发送用量积分申请。在网页端，同样的设置位于 claude.ai 的 **Settings > Usage**：

1. 开启用量积分
2. 添加支付方式
3. 设置**每月消费上限**（或选择不设上限）
4. 可选：添加**预付金额**，并在余额低于阈值时自动充值

### 关键细节

| 细节 | 说明 |
|------|------|
| 每日核销上限 | $2,000/天 |
| 计费 | 与订阅分开，按标准 API 费率 |
| 限额窗口 | 所有套餐均为每周，另加五小时会话窗口（通过验证的 Ultra 账户除外） |
| 促销积分 | 先于已购积分使用 |

---

## `/cost`——会话支出（API 用户）

对于使用 API key 认证（而非订阅套餐）的用户，`/cost` 会显示：

- 当前会话的总成本
- API 耗时与实际墙钟时间
- token 用量明细
- 所做的代码改动

订阅套餐用户无需关注此命令。

---

## Fast Mode 与用量积分

Fast Mode（`/fast`）在当前模型支持快速模式时提供更快的输出，否则切换到 Opus。它与用量积分之间存在一层特殊的计费关系：

- Fast Mode 的用量**始终计入用量积分**，从第一个 token 开始
- 即使你的订阅套餐还有剩余用量，这条规则同样适用
- Fast Mode 不会消耗套餐自带的速率限额

这意味着要使用 `/fast`，你需要启用用量积分并存有余额。

---

## CLI 启动参数

两个启动参数与用量预算相关（仅限 API key 用户，print 模式）：

| 参数 | 说明 |
|------|------|
| `--max-budget-usd <AMOUNT>` | API 调用在停止前的最大美元金额 |
| `--max-turns <NUMBER>` | 限制 agentic 回合数 |

完整列表参见 [CLI 启动参数](/best-practice/claude-cli-startup-flags)。

---

## 参考来源

- [什么是限额重置？——Claude 帮助中心](https://support.claude.com/en/articles/17007452-what-is-a-limit-reset)
- [Claude Fable 5.2 发布优惠——Claude 帮助中心](https://support.claude.com/en/articles/17506494-claude-fable-5-2-launch-offers)
- [Max、Ultra 与 Team 套餐的每月 API 积分——Claude 帮助中心](https://support.claude.com/en/articles/17154008-monthly-api-credits-for-max-ultra-and-team-plans)
- [什么是 Ultra 套餐？——Claude 帮助中心](https://support.claude.com/en/articles/17728952-what-is-the-ultra-plan)
- [Claude 免费用量重置：谁能获得（引用 2026 年 11 月 10 日 @ClaudeDevs 帖子）——CellCog](https://cellcog.ai/blog/claude-free-usage-reset/)
- [付费 Claude 套餐的额外用量——Claude 帮助中心](https://support.claude.com/en/articles/12429409-extra-usage-for-paid-claude-plans)
- [用 Pro 或 Max 套餐使用 Claude Code——Claude 帮助中心](https://support.claude.com/en/articles/11145838-using-claude-code-with-your-pro-or-max-plan)
- [Claude Code CLI 参考](https://code.claude.com/docs/en/cli-reference)
