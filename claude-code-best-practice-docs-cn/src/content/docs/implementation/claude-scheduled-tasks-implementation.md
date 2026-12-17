---
title: 定时任务实现示例
description: /loop 技能可按 cron 间隔调度周期性任务；本页以 /loop 1m "tell current time" 为例演示任务的安排、触发与取消。
---

![最后更新](https://img.shields.io/badge/Last_Updated-Mar_10%2C_2026-white?style=flat&labelColor=555)

<table width="100%">
<tr>
<td><a href="/">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="/!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

<a href="#loop-演示"><img src="/!/tags/implemented-hd.svg" alt="已实现"></a>

`/loop` 技能用于按 cron 间隔调度周期性任务。下面是 `/loop 1m "tell current time"` 的演示——一个每分钟触发一次的简单周期性任务。

---

## Loop 演示

### 1. 安排任务

<p align="center">
  <img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/implementation/assets/impl-loop-1.png" alt="/loop 1m tell current time——安排任务与 cron 设置" width="100%">
</p>

`/loop 1m "tell current time"` 会解析间隔（`1m` → 每 1 分钟），创建一个 cron 任务，并确认调度安排。要点如下：

- cron 的最小粒度是 **1 分钟**——`1m` 映射到 `*/1 * * * *`
- 周期性任务会在 **3 天后自动过期**
- 任务是**会话级**（session-scoped）的——仅存在于内存中，Claude 退出时即停止
- 随时可用 `cron cancel <job-id>` 取消

---

### 2. Loop 实战

<p align="center">
  <img src="https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/implementation/assets/impl-loop-2.png" alt="每分钟触发一次的周期性任务" width="100%">
</p>

该任务每分钟触发一次，执行 `date` 并报告当前时间。每次迭代都会异步触发 **UserPromptSubmit** 和 **Stop** 钩子（hooks）——本仓库各处用于声音通知的正是同一套钩子系统。

---

## ![使用方法](/!/tags/how-to-use.svg)

```bash
$ claude
> /loop 1m "tell current time"
> /loop 5m /simplify
> /loop 10m "check deploy status"
```

---

## ![实现方法](/!/tags/how-to-implement.svg)

`/loop` 是 Claude Code 的内置技能——无需任何设置。它在底层使用 cron 工具（`CronCreate`、`CronList`、`CronDelete`）来管理周期性调度。
