# How Context Mode cuts the cost of AI agents in CI

November 2, 2026 CI 5 min read

[Plans changed on 2026-11-24. See current plans at /pricing.](https://contextmode.ai/pricing)

An AI agent in CI does the same job again and again: review a pull request, fix a failing test, label an issue. Each run sends a large prompt, and most of that prompt is the same every time. Context Mode sits between the agent and the model and cuts what you pay for that repeat. On 4 measured CI jobs the saving is 37% to 48% per run, and the best row reached 48%, with the same quality. This post names the five things it does, and the one thing it cannot change.

## TL;DR

- **Smaller first request:** request 1 is 31% to 38% smaller.
- **Cache across runs:** run 2 reads the whole prefix from cache.
- **Cache lifetime that fits the repo:** one hour or five minutes, picked from how often the job reruns.
- **Repeated tool output sent once.**
- **Large output folded** to head, tail and a docid the agent can read back.

## Why CI saves more than a chat

A CI job is short and it repeats. We measured how often real repos rerun the same job over seven days. Issue triage in `anthropics/claude-code` ran 3,853 times with a median gap of 1.8 minutes. PyTorch's `@claude` job ran 324 times, 11.4 minutes apart. LobeHub's PR assign job ran 475 times, 11.6 minutes apart ([GitHub API counts](https://github.com/contextmode/ci-agent-bench/blob/main/analysis/results/rerun-gap.txt)).

The prompt barely changes between those runs. If the model provider can read it from cache, each run is cheap. If every run writes it again, each run is not. Everything below is about making the first case happen.

## 1. A smaller fixed prefix

Every request starts with the same block: the tool list, the system text, the skill and agent lists. Context Mode trims it. On the gateway arm, request 1 was 31% to 38% smaller in the three jobs we measured ([script and output](https://github.com/contextmode/ci-agent-bench/blob/main/analysis/results/request1.txt)). In the `@claude` fix job, request 1 went from 22,836 to 15,722 tokens.

A smaller prefix pays twice. The first cache write is smaller, and so is every cache read after it.

## 2. A cache that survives to the next run

Claude Code adds a git-status block near the top of the prompt. It changes on every run, so every run wrote the whole prefix to cache again: run 1 wrote what run 0 had already written. Context Mode moves that block behind the stable part. The text does not change. Only its place does.

## 3. A cache lifetime picked from the rerun gap

The provider sells two lifetimes. On Sonnet 5.5 a five-minute write costs $2.50 per million tokens, a one-hour write costs $4, and a read costs $0.10. The long write costs $1.50 more, so it only pays if the next run comes within the hour often enough.

Context Mode counts how often each repo reruns the job and picks per repo. Claude Code's own issue triage came back inside five minutes 81% of the time and inside an hour every time, so it gets one hour. LobeHub's PR assign job came back inside five minutes 27% of the time and inside an hour 92%, which is a closer call. Context Mode makes that call per repo from its own count.

## 4. Repeated tool output is sent once

Agents read the same file or log twice. The second copy in one request becomes a one-line pointer to the first. The first copy stays whole, so the model loses nothing.

## 5. Large output is folded, and readable

A 60 KB test log rarely needs 60 KB. Context Mode keeps the head and the tail and adds a docid. On CI turns the agent can read the middle back by that docid when it needs it.

## What it cannot change

The model's answer and its thinking. In our split of a direct run, the answer is 20% of the cost and thinking is 3% ([script and output](https://github.com/contextmode/ci-agent-bench/blob/main/analysis/results/cost-split.txt)). Context Mode does not touch either, and that is why the saving cannot reach the whole bill. [Where the money goes](https://contextmode.ai/blog/where-the-money-goes-in-a-ci-agent-run) shows the full split.

## The measured result

Each row is a paired test: the same tasks, the same model, one arm direct and one through Context Mode. Ranges are 95%. Each task ran four times per arm, both arms at the same time, on the live gateway.

| CI job | Saved | Cheaper | Quality | Evidence |
| --- | --- | --- | --- | --- |
| CI failure fix | **36.7%** Sonnet 5.5, 95% range 28.9 to 43.8% | 31 of 32 | Tests pass 28 of 32 direct, 28 of 32 with Context Mode (McNemar p = 1) | [Workflow](https://github.com/contextmode/ci-agent-bench/blob/main/.github/workflows/confirm-claude.yml) · [Tasks](https://github.com/contextmode/ci-agent-bench/blob/main/confirm-1101/tasks-r2/fix-ci.json) · [Evidence](https://contextmode.ai/benchmarks/ci/evidence/fix-ci-sonnet.json) |
| @claude fix (issue to PR) | **48.2%** Sonnet 5.5, 95% range 43.1 to 52.9% | 31 of 31 | Tests pass 29 of 31 direct, 29 of 31 with Context Mode (McNemar p = 1) | [Workflow](https://github.com/contextmode/ci-agent-bench/blob/main/.github/workflows/confirm-claude.yml) · [Tasks](https://github.com/contextmode/ci-agent-bench/blob/main/confirm-1101/tasks-r2/fix-mention.json) · [Evidence](https://contextmode.ai/benchmarks/ci/evidence/fix-mention-sonnet.json) |
| Issue triage and labels | **37.0%** Sonnet 5.5, 95% range 28.1 to 44.7% | 30 of 32 | Label F1 0.483 direct, 0.537 with Context Mode, inside the 0.05 margin | [Workflow](https://github.com/contextmode/ci-agent-bench/blob/main/.github/workflows/confirm-claude.yml) · [Tasks](https://github.com/contextmode/ci-agent-bench/blob/main/confirm-1101/tasks-r2/labels.json) · [Evidence](https://contextmode.ai/benchmarks/ci/evidence/labels-sonnet.json) |
| CI failure fix | **46.6%** Opus 5.5, 95% range 40.9 to 51.9% | 32 of 32 | Tests pass 28 of 32 direct, 28 of 32 with Context Mode (McNemar p = 1) | [Workflow](https://github.com/contextmode/ci-agent-bench/blob/main/.github/workflows/confirm-claude.yml) · [Tasks](https://github.com/contextmode/ci-agent-bench/blob/main/confirm-1101/tasks-r2/fix-ci.json) · [Evidence](https://contextmode.ai/benchmarks/ci/evidence/fix-ci-opus.json) |

Claude Code headless (`claude -p`), Sonnet 5.5 and Opus 5.5, 2026-12-04, the live gateway, 8 tasks per job in 4 rounds, so each row has 31 or 32 paired runs. Cost per run at list price. Saved: each task gives a cost ratio, Context Mode over direct; the saving is 1 minus the geometric mean of those ratios. Proof: [the results](https://contextmode.ai/benchmarks/ci/live-1204/RESULTS.md) · [data file](https://contextmode.ai/benchmarks/data/ci-live-1204.json) · [the method and its limits](https://contextmode.ai/benchmarks/ci/live-1204/METHOD.md) · [every session id](https://contextmode.ai/benchmarks/ci/live-1204/session-ids.txt) · [sha256 of each file](https://contextmode.ai/benchmarks/ci/live-1204/MANIFEST.sha256) · [reproduce it](https://github.com/contextmode/ci-agent-bench/blob/main/reproduce/README.md). The 2026-11-01 round stays published: [data file](https://contextmode.ai/benchmarks/data/ci-confirm-1101.json).

Quality is equal: tests pass, and label F1 is within range. Method: [METHOD](https://contextmode.ai/benchmarks/ci/live-1204/METHOD.md). Results: [RESULTS](https://contextmode.ai/benchmarks/ci/live-1204/RESULTS.md). Every pair: [the data file](https://contextmode.ai/benchmarks/data/ci-live-1204.json).

## Turn it on

Install your agent its own way, then run two Context Mode commands. The first writes the workflow lines. The second makes a CI key and stores it as a repo secret, with no key on screen.

```
curl -fsSL https://claude.ai/install.sh | bash
npx @context-mode/cli login
npx @context-mode/cli ci init
npx @context-mode/cli ci key create --repo owner/name --gh
```

Pick a job and see your own saving on [the try page](https://contextmode.ai/try), or run the same tests in your own repo with [the lab template](https://github.com/contextmode/ci-agent-bench/generate) and your own keys.

[Get started free](https://console.contextmode.ai/login) [All posts](https://contextmode.ai/blog)
