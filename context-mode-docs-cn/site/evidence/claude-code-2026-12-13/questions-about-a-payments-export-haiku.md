# Questions about a payments export: Claude Code on Claude Haiku 5.5

Ask five follow-up questions about a 15 MB JSON export of payments in one chat: refunds in March, top customers, payment methods, best day, failures.

[**12.8% lower** cost through Context Mode, Claude Code, Claude Haiku 5.5, 2 paired runs, 2026-12-13](https://contextmode.ai/evidence/claude-code-2026-12-13/questions-about-a-payments-export-haiku.jsonl)

## What Context Mode did

Fewer tool round trips: Claude Code made fewer tool calls. Means over the counted pairs, direct against Context Mode: 13 against 12 requests from Claude Code (the gateway made 12 model calls), 9 against 7 tool calls, 5.4 against 4.3 KiB of tool output.

## The pairs

2 counted pairs, 2 of them cheaper through Context Mode: $0.0158 direct against $0.0138 through Context Mode in total. Both arms passed the task in every pair listed.

| Round, pair | Date | Model | Passed (direct / Context Mode) | Direct $ | Context Mode $ | Turns | Gateway commit | Counted |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ch-r1 p0 | 2026-12-13 | Claude Haiku 5.5 | pass / pass | $0.0074 | $0.0071 | 12 / 12 | 3b33a088e | yes |
| c2 p0 | 2026-12-13 | Claude Haiku 5.5 | pass / pass | $0.0085 | $0.0067 | 14 / 12 | 3b33a088e | yes |

[These pairs (JSON Lines) →](https://contextmode.ai/evidence/claude-code-2026-12-13/questions-about-a-payments-export-haiku.jsonl) · [All tasks and the method →](https://contextmode.ai/evidence/claude-code-2026-12-13)

## How we measured

- Each pair runs one task twice with Claude Code 2.1.331: direct to the Anthropic API (D), and through Context Mode (G). Same binary, model, flags, prompt and fixture bytes in both arms; a fresh config folder per session.
- One Anthropic API key paid both arms of every pair, so both arms had the same account and the same rate limits.
- One cache-buster per pair: a line "Run id <hex>" in the project's CLAUDE.md and in the work path, the same in both arms and new for every pair. The arm order alternates (even pair: direct first).
- Direct cost: Claude Code's own result (total_cost_usd), the largest value per session id, summed over the arm's sessions.
- Context Mode cost: the gateway's own ledger for the arm's session ids. It includes the model calls the gateway made itself.
- A pair counts when it is valid (no credit error, the harness did not flag it), both arms passed the task's check, the ledger priced every Context Mode session, and no Context Mode session fell in the 5% holdout (holdout sessions get no Context Mode change, so they are listed and left out of the sums).
- A row's percent is (direct sum minus Context Mode sum) over the direct sum, across its counted pairs.
- gateway_commit: the live gateway main during the pair (the work-pattern set records it before and after; the other sets record the gateway repo head the harness ran from).

## Which rows the site shows

A task and model is shown when it has 2 or more counted pairs, Context Mode cost less over them in total and in at least 4 of every 5 of them, and Context Mode passed the task at least as often as direct. Each row says in how many of its paired runs it cost less. This page lists the tasks that met the rule. We ran other tasks too; they are not listed here.
