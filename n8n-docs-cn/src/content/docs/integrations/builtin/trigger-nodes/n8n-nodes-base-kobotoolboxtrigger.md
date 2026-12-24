---
title: "KoboToolbox Trigger"
---


了解如何在 n8n 中使用 KoboToolbox Trigger 节点。参考技术文档，把 KoboToolbox Trigger 节点集成到你的工作流中。

[KoboToolbox](https://www.kobotoolbox.org/) 是一款实地调查与数据采集工具，用于设计可在移动设备上离线填写的交互式表单。它既提供免费的云方案，也有自托管版本。

:::note
**凭据**

本节点的身份验证信息参见 [KoboToolbox 凭据文档](/integrations/builtin/credentials/kobotoolbox/)。
:::

:::note
**示例与模板**

帮助你上手的用法示例和模板，参见 n8n 的 [KoboToolbox Trigger 集成](https://n8n.io/integrations/kobotoolbox-trigger/) 页面。
:::

指定表单有新提交时，该节点会启动工作流。触发器节点会处理 hook 的创建/删除，因此你不需要在 KoboToolbox 中做任何设置。

它的行为与 [KoboToolbox](/integrations/builtin/app-nodes/n8n-nodes-base-kobotoolbox/) 节点的 Get Submission 操作一致，同样支持那些重新格式化选项。

