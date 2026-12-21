# Context Mode and LiteLLM: a hosted control plane, or a gateway you run

Your developers' coding agents fill the context with raw tool output, forget your conventions between sessions, and can run `git push --force`. [Context Mode](https://contextmode.ai/) handles the three during the run, and your team has nothing to operate: we host it, and one command connects each developer. The LiteLLM proxy is an open-source model gateway that your team hosts. LiteLLM Lens is trace analysis that your team hosts, and it reads a session after each turn.

This page shows what Context Mode does in the session, puts the three products side by side, and says when each one is the right choice. Every LiteLLM fact links the LiteLLM page it comes from.

## What Context Mode does during the run

- **Less raw output, lower cost.** [Context Saving](https://contextmode.ai/context-saving) folds long tool output before the model reads it, and the full output stays in an archive the agent can search. In paired runs of Claude Code, Questions about a week of server logs cost [21.9% less](https://contextmode.ai/evidence/claude-code-2026-12-13/questions-about-a-week-of-server-logs-haiku) through Context Mode (Claude Code, Claude Haiku 5.5, cheaper in 8 of 9 paired runs, 2026-12-13 to 2026-12-14).
- **The agent remembers.** [Memory](https://contextmode.ai/memory) gives each developer's agents the current project facts in every session, on every machine. [Recall](https://contextmode.ai/recall) keeps older work word for word. In the same 30 steps on a 200K window, the agent answered 9 of 10 questions on early details exactly through Context Mode, and 4 of 10 direct. The direct session compacted 3 times. The Context Mode session compacted 0 times.
- **One set of command rules for the team.** The admin sets the [Protect](https://contextmode.ai/protect) rules once, and they apply to every member. Protect checks each tool call before the client runs it, on Claude Code and Codex, and blocks a command such as `git push --force` or `terraform destroy`.

The numbers are from paired runs of one agent, Claude Code, direct to the model and through Context Mode. The method and every pair are in the [benchmarks](https://contextmode.ai/docs/benchmarks).

Your coding agents keep their own Anthropic or OpenAI account. Context Mode sits between the agent and that account.

## Side by side

|  | Context Mode | LiteLLM proxy | LiteLLM Lens |
| --- | --- | --- | --- |
| What it is | A hosted control plane for coding agents, between the agent and the model API | A self-hosted server with one OpenAI-compatible endpoint for 100+ LLM providers. It adds virtual keys, budgets, rate limits, spend tracking, fallbacks and guardrails ( [LiteLLM AI Gateway](https://docs.litellm.ai/docs/simple_proxy) ) | A tool on your infrastructure that uses AI agents to analyze agent traces and find recurring problems ( [LiteLLM Lens](https://docs.litellm.ai/docs/proxy/lens) , [BerriAI/lens](https://github.com/BerriAI/lens) ) |
| What your team operates | Nothing. We host it. One command, `npx @context-mode/cli` , signs a developer in and connects the agents. | A server and a PostgreSQL database ( [quickstart](https://docs.litellm.ai/docs/proxy/docker_quick_start) ), or Helm on Kubernetes, or Terraform on AWS and GCP. The deploy guides cover capacity, network design and production operations ( [deploy](https://docs.litellm.ai/docs/proxy/deploy) ). For a gateway hosted by LiteLLM, you talk to sales or book an onboarding call ( [docs index](https://docs.litellm.ai/llms.txt) ) | Lens and ClickHouse, from one Docker Compose file ( [local deployment](https://docs.litellm.ai/docs/proxy/lens/deployment/local) ). For a team: a server, Kubernetes or the LiteLLM dashboard ( [LiteLLM Lens](https://docs.litellm.ai/docs/proxy/lens) ) |
| When it acts | During the run. It keeps raw output out of the context, recalls memory, and checks each command before it runs. | During the run. Every request flows through the gateway your team hosts ( [client setup](https://docs.litellm.ai/docs/proxy/client_setup/overview) ) | After each turn, and later. The plugin sends the transcript to Lens after each turn ( [coding agents](https://docs.litellm.ai/docs/proxy/lens/coding-agents) ). An investigation runs when you start it, or on a schedule ( [investigations](https://docs.litellm.ai/docs/proxy/lens/investigations) ) |
| Tool output in the context | Built in. Long tool output is folded before the model reads it, and the full output is archived. | Headroom compresses tool outputs before they reach the model. It runs as a sidecar service alongside LiteLLM, from v1.92.0 ( [Headroom](https://docs.litellm.ai/docs/proxy/headroom) ) | The plugin reads the transcript. The model login and the model endpoint stay unchanged ( [coding agents](https://docs.litellm.ai/docs/proxy/lens/coding-agents) ) |
| Memory between sessions | Built in. Memory and Recall for each developer, in every session and on every machine. | A memory API that stores user preferences and feedback for each user and team, with PostgreSQL connected ( [memory](https://docs.litellm.ai/docs/proxy/memory) ) | Traces stay in your own ClickHouse ( [BerriAI/lens](https://github.com/BerriAI/lens) ) |
| Blocks a command before it runs | Yes. [Protect](https://contextmode.ai/protect) checks each tool call before the client runs it, on Claude Code and Codex. It reads the call as a shell command, through wrappers such as `sudo` , `sh -c` , `xargs` and `ssh` . The team sets the rules once. | The Tool Permission Guardrail allows or denies tool calls with rules on the tool name, the tool type and argument patterns, in the gateway your team configures ( [tool permission](https://docs.litellm.ai/docs/proxy/guardrails/tool_permission) ) | The plugin reads the transcript after each turn ( [coding agents](https://docs.litellm.ai/docs/proxy/lens/coding-agents) ) |
| Coding agents | Claude Code, Claude Desktop, Codex, Codex Desktop, T3 Code, OpenCode and Pi | Setup guides for Claude Code, Codex, OpenCode and other clients ( [client setup](https://docs.litellm.ai/docs/proxy/client_setup/overview) ) | Plugins for Claude Code and Codex, on macOS and Linux ( [coding agents](https://docs.litellm.ai/docs/proxy/lens/coding-agents) ). The repository also names OpenCode ( [BerriAI/lens](https://github.com/BerriAI/lens) ) |
| Uptime | Standard has a 99.9% monthly uptime SLA, with service credits. | Your team runs the server, with guides for production readiness, upgrades and health checks ( [deploy](https://docs.litellm.ai/docs/proxy/deploy) ). Enterprise adds support SLAs ( [LiteLLM Enterprise](https://docs.litellm.ai/docs/enterprise) ) | Your team runs Lens and ClickHouse ( [local deployment](https://docs.litellm.ai/docs/proxy/lens/deployment/local) ) |
| Price | Free: 10,000 requests a month. Standard: $500 a month for the whole team, with 10,000,000 requests, the hosting and the SLA. We add no fee on tokens. See [pricing](https://contextmode.ai/pricing) . | Open source under the MIT license, with no markup on model spend ( [docs index](https://docs.litellm.ai/llms.txt) , [LICENSE](https://github.com/BerriAI/litellm/blob/main/LICENSE) ). Enterprise is a license key, and its price depends on the size of the deployment ( [LiteLLM Enterprise](https://docs.litellm.ai/docs/enterprise) ) | Open source under the MIT license ( [LICENSE](https://github.com/BerriAI/lens/blob/main/LICENSE) ). You choose the analysis model and a monthly spending limit for each investigation, and provider charges apply ( [investigations](https://docs.litellm.ai/docs/proxy/lens/investigations) ) |

## Choose Context Mode when

- **You want nothing to operate.** Your team runs no server, no database and no upgrade. `npx @context-mode/cli` signs a developer in and connects the agents. See the [quick start](https://contextmode.ai/docs/quick-start).
- **You want the help during the run.** In the same session, the agent reads less raw output, keeps its early details, and gets a refusal for a blocked command. Protect checks the command before it runs.
- **You want one set of command rules for every developer.** The admin sets the team Protect rules once. They apply to each member's Claude Code and Codex, on every machine.
- **You want one price and an SLA.** Standard is $500 a month for any number of members, with 10,000,000 requests in one pool. The SLA is 99.9% monthly uptime. The service credit is 10% of the month's fee below 99.9%, 25% below 99.0% and 50% below 95.0%. The admin claims it by email within 30 days.

## Use LiteLLM for

- **LiteLLM proxy.** One endpoint on your own infrastructure for 100+ model providers, for your applications, with virtual keys, budgets and rate limits ([LiteLLM AI Gateway](https://docs.litellm.ai/docs/simple_proxy)).
- **LiteLLM Lens.** A review of agent traces after the run: recurring problems with the traces behind them, and tests of candidate models on your traffic ([LiteLLM Lens](https://docs.litellm.ai/docs/proxy/lens), [model optimizations](https://docs.litellm.ai/docs/proxy/lens/model-optimizations)).

Keep the LiteLLM proxy for your applications. Connect your coding agents to Context Mode.

## Sources

Each LiteLLM fact on this page comes from one of these pages. Our own numbers come from our [benchmarks](https://contextmode.ai/docs/benchmarks) and our [pricing](https://contextmode.ai/pricing).

- LiteLLM proxy: [LiteLLM AI Gateway](https://docs.litellm.ai/docs/simple_proxy), [quickstart](https://docs.litellm.ai/docs/proxy/docker_quick_start), [deploy](https://docs.litellm.ai/docs/proxy/deploy), [client setup](https://docs.litellm.ai/docs/proxy/client_setup/overview), [tool permission guardrail](https://docs.litellm.ai/docs/proxy/guardrails/tool_permission), [Headroom](https://docs.litellm.ai/docs/proxy/headroom), [memory](https://docs.litellm.ai/docs/proxy/memory), [LiteLLM Enterprise](https://docs.litellm.ai/docs/enterprise), [docs index](https://docs.litellm.ai/llms.txt)
- LiteLLM Lens: [LiteLLM Lens](https://docs.litellm.ai/docs/proxy/lens), [local deployment](https://docs.litellm.ai/docs/proxy/lens/deployment/local), [coding agents](https://docs.litellm.ai/docs/proxy/lens/coding-agents), [investigations](https://docs.litellm.ai/docs/proxy/lens/investigations), [model optimizations](https://docs.litellm.ai/docs/proxy/lens/model-optimizations)
- Repositories: [BerriAI/litellm](https://github.com/BerriAI/litellm) and its [LICENSE](https://github.com/BerriAI/litellm/blob/main/LICENSE), [BerriAI/lens](https://github.com/BerriAI/lens) and its [LICENSE](https://github.com/BerriAI/lens/blob/main/LICENSE)

Retrieved 2026-11-25.

## Next step

Start Standard and invite your developers. Each developer connects with one command. See [how we handle your data](https://contextmode.ai/security). Compliance documents and the security questionnaire: on request, through [Talk to us](https://cal.com/mksglu).

[Start Standard](https://console.contextmode.ai/app/billing?plan=standard) [Start free](https://console.contextmode.ai/login)
