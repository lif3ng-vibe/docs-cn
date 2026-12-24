---
title: "配置工作流设置"
description: "管理单个工作流的设置。"
---


管理单个工作流的设置。

你可以通过工作流设置为单个工作流自定义其行为。

## 访问工作流设置 <a id="access-workflow-settings"></a>

打开设置的方法：

1. 打开你的工作流。
2. 选择右上角的 **Workflow menu** <img src="/img/50YWwucG5n-three-dots-horizontal.png" alt="工作流菜单图标" data-size="line">。
3. 选择 **Settings**。n8n 会打开 **Workflow settings** 弹窗。

## 可用设置 <a id="available-settings"></a>

可用设置如下：

### Execution order <a id="execution-order"></a>

为多分支工作流选择执行顺序：

**v1**（推荐）依次执行每个分支，完成一个分支后再开始下一个。n8n 依据分支在画布[^1]上的位置排序，从最上方到最下方。如果两个分支处于同一高度，则最左边的分支先执行。

**v0**（旧版）先执行每个分支的第一个节点，再执行每个分支的第二个节点，依此类推。

### Error Workflow（出错时通知用） <a id="error-workflow-to-notify-when-this-one-errors"></a>

选择一个工作流，在当前工作流失败时触发。更多细节参见[错误工作流](/build/flow-logic/handle-errors-gracefully/)。

### This workflow can be called by <a id="this-workflow-can-be-called-by"></a>

选择哪些其他工作流可以调用本工作流。

### Timezone <a id="timezone"></a>

为本工作流设置时区。时区设置对 Schedule Trigger 节点非常重要。

你可以设置 n8n 实例的时区，以此配置工作流使用的默认时区：

* [设置 n8n Cloud 实例的时区](/deploy/use-n8n-cloud/configure-cloud/set-your-timezone/)
* [为自托管实例配置时区](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/timezone-and-localization/)

如果你既没有配置工作流时区，也没有配置实例时区，n8n 默认使用 EDT（纽约）时区。

### Save failed production executions <a id="save-failed-production-executions"></a>

是否为已发布的工作流保存失败的执行。

### Save successful production executions <a id="save-successful-production-executions"></a>

是否为已发布的工作流保存成功的执行。

### Save manual executions <a id="save-manual-executions"></a>

是否保存用户在编辑器中手动启动的工作流执行。

### Save execution progress <a id="save-execution-progress"></a>

是否为每个节点保存执行数据。

如果设为 **Save**，工作流出错时会从停止的位置继续执行。这可能会增加延迟。

### Timeout Workflow <a id="timeout-workflow"></a>

是否在一定时间过后取消当前的工作流执行。

启用后会出现 **Timeout After** 选项。在这里可以设置工作流超时的时间（时、分、秒）。对于 n8n Cloud 用户，n8n 会按套餐强制一个可用的最大超时时间。

### Redact production execution data <a id="redact-production-execution-data"></a>

控制 n8n 是否对生产（非手动触发）执行的执行数据进行脱敏。设为 **Redact** 时，n8n 会隐藏每个节点的输入与输出数据，并用脱敏标识替代。

### Redact manual execution data <a id="redact-manual-execution-data"></a>

控制 n8n 是否对手动触发的执行的执行数据进行脱敏。设为 **Redact** 时，n8n 会隐藏每个节点的输入与输出数据，并用脱敏标识替代。

如果你的实例管理员[在实例层面强制开启数据脱敏](/deploy/host-n8n/configure-n8n/security/redact-execution-data/#instance-level-enforcement)，n8n 会把强制范围内的设置锁定为 **Redact**，你无法在这里关闭它们。

脱敏策略、数据查看以及权限要求的详情请参阅[执行数据脱敏](/deploy/host-n8n/configure-n8n/security/redact-execution-data/)。

### Estimated time saved <a id="estimated-time-saved"></a>

对每次执行该工作流所节省分钟数的估算。

设置此项后，n8n 便能计算出[洞察](/administer/observe-and-log/track-usage-with-insights/)中的节省时间。

### Custom span attributes <a id="custom-span-attributes"></a>

为工作流的 OpenTelemetry span 添加自定义键值属性。详情请参阅 [Custom span attributes](/img/cmlidXRlcw-add-custom-span-attributes.png)。

## 相关资源

* [管理工作流](/build/manage-workflows/)
* [为工作流打标签](/build/manage-workflows/tag-workflows/)
* [收藏条目](/build/manage-workflows/favorite-items/)
* [查看变更历史](/build/manage-workflows/view-change-history/)
* [评审工作流](/build/manage-workflows/workflow-reviews/)
* [导出与导入](/build/manage-workflows/export-and-import/)
* [n8n 包](/build/manage-workflows/n8n-packages/)
* [与他人共享](/build/manage-workflows/share-with-others/)

[^1]: 画布是 n8n 编辑器 UI 中构建工作流的主界面。你在画布上添加并连接节点来组成工作流。

