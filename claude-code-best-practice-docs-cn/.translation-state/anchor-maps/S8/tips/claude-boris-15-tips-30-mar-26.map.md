# 锚点映射 — tips/claude-boris-15-tips-30-mar-26

格式：原英文标题 | 中文标题 | 新锚点（github-slugger，小写、空格转 -、CJK 保留、全角标点去除；slug 已用仓库内 node_modules/github-slugger 实测）

15 Hidden & Under-Utilized Features in Claude Code — From Boris Cherny | Boris 的 15 个隐藏功能（2026-03-30） | （正文一级标题已删，由 frontmatter title 渲染）
Context | 背景 | 背景
1/ Claude Code Has a Mobile App | 1/ Claude Code 有移动应用 | 1-claude-code-有移动应用
2/ Move Sessions Between Mobile/Web/Desktop and Terminal | 2/ 在移动端/网页端/桌面端与终端之间迁移会话 | 2-在移动端网页端桌面端与终端之间迁移会话
3/ /loop and /schedule — Two of the Most Powerful Features | 3/ /loop 与 /schedule——两个最强大的功能 | 3-loop-与-schedule两个最强大的功能
4/ Use Hooks to Deterministically Run Logic | 4/ 用钩子确定性运行逻辑 | 4-用钩子确定性运行逻辑
5/ Cowork Dispatch | 5/ Cowork Dispatch | 5-cowork-dispatch
6/ Use the Chrome Extension for Frontend Work | 6/ 做前端工作时用 Chrome 扩展 | 6-做前端工作时用-chrome-扩展
7/ Use the Claude Desktop App to Auto-Start and Test Web Servers | 7/ 用 Claude 桌面应用自动启动并测试 Web 服务器 | 7-用-claude-桌面应用自动启动并测试-web-服务器
8/ Fork Your Session | 8/ 分叉你的会话 | 8-分叉你的会话
9/ Use /btw for Side Queries | 9/ 用 /btw 顺带提问 | 9-用-btw-顺带提问
10/ Use Git Worktrees | 10/ 使用 Git worktree | 10-使用-git-worktree
11/ Use /batch to Fan Out Massive Changesets | 11/ 用 /batch 扇出大规模变更集 | 11-用-batch-扇出大规模变更集
12/ Use --bare to Speed Up SDK Startup by Up to 10x | 12/ 用 --bare 将 SDK 启动提速至多 10 倍 | 12-用---bare-将-sdk-启动提速至多-10-倍
13/ Use --add-dir to Give Claude Access to More Folders | 13/ 用 --add-dir 让 Claude 访问更多文件夹 | 13-用---add-dir-让-claude-访问更多文件夹
14/ Use --agent to Give Claude Code a Custom System Prompt & Tools | 14/ 用 --agent 给 Claude Code 自定义系统提示词与工具 | 14-用---agent-给-claude-code-自定义系统提示词与工具
15/ Use /voice to Enable Voice Input | 15/ 用 /voice 开启语音输入 | 15-用-voice-开启语音输入
Sources | 参考资料 | 参考资料

> 本页正文无页内 `#锚点` 跳转链接，无需改写入链。正文无 `[x](y.md)` 型站内相对链接：`../` 表格返回链接改为 `/`；`../!/claude-jumping.svg` 改为 `/!/claude-jumping.svg`；16 张 `assets/boris-26-3-30/*.png` 站内没有，按规范改指 GitHub blob（tips/assets/boris-26-3-30/N.png @ cee187ab）；x.com 外链原样保留；两处 bash 代码块与 /btw 终端输出块按规范不译。
