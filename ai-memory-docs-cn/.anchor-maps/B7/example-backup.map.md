# B7 锚点映射——example-backup.md（B7 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
上游 docs/examples/backup/README.md（96 行英文）为新增页，**站内文件名必须叫 example-backup.md**：H1 `Remote git backup example` 落进 frontmatter title「远程 git 备份示例」，H1 不在正文重复。结构 = 引言 1 段 + 走查指路 1 段 + 4 项部件清单 + 1 段数据目录说明 + 3 个 ## 节（快速开始：1 个 bash 代码块，`#` 注释按口径翻译；非 systemd 等价方案：1 段 + 3 条；安全注意：1 段），全部逐段翻译，无跳段。
本页自锚链接 0 处。站内出链：`../../backup.md` ×1 → `/backup/`（已落地页）。清单外目标一律上游 GitHub blob 绝对链接：`../../../SECURITY.md` → `https://github.com/akitaonrails/ai-memory/blob/main/SECURITY.md`；英文小节名引注沿用 backup.md 既有口径「Remote sync security」（不译）。
术语：镜像仓库（mirror repo）、在线快照（online snapshot）、脱敏（redact）、排期（schedule）、回退（fallback）；`ai-memory-snapshot.sh`、`ai-memory-backup.service/.timer`、`SECRET_EXCLUDES`、`REPO_DIR`/`DATA_SRC`/`CFG_SRC`/`TARBALL_DIR`/`LOG_DIR`、`AI_MEMORY_DATA_DIR`、`--data-dir`、`XDG_DATA_HOME`、`Persistent=true`、`StartCalendarInterval`、systemd/launchd/plist、glob 与默认排除清单取值一律不译；快速开始（Quickstart）沿用 GLOSSARY 译名。

## Quickstart | 快速开始 | 快速开始
## Non-systemd equivalents | 非 systemd 等价方案 | 非-systemd-等价方案
## Security note | 安全注意 | 安全注意
