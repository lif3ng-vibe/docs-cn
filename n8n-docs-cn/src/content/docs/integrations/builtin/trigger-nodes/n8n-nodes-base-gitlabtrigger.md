---
title: "GitLab Trigger"
---


了解如何在 n8n 中使用 GitLab Trigger 节点。参考技术文档，把 GitLab Trigger 节点集成到你的工作流中。

[GitLab](https://gitlab.com/) 是一款基于 Web 的 DevOps 生命周期工具，提供 Git 仓库管理器，具备 Wiki、问题跟踪以及持续集成/持续安装流水线功能。

:::note
**凭据**

本节点的身份验证信息参见 [GitLab 凭据文档](/integrations/builtin/credentials/gitlab/)。
:::

:::note
**示例与模板**

帮助你上手的用法示例和模板，参见 n8n 的 [GitLab Trigger 集成](https://n8n.io/integrations/gitlab-trigger/) 页面。
:::

## 事件 <a id="events"></a>

* Comment
* Confidential issues
* Confidential comments
* Deployments
* Issue
* Job
* Merge request
* Pipeline
* Push
* Release
* Tag
* Wiki page

## 使用子组和嵌套仓库

如果你的仓库位于嵌套的 GitLab 组或子组中（例如 `https://gitlab.com/org/subgroup1/subgroup2/my-repo`），GitLab 的 API 要求你对命名空间路径进行 URL 编码。

为嵌套子组配置节点的步骤：

1. **Repository Owner**：输入直到仓库为止的完整子组层级，并把所有斜杠（`/`）替换为 `%2F`。示例：`org%2Fsubgroup1%2Fsubgroup2`
2. **Repository Name**：输入项目的仓库 slug。示例：`my-repo`

## 相关资源 <a id="related-resources"></a>

n8n 为 GitLab 提供了一个应用节点。更多信息参见 [GitLab 节点文档](/integrations/builtin/app-nodes/n8n-nodes-base-gitlab/)。

在 n8n 网站上查看[示例工作流和相关内容](https://n8n.io/integrations/gitlab-trigger/)。

GitLab API 的详细信息参见 [GitLab 的文档](https://docs.gitlab.com/api/rest/)。
