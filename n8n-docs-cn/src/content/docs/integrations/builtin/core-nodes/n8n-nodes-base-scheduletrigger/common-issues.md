---
title: "常见问题"
---


这里是 n8n（工作流自动化平台）Schedule Trigger 节点的常见问题和疑问文档，包含问题描述和建议解决方案。

以下是 [Schedule Trigger 节点](/integrations/builtin/core-nodes/n8n-nodes-base-scheduletrigger/)的常见错误和问题，以及解决或排查步骤。

## 无效的 Cron 表达式 <a id="invalid-cron-expression"></a>

当你把 **Trigger Interval** 设置为 **Custom (Cron)** 而 n8n 无法解析你的 cron 表达式时，会出现此错误。这可能意味着 cron 表达式有误，或你使用了不兼容的语法。

排查时请检查以下内容：

* 你的 cron 表达式遵循 [cron 示例](/integrations/builtin/core-nodes/n8n-nodes-base-scheduletrigger/#custom-cron-interval)中使用的语法
* 你的 cron 表达式（去掉[秒列](/integrations/builtin/core-nodes/n8n-nodes-base-scheduletrigger/#why-there-are-six-asterisks-in-the-cron-expression)之后）能在 [crontab guru](https://crontab.guru/) 上通过校验

## 定时工作流在错误的时间运行 <a id="scheduled-workflows-run-at-the-wrong-time"></a>

如果 Schedule Trigger 节点在错误的时间运行，可能说明你需要调整 n8n 使用的时区。

### 全局调整时区 <a id="adjust-the-timezone-globally"></a>

如果你使用 [n8n Cloud](/deploy/use-n8n-cloud/)，请按照[设置 Cloud 实例时区](/deploy/use-n8n-cloud/configure-cloud/set-your-timezone/)页面上的说明操作，确保 n8n 与你的本地时间同步执行。

如果是[自托管](/deploy/host-n8n/)，请使用 [`GENERIC_TIMEZONE` 环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/timezone-and-localization/)设置全局时区。

### 为单个工作流调整时区 <a id="adjust-the-timezone-for-an-individual-workflow"></a>

为单个工作流设置时区：

1. 在画布上打开该工作流。
2. 选择右上角的 <img src="/img/50YWwucG5n-three-dots-horizontal.png" alt="Workflow menu icon" data-size="line"> **Workflow menu**。
3. 选择 **Settings**。
4. 更改 **Timezone** 设置。
5. 选择 **Save**。

### 变量未按预期工作 <a id="variables-not-working-as-expected"></a>

虽然定时触发器中可以使用变量，但变量的值只在工作流发布时求值。发布工作流后，你可以在设置中修改变量的值，但这不会改变工作流的运行频率。要绕过这一限制，你必须停止工作流，然后发布新版本的工作流，以应用更新后的变量值。

### 更改触发间隔 <a id="changing-the-trigger-interval"></a>

你可以随时更新定时触发器的间隔，但它只在工作流发布时才会更新。如果在工作流发布后更改触发间隔，更改要等你取消发布工作流并发布新版本后才会生效。

此外，定时从你发布工作流的时间开始计算。例如，如果你最初设置了每 1 小时一次、应在 12:00 执行的定时，随后把它改为每 2 小时一次，并在 11:30 发布了新版本的工作流，那么下次执行将是 13:30，即发布后 2 小时。
