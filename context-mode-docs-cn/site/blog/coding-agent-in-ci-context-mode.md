# Your coding agent in CI costs 37% to 48% less per run

November 1, 2026 CI 8 min read

[Plans changed on 2026-11-24. See current plans at /pricing.](https://contextmode.ai/pricing)

A coding agent in CI sends the same long prompt on every pull request and issue, and you pay for it each time. We put the gateway between the agent and the model, and each run cost 37% to 48% less on 4 CI jobs, and the best row reached 48%. Tests and labels came out equal. Here is what we measured, how it saves, and how to turn it on in two commands.

## What we measured

Each task ran four times direct to the model and four times through Context Mode, both arms at the same time. Same agent, same prompt, same model.

| CI job | Lower with Context Mode | 95% range |
| --- | --- | --- |
| CI failure fix, Sonnet 5.5 | 36.7% | 28.9 to 43.8% |
| @claude fix (issue to PR), Sonnet 5.5 | 48.2% | 43.1 to 52.9% |
| Issue triage and labels, Sonnet 5.5 | 37.0% | 28.1 to 44.7% |
| CI failure fix, Opus 5.5 | 46.6% | 40.9 to 51.9% |

Claude Code headless on Sonnet 5.5 and Opus 5.5, 2026-12-04. Every row shows its 95% range. [Open the results](https://contextmode.ai/benchmarks/ci/live-1204/RESULTS.md).

## What we learned about CI cost

- **CI runs are short, so the prompt dominates.** On a short job, most of the bill is the prompt written to the cache, not the work the agent does.
- **Runs repeat.** A repo reruns the same job minutes apart. The next run should read what the last run wrote, but a per-run block at the front of the prompt broke that. We moved it behind the stable part.
- **Tool output is big and repeats.** Test logs and diffs go to the model in full, turn after turn.
- **Quality did not move.** We scored tests and labels, and both stayed in range.

## How it saves

1. A smaller fixed prompt: the tool list and system text shrink.
2. A cache that carries over: the next run reads the prefix the last run wrote.
3. A cache lifetime that fits the repo: one hour when the job reruns often, five minutes when it does not.
4. Repeated output goes once: a block sent twice becomes a one-line pointer.
5. Long tool results fold to the head, the tail and an id. The agent can read the middle back.

## Turn it on in two commands

Sign in once with `npx @context-mode/cli login`. Then run these in your repo. The first makes a CI key and stores it as the repo secret `CONTEXT_MODE_KEY`. It never shows on screen. The second writes the job.

```
npx @context-mode/cli ci key create --gh
npx @context-mode/cli ci init
```

Add your model key as the secret `ANTHROPIC_API_KEY`, then open a pull request. The file holds no key.

## The only lines we add

```
ANTHROPIC_BASE_URL: https://gateway.contextmode.ai
ANTHROPIC_CUSTOM_HEADERS: |
  x-cm-device-key: ${{ secrets.CONTEXT_MODE_KEY }}
  x-context-mode-banner: off
  x-cm-ci-repo: ${{ github.repository }}
  x-cm-ci-ref: pr-${{ github.event.pull_request.number }}
  x-cm-ci-run: ${{ github.run_id }}
ENABLE_TOOL_SEARCH: "true"
```

The gateway removes every `x-cm-*` header before it forwards, so none of them reaches the model provider. The full job file is in [the lab](https://github.com/contextmode/ci-agent-bench/generate). Codex, OpenCode and Pi use the same gateway, each with its own install: [their lines](https://contextmode.ai/docs/ci#agents).

## What a CI run gets, and what it does not

A CI run gets the savings on large tool output, and a scope per repo and pull request. It does not get your personal memory, your writing style, your Skills and Instructions, or the status line in the review. CI runs stay apart from your own sessions.

## How to undo it

Remove the env lines from the job. To end the key, revoke it on the [Console](https://console.contextmode.ai) under Profile > Devices, and delete the `CONTEXT_MODE_KEY` secret. A CI key also ends by itself when it expires (90 days unless you set `--expires`).

## Proof, and a way to repeat it

- [The method](https://contextmode.ai/benchmarks/ci/live-1204/METHOD.md), the bar and the limits of the run.
- [The raw rows](https://contextmode.ai/benchmarks/data/ci-live-1204.json) and [the method](https://contextmode.ai/docs/benchmarks).
- Do not want to give us a key? [Make your own copy of the lab](https://github.com/contextmode/ci-agent-bench/generate) and run the same jobs with your keys, or [run a recorded job on /try](https://contextmode.ai/try).

Docs: [Headless CI](https://contextmode.ai/docs/ci). For your own machine, each app has its makers' own install: [Claude Desktop](https://contextmode.ai/blog/claude-desktop-context-mode), [the ChatGPT desktop app](https://contextmode.ai/blog/codex-desktop-context-mode), [Pi](https://contextmode.ai/blog/pi-coding-agent-context-mode), [OpenCode](https://contextmode.ai/blog/opencode-context-mode) and [T3 Code](https://contextmode.ai/blog/t3-code-context-mode). Context Mode is under the Elastic License 2.0 (ELv2).

[Get started free](https://console.contextmode.ai/login) [All posts](https://contextmode.ai/blog)
