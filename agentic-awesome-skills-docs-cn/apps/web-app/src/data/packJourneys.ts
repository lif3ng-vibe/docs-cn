export const packJourneys = [
  { id: 'build', title: '做出一个产品', description: 'Web 应用、移动端体验与 API。', steps: ['需求简报', '界面', '可运行的应用'], packs: ['web-app','aas-mobile-app-builder','aas-python-api-builder','aas-api-platform-builder','aas-secure-app-builder','essentials','indie-game-dev','systems-programming','makepad-builder','architecture-design'] },
  { id: 'design', title: '设计与表达', description: '界面、无障碍体验与演示文稿。', steps: ['想法', '设计', '评审'], packs: ['design-studio','aas-accessibility-inclusive-ux','aas-documents-presentations','design-how'] },
  { id: 'data', title: '读懂数据', description: '可靠的管道、分析与有用的结论。', steps: ['数据源', '分析', '洞察'], packs: ['aas-data-analytics','aas-data-engineering-platform'] },
  { id: 'agents', title: '连接与自动化', description: '智能体、MCP 工具与可复用的工作流。', steps: ['触发', '工具', '结果'], packs: ['aas-agent-mcp-builder','aas-automation-builder','aas-ai-product-evaluation-ops','skill-author','sybil-solutions'] },
  { id: 'quality', title: '测试与防护', description: '测试、安全、基础设施与恢复。', steps: ['检视', '改进', '验证'], packs: ['aas-security-engineer','aas-qa-test-automation','aas-devops-cloud','aas-observability-ir','aas-privacy-compliance-engineering','oss-maintainer'] },
  { id: 'growth', title: '发布与增长', description: '定位、获客与国际化触达。', steps: ['受众', '发布', '复盘'], packs: ['aas-marketing-seo-growth','aas-saas-launch-revenue','aas-localization-international-growth','commerce-payments','odoo-erp'] },
];
export const packTitles: Record<string, string> = {
'web-app':'做一个 Web 应用','aas-mobile-app-builder':'做一个移动应用','aas-python-api-builder':'做一个 Python 服务','aas-api-platform-builder':'设计一个 API 平台','aas-secure-app-builder':'加固应用安全',
'design-studio':'设计产品体验','aas-accessibility-inclusive-ux':'让界面无障碍','aas-documents-presentations':'制作文档与演示',
'aas-data-analytics':'分析数据并解释结果','aas-data-engineering-platform':'搭建可靠的数据管道',
'aas-agent-mcp-builder':'构建智能体或 MCP 工具','aas-automation-builder':'把工作流自动化','aas-ai-product-evaluation-ops':'评估一个 AI 功能',
'aas-security-engineer':'审阅安全性','aas-qa-test-automation':'测试一个应用','aas-devops-cloud':'准备云与交付','aas-observability-ir':'调查一次事故','aas-privacy-compliance-engineering':'审阅隐私控制',
'aas-marketing-seo-growth':'规划营销与获客','aas-saas-launch-revenue':'准备 SaaS 发布','aas-localization-international-growth':'触达新语言与新市场',
};
