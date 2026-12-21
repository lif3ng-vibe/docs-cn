# 整合后的插件供给

编辑精选供给包含 30 个聚焦技能包以及全库插件。Codex 与 Claude 两个市场的条目均派生自同一份编辑精选清单。28 个重叠技能包被合并进现有目的地，而不是以重复的兼容插件形式提供。未删除任何权威技能。

Web App 与 Design Studio 的目的地 ID 缩短为 `web-app` 和 `design-studio`，使 Codex 的限定技能名保持在现有 64 字符上限之内。它们原先的 AAS ID 仅作查找别名；迁移时请使用新的市场条目。

## 现有安装

已安装的旧副本不会被自动替换或移除。请更新市场，查看目的地技能包，通过宿主的常规插件控件安装它，然后停用或卸载已退役的技能包，以避免技能重复激活。在验证替换结果之前，不要卸载旧技能包。全库插件保持不变。

旧技能包 ID 与旧名称仍作为激活助手的查找别名。它们会解析到整个整合后的技能包，其中包含的技能可能多于旧技能包。它们不是可安装的市场别名；Codex 与 Claude 均未声称会自动重定向插件 ID。本次迁移不会配置任何账号、外部连接器或凭据。

## 替换对照

| 原技能包 / ID | 替代技能包 | 稳定目的地 ID |
| --- | --- | --- |
| Security Engineer (`security-engineer`) | AAS Security Engineer | `aas-security-engineer` |
| Security Developer (`security-developer`) | AAS Secure App Builder | `aas-secure-app-builder` |
| Web Wizard (`web-wizard`) | AAS Web App Builder | `web-app` |
| Web Designer (`web-designer`) | AAS Product Design Studio | `design-studio` |
| Agent Architect (`agent-architect`) | AAS Agent & MCP Builder | `aas-agent-mcp-builder` |
| LLM Application Developer (`llm-application-developer`) | AAS Agent & MCP Builder | `aas-agent-mcp-builder` |
| Python Pro (`python-pro`) | AAS Python Development | `aas-python-api-builder` |
| Startup Founder (`startup-founder`) | AAS SaaS Launch & Revenue | `aas-saas-launch-revenue` |
| Marketing & Growth (`marketing-growth`) | AAS Marketing, SEO & Growth | `aas-marketing-seo-growth` |
| DevOps & Cloud (`devops-cloud`) | AAS DevOps & Cloud | `aas-devops-cloud` |
| Observability & Monitoring (`observability-monitoring`) | AAS Observability & Incident Response | `aas-observability-ir` |
| Data & Analytics (`data-analytics`) | AAS Data Analytics & Business Intelligence | `aas-data-analytics` |
| Data Engineering (`data-engineering`) | AAS Data Engineering Platform | `aas-data-engineering-platform` |
| QA & Testing (`qa-testing`) | AAS QA & Test Automation | `aas-qa-test-automation` |
| Mobile Developer (`mobile-developer`) | AAS Mobile App Builder | `aas-mobile-app-builder` |
| Automation Builder (`automation-builder`) | AAS Automation Builder | `aas-automation-builder` |
| Documents & Presentations (`documents-presentations`) | AAS Documents & Presentations | `aas-documents-presentations` |
| SEO Specialist (`seo-specialist`) | AAS Marketing, SEO & Growth | `aas-marketing-seo-growth` |
| Expo & React Native (`expo-react-native`) | AAS Mobile App Builder | `aas-mobile-app-builder` |
| Creative Director (`creative-director`) | AAS Product Design Studio | `design-studio` |
| Business Analyst (`business-analyst`) | AAS Data Analytics & Business Intelligence | `aas-data-analytics` |
| DDD & Evented Architecture (`ddd-evented-architecture`) | Architecture & Domain Modeling | `architecture-design` |
| Integration & APIs (`integration-apis`) | Payments & Service Integrations | `commerce-payments` |
| Full-Stack Developer (`full-stack-developer`) | AAS Backend & API Platform | `aas-api-platform-builder` |
| RevOps & CRM Automation (`revops-crm-automation`) | AAS Automation Builder | `aas-automation-builder` |
| Apple Platform Design (`apple-platform-design`) | AAS Mobile App Builder | `aas-mobile-app-builder` |
| Azure AI & Cloud (`azure-ai-cloud`) | AAS DevOps & Cloud | `aas-devops-cloud` |
| TypeScript & JavaScript (`typescript-javascript`) | AAS Web App Builder | `web-app` |
| AAS Web App Builder (`aas-web-app-builder`) | AAS Web App Builder | `web-app` |
| AAS Product Design Studio (`aas-product-design-studio`) | AAS Product Design Studio | `design-studio` |

## 在其余技能包之间选择

共享的单个技能不会造成技能包重复。Security Engineer 负责评估已授权的目标；Secure App Builder 负责实现防御性控制措施；Privacy & Compliance Engineering 负责梳理数据控制与证据。Product Design Studio 负责确定视觉方向；Web App Builder 负责实现浏览器端功能；Mobile App Builder 负责实现移动端功能。Backend & API Platform 覆盖跨技术栈的服务架构与契约生命周期；Python Development 覆盖 Python 语言与框架层面的实现。Data Analytics & Business Intelligence 负责解读指标与决策；Data Engineering Platform 负责构建摄取与转换流水线。SaaS Launch & Revenue 覆盖产品发布与定价；Marketing, SEO & Growth 覆盖获客内容。AI Product & Evaluation Ops 负责定义功能成功标准与评估；Agent & MCP Builder 负责实现智能体工具与工作流。

Odoo ERP、Makepad Builder、Systems Programming、Indie Game Dev、OSS Maintainer、Skill Author 与 Essentials 仍保有各自独立的职责。其他重叠的历史专项方向已被吸收合并，而不是作为并列技能包保留。

本次整合属于源码层面的维护。安装可用性要等下一个发布版本才会生效；不可变的 19.6.0 市场与软件包不会被改写。
