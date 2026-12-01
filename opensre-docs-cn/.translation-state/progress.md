# progress — opensre-docs-cn（CI 模式）

- 上游：Tracer-Cloud/opensre（快照 `d3d0af888005dd6ed29cb5a5ec7223c6150b1fdf`），文档在其 `docs/`（Mintlify，docs.json + .mdx）
- 线上文档站：https://www.opensre.com/docs/（Mintlify on Vercel，同域 /docs 子路径；根域名是营销站，勿混）
- 阶段：**全部完成（A 翻译 B0–B14 + B15 终检 + 阶段 C 五处同步）——127/128 文件已译，1 文件 runbook 样例资产按裁定保持英文；STATUS=done**
- 任务：issue #5，DEPLOY_MODE=auto，SLUG=opensre，Pages 路径 /docs-cn/opensre/
- 构建链：`mintlify validate` / `mintlify export --disable-openapi`（匿名可用，同 claude-mem/pi/ollama/ag-ui 先例）→ `scripts/prefix-dist.mjs` 加 /docs-cn/opensre 前缀 → CI 纯拷贝
- 基线英文导出（锚点底稿）：/tmp/opensre-dist-en（不进 git；续跑时重新生成）
- 已知限制：匿名导出无搜索索引（搜索钮死，Mintlify 导出通病，同 pi/ag-ui）

## 范围裁定（B0 确认，后续 run 沿用）

- **线上 sitemap 169 URL；导航（docs.json groups）= 125 页**；匿名 export 渲染 = 125 页（与 llms.txt 一致，已三方对账）
- **翻译范围 = 导航 125 页 + snippets×3（内嵌组件）= 128 文件**
- **不译**（保持英文原样）：
  - 44 个孤儿页：daily-updates 29 日期页 + overview、ARCHITECTURE.md、DEVELOPMENT.md、NAMING.md、agents.md、adding-tools-and-integrations.md、interactive-shell-action-policy.md、surface-boot-chain.md、terminal_metrics_runbook.md、tool-placement-policy.md——不在 docs.json 导航、匿名导出不渲染、导航站对它们零入链（daily-updates 仅被 overview.mdx 内链，自成孤岛）
  - 未发布文件：README.md、benchmarks/README.md、good-first-issues/README.md、guardrails/README.md、development.mdx（sitemap 不含）
- 资产：上游 208 个未被任何源文件引用的媒体文件（124MB，主要是 images/tutorials 孤儿树 59MB）**未入库**；被引用媒体全部保留（~13MB）
- docs.json 中文化：name→「OpenSRE 文档」、9 顶层组+9 嵌套组全译、navbar Releases→版本发布、footer copyright 译；redirects/URL 一律不动
- validate 基线：通过（2 条 duplicate-h1 警告=上游风格，忠实保留）

## 批次

| 批 | 内容 | 状态 |
|---|---|---|
| B0 | 脚手架：源拷入（剔除未引用媒体）、package.json/.gitignore/scripts 工具链、npm install、validate、EN 基线导出、docs.json 中文化、GLOSSARY、progress | ✅（本 commit） |
| B1 | 欢迎 4：index、getting-started/showcase、getting-started/features、guides/faq | ✅（4 文件全译；页内锚点 0；跨页锚点待 B15 回修；映射 4 份） |
| B2 | 快速上手 10：getting-started/quickstart + install×9 | ✅（10 文件全译；页内锚点改写 2 处（quickstart）；跨页锚点 2 处记入映射待 B15；映射 10 份） |
| B3 | CI/CD 5：cicd/overview、cicd-analytics-demo、github-ci-fix、ci-repair-agent、github-ci-health-scan | ✅（5 文件全译 34 标题；页内锚点 0；跨页锚点若干待 B15；映射 5 份） |
| B4 | Shell 3：getting-started/interactive-shell-commands（62K 独占）、interactive-shell-assistant、goals | ✅（3 文件全译 49 标题；页内锚点改写 2 处；跨页入站深链 3 处记入映射待 B15；映射 3 份） |
| B5 | 指南+随处运行+社区 9：guides/otel-payment-triage、deployment、headless-cli、api、python-api、hosting-the-agent、bi-weekly-giveaway、pr-review-flow + platform/masking | ✅（9 文件全译 55 标题；页内锚点 0；映射 9 份） |
| B6 | 平台 9：llm-providers（45K 独占）、multi-instance-integrations、interactive-shell-privacy、sessions、principal-scoped-storage、memory、work-management、cron、closed-loop-learning | ✅（9 文件全译 89+26 标题；页内锚点改写 3 处；映射 9 份） |
| B7 | 集成 9：integrations/index、mcp-servers + monitoring×7（azure-monitor、betterstack、coralogix、datadog、grafana、grafana_annotations、groundcover） | ✅（9 文件全译 124 标题；页内锚点改写 9 处；映射 9 份） |
| B8 | monitoring×9：honeycomb、new_relic、openobserve、posthog、posthog-mcp、signoz、splunk、tempo、victoria_logs | ✅（9 文件全译 112 标题；页内锚点改写 3 处；映射 9 份） |
| B9 | incidents×8 | ✅（8 文件全译 93 标题；页内锚点 0；跨页入站深链记录待 B15；映射 8 份） |
| B10 | cloud×14（两个子代理各 7） | ✅（14 文件全译 170 标题；页内锚点改写 4 处（aws #setup→#配置、cloudwatch #iam-permissions→#iam-权限、eks #kubernetes-access→#kubernetes-访问权限、helm #advanced→#进阶）；1 处 CJK 粗体闭合修复（helm L11）；跨页链接未动待 B15；映射 14 份） |
| B11 | code×12（两个子代理各 6） | ✅（12 文件全译 124 标题；页内锚点 0；1 处跨页锚点提前回修（github-actions → github #故障排查，目标已译）；映射 12 份） |
| B12 | collaboration×4 + messaging×9 | ✅（13 文件全译 165 标题；页内锚点改写 1 处（buzz #step-4-enable-two-way-chat→#步骤-4启用双向聊天）；CJK 粗体闭合修复 4 处（rocketchat×2、telegram、twilio-sms）；映射 13 份） |
| B13 | databases×14（两个子代理各 7） | ✅（14 文件全译 169 标题；页内锚点改写 2 处（neon #postgres-diagnostics-on-neon→#neon-上的-postgres-诊断、#remote-sync-to-neon-object-storage→#远程同步到-neon-object-storage）；映射 14 份） |
| B14 | workflows×6 + snippets×3 | ✅（workflows 6 文件全译 72 标题（airflow 13、dagster 12、temporal 13、kafka 11、prefect 11、rabbitmq 12），页内锚点 0；CJK 粗体闭合修复 4 处（dagster×3、temporal）；snippets 3 文件处理完毕：snippet-intro.mdx 全译、code-preview.mdx UI 文案 2 处（Copy code→复制代码、See all N lines→查看全部 N 行）、runbooks/checkout-high-latency.md 判定样例资产保持英文（正文以其上游 GitHub URL 为引用示例；非导航页不渲染）；映射 9 份） |
| B15 | 终检（残留/锚点三轮回修/字面**）+ README + prefix 冒烟 + 阶段 C 五处同步 | ✅（本 commit）：残留全站扫描=已知误报全为 UI 字面/链接 slug 合法形态；跨页锚点回修 3 轮——repair 23 处（scripts/repair-anchors-cn.mjs 修复 map 文件名匹配 bug 后）+ 手工 4 处（github-ci-fix、install-local、buzz 页内 slug、privacy 遥测）+ index.mdx 第二链接，verify-anchors-cn.mjs 终态 CLEAN（129 页/14718 id 全命中）；dist 字面 ** 精扫终态 CLEAN（修复 sentry、splunk×2、cron 3 处跨批遗漏）；prefix-dist 9398 refs + smoke 冒烟全 200（页/JS/CSS/字体，中文渲染确认）；项目 README 重写；术语终检回写 GLOSSARY；阶段 C 五处同步（sites.json+gen-index 34 站、deploy-pages.yml 构建段+Assemble、hub README×3） |

## 已译文件清单

- B0：docs.json（导航中文化）+ GLOSSARY.md（尚无正文页）
- B1（4）：index、getting-started/showcase、getting-started/features、guides/faq（逐文件映射在 ../.anchor-maps-opensre/B1/）
- B2（10）：getting-started/quickstart、install/ 全部 9 文件（index、install-local、install-enterprise、macos、linux-local、windows-local、docker、environment-variables、remote-sync）（映射在 ../.anchor-maps-opensre/B2/）
- B3（5）：cicd/ 全部（overview、cicd-analytics-demo、github-ci-fix、ci-repair-agent、github-ci-health-scan）（映射在 ../.anchor-maps-opensre/B3/）
- B4（3）：getting-started/interactive-shell-commands（35 标题）、interactive-shell-assistant、goals（映射在 ../.anchor-maps-opensre/B4/）
- B5（9）：guides/ 8 文件（otel-payment-triage、deployment、headless-cli、api、python-api、hosting-the-agent、bi-weekly-giveaway、pr-review-flow）+ platform/masking（映射在 ../.anchor-maps-opensre/B5/）
- B6（9）：platform/ 全部 9 文件（llm-providers 46K/14 标题+22 Accordion、cron 26K/21 标题、memory、multi-instance-integrations、sessions、interactive-shell-privacy、principal-scoped-storage、work-management、closed-loop-learning）（映射在 ../.anchor-maps-opensre/B6/）
- B7（9）：integrations/index、mcp-servers、monitoring×7（azure-monitor、betterstack、coralogix、datadog、grafana 20K/25 标题、grafana_annotations、groundcover）（映射在 ../.anchor-maps-opensre/B7/）
- B8（9）：monitoring×9（honeycomb、new_relic、openobserve、posthog、posthog-mcp、signoz、splunk、tempo、victoria_logs）（映射在 ../.anchor-maps-opensre/B8/）
- B9（8）：incidents×8（sentry、sentry-mcp、fix-sentry-issue、alertmanager、runbook-guided-investigations、incident_io、pagerduty、servicenow）（映射在 ../.anchor-maps-opensre/B9/）
- B10（14）：integrations/cloud/ 全部 14 文件（argocd、aws、aws_lambda、cloudtrail_events、cloudwatch、ec2、eks、elb、helm、kubernetes、railway、s3、sqs_queues、vercel）（映射在 ../.anchor-maps-opensre/B10/）
- B11（12）：integrations/code/ 全部 12 文件（architecture-audit-tool、bitbucket、counting-files、github、github-actions、github-security-fix、github-workflow-tools、gitlab、jenkins、pi-coding、resolve-merge-conflicts、structured-file-tool）（映射在 ../.anchor-maps-opensre/B11/）
- B12（13）：integrations/collaboration/ 全部 4 文件（google-docs、jira、pipedream、trello）+ integrations/messaging/ 全部 9 文件（buzz、discord、index、rocketchat、slack、smtp、telegram、twilio-sms、whatsapp）（映射在 ../.anchor-maps-opensre/B12/）
- B13（14）：integrations/databases/ 全部 14 文件（azure-sql、clickhouse、elasticsearch、mariadb、mongodb-atlas、mongodb、mysql、neon、opensearch、postgresql、rds、redis、snowflake、supabase）（映射在 ../.anchor-maps-opensre/B13/）
- B14（9）：integrations/workflows/ 全部 6 文件（airflow、dagster、kafka、prefect、rabbitmq、temporal）+ snippets/ 3 文件（snippet-intro.mdx 全译、code-preview.mdx UI 文案、runbooks/checkout-high-latency.md 保持英文）（映射在 ../.anchor-maps-opensre/B14/）

## 锚点回修状态

- **终态：verify-anchors-cn.mjs CLEAN**（129 页 / 14718 个真实 heading id，页内+跨页全部命中）
- 回修历程：round 1 = repair-anchors-cn.mjs（修复其 map 文件名匹配 bug：`<file>.mdx` ↔ 全路径虚线形 + 唯一 basename 两级匹配）改写 22 处 + index.mdx 第二链接手工 1 处；round 2 = 手工 4 处（cicd/github-ci-fix→信任模式、/auto-与确认流程、install/install-local→步骤-3：选择要做什么、messaging/buzz 页内→步骤-4：启用双向聊天、platform/interactive-shell-privacy→遥测与监控——实测量确认 Mintlify slugger 保留全角标点）；round 3 复验 CLEAN
- 逐文件标题映射在 ../.anchor-maps-opensre/B1–B14/（B15 不新增页面映射）
- 英文基线导出 /tmp/opensre-dist-en（快照 d3d0af88 重生成，129 页，不进 git）

## 收官说明

全流程完成：阶段 A 翻译（B0–B14，127/128 文件，1 样例资产按裁定保持英文、44 孤儿页不译）→ 阶段 B 构建演练（validate 全绿 + CN export + 锚点三轮回修至 CLEAN + dist 字面 ** 精扫 CLEAN + prefix 9398 refs + smoke 冒烟全 200）→ 阶段 C 五处同步（sites.json + gen-index 34 站、deploy-pages.yml opensre 构建段 + Assemble、hub README 收录表/结构树/访问地址三处）。DEPLOY_MODE=auto：workflow 在本 STATUS=done 后自动合并 master 并部署，上线地址 https://lif3ng-vibe.github.io/docs-cn/opensre/ 。已知限制：匿名导出无搜索索引（搜索钮死，Mintlify 导出通病，同 pi/ag-ui 先例）。
