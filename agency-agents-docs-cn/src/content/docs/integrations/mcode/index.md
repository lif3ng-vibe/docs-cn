---
title: 'MiniMax Code 集成'
---

[MiniMax Code](https://code.minimax.io)（`mcode`）会发现 Agent-Skills
格式的 `SKILL.md` 文件。每个代理公司（The Agency）智能体都加
`agency-` 前缀，作为一个技能安装，可通过 `/agency-<slug>` 调用。

生成的文件来自 `scripts/convert.sh --tool mcode`，它为每个代理公司
智能体向 `integrations/mcode/` 写入一份 `agency-<slug>/SKILL.md`。
这些生成的文件不会提交进仓库（见 `.gitignore`），请在本地重新生成。

## 生成

从仓库根目录：

```bash
./scripts/convert.sh --tool mcode
```

## 安装

安装到用户级目录 `${MINIMAX_DATA_DIR:-~/.minimax}/skills/`：

```bash
./scripts/install.sh --tool mcode
```

如果你为 MiniMax Code 设置了 `MINIMAX_DATA_DIR`，也要给安装器设置
同一个变量。技能会装进它的 `skills/` 文件夹。`MINIMAX_DATA_DIR`
未设置时会改用 `MAVIS_DATA_DIR`。对于名为 `work` 的 profile，使用
`MINIMAX_DATA_DIR=~/.minimax-work`。

如果旧的 `~/.mavis` 文件夹里还有你的数据，而 `~/.minimax` 是空的，
安装器会停下来。先打开一次 MiniMax Code 桌面应用，让它把数据迁移
走，然后重新安装。如果你只用命令行，可以加上
`--path ~/.minimax/skills`。这会跳过该检查，因此如果你确实需要旧
会话，请先确认应用已经把它们迁移完毕。

`--link` 对这个工具会改为复制文件，因为 MiniMax Code 不加载以链接
方式安装的技能文件。更新智能体后，重新运行
`./scripts/convert.sh --tool mcode`，然后再安装一次。

要安装进某个项目，使用 `--path`：

```bash
cd /your/project && /path/to/agency-agents/scripts/install.sh --tool mcode --path .minimax/skills
```

## 少装一些智能体

MiniMax Code 会把每个已启用技能的名字都交给模型，但会限制技能描述
占用的空间。装上完整名册（roster）后，大多数智能体只按名字列出。
你自己的技能和 MiniMax Code 的内置技能也可能丢掉描述，头一周尤其
明显。于是模型自行挑选技能时，可依据的信息就变少了。只安装你用到
的部门（division）可以避开大部分问题：

```bash
./scripts/install.sh --tool mcode --division engineering
```

这不会移除你已经装好的技能。

## 激活

输入 `/` 再跟上智能体的名字。`/skills` 会列出所有技能，并且可以
逐个开启或关闭：

```
/agency-frontend-developer review this React component
```
