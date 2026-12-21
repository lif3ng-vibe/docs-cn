# Headless CI, live gateway, 2026-12-04: method

What this is: a paired A/B of Claude Code headless (`claude -p`) running real tasks from popular repositories, direct to the provider and through the live Context Mode gateway (gateway.contextmode.ai), with the CI levers on by default.

## What ran

- Gateway: production deployment `44da8c02`, built from main `5e4c649b8` (merge `b58ccd6f8`). The three CI levers (cache keep, one-hour cache, tool trim) are on for every CI turn. No lever header and no opt-in flag was sent. Before the run, a real `claude -p` check against the live gateway passed 15 of 15 (the three levers fire with no header).
- Client: Claude Code 2.1.335, headless, the lab's own `claude -p` arguments (`ci-agent-bench`, `confirm-1101/tasks-r2`), `ENABLE_TOOL_SEARCH` on, `FORCE_PROMPT_CACHING_5M=1` on both arms (the 5-minute cache a CI runner gets with an API key).
- Models: Sonnet 5.5 and Opus 5.5. One model per row.
- Tasks: 8 per job from the lab's task files (CI failure fix, `@claude` fix, issue triage). Each task ran 4 times per arm, in four rounds, with the order of tasks shuffled per round. A task never started again within 7 minutes of its last start.
- Arms: direct (D) and Context Mode (G). Both arms of a pair ran at the same time on one Claude account, each in its own work folder of the same path length, so the prompts match byte for byte except where the gateway rewrites them.
- Tenant: a disposable benchmark tenant on the gateway, declared for this run only. The names of the tenants are not published.
- Dates: 2026-12-04, 17:07 to 19:10 Europe/Istanbul time (14:07 to 16:10 UTC).

## How a number is made

- Cost per run: provider token usage at Anthropic list price. For the gateway arm it is the higher of the client's bill and the wire bill, plus any call the gateway made itself, so a gap works against us.
- Saving: 1 minus the geometric mean of (gateway cost over direct cost) across the pairs of a row.
- 95% range: bootstrap over tasks, 10,000 draws, seed 1 (`ci-report.py`, in this folder).
- Quality: tests pass (McNemar exact p) for the two fix jobs; label F1 with a 0.05 margin for triage.

## The bar

A row is published only when all of these hold: the whole 95% range of the cost saving is above 0, quality is not lower, and there are no errors or timeouts. Rows that do not pass are not published.

Shell commands per run came out at 1.03 to 1.60 times the direct arm's in every published row (`command_ratio` in each evidence file). The count of all tool calls is also in each file (`tool_mix_ratio`). In the gateway arm Claude Code does file reads, searches and edits through shell commands, so its tool-call count is lower than direct for the `@claude` fix job (0.57).

## Limits

- This run was done by us, with a plan and a bar written before the run but not pushed to the lab repository before the first paid call, unlike the 2026-11-01 round (`/benchmarks/data/ci-confirm-1101.json`). It is not a pre-registered round.
- Both arms used one Claude account, so they could share a provider cache. Fixed work paths keep the prompts apart; a cross-arm read would show as a read in one arm that the other arm wrote.
- The gateway holds out 5% of sessions from every lever by design. The harness draws the gateway arm's session ids by the gateway's own rule so that none lands in that holdout.
- A third arm with the levers switched off ran alongside for our own comparison. It is not part of these rows.
- One of 96 `@claude` fix pairs on Sonnet did not finish (31 of 32 pairs).

## Files

- `/benchmarks/ci/evidence/<row>.json`: one file per published row, with every pair (task, session ids, cost, quality, tool and command counts).
- `/benchmarks/data/ci-live-1204.json`: the rows as the pages read them.
- `session-ids.txt`, `MANIFEST.sha256`, `ci-report.py`: in this folder.
