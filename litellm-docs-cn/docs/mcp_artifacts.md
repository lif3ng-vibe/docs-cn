---
description: 从你的 MCP 客户端发布私有的 Markdown 报告或交互式 HTML 页面，在 LiteLLM 中打开它，并在不改变链接的情况下更新它。
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Artifacts

<SinceVersion v="1.115.0" />

让智能体在你的 LiteLLM 网关上发布一份报告、一篇指南或一个交互式仪表板。你会得到一个可以分享、并能就地更新的私有链接。

## 快速上手

Artifacts 默认关闭。在带 Postgres 和仪表板的网关上，代理管理员可以打开 **Artifacts** 并选择 **Enable Artifacts**。管理员也可以[在 `config.yaml` 中启用 Artifacts](https://docs.litellm.ai/docs/artifacts/setup)。

如果你的智能体已经用你的个人 LiteLLM 密钥连接到网关的 `/mcp` 端点，请直接[发布页面](#发布页面)。

### 连接你的客户端

使用属于你的网关用户的[虚拟密钥（virtual key）](./proxy/virtual_keys.md)。在启动客户端的环境中设置 `LITELLM_API_KEY`，并把 `LITELLM_BASE_URL` 设为你的网关 URL，包含所有路径前缀，末尾不带斜杠。

<Tabs>
<TabItem value="claude-code" label="Claude Code">

```bash
claude mcp add --transport http litellm "$LITELLM_BASE_URL/mcp" \
  --header 'x-litellm-api-key: Bearer ${LITELLM_API_KEY}'
```

</TabItem>
<TabItem value="codex" label="Codex">

```bash
codex mcp add litellm --url "$LITELLM_BASE_URL/mcp" \
  --bearer-token-env-var LITELLM_API_KEY
```

</TabItem>
<TabItem value="json" label="mcp.json">

这个例子用的是 Claude Code 的环境变量语法。其他客户端请使用各自的密钥引用语法。

```json
{
  "mcpServers": {
    "litellm": {
      "type": "http",
      "url": "${LITELLM_BASE_URL}/mcp",
      "headers": { "x-litellm-api-key": "Bearer ${LITELLM_API_KEY}" }
    }
  }
}
```

</TabItem>
</Tabs>

### 发布页面

在已连接网关的会话中，用示例数据试试这条提示词。

```text
Publish a private LiteLLM artifact
called "Support inbox". Chart the
daily tickets from Monday to Friday.

This week: 12, 19, 28, 21, 16
Last week: 14, 23, 11, 17, 9

Use HTML. Add a button to switch
weeks and show each week's total.
Give me the link.
```

打开链接并登录仪表板。选择 **Last week**，确认总数变成 74 张工单。要保住同一个链接，请让智能体用下一周的数据更新 **Support inbox** 这个 artifact。

![选中 Last week 且显示 74 张工单的 Support inbox 报告](/img/blog/litellm-artifacts/support-inbox.webp)

## 从自定义客户端发布 {#tools}

调用 `litellm_publish_artifact` 时传入标题、格式（`markdown` 或 `html`），并把完整文档放进 `content`。每次 artifact 工具调用都要带上 `"litellm_tool_target": "litellm_artifacts"`。

```json
{
  "litellm_tool_target": "litellm_artifacts",
  "title": "Rollout notes",
  "format": "markdown",
  "content": "# Rollout notes\n\n## Next step\n\nReview the canary after the next traffic peak."
}
```

结果包含 `url` 和 `artifact_id`。要更新页面，请带上同一个 `artifact_id` 以及新的标题、格式和完整内容。省略 `visibility` 和 `share_with` 可保持当前可见范围不变。

在 Markdown 页面里，可以用 **Outline** 跳到某个标题。选中文本并选择 **Link to selection**，即可把某一段分享给能打开该文档的人。文档发生变化后，该链接仍会打开它，并告诉读者文档已经变了。

可以用 `litellm_publish_files` [发布本地文件](https://docs.litellm.ai/docs/artifacts/files)，或在仪表板或你的智能体中[查找并分享 artifact](https://docs.litellm.ai/docs/artifacts/sharing)。要删除你拥有的页面，请带上它的 `artifact_id` 调用 `litellm_delete_artifact`，其链接随即失效。

## 存储

LiteLLM 默认把页面存进 Postgres。代理管理员可以[改用 S3 或 Azure Blob Storage](https://docs.litellm.ai/docs/artifacts/setup)、[设置分享限额](https://docs.litellm.ai/docs/artifacts/sharing-limits)，或[允许外部链接、图像和实时数据](https://docs.litellm.ai/docs/artifacts/viewer)。

如果发布失败，请检查[密钥权限与网关设置](https://docs.litellm.ai/docs/artifacts/setup)。
