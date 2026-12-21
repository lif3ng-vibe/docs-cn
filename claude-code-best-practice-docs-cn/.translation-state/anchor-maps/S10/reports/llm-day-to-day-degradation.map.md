# 锚点映射 — reports/llm-day-to-day-degradation.md

> 规则：标题译后按 github-slugger 规则（小写、空格转 `-`、CJK 保留）重算；正文无 `#锚点` 页内链接，故仅记录标题对照。
> 格式：原英文标题 | 中文标题 | 新锚点

原英文标题 | 中文标题 | 新锚点
--- | --- | ---
LLM Day-to-Day Degradation: Myth vs Reality | （h1，删除，由 frontmatter title 渲染） | -
🔥 Claude Code Ops 4.6 Analysis. High Reasoning | 🔥 Claude Code Ops 4.6 分析：高推理模式 | -claude-code-ops-46-分析高推理模式
The Full Inference Stack | 完整的推理栈 | 完整的推理栈
Proven Causes: Infrastructure Bugs | 已证实的成因：基础设施 Bug | 已证实的成因基础设施-bug
Anthropic's September 2025 Postmortem | Anthropic 2025 年 9 月的事后复盘 | anthropic-2025-年-9-月的事后复盘
Bug #1 — Context Window Routing Error | Bug #1 —— 上下文窗口路由错误 | bug-1--上下文窗口路由错误
Bug #2 — TPU Output Corruption | Bug #2 —— TPU 输出错乱 | bug-2--tpu-输出错乱
Bug #3 — XLA:TPU Compiler Miscompilation (the nastiest) | Bug #3 —— XLA:TPU 编译器误编译（最恶劣的一个） | bug-3--xlatpu-编译器误编译最恶劣的一个
Why Detection Was Difficult | 为什么难以检测 | 为什么难以检测
Proven Causes: MoE Routing Variance | 已证实的成因：MoE 路由方差 | 已证实的成因moe-路由方差
Measured Day-to-Day Variance Across Providers | 各提供商实测的逐日方差 | 各提供商实测的逐日方差
Proven Causes: System Prompt & Post-Training Updates | 已证实的成因：系统提示词与后训练更新 | 已证实的成因系统提示词与后训练更新
System Prompt Changes | 系统提示词变更 | 系统提示词变更
The Post-Training Theory | 后训练理论 | 后训练理论
Proven Causes: Silent Model Swaps | 已证实的成因：静默模型切换 | 已证实的成因静默模型切换
Contributing Factors | 促成因素 | 促成因素
Quantization Under Load | 高负载下的量化 | 高负载下的量化
Speculative Decoding | 投机解码 | 投机解码
Context Window Pollution | 上下文窗口污染 | 上下文窗口污染
The Stanford Study — And Why It's Complicated | 斯坦福研究——以及为什么它很复杂 | 斯坦福研究以及为什么它很复杂
What the Study Proved | 这项研究证明了什么 | 这项研究证明了什么
Methodological Critiques | 方法学批评 | 方法学批评
The Psychology | 心理学因素 | 心理学因素
Confirmation Bias | 确认偏误 | 确认偏误
The Honeymoon Effect | 蜜月期效应 | 蜜月期效应
Task Difficulty Variance | 任务难度方差 | 任务难度方差
The "Weekend Claude" Myth | "周末 Claude" 迷思 | 周末-claude-迷思
Stochastic Nature of LLMs | LLM 的随机性 | llm-的随机性
Bottom Line | 结论 | 结论
Sources | 参考资料 | 参考资料
🔥 Codex 5.3 High Reason and Finding | 🔥 Codex 5.3 高推理与分析结论 | -codex-53-高推理与分析结论
Report Scope | 报告范围 | 报告范围
Observed Pattern | 观察到的模式 | 观察到的模式
High Reason: Why Codex 5.3 Can Look Better in a Bad Window | 高推理：为什么 Codex 5.3 在劣化窗口期看起来更强 | 高推理为什么-codex-53-在劣化窗口期看起来更强
Detailed Finding | 详细分析结论 | 详细分析结论
Hypothesis Ranking for This Pattern | 针对该模式的假设排序 | 针对该模式的假设排序
What Would Confirm or Falsify This Finding | 什么能证实或证伪这一结论 | 什么能证实或证伪这一结论
Practical Engineering Guidance | 实用工程建议 | 实用工程建议
Final Conclusion | 最终结论 | 最终结论

## 链接与图片处理记录

- `<a href="../">` → `<a href="/">`（返回链接）
- `<img src="../!/claude-jumping.svg">` → `src="/!/claude-jumping.svg"`
- `<img src="assets/llm-degradation*.png">` → `https://github.com/shanraisshan/claude-code-best-practice/blob/cee187ab/reports/assets/llm-degradation*.png`（站点无此图）
- 外链（x.com、anthropic.com、arxiv 等）原样保留；正文无 `.md` 站内链接、无 `#` 页内锚点
- 推理栈 ASCII 图为代码块，保留原文不译
