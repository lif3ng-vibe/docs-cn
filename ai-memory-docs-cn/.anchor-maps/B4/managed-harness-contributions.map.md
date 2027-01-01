# B4 锚点映射——managed-harness-contributions.md（上游 77e8907 → 29d4950）

行格式：`原英文标题 | 中文标题 | 新锚点`（新锚点 = 中文标题的 Astro/github-slugger slug：CJK 保留、拉丁小写、空格转 -、去全角标点；已用项目内 node_modules/github-slugger 实测）。
本章为增量改（英文 diff +15/−5）：标题树零变化（7 个 ## 全保留）；frontmatter description 随托管清单更新（新增 GitHub Copilot CLI、Gemini CLI、Qwen Code、JetBrains Junie CLI）。中文成品 106 行（原 104 行）。
本页自锚链接：无页内 `#` 自锚；入站链接均为页面级 `/managed-harness-contributions/`。

## 1. Establish the native contract | 1. 确立原生契约 | 1-确立原生契约
## 2. Register the harness deliberately | 2. 审慎注册外壳 | 2-审慎注册外壳
## 3. Preserve native argv and session ownership | 3. 保留原生 argv 与会话所有权 | 3-保留原生-argv-与会话所有权
## 4. Discover and export read-only | 4. 只读发现与导出 | 4-只读发现与导出
## 5. Deliver context before acknowledging it | 5. 先投递上下文再确认 | 5-先投递上下文再确认
## 6. Keep workstream invariants intact | 6. 保持工作流不变量 | 6-保持工作流不变量
## 7. Required tests | 7. 必需的测试 | 7-必需的测试

注：非托管清单 Gemini CLI → IBM Bob；§4 新增「同一导出器构建跨外壳切换的本地上一会话卷宗（dossier）」一段；§7 门禁命令去掉 `TAILWIND_SKIP=1` 前缀。
