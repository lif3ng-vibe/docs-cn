---
title: "升级到 2.0"
description: "2.0 把 wiki 的磁盘格式改为 Open Knowledge Format v0.2；升级是自动的、只在备份成功之后运行，并且可回退——本页讲会发生什么、以及如何退回去。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/MIGRATION-2.0.md"
---


正在把一个 2.x 实例升级到 3.0？见[升级到 3.0](/upgrading-to-30/)。

2.0 把 wiki 的磁盘格式改为 [Open Knowledge Format v0.2](/okf/)（OKF）。升级是自动的，只在备份成功之后运行，并且可回退。本页描述会发生什么，以及如何退回去。

> **安全归档是真正的迁移前恢复点。** 它写在 SQLite schema 向前迁移**之前**（#633），所以它的 `db/` 仍处于 1.x schema，恢复它就能让你再次启动旧的 1.x 二进制。（更早的 2.0.x 构建在 DB 迁移*之后*才取这份归档，使其只能用于 2.x；已在 2.0.3 修复。）

## 2.0 首次启动时会发生什么

当 `ai-memory serve` 在一个由 1.x 创建的数据目录上启动时，一次性的 wiki 迁移会在服务器接受任何流量之前运行：

1. **先取一份完整备份，否则什么都不会发生。** 整个数据目录（wiki 文件、SQLite 数据库、配置）被压缩成你主目录里一个带时间戳的归档：

   ```
   ~/ai-memory-backup-okf-v0.2-<date>.tar.gz
   ```

   如果那个名字已经存在，会在 `.tar.gz` 之前加一个数字后缀。既有归档绝不被覆盖，包括两个安装共享同一目的地并在同一秒内迁移的情况。回执（receipt）记录为本次安装预留的确切路径。

   如果你的主目录空间紧张，启动前设 `AI_MEMORY_BACKUP_DIR=/somewhere/else`；目的地必须在数据目录之外。

   归档会被 flush 并 fsync，然后重新打开并校验。**如果备份无法写入或无法通过校验，迁移中止、服务器拒绝启动**。你的数据分毫未动，报错会说明原因。

   遍历会跳过运行期的 `.serve.lock` 文件（及其 `.serve.lock.holder` 伴随文件），所以 Windows 上见过的那种首次启动中止不可能再发生：在那里，同一个 `serve` 进程用一个强制的排他 `LockFileEx` 持有该锁，曾让备份读取以 `os error 33` 失败。如果你在 2.0.0/2.0.1 上仍然碰到它，丢弃容器/进程（或者用 `serve --force` 在前 64 KiB 之上放一个字节区间诱饵锁）即可解锁这次一次性迁移；后续补丁会发布这些说明。

2. wiki 的 git 历史得到一个 `pre-okf-migration checkpoint` 提交。

3. 每个页面的 frontmatter 被**就地**重写：同样的页面 id、同样的版本行，正文不动、时间戳不动。没有页面被新版本取代（supersession），嵌入（embedding）仍然有效，没有任何东西看起来像刚被编辑过。

4. 每个项目目录都获得一个声明 `okf_version: "0.2"` 的 `index.md`（仅当尚不存在时）。

5. 一个 `okf-migration` git 提交记录整个重写。

迁移是幂等的：重启服务器不会重跑任何东西，也绝不做第二次备份。全新安装跳过以上全部，包括备份。

## 默认开启嵌入

2.0 还为从未配置过嵌入提供方（embedding provider）的安装打开[本地嵌入（local embeddings）](/local-embeddings/)：首次启动在后台下载约 87 MB 的模型（校验和钉住，放到 `<data_dir>/models/`），下一次启动启用混合搜索，既有页面由一个启动补跑（backfill）自动完成嵌入。没有任何数据离开这台机器，因为推理在进程内完成。无法取回模型的宿主保持旧的仅 FTS 行为，并给出警告。用 `embedding_provider = "none"` 选择退出；配置了提供方的安装不受影响。

## 在服务器或容器中运行（docker 部署）

容器里主目录是**易失的（ephemeral）**。它活在容器层里，下一次 `docker compose up -d` 重建时就会被销毁，从而悄悄丢掉安全归档。迁移会探测容器（官方镜像的 `AI_MEMORY_IN_CONTAINER`，或 `/.dockerenv` / `/run/.containerenv`），并默认把归档改放到持久数据卷上：

```
/data/backups/ai-memory-backup-okf-v0.2-<date>.tar.gz
```

归档随数据卷在重新部署后幸存，且 backups 目录本身被排除在归档之外。要把它拷出宿主：

```bash
docker cp ai-memory:/data/backups/ai-memory-backup-okf-v0.2-<date>.tar.gz .
# 或者直接从数据卷的宿主路径读取
```

设了 `AI_MEMORY_BACKUP_DIR` 时它仍然优先（愿意的话把它指向另一个挂载的卷）。无论从容器内还是容器外删除归档，都会清除主页提示，与工作站上一样。

## 迁移之后

首次访问 wiki 主页会打开一个一次性对话框，解释这次升级与恢复步骤，并带一个「不再向我显示」复选框（按浏览器记忆；未来一次迁移会再次显示）。另外，在你删除归档文件之前，一条横幅会一直显示归档的位置、大小与日期：

- **一切看起来都对？** 删除归档；提示会自行消失。
- **缺了东西？** 恢复（下文）。

愿意的话可以核验这次迁移：

```bash
ai-memory status                      # 服务器健康，页面计数不变
grep -L "^type:" <data_dir>/wiki/*/*/*/*.md   # 无输出 = 所有页面都已声明 type
```

## 恢复备份

这是最直接、也最彻底的选项。它把整个数据目录恢复到与迁移前完全一致的状态（归档在 DB schema 与 wiki 两者迁移之前取得，#633），所以你可以再次启动旧的 1.x 二进制：

```bash
# 1. 停掉服务器（docker compose down / systemctl stop ai-memory）
# 2. 把当前数据目录挪开
mv <data_dir> <data_dir>.post-migration
# 3. 把归档解开成新的数据目录
mkdir <data_dir>
tar -xzf ~/ai-memory-backup-okf-v0.2-<date>.tar.gz -C <data_dir>
# 4. 用旧的（1.x）二进制对它启动
```

第 3 步要以服务用户而不是 `root` 身份运行：以 `root` 运行的 `tar` 会让 `db/` 与 `wiki/` 归 `root` 所有，服务器随后拒绝启动（libgit2 的属主检查回答 `Permission denied`）。如果你已经以 `root` 解开了，启动二进制之前先修复：`chown -R <service-user> <data_dir>`。Docker 镜像里的服务用户是 UID 1000 的 `ai-memory`（`docker/Dockerfile`：`useradd --system --uid 1000 --user-group --home-dir /data ... ai-memory`，运行期 stage 以 `USER ai-memory` 结尾，且 `/data` 被 `chown -R ai-memory:ai-memory`），所以要么以该用户解开，要么事后 `chown -R ai-memory:ai-memory /data`。

外科手术式的替代方案（保留迁移后的工作，只回退 wiki 文件）：取 wiki git 历史里的 `pre-okf-migration checkpoint` 提交，随后运行 `ai-memory reindex`。

## 降级守卫

一个被 2.0 迁移过的数据目录会把这次迁移记进 `wiki_migrations` 表。**更新的**二进制打开**更旧的** wiki 会把它迁移过来（如上）**更3710旧的 2.0+** 二进制打开**更新的** wiki 会拒绝启动并报 `NewerWikiFormat`，而不是静默混用两种格式。（1.x 二进制早于这道守卫：它们能打开一个迁移过的目录，并容忍多余的 frontmatter，但 1.x 的新写入不会带上 OKF 键，所以避免混用。要干净地留在 1.x，就恢复迁移前归档——它在 DB 迁移之前取得，所以能在 1.x 下重新打开。）

## 分享包（bundle）

迁移之后，每个项目目录*就是*一个 OKF v0.2 包（bundle）。把一份拷贝交给任何认识 OKF 的工具，或者导出一个带全新索引、经过校验的 tarball：

```bash
ai-memory export-okf --project myproject -o myproject-bundle.tar.gz
```

导入外来包不需要任何命令：把它的 concept 文件解开到一个项目的 wiki 目录里，监视器（或 `ai-memory reindex`）就会摄取它们；它们 frontmatter 里缺的东西会在写入时补上。
