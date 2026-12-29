---
title: "已弃用节点"
---


n8n 会持续改进节点库。本页列出已移除节点（彻底移除）、已弃用节点（退役但仍可用）和版本化节点（仍在使用、有多个版本可用）。Deprecated 和 Removed 对 n8n 任何功能（不只是节点）的含义，参见[了解功能可用性](/administer/understand-feature-availability/#功能成熟度previewgadeprecated-与-removed)。

## 已弃用节点 <a id="deprecated-nodes"></a>

n8n 不会再为已弃用节点发布更新或错误修复。使用它们的现有工作流会继续运行，但你应该迁移到受支持的替代方案。

:::note
**迁移已弃用节点**

在 n8n 于未来发布版中移除这些节点之前，请替换你工作流中的已弃用节点。
:::

| 节点                           | 最终节点版本 |
| ------------------------------ | :----------------: |
| Line                           |          1         |
| Line Tool                      |          1         |
| MCP Registry Client (internal) |         1.1        |
| Simulate                       |          1         |
| Simulate Trigger               |          1         |
| Spreadsheet File               |          2         |
| Tool Executor                  |          1         |

## 已移除节点 <a id="removed-nodes"></a>

n8n 移除节点通常发生在大版本发布中。在此之前，n8n 会先弃用该节点，原因要么是有更新的节点取代了它，要么是它连接的外部服务已关闭。从表中列出的版本起，任何仍包含该节点的工作流都无法运行。包含该节点的已发布（published）工作流在你升级后也无法运行。更早的 n8n 版本仍会运行该节点，除非其外部服务已关闭。

:::caution
**升级前替换已移除的节点**

在升级到会移除某个节点的版本之前，请先在工作流中添加新的替代节点并移除旧节点。你不能在编辑器中编辑现有的已弃用节点。各节点的具体步骤参见 [n8n 3.0 破坏性变更](/changelog/v30-breaking-changes/#removed-nodes)和 [n8n 2.0 破坏性变更](/changelog/v20-breaking-changes/)。
:::

| 节点                          | n8n 版本 | 最终节点版本 |
| ----------------------------- | :---------: | :----------------: |
| Embeddings Google PaLM        |    1.61.0   |          1         |
| Google PaLM Chat Model        |    1.61.0   |          1         |
| Google PaLM Language Model    |    1.61.0   |          1         |
| Automizy                      |     2.0     |          1         |
| crowd.dev                     |     2.0     |          1         |
| Kitemaker                     |     2.0     |          1         |
| Spontit                       |     2.0     |          1         |
| Binary Input Loader           |     3.0     |          1         |
| Chat Messages Retriever       |     3.0     |          1         |
| Convert to/from binary data   |     3.0     |         1.1        |
| Cron                          |     3.0     |          1         |
| Function                      |     3.0     |          1         |
| Function Item                 |     3.0     |          1         |
| GitHub Document Loader        |     3.0     |         1.1        |
| HTML Extract                  |     3.0     |          1         |
| HTTP Request Tool             |     3.0     |         1.1        |
| iCalendar                     |     3.0     |          1         |
| In Memory Vector Store Insert |     3.0     |          1         |
| In Memory Vector Store Load   |     3.0     |          1         |
| Interval                      |     3.0     |          1         |
| Item Lists                    |     3.0     |         3.1        |
| JSON Input Loader             |     3.0     |          1         |
| LangChain Code                |     3.0     |          1         |
| Manual Chat Trigger           |     3.0     |         1.1        |
| Motorhead                     |     3.0     |         1.4        |
| OpenAI Assistant              |     3.0     |         1.1        |
| OpenAI Model                  |     3.0     |          1         |
| Orbit                         |     3.0     |          1         |
| Pinecone: Insert              |     3.0     |          1         |
| Pinecone: Load                |     3.0     |          1         |
| Read Binary File              |     3.0     |          1         |
| Read Binary Files             |     3.0     |          1         |
| Read PDF                      |     3.0     |          1         |
| SerpApi (Google Search)       |     3.0     |          1         |
| Supabase: Insert              |     3.0     |          1         |
| Supabase: Load                |     3.0     |          1         |
| Workflow Trigger              |     3.0     |          1         |
| Write Binary File             |     3.0     |          1         |
| Zep                           |     3.0     |         1.4        |
| Zep Vector Store              |     3.0     |         1.4        |
| Zep Vector Store: Insert      |     3.0     |          1         |
| Zep Vector Store: Load        |     3.0     |          1         |

## 版本化节点 <a id="versioned-nodes"></a>

当 n8n 对某个节点做出重大改进时，会发布一个新的默认版本，并保留旧版本可用。使用旧版本的现有工作流继续照常运行。

在新工作流中始终使用当前版本，以获得最新的功能和错误修复。

| 节点                               | 当前节点版本 | 之前的节点版本                                              |
| ---------------------------------- | :------------------: | ------------------------------------------------------------------- |
| AI Agent                           |          3.1         | 1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 2, 2.1, 2.2, 2.3, 3 |
| AI Agent Tool                      |           3          | 2.2                                                                 |
| Airtable                           |          2.2         | 1, 2, 2.1                                                           |
| Airtop                             |          1.1         | 1                                                                   |
| Anthropic Chat Model               |          1.6         | 1, 1.1, 1.2, 1.3, 1.4, 1.5                                          |
| Autopilot                          |          1.1         | 1                                                                   |
| AWS Bedrock Chat Model             |          1.2         | 1, 1.1                                                              |
| AWS Lambda                         |          1.1         | 1                                                                   |
| AWS S3                             |           2          | 1                                                                   |
| Azure AI Search Vector Store       |          1.4         | 1, 1.1, 1.2, 1.3                                                    |
| Baserow                            |          1.1         | 1                                                                   |
| Basic LLM Chain                    |          1.9         | 1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8                           |
| Bitbucket Trigger                  |          1.1         | 1                                                                   |
| Brandfetch                         |           2          | 1                                                                   |
| Cal.com Trigger                    |           3          | 1, 2                                                                |
| Calendly Trigger                   |           2          | 1                                                                   |
| Call n8n Workflow Tool             |          2.2         | 1, 1.1, 1.2, 1.3, 2, 2.1                                            |
| Chat                               |          1.3         | 1, 1.1, 1.2                                                         |
| Chat Memory Manager                |          1.1         | 1                                                                   |
| Chat Trigger                       |          1.5         | 1, 1.1, 1.2, 1.3, 1.4                                               |
| CircleCI                           |          1.1         | 1                                                                   |
| ClickUp                            |          1.1         | 1                                                                   |
| Coda                               |          1.2         | 1, 1.1                                                              |
| Code                               |           2          | 1                                                                   |
| Code Tool                          |          1.3         | 1, 1.1, 1.2                                                         |
| Compare Datasets                   |          2.3         | 1, 2, 2.1, 2.2                                                      |
| Compression                        |          1.2         | 1, 1.1                                                              |
| Convert to File                    |          1.2         | 1, 1.1                                                              |
| CrateDB                            |          1.2         | 1, 1.1                                                              |
| Crypto                             |           2          | 1                                                                   |
| Customer.io                        |          1.1         | 1                                                                   |
| Data table                         |          1.1         | 1                                                                   |
| Databricks                         |          1.1         | 1                                                                   |
| Date & Time                        |           2          | 1                                                                   |
| DeepSeek Chat Model                |          1.1         | 1                                                                   |
| Default Data Loader                |          1.1         | 1                                                                   |
| Discord                            |           2          | 1                                                                   |
| Discourse                          |          1.1         | 1                                                                   |
| Edit Fields (Set)                  |          3.5         | 1, 2, 3, 3.1, 3.2, 3.3, 3.4                                         |
| Edit Image                         |           2          | 1, 1.1                                                              |
| Email Trigger (IMAP)               |          2.2         | 1, 2, 2.1                                                           |
| Embeddings OpenAI                  |          1.2         | 1, 1.1                                                              |
| ERPNext                            |          1.1         | 1                                                                   |
| Evaluation                         |          4.8         | 4.6, 4.7                                                            |
| Evaluation Trigger                 |          4.7         | 4.6                                                                 |
| Execute Sub-workflow               |          1.4         | 1, 1.1, 1.2, 1.3                                                    |
| Execute Workflow Trigger           |          1.3         | 1, 1.1, 1.2                                                         |
| Execution Data                     |          1.1         | 1                                                                   |
| Extract from File                  |          1.2         | 1, 1.1                                                              |
| Facebook Graph API                 |          1.1         | 1                                                                   |
| FileMaker                          |          1.1         | 1                                                                   |
| Filter                             |          2.4         | 1, 2, 2.1, 2.2, 2.3                                                 |
| FTP                                |          1.1         | 1                                                                   |
| Ghost                              |          1.1         | 1                                                                   |
| Git                                |          1.1         | 1                                                                   |
| GitHub                             |          1.1         | 1                                                                   |
| GitLab                             |          1.1         | 1                                                                   |
| GitLab Trigger                     |          1.1         | 1                                                                   |
| Gmail                              |          2.2         | 1, 2, 2.1                                                           |
| Gmail Trigger                      |          1.4         | 1, 1.1, 1.2, 1.3                                                    |
| Google Analytics                   |           2          | 1                                                                   |
| Google BigQuery                    |          2.2         | 1, 2, 2.1                                                           |
| Google Books                       |          2.1         | 1, 2                                                                |
| Google Calendar                    |          1.4         | 1, 1.1, 1.2, 1.3                                                    |
| Google Calendar Trigger            |          1.1         | 1                                                                   |
| Google Cloud Firestore             |          1.2         | 1, 1.1                                                              |
| Google Cloud Storage               |          1.1         | 1                                                                   |
| Google Docs                        |           2          | 1                                                                   |
| Google Drive                       |           3          | 1, 2                                                                |
| Google Gemini                      |          1.2         | 1, 1.1                                                              |
| Google Gemini Chat Model           |          1.2         | 1, 1.1                                                              |
| Google Sheets                      |          4.7         | 1, 2, 3, 4, 4.1, 4.2, 4.3, 4.4, 4.5, 4.6                            |
| Google Slides                      |           2          | 1                                                                   |
| Google Translate                   |           2          | 1                                                                   |
| GraphQL                            |          1.1         | 1                                                                   |
| Guardrails                         |           2          | 1                                                                   |
| HighLevel                          |           2          | 1                                                                   |
| HTML                               |          1.3         | 1, 1.1, 1.2                                                         |
| HTTP Request                       |          4.5         | 1, 2, 3, 4, 4.1, 4.2, 4.3, 4.4                                      |
| HubSpot                            |          2.3         | 1, 2, 2.1, 2.2                                                      |
| If                                 |          2.4         | 1, 2, 2.1, 2.2, 2.3                                                 |
| Information Extractor              |          1.2         | 1, 1.1                                                              |
| Invoice Ninja                      |           2          | 1                                                                   |
| Invoice Ninja Trigger              |           2          | 1                                                                   |
| Iterable                           |          1.1         | 1                                                                   |
| Jenkins                            |          1.1         | 1                                                                   |
| Jira Trigger                       |          1.1         | 1                                                                   |
| Kafka                              |           2          | 1                                                                   |
| Kafka Trigger                      |           2          | 1, 1.1, 1.2, 1.3                                                    |
| Lemlist                            |          2.1         | 1, 2                                                                |
| Linear                             |          1.1         | 1                                                                   |
| Loop Over Items (Split in Batches) |           3          | 1, 2                                                                |
| Magento 2                          |          1.1         | 1                                                                   |
| Mailchimp                          |          1.1         | 1                                                                   |
| MailerLite                         |          2.1         | 1, 2                                                                |
| MailerLite Trigger                 |           2          | 1                                                                   |
| Matrix                             |          1.1         | 1                                                                   |
| MCP Client                         |          1.1         | 1                                                                   |
| MCP Client Tool                    |          1.4         | 1, 1.1, 1.2, 1.3                                                    |
| MCP Server Trigger                 |          2.1         | 1, 1.1, 2                                                           |
| Merge                              |          3.3         | 1, 2, 2.1, 3, 3.1, 3.2                                              |
| Message an Agent                   |          3.1         | 1, 2, 3                                                             |
| Microsoft Agent 365 Trigger        |          1.1         | 1                                                                   |
| Microsoft Dataverse                |          1.1         | 1                                                                   |
| Microsoft Excel (OneDrive)         |          2.3         | 1, 2, 2.1, 2.2                                                      |
| Microsoft Foundry Chat Model       |          1.1         | 1                                                                   |
| Microsoft OneDrive                 |          1.1         | 1                                                                   |
| Microsoft Outlook                  |           2          | 1                                                                   |
| Microsoft SharePoint               |           2          | 1                                                                   |
| Microsoft SQL                      |          1.3         | 1, 1.1, 1.2                                                         |
| Microsoft Teams                    |           2          | 1, 1.1                                                              |
| Milvus Vector Store                |          1.4         | 1, 1.1, 1.2, 1.3                                                    |
| Mindee                             |           4          | 1, 2, 3                                                             |
| MiniMax                            |          1.2         | 1, 1.1                                                              |
| MiniMax Chat Model                 |          1.2         | 1, 1.1                                                              |
| Monday.com                         |           2          | 1                                                                   |
| MongoDB                            |          1.5         | 1, 1.1, 1.2, 1.3, 1.4                                               |
| MongoDB Atlas Vector Store         |          1.4         | 1, 1.1, 1.2, 1.3                                                    |
| MongoDB Chat Memory                |          1.1         | 1                                                                   |
| Moonshot Kimi Chat Model           |          1.1         | 1                                                                   |
| MySQL                              |          2.7         | 1, 2, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6                                  |
| n8n Form                           |          2.6         | 1, 2.3, 2.4, 2.5                                                    |
| n8n Form Trigger                   |          2.8         | 1, 2, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7                             |
| Nextcloud                          |          1.2         | 1, 1.1                                                              |
| NocoDB                             |           4          | 1, 2, 3                                                             |
| Notion                             |           3          | 1, 2, 2.1, 2.2                                                      |
| Notion Trigger                     |          1.1         | 1                                                                   |
| Odoo                               |           2          | 1                                                                   |
| Onfleet                            |          1.1         | 1                                                                   |
| OpenAI                             |          2.3         | 1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 2, 2.1, 2.2              |
| OpenAI Chat Model                  |          1.3         | 1, 1.1, 1.2                                                         |
| OpenWeatherMap                     |          1.1         | 1                                                                   |
| Perplexity                         |           3          | 1, 2                                                                |
| Pinecone Vector Store              |          1.4         | 1, 1.1, 1.2, 1.3                                                    |
| Pipedrive                          |           2          | 1                                                                   |
| Pipedrive Trigger                  |          1.1         | 1                                                                   |
| Postgres                           |          2.9         | 1, 2, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8                        |
| Postgres Chat Memory               |          1.4         | 1, 1.1, 1.2, 1.3                                                    |
| Postgres PGVector Store            |          1.4         | 1, 1.1, 1.2, 1.3                                                    |
| Qdrant Vector Store                |          1.4         | 1, 1.1, 1.2, 1.3                                                    |
| QuestDB                            |          1.2         | 1, 1.1                                                              |
| Question and Answer Chain          |          1.7         | 1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6                                     |
| Qwen Cloud                         |          1.1         | 1                                                                   |
| Qwen Cloud Chat Model              |          1.1         | 1                                                                   |
| RabbitMQ                           |          1.2         | 1, 1.1                                                              |
| Read/Write Files from Disk         |          1.1         | 1                                                                   |
| Redis Chat Memory                  |          1.6         | 1, 1.1, 1.2, 1.3, 1.4, 1.5                                          |
| Redis Vector Store                 |          1.4         | 1, 1.1, 1.2, 1.3                                                    |
| Remove Duplicates                  |           2          | 1, 1.1                                                              |
| Respond to Webhook                 |          1.5         | 1, 1.1, 1.2, 1.3, 1.4                                               |
| RSS Read                           |          1.2         | 1, 1.1                                                              |
| Rundeck                            |          1.1         | 1                                                                   |
| Salesforce                         |          1.2         | 1, 1.1                                                              |
| Salesforce Trigger                 |          1.1         | 1                                                                   |
| Schedule Trigger                   |          1.4         | 1, 1.1, 1.2, 1.3                                                    |
| SeaTable                           |          2.1         | 1, 2                                                                |
| SeaTable Trigger                   |           2          | 1                                                                   |
| Send Email                         |          2.1         | 1, 2                                                                |
| Sentiment Analysis                 |          1.1         | 1                                                                   |
| Sentry.io                          |          1.1         | 1                                                                   |
| Simple Memory                      |          1.4         | 1, 1.1, 1.2, 1.3                                                    |
| Simple Vector Store                |          1.4         | 1, 1.1, 1.2, 1.3                                                    |
| Slack                              |          2.7         | 1, 2, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6                                  |
| Snowflake                          |          1.2         | 1, 1.1                                                              |
| Split Out                          |          1.1         | 1                                                                   |
| Splunk                             |          2.1         | 1, 2                                                                |
| Storyblok                          |          1.1         | 1                                                                   |
| Strava                             |          1.1         | 1                                                                   |
| Structured Output Parser           |          1.3         | 1, 1.1, 1.2                                                         |
| Summarization Chain                |          2.1         | 1, 2                                                                |
| Summarize                          |          1.1         | 1                                                                   |
| Supabase Vector Store              |          1.4         | 1, 1.1, 1.2, 1.3                                                    |
| Switch                             |          3.5         | 1, 2, 3, 3.1, 3.2, 3.3, 3.4                                         |
| Tapfiliate                         |          1.1         | 1                                                                   |
| Telegram                           |          1.2         | 1, 1.1                                                              |
| Telegram Trigger                   |          1.5         | 1, 1.1, 1.2, 1.3, 1.4                                               |
| Text Classifier                    |          1.1         | 1                                                                   |
| TheHive Trigger                    |           2          | 1                                                                   |
| Think Tool                         |          1.1         | 1                                                                   |
| TimescaleDB                        |          1.3         | 1, 1.1, 1.2                                                         |
| Todoist                            |          2.2         | 1, 2, 2.1                                                           |
| TravisCI                           |          1.1         | 1                                                                   |
| Typeform Trigger                   |          1.1         | 1                                                                   |
| Unleashed Software                 |          1.1         | 1                                                                   |
| Vector Store Question Answer Tool  |          1.1         | 1                                                                   |
| Wait                               |          1.3         | 1, 1.1, 1.2                                                         |
| Weaviate Vector Store              |          1.4         | 1, 1.1, 1.2, 1.3                                                    |
| Webflow                            |           2          | 1                                                                   |
| Webflow Trigger                    |           2          | 1                                                                   |
| Webhook                            |          2.3         | 1, 1.1, 2, 2.1, 2.2                                                 |
| WhatsApp Business Cloud            |          1.1         | 1                                                                   |
| Workflow Retriever                 |          1.1         | 1                                                                   |
| X (Formerly Twitter)               |           2          | 1                                                                   |
| Xata                               |          1.5         | 1, 1.1, 1.2, 1.3, 1.4                                               |
| Xero                               |          1.1         | 1                                                                   |
| Zendesk                            |          1.1         | 1                                                                   |
| Zendesk Trigger                    |          1.1         | 1                                                                   |
