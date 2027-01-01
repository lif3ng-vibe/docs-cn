# B4 锚点映射——admission-webhooks.md（上游 77e8907 → 29d4950）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 Astro/github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
本章为增量改（英文 diff +174/−58）：新增 ### 节 3 个（§8 配置下的 `projects`、`headers`，§9 示例下的 Observer）；其余 ##/### 节全部保留（正文大改或平移）。frontmatter title/description 不变（英文 H1 未变）。中文成品 308 行（原 266 行）。
本页自锚链接：无页内 `#` 自锚；入站链接均为页面级 `/admission-webhooks/`，不受标题变动影响。

## 1. What this is (and isn't) | 1. 这是什么（不是什么） | 1-这是什么不是什么
## 2. Lifecycle | 2. 生命周期 | 2-生命周期
### What does NOT fire the chain (by design) | 什么不触发链（设计如此） | 什么不触发链设计如此
## 3. Wire contract | 3. 线上契约 | 3-线上契约
### Request (engine → webhook) | 请求（引擎 → webhook） | 请求引擎--webhook
### Response (webhook → engine) | 响应（webhook → 引擎） | 响应webhook--引擎
## 4. Failure policy | 4. 失败策略 | 4-失败策略
## 5. Workspace / project names | 5. workspace / project 名 | 5-workspace--project-名
## 6. Loop prevention | 6. 防循环 | 6-防循环
## 7. Limits | 7. 限额 | 7-限额
## 8. Configuration | 8. 配置 | 8-配置
### `blocking` (default `true`) | `blocking`（默认 `true`） | blocking默认-true
### `projects` (default: every project) | `projects`（默认：所有项目） | projects默认所有项目（新增节）
### `headers` (default: none) | `headers`（默认：无） | headers默认无（新增节）
## 9. Worked examples | 9. 示例 | 9-示例
### Mutating: append the writer to `frontmatter.contributors` | 变更型：把写入者追加进 `frontmatter.contributors` | 变更型把写入者追加进-frontmattercontributors
### Side-effect: mirror the write into an external git repo | 副作用型：把写入镜像进外部 git 仓库 | 副作用型把写入镜像进外部-git-仓库
### Observer: wake a bot when mail reaches its project | 观察者：邮件到达其项目时唤醒 bot | 观察者邮件到达其项目时唤醒-bot（新增节）
## 10. Tests | 10. 测试 | 10-测试
## 11. Where to look in source (the canonical spec) | 11. 源码里看哪里（规范规格） | 11-源码里看哪里规范规格
## 12. Non-goals (planned iterations, not blockers) | 12. 非目标（计划中的迭代，不是阻塞项） | 12-非目标计划中的迭代不是阻塞项

注：op 清单新增 `delete_event_ledger` 与 `purge_session` 两项（正文，不产生标题）；jsonc payload 新增 `message_send` 五字段及其说明段；§10 测试路径 `tests/admission.rs` → `tests/suite/admission.rs` 并新增 admission_bot_wake / agent_messages_webhook 两段；`delete` 系 op 清单项目符由——改：（随上游 em-dash 风格变更）。
