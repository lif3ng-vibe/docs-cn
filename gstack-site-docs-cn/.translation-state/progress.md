# gstack-site（gstack 设计版并行站）进度

- 模式：design（源站 `./gstack-docs-cn/` 译文已完整，**全程只读不动**；本目录出设计稿，按确认方向自建并行站）
- 任务 issue：#17 · 源站 slug：gstack · 并行站 slug：gstack-site
- 上线方式：auto · 设计倾向补充：无 · compare 登记：本模式跳过（试用期变体，不进 docs-compare）
- 技术栈（既定口径）：Astro Starlight 标准变体，主题层按选定方向定制（CSS 变量/字体/首页布局与 config，不 fork 框架）；页面路径与源站保持一致，内容原样复用源站中文 md，站内链接改写为本站路径

## 批次表

| 批次 | 内容 | 状态 | commit |
|---|---|---|---|
| D1 | 读源站（43 页中文 Starlight 站，代码块/表格密度高）+ impeccable Read mode 口径 + 三方向单文件 mockup（首页 hero + 文档页，全部用源站真实中文内容渲染）+ Playwright 全页截图 | ✅ | 66ca117f |
| D2 | 回帖三方向 + 内嵌截图，等用户 /reply 选定 A/B/C（needs-input） | ⬜ | — |
| D3 | 按选定方向建站：`./gstack-site-docs-cn/` Starlight 标准变体，内容复用源站中文 md（不重译），主题层定制 | ⬜ | — |
| D4 | 阶段 B：本地带 base 构建演练（DOCS_BASE=/docs-cn/gstack-site/） | ⬜ | — |
| D5 | 阶段 C：五处同步入 hub（sites.json 条目 name 带「设计版」、deploy-pages.yml 构建段、README 三处、gen-index） | ⬜ | — |
| D6 | merge origin/master（冲突规则照 SKILL 收尾节）→ 最终 push → STATUS=done | ⬜ | — |

## 设计稿三方向（design-drafts/，截图 1280×800 全页）

| 方向 | 世界 | 配色 | 字体 | 导航模型 | 签名动作 |
|---|---|---|---|---|---|
| A 工程操作手册 | 机械/工程操作手册传统 | 冷纸白 #F1F4F4 + 墨黑 + 信号橙 #C24A0C（Restrained） | Archivo + Noto Sans CJK SC + JetBrains Mono | 左栏手册目录（§ 编号 + 当前节高亮）+ 右页边注栏 | § 编号节首 opener、墨条表头规格表、▲ 注意警示框、页边 xref 交叉引用 |
| B 评测学报 | 学术期刊/实验报告装置（预注册评测文化） | 纸白 #FAF8F3 + 墨黑 + 学报红 #8B2A1F（Restrained） | Spectral + Noto Serif CJK SC（衬线正文）+ Fragment Mono | 顶部栏目 tabs（学报栏目），无侧栏；右边注（sidenotes）+ 文末脚注编号 | booktabs 三线表（无竖线）、双线刊头、引文块、边注编号装置 |
| C 暗夜命令目录 | 终端 + 工具目录（man 页传统；深夜跑编队的屏幕即环境光，暗色由使用场景正当化） | 暖炭黑 #131110 + 暖白 + 琥珀 #FFB224（Committed，无发光效果） | Bricolage Grotesque + Noto Sans CJK SC + Geist Mono | 状态栏 + 命令行栏目导航，无侧栏树；文档页用窄锚点轨道（页内目录） | `$` 提示符贯穿标题/导航/上下页、man 式命令账簿两栏条目、评测数字以运行日志块呈现 |

- 三方向缩略图可辨：A 冷白+左栏橙高亮、B 暖白衬线+顶栏+红、C 全暗+琥珀。
- **可实现性**（Starlight 0.42 主题层）：A/B 最低——CSS 变量 + 自定义首页（astro 页面覆写 hero）+ 表格/代码块样式 + B 的 header 换 tabs（覆写 SiteTitle/头部组件）即达；C 可实现但改动量最大——Starlight 侧栏是框架核心结构，「窄锚点轨道替代侧栏树」需覆写 sidebar 相关组件并在 config 关掉默认侧栏，仍属 theme 层、不 fork，但以 mockup 完全还原为准工作量 A < B < C。

## 下一步

D1 已完成并随本 commit 推送；STATUS=`paused:needs-input`，已在 #17 回帖三方向截图与说明。等用户回复 `/reply 选 A/B/C`（可带修改意见）后，新 run（RESUME=1）按选定方向执行 D3-D6。
