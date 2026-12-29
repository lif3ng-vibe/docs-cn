---
title: 技能网关
sidebar_label: 概览
description: 在 LiteLLM Skills Hub 中共享智能体技能。审阅上传内容、从 GitHub 或 GitLab 同步变更，并控制团队中哪些技能可以安装。
---

# 技能网关

用**技能网关**（Skills Gateway）在整个组织内共享智能体（agent）技能。[技能（skill）](https://agentskills.io/specification)把 `SKILL.md` 中的指令与智能体所需的脚本或参考文件组合在一起。**Skills Hub** 则是团队查找、审阅和下载这些技能的目录。

## 分享技能

<span id="use-skills-hub-in-the-dashboard" />
<span id="upload-a-skill" />
<span id="sync-skills-from-github-or-gitlab" />
<span id="before-you-begin" />
<span id="configure-the-repository" />
<span id="require-security-checks-before-upload" />
<span id="verify-the-sync" />

选择把技能发送到 Skills Hub 的方式。

| 如果你想 | 从这里开始 |
| --- | --- |
| 一次性导入一个 GitHub 技能 | [UI][github-ui] 或 [API][github-api] |
| 每次合并后同步 GitHub 技能 | [配置 GitHub Actions](https://docs.litellm.ai/docs/skills_gateway/github) |
| 上传一个 ZIP 包 | [使用仪表板](https://docs.litellm.ai/docs/skills_gateway/dashboard)或[调用 API](https://docs.litellm.ai/docs/skills_gateway/api) |
| 每次合并后同步 GitLab 技能 | [配置 GitLab CI/CD](https://docs.litellm.ai/docs/skills_gateway/gitlab) |
| 从脚本或内部服务发布 | [使用 Skills Hub API](https://docs.litellm.ai/docs/skills_gateway/api) |

[github-ui]: https://docs.litellm.ai/docs/skills_gateway/github_import?method=dashboard
[github-api]: https://docs.litellm.ai/docs/skills_gateway/github_import?method=api

<span id="review-a-submission" />
<span id="optional-security-scans" />
<span id="publish-a-new-version" />
<span id="see-who-downloads-a-skill" />

代理管理员（proxy admin）可以在[仪表板](https://docs.litellm.ai/docs/skills_gateway/dashboard)或[通过 API](https://docs.litellm.ai/docs/skills_gateway/api) 审阅成员的提交。他们可以在批准前[扫描文件](https://docs.litellm.ai/docs/skills_gateway/api)，也可以直接发布自己的修改。仪表板会展示[历史版本](https://docs.litellm.ai/docs/skills_gateway/dashboard)与[下载历史](https://docs.litellm.ai/docs/skills_gateway/dashboard)。

## 安装技能

<span id="private-skills" />
<span id="how-it-works" />
<span id="quick-start" />
<span id="1-register-a-skill" />
<span id="2-publish-or-unpublish" />
<span id="3-browse-the-hub" />
<span id="4-install-in-claude-code" />
<span id="agent-skills-discovery-index" />
<span id="install-in-codex-and-claude-code" />

在 **Skills Hub** 中打开一个已发布的技能，选择 **Install / Share**。也可以使用 [Claude Code marketplace](https://docs.litellm.ai/docs/skills_gateway/claude_code)，或[在 Codex 与 Claude Code 中安装公开技能](https://docs.litellm.ai/docs/skills_gateway/discovery)。

新技能默认在 marketplace 中公开，即使其源仓库是私有的也是如此。分享内部技能之前，请先[限制只有特定密钥或团队可以访问](https://docs.litellm.ai/docs/skills_gateway/access)。

## 与网关集成

<span id="portable-agent-skills-api" />
<span id="upload-or-import" />
<span id="browse-and-download" />
<span id="versions-and-updates" />
<span id="submissions-and-approval" />
<span id="download-counts-and-history" />

通过 Skills Hub API 可以[上传包](https://docs.litellm.ai/docs/skills_gateway/api)、[下载文件](https://docs.litellm.ai/docs/skills_gateway/api)、[更新版本](https://docs.litellm.ai/docs/skills_gateway/api)、[审阅提交](https://docs.litellm.ai/docs/skills_gateway/api)或[查看下载计数](https://docs.litellm.ai/docs/skills_gateway/api)。

<span id="skill-fields" />
<span id="source-formats" />
<span id="api-reference" />

如果你在用现有的 Claude Code 集成，请参见[旧版 API](https://docs.litellm.ai/docs/skills_gateway/claude_code)、[技能字段](https://docs.litellm.ai/docs/skills_gateway/claude_code)与[来源格式](https://docs.litellm.ai/docs/skills_gateway/claude_code)。

<details>
<summary>观看技能网关演示</summary>

<iframe title="Skills Gateway walkthrough" width="840" height="500" style={{maxWidth: "100%"}} src="https://www.loom.com/embed/cb74eb79df3e4c2b83a6efae54a589f9" frameBorder="0" allowFullScreen></iframe>

</details>
