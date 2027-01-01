---
title: "备份与远程 git 镜像"
description: "本机 `ai-memory backup --to <tarball>` 快照之外的备份模式：把已经是 git 仓库的 wiki 推给你自己的远程镜像、用示例脚本排期 wiki/config 镜像加在线 SQLite 快照，以及恢复步骤与镜像推送的安全注意事项。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/backup.md"
---


> 本文档覆盖 [`docs/lifecycle-ops.md#backup`](/lifecycle-ops/#backup) 所记录的本机 `ai-memory backup --to <tarball>` 快照，以及 [`docs/deploy.md#backups`](/deploy/#备份) 里那个「时间点一致性」`scp` 惯用法之外的备份模式。如果你已经有一套可用的 tarball 流程，就把本文当作又一个额外的层。

本机 tarball 是一个在线的**数据快照**，不是一份完整的主机搬迁归档。它包含 `wiki/`、一份一致的 SQLite 快照，以及数据目录里的那个 `config.toml`。它刻意省略根级与钩子凭据文件、外部服务配置、`raw/`、日志与模型。要做主机搬迁，请遵循 [`docs/lifecycle-ops.md#backup`](/lifecycle-ops/#backup) 里的配套材料清单；把机密放在单独保护的备份里，并在目的地重装钩子/MCP 接线。

ai-memory 的 wiki 目录是一个真正的 git 仓库。每一次整编环节都经 libgit2 写一个检查点（见 [`AGENTS.md`](https://github.com/akitaonrails/ai-memory/blob/main/AGENTS.md) 的横切不变量 #10，与 [`docs/ARCHITECTURE.md`](/architecture/) 的 wiki 设计笔记）。这意味着远程备份配置的一半已经替你做好了：wiki 有自己的提交历史，可以推送到你拥有的任何 git remote。钩子事件台账（`log.md` 与 `log-YYYY-MM.md`）不被提交，所以一个只推送 wiki git 历史的镜像会漏掉它们；要像下文的快照示例那样把它们也复制走。本文其余部分讲的就是如何把这一切接线，还要包含什么、要排除什么，以及如何排期。

## 数据目录里有什么，以及该备份什么

`ai-memory status` 会打印解析出的数据目录；按 [`docs/deploy.md#backups`](/deploy/#备份) 它看起来像这样：

```
data/
├── wiki/    # markdown 事实源（已经是一个 git 仓库）
├── raw/    # 不可变的会话日志台账
├── db/     # memory.sqlite（FTS5、实体、嵌入）—— 派生态
├── logs/   # 按日滚动的 tracing
└── models/ # 本地嵌入器权重（可重新下载）
```

按持久性拆分：

| 目录 | 要备份吗？ | 为什么 |
|---|---|---|
| `wiki/` | **要，永远要。** | Markdown 事实源。不可替代。已经是一个 git 仓库。 |
| `raw/` | 想要完整台账就要；想要小镜像就不要。 | 不可变的观察日志。对重建会话历史有用；维持 wiki 正常工作并不需要它。 |
| `db/` | **不要。** | 从 `wiki/` 派生的 SQLite 索引。可经 `ai-memory reindex` 重建；见 [`lifecycle-ops.md#reindex`](/lifecycle-ops/#reindex)。把一个 WAL 模式的 SQLite 数据库提交进 git，还会在每次写入时浪费空间。 |
| `logs/` | 不要。 | tracing 输出；没有持久价值的东西。 |
| `models/` | 不要。 | 本地嵌入器权重，sha256 钉死，按 [`local-embeddings.md`](/local-embeddings/) 在首次启动时重新下载。 |
| `.serve.lock` | 不要。 | 服务器的 pidfile。 |
| `auth-tokens/`、`auth-token`、`auth-header` | **不要——绝不。** | 明文 bearer token 与钩子的 `Authorization` 头（模式 `0600`）。它们授予对服务器的完整访问权；一次镜像推送就会把它们泄漏出去。随附的 `.gitignore` 与 `ai-memory-snapshot.sh` 排除它们。 |
| `hook-spool/` | 不要。 | 投递前的钩子暂存（spool）：瞬态，投递后被排放（drain），且可能持有未净化的载荷文本。持久的记忆住在 `wiki/` 与 `raw/` 里。 |
| `config.toml` 与 `~/.config/ai-memory/` 下的 env 文件 | 要，减去机密。 | 提供方配置对复现一次安装有用；API key env 文件（`*.env`）、OAuth token（`auth.json`）与私有 CA 捆绑绝不能落进镜像。 |

如果你还需要 SQLite 索引来做到近乎即时的恢复（而不是恢复之后再跑 `reindex`），就把 git 镜像与周期性的 `ai-memory backup --to <tarball>` 配对，并把 tarball 收藏在第二个位置（外置磁盘、网络共享，或 WSL2 上经 `/mnt/c/` 的 Windows 侧文件系统）。

## 安全：什么会最终进入你的 wiki

配置远程之前先读这一节。先决定什么东西离开你的机器是可以接受的，再挑选与之匹配的备份形态。

wiki 会捕获**编码智能体在会话期间看到的一切**里被 ai-memory 净化器归类为要存储的观察：用户提示、工具输入与输出、整编写入的页面正文。净化器剥除明显的凭据（见 `SECURITY.md`），但它无法证明每个提示或工具响应都安全可存。实践中这意味着：只要任何用户曾把一个 API key、一个密码、一个私有客户名、一条客户记录，或一个他们视为敏感的文件路径粘贴进被捕获的会话，它就在 wiki 树的磁盘上，而你推送的任何东西都会带着它。

对任何远程目标，即使是你控制的某个服务上的私有仓库，也要假设接收方有一个操作者或管理员能读到内容。雇主管理的云端仓库（GitHub Enterprise、GitLab self-hosted、Bitbucket Data Center）可能被管理员例行审计，而共享账号上一个对你私有的仓库，仍由管理该账号的人可读。

**建议的排除项**，在上文已覆盖的派生态与机密文件规则之外。镜像仓库的 `.gitignore` 至少应带上：

```
# 提供方凭据与 OAuth 材料——绝不推送
config/*.env
config/*.key
config/*.pem
config/auth.json
config/.secrets

# 派生索引与可下载状态
data/models/
data/db/
data/logs/
data/.serve.lock
```

[`docs/examples/backup/`](/example-backup/) 下的示例 `.gitignore` 已经自带这份清单；为任何安装特定的东西扩充它（宿主侧证书、私有 CA 捆绑、云凭据文件、站点特定的 env 文件）。

**当 wiki 内容敏感到不能以文本形式存到远程时的替代方案**；按你的威胁模型挑一个：

- **加密归档到对象存储。** 把数据目录做成 `restic` 或 `borg` 快照推到私有对象存储（S3、Backblaze B2、Wasabi，或自托管的 MinIO），用口令派生的加密密钥。内容以密文离开宿主；对象存储的操作者看到的是密文。
- **镜像仓库内的选择性加密。** 在已知携带敏感材料的路径上（比如 `data/wiki/**/*.md`）用 `git-crypt`，既保留 git 远程工作流，又在推送前加密 blob。要在第一次提交之前设置好密钥；对既有历史的追溯加密是手工活。
- **`age` 加密的 tarball 放到第二个位置。** 比 `restic`/`borg` 简单，没有状态文件：把 `tar czf - <data-dir>` 的输出经 `age -R <recipients>` 管道传输，把密文放到外置磁盘或网络共享上。
- **仅本地备份，无远程。** 把加密 tarball 轮换到一块放在异地的外置 USB 盘上；放弃远程 git 的便利，换取零第三方暴露。

如果 wiki 内容没有比你的项目源码仓库里已有的东西更敏感，一个私有镜像仓库就够了。本节针对的是它确实更敏感的情况。

## 把 wiki 备份到远程 git 仓库

wiki 已经是一个 git 仓库。如果你唯一的目标是异地的 *wiki* 存储，加一个 remote 再推送就够了：

```bash
data_dir=$(ai-memory status --json | jq -r .data_dir)
cd "$data_dir/wiki"
git remote add origin git@github.com:<you>/ai-memory-wiki.git
git push -u origin main
```

两个注意事项：

- wiki 仓库由服务器经 libgit2 写入；服务器运行期间不要对它运行交互式 git 操作（rebase、merge、force-push）。只读命令（`git log`、`git show`、`git push`）是安全的。
- wiki 逐字携带页面正文，包括模型合成的任何内容。像对待任何项目源码一样对待这个远程：私有仓库、限制性的访问控制。

## 备份 wiki/config 镜像外加 SQLite 快照

对于有排期的异地副本，把 wiki 与选定的配置镜像进一个私有 git 仓库，然后向运行中的服务器要一份独立的、一致的 SQLite 快照。镜像刻意不完整；快照携带的是 `reindex` 无法重建的仅 DB 状态。任一副本都可能含有机密或私有记忆，必须相应地加以保护。

一个完整的示例住在 [`docs/examples/backup/`](/example-backup/)，由这些组成：

- `ai-memory-snapshot.sh`：一个幂等的 rsync + `git commit && git push` + 在线 `ai-memory backup` 脚本，由环境变量驱动。
- `ai-memory-backup.service`：一个运行它的 `systemd --user` oneshot 单元。
- `ai-memory-backup.timer`：一个每日用户定时器，带随机化延迟与 `Persistent=true`，重启后错过的运行仍会触发。
- `.gitignore`：一份放进镜像仓库根的排除清单，让派生态与常见的独立机密文件不落进提交。它无法移除内联存储在 `config.toml` 里的机密。

高层流程，每天一次调用（要换节奏就调整定时器）：

1. 用 `rsync -a --delete` 把数据目录同步进镜像检出，应用针对 `models/`、`db/`、`logs/`、`.serve.lock` 的排除清单，以及 `SECRET_EXCLUDES` 里列出的任何 glob（默认 `*.env`、`auth.json`、`.secrets`、`*.pem`、`*.key`、`*.crt`）。
2. 用 `rsync -a --delete` 在同样的排除规则下同步配置目录，于是 `config.toml` 被捕获，而 env 文件、OAuth token 与私有 CA 捆绑不会。原生安装可能把它的配置放在 `DATA_SRC` 下。如果默认的 `~/.config/ai-memory/` 缺席，就跳过这次单独复制并保留之前已镜像的 `config/` 文件。被 `CFG_SRC` 显式点名的目录必须存在。
3. 有变化就 `git add -A && git commit -m "auto: snapshot $(date +%F)"`；没有增量就跳过。
4. 带超时地 `git push origin main`。每次运行都尝试推送，这样即使没有变化，先前未推送的提交也能到达镜像。
5. 运行 `ai-memory backup --to $TARBALL_DIR/ai-memory-$(date +%F).tar.gz`，让 SQLite 经其在线备份 API 复制，而不是与活动的 WAL 赛跑。模型不包含在内；恢复之后重新下载它们。
6. 在保留窗口内轮换旧 tarball 与旧脚本日志（默认 30 天）。

一次失败的镜像推送仍允许在线备份与轮换照常运行。脚本返回非零状态，好让调度器能报告失败。

安装与启用步骤，以及非 systemd 的等价物（macOS launchd、经 WSL 的 Windows 任务计划程序、Docker sidecar），见示例目录的 [README](/example-backup/)。

## 从镜像仓库恢复

镜像仓库是数据目录减去派生态的一份副本。从它恢复完整的 ai-memory 安装是两步：

1. 把镜像克隆到目标宿主。把 `data/` rsync 到 ai-memory 数据目录，如果镜像有 `config/` 子树，就把它复制到配置目录。
2. 从恢复出的 markdown 重建 SQLite 索引：[`lifecycle-ops.md#reindex`](/lifecycle-ops/#reindex) 逐步讲了这个。会话、观察、交接、用户/token、审计行与嵌入只存在于 DB 里，`reindex` 不会重建它们。对那些，从配对的 tarball 恢复：`ai-memory restore --from <tarball> --data-dir <path> --force`。

## 安全姿态

远程同步是你自己的通道，不是 ai-memory 的。这一点在 [`SECURITY.md`](https://github.com/akitaonrails/ai-memory/blob/main/SECURITY.md) 里被显式点出（v1 范围之外的「Remote sync security」）。实践中的含义：

- **永远私有仓库。** ai-memory 逐字捕获提示、工具调用与合成的页面正文，与你会当作项目源码对待的内容相同。
- **最小权限的推送凭据。** 优先用 SSH deploy key，或一个只限定到镜像仓库的细粒度个人访问 token。按你轮换其他长寿命推送凭据的同一节奏轮换它。
- **显式的机密排除。** 示例脚本排除匹配 `SECRET_EXCLUDES` 的文件（默认 `*.env`、`auth.json`、`.secrets`、`*.pem`、`*.key`、`*.crt`），建议的镜像仓库 `.gitignore` 匹配同一集合。把任何其他安装特定的东西（私有 CA 捆绑、宿主侧证书、云凭据文件）加进两份清单。这些路径规则不检查 TOML：内联存储在 `config.toml` 里的 `[auth]` token、`token_pepper` 或敏感 LLM 头会被提交。把它们从镜像移除，或者加密并以访问控制把仓库当作机密库对待。
- **静态加密不在 ai-memory 范围之内。** 如果你的威胁模型需要它，要么把镜像放在一个加密的远程上（`git-crypt`、GitLab 的组级加密、TLS 加磁盘加密的自托管 Gitea），要么在把 tarball 放到 `TARBALL_DIR` 之前先用 `gpg --encrypt` 归档它们。

## 相关文档

- [`docs/lifecycle-ops.md`](/lifecycle-ops/)：`ai-memory backup`、`restore`、`restore-page`、`reset`、`reindex` 参考。
- [`docs/deploy.md#backups`](/deploy/#备份)：本机 tarball 流程，与 Docker 部署的「`scp` 到笔记本」惯用法。
- [`docs/airgapped-install.md`](/airgapped-install/)：离线安装，包括「远程 git 同步是用户自有的管道设施」这一提示。
- [`SECURITY.md`](https://github.com/akitaonrails/ai-memory/blob/main/SECURITY.md)：本文展开为完整走查的那条「Remote sync security」范围外注记。
- [`docs/local-embeddings.md`](/local-embeddings/)：`models/` 如何被抓取并钉死（为什么它不需要进镜像）。
