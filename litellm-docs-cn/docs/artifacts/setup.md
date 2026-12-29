---
description: 在网关上启用 LiteLLM Artifacts、检查密钥权限，并为页面选择 Postgres、S3 或 Azure Blob 存储作为存储后端。
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 配置 Artifacts

<SinceVersion v="1.115.0" />

## 启用 Artifacts

Artifacts 默认关闭。先把网关连接到 Postgres，再以代理管理员身份登录仪表板（Admin UI），打开 **Artifacts** 并选择 **Enable Artifacts**。之后你就可以立即[发布私有页面](../mcp_artifacts.md#publish-a-page)。

要在 `config.yaml` 中管理启用状态，请把下面的设置加入现有的 `general_settings`，然后重启网关。

```yaml
general_settings:
  artifacts_enabled: true
```

显式设置的 `true` 或 `false` 优先于仪表板开关。关闭 Artifacts 会停止发布功能，也无法再访问已存储的页面；重新开启后访问随之恢复。

如果你的网关部署在反向代理之后，请把 `PROXY_BASE_URL` 设置为读者使用的外部网关 URL（包含路径前缀）。否则 LiteLLM 会基于请求 URL 构造链接。

## 哪些密钥可以使用 Artifacts

请使用属于已有网关用户的密钥。该用户的任意符合条件的密钥都可以跨团队管理其页面。密钥所属的团队决定新建 Artifacts 归属的团队。

主 `/mcp` 端点会暴露内置的 `artifacts` 服务器，并受 [MCP 权限](../mcp_grant_access.md)约束。如果你把连接限制到特定服务器、某个工具集（toolset）或某个 OAuth 资源，请把 `artifacts` 纳入其范围。带有 `no-mcp-servers` 的密钥无法使用这些工具。

管理员密钥在通过 MCP 发布、共享或删除时也以其所有者身份执行。要管理其他用户的页面，请使用[仪表板](./sharing.md#who-can-open-a-page)。

## 存储

默认情况下，Postgres 同时存储元数据和页面内容。除非你想把页面内容迁移到对象存储，否则可以跳过本节。请保持 Postgres 连接以进行所有权与访问检查。读者打开的是网关链接，因此存储桶或容器可以保持私有。

在 `config.yaml` 的 `general_settings` 下加入相应设置，然后重启网关。

<Tabs>
<TabItem value="s3" label="S3 及 S3 兼容存储">

替换示例中的存储桶与区域。对于 S3 兼容服务，还需把 `s3_endpoint_url` 设置为它的端点。

```yaml
general_settings:
  artifact_settings:
    storage_backend: s3
    s3_bucket_name: example-artifacts
    s3_region_name: us-east-1
    s3_path: artifacts
```

网关使用 AWS SDK 凭证链。请在该前缀上授予 `s3:PutObject`、`s3:GetObject` 和 `s3:DeleteObject` 权限。如果你启用了存储桶版本控制，请添加一条生命周期规则，让被替换或删除页面的非当前版本过期。

</TabItem>
<TabItem value="azure" label="Azure Blob Storage">

```yaml
general_settings:
  artifact_settings:
    storage_backend: azure_storage
```

请使用与 [Azure Blob Storage 回调](../proxy/logging.md#azure-blob-storage)相同的环境变量来设置网关的账户、容器与凭证。

</TabItem>
</Tabs>

发布一个测试页面并打开它，然后检查存储中是否出现了新对象。已存在于 Postgres 中的页面会在重新发布时迁移到存储桶。在切换存储桶或后端之前，请规划好旧存储桶中页面的重新发布——切换后这些页面可能变得不可读。

## 设置参考

这些字段直接放在 `general_settings.artifact_settings` 之下。配置无效时 Artifacts 会保持禁用，并记录一条错误日志。

| 设置 | 默认值 | 用途 |
|---|---|---|
| `storage_backend` | `litellm_db` | 把内容存储在 Postgres、`s3` 或 `azure_storage`。 |
| `s3_bucket_name`、`s3_region_name` | 未设置 | S3 必填的两项。 |
| `s3_path` | `artifacts` | 对象键前缀。 |
| `s3_endpoint_url` | 未设置 | 自定义 S3 端点。 |
| `allow_public_links` | `false` | 允许所有者选择 **Public link**。关闭后会挂起已有的公开链接。 |
| `max_artifacts_per_user` | `200` | 每个所有者的页面上限。更新页面不会额外占用名额。 |
| `allowed_link_domains`、`allowed_image_domains`、`allowed_data_origins` | 未在仪表板设置时为关闭 | 控制[外部内容](./viewer.md)。每个显式列表都会覆盖其对应的仪表板设置。 |

每个页面最多包含 3 MiB 的 UTF-8 内容，标题最多 200 个字符。要限制可见人群，请[设置共享限制](./sharing-limits.md)。

## 防护栏与日志

[调用前与调用中的 MCP 防护栏（guardrails）](../mcp_guardrail.md)可以阻止或改写内容，包括文件上传组装出的文档。调用后防护栏则检查结果。消费日志会记录 MCP 工具与文档大小，内容会被脱敏。密钥、团队和用户级速率限制同样作用于工具调用。

如果你限制了 `allowed_routes`，读者需要 `/artifact/list` 和 `/artifact/{artifact_id}`。如果启用了公开链接，请对 `/public/artifact` 应用边缘速率限制——访客无需密钥即可使用该路由。

## 清理

删除团队时，页面保留在其所有者名下，团队访问随之结束。删除用户会同时从 Postgres 移除其页面与邀请。替换或删除页面时，LiteLLM 会移除旧对象。用户删除或清理失败后对象可能残留。删除无用对象前，请将前缀下的对象与 `LiteLLM_ArtifactTable.storage_url` 进行比对。

## 故障排查

| 现象 | 检查项 |
|---|---|
| 工具可见，但发布时提示 Artifacts 已禁用 | 检查仪表板开关以及显式设置的 `artifacts_enabled` 值。仅列出工具并不能确认已启用。 |
| 没有 Artifacts 工具 | 检查数据库连通性、密钥所属用户、服务器范围以及工具授权，然后重新连接 MCP 客户端。 |
| 只缺 `litellm_publish_files` | 检查[共享的 Redis 与两个发布权限](./files.md#gateway-setup)。 |
| 读者无法打开链接 | 用被邀请的账户登录，检查可见性、当前成员关系与共享限制。对不存在和不可访问的页面，网关返回相同的 404。 |
