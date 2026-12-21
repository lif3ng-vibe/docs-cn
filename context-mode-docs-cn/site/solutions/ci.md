Solution · Headless CI

# Your agent runs on every pull request. *Pay 37% to 48% less for each run.*

Teams run a coding agent on every pull request and issue. Add two env lines to the job: same agent, same prompt, same model, and each run costs 37% to 48% less on 4 measured CI jobs. The best two: 48.2% (@claude fix (issue to PR), Sonnet 5.5, 95% range 43.1 to 52.9%) and 46.6% (CI failure fix, Opus 5.5, 95% range 40.9 to 51.9%).

[Get started free](https://console.contextmode.ai/login) [Try it](https://contextmode.ai/try) [Reproduce it](https://github.com/contextmode/ci-agent-bench/generate)

CI job

CI failure fix, Sonnet 5.5 @claude fix (issue to PR), Sonnet 5.5 Issue triage and labels, Sonnet 5.5 CI failure fix, Opus 5.5

Direct **100%** Through Context Mode **36.7% lower**

[Cost per run, Sonnet 5.5 and Opus 5.5 *Saves 36.7% per run* 95% range 28.9 to 43.8% · 31 of 32 tasks cheaper](https://contextmode.ai/benchmarks/ci/live-1204/RESULTS.md)

Tests pass 28 of 32 direct, 28 of 32 with Context Mode (McNemar p = 1). [Workflow](https://github.com/contextmode/ci-agent-bench/blob/main/.github/workflows/confirm-claude.yml) · [Tasks](https://github.com/contextmode/ci-agent-bench/blob/main/confirm-1101/tasks-r2/fix-ci.json)

Direct **100%** Through Context Mode **48.2% lower**

[Cost per run, Sonnet 5.5 and Opus 5.5 *Saves 48.2% per run* 95% range 43.1 to 52.9% · 31 of 31 tasks cheaper](https://contextmode.ai/benchmarks/ci/live-1204/RESULTS.md)

Tests pass 29 of 31 direct, 29 of 31 with Context Mode (McNemar p = 1). [Workflow](https://github.com/contextmode/ci-agent-bench/blob/main/.github/workflows/confirm-claude.yml) · [Tasks](https://github.com/contextmode/ci-agent-bench/blob/main/confirm-1101/tasks-r2/fix-mention.json)

Direct **100%** Through Context Mode **37.0% lower**

[Cost per run, Sonnet 5.5 and Opus 5.5 *Saves 37.0% per run* 95% range 28.1 to 44.7% · 30 of 32 tasks cheaper](https://contextmode.ai/benchmarks/ci/live-1204/RESULTS.md)

Label F1 0.483 direct, 0.537 with Context Mode, inside the 0.05 margin. [Workflow](https://github.com/contextmode/ci-agent-bench/blob/main/.github/workflows/confirm-claude.yml) · [Tasks](https://github.com/contextmode/ci-agent-bench/blob/main/confirm-1101/tasks-r2/labels.json)

Direct **100%** Through Context Mode **46.6% lower**

[Cost per run, Sonnet 5.5 and Opus 5.5 *Saves 46.6% per run* 95% range 40.9 to 51.9% · 32 of 32 tasks cheaper](https://contextmode.ai/benchmarks/ci/live-1204/RESULTS.md)

Tests pass 28 of 32 direct, 28 of 32 with Context Mode (McNemar p = 1). [Workflow](https://github.com/contextmode/ci-agent-bench/blob/main/.github/workflows/confirm-claude.yml) · [Tasks](https://github.com/contextmode/ci-agent-bench/blob/main/confirm-1101/tasks-r2/fix-ci.json)

Who it is for

## Teams that run an agent in CI *on every PR or issue.*

A job that runs often pays for the same prompt again and again. We scanned 3,530 GitHub repos with 12k+ stars. 167 of them run an agent in CI, in 374 workflows.

Use cases

## The jobs teams run, *and who runs them.*

**PR review**

69 popular repos, such as storybookjs/storybook, astral-sh/uv, strapi/strapi and expo/expo.

**@mention fix**

81 repos let an agent turn an issue into a PR, such as anthropics/claude-code and ggml-org/llama.cpp.

**CI failure fix**

19 repos, such as n8n-io/n8n, firecrawl/firecrawl and pytorch/pytorch.

**Issue triage and labels**

31 repos, such as openai/codex, google-gemini/gemini-cli and microsoft/playwright.

**Release notes**

25 repos, such as openclaw/openclaw, openai/codex and astral-sh/uv.

Census 2026-10-31, public workflow files.

The saving

## Lower cost per run, *with the 95% range.*

| CI job | Lower with Context Mode | 95% range |
| --- | --- | --- |
| CI failure fix, Sonnet 5.5 | 36.7% | 28.9 to 43.8% |
| @claude fix (issue to PR), Sonnet 5.5 | 48.2% | 43.1 to 52.9% |
| Issue triage and labels, Sonnet 5.5 | 37.0% | 28.1 to 44.7% |
| CI failure fix, Opus 5.5 | 46.6% | 40.9 to 51.9% |

Claude Code headless on Sonnet 5.5 and Opus 5.5, 2026-12-04. Each task ran four times direct and four times through Context Mode, both arms at the same time. Tests and labels came out equal.

Proof

## Every pair is public. *So are the method and its limits.*

[The method and its limits](https://contextmode.ai/benchmarks/ci/live-1204/METHOD.md) · [the results](https://contextmode.ai/benchmarks/ci/live-1204/RESULTS.md) · [the raw rows](https://contextmode.ai/benchmarks/data/ci-live-1204.json) · [Method and sources →](https://contextmode.ai/docs/benchmarks)

Products used

## What this *uses.*

**[Headless CI docs](https://contextmode.ai/docs/ci)**

The two commands, the env lines and each agent's install.

**[Context Saving](https://contextmode.ai/context-saving)**

Long tool output is shortened before the model reads it.

**[Benchmarks](https://contextmode.ai/docs/benchmarks)**

Every paired run, with its evidence file.

**[Plans](https://contextmode.ai/pricing)**

Your own account pays the model.

## Keep your agent in CI. *Pay for less of what it sends.*

*npx @context-mode/cli ci init* writes the job. 10,000 requests free every month, no card.

[Get started free →](https://console.contextmode.ai/login) [Set it up →](https://contextmode.ai/docs/ci)
