# Headless CI: your coding agent at a lower cost per run

Headless CI runs your coding agent in a CI job through the Context Mode gateway. You add a base URL and a few headers to the job. The agent, its install, the prompt and the model stay the same, and each run costs 37% to 48% less. The best two: 48.2% (@claude fix (issue to PR), Sonnet 5.5, 95% range 43.1 to 52.9%) and 46.6% (CI failure fix, Opus 5.5, 95% range 40.9 to 51.9%).

## Key facts

What it is

Two env lines for a CI job: `ANTHROPIC_BASE_URL` and `ANTHROPIC_CUSTOM_HEADERS`. `npx @context-mode/cli ci init` writes them into a workflow for you.

Who it is for

Teams that run a coding agent on pull requests, CI failures, issues or releases.

Clients

Claude Code headless (`claude -p`), the Claude Agent SDK, Codex, OpenCode and Pi. Each connects by base URL: [their lines](#agents).

Measured result

37% to 48% lower cost per run on 4 CI jobs (Sonnet 5.5 and Opus 5.5, 2026-12-04), with the 95% range and a proof link for each: [the table](#saving) and [Benchmarks](https://contextmode.ai/docs/benchmarks).

Limits

Needs a CI key, which a signed-in terminal makes. GitHub gives no secrets to pull requests from forks, so the job skips them.

## What you save

Each task ran four times direct to the model and four times through the gateway, both arms at the same time. Same agent, same prompt, same model.

| CI job | Lower with Context Mode | 95% range |
| --- | --- | --- |
| CI failure fix, Sonnet 5.5 | 36.7% | 28.9 to 43.8% |
| @claude fix (issue to PR), Sonnet 5.5 | 48.2% | 43.1 to 52.9% |
| Issue triage and labels, Sonnet 5.5 | 37.0% | 28.1 to 44.7% |
| CI failure fix, Opus 5.5 | 46.6% | 40.9 to 51.9% |

Claude Code headless on Sonnet 5.5 and Opus 5.5. Each figure has its 95% range. Tests and labels came out equal. [Open the results](https://contextmode.ai/benchmarks/ci/live-1204/RESULTS.md).

## Turn it on in two commands

Sign in once with `npx @context-mode/cli login`. Then run these in your repo. The first makes a CI key and saves it as the repo secret `CONTEXT_MODE_KEY`, and it never shows on screen. The second writes the job.

```
npx @context-mode/cli ci key create --gh
npx @context-mode/cli ci init
```

Add your model key as the secret `ANTHROPIC_API_KEY`. Then open a pull request.

## The two env lines

This is the only part Context Mode adds to a job. `ANTHROPIC_BASE_URL` sends the model calls to the gateway. The headers name your account and mark the run as CI.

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

Claude Code turns tool search off for a base URL that is not Anthropic's, so the block sets `ENABLE_TOOL_SEARCH` back on. The Claude Agent SDK reads the same variables. [The full workflow file is in the lab.](https://github.com/contextmode/ci-agent-bench/generate)

## Your agent, its own install

Each agent installs its own way first. Then come the Context Mode lines.

Your agent

Claude Code Codex OpenCode Pi

**1. Install it, its own way**

```
curl -fsSL https://claude.ai/install.sh | bash
```

**2. Add the job env block above**

Add your model key as the secret `ANTHROPIC_API_KEY`. `npx @context-mode/cli ci init` writes the block for you.

**3. Run it**

```
claude -p "Review this pull request ..."
```

**1. Install it, its own way**

```
npm i -g @openai/codex
```

**2. Point it at the gateway**

Job env: `CONTEXT_MODE_KEY` from your secrets, and the agent's own model key, `OPENAI_API_KEY`.

```
model_provider = "context-mode"
[model_providers.context-mode]
name = "context-mode"
base_url = "https://gateway.contextmode.ai"
wire_api = "responses"
env_key = "OPENAI_API_KEY"
env_http_headers = { "x-cm-device-key" = "CONTEXT_MODE_KEY", "x-cm-ci-repo" = "GITHUB_REPOSITORY", "x-cm-ci-ref" = "GITHUB_REF_NAME", "x-cm-ci-run" = "GITHUB_RUN_ID" }
```

**3. Run it**

```
codex exec "Review this pull request ..."
```

**1. Install it, its own way**

```
curl -fsSL https://opencode.ai/install | bash
```

**2. Point it at the gateway**

Job env: `CONTEXT_MODE_KEY` from your secrets, and the agent's own model key, `ANTHROPIC_API_KEY`.

```
{ "provider": { "anthropic": { "options": { "baseURL": "https://gateway.contextmode.ai/v1",
  "headers": { "x-cm-device-key": "{env:CONTEXT_MODE_KEY}", "x-context-mode-banner": "off",
    "x-cm-ci-repo": "{env:GITHUB_REPOSITORY}", "x-cm-ci-ref": "{env:GITHUB_REF_NAME}", "x-cm-ci-run": "{env:GITHUB_RUN_ID}" } } } } }
```

**3. Run it**

```
opencode run "Review this pull request ..."
```

**1. Install it, its own way**

```
npm install -g @earendil-works/pi-coding-agent
```

**2. Point it at the gateway**

Job env: `CONTEXT_MODE_KEY` from your secrets, and the agent's own model key, `ANTHROPIC_API_KEY`.

```
{ "providers": { "anthropic": { "baseUrl": "https://gateway.contextmode.ai",
  "headers": { "x-cm-device-key": "${CONTEXT_MODE_KEY}", "x-cm-client": "pi",
    "x-cm-ci-repo": "${GITHUB_REPOSITORY}", "x-cm-ci-ref": "${GITHUB_REF_NAME}", "x-cm-ci-run": "${GITHUB_RUN_ID}" } } } }
```

**3. Run it**

```
pi -p "Review this pull request ..."
```

## How it saves

1. A smaller fixed prompt: the tool list and system text shrink, so the first request is smaller.
2. A cache that carries over: the next run reads the prefix the last run wrote.
3. A cache lifetime that fits the repo: one hour when the job reruns often, five minutes when it does not.
4. Repeated output goes once: a block sent twice becomes a one-line pointer.
5. Long tool results fold to the head, the tail and an id. The agent can read the middle back.

## Proof

- [The method](https://contextmode.ai/benchmarks/ci/live-1204/METHOD.md), the bar and the limits of the run.
- [The results](https://contextmode.ai/benchmarks/ci/live-1204/RESULTS.md), with every run id and a file manifest.
- [The raw rows](https://contextmode.ai/benchmarks/data/ci-live-1204.json) and the [data file](https://contextmode.ai/benchmarks/data/ci-live-1204.json) this page reads.
- [Method and sources](https://contextmode.ai/docs/benchmarks) for every benchmark.

## Try it, or repeat it yourself

You do not need to give us a key. [Run a recorded job on /try](https://contextmode.ai/try), or [make your own copy of the lab](https://github.com/contextmode/ci-agent-bench/generate) and run the same jobs with your keys. [The guide](https://github.com/contextmode/ci-agent-bench/blob/main/reproduce/README.md) lists each step.

## What each header does

| Header | What it does |
| --- | --- |
| `x-cm-device-key` | Names your account, for usage and billing. |
| `x-cm-ci-repo` | Marks the request as CI: no personal memory, cost per repo. |
| `x-cm-ci-ref` | The pull request or the branch. |
| `x-cm-ci-run` | Cost per run, and the gap between runs that sets how long the cache lives. |
| `x-context-mode-banner: off` | Keeps the savings line out of the review text. |

The gateway removes every `x-cm-*` header before it forwards. None of them reaches the model provider.

[Get started free](https://console.contextmode.ai/login) [Try it](https://contextmode.ai/try) [Reproduce it](https://github.com/contextmode/ci-agent-bench/generate)
