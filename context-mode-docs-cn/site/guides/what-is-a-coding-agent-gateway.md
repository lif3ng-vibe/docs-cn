# What is a coding agent gateway?

A coding agent gateway is a service between your coding agent, such as Claude Code, Codex, OpenCode or Pi, and the model API that shortens tool output and checks tool calls, not only routes and logs them. You use one by pointing your agent's base URL at it, and [Context Mode](https://contextmode.ai/) is one for Claude Code, Codex, OpenCode, Pi and their desktop apps.

**What to do:**

1. Check that you need one: see [when you need one](#when).
2. Install your app its own way, then connect it (Claude Code, Codex, OpenCode, Pi and their desktop apps) to [Context Mode](https://contextmode.ai/) with one command: `npx @context-mode/cli`. See the [quick start](https://contextmode.ai/docs/quick-start).
3. Watch your own tokens, cost and saving per request in the [console](https://console.contextmode.ai).

## Key facts

What it is

A proxy set as the agent's base URL. Context Mode is one: it folds tool output the first time the model sees it, checks tool calls against your rules, and shows what every request cost.

Who it is for

CTOs, platform engineers and developers who run coding agents such as Claude Code, Codex, OpenCode or Pi and want to change what the agent sends and runs, not only where it is routed.

Clients

Context Mode: Claude Code, Claude Desktop, Codex, Codex Desktop, T3 Code, OpenCode and Pi, with Anthropic and OpenAI models paid by your own account.

Measured result

Paired runs of Claude Code on 2026-12-12 to 2026-12-14: the tasks that cost less through Context Mode in every pair, each with its pairs. [Benchmarks and evidence](https://contextmode.ai/docs/benchmarks).

Limits

Every prompt passes the gateway. Context Mode is hosted only, routes to Anthropic and OpenAI only, and has no SSO or team roles yet.

## How an agent reaches a gateway

Claude Code reads its base URL from `ANTHROPIC_BASE_URL`. Anthropic documents routing Claude Code through a gateway your organization runs, and says a gateway gives one place for credentials, usage tracking, cost controls, audit logging and provider switching ([Other LLM gateways](https://code.claude.com/docs/en/llm-gateway), read 2026-10-01). Codex takes a custom model provider in `~/.codex/config.toml`. The [Context Mode CLI](https://contextmode.ai/docs/quick-start) writes both, with a backup of each file.

## What a coding agent gateway adds

A coding agent spends most of its tokens on tool output and tool schemas, and its risk is in the tool calls it asks the client to run. A gateway that only routes and logs leaves all three as they are. The table puts Context Mode next to the general gateway Anthropic's page describes.

| Question | Context Mode | General LLM gateway, as Anthropic describes it |
| --- | --- | --- |
| Where it sits | Between your coding agent and the model API | Between Claude Code and your provider |
| Credentials | Your own Claude or OpenAI credential, forwarded with each request | The provider key stays on the gateway; developers hold gateway credentials |
| Tool output | Folded the first time it passes, full output archived | Not on Anthropic's list |
| Tool calls | [Protect](https://contextmode.ai/protect) checks each call before the client runs it (enforced on Claude Code and Codex) | Not on Anthropic's list |
| Usage and cost | Tokens, cost and saving per request, by session, project and agent | Usage by developer or team, budgets and rate limits |
| Model providers | Anthropic and OpenAI | Provider switching in the gateway's configuration |
| Who runs it | Hosted by us | Your organization |

For named gateways, token optimizers and agent firewalls, with sources, see the [landscape](https://contextmode.ai/docs/landscape#gateways).

## When you need one

- **Cost.** Your agents run tests, read logs and large files, or start subagents, and you want that output paid for once. See [How to reduce Claude Code costs](https://contextmode.ai/guides/reduce-claude-code-costs).
- **One policy.** You run Claude Code and Codex and want one set of tool-call rules for both. See [Codex in the quick start](https://contextmode.ai/docs/quick-start#codex).
- **One memory and history.** You want facts, skills, search and session resume to follow you across machines and clients.

You may not need one if you run a single agent for short questions with little tool output. There is little to save, and the client's own permission rules and sandbox may be enough.

[What Context Mode is](https://contextmode.ai/docs) [Landscape](https://contextmode.ai/docs/landscape) [Quick start](https://contextmode.ai/docs/quick-start)
