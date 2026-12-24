---
title: "使用环境变量"
description: "自托管 n8n 的配置环境变量概览。"
---


自托管 n8n 的配置环境变量概览。

本节列出自托管 n8n 时可用于修改 n8n 配置设置的环境变量。

:::note
**基于文件的配置**

你可以为 n8n 提供[配置文件](/deploy/host-n8n/configure-n8n/basic-configuration/)。也可以在某些变量名后追加 `_FILE`，把它们的配置放到单独的文件里。
:::

## 本节内容

* [询问 n8n AI](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/ai-assistant/)：n8n 内置 AI 帮助助手的相关变量。
* [应用](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/apps/)：应用域名、速率限制、构建和存储的相关变量。
* [二进制数据](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/binary-data/)：存储和处理二进制数据的相关变量。
* [凭据](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/credentials/)：凭据覆盖与加密的相关变量。
* [数据库](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/database/)：数据库连接与配置的相关变量。
* [部署](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/deployment/)：实例标识、加密和公共 API 的相关变量。
* [端点](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/endpoints/)：自定义 n8n 的 REST 和 Webhook 端点路径的相关变量。
* [执行](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/executions/)：执行超时、数据清理和进程模式的相关变量。
* [表达式引擎](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/expression-engine/)：选择表达式引擎和控制表达式求值的相关变量。
* [外部数据存储](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/external-data-storage/)：把数据存储在 n8n 数据库之外的相关变量。
* [外部钩子](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/external-hooks/)：外部钩子文件位置的相关变量。
* [外部密钥](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/external-secrets/)：外部密钥保管库的相关变量。
* [洞察](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/insights/)：Insights 使用情况跟踪功能的相关变量。
* [日志](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/logs/)：日志级别、格式和输出目的地的相关变量。
* [许可证](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/license/)：激活和管理 n8n 许可证的相关变量。
* [n8n Assistant](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/n8n-assistant/)：n8n Assistant 的模型、沙箱和联网搜索的相关变量。
* [节点](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/nodes/)：排除或包含特定节点的相关变量。
* [OpenTelemetry](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/opentelemetry/)：导出执行追踪的相关变量。
* [队列模式](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/queue-mode/)：跨多个 worker 进程运行 n8n 的相关变量。
* [调度器](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/scheduler/)：持久化调度器的相关变量。
* [安全](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/security/)：加固自托管实例的相关变量。
* [源码管理](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/source-control/)：基于 Git 的源码管理的相关变量。
* [SSO](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/sso/)：单点登录的相关变量。
* [SSRF 防护](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/ssrf-protection/)：限制工作流节点出站请求的相关变量。
* [任务运行器](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/task-runners/)：配置外部 Code 节点执行的相关变量。
* [时区与本地化](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/timezone-and-localization/)：设置实例时区和区域的相关变量。
* [用户管理与 2FA](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/user-management-and-2fa/)：用户管理和双因素认证的相关变量。
* [工作流](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/workflows/)：工作流默认值和模板的相关变量。
* [工作流历史](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/workflow-history/)：工作流版本历史的相关变量。

## 相关资源

* [基础配置](/deploy/host-n8n/configure-n8n/basic-configuration/)
* [配置示例](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/)
