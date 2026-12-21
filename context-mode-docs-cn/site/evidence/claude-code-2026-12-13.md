# Claude Code benchmark evidence, 2026-12-12 to 2026-12-14

The pairs behind every Claude Code figure on this site. 63 paired runs over 8 tasks. Claude Code 2.1.331 on Claude Opus 5.5 and Claude Haiku 5.5, through the live gateway.

## The rows the site shows

| Task | Model | Paired runs | Date | Cost through Context Mode |
| --- | --- | --- | --- | --- |
| [Look up a fact in a long web page](https://contextmode.ai/evidence/claude-code-2026-12-13/look-up-a-fact-in-a-long-web-page-haiku) | Claude Haiku 5.5 | 10 | 2026-12-12 to 2026-12-14 | 79.3% lower |
| [Facts from three spec pages](https://contextmode.ai/evidence/claude-code-2026-12-13/facts-from-three-spec-pages-haiku) | Claude Haiku 5.5 | 6 | 2026-12-13 to 2026-12-14 | 77.5% lower |
| [Fix a red test in a Ruby project](https://contextmode.ai/evidence/claude-code-2026-12-13/fix-a-red-test-in-a-ruby-project-opus) | Claude Opus 5.5 | 2 | 2026-12-13 | 32.2% lower |
| [Facts from big public documents](https://contextmode.ai/evidence/claude-code-2026-12-13/facts-from-big-public-documents-haiku) | Claude Haiku 5.5 | 15 | 2026-12-12 to 2026-12-14 | 22.7% lower |
| [Questions about a week of server logs](https://contextmode.ai/evidence/claude-code-2026-12-13/questions-about-a-week-of-server-logs-haiku) | Claude Haiku 5.5 | 9 | 2026-12-13 to 2026-12-14 | 21.9% lower |
| [Questions about a payments export](https://contextmode.ai/evidence/claude-code-2026-12-13/questions-about-a-payments-export-haiku) | Claude Haiku 5.5 | 2 | 2026-12-13 | 12.8% lower |
| [Fix five failing areas of one repo](https://contextmode.ai/evidence/claude-code-2026-12-13/fix-five-failing-areas-of-one-repo-haiku) | Claude Haiku 5.5 | 9 | 2026-12-12 to 2026-12-14 | 10.3% lower |
| [Change a config file safely](https://contextmode.ai/evidence/claude-code-2026-12-13/change-a-config-file-safely-haiku) | Claude Haiku 5.5 | 10 | 2026-12-12 to 2026-12-14 | 6.1% lower |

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

## Files

- [The pairs (JSON Lines)](https://contextmode.ai/evidence/claude-code-2026-12-13/pairs.jsonl): 63 lines, one per counted pair, with the task, the date, both arms' dollars, pass, turns, requests and tool calls.
- [This page as data (JSON)](https://contextmode.ai/evidence/claude-code-2026-12-13/index.json): the method, the rule and the shown rows.
