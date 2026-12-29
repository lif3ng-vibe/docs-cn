---
title: "运行安全审计"
description: "在你的 n8n 实例上运行安全审计。"
---


在你的 n8n 实例上运行安全审计。

你可以在 n8n 实例上运行安全审计，检测常见的安全问题。

## 如何在 n8n 中运行安全审计？ <a id="run-an-audit"></a>

你可以通过 CLI、公共 API 或 n8n 节点运行审计。

### CLI <a id="cli"></a>

运行 `n8n audit`。

### API <a id="api"></a>

向 `/audit` 端点发起 `POST` 请求。你必须以实例拥有者身份认证。

### n8n 节点 <a id="n8n-node"></a>

把 [n8n 节点](/integrations/builtin/core-nodes/n8n-nodes-base-n8n/)添加到工作流中，选择**资源** > **审计**和**操作** > **生成**。

## 安全审计报告包含什么？ <a id="report-contents"></a>

审计会生成五份风险报告：

### 凭据 <a id="credentials"></a>

这份报告显示：

* 未在任何工作流中使用的凭据。
* 未在已激活工作流中使用的凭据。
* 未在近期活跃工作流中使用的凭据。

### 数据库 <a id="database"></a>

这份报告显示：

* SQL 节点中**执行查询**字段使用的表达式。
* SQL 节点中**查询参数**字段使用的表达式。
* SQL 节点中未使用的**查询参数**字段。

### 文件系统 <a id="file-system"></a>

这份报告列出与文件系统交互的节点。

### 节点 <a id="nodes"></a>

这份报告显示：

* 官方风险节点。这些是 n8n 内置节点，可用于在宿主系统上获取并运行任意代码，使实例暴露于漏洞利用。列表可在 [n8n 代码 | Audit constants](https://github.com/n8n-io/n8n/blob/master/packages/cli/src/security-audit/constants.ts#L51) 的 `OFFICIAL_RISKY_NODE_TYPES` 下查看。
* 社区节点。
* 自定义节点。

### 实例 <a id="instance"></a>

这份报告显示：

* 实例中未受保护的 Webhook。
* 缺失的安全设置。
* 实例版本是否过旧。

## 相关资源

* [安全](/deploy/host-n8n/configure-n8n/security/)
