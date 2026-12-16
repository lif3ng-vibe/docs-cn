# Coding agent cost benchmarks

Paired runs of Claude Code, direct to the Anthropic API and through Context Mode, on 2026-12-12 to 2026-12-14. These are the tasks where Claude Code cost less through Context Mode in at least 4 of every 5 paired runs, and in total. Each figure links the pairs behind it.

## Key facts

What it is

Real Claude Code (2.1.331) runs each task twice, direct and through Context Mode, back to back, on one API key. Every pair is in a public evidence file.

Who it is for

CTOs and engineers who want to check our cost claims before they connect an agent.

Clients

Claude Code. [Claude Code benchmarks](https://contextmode.ai/benchmarks/platforms).

Measured result

On 2026-12-12 to 2026-12-14, 8 tasks cost less through Context Mode in at least 4 of every 5 counted pairs and in total, each with 2 or more pairs, and Context Mode passed each one as often as direct. [The rows](#results). [The evidence](https://contextmode.ai/evidence/claude-code-2026-12-13). We ran other tasks too; they are not listed.

Limits

Cost is list price: Claude Code's own result for direct, the gateway's ledger for Context Mode. Your own mix of work gives its own figure; the console measures it from your traffic.

## Claude Code

Each row: the task, the model, the counted pairs, the date, and the cost through Context Mode against direct, summed over the counted pairs. Each figure links its evidence page.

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

What each task is, and what Context Mode did there: [Claude Code benchmarks](https://contextmode.ai/benchmarks/platforms). The method and every pair: [the evidence](https://contextmode.ai/evidence/claude-code-2026-12-13).

## Headless CI

Claude Code runs headless (`claude -p`) with the lab's CI jobs on real tasks from popular repositories, on Sonnet 5.5 and Opus 5.5, 2026-12-04, through the live gateway with the CI levers on by default. Each job has 8 tasks. Each task ran four times direct to Anthropic and four times through Context Mode, both arms at the same time on one account. The best two rows: 48.2% (@claude fix (issue to PR), Sonnet 5.5, 95% range 43.1 to 52.9%) and 46.6% (CI failure fix, Opus 5.5, 95% range 40.9 to 51.9%). "Likely" is the 95% range, resampled over tasks. Only rows that pass the bar are published: the whole 95% range above 0, quality not lower, no errors. The run was done by us on deployment 44da8c02, not pre-registered; [the method and its limits](https://contextmode.ai/benchmarks/ci/live-1204/METHOD.md) are public, and so is [the pre-registered 2026-11-01 round](https://contextmode.ai/benchmarks/data/ci-confirm-1101.json). Setup: [Headless CI](https://contextmode.ai/docs/ci).

| CI job | Saved | Cheaper | Quality | Evidence |
| --- | --- | --- | --- | --- |
| CI failure fix | **36.7%** Sonnet 5.5, 95% range 28.9 to 43.8% | 31 of 32 | Tests pass 28 of 32 direct, 28 of 32 with Context Mode (McNemar p = 1) | [Workflow](https://github.com/contextmode/ci-agent-bench/blob/main/.github/workflows/confirm-claude.yml) · [Tasks](https://github.com/contextmode/ci-agent-bench/blob/main/confirm-1101/tasks-r2/fix-ci.json) · [Evidence](https://contextmode.ai/benchmarks/ci/evidence/fix-ci-sonnet.json) |
| @claude fix (issue to PR) | **48.2%** Sonnet 5.5, 95% range 43.1 to 52.9% | 31 of 31 | Tests pass 29 of 31 direct, 29 of 31 with Context Mode (McNemar p = 1) | [Workflow](https://github.com/contextmode/ci-agent-bench/blob/main/.github/workflows/confirm-claude.yml) · [Tasks](https://github.com/contextmode/ci-agent-bench/blob/main/confirm-1101/tasks-r2/fix-mention.json) · [Evidence](https://contextmode.ai/benchmarks/ci/evidence/fix-mention-sonnet.json) |
| Issue triage and labels | **37.0%** Sonnet 5.5, 95% range 28.1 to 44.7% | 30 of 32 | Label F1 0.483 direct, 0.537 with Context Mode, inside the 0.05 margin | [Workflow](https://github.com/contextmode/ci-agent-bench/blob/main/.github/workflows/confirm-claude.yml) · [Tasks](https://github.com/contextmode/ci-agent-bench/blob/main/confirm-1101/tasks-r2/labels.json) · [Evidence](https://contextmode.ai/benchmarks/ci/evidence/labels-sonnet.json) |
| CI failure fix | **46.6%** Opus 5.5, 95% range 40.9 to 51.9% | 32 of 32 | Tests pass 28 of 32 direct, 28 of 32 with Context Mode (McNemar p = 1) | [Workflow](https://github.com/contextmode/ci-agent-bench/blob/main/.github/workflows/confirm-claude.yml) · [Tasks](https://github.com/contextmode/ci-agent-bench/blob/main/confirm-1101/tasks-r2/fix-ci.json) · [Evidence](https://contextmode.ai/benchmarks/ci/evidence/fix-ci-opus.json) |

Claude Code headless (`claude -p`), Sonnet 5.5 and Opus 5.5, 2026-12-04, the live gateway, 8 tasks per job in 4 rounds, so each row has 31 or 32 paired runs. Cost per run at list price. Saved: each task gives a cost ratio, Context Mode over direct; the saving is 1 minus the geometric mean of those ratios. Proof: [the results](https://contextmode.ai/benchmarks/ci/live-1204/RESULTS.md) · [data file](https://contextmode.ai/benchmarks/data/ci-live-1204.json) · [the method and its limits](https://contextmode.ai/benchmarks/ci/live-1204/METHOD.md) · [every session id](https://contextmode.ai/benchmarks/ci/live-1204/session-ids.txt) · [sha256 of each file](https://contextmode.ai/benchmarks/ci/live-1204/MANIFEST.sha256) · [reproduce it](https://github.com/contextmode/ci-agent-bench/blob/main/reproduce/README.md). The 2026-11-01 round stays published: [data file](https://contextmode.ai/benchmarks/data/ci-confirm-1101.json).

## tau3-banking

### Confirmed round, 2026-11-01

tau2-bench, domain banking_knowledge, 96 tasks, two seeds, Claude Haiku 5.5 as agent and user simulator (harness commit `122e2432`). The plan was pushed before the first paid call. Cost is the token counts Anthropic returned for the agent, at list price. Side by side with Induction's published numbers, with charts: [Context Mode vs Induction](https://contextmode.ai/benchmarks/vs-induction).

| Set | Pairs | Cost change | 95% range |
| --- | --- | --- | --- |
| **All pairs** | 170 | &minus;39.3% | &minus;49.5 to &minus;27.1 |
| Seed 300 | 96 | &minus;42.0% | &minus;52.9 to &minus;27.6 |
| Seed 301 | 74 | &minus;35.4% | &minus;50.7 to &minus;16.1 |

Agent cost &minus;39.3% (95% range &minus;49.5 to &minus;27.1), over 170 task pairs. Passed: 36 direct, 33 through Context Mode, of 170; the difference is &minus;1.6 points (95% range &minus;6.8 to +3.7), not a significant drop. Plan written 2026-11-01 12:42:42 UTC, first paid call 2026-11-01 12:45:48 UTC. [Plan](https://contextmode.ai/benchmarks/tau3/confirm-1101/PLAN.md), [results](https://contextmode.ai/benchmarks/tau3/confirm-1101/RESULTS.md), [raw files and sha256](https://github.com/contextmode/ci-agent-bench/releases/tag/tau3-confirm-1101). Side by side with Induction: [Context Mode vs Induction](https://contextmode.ai/benchmarks/vs-induction).

### Earlier exploratory runs

tau2-bench, domain banking_knowledge, 96 tasks, Claude Haiku 5.5 as agent and user simulator, one trial, seed 300 (harness commit `122e2432`). Cost is the agent's token counts Anthropic returned, at list price. Three gateway runs against the same direct run. These runs came before the confirmed round above.

| Run | Date | Cost change | Likely | Tasks passed | McNemar p |
| --- | --- | --- | --- | --- | --- |
| dd_1 | 2026-10-31 | &minus;31.9% | &minus;46.7 to &minus;11.3 | 17 to 21 | 0.39 |
| n1_1 | 2026-11-01 | &minus;33.2% | &minus;47.3 to &minus;15.9 | 17 to 20 | 0.65 |
| n2 | 2026-11-01 | &minus;43.6% | &minus;58.3 to &minus;23.7 | 17 to 14 | 0.58 |

Induction publishes tau3-banking on a different model (gpt-5.6-sol, 97 tasks): &minus;37%, &minus;60% and &minus;67% cost at reasoning medium, xhigh and max ([source](https://www.induction.ai/docs/benchmarks/tau3), read 2026-11-01). The models differ, so the two sets of numbers do not compare one to one. Our raw runs and scripts are public: [data and sha256](https://contextmode.ai/benchmarks/data/tau3-vs-induction.json), [analyze.py](https://contextmode.ai/benchmarks/tau3/analyze.py), [raw run files](https://github.com/contextmode/ci-agent-bench/releases/tag/tau3-1101).

## How we measured

- **Same task, two arms.** Each pair ran one task with Claude Code direct to the Anthropic API and through Context Mode, back to back, with the same binary, model, prompt and files. The arm order alternates.
- **One key.** One API key paid both arms of every pair: the same account and the same rate limits.
- **No cache carry-over.** Each pair has its own run id in the project's CLAUDE.md, the same in both arms and new for every pair.
- **The cost.** Direct: Claude Code's own cost result. Through Context Mode: the gateway's own ledger, which counts the model calls the gateway made itself.
- **The check.** Each task has a success check. A pair counts only when both arms passed. Sessions in the 5% holdout (no Context Mode change) are listed and left out.
- **The gateway.** The live gateway. The evidence names the gateway commit of each pair.

Your own saving depends on your mix of work; the console measures it from your traffic.

## Verify it yourself

The evidence holds every pair: both arms' dollars, the check result, turns, requests and tool calls, as JSON Lines. [Download the pairs](https://contextmode.ai/evidence/claude-code-2026-12-13#files). A checking script is available on request.

## Sources

Every number on this page comes from an evidence file published on this site: each run, its cost per arm, and the analysis. The files are copies of the committed files in the gateway repository, with private fields removed.

Claude Code, 2026-12-12 to 2026-12-14 [Evidence page](https://contextmode.ai/evidence/claude-code-2026-12-13), [evidence (JSON)](https://contextmode.ai/evidence/claude-code-2026-12-13/index.json), [every pair (JSON Lines)](https://contextmode.ai/evidence/claude-code-2026-12-13/pairs.jsonl).

Earlier evidence files, 2026-09 to 2026-10 Kept for the record, with the test tenant ids withheld. [Launch benchmark index (JSON)](https://contextmode.ai/benchmarks/data/index.json), [long session index (JSON)](https://contextmode.ai/benchmarks/long-session/index.json), [Recall index (JSON)](https://contextmode.ai/benchmarks/recall/index.json). Recall's own results are on [Recall](https://contextmode.ai/docs/recall#evaluation).

Pre-registrations One file per earlier run, committed before its first pair. [Opus 5.5 short tasks](https://contextmode.ai/benchmarks/prereg/v3-opus55-short-prereg), [Opus 5.5 test loops](https://contextmode.ai/benchmarks/prereg/final-opus55-tests-W3-minitest-W4-prereg), [Opus 5.5 multi-agent and data analysis](https://contextmode.ai/benchmarks/prereg/v4-opus55-prereg), [Haiku 4.5](https://contextmode.ai/benchmarks/prereg/final-haiku45-prereg), [long session](https://contextmode.ai/benchmarks/prereg/long-session-prereg.md), [long session, amendment 4](https://contextmode.ai/benchmarks/prereg/long-session-amendment-4-prereg.md), [200K run 1](https://contextmode.ai/benchmarks/prereg/recall-200k-prereg.md), [200K run 2](https://contextmode.ai/benchmarks/prereg/recall-200k-r2-prereg.md).

Evidence register Every cost claim with its status, including earlier runs.

The launch benchmark of 2026-09-29, a dated table: [launch benchmark, full table](https://contextmode.ai/benchmarks/full).
