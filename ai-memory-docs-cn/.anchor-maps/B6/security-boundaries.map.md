# B6 锚点映射——security-boundaries.md（B6 新增页翻译，无既有中文版）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题 github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
上游 docs/security-boundaries.md（475 行英文）为新增页：H1 `Security & isolation boundaries — inventory and adversarial-test map` 落进 frontmatter title「安全与隔离边界——清单与对抗性测试地图」，H1 不在正文重复。中文成品 447 行：导语 4 段 + 「## 边界地图」表（257 行边界行 + 2 个表内空行，与上游逐行 1:1）+ 4 个证据小节 + 常设协议 + 仪表板证据与作用域画像断连，全部逐行逐段翻译（表格行 1:1 对应，行号格与覆盖判定 token 保留）。
表头译为 `| # | 边界 | 强制执行的代码 | 对抗性测试 | 覆盖度 |`；覆盖判定取值 STRONG/PARTIAL/FUTURE/ENFORCED/WATCH/MEDIUM 一律保留英文（导语段已给出中文释义），判定格里的英文散文已全部译出（如「在 Unix 上为 STRONG；Windows 的保护仍由数据目录 ACL 承担」）。源文件不含 base64 内嵌图片行；所有超长行均为表格行（最长一行约 55 KB，row 11b），已整行完整翻译，反引号代码片段逐字节保留。
本页无页内自锚链接；出站链接仅文末 `install.md#concurrency-and-recovery` 一处，已译为 `](/install/#并发与恢复)`；正文提及的 AGENTS.md 无链接（保持纯文本）。

## Boundary map | 边界地图 | 边界地图
### IBM Bob evidence | IBM Bob 证据 | ibm-bob-证据
### DeepSeek Harness (DSH) evidence | DeepSeek Harness（DSH）证据 | deepseek-harnessdsh证据
### MiniMax Code evidence | MiniMax Code 证据 | minimax-code-证据
### JetBrains Junie CLI evidence | JetBrains Junie CLI 证据 | jetbrains-junie-cli-证据
## Keeping this current (the standing protocol) | 保持本页最新（常设协议） | 保持本页最新常设协议
## Contextual dashboard evidence and runtime states | 上下文仪表板证据与运行时状态 | 上下文仪表板证据与运行时状态
### Scoped profile disconnect | 作用域画像断连 | 作用域画像断连
