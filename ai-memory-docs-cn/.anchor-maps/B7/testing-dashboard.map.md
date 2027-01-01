# B7 锚点映射——testing-dashboard.md（B7 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
上游 docs/testing-dashboard.md（153 行英文）为新增页：H1 `Dashboard regression tests` 按批次指定落进 frontmatter title「测试仪表盘」，H1 不在正文重复。结构 = 引言 1 段 + 3 个 ## 节（运行检查：1 段 + 1 个 bash 代码块（`#` 注释按口径翻译）+ 4 段；受保护的行为：3 段 + 27 行行为/守卫表；证明守卫能检测故障：1 段 + 36 行故障/用例表 + 3 段），全部逐段翻译、两表 63 行全量翻译，无跳段。
本页自锚链接 0 处，站内出链 0 处；`https://playwright.dev/docs/browsers` 保持上游绝对链接。表格中测试名/断言名（`tabs`、`recipients`、`delivery`、`operations_*`、`token_call_*`、`live_token_*`、`v90_normalizes_codex_cache_once_and_preserves_claude` 等）与文件路径不译，表头与说明列翻译；「Browser/Rust/store/hooks/CLI/web/迁移」等测试归属前缀按列语境译出。
术语：变异（mutation）、变异体（mutant）、变异探针（mutation probe）、守卫（guard）、水位线（watermark）、暂存（spool）、排放（drain）、脱敏（redaction）、外壳（harness）、交叉引用 SessionEnd（钩子事件名不译）、零 LLM；战役（campaign）。

## Run the checks | 运行检查 | 运行检查
## Behaviors protected | 受保护的行为 | 受保护的行为
## Prove the guards detect faults | 证明守卫能检测故障 | 证明守卫能检测故障
