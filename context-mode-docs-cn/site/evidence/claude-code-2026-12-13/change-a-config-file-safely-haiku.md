# Change a config file safely: Claude Code on Claude Haiku 5.5

You need a bigger worker pool in production and compression in staging, and nothing else may change. The agent edits only those two settings.

[**6.1% lower** cost through Context Mode, Claude Code, Claude Haiku 5.5, cheaper in 9 of 10 paired runs, 2026-12-12 to 2026-12-14](https://contextmode.ai/evidence/claude-code-2026-12-13/change-a-config-file-safely-haiku.jsonl)

## What Context Mode did

Fewer tool round trips: Claude Code made fewer tool calls and read less tool output. Means over the counted pairs, direct against Context Mode: 3.9 against 3 requests from Claude Code (the gateway made 3 model calls), 7.9 against 2.1 tool calls, 2.4 against 1.7 KiB of tool output.

## The pairs

10 counted pairs, 9 of them cheaper through Context Mode: $0.0220 direct against $0.0207 through Context Mode in total. Both arms passed the task in every pair listed.

| Round, pair | Date | Model | Passed (direct / Context Mode) | Direct $ | Context Mode $ | Turns | Gateway commit | Counted |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all1213 p0 | 2026-12-12 | Claude Haiku 5.5 | pass / pass | $0.0023 | $0.0020 | 6 / 3 | 3b33a088e | yes |
| ch-r1 p0 | 2026-12-13 | Claude Haiku 5.5 | pass / pass | $0.0023 | $0.0021 | 6 / 3 | 3b33a088e | yes |
| ch-r2 p0 | 2026-12-13 | Claude Haiku 5.5 | pass / pass | $0.0020 | $0.0020 | 5 / 3 | 3b33a088e | yes |
| ch-r3 p0 | 2026-12-13 | Claude Haiku 5.5 | pass / pass | $0.0023 | $0.0022 | 6 / 3 | 3b33a088e | yes |
| c2 p0 | 2026-12-13 | Claude Haiku 5.5 | pass / pass | $0.0020 | $0.0020 | 5 / 4 | 3b33a088e | yes |
| haiku-cheap-1214 p0 | 2026-12-14 | Claude Haiku 5.5 | pass / pass | $0.0021 | $0.0020 | 5 / 3 | dda26b249 | yes |
| haiku-cheap-1214 p1 | 2026-12-14 | Claude Haiku 5.5 | pass / pass | $0.0021 | $0.0021 | 5 / 3 | dda26b249 | yes |
| haiku-cheap-1214 p2 | 2026-12-14 | Claude Haiku 5.5 | pass / pass | $0.0025 | $0.0021 | 6 / 3 | dda26b249 | yes |
| haiku-cheap-1214 p3 | 2026-12-14 | Claude Haiku 5.5 | pass / pass | $0.0021 | $0.0020 | 5 / 3 | dda26b249 | yes |
| haiku-cheap-1214 p4 | 2026-12-14 | Claude Haiku 5.5 | pass / pass | $0.0022 | $0.0020 | 5 / 3 | dda26b249 | yes |

[These pairs (JSON Lines) →](https://contextmode.ai/evidence/claude-code-2026-12-13/change-a-config-file-safely-haiku.jsonl) · [All tasks and the method →](https://contextmode.ai/evidence/claude-code-2026-12-13)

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
