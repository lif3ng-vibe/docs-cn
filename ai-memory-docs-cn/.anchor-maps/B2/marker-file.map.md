# B2 marker-file.md 锚点映射（上游 77e8907 → 29d4950）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 Astro/github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 github-slugger 实测）。
上游 diff +1198/−76（大扩写）；中文成品 633 行（原 297 行）。

## Why | 为什么需要 | 为什么需要
## Where to put it | 放在哪 | 放在哪
## Create a marker interactively | 交互式创建标记 | 交互式创建标记
## Schema | Schema | schema
### Operator-home routes | 操作者主目录路由 | 操作者主目录路由
## Allowlist mode: the marker as an opt-in | 允许清单模式：标记作为选择启用（Allowlist mode） | 允许清单模式标记作为选择启用allowlist-mode
## Routing capture to another server (`server`) | 把捕获路由到另一台服务器（`server`） | 把捕获路由到另一台服务器server
## Capture exclusions | 捕获排除（Capture exclusions） | 捕获排除capture-exclusions
### Supported integrations and refresh | 受支持的集成与刷新 | 受支持的集成与刷新
### Check a decision locally | 本地检查一个决策 | 本地检查一个决策
## Four canonical examples | 四个典型示例 | 四个典型示例
### Multi-client | 多客户 | 多客户
### Mono-repo with grouped packages | 分组包的 mono 仓库 | 分组包的-mono-仓库
### Git worktrees / repo-root identity | Git worktree / 仓库根身份 | git-worktree--仓库根身份
### Repository identity | 仓库身份（Repository identity） | 仓库身份repository-identity
#### Naming projects by repository path (`identity_style`) | 按仓库路径命名项目（`identity_style`） | 按仓库路径命名项目identity_style
### Single workspace, no per-repo overrides | 单一 workspace，无逐仓库覆盖 | 单一-workspace无逐仓库覆盖
## Migrating existing projects | 迁移既有项目 | 迁移既有项目
## Install-wide default (no marker) | 安装级默认（无标记） | 安装级默认无标记
## Mid-session navigation: `[routing] mid_session` | 会话中途导航：`[routing] mid_session` | 会话中途导航routing-mid_session
### Re-briefing on a project change: `[routing] brief_on_project_change` | 项目变化时重新简报：`[routing] brief_on_project_change` | 项目变化时重新简报routing-brief_on_project_change
## Who reads the marker | 谁读标记 | 谁读标记
## What the marker file does NOT do | 标记文件不做的事 | 标记文件不做的事
## Troubleshooting | 故障排查 | 故障排查

## 章节增删改清单

- 新增章节 5 个：`## Create a marker interactively`、`## Routing capture to another server (`server`)`、`### Operator-home routes`（Schema 之下）、`### Repository identity` + 其子节 `#### Naming projects by repository path`（四个典型示例之下）、`### Re-briefing on a project change`（mid_session 之下）。
- 删除章节：无。
- 改写/扩写章节：## Why（首段按 upstream/origin 规范名改写 + 新增静态客户端段）、## Where to put it（新增远端有效性、capture-only 透明标记、转发参数清单、aliases）、## Schema（TOML 块新增 identity/identity_style/aliases/extra_scopes/inject_on_subagent_start/include_extra_scopes/[handoff]/[recovery]/[messaging]/[profile]/[retrieval]/[workstream]；命名规则改写为服务端不校验字符）、## Capture exclusions（新增 blockquote 尽力而为提示、ADR/Keep the Why、TOML 写法、`**/` 语义、Gemini read_many_files、OMP 后缀路径、路径改写、shell 词法匹配、bashEditDiff、Windows 会话、跨检出查找、residuals 列表等约 25 段）、### Supported integrations and refresh / ### Check a decision locally（Docker 包装器受支持、scope 提示、OMP、MCP 调用）、### Git worktrees（"Without project_strategy" 一段改写为远端规范名）、### Single workspace（一段改写）、## Who reads the marker（CLI 清单增 check-diff/merge-project、新增 Hermes 插件段、解析梯级 2/3 改写）、## What the marker file does NOT do（去 ❌、新增 server 键两条）、## Allowlist mode（末段改写为原生钩子 + 生成的 TS 集成双重强制）、## Mid-session navigation（新增外壳 cwd 补偿、Hermes 网关、Codex workdir 三段）。
- 特别说明：上游基线 77e8907 的英文不含 Allowlist mode 节，但现网中文已有该节且正文与 29d4950 文本一致——按现网保留全部旧译文，仅按 29d4950 改写其末段（强制执行点）。

## 本页自锚（站内深链热点，均保持不变）

- `#捕获排除capture-exclusions`：usage、mcp-install、windows、install、design-decisions、macos、auto-improvement-loop 七页深链，标题「捕获排除（Capture exclusions）」未动，锚点不变。
- `#会话中途导航routing-mid_session`：auto-scope 页深链，标题未动，锚点不变。
- `#安装级默认无标记`：install 页深链，标题「安装级默认（无标记）」未动，锚点不变。
- 页内显式锚 `<a id="capture-exclusion-residuals"></a>` 原样保留（正文内 `[缺口](#capture-exclusion-residuals)` 继续指向它）。
- 页内新锚：`#仓库身份repository-identity`（"放在在哪"一节引用）。

## 站外/跨页链接备查（本页引用、锚点归属他页）

- `auto-scope.md#the-session-less-bridges-launch-scope` → 暂以页级 `/auto-scope/` 呈现（现网 auto-scope 页无该节，待其批次落地后回填锚点）
- `usage.md#search-from-the-terminal`、`usage.md#recent-pages-from-the-terminal` → 暂以页级 `/usage/` 呈现（现网 usage 页无对应节）
- `usage.md`（"Repo-native decision records" 一节引用）→ 页级 `/usage/`，正文保留英文章节名「Repo-native decision records」
- `install.md#hook-files-after-an-update` → `/install/#更新后的钩子文件`（现网 install 页已有该节）
- `install.md#hermes-gateway-sessions` → `/install/#hermes-gateway-sessions`（现网 install 页已有显式 `<a id>` 锚）
- `install.md#hermes-agent-nous-research` → `/install/#hermes-agentnous-research`
- `companion-crates.md#ai-memory-hermes-hermes-memory-provider-plugin` → 暂以页级 `/companion-crates/` 呈现（现网 companion-crates 页无该节，待其批次落地后回填锚点）
- 外部链接保持上游绝对 URL：`https://code.claude.com/docs/en/hooks`、`https://github.com/oliver-zehentleitner/keep-the-why`
