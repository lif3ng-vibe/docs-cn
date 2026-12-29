---
title: 从 GitLab 同步技能
sidebar_label: 从 GitLab 同步
description: 使用 GitLab CI/CD 在每次合并前检查技能文件，并自动把新增与变更的技能发送到 LiteLLM Skills Hub。
---

import SyncScript from './_sync_script.mdx';

# 从 GitLab 同步技能

<SinceVersion v="1.110.0" />

使用 GitLab CI/CD，在每次合并到 `main` 之后自动把技能同步到 [LiteLLM Skills Hub](../skills_gateway.md)。该工作流会检查每个合并请求；合并完成后，它会重复这些检查，并为每个新增或变更的技能上传一个 ZIP 包。

你的仓库可以保持私有。runner 通过 HTTPS 把文件发送给 LiteLLM，LiteLLM 既不轮询你的仓库，也不需要 Git 凭据。如果只需从公开的 GitHub 仓库做一次性导入，请使用[导入 URL](./dashboard.md#upload-a-skill)。

:::warning 技能可见性

新技能默认在 marketplace 中公开，即使仓库是私有的。首次同步之前，请先[检查谁可以访问你的技能](./access.md)。

:::

## 开始之前

使用一个带 `main` 分支的项目。你需要有保护分支、配置合并检查与管理 CI/CD 变量的权限。请使用支持容器镜像的 GitLab runner。Python 镜像自带 Git 以及 Python {{python_min_version}} 或更高版本。上传任务的 runner 必须能通过 HTTPS 访问你的网关。

请让 LiteLLM 管理员确认 Skills Hub 的数据库迁移已完成。获取一个专用的成员密钥，并让它对你想更新的技能有写权限。成员密钥提交的变更需要[管理员审批](./dashboard.md#review-a-submission)。

## 准备仓库

把 Python 同步脚本保存为 `ci/sync_skills.py`。

<details>
<summary>复制 Python 同步脚本</summary>

<SyncScript />

[在 GitHub 上查看源码](https://github.com/BerriAI/litellm-docs/blob/main/static/examples/skills-gateway/sync_skills.py)

</details>

把每个技能放在 `skills/` 下独立的目录中，并包含它的脚本与参考文件。

例如，把下面这个文件保存为 `skills/pdf-summarizer/SKILL.md`。保留四行文件头，让 `name` 与目录名一致，并使用一行式描述。

```markdown
---
name: pdf-summarizer
description: Summarize PDFs with page citations.
---
Read the PDF and cite page numbers in the summary.
```

在 Skills Hub 里检查是否已有同名技能。如果文件有差异，工作流会更新该技能。若想创建一个独立的技能，请换一个名字。

## 配置上传任务

1. 打开 **Settings > Repository > Branch rules**。[保护 `main` 分支](https://docs.gitlab.com/user/project/repository/branches/protected/)。把 **Allowed to push and merge** 设为 **No one**，把 **Allowed to merge** 设为 **Maintainers**。
2. 打开 **Settings > CI/CD > Variables**。[添加两个受保护的变量](https://docs.gitlab.com/ci/variables/)。把每个变量的环境范围（environment scope）设为 `skills`。只有 `skills-sync` 会使用该环境。
3. 把 `LITELLM_URL` 设为网关的基础 URL，例如 `https://litellm.example.com`。不要带 `/v1` 和 `/skill-hub`。
4. 把 `LITELLM_API_KEY` 设为该成员密钥，并对密钥做掩码处理。关闭流水线变量覆盖，并让受保护变量不出现在合并请求流水线中。

## 添加流水线

把这条流水线保存为 `.gitlab-ci.yml`。如果你已有流水线，请保留原有的任务与阶段。把 `review` 阶段放在 `sync` 之前，并确保你的 workflow 规则允许合并请求流水线与 `main` 流水线。

`skills-scan` 任务会运行 [Gitleaks](https://github.com/gitleaks/gitleaks) 来检测密钥泄露。把你自己的扫描器作为 `review` 阶段的任务加入，并设置 `allow_failure: false`。扫描 `skills/` 下的每一个文件，任何检查失败或无法完成时都让任务失败。

```yaml title=".gitlab-ci.yml"
# Complete pipeline for a dedicated skills repository.
workflow:
  rules:
    - if: '$CI_PIPELINE_SOURCE == "merge_request_event"'
    - if: '$CI_COMMIT_BRANCH == "main" && $CI_PIPELINE_SOURCE =~ /^(push|schedule|web)$/'

stages: [review, sync]

skills-check:
  stage: review
  rules:
    - when: on_success
  image: python:{{python_version}}-bookworm
  script:
    - python3 -I ci/sync_skills.py check

skills-scan:
  stage: review
  rules:
    - when: on_success
  image:
    name: ghcr.io/gitleaks/gitleaks@sha256:c00b6bd0aeb3071cbcb79009cb16a60dd9e0a7c60e2be9ab65d25e6bc8abbb7f
    entrypoint: [""]
  script:
    - if [ ! -d "$CI_PROJECT_DIR/skills" ]; then exit 0; fi
    - cd /tmp
    - gitleaks dir "$CI_PROJECT_DIR/skills" --redact --ignore-gitleaks-allow --exit-code 1
    # Add your scanner as another job in the review stage.

skills-sync:
  stage: sync
  image: python:{{python_version}}-bookworm
  environment: skills
  resource_group: litellm-skills
  rules:
    - if: '$CI_COMMIT_BRANCH == "main" && $CI_COMMIT_REF_PROTECTED == "true" && $CI_PIPELINE_SOURCE =~ /^(push|schedule|web)$/'
  script:
    - |
      tip=$(git ls-remote --exit-code origin refs/heads/main | cut -f1)
      test "$tip" = "$CI_COMMIT_SHA" || { echo "Run the newest main commit."; exit 1; }
    - python3 -I ci/sync_skills.py apply
```

要在检查通过后立即发布，请使用代理管理员密钥，并把上传命令改为 `python3 -I ci/sync_skills.py apply --admin-publish`。该标志会跳过共享的提交队列。只有代理管理员密钥才能直接发布。

仓库检查覆盖了这个工作流本身。要让每个技能都经过 Git 审查，可以限制直接发布、审查对工作流自身的改动，并只批准来自该工作流账号的提交。

## 每次合并前要求审查

1. 打开 **Settings > Merge requests**。勾选 **Pipelines must succeed**。如果你的套餐支持审批规则，请开启审批要求。
2. 用流水线、同步脚本与技能文件发起一个合并请求，确认 `skills-check` 与 `skills-scan` 通过。合并请求流水线不包含 `skills-sync`。
3. 审查流水线与技能文件，检查通过后合并该请求。

## 验证同步

打开 **Build > Pipelines**，选中 `main` 最新提交对应的流水线，并打开 `skills-sync`。如果找不到该任务，请检查 `main` 是否已受保护。第一次用成员密钥上传时，留意 `SUBMITTED pdf-summarizer for LiteLLM approval` 及其后的提交 ID。

请一位代理管理员[批准该提交](./dashboard.md#review-a-submission)。在 **Skills Hub** 中打开 `pdf-summarizer`，确认 **Version** 显示 `1.0.0`。在同一个提交上再运行一次该任务，应看到 `UNCHANGED pdf-summarizer`。

后续运行可借助任务日志排查。

| 日志条目 | 处理方式 |
| --- | --- |
| `PENDING` | 先处理已有的待审提案。如果提案已过期，请管理员拒绝它，然后重新运行任务。 |
| `PUBLISHED` | 管理员密钥已发布该技能。请在 Skills Hub 中核对报告的版本。 |
| `UNCHANGED` | 已发布的文件与该提交一致，无需上传。 |
| `CHECKED 0 skill(s)` | 该提交不包含任何技能。脚本会直接退出，不联系 LiteLLM。 |
| `HTTP 409` | 重试前，先比较 Skills Hub 中的当前版本与 Git 变更。 |

脚本会把已提交的文件与[已发布的 ZIP 包](./api.md#browse-and-download)进行比较，每次比较都会计为一次下载。删除文件夹不会影响已发布的技能；重命名文件夹及其技能则会创建一个独立条目。若要把原技能从公开发现中移除，请[取消发布它](./access.md#make-a-skill-private)。

## 预览变更或按计划重试

要预览变更，把上传命令中的 `apply` 换成 `plan`。如果你用的是代理管理员密钥，请保留 `--admin-publish`。留意 `WOULD CREATE pdf-summarizer` 或 `WOULD UPDATE pdf-summarizer`。恢复为 `apply` 即可在每次合并后继续上传。

定时运行可以在故障后重试同步。在 **Build > Pipeline schedules** 中为 `main` [创建一个计划](https://docs.gitlab.com/ci/pipelines/schedules/)。使用 `17 * * * *` 即可每小时检查一次。

## 后续步骤

- [在 Skills Hub 中审查一次提交](./dashboard.md#review-a-submission)。
- [查看版本历史与下载情况](./dashboard.md#publish-a-new-version)。
