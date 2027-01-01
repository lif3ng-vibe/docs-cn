---
title: "测试仪表盘"
description: "仪表盘只用 Cargo 构建与分发，浏览器测试单独使用 Node 22+ 与 Chromium，不给 Rust 服务器、其资产、Docker 镜像或原生包增加任何 JavaScript 依赖。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/testing-dashboard.md"
---

仪表盘只用 Cargo 构建与分发。浏览器测试单独使用 Node 22+ 与 Chromium。它不给 Rust 服务器、其资产、Docker 镜像或原生包增加任何 JavaScript 依赖。

## 运行检查

从 `AGENTS.md` 运行仓库的常规门禁，包括完整 Rust 套件。浏览器套件需要一个构建好的可执行文件和一个已安装的 Chromium：

```bash
cargo build --locked --bin ai-memory
# 钉住的测试浏览器；安装遵循 Playwright 的浏览器安装器。
npx --yes playwright@1.63.0 install --with-deps --only-shell chromium
node tests/e2e/web_dashboard_browser.mjs
node tests/e2e/web_dashboard_mutations.mjs
# 聚焦的编辑流程，包括它的三个浏览器故障。
node tests/e2e/web_dashboard_mutations.mjs --case=message-editing
python3 scripts/check-dashboard-core-mutations.py
# 聚焦的邮箱隔离探针（CI 门禁运行每个用例）。
python3 scripts/check-dashboard-core-mutations.py --case expose-restricted-mailbox-projects
```

用 `AI_MEMORY_BIN` 指向另一个构建好的可执行文件，用 `AI_MEMORY_BROWSER` 指向一个现成的 Chromium 可执行文件。在 Linux 上，runner 还会在 Playwright 缓存里找到 Chromium。可执行文件缺失、浏览器缺失、设置失败或 JavaScript 异常都会使命令失败。Linux CI 测试 job 安装钉住的浏览器并运行浏览器变异（mutation）门禁；Rust 变异门禁是它自己的 CI job。两者都不使用 `continue-on-error`，也不重试。[浏览器安装参考](https://playwright.dev/docs/browsers)描述了测试浏览器的系统依赖与 headless shell。

浏览器 runner 启动自己的 Rust 服务器，使用合成的项目与一个伪造的 root token，并经 Chromium 的原生调试协议驱动 Chromium。它不修改 DOM，也不联系运行中的生产服务器。消息经 HTTP 发送，并经原生 CLI 认领。每次运行都把日志与一份 JSON 报告保存在打印出的工件目录里，失败的浏览器用例还会保留一张截图。

Rust 变异命令要单独运行，没有其他构建在跑，也没有编辑器在写选定的源文件。它临时改动干净的已跟踪源文件，保存精确的原件并在 `finally` 里恢复。并发编辑会被拒绝，而不是被覆盖。每个不同的测试命令在任何探针之前先作为通过的基线运行一次，且每个探针都需要一个具体的失败测试断言，因此编译错误与超时不计。日志与原件留在 `target/dashboard-core-mutations-*` 之下。

## 受保护的行为

六个故意引入的故障已被确认会使其目标断言失败：来源作用域、来源所有权、矛盾可见性、admin 设置披露、精确模型过滤与 UTC 下界。编译错误不计。用 `scripts/check-dashboard-core-mutations.py` 里匹配的用例复现它们。

上下文调查（contextual investigation）新增项由浏览器用例 `contextual-investigation`、`feature-states` 与 `knowledge-evidence` 覆盖，它们针对真实的 Rust 服务器运行。它们检查五十条响应之上的组合服务器过滤器、刷新、空结果、原生关联标签、有效的零 LLM 状态、来源导航、页内召回与移动端溢出。`contextual.rs`、`live_token_usage.rs`、`session_usage.rs` 与 hooks 路由的 Rust 回归还覆盖外来来源 ID、私有矛盾、来源所有权、root 控制、脱敏（redaction）的 admin 设置、事务回滚、原生游标连续性、畸形缺口与截断前净化。测试要求带缺失上下文的历史数据保持未知，不得猜测坐标。

| 行为 | 自动化回归守卫 |
| --- | --- |
| 仅选中的标签页可见/暴露给无障碍访问；键盘、历史、刷新与旧小节链接可用 | `web_dashboard_browser.mjs`：`tabs`；Rust `operations_project_tabs_have_one_default_panel_and_matching_controls` |
| 指标卡片通向能解释该计数的项目排序/过滤器或限定作用域的详情视图 | Rust `dashboard_metric_links_sort_filter_and_reject_unknown_views`、project-page 冒烟断言，以及 `operations_agent_totals_and_session_drilldown_do_not_multiply_tokens` |
| 收件人过滤涵盖 workspace 与 project、清除过期选择、禁用空项目并能恢复 | 浏览器 `recipients`；Rust `operations_inbox_filters_initial_agents_by_both_project_coordinates` |
| 收件箱队列计数逐个写明 workspace/project，链接与选择器打开匹配的邮箱，空状态不声称有新邮件，阅读让消息保持排队，收取会减少计数 | 浏览器 `mailbox-context`；Rust `operations_inbox_queue_context_hides_foreign_projects_and_preserves_mail` 还拒绝外来/部分作用域，并以合法的读取/root 控制隐藏受限项目名 |
| 侧边栏通知只为实际排队的邮件出现、无需整页刷新即更新、链接到正确的 workspace/project、收取后消失、授权丢失时清除 | 浏览器 `notifications`；Rust `operations_notifications_are_read_only_and_hide_restricted_projects` 覆盖经访问过滤的合计、有界链接、零状态、不缓存与不消费 |
| 待处理通知链接与默认的已接收邮箱能找到收取历史之后的更早消息；显式 all/claimed 过滤保留历史 | Rust `operations_pending_mail_is_filtered_before_history_pagination`；服务器状态谓词在 LIMIT/OFFSET 之前运行 |
| 恢复的实质性工作重新打开限定作用域的 API/详情读取、离开已完成的列表、拒绝外来项目，并在再一次 SessionEnd 之后关闭 | 浏览器 `resumed-session`；存储 `session_activity` 测试保留持久化的水位线（watermark）与所有者/项目控制 |
| 旧式浏览器读取不能发送；无效 token 被拒绝并清除；经授权的发送恰好一次到达所选外壳（harness） | 浏览器 `delivery`，针对真实 HTTP 认证与原生 CLI 认领；Rust `operations_message_write_obeys_root_user_and_project_grants`、`operations_message_requires_write_access_to_both_project_coordinates`，存储 `addressed_messages_are_claimed_once_only_by_the_selected_harness` |
| 编辑把邮件保持在原生认领队列之外；保存保留编辑后的文本与 id，放弃保留原文，保持中的编辑在导航/刷新后存活，过期编辑拒绝已收取的邮件 | 浏览器 `message-editing`；其 `skip-message-edit-hold`、`lose-saved-message-text` 与 `save-discarded-message-text` 故障必须使同一用例失败 |
| 每次编辑/保存/释放都要求对邮箱与发送方双方的写访问，授权变更之后也一样；外来 workspace/project 与无效生命周期状态不可编辑 | Rust `operations_edit_needs_write_access_to_the_sender_project_too`、`a_message_being_edited_leaves_the_queue_until_it_is_saved`、`collected_or_cancelled_mail_cannot_be_taken_for_editing`；七个核心变异探针移除这些守卫 |
| 净化（sanitization）、准入拒绝、外来来源与未知收件人 | Rust `operations_browser_messages_use_the_configured_sanitizer_and_admission`、`operations_browser_send_refuses_cross_origin_unknown_recipient_and_empty_body`；浏览器 `delivery` 检查转义后的消息文本 |
| 用量在会话结束之前到达服务器，重复上报不叠加调用，刷新保留活动标签页/过滤器/焦点 | 浏览器 `live-usage`；hooks `live_token_calls_update_open_sessions_without_an_end_event` |
| 超过 256 条响应与大于 4 MiB 的转录能跨连续的 hook 进程恢复，入队失败时不前进，也不重复响应 | 浏览器 `capture-backlog` 使用原生 hooks、暂存（spool）排放（drain）、真实服务器与仪表盘；CLI `native_hook_recovers_a_response_backlog_and_does_not_advance_on_spool_failure`、`live_token_cursor_replays_until_commit_then_recovers_every_response`、`live_token_cursor_crosses_byte_windows_and_retries_partial_usage` |
| 搜索与最近排序涵盖最大五十条之外的小响应。切换标签页与刷新保留搜索、排序与页码 | 浏览器 `call-history`；存储 `token_call_queries_search_and_order_before_pagination_with_scope_and_owner_guards`；web `operations_response_search_and_pagination_cover_the_full_project_and_session` |
| 会话用量无需刷新即更新，并保留过滤器焦点 | 浏览器 `session-live-usage` |
| 会话时间轴快捷键把方向键留给获得焦点的 token 用量选择器 | 浏览器 `session-scrubber-select` |
| 原生 hook 对每个受支持事件确实读取 Claude/Codex 转录 | CLI `native_hook_reports_live_usage_for_every_supported_event_and_harness` 使用构建出的可执行文件并检查投递的 spool payload |
| 流式/重放计数器不能让显示的响应减少，也不能与会话合计不一致 | 存储 `token_calls_keep_partial_reports_monotonic_in_rows_and_aggregates` |
| 复用的响应 id 跨会话、智能体与项目保持分离 | 存储 `token_calls_group_by_session_and_agent_without_merging_foreign_responses`；web 所有权/合计测试 |
| Codex 缓存输入不计入新鲜输入 | CLI `live_token_codex_reads_modern_usage_without_counting_cached_input_twice`；迁移 `v90_normalizes_codex_cache_once_and_preserves_claude` |
| 私有/畸形响应 id 被拒绝；私有模型标签在 64 字符界限之前被剥除 | Hooks `live_token_calls_scrub_private_labels_before_truncating` 检查一个越过上限的私有值，并带一个公开标签对照 |
| 浅色/深色选择持久化；系统模式跟随 OS 变化；两套配色不同 | 浏览器 `themes` |
| 导航在 320、390 与 768 px 下保持可见、目标可用且无页面溢出 | 浏览器 `responsive` |
| 名为 Page Markdown 的标题保留其锚点，下载的源文件保留其前导换行 | 浏览器 `page-markdown` 与 Rust `page_view_embeds_its_markdown_source_for_copy_and_download` |
| Markdown 小节链接、脚注引用/反向链接与跳转链接在默认、自定义前缀与根 web 挂载下都保留当前路径与查询；跨页与外部链接保留其目的地 | 浏览器 `fragment-navigation` |
| 内置指南 HTML/Markdown/JSON、搜索、release 选择、挂载前缀、目录穿越拒绝 | `tests/suite/documentation.rs`；浏览器 `documentation` 使用真实的已认证服务器 |
| 切换 release 无需按钮即加载其发布说明、保持链接/历史/刷新一致，并在没有 JavaScript 的手动提交下可用 | 浏览器 `documentation` |

## 证明守卫能检测故障

浏览器战役（campaign）先针对原始应用运行每个用例。然后经 Chromium 的网络拦截逐次改动一个被服务的 HTML 响应，同时被测的控制器仍在 Chromium 里运行。只有当响应确实被改动且目标行为用例失败时，一个变异体（mutant）才计数。

| 故意故障 | 要求失败的用例 |
| --- | --- |
| 在每个 hook 上重置响应游标 | 游标积压回归 |
| 入队成功之前就前进游标 | 原生 hook 积压/入队失败回归 |
| 选择页面前忽略响应搜索 | 全历史响应查询回归 |
| 移除响应所有者过滤 | 全历史查询所有者回归（带 root 控制） |
| 禁用会话页面的周期刷新 | `session-live-usage` |
| 在时间轴里截获 token 用量选择器的方向键 | `session-scrubber-select` |
| 从响应控件里丢弃服务器查询字段 | `call-history` |
| 显示每一个标签页面板 | `tabs` |
| 忽略收件人 workspace | `recipients` |
| 忽略收件人 project | `recipients` |
| 保留写凭据 | `delivery` |
| 请求待决时允许重复发送 | `delivery` |
| 请求完成后允许向空项目发送 | `delivery` |
| 禁用自动用量刷新 | `live-usage` |
| 停止保存所选主题 | `themes` |
| 在标签页控制器里截获浏览器导航快捷键 | `tabs` |
| 禁用自动 release 提交 | `documentation` |
| 浏览器历史导航时恢复过期的 release 选择 | `documentation` |
| 没有排队邮件时显示伪造的新邮件提醒 | `mailbox-context` |
| 选择邮箱时忽略 workspace | `mailbox-context` |
| 在邮箱总览里暴露受限项目 | 邮箱上下文隔离回归 |
| 停止加载侧边栏通知 | `notifications` |
| 忽略通知的 workspace | `notifications` |
| 暴露受限的通知合计或项目名 | 通知隔离回归 |
| 在其状态过滤之前应用历史分页 | 待处理邮件分页回归 |
| 把恢复的实质性会话工作当作已结束 | 存储 `resumed_summary_is_open_and_preserves_the_persisted_end` |
| 仅在会话结束时捕获用量 | 原生 hook 事件/外壳集成测试 |
| 把 Codex 缓存当作新鲜输入计数 | Codex 转录解析器回归 |
| 用更低的重放计数器覆盖响应 | 响应/会话一致性回归 |
| 从认领查找与原子更新里移除外壳检查 | 定向外壳认领回归 |
| 不在服务器上保持邮件就打开编辑器 | `message-editing` |
| 保存时发送不同文本，或放弃时覆盖原文 | `message-editing` |
| 编辑期间接受对邮箱或发送方的只读访问 | 编辑授权回归，包括保持中邮件的授权变更 |
| 从保持或保存/释放中移除邮箱坐标 | 外来 project/workspace 编辑回归 |
| 保持已收取/已取消的邮件，或保存/释放未保持的邮件 | 编辑生命周期回归 |
| 让认领选择、元数据与原子更新接受保持中的邮件 | 保持中邮件认领回归 |

浏览器结果汇总在 `target/web-dashboard-mutations.json` 里。注入故障所用的源码锚点在实现重组后需要更新，而一个没有被注入的故障会使战役失败。断言保持在上文的行为上，不在某个具体函数体上。

探针覆盖上文列出的故意故障。Rust 测试还运行既有的授权、隔离、并发与恢复套件。浏览器覆盖限于 Linux 上的 Chromium。这道门禁不检查 Firefox、Safari 或像素级完美的外观。保持行为的重构应当通过这些测试。
