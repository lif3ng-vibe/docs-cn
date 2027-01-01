---
title: "远程 git 备份示例"
description: "按每日节奏把一份 ai-memory 安装推送到远程 git 仓库的示例脚本与 unit 文件，并在第二个位置保留一份在线 `ai-memory backup` 快照。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/examples/backup/README.md"
---

示例脚本 + unit 文件：把一份 ai-memory 安装按每日节奏推到一个远程 git 仓库，并在第二个位置保留一份在线 `ai-memory backup` 快照，覆盖镜像仓库刻意排除的 SQLite 状态。模型仍可重新下载，不做备份。

完整走查见 [`docs/backup.md`](/backup/)。本目录里的部件是：

- `ai-memory-snapshot.sh`：用 rsync 与 Git 镜像一份单用户的 Linux、WSL 或 macOS 安装，然后做一份在线 tarball。用 `REPO_DIR`、`DATA_SRC`、`CFG_SRC`、`TARBALL_DIR` 与 `LOG_DIR` 配置其位置。`SECRET_EXCLUDES` 控制它跳过哪些文件名模式。
- `ai-memory-backup.service`：一个运行该脚本的 `systemd --user` oneshot。`%h` 展开为用户的主目录。
- `ai-memory-backup.timer`：一个每日用户 timer，带一个小的随机化延迟与 `Persistent=true`，使重启后错过的那次运行仍会触发。
- `.gitignore`：放进镜像仓库根的排除清单，作为脚本自身 rsync/tar 排除清单之后的第二层。

脚本按此顺序从 `DATA_SRC` 或 `AI_MEMORY_DATA_DIR` 取数据目录。两者都未设置时，macOS 上用 `~/Library/Application Support/ai-memory`；Linux 与 WSL 上，当 `XDG_DATA_HOME` 是绝对路径时用 `$XDG_DATA_HOME/ai-memory`。Linux 与 WSL 的回退是 `~/.local/share/ai-memory`。若服务器用 `--data-dir` 或配置里的自定义目录，就在排期任务的环境里把 `DATA_SRC` 设为服务器的目录。相对的 `TARBALL_DIR` 与 `LOG_DIR` 路径从脚本的启动目录解析。

## 快速开始

```bash
# 1. 在你的 git 宿主（如 github.com）上创建一个私有仓库，然后：
mkdir -p ~/ai-memory-backup
cd ~/ai-memory-backup
git init
git remote add origin git@github.com:<you>/ai-memory-backup.git
cp .../docs/examples/backup/.gitignore .
git add .gitignore
git commit -m "initial: ignore secrets, DB, models, logs"
git branch -M main
# 推送一次，让 `snapshot.sh` 有一个可推送的远程
git push -u origin main

# 2. 把快照脚本放到 $PATH 上的某处。
install -Dm755 \
    .../docs/examples/backup/ai-memory-snapshot.sh \
    ~/.local/bin/ai-memory-snapshot.sh

# 3. 安装 unit 文件。
install -Dm644 \
    .../docs/examples/backup/ai-memory-backup.service \
    ~/.config/systemd/user/ai-memory-backup.service
install -Dm644 \
    .../docs/examples/backup/ai-memory-backup.timer \
    ~/.config/systemd/user/ai-memory-backup.timer

# 4. 启用并启动。
systemctl --user daemon-reload
systemctl --user enable --now ai-memory-backup.timer

# 5. 触发一次快照，确认管道工作正常。
systemctl --user start ai-memory-backup.service
journalctl --user -u ai-memory-backup.service --since '5 minutes ago'
```

## 非 systemd 等价方案

该脚本是一个普通 bash 程序；任何能在排期上运行 shell 命令的东西都能驱动它：

- **macOS launchd**：把 `ai-memory-snapshot.sh` 包装进 `~/Library/LaunchAgents/` 下的一个 `.plist`，带一个 `StartCalendarInterval` 条目。把含 `ai-memory` 的目录放进该任务的 `PATH`。
- **Windows 任务计划程序**：经 `wsl -e bash -lc 'ai-memory-snapshot.sh'` 在每日触发器上于 WSL 里运行该脚本。原生 Windows 上用 rsync + `git add/commit/push` + tar 序列的 PowerShell 等价物。
- **Docker sidecar**：一个小的 cron 容器，挂载在 ai-memory 数据卷上，运行同一脚本。

## 安全注意

远程是你自己的通道，不是 ai-memory 的。遵循既有 [`SECURITY.md`](https://github.com/akitaonrails/ai-memory/blob/main/SECURITY.md) 的指引（「Remote sync security」）：使用私有仓库、一个只授予该仓库的细粒度 token（或 SSH deploy key），并像轮换任何其他长期有效的推送凭据一样轮换凭据。脚本绝不提交 `SECRET_EXCLUDES`（默认：`*.env`、`auth.json`、`.secrets`、`*.pem`、`*.key`、`*.crt`）匹配的文件；镜像仓库的 `.gitignore` 兜住 rsync 排除漏掉的任何东西。独立的在线快照可能包含 `<data_dir>/config.toml`，包括内联存储其中的机密，且始终包含私有记忆数据。git 镜像也可能包含来自被复制配置目录的内联机密，因为文件名 glob 无法对 TOML 值脱敏。检查或加密这两份输出，并把它们当作含机密的工件加以保护。
