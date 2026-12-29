---
title: 从 GitHub 一次性导入技能
sidebar_label: 从 GitHub 一次导入
description: 用仪表板或 API 把 GitHub 技能复制进 LiteLLM Skills Hub。审查提交并核对已发布版本。
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 从 GitHub 一次性导入技能

<SinceVersion v="1.110.0" />

把 [view-usage](https://github.com/BerriAI/litellm-skills/tree/main/view-usage) 添加到 [Skills Hub](../skills_gateway.md)，你的团队就可以问自己的智能体："上周哪个团队在 AI 上花得最多？"

LiteLLM 会保存一份快照。要自动更新，请参见[每次合并后同步技能](./github.md)。

{/* TODO: Add a Loom walkthrough of the one-time import and review. */}

## 开始之前

你需要对 Skills Hub 的写权限。成员的提交由代理管理员审查；管理员可以直接发布。新技能[默认公开](./access.md)。

## 导入技能

<Tabs queryString="method">
<TabItem value="dashboard" label="UI" default>

1. 打开 **Skills Hub** > **+ Register your skill** > **Add from URL**。在 v1.110.x 与 v1.111.x 上，请改选 **Import URL**。
2. 把 `https://github.com/BerriAI/litellm-skills` 粘贴到 **Source URL** 中。
3. 勾选 **Store a copy in LiteLLM**，并在 **Skill selector** 中填入 `view-usage`。
4. 选择 **Submit for approval**。如果你是代理管理员，则选择 **Register skill**。

![注册表单：已填入 LiteLLM skills 仓库并选中 view-usage。](../../img/skills_gateway/github-import.png)

在 **My submissions** 中跟踪你的请求。发布后，打开 **Published skills** > **view-usage** > **Install / Share**。

<details id="approve-a-skill">
<summary>以代理管理员身份批准或拒绝提交</summary>

打开 **Skills Hub** > **Submissions**，选择 `view-usage` 旁的 **Review**。

![待审查的 view-usage 提交及其 Review 按钮。](../../img/skills_gateway/github-submissions.png)

选择 **Download submitted ZIP** 并检查其中的文件。然后选择 **Approve and publish** 或 **Reject**。

</details>

</TabItem>
<TabItem value="api" label="API">

在 Bash 中，把 `https://litellm.example.com` 替换为你的网关 URL，并在提示时输入你的[虚拟密钥（virtual key）](../proxy/virtual_keys.md)。

```bash
LITELLM_URL="https://litellm.example.com"
read -rsp "LiteLLM key: " LITELLM_API_KEY
echo

curl --fail-with-body "$LITELLM_URL/skill-hub/skills/import" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://github.com/BerriAI/litellm-skills",
    "skill": "view-usage"
  }'
```

换其他技能时，把 `url` 换成仓库 URL，把 `skill` 换成 `SKILL.md` 中的名称。

如果看到 `pending_review`，请把 `submission_id` 交给代理管理员。管理员请求会直接得到已发布的技能。如果收到 `409`，请在刷新之前先核对现有技能的来源。

<details>
<summary>以代理管理员身份批准或拒绝提交</summary>

沿用上面的 `LITELLM_URL`。输入你的管理员密钥与提交 ID。

```bash
read -rsp "Admin key: " LITELLM_MASTER_KEY
echo
read -rp "Submission ID: " SUBMISSION_ID
SUBMISSION="$LITELLM_URL/skill-hub/submissions/$SUBMISSION_ID"

curl --fail-with-body "$SUBMISSION" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY"
curl --fail-with-body "$SUBMISSION/archive" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -o submitted-skill.zip
```

确认 `submission.status` 为 `pending_review` 并检查 ZIP。v1.111.0 及以上版本，把 `0` 替换为你审查时看到的 `submission.revision`；v1.110.x 则省略 `-d` 及其值，发送不带请求体的请求。要拒绝提交，把 `/approve` 改为 `/reject`。

```bash
curl --fail-with-body -X PUT "$SUBMISSION/approve" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{"expected_revision":0}'
```

预期得到 `"action": "approved"` 或 `"action": "rejected"`。如果收到 `409`，请[审查最新的提交](./api.md#submissions-and-approval)。

</details>

<details>
<summary>核对已发布版本</summary>

```bash
curl --fail-with-body "$LITELLM_URL/skill-hub/skills/view-usage" \
  -H "Authorization: Bearer $LITELLM_API_KEY"
```

对新技能而言，预期得到 `"name": "view-usage"` 与 `"version": "1.0.0"`。要安装它，请[下载 ZIP](./api.md#browse-and-download)。

</details>

</TabItem>
</Tabs>

<details open id="refresh-from-source">
<summary>从 GitHub 刷新已发布的技能</summary>

<SinceVersion v="1.115.0" />

刷新 `view-usage` 可以检查上游是否有变化，而无需重新导入。

<Tabs queryString="refresh">
<TabItem value="dashboard" label="UI" default>

打开 **Skills Hub** > **Published skills** > **view-usage**，选择 **Refresh from source**。

![view-usage 页面上位于 Install / Share 旁的 Refresh from source 按钮。](../../img/skills_gateway/github-refresh-button.png)

查看 **Stored source**。**Git ref** 留空即可复用已保存的分支、标签或提交。对这个公开仓库，**Access token** 留空。然后选择 **Refresh**。

![从源刷新技能对话框：LiteLLM skills 仓库，以及可选的 Git ref 与 access token 字段。](../../img/skills_gateway/github-refresh-dialog.png)

</TabItem>
<TabItem value="api" label="API">

发送不带请求体的 `POST /skill-hub/skills/view-usage/refresh` 即可复用已保存的 Git ref。在 Bash 中，把 `https://litellm.example.com` 替换为你的网关 URL，并在提示时输入一个对 Skills Hub 有写权限的[虚拟密钥（virtual key）](../proxy/virtual_keys.md)。

```bash
LITELLM_URL="https://litellm.example.com"
read -rsp "LiteLLM key: " LITELLM_API_KEY
echo

curl --fail-with-body -X POST \
  "$LITELLM_URL/skill-hub/skills/view-usage/refresh" \
  -H "Authorization: Bearer $LITELLM_API_KEY"
```

</TabItem>
</Tabs>

如果文件一致，LiteLLM 保留当前版本；如果文件有差异，代理管理员可以直接发布新版本。成员提交变更后需要[管理员审批](./dashboard.md#review-a-submission)。

</details>

<details>
<summary>从私有仓库刷新</summary>

在 **Access token** 中填入一个只读 GitHub token。走 API 时，把 token 放在 JSON 请求体的 `access_token` 字段中发送。LiteLLM 只在这次刷新中使用该 token，每次刷新都需要重新提供。

</details>

## 接下来

- [选择谁能安装技能](./access.md)。
- [在智能体中安装技能](../skills_gateway.md#install-a-skill)。
