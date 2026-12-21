# ai-sdk-docs-cn 增量同步进度（issue #15）

- 模式：git 站页级增量同步（sync-changes.json，检查基线 1f7e5ad → 2c6308e）
- **真实英文底稿基线 = 5028fa4**（见下方口径判定 #1）——增量 diff 一律按 5028fa4→2c6308e 计算
- 页级口径：content/ 树内 md/mdx；官方清单页级变更 229 = modified 191 + added 35 + removed 3
- 非站点文件口径：content/ 之外的 md/mdx（packages/*/README、.changeset、contributing/、skills/、.agents/、AGENTS.md、CHANGELOG.md 等 277 个）均不在站点树（geistdocs 只 sync content/{docs,providers,cookbook} 三个 family），**不译不搬**
- OVER_THRESHOLD=1 → 本轮先出拆批方案回帖等确认（STATUS=paused:needs-input），确认后按批执行
- 构建配方：`pnpm install` → `NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL=https://lif3ng-vibe.github.io/docs-cn/ai-sdk pnpm --filter ai-sdk-docs build`（产物 apps/docs/out/，basePath 已写死）
- 锚点约定（沿用首轮）：跨页链接锚点用目标页**现有中文锚点**（.anchor-maps-auto/<file>.map.md 为权威），新增页产出锚点映射补入该目录；代码块/import/URL 不译

## 口径判定（开工前探边结论）

1. **基线缝隙（重要）**：sites.json 基线 upstreamSha=1f7e5ad，但 hub 内英文快照 ai-sdk-main/ 实为 **5028fa4**（540/540 content md 文件 blob 全对上；对 1f7e5ad 仅 517 对上）。首轮翻译以 5028fa4 为底稿，检查脚本却以 1f7e5ad 算 diff → 5028fa4→1f7e5ad 窗口有 5 个 md 页变更被清单漏掉（S9 补漏批，已回帖待确认）。本轮执行一律用 5028fa4→2c6308e 的 per-file diff，两个窗口一次补齐；收官后基线推到 2c6308e，缝隙不再存在。
2. **removed 实为 0 页**：官方清单 3 个 removed（03-nextjs-pages-router、11-stream-transcribe、11-stream-translate）全部是**改名+小修**（R 检出 16-24 行 churn），改名后文件分别落 10-nextjs-pages-router / 11-stream-transcription / 11-stream-speech-translation。处理 = 镜像文件改名 + 应用小 diff + 旧 slug 全站引用清理 + legacy-redirects.ts 跟随上游补条目（上游已带 stream-transcribe/stream-translate/nextjs-pages-router 的 redirect）。
3. **镜像预存缺口 3 页**：220-heygen.mdx、55-topxai.mdx（首轮漏翻，上游本轮有改动 → 已随清单以 modified 身份进 S6/S7，按整页新译交付）+ 51-websocket-chat-transport.mdx（5028fa4→1f7e5ad 窗口新增页，不在官方清单 → S9 待确认）。
4. content/tools-registry/registry.ts 变更不随（不属 sync family，构建不消费）。
5. 上游 head 新增内容树 md 575 页 vs 镜像 540 页：差额 = 新增 32 页（本轮译）+ 改名 3 页 + 缺口 3 页（S9/说明见 #3），对账闭合。

## 批次表

| 批 | 内容 | 页数 | churn≈ | 状态 | commit |
|---|---|---|---|---|---|
| S0 | 改名 3 对（文件改名+小 diff）+ 旧 slug 全站引用清理 + legacy-redirects 同步 | 3 | 86 | ✅ | 574be5b6 |
| S1 | docs 入门/基础/迁移/排错（含新增 angular、prompt-cache-misses） | 20 | 791 | ✅ | 1f89b24c |
| S2 | docs ai-sdk-core + harnesses（含新增 tools/compaction/extractions） | 34 | 2625 | ✅ | f176c03b |
| S3 | docs agents/ui/rsc/advanced（含新增 durability/azure-durable-task/chat-platforms/eve） | 26 | 2315 | ✅ | 216e8a97 |
| S4 | docs API 参考 07-reference（含新增 stream-text-low-memory/stream-speech/extract/create-mcp-tools/2 个 error 页） | 45 | 1959 | ✅ | aba62f29 |
| S5 | providers/01 重写巨头（openai 1316/google 1131/anthropic 739/azure 621 等 10 mod + 新增 meta） | 11 | 7538 | ✅ | d99df76c |
| S6 | providers/01 其余 43 页（含新增 tencent/inworld/subquadratic/liquid/scaledown/parallel + 缺口补翻 heygen） | 43 | 8594 | ✅ | 7eaf08f0 |
| S7 | providers 其余分区（harnesses 11/observability/openai-compat/community/adapters；含缺口补翻 topxai） | 27 | 2447 | ✅ | f43b93a5 |
| S8 | cookbook 全部（含新增 durable-agent-dts 705 行/redis-agent-memory/webmcp-tools/mcp-events） | 17 | 2516 | ✅ | 9cfa0b51 |
| S9 | 基线缝隙补漏 5 页（/reply 确认选项 A 已纳入）：25-settings、05-embed、06-embed-many、02-workflow-chat-transport（mod）+ 51-websocket-chat-transport（新页 393 行） | 5 | ~600 | ✅ | 80ece08f |
| S10 | 构建演练（pnpm install + 带 base build）+ 残留/粗体闭合/跨页锚点终检 + GLOSSARY 终检补充 + progress 终态对齐 | — | — | ✅ | 本 commit |

## S0（3 项，churn≈86 行）
- renamed→docs/02-getting-started/10-nextjs-pages-router.mdx docs/02-getting-started/03-nextjs-pages-router.mdx
- renamed→docs/07-reference/01-ai-sdk-core/11-stream-transcription.mdx docs/07-reference/01-ai-sdk-core/11-stream-transcribe.mdx
- renamed→docs/07-reference/01-ai-sdk-core/11-stream-speech-translation.mdx docs/07-reference/01-ai-sdk-core/11-stream-translate.mdx

## S1（20 项，churn≈791 行）
- modified docs/02-foundations/01-overview.mdx
- modified docs/02-foundations/02-providers-and-models.mdx
- modified docs/02-foundations/03-prompts.mdx
- modified docs/02-foundations/04-tools.mdx
- modified docs/02-getting-started/00-choosing-a-provider.mdx
- modified docs/02-getting-started/02-nextjs-app-router.mdx
- modified docs/02-getting-started/04-svelte.mdx
- modified docs/02-getting-started/05-nuxt.mdx
- modified docs/02-getting-started/06-nodejs.mdx
- modified docs/02-getting-started/07-expo.mdx
- added docs/02-getting-started/08-angular.mdx
- modified docs/02-getting-started/08-tanstack-start.mdx
- modified docs/02-getting-started/09-coding-agents.mdx
- modified docs/02-getting-started/index.mdx
- modified docs/08-migration-guides/23-migration-guide-7-0.mdx
- modified docs/08-migration-guides/index.mdx
- modified docs/09-troubleshooting/05-tool-invocation-missing-result.mdx
- modified docs/09-troubleshooting/12-use-chat-an-error-occurred.mdx
- modified docs/09-troubleshooting/21-missing-tool-results-error.mdx
- added docs/09-troubleshooting/22-prompt-cache-misses-with-stored-messages.mdx

## S2（34 项，churn≈2625 行）
- modified docs/03-ai-sdk-core/05-generating-text.mdx
- modified docs/03-ai-sdk-core/10-generating-structured-data.mdx
- modified docs/03-ai-sdk-core/15-tools-and-tool-calling.mdx
- modified docs/03-ai-sdk-core/16-mcp-tools.mdx
- modified docs/03-ai-sdk-core/17-mcp-apps.mdx
- modified docs/03-ai-sdk-core/17-mcp-events.mdx
- modified docs/03-ai-sdk-core/18-code-mode.mdx
- added docs/03-ai-sdk-core/18-tools.mdx
- added docs/03-ai-sdk-core/22-compaction.mdx
- modified docs/03-ai-sdk-core/26-reasoning.mdx
- modified docs/03-ai-sdk-core/30-embeddings.mdx
- modified docs/03-ai-sdk-core/31-reranking.mdx
- modified docs/03-ai-sdk-core/32-decisions.mdx
- added docs/03-ai-sdk-core/33-extractions.mdx
- modified docs/03-ai-sdk-core/35-image-generation.mdx
- modified docs/03-ai-sdk-core/36-realtime.mdx
- modified docs/03-ai-sdk-core/36-transcription.mdx
- modified docs/03-ai-sdk-core/36-translation.mdx
- modified docs/03-ai-sdk-core/37-speech.mdx
- modified docs/03-ai-sdk-core/38-video-generation.mdx
- modified docs/03-ai-sdk-core/40-middleware.mdx
- modified docs/03-ai-sdk-core/41-skill-uploads.mdx
- modified docs/03-ai-sdk-core/42-batch.mdx
- modified docs/03-ai-sdk-core/45-provider-management.mdx
- modified docs/03-ai-sdk-core/50-error-handling.mdx
- modified docs/03-ai-sdk-core/60-telemetry.mdx
- modified docs/03-ai-sdk-core/65-lifecycle-callbacks.mdx
- modified docs/03-ai-sdk-core/index.mdx
- modified docs/03-ai-sdk-harnesses/01-overview.mdx
- modified docs/03-ai-sdk-harnesses/02-harness-agent.mdx
- modified docs/03-ai-sdk-harnesses/03-tools.mdx
- modified docs/03-ai-sdk-harnesses/05-harness-adapters.mdx
- modified docs/03-ai-sdk-harnesses/06-workflow-utilities.mdx
- modified docs/03-ai-sdk-harnesses/07-ui.mdx

## S3（26 项，churn≈2315 行）
- modified docs/03-agents/01-overview.mdx
- modified docs/03-agents/04-loop-control.mdx
- modified docs/03-agents/06-memory.mdx
- modified docs/03-agents/06-policy-tool-approvals.mdx
- modified docs/03-agents/06-tool-approvals.mdx
- added docs/03-agents/07-durability.mdx
- modified docs/03-agents/07-workflow-agent.mdx
- added docs/03-agents/08-azure-durable-task.mdx
- modified docs/03-agents/08-terminal-ui.mdx
- added docs/03-agents/09-chat-platforms.mdx
- added docs/03-agents/10-eve.mdx
- modified docs/03-agents/index.mdx
- modified docs/04-ai-sdk-ui/02-chatbot.mdx
- modified docs/04-ai-sdk-ui/03-chatbot-message-persistence.mdx
- modified docs/04-ai-sdk-ui/03-chatbot-resume-streams.mdx
- modified docs/04-ai-sdk-ui/03-chatbot-tool-usage.mdx
- modified docs/04-ai-sdk-ui/21-error-handling.mdx
- modified docs/04-ai-sdk-ui/21-transport.mdx
- modified docs/04-ai-sdk-ui/50-stream-protocol.mdx
- modified docs/05-ai-sdk-rsc/01-overview.mdx
- modified docs/05-ai-sdk-rsc/10-migrating-to-ui.mdx
- modified docs/06-advanced/01-prompt-engineering.mdx
- modified docs/06-advanced/03-backpressure.mdx
- modified docs/06-advanced/04-caching.mdx
- modified docs/06-advanced/10-vercel-deployment-guide.mdx
- modified docs/06-advanced/11-secure-url-fetching.mdx

## S4（45 项，churn≈1959 行）
- modified docs/07-reference/01-ai-sdk-core/01-generate-text.mdx
- added docs/07-reference/01-ai-sdk-core/02-stream-text-low-memory.mdx
- modified docs/07-reference/01-ai-sdk-core/02-stream-text.mdx
- modified docs/07-reference/01-ai-sdk-core/06-rerank.mdx
- modified docs/07-reference/01-ai-sdk-core/11-transcribe.mdx
- added docs/07-reference/01-ai-sdk-core/12-stream-speech.mdx
- modified docs/07-reference/01-ai-sdk-core/13-generate-video.mdx
- modified docs/07-reference/01-ai-sdk-core/14-decide.mdx
- added docs/07-reference/01-ai-sdk-core/14-extract.mdx
- modified docs/07-reference/01-ai-sdk-core/14-upload-skill.mdx
- modified docs/07-reference/01-ai-sdk-core/16-tool-loop-agent.mdx
- modified docs/07-reference/01-ai-sdk-core/20-start-batch.mdx
- modified docs/07-reference/01-ai-sdk-core/22-dynamic-tool.mdx
- modified docs/07-reference/01-ai-sdk-core/22-get-batch-results.mdx
- modified docs/07-reference/01-ai-sdk-core/23-create-mcp-client.mdx
- modified docs/07-reference/01-ai-sdk-core/24-mcp-events.mdx
- modified docs/07-reference/01-ai-sdk-core/24-mcp-stdio-transport.mdx
- added docs/07-reference/01-ai-sdk-core/25-create-mcp-tools.mdx
- modified docs/07-reference/01-ai-sdk-core/29-filter-active-tools.mdx
- modified docs/07-reference/01-ai-sdk-core/31-ui-message.mdx
- modified docs/07-reference/01-ai-sdk-core/32-validate-ui-messages.mdx
- modified docs/07-reference/01-ai-sdk-core/33-safe-validate-ui-messages.mdx
- modified docs/07-reference/01-ai-sdk-core/34-sandbox.mdx
- modified docs/07-reference/01-ai-sdk-core/40-provider-registry.mdx
- modified docs/07-reference/01-ai-sdk-core/42-custom-provider.mdx
- modified docs/07-reference/01-ai-sdk-core/index.mdx
- modified docs/07-reference/02-ai-sdk-ui/01-use-chat.mdx
- modified docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx
- modified docs/07-reference/02-ai-sdk-ui/32-prune-messages.mdx
- modified docs/07-reference/02-ai-sdk-ui/40-create-ui-message-stream.mdx
- modified docs/07-reference/02-ai-sdk-ui/48-mcp-app-renderer.mdx
- modified docs/07-reference/02-ai-sdk-ui/50-direct-chat-transport.mdx
- modified docs/07-reference/02-ai-sdk-ui/index.mdx
- modified docs/07-reference/03-ai-sdk-rsc/01-stream-ui.mdx
- modified docs/07-reference/04-ai-sdk-workflow/01-workflow-agent.mdx
- added docs/07-reference/05-ai-sdk-errors/ai-extraction-refusal-error.mdx
- added docs/07-reference/05-ai-sdk-errors/ai-extraction-unsupported-field-type-error.mdx
- modified docs/07-reference/05-ai-sdk-errors/ai-invalid-prompt-error.mdx
- modified docs/07-reference/05-ai-sdk-errors/ai-invalid-tool-approval-signature-error.mdx
- modified docs/07-reference/05-ai-sdk-errors/ai-no-such-model-error.mdx
- modified docs/07-reference/05-ai-sdk-errors/ai-no-such-provider-error.mdx
- modified docs/07-reference/05-ai-sdk-errors/ai-no-transcript-generated-error.mdx
- modified docs/07-reference/05-ai-sdk-errors/ai-no-translation-generated-error.mdx
- modified docs/07-reference/05-ai-sdk-errors/ai-tool-choice-violation-error.mdx
- modified docs/07-reference/06-ai-sdk-tui/01-run-agent-tui.mdx

## S5（11 项，churn≈7538 行）
- modified providers/01-ai-sdk-providers/00-ai-gateway.mdx
- modified providers/01-ai-sdk-providers/03-openai.mdx
- modified providers/01-ai-sdk-providers/04-azure.mdx
- modified providers/01-ai-sdk-providers/05-anthropic.mdx
- modified providers/01-ai-sdk-providers/110-deepgram.mdx
- modified providers/01-ai-sdk-providers/15-google.mdx
- modified providers/01-ai-sdk-providers/16-google-vertex.mdx
- modified providers/01-ai-sdk-providers/20-mistral.mdx
- modified providers/01-ai-sdk-providers/25-cohere.mdx
- added providers/01-ai-sdk-providers/290-meta.mdx
- modified providers/01-ai-sdk-providers/90-elevenlabs.mdx

## S6（43 项，churn≈8594 行）
- modified providers/01-ai-sdk-providers/01-xai.mdx
- modified providers/01-ai-sdk-providers/06-open-responses.mdx
- modified providers/01-ai-sdk-providers/07-anthropic-aws.mdx
- modified providers/01-ai-sdk-providers/08-amazon-bedrock.mdx
- modified providers/01-ai-sdk-providers/09-groq.mdx
- modified providers/01-ai-sdk-providers/10-fal.mdx
- modified providers/01-ai-sdk-providers/100-assemblyai.mdx
- modified providers/01-ai-sdk-providers/100-gmicloud.mdx
- modified providers/01-ai-sdk-providers/105-typesafe-ai.mdx
- modified providers/01-ai-sdk-providers/11-deepinfra.mdx
- modified providers/01-ai-sdk-providers/12-black-forest-labs.mdx
- modified providers/01-ai-sdk-providers/120-gladia.mdx
- modified providers/01-ai-sdk-providers/150-hume.mdx
- modified providers/01-ai-sdk-providers/160-revai.mdx
- modified providers/01-ai-sdk-providers/170-baseten.mdx
- modified providers/01-ai-sdk-providers/170-huggingface.mdx
- modified providers/01-ai-sdk-providers/180-quiverai.mdx
- modified providers/01-ai-sdk-providers/190-fish-audio.mdx
- modified providers/01-ai-sdk-providers/200-zai.mdx
- modified providers/01-ai-sdk-providers/210-topaz.mdx
- modified providers/01-ai-sdk-providers/220-heygen.mdx
- added providers/01-ai-sdk-providers/230-parallel.mdx
- modified providers/01-ai-sdk-providers/24-togetherai.mdx
- added providers/01-ai-sdk-providers/240-tencent.mdx
- modified providers/01-ai-sdk-providers/26-fireworks.mdx
- added providers/01-ai-sdk-providers/260-scaledown.mdx
- modified providers/01-ai-sdk-providers/27-voyage.mdx
- added providers/01-ai-sdk-providers/270-liquid.mdx
- added providers/01-ai-sdk-providers/280-subquadratic.mdx
- added providers/01-ai-sdk-providers/290-inworld.mdx
- modified providers/01-ai-sdk-providers/30-deepseek.mdx
- modified providers/01-ai-sdk-providers/31-moonshotai.mdx
- modified providers/01-ai-sdk-providers/32-alibaba.mdx
- modified providers/01-ai-sdk-providers/33-minimax.mdx
- modified providers/01-ai-sdk-providers/40-cerebras.mdx
- modified providers/01-ai-sdk-providers/60-replicate.mdx
- modified providers/01-ai-sdk-providers/65-prodia.mdx
- modified providers/01-ai-sdk-providers/70-perplexity.mdx
- modified providers/01-ai-sdk-providers/80-luma.mdx
- modified providers/01-ai-sdk-providers/85-bytedance.mdx
- modified providers/01-ai-sdk-providers/85-klingai.mdx
- modified providers/01-ai-sdk-providers/95-cartesia.mdx
- modified providers/01-ai-sdk-providers/index.mdx

## S7（27 项，churn≈2447 行）
- modified providers/02-ai-sdk-harnesses/01-claude-code.mdx
- modified providers/02-ai-sdk-harnesses/02-codex.mdx
- modified providers/02-ai-sdk-harnesses/03-pi.mdx
- modified providers/02-ai-sdk-harnesses/04-opencode.mdx
- modified providers/02-ai-sdk-harnesses/05-deepagents.mdx
- modified providers/02-ai-sdk-harnesses/06-acp.mdx
- modified providers/02-ai-sdk-harnesses/07-grok-build.mdx
- modified providers/02-ai-sdk-harnesses/08-cline.mdx
- modified providers/02-ai-sdk-harnesses/09-cursor.mdx
- modified providers/02-ai-sdk-harnesses/10-fx.mdx
- modified providers/02-ai-sdk-harnesses/11-github-copilot.mdx
- added providers/03-observability/agnost.mdx
- modified providers/03-observability/confident-ai.mdx
- modified providers/03-observability/index.mdx
- modified providers/03-observability/laminar.mdx
- modified providers/03-observability/patronus.mdx
- modified providers/04-openai-compatible-providers/30-lmstudio.mdx
- modified providers/04-openai-compatible-providers/55-topxai.mdx
- added providers/04-openai-compatible-providers/60-synthorai.mdx
- added providers/04-openai-compatible-providers/65-meta.mdx
- modified providers/04-openai-compatible-providers/index.mdx
- modified providers/05-community-providers/01-custom-providers.mdx
- added providers/05-community-providers/57-zerogpu.mdx
- added providers/05-community-providers/58-redis-agent-memory.mdx
- added providers/05-community-providers/59-upstash-agentkit.mdx
- modified providers/05-community-providers/index.mdx
- modified providers/06-adapters/index.mdx

## S8（17 项，churn≈2516 行）
- modified cookbook/00-guides/02-multi-modal-chatbot.mdx
- modified cookbook/00-guides/03-slackbot.mdx
- modified cookbook/00-guides/04-natural-language-postgres.mdx
- added cookbook/00-guides/09-redis-agent-memory.mdx
- added cookbook/00-guides/10-durable-agent-dts.mdx
- modified cookbook/00-guides/19-openai-responses.mdx
- modified cookbook/00-guides/index.mdx
- modified cookbook/01-next/122-caching-middleware.mdx
- modified cookbook/01-next/73-mcp-tools.mdx
- added cookbook/01-next/76-webmcp-tools.mdx
- modified cookbook/05-node/45-stream-object-record-token-usage.mdx
- modified cookbook/05-node/54-mcp-tools.mdx
- modified cookbook/05-node/56-web-search-agent.mdx
- added cookbook/05-node/58-mcp-events.mdx
- modified cookbook/05-node/70-intercept-fetch-requests.mdx
- modified cookbook/05-node/80-local-caching-middleware.mdx
- modified cookbook/05-node/85-repair-json-with-jsonrepair.mdx

## 页数对账（终态）

- 官方清单 229 项 = 实际工作 223 页（S1-S8，含 2 页缺口补翻 heygen/topxai）+ 改名对 3（S0，新旧两侧合一计）+ tools-registry/registry.ts（不随）
- S9 缝隙补漏 5 页（4 mod + 51-websocket 新页）→ 全窗口 231 页全部交付
- 镜像 content mdx 575 个 = 上游 2c6308e 树逐文件对齐（35 新增 + 3 改名 + 193 修改 + 307 未动）
- S10 终检：带 base 构建通过；18-tools 单引号 JSX 字符串截断修复（构建暴露）；清单内 17 页首轮英文散文残留补译（193 行 + 47 标题 + 映射同步）；清单外 17 页 42 行存量残留按「清单外不动」边界保留待后续（见 issue #15 收官回帖）；GLOSSARY 终检补充批次 10 条

## 终态说明

- 全部批次 S0-S10 完成（批次表无未勾项）；基线 5028fa4→2c6308e 全窗口闭合，镜像与上游 2c6308e 对齐
- 基线推进（sites.json upstreamSha/manifest/updatedAt）由 workflow 收尾步自动完成，本进程未改 sites.json
- 已知上游继承瑕疵：03-openai.mdx「The table above lists popular models.」上游原文即重复，镜像忠实跟随
