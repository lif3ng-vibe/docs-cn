# 独立于运行时固定目录修订

从运行时 19.10.1 开始，AAS 无需安装新的 CLI 或 MCP（Model Context Protocol，MCP）发布版本，即可加载兼容的目录修订。既有安装会继续使用其内嵌目录，直到你显式选择另一个修订。任何内容都不会自动更新。

运行时有一个软件版本，例如 `19.10.1`。独立目录有自己的修订号、来源提交和内容摘要。请读取随对应 `catalog-vREVISION` GitHub 发布版本附带的 `catalog-release.json`，它标明了归档的确切完整性与最低兼容运行时；不要用来自不可信消息的完整性值替代。

## 导入已验证的目录数据

使用显式的绝对缓存目录，以及已发布描述符中的确切修订与 SRI：

```sh
aas catalog update --cache-root /absolute/aas-cache --revision CATALOG_REVISION --integrity 'EXACT_SHA512_SRI'
```

将两处大写占位符替换为已发布的值。此操作导入目录数据和完整的技能支持文件；它不会更改任何宿主配置，也不会把技能安装到项目中。下载器在将缓存条目转正之前，会校验完整性、schema、完整的资产摘要以及运行时兼容性。修订不匹配、归档被改动或运行时不兼容都会导致失败，且不会替换既有目录。

对于已经从发布版本下载好的归档，追加 `--archive /absolute/catalog.tgz`；同样的完整性与兼容性检查仍然适用。一旦完成缓存，目录即可离线使用。

## 检查已缓存的目录

单独运行 `aas catalog status` 报告的是内置目录。要检查某个缓存副本，请提供它的缓存根目录、修订号以及导入时返回的目录摘要。也可以按需追加发布描述符中的预期归档完整性值。

```sh
aas catalog status --cache-root /absolute/aas-cache --version CATALOG_REVISION --digest 'EXACT_CATALOG_DIGEST' --integrity 'EXACT_SHA512_SRI'
```

结果请查看 `cached.status`（`verified`、`missing` 或 `invalid`）。只传 `--integrity` 不会指定缓存条目，会产生 CLI 用法错误。

## 固定本地 MCP

使用导入返回的目录摘要预览配置补丁：

```sh
aas mcp configure --host codex --scope user --config /absolute/codex/config.toml --cache-root /absolute/aas-cache --version 19.10.1 --catalog-digest 'EXACT_CATALOG_DIGEST'
```

将路径和摘要替换为你自己的值。Claude 请使用 `--host claude`。在提供该命令返回的审批摘要之前，先检查拟议的补丁和确切的运行时标识。仅导入目录永远不会批准宿主变更。配置更新与运行中客户端的会话重载是两个独立的动作。

MCP 在本地读取已固定的经验证目录和技能文件。它在搜索或读取时不会获取更新的修订，也不会执行捆绑的技能脚本。

## 保留并回滚选择

创建技术栈时显式指定 `--catalog-digest` 和 `--cache-root`。技术栈清单记录目录标识，而独立目录的计划还额外要求 `--runtime-version`，用于选择一个单独验证过的兼容运行时。请保留 [AAS Core](aas-core.md) 中描述的运行时缓存标识与审批流程。

不同的目录摘要需要新的技术栈清单和计划；旧的已批准计划绝不会静默跟随更新的目录。之前的经验证目录修订在缓存中仍可独立寻址。要回滚，请显式选择之前的摘要、重新生成计划，并审阅由此产生的变更。不要编辑缓存文件，也不要覆盖不可变的发布版本修订。

## 分发边界

仅目录的发布不会提升或重新发布 npm。仓库中的 Codex/Claude 插件市场快照仍与最后一次准备的运行时分发保持对齐；此目录更新命令不会静默更新已安装的市场插件。源 `main` 分支可能包含比这些分发快照更新的技能。线上目录的 `catalog-release.json` 标明独立部署的修订。
