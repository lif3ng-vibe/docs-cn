# B3 锚点映射——frontend-api.md（上游 77e8907 → 29d4950）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 Astro/github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 github-slugger 实测）。
本批净扩写（558 → 1354 行，diff +797/−165）：新增 ## 节 1 个、### 节 8 个、#### 节 1 个，删除节 0 个。英文 §10 标题由 "Known gaps (planned iterations, not blockers)" 改为 "Known gaps and deliberate non-goals"，但现网中文标题「已知缺口与刻意的非目标」恰与新英文一致，锚点不变。
本页正文无页内自锚链接：章内引用全部写作 §4.x 纯文本（非 markdown 链接），故无需回填本页锚点。

## 1. What this surface is (and isn't) | 1. 这个面是什么（不是什么） | 1-这个面是什么不是什么
## 2. Auth model | 2. 认证模型 | 2-认证模型
## 3. Error model | 3. 错误模型 | 3-错误模型
## 4. Endpoint reference | 4. 端点参考 | 4-端点参考
### 4.1 Workspaces | 4.1 Workspaces | 41-workspaces
### 4.2 Projects | 4.2 Projects | 42-projects
### 4.3 Pages (list) | 4.3 Pages（列表） | 43-pages列表
### 4.4 Page (read full) | 4.4 Page（读整页） | 44-page读整页
### 4.5 Search | 4.5 Search | 45-search
#### Search with the recall trace | 带召回轨迹的检索 | 带召回轨迹的检索
### 4.6 Recent | 4.6 Recent | 46-recent
### 4.7 Briefing (structured snapshot) | 4.7 Briefing（结构化快照） | 47-briefing结构化快照
### 4.8 Overview (workspace + project aggregates) | 4.8 Overview（workspace + 项目聚合） | 48-overviewworkspace--项目聚合
### Handoff listing | 交接列表 | 交接列表
### 4.9 Cross-project graph | 4.9 跨项目图 | 49-跨项目图
### 4.9.1 Project link graph | 4.9.1 项目链接图 | 491-项目链接图
### 4.9.2 Source-file linked pages | 4.9.2 源文件关联页面 | 492-源文件关联页面
### 4.10 Browser tab icon | 4.10 浏览器标签图标 | 410-浏览器标签图标
### 4.11 Sessions | 4.11 Sessions | 411-sessions
### 4.12 Session observations | 4.12 会话观察 | 412-会话观察
### 4.13 Page history and diff | 4.13 页面历史与 diff | 413-页面历史与-diff
### 4.14 Token usage | 4.14 token 用量 | 414-token-用量
### 4.15 Session retrievals | 4.15 会话检索 | 415-会话检索
### 4.16 Managed workstreams (root only) | 4.16 托管工作流（仅 root） | 416-托管工作流仅-root
### 4.17 Pending inbox counts | 4.17 收件箱待处理计数 | 417-收件箱待处理计数
## 5. Limits and pagination | 5. 限额与分页 | 5-限额与分页
## 6. Custom UI hosting and base paths | 6. 自定义 UI 托管与 base 路径 | 6-自定义-ui-托管与-base-路径
## 7. Worked example: minimal SPA fetch | 7. 实战示例：最小 SPA fetch | 7-实战示例最小-spa-fetch
## 8. Where to look in source (the canonical spec) | 8. 源码里看哪里（规范规格） | 8-源码里看哪里规范规格
## 9. CORS | 9. CORS | 9-cors
## 10. Known gaps and deliberate non-goals | 10. 已知缺口与刻意的非目标 | 10-已知缺口与刻意的非目标
### Browser inbox exception | 浏览器收件箱例外 | 浏览器收件箱例外
## Bundled documentation for agents | 给智能体的内置文档 | 给智能体的内置文档

## 站外/跨页链接备查（本页引用、锚点归属他页）

- `users.md` ×2（§2 认证模型内）→ `/users/`（既有页「多用户归因」，页级链接、无锚点）
- `agent-messaging.md#in-the-web-ui`（§10「浏览器收件箱例外」末）→ 本页暂写 `/agent-messaging/`：目标为本同步新增页，其中文译文不在本批可核对范围，先页级链接呈现；该页批次落地后回填 `#中文锚点`
- 既有他页回链核对（无需改动）：`architecture.md` → 本页 `#10-已知缺口与刻意的非目标`；`usage.md` → 本页 `#6-自定义-ui-托管与-base-路径`。两锚点本批原样保留
- 删除的旧引用：旧 §2 的「完整认证阶梯见[多用户归因](/users/)」随 bearer+allowlist 段被上游删除；`users.md` 引用改挂在新的 bootstrap/identity 两段
