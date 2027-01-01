---
title: "升级到 3.0"
description: "3.0 是一个大版本，因为它移除了 1.x 兼容 token 命令；多数 2.x 实例无需任何操作即可升级，要留意的只有用户管理脚本与多用户服务器。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/upgrading-to-3.0.md"
---


3.0 是一个大版本，因为它移除了 1.x 兼容 token 命令。多数 2.x 实例无需任何操作即可升级：服务器在首次启动时应用自己的 schema 迁移，既有的 token、页面、会话与交接（handoff）都照旧沿用。如果你给用户管理写脚本、跑一台多用户服务器，或者想知道哪些默认值变了，请读这一页。

完整变更清单见 [`CHANGELOG.md`](https://github.com/akitaonrails/ai-memory/blob/main/CHANGELOG.md) 的 3.0.0 一节。

## 升级前的准备

1. 在你的脚本、CI 任务与运维手册里搜索 `ai-memory user add`、`user expire`、`user revive`、`user rotate-token`，以及对 `POST /admin/users`、`/admin/users/<name>/expire`、`/revive`、`/rotate-token` 的 HTTP 调用。这些在 3.0 里都没有了。下文的[替换对照表](/upgrading-to-30/#1x-token-命令已移除)列出该用什么代替。
2. 趁 2.x 服务器还在运行时做一次备份：

   ```bash
   ai-memory backup --to ~/ai-memory-pre-3.0.tar.gz
   ```

   备份用的是 SQLite 的在线备份，所以服务器可以继续跑。它是你回到 2.x 的唯一途径（见[回滚](/upgrading-to-30/#回滚)）。
3. 记下你在跑的 2.x 版本号（`ai-memory --version`），以备需要重装时用。
4. 如果你在用 `ai-memory-wikisync` 或 `ai-memory-importer` 伴随项目，先升级服务器。它们的 3.0 版本会拒绝向低于 3.0 的服务器写入。升级之后的第一次 `ai-memory-wikisync` 运行会重写更早导出、未经编辑的文件，使其带上新 frontmatter。
5. Claude Code 与 Codex 的市场插件（marketplace plugin）要求 ai-memory 3.0 或更高。安装它们之前先升级二进制。

## 升级步骤

1. 按你当初的安装方式升级二进制或镜像：
   - 原生发布二进制或 Docker 包装器：`ai-memory upgrade`。
   - Homebrew、AUR 或其他包管理器：用那个包管理器的升级命令。
   - Docker Compose 部署：在 deploy 目录里执行 `docker compose pull && docker compose up -d`。
   - 位于另一台主机上的服务器：在那台主机上也做升级。客户端机器上的 `ai-memory upgrade` 只刷新本地客户端与钩子（lifecycle hook）。
2. 如果升级没有重启服务器，就手动重启。首次启动会在接受流量之前应用迁移 V77 到 V80。V78、V79 与 V80 重建 `sessions` 与 `users` 两张表（V78 与 V80 重建 `sessions`，V79 重建 `users`），所以在大型存储上的首次启动可能比平时更久。
3. 检查结果：

   ```bash
   ai-memory doctor
   ai-memory status
   ```

4. 如果服务器上有人用过 1.x token 命令，列出他们签发的 token：

   ```bash
   ai-memory api-key list
   ```

## 有哪些变化

### 1.x token 命令已移除

`ai-memory user add`、`user expire`、`user revive` 与 `user rotate-token` 在 2.0 里被标记弃用，现在连同它们的 admin 端点一起被移除。`POST /admin/users` 现在回答 405，三条逐用户路由回答 404。其余每个 `user` 子命令（`add-human`、`list`、`reset-password`、`disable`、`enable`、`patch`、`grant`、`revoke`、`grants`）都不变。

那些命令签发的 token 继续有效。自 2.0 起，每一条都被存储为带标签 `legacy-user-token` 的 API key，而认证也只读 API key。升级之后，它们完全照旧认证，仍然是同一个非 root 用户。升级之前就已过期的 token 依旧被拒。

用 `api-key` 命令管理它们。每条遗留 key 的 id 就是它所属用户的 id，`ai-memory user list --json` 会打印这个 id。

| 2.x 命令 | 3.0 替代 |
|---|---|
| `user add --username alice` | 给人用 `user add-human --username alice`（打印一个临时密码），给机器凭据用 `api-key add --username alice --label <name>` |
| `user expire alice` | `api-key revoke <id>` |
| `user rotate-token alice` | `api-key rotate <id>`，它会打印一个新 secret 并退役旧的 |
| `user revive alice` | `api-key rotate <id>`：它用一个新 secret 重新激活这条 key。旧 secret 无法恢复。 |

走 HTTP 的话，用 `POST /admin/human-users` 创建人类用户，用 `POST /admin/api-credentials` 创建 key。

迁移 V79 删除了 `users.token_hash` 与 `users.token_expired_at` 两列——命令移除之后就再没有东西用到它们。`GET /admin/users` 与 `ai-memory user list --json` 返回的用户记录不再携带 `token_expired_at`，`ai-memory user list` 也不再显示 `expired` 状态。要查一条 key 的状态，改看 `api-key list`。

### 新装实例要求 token；既有实例不变

`ai-memory init` 在一个全新的数据目录上现在会创建一个 root bearer token，放在 `<data_dir>/auth-tokens/default`，并打开认证。既有实例在升级之后继续保持无认证运行。要打开它，运行 `ai-memory auth enable` 并重启服务器。它会复用或创建 token 文件，把它交给已安装的钩子（lifecycle hook），并重新注册指向这台服务器的 MCP 客户端。`ai-memory status` 与 `ai-memory doctor` 现在会打印服务器的认证姿态。

用 HTTP Basic 登录 web UI 的浏览器不再拿到 `ai_memory_auth` cookie。2.x 服务器设置的 cookie 在人类认证被启用之前继续有效。

### `memory_query` 默认搜索观察

观察流（observation stream）现在默认开启：project 与 `scopes` 搜索也会匹配原始会话观察，并给持有答案的那个会话页面排名。要拿回 2.x 的排名，在 `config.toml` 里设置：

```toml
[retrieval]
observation_stream = false
```

或在服务器的环境里设 `AI_MEMORY_RETRIEVAL__OBSERVATION_STREAM=false`。

### 带作用域的 `/api/v1/search` 使用 `memory_query` 排序器

带一个 `workspace` 与 `project`、或带 `scopes` 的 `/api/v1/search` 调用，现在用与 `memory_query` 相同的混合排序器（hybrid ranker）排名，且 `rank` 是融合后的排名。如果有客户端依赖仅 FTS5 的顺序，要预期结果有所不同。不带作用域的搜索不变。

### 对旧导入重跑 `backfill --force`

Backfill 与恢复重放现在使用预留的 `recovery_*` 幂等键（idempotency key）（迁移 V77）。对 ai-memory 2.6.0 或更早版本导入的会话再次运行 `backfill --force`，可能把其中一些观察（observation）存储第二遍。避免对已经导入过的会话强制重新导入。

### 2.x 项目可从任意检出认领

一个 2.x 项目以它被捕获时所在的文件夹命名，且不带仓库身份。第一个携带该仓库身份的 3.x 捕获会把这个项目就地认领（claim in place）下来，并且在默认 `identity_style` 下按仓库路径给它改名（`github.com/acme/api` 变成 `acme-api`）。它的 UUID、页面、会话与授权（grant）都保持挂接（attach）。来自链接 worktree（`git worktree add`）的捕获会认领以其主检出命名的项目，所以哪个检出先捕获都无所谓。当一个 worktree 在它自己的文件夹名下还有一个 2.x 项目时，被认领的是主检出的项目，worktree 的那个保持原样；用 `ai-memory merge-project --from <worktree-project> --into <project>` 把它折叠进去，在你加上 `--confirm` 之前它只打印 dry run。

服务器靠读 worktree 的 git 元数据来找到主检出，所以它必须能读到你的检出。一台做不到的服务器——比如容器里没挂载宿主路径的那台——无法这么做。在那里，升级之后从主检出发送第一次捕获，或者在标记文件（marker file）里设 `project_strategy = "repo-root"`，让钩子在宿主上以主检出的项目命名（见 [Git worktree / 仓库根身份](/marker-file/#git-worktree--仓库根身份)）。

### 库变更

`ai-memory-llm` crate 不再导出 `OPENCODE_ZEN_BASE_URL`。改用 `OPENCODE_GO_BASE_URL`，它存着同一个 URL。只有对着这个 crate 构建时才需要在意这一点；`opencode-zen` 提供方名字仍然可用。

## 回滚

迁移是单向向前的。一旦 3.0 迁移了一个数据目录，2.x 二进制会拒绝打开它，并报告记忆数据库 schema 比那个构建更新。要回到 2.x，恢复你在升级前做的备份：

1. 停掉 3.0 服务器。
2. 重装你记下的 2.x 版本，例如原生发布二进制用 `ai-memory upgrade --version v2.6.6`，Docker 用 `AI_MEMORY_IMAGE=docker.io/akitaonrails/ai-memory:2.6.6`（或在你的 Compose 文件里改用同一个镜像标签）。
3. 用 2.x 二进制恢复备份：

   ```bash
   ai-memory restore --from ~/ai-memory-pre-3.0.tar.gz --data-dir <data dir> --force
   ```

   `restore` 会把正在运行的二进制的迁移应用到快照上，所以用 3.0 二进制来运行它会把备份再次向前迁移。
4. 启动 2.x 服务器。

升级之后写入的一切都会丢失，包括在 3.0 下签发或轮换的 API key。已切换到 3.0 下轮换出的 key 的客户端，必须换回它之前用的那个 token，或者在 2.x 下重新签发一条。
