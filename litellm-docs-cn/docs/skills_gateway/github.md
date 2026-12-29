---
title: 从 GitHub 同步技能
sidebar_label: 合并时从 GitHub 同步
description: 使用 GitHub Actions 在 pull request 中检查技能，并在每次合并到 main 时把新增或变更的技能提交到 LiteLLM Skills Hub。
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import SyncScript from './_sync_script.mdx';

# 从 GitHub 同步技能

<SinceVersion v="1.110.0" />

使用 GitHub Actions 把一个仓库与 [Skills Hub](../skills_gateway.md) 同步。每次合并到 `main` 都会把新增或变更的技能提交审阅。

<SinceVersion v="1.115.0" /> 要更新单个已导入的技能，可以使用[仪表板中的 Refresh from source](./github_import.md#refresh-from-source)，或[调度刷新 API 调用][refresh-api]。

[refresh-api]: /docs/skills_gateway/github_import?refresh=api#refresh-from-source

{/* TODO: Add a Loom walkthrough of the GitHub environment and the first sync. */}

## 开始之前

请使用以 `main` 为默认分支的仓库。你需要有管理 GitHub Actions、环境（environments）与规则集（rulesets）的权限。对私有仓库来说，规则集需要付费计划（例如 GitHub Pro 或 GitHub Team）。你的 runner 必须能通过 HTTPS 访问 LiteLLM。

获取一把对 Skills Hub 有写权限的专用[成员密钥](../proxy/virtual_keys.md)。新技能[默认公开](./access.md)，即使你的仓库是私有的。

## 配置上传任务

选择在 GitHub 中创建 `skills` 环境的方式。如果它已经存在，请确认只有 `main` 能部署到它，并更新变量与密钥。使用你的网关 URL，不要带 `/v1` 或 `/skill-hub`。

<Tabs queryString="setup">
<TabItem value="ui" label="GitHub UI" default>

1. 打开 **Settings** > **Environments** > **New environment**，命名为 `skills`。
2. 在 **Deployment branches and tags** 下选择 **Selected branches and tags**，为 `main` 添加一条分支规则。
3. 在 **Environment variables** 下添加 `LITELLM_URL`，设置为你的网关 URL。
4. 在 **Environment secrets** 下添加 `LITELLM_API_KEY`，粘贴成员密钥。

![skills 环境把部署限制到 main，并分开存放 URL 与密钥。](../../img/skills_gateway/github-environment.svg)

</TabItem>
<TabItem value="cli" label="GitHub CLI">

用 `gh auth login` 登录 [GitHub CLI](https://cli.github.com/)。在 Bash 中、你的技能仓库根目录下运行这些命令。GitHub CLI 会自动填好 `{owner}` 和 `{repo}`。

```bash
environment='repos/{owner}/{repo}/environments/skills'
gh api --method PUT "$environment" --silent \
  -F 'deployment_branch_policy[protected_branches]=false' \
  -F 'deployment_branch_policy[custom_branch_policies]=true' &&
gh api --method POST "$environment/deployment-branch-policies" \
  -f name=main -f type=branch --jq .name
```

预期输出 `main`。把 `https://litellm.example.com` 替换为你的网关 URL。在提示时输入成员密钥。

```bash
gh variable set LITELLM_URL --env skills --body https://litellm.example.com
gh secret set LITELLM_API_KEY --env skills
```

如果要无人值守地完成配置，请用 `GH_TOKEN` 给 GitHub CLI 认证，并把你密钥管理器中的成员密钥通过管道传给 `gh secret set LITELLM_API_KEY --env skills`。

</TabItem>
<TabItem value="terraform" label="Terraform">

使用 [Terraform](https://developer.hashicorp.com/terraform/install)，并用 `gh auth login` 登录 [GitHub CLI](https://cli.github.com/)。从一个空目录开始。

<details>
<summary>复制 Terraform 配置</summary>

把它保存为 `main.tf`。把 `https://litellm.example.com` 替换为你的网关 URL。

```hcl title="main.tf"
terraform {
  required_providers {
    github = {
      source  = "integrations/github"
      version = "~> 6.13.0"
    }
  }
}

variable "repository" {
  type = string
}

resource "github_repository_environment" "skills" {
  repository  = var.repository
  environment = "skills"

  deployment_branch_policy {
    protected_branches     = false
    custom_branch_policies = true
  }
}

resource "github_repository_environment_deployment_policy" "main" {
  repository     = var.repository
  environment    = github_repository_environment.skills.environment
  branch_pattern = "main"
}

resource "github_actions_environment_variable" "url" {
  repository    = var.repository
  environment   = github_repository_environment.skills.environment
  variable_name = "LITELLM_URL"
  value         = "https://litellm.example.com"
}
```

</details>

把 `your-org` 和 `your-repo` 替换为 GitHub 所有者与仓库名。确认前先检查计划中的三个新资源。

```bash
export GITHUB_OWNER=your-org
export TF_VAR_repository=your-repo
terraform init
terraform apply
```

在 Terraform 报告 `3 added` 之后，在 GitHub CLI 提示处输入成员密钥。这样密钥就不会进入 Terraform 状态文件。

```bash
gh secret set LITELLM_API_KEY --env skills \
  --repo "$GITHUB_OWNER/$TF_VAR_repository"
```

如果也想用 Terraform 管理这个密钥，请使用带 `value_encrypted` 和 `key_id` 的 [github_actions_environment_secret](https://registry.terraform.io/providers/integrations/github/latest/docs/resources/actions_environment_secret)。

</TabItem>
</Tabs>

## 准备仓库

把 Python 同步脚本保存为 `ci/sync_skills.py`。

<details>
<summary>复制 Python 同步脚本</summary>

<SyncScript />

[在 GitHub 上查看源码](https://github.com/BerriAI/litellm-docs/blob/main/static/examples/skills-gateway/sync_skills.py)

</details>

每个技能放在 `skills/` 下自己的文件夹里。把这个示例保存为 `skills/weekly-usage/SKILL.md`。名称要与文件夹一致，并保留那四行的头部。

```markdown
---
name: weekly-usage
description: Summarize a weekly usage report by team.
---
Rank teams by spend and highlight the largest change from last week.
```

把文件夹连同所有脚本和参考文件一起提交。在仓库根目录下，用 Python {{python_min_version}} 或更高版本运行检查。

```bash
python3 -I ci/sync_skills.py check
```

提交一个技能时应看到 `CHECKED 1 skill(s)`。名称一致时会更新已有的技能。

## 添加 workflow

把下面的 YAML 保存为 `.github/workflows/skills.yml`。GitHub 会在 pull request 中做检查，并在每次合并后上传变更。

<details>
<summary>复制 GitHub Actions workflow</summary>

```yaml title=".github/workflows/skills.yml"
name: LiteLLM skills
on:
  pull_request:
    branches: [main]
  push:
    branches: [main]
  workflow_dispatch:
  # To check hourly as well, uncomment the next two lines.
  # schedule:
  #   - cron: '17 * * * *'

permissions:
  contents: read

jobs:
  review:
    name: skills-review
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@de0fac2e4500dabe0009e67214ff5f5447ce83dd # v6.0.2
        with:
          persist-credentials: false
      - run: python3 -I ci/sync_skills.py check
      - name: Scan all skills for secrets
        run: |
          if [ ! -d skills ]; then exit 0; fi
          docker run --rm --network none -v "$PWD/skills:/skills:ro" \
            ghcr.io/gitleaks/gitleaks@sha256:c00b6bd0aeb3071cbcb79009cb16a60dd9e0a7c60e2be9ab65d25e6bc8abbb7f \
            dir /skills --redact --ignore-gitleaks-allow --exit-code 1
      # Add your security scanner here. Fail the job if a check fails.

  sync:
    needs: review
    if: github.ref == 'refs/heads/main' && github.event_name != 'pull_request'
    environment: skills
    concurrency: litellm-skills
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@de0fac2e4500dabe0009e67214ff5f5447ce83dd # v6.0.2
        with:
          persist-credentials: false
      - name: Stop if main has moved
        env:
          GH_TOKEN: ${{ github.token }}
        run: |
          tip=$(gh api "repos/$GITHUB_REPOSITORY/commits/main" --jq .sha)
          test "$tip" = "$GITHUB_SHA" || { echo "Run the newest main commit."; exit 1; }
      - name: Sync reviewed skills
        env:
          LITELLM_URL: ${{ vars.LITELLM_URL }}
          LITELLM_API_KEY: ${{ secrets.LITELLM_API_KEY }}
        run: python3 -I ci/sync_skills.py apply
```

</details>

## 在每次合并前强制审阅

把 workflow、脚本和技能文件夹放进一个 pull request。在 **Checks** 下确认 `skills-review` 通过，且 GitHub 跳过了 `sync`。

在 **Settings** > **Rules** > **Rulesets** 中，为 `main` 要求 pull request、一个批准以及 `skills-review` 检查。文件变更时让旧批准失效。合并前请审阅 workflow 与技能文件。

## 验证同步

打开 **Actions** > **LiteLLM skills**。选择 `main` 上最新的一次运行，打开 **sync** > **Sync reviewed skills**。

找到 `SUBMITTED weekly-usage`。把提交 ID 发给代理管理员，在[仪表板](./dashboard.md#review-a-submission)或[通过 API](./api.md#submissions-and-approval) 审批。批准后，在同一个提交上重跑该任务。应看到 `UNCHANGED weekly-usage`。

<details>
<summary>读懂同步日志</summary>

| 日志条目 | 下一步 |
| --- | --- |
| `SUBMITTED` | 把提交 ID 发给代理管理员审阅。 |
| `PENDING` | 审阅待处理的提交。如果它已过时，驳回它并重跑任务。 |
| `UNCHANGED` | 已发布的文件与提交一致。 |
| `PUBLISHED` | 在 Skills Hub 中查看新版本。 |
| `CHECKED 0 skill(s)` | 把技能文件夹提交到 `skills/` 之下。 |
| `HTTP 409` | 重试前先比较已发布版本与提交。 |

重命名技能会创建一个新条目。删除文件夹后，已发布的技能仍然可用，直到管理员[将其下架](./access.md#make-a-skill-private)。

每次比较都会下载已发布的 ZIP，并计入[下载总数](./api.md#download-counts-and-history)。

</details>

<details id="preview-changes-or-retry-on-a-schedule">
<summary>预览变更、按计划重试或直接发布</summary>

要预览变更，把 workflow 中的 `apply` 换成 `plan`，然后找 `WOULD CREATE` 或 `WOULD UPDATE`。改回 `apply` 即可恢复上传。

要每小时重试，取消 `schedule` 两行的注释，并把 `main` 设为默认分支。

要直接发布，请使用代理管理员密钥并运行 `python3 -I ci/sync_skills.py apply --admin-publish`。这个标志会跳过待审提交检查。管理员密钥让 workflow 无需审阅即可发布。

</details>

## 下一步

- [选择谁可以安装技能](./access.md)。
- [查看版本历史](./api.md#versions-and-updates)。
