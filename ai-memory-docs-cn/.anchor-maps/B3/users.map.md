# B3 锚点映射——users.md（上游 77e8907 → 29d4950）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 Astro/github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 按文档顺序实测）。
本章为扩写（571 → 906 行，diff +489/−154）：新增 ## 节 3 个（Human login (password + web session)、Running for a team、Per-project access）、### 节 1 个（Opt-in browser surfaces）、#### 节 2 个（Where the token is stored、What rotation does to already-spooled hook events）；改名节 4 个（见下表注）；删除节 0 个。中文成品 429 行（原 302 行）。
本页无页内目录（上游新旧英文均无 TOC，无需重写）；本页自锚链接（站内引用用）：`#迁移既有的单用户安装`（快速开始 blockquote 引用）。

## Multi-user attribution | 多用户归因 | 多用户归因（frontmatter title，正文无 h1）
## When to enable it | 何时启用 | 何时启用
## The four resolution rungs | 四级解析阶梯 | 四级解析阶梯
## Human login (password + web session) | 人类登录（密码与 Web 会话） | 人类登录密码与-web-会话（新增节）
## Trusted proxy identity | 受信代理身份 | 受信代理身份
## Identity keys | 身份键 | 身份键
## Ownership of handoffs and sessions | 交接与会话的所有权 | 交接与会话的所有权
## MCP client activity | MCP 客户端活动 | mcp-客户端活动
## Per-operator memory slots | 按操作者的记忆槽位 | 按操作者的记忆槽位
## Other per-operator state | 其他逐操作者状态 | 其他逐操作者状态
## Implementation contract | 实现契约 | 实现契约
## Quick start | 快速开始 | 快速开始
### 1. Set the root identity | 1. 设定 root 身份 | 1-设定-root-身份
### 2. Add another user | 2. 添加另一个人 | 2-添加另一个人（上游改名 Add another human）
### 3. List users | 3. 列出用户 | 3-列出用户
### 4. Disable a token (without losing attribution history) | 4. 禁用人类登录（不丢归因历史） | 4-禁用人类登录不丢归因历史（上游改名 Disable human login…）
### 5. Rotate a leaked / lost token | 5. 签发、轮换或吊销原生 API key | 5-签发轮换或吊销原生-api-key（上游改名 Issue, rotate, or revoke a native API key）
#### Where the token is stored | token 存在哪 | token-存在哪（新增节，挂在快速开始 §5 下）
#### What rotation does to already-spooled hook events | 轮换对已暂存钩子事件的影响 | 轮换对已暂存钩子事件的影响（新增节）
## Running for a team | 为团队运行 | 为团队运行（新增节）
## Backward compatibility | 向后兼容 | 向后兼容
### Migrating an existing single-user install | 迁移既有的单用户安装 | 迁移既有的单用户安装
## How tokens are stored | 凭据怎么存 | 凭据怎么存（上游改名 How credentials are stored）
## Where attribution shows up | 归因出现在哪 | 归因出现在哪
## Wiring agent hooks to a specific user | 把智能体钩子接到特定用户 | 把智能体钩子接到特定用户
## Per-project access | 逐项目访问 | 逐项目访问（新增节）
## Limitations | 限制 | 限制
### Opt-in browser surfaces | 选择启用的浏览器面 | 选择启用的浏览器面（新增节，挂在 限制 下）

## 站内/跨页链接备查（本页引用）

- `design-per-project-authz.md` → `/design-per-project-authz/`（本批新增页，页级链接）
- `management-ui.md` → `/management-ui/`（本批新增页，页级链接）
- `install.md#human-password-bootstrap-and-recovery` → `/install/#人类密码引导与恢复`（现网 install.md 既有 `## 人类密码引导与恢复`，slug 已核对）
- `auto-scope.md` → `/auto-scope/`（既有页，页级链接）
- `session-management.md` → `/session-management/`（本批新增页，页级链接，链接文字沿用 index.md 的「会话管理」）
- `self-service-keys.md` → `/self-service-keys/`（本批新增页，页级链接，链接文字沿用 index.md 的「自助密钥」）
- `design-decisions.md` → `/design-decisions/`（既有页，沿用旧译链接，§13 锚点上游本就未给）
- `#migrating-an-existing-single-user-install` → `#迁移既有的单用户安装`（本页自锚，slug 已实测）
- `docs/cross-project-profile.md`：上游为行内代码（非链接），按上游保留为代码；如需站内化可改 `/cross-project-profile/`（本批新增页）
