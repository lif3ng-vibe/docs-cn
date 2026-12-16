Solution · Cut agent spend

# You pay for the same logs on every call. *Send the model less.*

Why is your agent bill so high? It sends the same logs and files to the model on every call. Context Mode sends only what the model needs.

[Get started free](https://console.contextmode.ai/login) [Read the docs](https://contextmode.ai/docs/how-saving-works)

Your agent

Test output A 7 MB file Your bill

Your agent runs 401 tests. 1 fails.

Printed **16.2 KB** Sent to the model **0.7 KB**

Sent to the model

- The failing test and its error
- The summary line

Kept in your archive

- Every line, word for word

Size measured on the minitest test fixtures, Claude Haiku 4.5.

One example, measured by hand. How many versions of react are on npm?

The script reads **7,011,585 B** The model reads **407 B**

Sent to the model

- The answer: 2,959 versions

Never sent

- The 7 MB file itself

One query, not a benchmark figure. The benchmark result is under Your bill.

The same task, run twice with Claude Code. Cost per task.

[Look up a fact in a long web page · Claude Code, Claude Haiku 5.5 *79.3% lower* cheaper in 8 of 10 paired runs, 2026-12-12 to 2026-12-14](https://contextmode.ai/evidence/claude-code-2026-12-13/look-up-a-fact-in-a-long-web-page-haiku) [Facts from three spec pages · Claude Code, Claude Haiku 5.5 *77.5% lower* 6 paired runs, 2026-12-13 to 2026-12-14](https://contextmode.ai/evidence/claude-code-2026-12-13/facts-from-three-spec-pages-haiku) [Fix a red test in a Ruby project · Claude Code, Claude Opus 5.5 *32.2% lower* 2 paired runs, 2026-12-13](https://contextmode.ai/evidence/claude-code-2026-12-13/fix-a-red-test-in-a-ruby-project-opus) [Facts from big public documents · Claude Code, Claude Haiku 5.5 *22.7% lower* 15 paired runs, 2026-12-12 to 2026-12-14](https://contextmode.ai/evidence/claude-code-2026-12-13/facts-from-big-public-documents-haiku) [Questions about a week of server logs · Claude Code, Claude Haiku 5.5 *21.9% lower* cheaper in 8 of 9 paired runs, 2026-12-13 to 2026-12-14](https://contextmode.ai/evidence/claude-code-2026-12-13/questions-about-a-week-of-server-logs-haiku) [Questions about a payments export · Claude Code, Claude Haiku 5.5 *12.8% lower* 2 paired runs, 2026-12-13](https://contextmode.ai/evidence/claude-code-2026-12-13/questions-about-a-payments-export-haiku) [Fix five failing areas of one repo · Claude Code, Claude Haiku 5.5 *10.3% lower* cheaper in 8 of 9 paired runs, 2026-12-12 to 2026-12-14](https://contextmode.ai/evidence/claude-code-2026-12-13/fix-five-failing-areas-of-one-repo-haiku) [Change a config file safely · Claude Code, Claude Haiku 5.5 *6.1% lower* cheaper in 9 of 10 paired runs, 2026-12-12 to 2026-12-14](https://contextmode.ai/evidence/claude-code-2026-12-13/change-a-config-file-safely-haiku)

Each row links its pairs. Your own Anthropic or OpenAI account pays the model. We add no fee on tokens.

The problem

## Your agent sends it all. *On every call.*

**Tool output stays**

A test run, a log or a JSON file enters the conversation and goes to the model again on every later call.

**Big files, read in full**

To answer one question about a large file, the agent reads it into the conversation, or sees only its first part.

**Long sessions grow**

Your agent sends the whole conversation on every call, and it grows with each step.

How it works

## Keep your agent and your model. *Change what each call carries.*

1. 01 **Shorten long output** Context Mode shortens test, build and log output the first time it sees it. Errors stay in full. The rest goes to your archive.
2. 02 **Run data work as code** The agent writes a short script. Only what it prints reaches the model.
3. 03 **Archive older work** The model gets your recent work and an index of the rest. Older details are looked up word for word.

**Your agent**Sends the full history and every tool output, as usual.

→

**Context Mode**Changes what the request carries.

- Shortens long tool output
- Runs data work as code
- Moves older work to the archive

→

**The model**Reads a smaller request. Your own account pays for it.

Your agent sends everything. Context Mode, in blue, makes the request smaller before the model reads it. The full text stays in your archive.

Proof

## The same task, run twice. *Cost per task.*

**22.7% lower** Facts from big public documents: [Claude Code, Claude Haiku 5.5, 15 paired runs, 2026-12-12 to 2026-12-14](https://contextmode.ai/evidence/claude-code-2026-12-13/facts-from-big-public-documents-haiku)

**32.2% lower** Fix a red test in a Ruby project: [Claude Code, Claude Opus 5.5, 2 paired runs, 2026-12-13](https://contextmode.ai/evidence/claude-code-2026-12-13/fix-a-red-test-in-a-ruby-project-opus)

| Task | Lower with Context Mode |
| --- | --- |
| Facts from three spec pages, Claude Code, Claude Haiku 5.5, 6 paired runs, 2026-12-13 to 2026-12-14 | [77.5%](https://contextmode.ai/evidence/claude-code-2026-12-13/facts-from-three-spec-pages-haiku) |
| Questions about a week of server logs, Claude Code, Claude Haiku 5.5, cheaper in 8 of 9 paired runs, 2026-12-13 to 2026-12-14 | [21.9%](https://contextmode.ai/evidence/claude-code-2026-12-13/questions-about-a-week-of-server-logs-haiku) |
| Facts from big public documents, Claude Code, Claude Haiku 5.5, 15 paired runs, 2026-12-12 to 2026-12-14 | [22.7%](https://contextmode.ai/evidence/claude-code-2026-12-13/facts-from-big-public-documents-haiku) |
| Fix five failing areas of one repo, Claude Code, Claude Haiku 5.5, cheaper in 8 of 9 paired runs, 2026-12-12 to 2026-12-14 | [10.3%](https://contextmode.ai/evidence/claude-code-2026-12-13/fix-five-failing-areas-of-one-repo-haiku) |
| Fix a red test in a Ruby project, Claude Code, Claude Opus 5.5, 2 paired runs, 2026-12-13 | [32.2%](https://contextmode.ai/evidence/claude-code-2026-12-13/fix-a-red-test-in-a-ruby-project-opus) |

Paired runs of Claude Code at API list price; every pair is in the [evidence](https://contextmode.ai/evidence/claude-code-2026-12-13). A short question with few tool calls leaves little to save; your own saving depends on your mix of work. [Method and sources →](https://contextmode.ai/benchmarks/platforms)

Products used

## What this *uses.*

**[Context Saving](https://contextmode.ai/context-saving)**

Pay for the failing test, not the ones that passed.

**[Code Mode](https://contextmode.ai/code-mode)**

Analyze a 7 MB file. Pay for 407 bytes.

**[Recall](https://contextmode.ai/recall)**

All-day sessions with no compaction. Older work is looked up word for word.

**[Active Context](https://contextmode.ai/active-context)**

Choose how much history the model sees: 200K, 500K or 1M.

**[How saving works](https://contextmode.ai/docs/how-saving-works)**

Where an agent's tokens go, and what Context Mode shortens.

**[Benchmarks](https://contextmode.ai/docs/benchmarks)**

Every paired run, with its evidence file.

Related: [Long sessions](https://contextmode.ai/solutions/long-sessions) · [For developers](https://contextmode.ai/solutions/developers) · [For startups](https://contextmode.ai/solutions/startups) · [Plans](https://contextmode.ai/pricing)

## Keep your agent. *Pay for less of what it reads.*

*npx @context-mode/cli* connects your agents. 10,000 requests free every month, no card. Your own Anthropic or OpenAI account pays the model. We add no fee on tokens.

[Get started free →](https://console.contextmode.ai/login) [Read the docs →](https://contextmode.ai/docs/how-saving-works)
