---
title: "Tools Agent"
---

了解如何在 n8n 中使用 AI Agent 节点的 Tools Agent。参考技术文档，把 Tools Agent 集成到你的工作流中。

Tools Agent 使用外部工具[^1]和 API 来执行操作和获取信息。它能理解不同工具的能力，并根据任务判断该用哪个工具。这种智能体有助于把 LLM 与各种外部服务和数据库集成起来。

这个智能体处理工具的能力更强，并且能保证标准的输出格式。

Tools Agent 实现了 [LangChain 的工具调用](https://docs.langchain.com/oss/javascript/langchain/tools)接口。该接口描述可用的工具及其 schema。智能体还改进了输出解析能力，因为它把解析器作为格式化工具传给模型。

关于 AI Agent 节点本身的更多信息，参见 [AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)。

你可以把这个智能体与[聊天触发器](/integrations/builtin/core-nodes/n8n-nodes-langchain-chattrigger/)节点一起使用。连接一个记忆子节点，用户就能进行包含多个提问的持续对话。记忆不会跨会话持久保存。

此智能体支持以下聊天模型：

* [OpenAI Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatopenai/)
* [Groq Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatgroq/)
* [Mistral Cloud Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatmistralcloud/)
* [Anthropic Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatanthropic/)
* [Microsoft Foundry Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatazureopenai/)

<details>

<summary>Tools Agent 可以使用以下工具……</summary>

* [Call n8n Workflow](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolworkflow/)
* [Code](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolcode/)
* [HTTP Request](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)
* [Action Network](/integrations/builtin/app-nodes/n8n-nodes-base-actionnetwork/)
* [ActiveCampaign](/integrations/builtin/app-nodes/n8n-nodes-base-activecampaign/)
* [Affinity](/integrations/builtin/app-nodes/n8n-nodes-base-affinity/)
* [Agile CRM](/integrations/builtin/app-nodes/n8n-nodes-base-agilecrm/)
* [Airtable](/integrations/builtin/app-nodes/n8n-nodes-base-airtable/)
* [APITemplate.io](/integrations/builtin/app-nodes/n8n-nodes-base-apitemplateio/)
* [Asana](/integrations/builtin/app-nodes/n8n-nodes-base-asana/)
* [AWS Lambda](/integrations/builtin/app-nodes/n8n-nodes-base-awslambda/)
* [AWS S3](/integrations/builtin/app-nodes/n8n-nodes-base-awss3/)
* [AWS SES](/integrations/builtin/app-nodes/n8n-nodes-base-awsses/)
* [AWS Textract](/integrations/builtin/app-nodes/n8n-nodes-base-awstextract/)
* [AWS Transcribe](/integrations/builtin/app-nodes/n8n-nodes-base-awstranscribe/)
* [Baserow](/integrations/builtin/app-nodes/n8n-nodes-base-baserow/)
* [Bubble](/integrations/builtin/app-nodes/n8n-nodes-base-bubble/)
* [Calculator](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolcalculator/)
* [ClickUp](/integrations/builtin/app-nodes/n8n-nodes-base-clickup/)
* [CoinGecko](/integrations/builtin/app-nodes/n8n-nodes-base-coingecko/)
* [Compression](/integrations/builtin/core-nodes/n8n-nodes-base-compression/)
* [Crypto](/integrations/builtin/core-nodes/n8n-nodes-base-crypto/)
* [DeepL](/integrations/builtin/app-nodes/n8n-nodes-base-deepl/)
* [DHL](/integrations/builtin/app-nodes/n8n-nodes-base-dhl/)
* [Discord](/integrations/builtin/app-nodes/n8n-nodes-base-discord/)
* [Dropbox](/integrations/builtin/app-nodes/n8n-nodes-base-dropbox/)
* [Elasticsearch](/integrations/builtin/app-nodes/n8n-nodes-base-elasticsearch/)
* [ERPNext](/integrations/builtin/app-nodes/n8n-nodes-base-erpnext/)
* [Facebook Graph API](/integrations/builtin/app-nodes/n8n-nodes-base-facebookgraphapi/)
* [FileMaker](/integrations/builtin/app-nodes/n8n-nodes-base-filemaker/)
* [Ghost](/integrations/builtin/app-nodes/n8n-nodes-base-ghost/)
* [Git](/integrations/builtin/core-nodes/n8n-nodes-base-git/)
* [GitHub](/integrations/builtin/app-nodes/n8n-nodes-base-github/)
* [GitLab](/integrations/builtin/app-nodes/n8n-nodes-base-gitlab/)
* [Gmail](/integrations/builtin/app-nodes/n8n-nodes-base-gmail/)
* [Google Analytics](/integrations/builtin/app-nodes/n8n-nodes-base-googleanalytics/)
* [Google BigQuery](/integrations/builtin/app-nodes/n8n-nodes-base-googlebigquery/)
* [Google Calendar](/integrations/builtin/app-nodes/n8n-nodes-base-googlecalendar/)
* [Google Chat](/integrations/builtin/app-nodes/n8n-nodes-base-googlechat/)
* [Google Cloud Firestore](/integrations/builtin/app-nodes/n8n-nodes-base-googlecloudfirestore/)
* [Google Cloud Realtime Database](/integrations/builtin/app-nodes/n8n-nodes-base-googlecloudrealtimedatabase/)
* [Google Contacts](/integrations/builtin/app-nodes/n8n-nodes-base-googlecontacts/)
* [Google Docs](/integrations/builtin/app-nodes/n8n-nodes-base-googledocs/)
* [Google Drive](/integrations/builtin/app-nodes/n8n-nodes-base-googledrive/)
* [Google Sheets](/integrations/builtin/app-nodes/n8n-nodes-base-googlesheets/)
* [Google Slides](/integrations/builtin/app-nodes/n8n-nodes-base-googleslides/)
* [Google Tasks](/integrations/builtin/app-nodes/n8n-nodes-base-googletasks/)
* [Google Translate](/integrations/builtin/app-nodes/n8n-nodes-base-googletranslate/)
* [Google Workspace Admin](/integrations/builtin/app-nodes/n8n-nodes-base-gsuiteadmin/)
* [Gotify](/integrations/builtin/app-nodes/n8n-nodes-base-gotify/)
* [Grafana](/integrations/builtin/app-nodes/n8n-nodes-base-grafana/)
* [GraphQL](/integrations/builtin/core-nodes/n8n-nodes-base-graphql/)
* [Hacker News](/integrations/builtin/app-nodes/n8n-nodes-base-hackernews/)
* [Home Assistant](/integrations/builtin/app-nodes/n8n-nodes-base-homeassistant/)
* [HubSpot](/integrations/builtin/app-nodes/n8n-nodes-base-hubspot/)
* [Jenkins](/integrations/builtin/app-nodes/n8n-nodes-base-jenkins/)
* [Jira Software](/integrations/builtin/app-nodes/n8n-nodes-base-jira/)
* [JWT](/integrations/builtin/core-nodes/n8n-nodes-base-jwt/)
* [Kafka](/integrations/builtin/app-nodes/n8n-nodes-base-kafka/)
* [LDAP](/integrations/builtin/core-nodes/n8n-nodes-base-ldap/)
* [Line](/integrations/builtin/app-nodes/n8n-nodes-base-line/)
* [LinkedIn](/integrations/builtin/app-nodes/n8n-nodes-base-linkedin/)
* [Mailcheck](/integrations/builtin/app-nodes/n8n-nodes-base-mailcheck/)
* [Mailgun](/integrations/builtin/app-nodes/n8n-nodes-base-mailgun/)
* [Mattermost](/integrations/builtin/app-nodes/n8n-nodes-base-mattermost/)
* [Mautic](/integrations/builtin/app-nodes/n8n-nodes-base-mautic/)
* [Medium](/integrations/builtin/app-nodes/n8n-nodes-base-medium/)
* [Microsoft Excel (OneDrive)](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftexcel/)
* [Microsoft OneDrive](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftonedrive/)
* [Microsoft Outlook](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftoutlook/)
* [Microsoft SQL](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftsql/)
* [Microsoft Teams](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftteams/)
* [Microsoft To Do](/integrations/builtin/app-nodes/n8n-nodes-base-microsofttodo/)
* [Monday.com](/integrations/builtin/app-nodes/n8n-nodes-base-mondaycom/)
* [MongoDB](/integrations/builtin/app-nodes/n8n-nodes-base-mongodb/)
* [MQTT](/integrations/builtin/app-nodes/n8n-nodes-base-mqtt/)
* [MySQL](/integrations/builtin/app-nodes/n8n-nodes-base-mysql/)
* [NASA](/integrations/builtin/app-nodes/n8n-nodes-base-nasa/)
* [Nextcloud](/integrations/builtin/app-nodes/n8n-nodes-base-nextcloud/)
* [NocoDB](/integrations/builtin/app-nodes/n8n-nodes-base-nocodb/)
* [Notion](/integrations/builtin/app-nodes/n8n-nodes-base-notion/)
* [Odoo](/integrations/builtin/app-nodes/n8n-nodes-base-odoo/)
* [OpenWeatherMap](/integrations/builtin/app-nodes/n8n-nodes-base-openweathermap/)
* [Pipedrive](/integrations/builtin/app-nodes/n8n-nodes-base-pipedrive/)
* [Postgres](/integrations/builtin/app-nodes/n8n-nodes-base-postgres/)
* [Pushover](/integrations/builtin/app-nodes/n8n-nodes-base-pushover/)
* [QuickBooks Online](/integrations/builtin/app-nodes/n8n-nodes-base-quickbooks/)
* [QuickChart](/integrations/builtin/app-nodes/n8n-nodes-base-quickchart/)
* [RabbitMQ](/integrations/builtin/app-nodes/n8n-nodes-base-rabbitmq/)
* [Reddit](/integrations/builtin/app-nodes/n8n-nodes-base-reddit/)
* [Redis](/integrations/builtin/app-nodes/n8n-nodes-base-redis/)
* [RocketChat](/integrations/builtin/app-nodes/n8n-nodes-base-rocketchat/)
* [S3](/integrations/builtin/app-nodes/n8n-nodes-base-s3/)
* [Salesforce](/integrations/builtin/app-nodes/n8n-nodes-base-salesforce/)
* [Send Email](/integrations/builtin/core-nodes/n8n-nodes-base-sendemail/)
* [SendGrid](/integrations/builtin/app-nodes/n8n-nodes-base-sendgrid/)
* [SerpApi (Google Search)](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolserpapi/)
* [Shopify](/integrations/builtin/app-nodes/n8n-nodes-base-shopify/)
* [Slack](/integrations/builtin/app-nodes/n8n-nodes-base-slack/)
* [Spotify](/integrations/builtin/app-nodes/n8n-nodes-base-spotify/)
* [Stripe](/integrations/builtin/app-nodes/n8n-nodes-base-stripe/)
* [Supabase](/integrations/builtin/app-nodes/n8n-nodes-base-supabase/)
* [Telegram](/integrations/builtin/app-nodes/n8n-nodes-base-telegram/)
* [Todoist](/integrations/builtin/app-nodes/n8n-nodes-base-todoist/)
* [TOTP](/integrations/builtin/core-nodes/n8n-nodes-base-totp/)
* [Trello](/integrations/builtin/app-nodes/n8n-nodes-base-trello/)
* [Twilio](/integrations/builtin/app-nodes/n8n-nodes-base-twilio/)
* [urlscan.io](/integrations/builtin/app-nodes/n8n-nodes-base-urlscanio/)
* [Vector Store](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolvectorstore/)
* [Webflow](/integrations/builtin/app-nodes/n8n-nodes-base-webflow/)
* [Wikipedia](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolwikipedia/)
* [Wolfram|Alpha](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolwolframalpha/)
* [WooCommerce](/integrations/builtin/app-nodes/n8n-nodes-base-woocommerce/)
* [Wordpress](/integrations/builtin/app-nodes/n8n-nodes-base-wordpress/)
* [X (Formerly Twitter)](/integrations/builtin/app-nodes/n8n-nodes-base-twitter/)
* [YouTube](/integrations/builtin/app-nodes/n8n-nodes-base-youtube/)
* [Zendesk](/integrations/builtin/app-nodes/n8n-nodes-base-zendesk/)
* [Zoho CRM](/integrations/builtin/app-nodes/n8n-nodes-base-zohocrm/)
* [Zoom](/integrations/builtin/app-nodes/n8n-nodes-base-zoom/)

</details>

## 节点参数 <a id="node-parameters"></a>

使用以下参数配置 Tools Agent。

### Prompt <a id="prompt"></a>

选择节点构建提示词（也就是用户查询或聊天输入）的方式。

可选：

* **Take from previous node automatically**：选择此项时，节点期望前一个节点提供名为 `chatInput` 的输入。
* **Define below**：选择此项时，在 **Prompt (User Message)** 字段中提供静态文本或生成动态内容的表达式，作为提示词。

### Require Specific Output Format <a id="require-specific-output-format"></a>

此参数控制是否要求节点按特定格式输出。打开后，n8n 会提示你给节点连接以下输出解析器之一：

* [Auto-fixing Output Parser](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-outputparserautofixing/)
* [Item List Output Parser](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-outputparseritemlist/)
* [Structured Output Parser](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-outputparserstructured/)

## 节点选项 <a id="node-options"></a>

用以下选项微调 Tools Agent 节点的行为：

### System Message <a id="system-message"></a>

如果你想在对话开始前给智能体发一条消息，请输入要发送的内容。

用此选项引导智能体的决策。

### Max Iterations <a id="max-iterations"></a>

输入模型为从用户提示词生成理想答案而应尝试运行的次数。

默认为 `10`。

### Return Intermediate Steps <a id="return-intermediate-steps"></a>

选择是否在最终输出中包含智能体走过的中间步骤：包含（打开）或不包含（关闭）。

这有助于根据智能体走过的步骤进一步微调它的行为。

### Tracing Metadata <a id="tracing-metadata"></a>

为此智能体的追踪事件添加自定义键值元数据。在 [LangSmith](/build/integrate-ai/langchain-in-n8n/#在自托管的-n8n-实例中使用-langsmith) 这类追踪工具中过滤和调试运行时很有用。

键或值为空的条目会被忽略。

### Automatically Passthrough Binary Images <a id="automatically-passthrough-binary-images"></a>

用此选项控制是否把二进制图像自动以图像类型消息的形式传给智能体：是（打开）或否（关闭）。

### Enable Streaming <a id="enable-streaming"></a>

启用后，AI Agent 会在生成答案的同时实时把数据返回给用户。这适用于耗时较长的生成任务。默认启用。

:::note
**流式输出的要求**

要启用流式输出，你的工作流必须使用支持流式响应的触发器，例如 [Chat Trigger](/integrations/builtin/core-nodes/n8n-nodes-langchain-chattrigger/)，或把 **Response Mode** 设为 **Streaming** 的 [Webhook](/integrations/builtin/core-nodes/n8n-nodes-base-webhook/) 节点。
:::

## 模板与示例 <a id="templates-and-examples"></a>

参见主 AI Agent 节点的[模板与示例](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/#templates-and-examples)一节。

## 用 `$fromAI()` 动态设置工具参数 <a id="dynamic-parameters-for-tools-with-dollarfromai"></a>

想了解如何为应用节点工具动态填充参数，参见 [Let AI specify tool parameters with `$fromAI()`](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。

## 工具调用的人工审核 <a id="human-review-for-tool-calls"></a>

你可以要求 AI Agent 在执行特定工具前先经过人工批准。对于执行敏感操作的工具——比如发送消息、修改记录或删除数据——这很有用。

添加人工审核步骤的方法：

1. 点击 AI Agent 节点上的工具连接点。
2. 在 Tools Panel 中找到 **Human review** 部分。
3. 选择你偏好的批准渠道（Chat、Slack、Telegram 等）并完成配置。
4. 把需要批准的工具连接到人工审核步骤。

当 AI 想使用一个受管控的工具时，工作流会暂停，并通过你选择的渠道发送批准请求。接收方可以批准（执行工具）或拒绝（取消操作）。

详细的设置说明和最佳实践，参见 [Human-in-the-loop for AI tool calls](/build/integrate-ai/ai-examples/human-in-the-loop-for-tools/)。

## 常见问题 <a id="common-issues"></a>

常见疑问、问题及建议的解决方法，参见[常见问题](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/common-issues/)。

[^1]: 在 AI 语境中，工具是 AI 在响应请求时可以调用的附加资源，用于获取特定信息或功能。AI 模型可以用工具与外部系统交互，或完成特定、聚焦的任务。
