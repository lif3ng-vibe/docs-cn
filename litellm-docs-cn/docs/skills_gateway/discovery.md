---
title: 在 Codex 与 Claude Code 中安装公开技能
sidebar_label: 公开发现索引
description: 启用公开的 Agent Skills 发现索引，查看它暴露了哪些包，并在 Codex 与 Claude Code 中安装技能。
---

# 在 Codex 与 Claude Code 中安装公开技能

<SinceVersion v="1.102.0" />

使用公开的 Agent Skills 发现索引，在 Codex 与 Claude Code 中安装技能。私有技能请[用授权密钥下载 ZIP 包](./api.md#browse-and-download)或[使用 Claude Code marketplace](./claude_code.md#use-private-skills)。

## 选择要暴露哪些技能

<SinceVersion v="1.110.0" /> Skills Hub 贡献通过 `/skill-hub/skills/upload` 或 `/skill-hub/skills/import` 创建的公开包。已有的托管 Claude 上传内容在有效时可以使用 Skills Hub 下载 API，但不会自动出现在这个索引里。

该索引也会保留通过 [`/v1/skills`](../skills.md)（带 `custom_llm_provider=litellm_proxy`）上传到代理自有存储的技能。那套兼容提供商的 API 与其存储仍与 Hub API 相互独立。合并后的索引最多包含 1,000 个技能，托管存储条目保持优先。名称冲突的技能会获得唯一的安装别名，原始 `SKILL.md` 保持不变。

:::warning 公开访问

索引默认关闭。一旦启用索引，任何能访问代理的人都可以从托管的 `/v1/skills` 存储下载可安装的技能。

Skills Hub 包只有在自身为公开、且 `general_settings.claude_code_marketplace_auth_required` 关闭时才会出现。marketplace 认证不会限制托管存储。

:::

## 启用索引

把这项设置加入网关配置，然后重启代理。

```yaml title="config.yaml"
litellm_settings:
  public_skills_index: true
```

把 `https://your-proxy` 替换成你的网关 URL。确认索引里列出了你打算共享的技能。

```bash
curl --fail-with-body https://your-proxy/.well-known/agent-skills/index.json
```

索引位于 `GET /.well-known/agent-skills/index.json`，`/.well-known/skills/index.json` 是它的别名。托管存储的归档沿用 `GET /v1/skills/{skill_id}/archive`。Hub 条目使用 `GET /skill-hub/skills/{name}/archive`。`public_skills_index` 关闭时，两个索引路由与托管存储归档路由都返回 `404`。

## 在 Codex 与 Claude Code 中安装

需要 Node.js 22.20.0 或更高版本。在项目目录下运行 [skills CLI](https://www.npmjs.com/package/skills/v/1.7.6) 列出可用技能。

```bash
npx --yes skills@1.7.6 add https://your-proxy --list
```

把 `pdf-summarizer` 替换成列表里的某个名称。下一条命令会把该包复制进项目，供两个智能体使用。

```bash
npx --yes skills@1.7.6 add https://your-proxy \
  --skill pdf-summarizer --agent codex claude-code --copy --yes
```

[锁定版本 CLI 的 well-known 提供商](https://github.com/vercel-labs/skills/blob/7a5e920bead4b1039a6d6df5d7e1163b7b09423a/src/providers/wellknown.ts)在抓取索引或归档 URL 时不发送任何 LiteLLM 认证头。因此这条安装流程要求对所选包开放匿名访问。
