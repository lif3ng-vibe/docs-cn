---
title: "Vibe coding（氛围编程）"
source: "https://www.aihero.dev/ai-coding-dictionary/vibe-coding"
---

用户不经[人工评审](/terms/human-review)就接受[agent](/terms/agent)代码的工作模式。diff 被当作不透明的——要紧的是程序行为对不对，不是里面是什么。[自动化评审](/terms/automated-review)和[自动化检查](/terms/automated-check)仍可能跑；氛围编程对两者不置可否。

这个词出自 Andrej Karpathy，[2025 年初创造](https://x.com/karpathy/status/1886192184808149383)：你"完全交给感觉（give in to the vibes）"、"忘了代码的存在"——描述你要什么，接受回来的，靠运行来判断它。

氛围编程用检查换速度。读 diff 通常是 agent 驱动工作里最慢的一步，扔掉它就移除了主要瓶颈。对失败便宜的代码——[原型](/terms/prototyping)、一次性脚本、内部工具——这是笔合理的交易。风险随代码的寿命和赌注增长。

账单晚些到。氛围编程出来的改动积累成一个没人读过的代码库，而且行为是唯一被检查过的东西——于是任何行为不暴露的问题，一个写进日志的秘密、一个缺失的边界情形、悄悄错了的数据处理，无声上线。第一次有人调这个系统，就是第一次有人读这些代码。人工评审没了之后，还在跑的任何自动化验证——测试、类型、自动化评审——是代码经过的唯一闸门。把同样的立场用在改动来自[软件工厂](/terms/software-factory)的整个代码库（或其中一部分）上，就是[黑灯工厂](/terms/dark-factory)。

避免：把"vibe coding"当"低质量 AI 编码"的同义词——这个词命名的是评审立场，不是产出的代码。

用法：

"auth 流程里它改了什么你读了吗？"

"氛围编的——登录还能用，我就查了这么多。"

"push 前读读 diff 吧，auth 上凭感觉是秘密漏进日志的路子。"
