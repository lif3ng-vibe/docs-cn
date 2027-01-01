# B5 锚点映射——backup.md（B5 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
上游 docs/backup.md（256 行）：H1 `Backups and remote git mirror` 落进 frontmatter title「备份与远程 git 镜像」，H1 不在正文重复。中文成品 141 行，7 个 ## 节、1 张 10 行三列表格（表头译、目录/取值列保留）、2 个代码块（数据目录树与 `.gitignore`，条目/通配不译、`#` 注释译）、1 个 bash 块，逐段完整翻译（对照脚本按节对齐：段落/表格行/列表项/引用块计数逐一相等，无跳段；开头 blockquote 上游 6 行折行合并为 1 行）。
链接处理：`docs/lifecycle-ops.md#backup` → `/lifecycle-ops/#backup`（×2）、`lifecycle-ops.md#reindex` → `/lifecycle-ops/#reindex`（×2）、`docs/deploy.md#backups` → `/deploy/#备份`（×3；中文 deploy 页「## Backups」→「备份」实测锚点）、`docs/ARCHITECTURE.md` → `/architecture/`、`docs/examples/backup/`（README）→ `/example-backup/`（×3，B7 尚未落地页，按约定页级链接）、`docs/airgapped-install.md` → `/airgapped-install/`、`docs/local-embeddings.md` → `/local-embeddings/`（×2，B7 尚未落地页）；上游仓库根文件 `AGENTS.md`、`SECURITY.md` 不在站内 slug 清单，按约定外链化为上游 GitHub blob 绝对链接（`SECURITY.md` 另有一处仅随上游以内联代码提及，未造链接）。页内无自锚；入站引用（index.md「备份」、deploy.md）均为页面级 `/backup/`。

## What the data dir contains, and what to back up | 数据目录里有什么，以及该备份什么 | 数据目录里有什么以及该备份什么
## Security: what ends up in your wiki | 安全：什么会最终进入你的 wiki | 安全什么会最终进入你的-wiki
## Backing up the wiki to a remote git repository | 把 wiki 备份到远程 git 仓库 | 把-wiki-备份到远程-git-仓库
## Backing up a wiki/config mirror plus SQLite snapshot | 备份 wiki/config 镜像外加 SQLite 快照 | 备份-wikiconfig-镜像外加-sqlite-快照
## Restoring from a mirror repository | 从镜像仓库恢复 | 从镜像仓库恢复
## Security posture | 安全姿态 | 安全姿态
## Related documents | 相关文档 | 相关文档
