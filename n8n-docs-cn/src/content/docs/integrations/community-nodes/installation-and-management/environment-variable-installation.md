---
title: "通过环境变量安装"
---


:::note
**功能可用性**

通过环境变量管理社区包的功能自 n8n 2.21.0 起可用。
:::

在自托管的 n8n 上，你可以通过环境变量管理已安装社区包的集合。n8n 每次启动都会把已安装的包与该列表对账：安装缺失的包、校正版本，并卸载不在列表中的包。用这种方法以一组固定的包引导（bootstrap）实例，例如通过部署流水线。

:::caution
**启用后会卸载不在列表中的包**

第一次以 `N8N_COMMUNITY_PACKAGES_MANAGED_BY_ENV=true` 启动 n8n 时，n8n 会卸载所有未包含在 `N8N_COMMUNITY_PACKAGES` 中的已安装社区包。如果你已经通过 UI 管理包，请在启用该变量前检查 **Community nodes** 设置页，把想保留的包添加到 `N8N_COMMUNITY_PACKAGES`。
:::

## 配置 <a id="configure"></a>

在你的 n8n 实例上设置以下环境变量，然后重启：

| 变量                                    | 类型        | 默认值  | 说明                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| --------------------------------------- | ----------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_COMMUNITY_PACKAGES_MANAGED_BY_ENV` | Boolean     | `false` | 设为 `true`，即可通过环境变量管理已安装的社区包。为 `true` 时，n8n 每次启动都会把已安装的包与 `N8N_COMMUNITY_PACKAGES` 对账：安装缺失的包、校正版本，并**卸载任何不在列表中的已安装包**。**Community nodes** 设置页会变为只读：启用该变量后，你无法从 UI 安装、更新或卸载包。 |
| `N8N_COMMUNITY_PACKAGES`                | JSON string | -       | 要安装的社区包的 JSON 数组。每个条目是一个对象，包含 `name`（必填）和可选的 `version`、`checksum` 字段。也可以把版本嵌入包名，写作 `<package-name>@<version>`。各字段的完整说明参见[环境变量安装](/integrations/community-nodes/installation-and-management/environment-variable-installation/)。                                                   |

:::note
**必须启用社区包**

`N8N_COMMUNITY_PACKAGES_ENABLED` 必须为 `true`（默认值）。如果在实例层面禁用了社区包，n8n 会忽略 `N8N_COMMUNITY_PACKAGES_MANAGED_BY_ENV`，并在启动时记录一条警告。
:::

例如：

```bash
export N8N_COMMUNITY_PACKAGES_MANAGED_BY_ENV=true
export N8N_COMMUNITY_PACKAGES='[{"name":"n8n-nodes-foo","version":"1.2.3"}]'
```

只要 `N8N_COMMUNITY_PACKAGES_MANAGED_BY_ENV` 为 `true`，**Community nodes** 设置页就是只读的：你无法从 UI 安装、更新或卸载包。

### 每个包的字段 <a id="per-package-fields"></a>

| 字段       | 类型   | 必填 | 说明                                                                                                                                                                                                                           |
| ---------- | ------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`     | string | Yes      | npm 包名。可以把版本内联在包名里，写作 `<package-name>@<version>`。这样做的话，就不要再把 `version` 字段设为不同的值——版本冲突会被 n8n 拒绝。                                       |
| `version`  | string | No       | 版本指定符。省略时，n8n 会在审核包（vetted-packages）注册表中查找该包并使用其中的版本；如果该包未经审核，n8n 会安装 npm 解析到的版本，且不会在重启之间对账该版本。 |
| `checksum` | string | No       | 解析出的 tarball 的 SHA-512 校验和（`sha512-...`）。需要同时设置 `version`。可能时 n8n 会自动从审核注册表解析校验和。                                                         |

包含全部三个字段的示例：

```json
[
  { "name": "n8n-nodes-foo", "version": "1.2.3" },
  { "name": "n8n-nodes-bar@0.5.0" },
  { "name": "n8n-nodes-baz", "version": "2.0.0", "checksum": "sha512-..." }
]
```

:::caution
**未验证的包需要校验和**

如果包不在审核包注册表中，且 `N8N_UNVERIFIED_PACKAGES_ENABLED` 为 `false`，n8n 将无法启动。可以为该包固定（pin）一个 `checksum`、把 `N8N_UNVERIFIED_PACKAGES_ENABLED=true`，或改用经过审核的包。
:::

设置环境变量的支持方式参见[配置方法](/deploy/host-n8n/configure-n8n/basic-configuration/)。

## 管理包 <a id="manage-packages"></a>

要添加、移除、升级或降级包，编辑 `N8N_COMMUNITY_PACKAGES` 后重启 n8n。n8n 会在下次启动时对账到新列表。

:::caution
**版本中的破坏性变更**

节点开发者可能在新版本中引入破坏性变更。破坏性变更指会破坏既有功能的更新。更改版本时务必小心。如果新版本引发问题，把 `version` 改回之前的值并重启 n8n 即可回滚。
:::
