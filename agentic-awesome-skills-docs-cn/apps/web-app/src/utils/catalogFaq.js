const FAQ_ITEMS = [
  {
    question: 'Agentic Awesome Skills 是什么？',
    answer: (countLabel) =>
      `Agentic Awesome Skills 是一个面向 AI 编码智能体的可复用 SKILL.md 指令库，收录 ${countLabel} 条技能。AAS Core 提供本地目录发现，记录你的智能体选择的技能，校验所选结果并预览计划。`,
  },
  {
    question: '怎么使用 AAS Core 预览？',
    answer:
      '用 AAS CLI 配置本地 stdio MCP，让智能体检索并检视完整目录，由它自己选定确切的技能 ID，再结合项目档案校验 aas-stack.json schema，并在 CLI 里预览不可变的计划。应用与恢复不在"只预览不落盘"的路径之内。',
  },
  {
    question: 'Agentic Awesome Skills 是一个 GitHub 仓库吗？',
    answer:
      '是。GitHub 仓库 https://github.com/sickn33/agentic-awesome-skills 是 AAS Core、其 CLI 与本地 MCP、技能目录、插件及文档的权威来源。本站是其配套的目录浏览与本地产物审核界面。',
  },
  {
    question: 'AAS 专项插件是什么？',
    answer:
      'AAS 专项插件是技能库按领域聚焦的分发形态：把 Web 应用、安全、数据分析、文档、DevOps、QA、OSS 维护以及智能体 / MCP 工作所需的技能打包在一起，让你从合适的入口起步，而不必激活整个目录。',
  },
  {
    question: '技能和 MCP 工具有什么区别？',
    answer:
      '技能是告诉 AI 助手如何执行某个工作流的可复用手册；MCP 工具则暴露外部系统或可调用的动作。技能约束行为、上下文、限制与产出质量；MCP 工具提供智能体执行这些指令时可能需要的外部能力。',
  },
  {
    question: '插件、技能包和工作流有什么不同？',
    answer:
      '插件是可安装的分发单元，技能包是精选的技能推荐组合，工作流是有先后顺序的执行手册。领域明确就从插件入手；想比较相近的技能用技能包；当规划、编码、测试、审计或发布工作需要讲究先后顺序时，用工作流。',
  },
];

export function buildFaqItems(countLabel) {
  return FAQ_ITEMS.map((item) => ({ question: item.question, answer: typeof item.answer === 'function' ? item.answer(countLabel) : item.answer }));
}
