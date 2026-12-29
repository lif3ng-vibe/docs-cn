---
title: 在仪表板中管理技能
sidebar_label: 在仪表板中管理技能
description: 上传技能、审阅成员提交、发布新版本，并查看每个技能在 LiteLLM Skills Hub 中的下载情况。
---

# 在仪表板中管理技能

<SinceVersion v="1.110.0" />

打开 LiteLLM 仪表板中的 **Skills Hub**，即可分享技能或更新已有技能。

## 开始之前

请让网关管理员执行 Skills Hub 的数据库迁移。提交技能需要写权限。代理管理员（proxy admin）可以审阅提交，并直接发布技能。

## 上传技能

要[一次性导入一个 GitHub 技能](./github_import.md)或添加 skills.sh 链接，请选择 **Add from URL** 与 **Store a copy in LiteLLM**。旧版仪表板把这个入口叫作 **Import URL**。

要上传你自己的文件，请先在 [`SKILL.md`](./api.md#upload-or-import) 顶部写好名称和描述，然后按以下步骤操作。

1. 把 `SKILL.md` 与技能所需的文件打成 ZIP。`SKILL.md` 要放在压缩包根目录或一个顶级文件夹内。ZIP 不要超过 10 MiB。
2. 选择 **Register your skill**（早期版本叫 **Add Skill**），选择 **Upload ZIP**，然后选择你的文件。
3. 选择 **Submit for approval**。代理管理员则选择 **Register skill**，无需审阅即可发布。

![选中 Upload ZIP 并显示压缩包文件选择器的技能注册表单。](../../img/skills_gateway/upload-skill.png)

请到 **My submissions** 查看管理员的决定。批准后，团队成员即可访问你的修改。新技能发布后即为公开。要限制只有选定的密钥或团队可用，请使用[私有技能访问](./access.md)。

要安装已发布的技能，打开它并选择 **Install / Share**。复制适合你的智能体的命令，或从技能详情中下载 ZIP。

## 审阅提交

1. 以代理管理员身份打开 **Submissions**，在待审提交上选择 **Review**。
2. 比较 **Currently published** 与 **Proposed**。选择 **Download submitted ZIP** 可以检查上传的压缩包。
3. 如果管理员已[配置扫描器](./api.md#optional-security-scans)，请选择 **Scan for threats**。查看发现的问题、风险分数以及分析不完整的提示。
4. 选择 **Approve and publish**，或填写可选理由后选择 **Reject**。

![审阅对话框对比已发布技能与提案，并提供 Reject 与 Approve and publish 按钮。](../../img/skills_gateway/review-submission.png)

![一次针对测试技能的完整安全扫描，显示两条发现和 42/100 的风险分数。](../../img/skills_gateway/security-scan.png)

*一次针对测试技能的扫描示例。*

扫描是可选的。由管理员决定批准还是驳回提交。在你批准更新之前，团队成员会继续使用已发布的版本。

## 发布新版本

1. 打开一个已发布的技能，选择 **Edit Skill**。
2. 选择 **Upload ZIP** 替换其文件。`SKILL.md` 中的技能名称保持不变。
3. **Version override** 留空则递增 patch 版本，例如从 `1.0.0` 到 `1.0.1`。输入更高的语义化版本（例如 `1.1.0`）可以覆盖它。
4. 作为成员，请把更新提交审批；作为管理员，请选择 **Save changes**。

在 **Version history** 中，选择较早版本旁的 **Download retained ZIP** 即可下载它。你需要当前拥有该技能的访问权限，并且存在保留的归档。来源引用（source-reference）条目只包含元数据，不含外部文件。

新技能从 `1.0.0` 开始。没有历史记录的已有技能，发布一次更新即可开始记录版本。API 示例参见[版本与更新](./api.md#versions-and-updates)。

## 查看谁下载了技能

在目录中查看 **Downloads** 即可看到总数。作为代理管理员，打开技能的 **Downloads** 标签页可以看到经过认证的下载记录，包括时间、用户或密钥所有者、团队和版本（如果可用）。

![Downloads 标签页显示总数和一条历史记录，含下载时间、用户或密钥所有者、团队与版本。](../../img/skills_gateway/download-history.png)

*一个测试技能的下载历史示例。*

总数包含通过网关的重复下载和匿名下载。匿名下载没有单独的历史记录。共享密钥会归属到其所有者名下，你无法区分使用同一把密钥的不同用户。下载记录不能证明安装或技能执行。管理员 API 参见[下载计数与历史](./api.md#download-counts-and-history)。

## 下一步

- [控制技能的访问权限](./access.md)。
- [在 Claude Code 中安装技能](./claude_code.md)。
