---
title: 从 Claude Code marketplace 安装技能
sidebar_label: Claude Code marketplace
description: 把 LiteLLM marketplace 添加到 Claude Code，安装公开与私有技能，并维护已有的外部来源注册。
---

# 从 Claude Code marketplace 安装技能

<SinceVersion v="1.83.3" />

把 LiteLLM marketplace 添加到 Claude Code，即可安装团队在 [Skills Hub](../skills_gateway.md) 中发布的技能。marketplace 的名称是 `litellm`。

## 开始之前

把 `https://your-proxy` 替换为你的网关 URL，把 `grill-me` 替换为一个已发布的技能。要先把技能加进来，可以[在仪表板上传 ZIP 包](./dashboard.md#upload-a-skill)，或[调用 Skills Hub API](./api.md#upload-or-import)。

## 安装一个技能 {#quick-start}

在 **AI Hub > Skill Hub** 中浏览公开技能，或使用 `GET /public/skill_hub`。公开目录也可以在 `/ui/model_hub` 的 **Skill Hub** 下查看。

在 Claude Code 中运行一次这条命令，添加 marketplace。

```
/plugin marketplace add https://your-proxy/claude-code/marketplace.json
```

按名称安装技能。

```
/plugin install grill-me@litellm
```

也可以在 shell 里使用 `claude plugin marketplace add https://your-proxy/claude-code/marketplace.json` 和 `claude plugin install grill-me@litellm`。

## 使用私有技能

请让管理员[授权](./access.md)你的密钥或团队。在一个私有的 Claude Code 会话中，把 `<LITELLM_API_KEY>` 替换为该密钥。不要把这个 URL 留在共享配置和日志里。

```text
/plugin marketplace add "https://your-proxy/claude-code/marketplace.json?key=<LITELLM_API_KEY>"
```

marketplace 会列出公开技能以及该密钥可用的私有技能。旧版的列表与详情端点使用相同的访问规则。

## 在 settings 中配置 marketplace

要通过 `~/.claude/settings.json` 分发 marketplace，请设置 `extraKnownMarketplaces`。Claude Code 要求 `source` 是一个对象，扁平的 `"source": "url"` 写法会被忽略。

```json title="~/.claude/settings.json"
{
  "extraKnownMarketplaces": {
    "litellm": {
      "source": {
        "source": "url",
        "url": "https://your-proxy/claude-code/marketplace.json"
      }
    }
  }
}
```

## 注册外部来源

对于使用 `/claude-code/plugins` 的既有集成，请把 `LITELLM_MASTER_KEY` 设置为某把代理管理员密钥。下面的示例注册了一个 Git 子目录，由 Claude Code 在开发者的电脑上抓取。

```bash
curl -X POST https://your-proxy/claude-code/plugins \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "grill-me",
    "source": {
      "source": "git-subdir",
      "url": "https://github.com/mattpocock/skills",
      "path": "skills/productivity/grill-me"
    },
    "description": "Interview skill for relentless questioning",
    "domain": "Productivity",
    "namespace": "interviews"
  }'
```

新注册默认公开。如果名称已存在，`POST` 会返回 `409`。使用 `PUT /claude-code/plugins/{name}` 更新注册。

在 **AI Hub > Skill Hub** 中选择 **Select Skills to Make Public** 可以更改可见性。也可以调用 `/disable` 下架一个技能，或调用 `/enable` 重新发布。

```bash
curl -X POST https://your-proxy/claude-code/plugins/grill-me/disable \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY"
```

## 技能字段

注册外部来源时使用这些字段。

| 字段 | 说明 |
|-------|-------------|
| `name` | 唯一的 kebab-case 标识符（`^[a-z0-9-]+$`），用于 `/plugin install <name>@litellm`。创建时设置，之后固定不变 |
| `source` | Claude Code 从哪里抓取技能。参见[来源格式](#source-formats) |
| `description` | 在 hub 中显示的简短描述 |
| `domain` | Skill Hub 中的一级分组（例如 `Engineering`、`Productivity`） |
| `namespace` | domain 内的二级分组（例如 `quality`、`meetings`） |
| `category` | marketplace 中显示的类别 |
| `keywords` | 用于搜索与筛选的标签 |
| `version` | 语义化版本。创建时默认为 `1.0.0` |
| `installation_preference` | <SinceVersion v="1.107.0" /> 可选 `available`、`auto_install` 或 `required`，以 `installationPreference` 的形式提供给 [Claude Desktop 自动安装](../tutorials/claude_code_plugin_marketplace.md#auto-install-plugins-in-claude-desktop)。需要 `archive` 来源；`auto_install` 与 `required` 还需要其 `sha256`。Claude Desktop 会把插件级的 `required` 当作 `auto_install` 对待，因此用户仍可将其移除 |
| `author` | `{"name": "...", "email": "..."}` |
| `homepage` | 主页 URL |

## 来源格式

请选择开发者电脑能访问到的来源。

| `source.source` | 必填字段 | 示例 |
|-----------------|-----------------|---------|
| `github` | `repo` | `{"source": "github", "repo": "org/repo"}` |
| `url` | `url` | `{"source": "url", "url": "https://gitlab.com/org/repo.git"}` |
| `git-subdir` | `url`、`path` | `{"source": "git-subdir", "url": "https://github.com/org/repo.git", "path": "skills/my-skill"}` |
| `archive` | `url`（HTTPS），可选 `sha256` | `{"source": "archive", "url": "https://bucket.s3.amazonaws.com/my-skill.zip", "sha256": "<64 hex chars>"}` |

`git-subdir` 路径必须是由斜杠分隔的相对段，只能包含字母、数字、点、连字符和下划线。`archive` URL 必须使用 HTTPS；`sha256` 如果提供，必须是 64 个字符的十六进制摘要。Claude Code 是在开发者的机器上从这些来源下载的，因此私有仓库与归档需要在那台机器上备好凭证。

## 旧版 API 参考 {#api-reference}

新的集成请使用 [Skills Hub API](./api.md)。在这些旧版端点中，把 `{name}` 替换为技能名称。

| 端点 | 认证 | 说明 |
|----------|------|-------------|
| `POST /claude-code/plugins` | 代理管理员 | 创建技能（名称已存在时返回 `409`） |
| `GET /claude-code/plugins` | 任意密钥 | 列出调用者可见的技能。`?enabled_only=true` 只返回公开技能 |
| `GET /claude-code/plugins/{name}` | 任意密钥 | 获取单个技能（技能已下架且未授权给调用者时返回 `403`） |
| `PUT /claude-code/plugins/{name}` | 代理管理员 | 替换技能。省略的描述性字段会重置为默认值，`installation_preference` 会被清空；省略 `version` 表示请求递增 patch 版本 |
| `POST /claude-code/plugins/{name}/enable` | 代理管理员 | 发布技能 |
| `POST /claude-code/plugins/{name}/disable` | 代理管理员 | 下架技能 |
| `DELETE /claude-code/plugins/{name}` | 代理管理员 | 删除技能 |
| `GET /public/skill_hub` | 无 | 列出公开技能 |
| `GET /claude-code/marketplace.json` | 无，或 `?key=` | Claude Code marketplace 清单。`?key=` 会加入已授权给该密钥的下架技能 |
