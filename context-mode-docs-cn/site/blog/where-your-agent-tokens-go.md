# Your agent pays for the same test log on every call

October 9, 2026 Saving 6 min read

[Plans changed on 2026-11-24. See current plans at /pricing.](https://contextmode.ai/pricing)

A coding agent sends the whole conversation to the model on every call, so a test log it read once is paid for again and again. Context Mode folds that output the first time it comes back, and keeps every byte in your archive. Paired runs of Claude Code show where that lowers the bill.

## The problem: you pay for old output on every call

You ask your agent to run the tests. It reads the result, fixes one thing, and moves on. You think that test run is done. It is not.

A coding agent does not send the model one message at a time. It sends the whole conversation on every call: the system prompt, the tool schemas, every earlier turn and every tool result so far. A test run the agent read at step 3 is still in the request at step 30.

Four things set what a session costs:

- **Tool output stays.** A test run, a log or a JSON file enters the conversation and rides along on every later call. Claude Code saves Bash output over 30,000 characters to a file and shows a preview. Output under that line enters the prompt whole.
- **Re-reads.** Agents often read the same thing twice.
- **Cache rewrites.** The provider caches the start of the prompt. If something edits text inside that part, the next call writes it to cache again.
- **Start cost.** Tool schemas and the system prompt sit at the head of every request. In one recording (131 request bodies, 2026-08-14), a trivial 148,034-byte turn held 105,258 bytes of tool schemas and 27,951 bytes of system prompt. The user's own words were 234 bytes.

Cache prices set the rules. On Claude Opus 5.5 the list price per million tokens is $4 for fresh input, $8 for a 1-hour cache write, $0.20 for a cache read and $20 for output ([Anthropic prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)). A cached token costs a twentieth of a fresh one. A token written to cache costs twice a fresh one. So a change that rewrites cached text can cost more than it saves. Context Mode is built around that fact.

## The fix: pay for the failing test, not the 599 that passed

Context Mode sits between your agent and the model. When a shell or search result comes back (Bash and Grep in Claude Code, exec and exec_command in Codex), it runs 15 filters on it, in a fixed order, before the model reads it.

Take the common case. Your agent runs `npm test`. 600 tests, 1 fails.

**What the test runner printed** *17.0 KB* **What the model reads** *1.2 KB*

The failing test, its assertion and the summary line stay exactly as printed. The 599 passing lines become one counted line.

The model sees this in place of the passing tests:

```
… 599 passing tests folded (599 lines)
```

A label after it names an archive id of the form `context-mode-toolcap-<hash>-<length>`. The same filter on a Ruby `minitest -v` run with 401 tests and 1 failure took 16.2 KB to 0.7 KB. Both sizes come from the test fixtures of our folding A/B (Claude Haiku 4.5, 2026-09-26).

The other filters work the same way:

- Progress redraws keep only their last frame, and colour codes go.
- Install and build progress folds into counted lines.
- A run of library stack frames becomes one line. Your own frames stay.
- Repeated lines are counted once.
- Search matches and build errors are grouped by file.

## What folding never drops

- **Nothing is dropped.** The full output goes to your archive before the short view is made. The agent reads it back with `context-mode-search` and the id, with an offset for later pages.
- **Failures stay.** Test and build filters keep failing tests, error lines and summaries as printed. A line no filter knows stays as printed.
- **Small output passes through.** Results under 1,024 characters are not touched. A fold is kept only if it saves at least 768 characters and 10% of the result.
- **File reads are never folded.** The model edits files from what Read returns, so Read and tool-server (MCP) results skip folding.
- **First sight only.** Context Mode changes a result only the first time it passes, and the change depends only on its text. Every later request carries the same bytes, so the provider keeps reading them from cache.

## When the output is data: read 7 MB, send 407 bytes

Folding helps when output is noise. Some output is data the agent must compute over. For that, Context Mode adds two tools:

- `context-mode-run-code` runs JavaScript in a sandboxed isolate, for public pages and APIs.
- `context-mode-run-local` turns into your agent's own shell call, for local files.

The model writes a short program, the program reads the data, and only what it returns enters the conversation. We call this Code Mode.

One hand-measured example (one query on 2026-09-29, not a benchmark figure). Question: how many versions of react are on npm?

- The npm registry document for react was 7,011,585 bytes, with 2,959 versions.
- Claude Code's fetch tool passes the first 100,000 characters of a page to a helper model: about 1.4% of that document.
- A 10-line script read the whole document and returned 407 bytes: the version count, the dist-tags, and the first and latest stable release with their dates.

The pattern is public: Anthropic's post on code execution with MCP and Cloudflare's Code Mode post both describe it. What we add is running it inside the agent you already use, with [Protect](https://contextmode.ai/protect) checks on every host the script calls and a full archive of the output.

## Proof: paired benchmarks in dollars

Bytes are not dollars. The bill depends on cache reads, cache writes and how many turns the agent takes. So we run paired tests: the same task with Claude Code going direct to the model and through Context Mode, back to back, on one API key.

- The latest run was on 2026-12-12 to 2026-12-14, with Claude Code 2.1.331.
- Direct cost is Claude Code's own result. Context Mode cost is the gateway's ledger, with its own extra calls.
- Every pair, with its dollars and check, is in the [evidence](https://contextmode.ai/evidence/claude-code-2026-12-13).

These are the tasks where Claude Code cost less through Context Mode in every pair:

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

The saving belongs to all of Context Mode, not one feature: no run isolates folding or Code Mode. The pairs behind each row are in the [evidence](https://contextmode.ai/evidence/claude-code-2026-12-13).

## How to try it

```
npx @context-mode/cli          # sign in and connect Claude Code, then restart it
git clone https://github.com/expressjs/express.git && cd express && npm install
claude
```

Ask: "Run the full test suite and tell me if anything fails." `npm test` prints about 70 KB here, one line per test. In our runs (2026-10-04, Claude Haiku 4.5, three runs on new test accounts), the agent reported 1261 passing tests and the status line said `kept 71 KB out`. Your numbers will differ: a second run said 65 KB, and a run where the agent grepped the log first said 5 KB.

- Setup: [Quick start](https://contextmode.ai/docs/quick-start).
- Every filter and rule: [How saving works](https://contextmode.ai/docs/how-saving-works) and [Context saving](https://contextmode.ai/context-saving).
- Scripts over data: [Code Mode](https://contextmode.ai/code-mode).
- Full tables and method: [Benchmarks](https://contextmode.ai/docs/benchmarks).
- Plans: [Plans and limits](https://contextmode.ai/docs/plans-and-limits). Free gives 1,000 requests once, with every feature. Your own Anthropic or OpenAI account pays the model, and we add no fee on tokens.

To leave, remove `ANTHROPIC_BASE_URL` from `~/.claude/settings.json`.

[Get started free](https://console.contextmode.ai/login) [All posts](https://contextmode.ai/blog)
