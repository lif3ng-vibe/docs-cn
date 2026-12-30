---
title: Skills Hub API
sidebar_label: Skills Hub API
description: 使用可移植的 Agent Skills API 上传、下载、更新与审查技能，并查看安全扫描、版本历史与下载情况。
---

# Skills Hub API

<SinceVersion v="1.110.0" />

使用 Skills Hub API 可以[从 GitHub 导入](#从-github-导入)、[上传 ZIP 包](#上传或导入)，或[审查一次提交](#提交与审批)。

:::note 旧版管理 API

新的可移植技能集成请使用 `/skill-hub`。已弃用的 `/claude-code/plugins` 管理端点为兼容起见仍然可用。Claude Code marketplace 的发现与安装功能继续受支持。

:::

## 开始之前

在 Bash 里设置你的网关 URL，并填入一个有写权限的[虚拟密钥（virtual key）](../proxy/virtual_keys.md)。curl 需要 7.76 或更高版本。

```bash
LITELLM_URL="https://litellm.example.com"
read -rsp "LiteLLM key: " LITELLM_API_KEY
echo
```

把 `https://litellm.example.com` 替换为你的网关 URL，不要带 `/v1` 或 `/skill-hub`。请让管理员确认[数据库迁移](../proxy/upgrade_guide.md#database-migrations)已经完成。

## 从 GitHub 导入

从 LiteLLM 的公开技能仓库导入 [view-usage](https://github.com/BerriAI/litellm-skills/tree/main/view-usage)。

```bash
curl --fail-with-body "$LITELLM_URL/skill-hub/skills/import" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://github.com/BerriAI/litellm-skills",
    "skill": "view-usage"
  }'
```

成员会得到 `pending_review` 状态。把 `submission_id` 交给[管理员审批](#提交与审批)。管理员密钥会立即发布。

`skill` 用于 `SKILL.md` 里的名称，`path` 用于文件夹。`ref` 可以是分支、标签或提交，默认 `HEAD`。GitHub 文件夹 URL 会同时提供 ref 与路径。对于 skills.sh 链接，只需传 `url`。

## 准备包

上传一个 ZIP 包，`SKILL.md` 位于根目录，或位于某个一级文件夹内。`scripts/`、`references/`、`assets/`、`agents/openai.yaml` 等辅助文件在可移植下载中会保留原始字节与可执行脚本的执行权限。

在 `SKILL.md` 的 YAML frontmatter 中声明名称与描述。名称只能使用 1–64 个 ASCII 小写字母、数字，以及名称段之间的单个连字符（`^[a-z0-9]+(?:-[a-z0-9]+)*$`）。描述长度为 1–1024 个字符。

## 上传或导入

用一个 PDF 摘要器来演示目录结构。

```text
pdf-summarizer/
  SKILL.md
  scripts/extract.sh
  agents/openai.yaml
```

把这些指令保存为 `pdf-summarizer/SKILL.md`。

```markdown
---
name: pdf-summarizer
description: Summarize PDFs with page citations.
---
Read the PDF and cite page numbers in the summary.
```

在包含 `pdf-summarizer/` 的目录里创建并上传 ZIP。

```bash
zip -r pdf-summarizer.zip pdf-summarizer
curl --fail-with-body "$LITELLM_URL/skill-hub/skills/upload" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -F "file=@pdf-summarizer.zip" \
  -F "version=1.0.0"
```

<SinceVersion v="1.115.0" /> 你也可以从私有的 GitHub 或 GitLab 仓库导入。在导入请求中附带只读的 `access_token`，LiteLLM 只会把它用于这一次下载。LiteLLM 会拒绝所选文件夹中的符号链接。

[github-api]: /docs/skills_gateway/github_import?refresh=api#refresh-from-source

上传与仓库 ZIP 需保持在 10 MiB、1000 个条目、解压后 50 MiB 以内（包括所选技能之外的文件）。每个所选文件最多 10 MiB，`SKILL.md` 最多 1 MiB。请为生成的兼容性元数据留出余量。所选技能最多包含 999 个文件，且存储的包必须满足解压大小限制。超限的已存储包返回 `422`。名称已存在时，上传与导入返回 `409`，请改用更新路由替换。

上传、导入与 ZIP 替换共用**每用户每分钟 10 次**的限额，并跨该用户的所有密钥统计。没有所属用户的管理员密钥按密钥额度计。无认证开发模式共用同一额度。额度耗尽的请求返回 `429`，并带 `Retry-After: 60`。

请使用默认的 v3 限流器与共享 Redis 协调，在多个 worker 或副本之间执行该限额。如果默认限流器不可用，或你启用了旧版限流器，这些路由会返回 `503`。

成员请求会返回 `status: "pending_review"`、`action: "submitted"`、`submission_id` 与 `proposal`。管理员请求会直接返回已发布的技能。成员的提交在管理员批准之前不会改动目录。新发布的技能默认公开。管理员可以用 `POST /skill-hub/skills/{name}/unpublish` 把它转为私有，同时保留授权。要让用户能从命令行安装公开技能，请[启用发现索引](./discovery.md)。

## 浏览与下载

使用 LiteLLM 密钥可以列出公开技能，以及授权给该密钥或其团队的私有技能。

```bash
curl --fail-with-body "$LITELLM_URL/skill-hub/skills?query=pdf&offset=0&limit=20" \
  -H "Authorization: Bearer $LITELLM_API_KEY"

curl --fail-with-body "$LITELLM_URL/skill-hub/skills/pdf-summarizer/content" \
  -H "Authorization: Bearer $LITELLM_API_KEY"

curl --fail-with-body "$LITELLM_URL/skill-hub/skills/pdf-summarizer/archive" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -o pdf-summarizer.zip
```

列表响应包含 `skills`、`count` 与 `next_offset`。每个托管包都提供 `download_url` 与 `content_url`。指向外部来源的条目可以出现在共享目录中，但没有这些 URL。content 路由返回原始 `SKILL.md`；archive 路由返回 ZIP，`SKILL.md` 位于 ZIP 根目录，并附带其辅助文件。这些路由也服务于已有的、包含有效 Agent Skill 的托管 Claude 上传。外部 Git 或 URL 注册则保留其原始来源。

使用下面的端点管理技能。把 `{name}` 替换为技能名称，例如 `pdf-summarizer`。

| 端点 | 认证 | 用途 |
|----------|------|---------|
| `POST /skill-hub/skills/upload` | 可写用户 | 提交一个可移植 ZIP。管理员无需审查即可发布 |
| `POST /skill-hub/skills/import` | 可写用户 | 提交 GitHub 或 skills.sh 快照。也支持 GitLab 与私有仓库 <SinceVersion v="1.115.0" />。管理员可直接发布 |
| `POST /skill-hub/skills/{name}/refresh` | 有访问权的可写用户 | <SinceVersion v="1.115.0" /> 从保存的 Git 源[刷新 GitHub 技能][github-api] |
| `GET /skill-hub/skills` | LiteLLM 密钥 | 用 `query`、`offset`、`limit`（1–100）搜索可见技能 |
| `GET /skill-hub/skills/{name}` | LiteLLM 密钥 | 读取可见技能的元数据与下载 URL |
| `GET /skill-hub/skills/{name}/content` | LiteLLM 密钥，或符合条件的公开访问 | 读取原始 `SKILL.md` |
| `GET /skill-hub/skills/{name}/archive` | LiteLLM 密钥，或符合条件的公开访问 | 下载可移植 ZIP |
| `PUT /skill-hub/skills/{name}` | 有访问权的可写用户 | 替换元数据。成员需提交审查 |
| `PUT /skill-hub/skills/{name}/upload` | 有访问权的可写用户 | 替换 ZIP。成员需提交审查 |
| `POST /skill-hub/skills/{name}/publish` | 代理管理员 | 把目录条目设为公开 |
| `POST /skill-hub/skills/{name}/unpublish` | 代理管理员 | 在保留授权的前提下，从公开发现中隐藏 |
| `DELETE /skill-hub/skills/{name}` | 代理管理员 | 删除技能与托管压缩包 |

元数据 `PUT` 接受 `description`、`version`、`domain`、`namespace`、`keywords` 与 `expected_updated_at`。为了兼容较老的网关，请把想保留的描述性字段一并传入。省略或为 null 的 `version` 表示请求一次补丁号提升。

匿名访问 content 与 archive 路由需要同时满足：技能公开、`litellm_settings.public_skills_index: true`，且 marketplace 认证已关闭。即使公开索引处于关闭状态，经过认证的下载仍然可用。私有技能沿用现有的[密钥与团队授权](./access.md)。

## 版本与更新

新技能默认 `1.0.0`。发布更新会记录历史并递增补丁号，除非你提供更高的 SemVer。对缺失或非法版本的旧技能，请显式提供版本号。发布与取消发布只改变可见性，不会创建新版本。

要替换文件，请在 `SKILL.md` 中保持同名。先用 `jq` 读取当前时间戳，再作为 `expected_updated_at` 传入，以防基于过期内容的编辑。

```bash
UPDATED_AT=$(curl --fail-with-body "$LITELLM_URL/skill-hub/skills/pdf-summarizer" \
  -H "Authorization: Bearer $LITELLM_API_KEY" | jq -r '.updated_at')

curl --fail-with-body -X PUT "$LITELLM_URL/skill-hub/skills/pdf-summarizer/upload" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -F "file=@pdf-summarizer.zip" \
  -F "version=1.1.0" \
  -F "expected_updated_at=$UPDATED_AT"

curl --fail-with-body "$LITELLM_URL/skill-hub/skills/pdf-summarizer/versions?limit=20&offset=0" \
  -H "Authorization: Bearer $LITELLM_API_KEY"
```

历史记录返回 `versions` 与 `next_offset`。每个条目包含 `id`、`version`、`published_at`、`published_by`、`content_kind` 与 `download_url`。把条目的 **`id`** 作为 `version_id`，用于 `GET /skill-hub/skills/{name}/versions/{version_id}` 与 `GET /skill-hub/skills/{name}/versions/{version_id}/archive`。SemVer 字符串无法唯一定位一个条目。`stored_archive` 条目包含可移植 ZIP；`source_reference` 只保留元数据，不含外部文件。请使用当前对该技能有访问权的密钥。删除技能会同时删除其历史。

## 提交与审批

成员可以在 **Skills Hub > My submissions** 下查看自己的提案。代理管理员与管理员查看者可以在 **Submissions** 下检查所有提案。只有代理管理员能批准或拒绝。

### 检查提案中的文件

[设置网关 URL](#开始之前)。填入你的管理员密钥，以及来自 API 响应或 GitHub Actions 日志的提交 ID。

```bash
read -rsp "LiteLLM administrator key: " LITELLM_MASTER_KEY
echo
read -rp "Submission ID: " SUBMISSION_ID

curl --fail-with-body "$LITELLM_URL/skill-hub/submissions/$SUBMISSION_ID" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY"
```

检查 `submission.status` 是否为 `pending_review`。确认 `submission.submitted_by`，并把 `submission.proposal` 与 `current_skill` 比对。对新建技能而言，`current_skill` 为 `null`。

如果 `submission.has_archive` 为 `true`，可以下载 ZIP 并检查其内容。你也可以在批准前[扫描这次提交](#可选的安全扫描)。

```bash
curl --fail-with-body "$LITELLM_URL/skill-hub/submissions/$SUBMISSION_ID/archive" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -o submitted-skill.zip
```

### 批准已审查的版本

把 `0` 替换为你审查过的 `submission.revision`。对省略 `revision` 的较老网关，发送不带请求体的请求即可。

```bash
curl --fail-with-body -X PUT "$LITELLM_URL/skill-hub/submissions/$SUBMISSION_ID/approve" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{"expected_revision":0}'
```

预期返回 `"action": "approved"` 与已发布的 `skill`。如果收到 `409`，请重新加载这次提交，并与最新发布的技能比对后再重试。

要拒绝提案，把 `/approve` 换成 `/reject`。可以在 JSON 请求体里附带 `reason`。预期返回 `"action": "rejected"` 与 `"skill": null`。

### 找不到提交 ID 时

列出待处理提案，按技能名称与提交者进行匹配。

```bash
curl --fail-with-body "$LITELLM_URL/skill-hub/submissions?status=pending_review&limit=20&offset=0" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY"
```

用匹配条目的 `id` 作为 `SUBMISSION_ID`。当 `has_more` 为 true 时，把 `offset` 增加该页的 `count` 并重复请求。

每个成员最多同时拥有 20 个待处理提案，以及 50 MiB 的待处理元数据与压缩包。如果在任一上限收到 `429`，请让管理员审查待处理提案。现有的 `/claude-code/plugins` 写路由仍然仅限管理员。

## 可选的安全扫描

把 [SkillSpector 适配器](https://github.com/BerriAI/litellm/tree/main/litellm/proxy/discovery_endpoints/skill_scanner_adapter)部署在独立服务上，并在网关环境中配置其共享密钥。

```yaml title="config.yaml"
general_settings:
  skill_scanner:
    endpoint: https://scanner.example.com/scan
    api_key_env: SKILL_SCANNER_API_KEY
    use_llm: false
    timeout_seconds: 180
```

端点需使用网关可达的 HTTPS 地址；本地开发可用 HTTP 回环。要做语义分析，请设置 `use_llm: true`，并在 scanner 主机上配置提供商凭证。

审查待处理提案之前，代理管理员可以在审查对话框中选择 **Scan for threats**，或使用 API。

```bash
curl --fail-with-body -X POST "$LITELLM_URL/skill-hub/submissions/$SUBMISSION_ID/scan" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY"

curl --fail-with-body "$LITELLM_URL/skill-hub/submissions/$SUBMISSION_ID/scan" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY"
```

两个响应都包含 `configured` 与 `scan`。反复 GET，直到 `scan.status` 变为 `completed` 或 `failed`。对完成的扫描，请审阅发现项、风险评分、扫描模式、局限性以及 `report.complete`。对失败的扫描，阅读 `scan.error`。报告需要管理员权限。用 POST 重试失败或中断的扫描，每次尝试都会覆盖上一次结果。缺少 scanner 配置时 POST 返回 `503`；GET 会保留已保存的报告。

无论是否扫描，都由管理员决定批准或拒绝。scanner 检查的是已存储的 ZIP 字节；远程来源的报告描述的是扫描时刻的来源状态。在信任一个技能之前，请先审阅发现项。

## 下载计数与历史

目录的读者可以看到下载总量。`GET /skill-hub/skills` 会为调用者可见的技能包含 `download_count`。要获取总量与经过认证的历史，请使用代理管理员密钥。

```bash
curl --fail-with-body "$LITELLM_URL/skill-hub/skills/pdf-summarizer/downloads?limit=25" \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY"
```

响应包含 `total_downloads`、`anonymous_downloads`、`downloads` 与 `next_cursor`。把非 null 的 `next_cursor` 作为 `cursor` 传入，即可获取下一页。事件包含 `downloaded_at`、`version`、`digest`，以及可用的用户、密钥别名与团队标识。该端点仅限管理员。

计数从你部署追踪功能时开始，包括通过网关发起的重复请求——可移植、Claude 兼容与保留版本 ZIP 请求都算在内。匿名请求会计入总量，但不产生单独事件。使用共享密钥时，你能识别密钥的属主，却无法区分其下的各个用户。LiteLLM 不追踪外部下载、已完成的安装或执行情况。

## 后续步骤

- [每次合并后同步 GitHub 技能](./github.md)。
- [管理已发布技能的访问权限](./access.md)。
