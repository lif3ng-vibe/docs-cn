# 锚点映射 — reports/claude-agent-sdk-vs-cli-system-prompts.md → src/content/docs/reports/claude-agent-sdk-vs-cli-system-prompts.md

格式：原英文标题 | 中文标题 | 新锚点（github-slugger，小写、空格转 -、CJK 保留；slug 已用仓库内 node_modules/github-slugger 实测）

Claude Agent SDK vs Claude CLI: System Prompts and Output Consistency | Agent SDK vs CLI：系统提示词与输出一致性 | （正文一级标题已删，由 frontmatter title 渲染）
Executive Summary | 摘要 | 摘要
1. System Prompt Comparison | 1. 系统提示词对比 | 1-系统提示词对比
Claude CLI (Claude Code) | Claude CLI（Claude Code） | claude-cliclaude-code
Claude Agent SDK | Claude Agent SDK | claude-agent-sdk
2. What Each Interface Sends | 2. 各接口分别发送什么 | 2-各接口分别发送什么
Example: "What is the capital of Norway?" | 示例：“挪威的首都是哪里？” | 示例挪威的首都是哪里
Via Claude CLI | 通过 Claude CLI | 通过-claude-cli
Via Claude Agent SDK (Default) | 通过 Claude Agent SDK（默认） | 通过-claude-agent-sdk默认
Via Agent SDK (with `claude_code` preset) | 通过 Agent SDK（使用 `claude_code` 预设） | 通过-agent-sdk使用-claude_code-预设
3. Customization Methods | 3. 定制方法 | 3-定制方法
Claude CLI Customization | Claude CLI 的定制方式 | claude-cli-的定制方式
Agent SDK Customization | Agent SDK 的定制方式 | agent-sdk-的定制方式
Configuration Comparison Table | 配置对比表 | 配置对比表
4. Output Consistency Guarantees | 4. 输出一致性保证 | 4-输出一致性保证
Critical Finding: NO Determinism Guaranteed | 关键发现：不保证确定性 | 关键发现不保证确定性
Factors Preventing Identical Output | 导致输出不一致的因素 | 导致输出不一致的因素
Temperature and Sampling | Temperature 与采样 | temperature-与采样
5. Achieving Maximum Consistency | 5. 实现最大程度的一致性 | 5-实现最大程度的一致性
Agent SDK Configuration | Agent SDK 配置 | agent-sdk-配置
CLI Configuration | CLI 配置 | cli-配置
Still Not Guaranteed | 仍无法保证 | 仍无法保证
6. Practical Implications | 6. 实际影响 | 6-实际影响
When to Use Each Interface | 何时使用哪个接口 | 何时使用哪个接口
Design Recommendations | 设计建议 | 设计建议
7. System Prompt Token Impact | 7. 系统提示词的 Token 影响 | 7-系统提示词的-token-影响
8. Summary Table | 8. 总结表 | 8-总结表
9. Conclusion | 9. 结论 | 9-结论
Sources | 参考来源 | 参考来源

正文 `#锚点` 链接同步：无（正文不含页内锚点链接）

链接改写备注：

- `../`（返回目录链接）→ `/`（"← Back to Claude Code Best Practice" → "← 返回 Claude Code 最佳实践"）
- `<img src="../!/claude-jumping.svg">` → `src="/!/claude-jumping.svg"`（站点 public/!/ 已有）
- `assets/sdk-vs-cli-diagram.svg`（站点 src/content/docs/reports/assets 不存在）→ GitHub blob 外链（cee187ab）：https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/reports/assets/sdk-vs-cli-diagram.svg
- Sources 一节 8 条均为外部文档/仓库链接，原样保留，仅译链接文字
