# How to reduce Claude Code costs

To cut Claude Code costs, send less tool output, fewer tool schemas and fewer cache rewrites on each call, because Claude Code sends the whole conversation again on every call. Do the free steps first, then route Claude Code through [Context Mode](https://contextmode.ai/).

**What to do:**

1. Do the free steps from Anthropic's cost guide: see [what you can change yourself](#yourself).
2. Install your app its own way, then connect it (Claude Code, Codex, OpenCode, Pi and their desktop apps) to [Context Mode](https://contextmode.ai/) with one command: `npx @context-mode/cli`. See the [quick start](https://contextmode.ai/docs/quick-start).
3. Watch your own tokens, cost and saving per request in the [console](https://console.contextmode.ai).

## Key facts

What it is

A guide to where Claude Code spends tokens, what you can change yourself, and what Context Mode changes on the request path.

Who it is for

Developers and CTOs who find Claude Code too expensive, on API billing or on a Claude plan.

Clients

Claude Code. Context Mode also works with Codex. Codex cost is measured per request, but no Codex A/B has been run yet.

Measured result

Paired runs of Claude Code on 2026-12-12 to 2026-12-14: the tasks that cost less through Context Mode in every pair, each with its pairs. [Benchmarks and evidence](https://contextmode.ai/docs/benchmarks).

Limits

We measured cost at list price, not plan usage limits. A short question with few tool calls leaves little to save.

## Where Claude Code spends tokens

A coding agent sends the whole conversation to the model on every call. Four things decide the cost:

- **Tool output stays.** A test run, a log or a JSON file the agent reads enters the conversation and is sent again on every later call of the session.
- **Re-reads.** For WebFetch, Claude Code hands each fetched page to a small helper call with no cache mark, so each read of the page is charged as fresh input.
- **Cache rewrites.** The provider caches the start of the prompt. If a tool changes text inside that cached part, the next call writes it to cache again. See [Prompt caching](https://contextmode.ai/docs/prompt-caching).
- **Start cost.** Tool schemas and the system prompt sit at the start of every request, and each new session writes part of that start to cache again.

Anthropic's own cost page puts the average at about $13 per developer per active day and $150 to $250 per developer per month across enterprise deployments ([Manage costs effectively](https://code.claude.com/docs/en/costs), read 2026-10-01).

## What you can change yourself

Anthropic's cost page lists steps that need no extra tool. Among them: manage context early, choose the right model, cut MCP server overhead, move instructions from CLAUDE.md into skills, adjust extended thinking, send verbose work to subagents, and write specific prompts ([Manage costs effectively](https://code.claude.com/docs/en/costs), read 2026-10-01). Do these first. They cost nothing.

## What Context Mode changes

The gateway sits between Claude Code and the model API. It changes what each request carries, and does not change your files or your agent's settings.

[Context Saving](https://contextmode.ai/context-saving) Test, build, install and log output folded the first time the model sees it. The failing test stays; passing tests become one line. The full output is archived.

[Code Mode](https://contextmode.ai/code-mode) The agent writes a short script, the gateway runs it, and only what it prints reaches the model.

Tool schemas Long tool descriptions are trimmed, and the model can ask for the full definition when it needs it.

Cache marks The fixed part of the prompt start gets its own cache mark, and fetched pages are marked for a 5-minute cache. See [Prompt caching](https://contextmode.ai/docs/prompt-caching).

[Active Context](https://contextmode.ai/docs/active-context) How much history a thread keeps: 200K, 500K or 1M. Older parts move to an archive the agent can read back.

The gateway adds its own tools, memory and skills, and those cost tokens. The results below count both sides. Every change is listed in [Context Saving](https://contextmode.ai/docs/how-saving-works).

## What it saved

Paired runs of Claude Code, direct and through Context Mode, on 2026-12-12 to 2026-12-14. These are the tasks where it cost less in at least 4 of every 5 pairs, and in total. The pairs are in the [evidence](https://contextmode.ai/evidence/claude-code-2026-12-13).

| Task | Model | Paired runs | Date | Through Context Mode |
| --- | --- | --- | --- | --- |
| Look up a fact in a long web page | Claude Haiku 5.5 | 10 | 2026-12-12 to 2026-12-14 | [79.3% lower cost](https://contextmode.ai/evidence/claude-code-2026-12-13/look-up-a-fact-in-a-long-web-page-haiku) |
| Facts from three spec pages | Claude Haiku 5.5 | 6 | 2026-12-13 to 2026-12-14 | [77.5% lower cost](https://contextmode.ai/evidence/claude-code-2026-12-13/facts-from-three-spec-pages-haiku) |
| Fix a red test in a Ruby project | Claude Opus 5.5 | 2 | 2026-12-13 | [32.2% lower cost](https://contextmode.ai/evidence/claude-code-2026-12-13/fix-a-red-test-in-a-ruby-project-opus) |
| Facts from big public documents | Claude Haiku 5.5 | 15 | 2026-12-12 to 2026-12-14 | [22.7% lower cost](https://contextmode.ai/evidence/claude-code-2026-12-13/facts-from-big-public-documents-haiku) |
| Questions about a week of server logs | Claude Haiku 5.5 | 9 | 2026-12-13 to 2026-12-14 | [21.9% lower cost](https://contextmode.ai/evidence/claude-code-2026-12-13/questions-about-a-week-of-server-logs-haiku) |
| Questions about a payments export | Claude Haiku 5.5 | 2 | 2026-12-13 | [12.8% lower cost](https://contextmode.ai/evidence/claude-code-2026-12-13/questions-about-a-payments-export-haiku) |
| Fix five failing areas of one repo | Claude Haiku 5.5 | 9 | 2026-12-12 to 2026-12-14 | [10.3% lower cost](https://contextmode.ai/evidence/claude-code-2026-12-13/fix-five-failing-areas-of-one-repo-haiku) |
| Change a config file safely | Claude Haiku 5.5 | 10 | 2026-12-12 to 2026-12-14 | [6.1% lower cost](https://contextmode.ai/evidence/claude-code-2026-12-13/change-a-config-file-safely-haiku) |

Cost is API list price: Claude Code's own result direct, the gateway's ledger through Context Mode. [What each task is, and what Context Mode did there](https://contextmode.ai/benchmarks/platforms).

## On a Claude plan

We measured cost at list price, not plan usage limits. On API billing the saving is cash. On a Claude plan it is list-price value, not cash, and we make no claim about how long your plan's limits last.

[Connect your agent](https://contextmode.ai/docs/quick-start) [See the benchmarks](https://contextmode.ai/docs/benchmarks) [How saving works](https://contextmode.ai/docs/how-saving-works)
