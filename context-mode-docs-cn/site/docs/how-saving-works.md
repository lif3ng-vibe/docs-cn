# Why coding agents use so many tokens and how to cut them

A coding agent pays for every byte a tool prints, again on each later turn, and for its tool schemas on every request. Context Mode folds tool output the first time it passes, keeps it the same on later turns so the cache keeps reading it, and archives the full output.

## Key facts

What it is

The part of Context Mode that decides what each request carries: it folds tool output, runs data work as code, trims tool schemas and places cache marks.

Who it is for

Developers whose agents run tests, builds and installs, read long logs and large files, or start many subagents.

Clients

Claude Code, Claude Desktop, Codex, Codex Desktop, T3 Code, OpenCode and Pi. Tool-schema trimming runs on every request. The measured numbers are from Claude Code.

Measured result

Paired runs of Claude Code on 2026-12-12 to 2026-12-14: the tasks that cost less through Context Mode in every pair, each with its pairs. [Evaluation](#evaluation).

Limits

A short question with few tool calls and little output leaves little to save. Codex cost is measured per request; no Codex A/B yet.

[Console Overview page: money saved, AI spend, prompt-cache discount and cost per request for 30 days, with a bar chart of money per day.](https://contextmode.ai/console/overview-full.webp)

Overview shows the money saved, the AI spend and the prompt-cache discount for each day, with the cost per request.

[Console Analytics page: saved dollars, tokens kept out and requests counted, with a chart of the saving over time split by cause.](https://contextmode.ai/console/analytics-full.webp)

Analytics shows the saving over time, split by source: unused tools hidden, large outputs kept out, old results archived and context trimmed.

## Summary

Context Saving is the part of the Context Mode gateway that decides what each request to the model carries. It shortens tool output the first time the output passes, runs data work as code so only the answer enters the prompt, and places cache marks so repeated text is read from the provider's cache. The tasks where Claude Code cost less through it, each with its pairs, are under [Evaluation](#evaluation).

[Facts from big public documents · Claude Haiku 5.5 22.7% lower cost through Context Mode. Claude Code, 15 paired runs, 2026-12-12 to 2026-12-14.](https://contextmode.ai/evidence/claude-code-2026-12-13/facts-from-big-public-documents-haiku) [Questions about a week of server logs · Claude Haiku 5.5 21.9% lower cost through Context Mode. Claude Code, cheaper in 8 of 9 paired runs, 2026-12-13 to 2026-12-14.](https://contextmode.ai/evidence/claude-code-2026-12-13/questions-about-a-week-of-server-logs-haiku) [Fix five failing areas of one repo · Claude Haiku 5.5 10.3% lower cost through Context Mode. Claude Code, cheaper in 8 of 9 paired runs, 2026-12-12 to 2026-12-14.](https://contextmode.ai/evidence/claude-code-2026-12-13/fix-five-failing-areas-of-one-repo-haiku) [Fix a red test in a Ruby project · Claude Opus 5.5 32.2% lower cost through Context Mode. Claude Code, 2 paired runs, 2026-12-13.](https://contextmode.ai/evidence/claude-code-2026-12-13/fix-a-red-test-in-a-ruby-project-opus)

Paired runs, Claude Code 2.1.331, 2026-12-12 to 2026-12-14, one API key for both arms. Direct cost is Claude Code's own result; Context Mode cost is the gateway's ledger, its own model calls included (see [Cost basis](#cost-basis)). Codex cost is measured per request; no Codex A/B yet. Full tables: [Evaluation](#evaluation) and [Benchmarks](https://contextmode.ai/docs/benchmarks).

## Why coding agents use so many tokens

A coding agent sends the whole conversation to the model on every call. Four things decide the cost.

- **Tool output stays.** A test run, a log or a JSON file the agent reads enters the conversation and is sent again on every later call of the session. Claude Code saves Bash output over 30,000 characters to a file and shows a preview. Output under that line enters the prompt whole.
- **Re-reads.** The agent often reads the same thing twice. For WebFetch, Claude Code hands each fetched page to a small helper call with no cache mark, so each read of the page is charged as fresh input.
- **Cache rewrites.** The provider caches the start of the prompt. If a tool changes text inside that cached part, the next call writes it to cache again.
- **Start cost.** Tool schemas and the system prompt sit at the start of every request, and each new session writes part of that start to cache again.

Cache prices set the rules. Anthropic list prices per million tokens:

| Model | Input | Cache write, 1 hour | Cache read | Output |
| --- | --- | --- | --- | --- |
| Claude Opus 5.5 | $4 | $8 | $0.20 | $20 |
| Claude Haiku 4.5 | $1 | $2 | $0.10 | $5 |

A cached token read back costs a twentieth of a fresh one on Opus 5.5 and a tenth on Haiku 4.5. A token written to cache costs 1.25 times a fresh one with a 5-minute mark ($1.25 on Haiku 4.5), and twice with a 1-hour mark. So a saving that rewrites cached text can cost more than it saves. Every mechanism below is built around that fact.

## How it works

The gateway sits on the request path between your agent and the model API. It acts at three points. It does not change your files or your agent's settings. It does change what each request carries: it adds its own tools and a short context block, shortens tool schemas and tool output, and can answer a shell call itself. Each change is listed in [Every change to a request](#request-changes).

Point 1 runs on every request. Point 2 runs when the model asks for a tool call. Point 3 runs when a tool result comes back, before the model reads it.

Each mechanism below has its public name, what it does, what it never does, and the published result where its work shows. Every result ran with all mechanisms on, so no result isolates one mechanism.

### Every change to a request

| Change | When |
| --- | --- |
| Adds its own tools: run-code, run-local, search, recall and the full-schema lookup, among others. | Every request. |
| Adds a short fixed block at the head of the first message: your stated preferences, your output style and your skill list. | Every request. Fixed for a conversation, so it is read from cache. |
| Adds memory from your other sessions. | A conversation's first request, a subagent's task, or the first request after the client replaces the conversation with a summary. |
| Cuts tool descriptions of 1,500 bytes or more at a sentence end at or before 420 characters. | Every request, Claude Code. |
| Adds one sentence to the shell tool's description, asking the model to report how many bytes a script read but did not print. | Every request. |
| Defers the search, file-pattern, web fetch, web search and notebook-read tools, or leaves them out. | Deferred for clients that load tools on demand; left out for clients that do not. |
| Moves text and cache marks in the system prompt and tool list, without changing a word. | Every request, Claude Code. |
| Shortens a tool result and archives the full text. | The first time the result passes. |
| Splits a WebFetch page from its question and gives the page a 5-minute cache mark. | WebFetch helper calls. |
| Runs helper calls on Claude Haiku 4.5. | Helper calls through a claude.ai login, as Claude Code does going direct. |
| Declines a shell call once and asks for run-local (steering). | A read-only command expected to print a lot. On by default. |
| Moves old history to the archive, with a pointer. | Very large threads, at fixed steps. |

### The first-sight rule

The gateway changes a tool result only the first time the result passes. The change is a pure function of the result's text, so every later request carries the same bytes and the provider reads them from cache. It rewrites cached text only at fixed steps on very long threads: at each step, one request writes the history to cache again, and other aged changes ride that same request. A message that carries signed model thinking is never changed, because the provider rejects a turn whose signed thinking was edited.

### Output folding

Shell output is mostly noise: passing tests, progress lines, repeats. The gateway runs 15 filters, in a fixed order, on the results of shell and search tools (`Bash` and `Grep` in Claude Code, `exec` and `exec_command` in Codex, and `context-mode-run-local`).

- **Terminal cleanup.** Progress redraws show only their last frame. Colour codes are removed.
- **Folding.** Passing tests fold into one counted line. Install, runner and browser-test progress fold the same way.
- **Stack traces.** A run of two or more library frames (`node_modules`, the Python standard library and site packages, and similar) becomes one counted line. Your own frames and the error message stay.
- **Grouping.** Repeated lines are counted once. Search matches, build errors and file listings are grouped by file. Long `git log` output is grouped and counted.
- **JSON.** A result that is one JSON document over 8,192 characters keeps every object key. Each array over 20 items keeps its first 3 items and its last 1, whatever they hold, and a line counts the rest.
- **run-local print budget.** `context-mode-run-local` output over 16 KB keeps its first 6 KB and last 2 KB, whole lines only, and a line that counts the rest.

Test and build filters keep failing tests, error lines and summary lines as printed. A line no filter recognises stays as printed. The JSON filter and the run-local print budget cut by position, not by content, and stack traces lose library frames; the label counts what each filter removed, and the archive keeps all of it. Results under 1,024 characters pass through, and a fold is kept only if it saves at least 768 characters and 10% of the result. `Read` results and tool-server (MCP) results never go through folding. The shortened result ends with a label in this form (from the 600-test fixture below):

```
… 599 passing tests folded (<n> lines)
[context-mode compact — 599 passing tests folded — full output: context-mode-search {"docid":"context-mode-toolcap-<hash>-<length>"} (<length> B archived; every other line is as printed; do NOT re-run the command)]
```

npm test output, 600 tests, 1 failing

17.0 KB → 1.2 KB

The failing test, its assertion and the summary line stay as printed.

Ruby minitest -v, 401 tests, 1 failing

16.2 KB → 0.7 KB

Measured on the test fixtures of the folding A/B, Claude Haiku 4.5, 2026-09-26.

**Published results where its work shows:** tasks where Claude Code made fewer tool calls and read less tool output. Fix a red test in a Ruby project: [32.2% lower cost](https://contextmode.ai/evidence/claude-code-2026-12-13/fix-a-red-test-in-a-ruby-project-opus) (Claude Code, Claude Opus 5.5, 2 paired runs, 2026-12-13). Questions about a week of server logs: [21.9% lower cost](https://contextmode.ai/evidence/claude-code-2026-12-13/questions-about-a-week-of-server-logs-haiku) (Claude Code, Claude Haiku 5.5, cheaper in 8 of 9 paired runs, 2026-12-13 to 2026-12-14). Fix five failing areas of one repo: [10.3% lower cost](https://contextmode.ai/evidence/claude-code-2026-12-13/fix-five-failing-areas-of-one-repo-haiku) (Claude Code, Claude Haiku 5.5, cheaper in 8 of 9 paired runs, 2026-12-12 to 2026-12-14). See [Evaluation](#evaluation). Product page: [Context Saving](https://contextmode.ai/context-saving).

### The current-turn cap

A single result over 24,576 characters, such as a very large file read or tool-server payload, is archived whole. The model gets its first 4,096 characters, its last 2,048 characters and a label that says the middle was cut and names the archive id. Error results are never capped. Claude Code already saves Bash output over 30,000 characters to a file, so in practice this cap applies to file reads and tool-server results.

### Tool-schema slimming

Tool schemas sit at the start of every request. Each tool of 1,500 bytes or more keeps its name, its top-level parameters and its required list. Its description is cut at a sentence end at or before 420 characters, and a note tells the model how to get the rest. When the model needs the full definition, it calls `context-mode-tool-schema`, which answers from the schemas your agent sent on the same request. Tool order and cache marks are kept, and the slim form depends only on the tool list, so it is the same bytes on every turn.

On Codex the same rule covers the tools Codex declares, in both of the forms it sends them. Each tool keeps its name, its type and its group. A parameter keeps its type, its allowed values and its required list; only its notes are cut. For Codex's `exec` tool, its grammar, its rules and each tool signature it lists stay the same; only the longer notes and the comments in those signatures are cut. Strict tools and Codex's built-in tools are not changed. `context-mode-tool-schema` answers with the tool Codex sent, also by group, for example `collaboration.spawn_agent`.

Tools that return bulk (`Grep`, `Glob`, `WebFetch`, `WebSearch`, `NotebookRead`) are deferred for clients that load tools on demand, and left out for clients that do not. `Read` is never deferred or left out. This runs for Claude Code. It does not run for Codex yet.

### Start-cost placement

Five transforms move text and cache marks so that a new session reads the start of its prompt from cache instead of writing it again. They never add, remove or reword text.

- **System split.** Claude Code joins the fixed and the per-session parts of its system prompt into one block. The gateway cuts it at the first per-session heading, so the fixed part gets its own cache mark.
- **Lists move to their tools.** The client's skill list and agent-type list move, byte for byte, into the descriptions of the tools they describe, which sit in the cached start.
- **Lists last.** The tools that carry a list move to the end of the tool array, so a changed list does not break the cache for the other tools.
- **Trailing marks.** A cache mark on a trailing system message moves to the message before it, so the conversation before it is read back.
- **Head pin.** The gateway's own block at the start of the prompt is fixed for a conversation and renewed only after 65 minutes idle, so a deploy of the gateway does not change it.

The provider accepts at most 4 cache marks (3 on some requests). The gateway never removes a mark your client set, and it adds its own only while a slot is free. If the provider still refuses the mark count, the request is retried once with no gateway marks. Transforms 1 to 4 are for Claude Code; OpenAI's cache has no marks.

**Where its work shows:** on the first request of a session no tool output exists yet, so any saving there is the work of start-cost placement and schema slimming.

### The page cache

A WebFetch helper call sends the whole page with no cache mark, so a second question about the same page pays for the page again. The gateway splits that text into the page and the question, and marks the page for a 5-minute cache. Joined, the two parts are the client's text, byte for byte. The next read of that page within 5 minutes is a cache read. The first read writes the page to cache at the 5-minute price, 1.25 times a fresh read.

### Memory and the fixed head block

A short fixed block starts every request: your stated preferences, your output style and your skill list. It is decided on a conversation's first request and kept byte for byte (see Head pin above), so later requests read it from cache. Other memory, such as facts and past sessions found by search, is added only on a conversation's first request, a subagent's task, or the first request after the client replaces the conversation with a summary. Later turns carry none of it, so they keep reading from cache. The model can still ask for memory with `context-mode-recall` or `context-mode-search`. See [Memory](https://contextmode.ai/docs/memory).

### Long sessions

- **Long inputs.** On any request, a long shell command or script (512 characters or more, in a tool call of 2,048 characters or more) becomes a pointer with its first and last 5 lines, the first time it passes. File edits and the file text they carry are never touched.
- **Old results move to the archive.** Past about 750,000 tokens, old tool results of 2,048 characters or more become a one-line pointer with a short summary. In the same pass, a repeated identical error becomes one line that names the first copy and the attempt count; the newest error of each tool stays whole. The boundary moves only at fixed steps, so the cache holds between steps.
- **Whole old messages.** Past about 800,000 tokens, or when a thread passes the model's own window, whole old messages, older user turns included, move to the archive with a pointer. Without this, the provider refuses the request. The first user turn always stays.
- **Pre-heal.** When the provider refuses a thread as too long, the gateway reads the limit off the refusal, cuts at a fixed boundary and keeps that plan for the thread. The next request is cut before it is sent, so it goes through on the first try and the kept part still reads from cache. On a stated 1M-token window, the plan is written from 60% of the window, before any refusal.
- **Classifier fit.** Claude Code's auto-mode safety check sends the whole transcript in one call and can pass the window. The gateway fits it by moving the oldest tool outputs to the archive first, then tool calls, then agent text. It never removes user text or the newest entries. A call that fits is sent unchanged.

### Steering

Steering is on by default. Before a read-only shell command runs, the gateway looks at the output size that command family printed before. It steers only when the expected saving is more than twice the cost of one extra model call. It then declines the call once, with a short answer that starts `context-mode: not run.`, and asks the agent to use `context-mode-run-local` and print only what it needs. The same command sent again goes through, so a model that needs the whole output gets it.

### The archive and read-back

Before any output is shortened, the full text goes to your archive under an id. For tool output the id starts with `context-mode-toolcap-`. The short version names the id. The agent calls `context-mode-search` with that id, and an offset for later pages, and reads the text back. Secrets and e-mail addresses are masked before storage. See [Search](https://contextmode.ai/docs/search).

### Parity with going direct

Two mechanisms do not save against going direct. They keep a request through Context Mode as cheap as the same request sent direct.

- **Helper model.** Claude Code makes small helper calls: WebFetch page reads, titles, summaries. Going direct, or with an Anthropic API key, it runs them on Claude Haiku 4.5. Through any custom base URL with a claude.ai login, Claude Code 2.1.283 runs them on the main model. The gateway recognises a helper by its exact shape and runs it on Haiku 4.5, as Claude Code does going direct. It never reroutes a call that carries a conversation.
- **Side calls.** A helper call with no tools gets no memory, skills or style block. A real conversation is never treated as a side call.

### Where you see the saving

- **Terminal.** A banner line that starts with `context-mode ·` gives the tokens the turn saved and the bytes it kept out. It shows in Claude Code, Codex and Codex Desktop, in `opencode run` and in `pi -p`.
- **Console.** The Live page at [console.contextmode.ai](https://console.contextmode.ai) shows running sessions and the saving per minute.

The console's ledger prices each request twice: at list price for the usage the provider returned, and for what Claude Code going direct would have sent, counted with the provider's own token counter. The saving is the difference between the two. A request gets a dollar figure only when its count is within 5% of the provider's prompt count.

Try it

Try it

Test-Driven Debugging Large Tool-Output Handling A red test in Ruby

Your agent runs 600 tests. 1 fails.

Printed **17.0 KB** Sent to the model **1.2 KB**

Sent to the model

- The failing test and its error
- The summary line
- One line for the 599 that passed

Kept in your archive

- All 600 results, word for word

Your agent reads an API response with 800 orders.

Printed **800 orders** Sent to the model **4 orders**

Sent to the model

- Every field name
- The first 3 orders and the last
- A line that counts the rest

Kept in your archive

- The other 796 orders

A Ruby project with a long test run and one red test. The agent finds the bug and makes the whole run pass.

Direct **100%** Context Mode **32.2% lower**

[Fix a red test in a Ruby project · Claude Code, Claude Opus 5.5 *32.2% lower* 2 paired runs, 2026-12-13](https://contextmode.ai/evidence/claude-code-2026-12-13/fix-a-red-test-in-a-ruby-project-opus)

## Code Mode, in depth

Code Mode gives the model two tools.The free plugin follows the same principle on your machine: its sandbox runs the script and the chat gets only what it prints. [See it on four jobs →](https://contextmode.ai/docs/engine/sandbox#code-mode) The model writes a short program, the program reads the data, and only what the program returns enters the conversation.

context-mode-run-code JavaScript in a Cloudflare Worker isolate, run by the gateway. Your agent never sees the call, so its permission rules and hooks do not apply to it. Egress is allow-listed, and every host the program calls is checked against your [Protect](https://contextmode.ai/docs/protect) rules when Protect is on. For public web pages and APIs.

context-mode-run-local The gateway turns the call into your agent's own shell call: `Bash` in Claude Code, `exec` in Codex. The program runs on your machine, as a normal shell command. What it prints goes through the gateway to the model, and long output is archived. For local files and localhost.

### Before and after

The Data Analysis benchmark asks about the npm registry documents for `react` and `express`. Below is one question, measured by hand with the script under it on 2026-09-29 (UTC). It is one query, not a benchmark figure.

What the fetch tool passes on

100,000 characters

Claude Code's fetch tool hands the first 100,000 characters of a page to a helper model: about 1.4% of the 7,011,585-byte `react` document (2,959 versions). Sizes change as new versions ship.

What the script returns

407 bytes

The version count, the dist-tags, and the first and latest stable release with their dates, computed over the whole document.

```
// Node 18 or later, or context-mode-run-code. Prints the bytes in, the bytes out and the answer.
const r = await fetch("https://registry.npmjs.org/react");
const t = await r.text(), d = JSON.parse(t);
const stable = Object.keys(d.versions).filter((v) => !v.includes("-"))
  .sort((a, b) => new Date(d.time[a]) - new Date(d.time[b]));
const latest = d["dist-tags"].latest;
const out = JSON.stringify({ versions: Object.keys(d.versions).length, dist_tags: d["dist-tags"],
  first_stable: { version: stable[0], date: d.time[stable[0]] },
  latest_stable: { version: latest, date: d.time[latest] } });
const bytes = (x) => new TextEncoder().encode(x).length;
console.log(bytes(t), "bytes in,", bytes(out), "bytes out");
console.log(out);
```

Without Code Mode, the agent has two choices. It can read the page through its fetch tool, which sees only the first part of the document. Or it can write its own download and script in the shell, where every command and its output stay in the conversation. With Code Mode, the program reads the whole document outside the conversation and returns only the answer.

### How the model decides

The gateway adds the two tools to each request. Each tool description says when to use it and when not: run-code for a public page or API that has to be fetched and parsed, or for work that can be computed instead of read; run-local for files on your machine and localhost. Nothing forces the tool, with one exception: when steering expects a large output, it declines the shell call once and asks for run-local (see [Steering](#steering)). Otherwise the model picks the tool when the task fits, the same way it picks any other tool.

### Why it is safe

- **Sandboxed.** run-code runs in an isolate with no access to your machine. Egress is allow-listed, and each network call is checked against Protect before it leaves when Protect is on.
- **Outside your agent's rules.** The gateway runs run-code itself, so the permission rules and hooks of your app never see that call. Protect is the only rule set that checks it.
- **Your rules apply to run-local.** run-local becomes your agent's own shell call, so your agent's permission rules and hooks apply to it as to any other shell command.
- **Only the return value enters.** A return value over 60,000 characters is archived in full; the model gets its first 30,000 and last 20,000 characters and the archive id. Printed run-local output over 16 KB keeps its first 6 KB and last 2 KB, whole lines only, and a line that counts the rest.
- **Nothing is dropped.** The full output is archived before the view is shortened, and `context-mode-search` reads it back by id.

### Measured value

All Context Saving mechanisms were on in these runs. This is the task where Code Mode does most of the work.

| Facts from big public documents | Lower cost | Paired runs |
| --- | --- | --- |
| Claude Code, Claude Haiku 5.5, 2026-12-12 to 2026-12-14 | **[22.7%](https://contextmode.ai/evidence/claude-code-2026-12-13/facts-from-big-public-documents-haiku)** | 15 |

**Business value.** You want facts from big public documents: how many versions a popular package has, when it first came out, which months were busiest. Then you ask follow-up questions in the same chat and get a short summary. With Claude Code on Claude Haiku 5.5, that task cost [22.7% less](https://contextmode.ai/evidence/claude-code-2026-12-13/facts-from-big-public-documents-haiku) through Context Mode than direct (15 paired runs, 2026-12-12 to 2026-12-14). Context Mode ran the scripts in its sandbox. Claude Code made no tool call of its own. The Context Mode figures include the extra model calls the gateway makes when it answers run-code on its side.

**Where it pays most.** Code Mode pays most where a model would otherwise read the data into its prompt.

The pattern is public. Anthropic's engineering post on code execution with MCP and Cloudflare's Code Mode post both describe a model writing code against its tools and reading back only the result. Context Mode runs it on the request path of the agents your team already uses, with Protect checks and a full archive. Product page: [Code Mode](https://contextmode.ai/code-mode).

## Try it in 5 minutes

You run a big test suite and ask one question about it. The agent gets the answer. The full test log stays out of the conversation.

### Setup

```
npx @context-mode/cli      # sign in and connect Claude Code, then restart Claude Code
git clone https://github.com/expressjs/express.git && cd express && npm install
claude
```

### Prompt

```
Run the full test suite and tell me if anything fails.
```

### What you will see

```
All tests pass — 1261 tests total.

⏺ context-mode · context 67 KB lighter than your raw transcript · kept 71 KB out of what the model read
```

- **The answer.** `npm test` prints one line per test, about 70 KB. The count matches the last line mocha prints.
- **kept 71 KB out.** The gateway kept the full log out of what the model read and gave it the part it needed. If the agent asks for an exact line later, the full log is still there to look up.
- **Your numbers will differ.** In a second run the line said `kept 65 KB out`. When the agent filters the log itself first (for example with `grep`), there is less to keep out: in a run with two failing tests the line said `kept 5 KB out`, and the agent still named both tests and the cause.
- **In the console.** The Value page shows what was kept out, turn by turn.

We ran this on 2026-10-04 in real Claude Code sessions (`claude -p` 2.1.283, Claude Haiku 4.5) through the gateway, each on a new test account. Three runs. All three gave the right test count, or the right failing tests.

**Why it matters.** Test runs, builds and logs are the biggest things an agent reads in a day. The model gets the answer, and the context stays small for the rest of the session.

## Compared with other approaches

Each approach below solves part of the problem. The table says what each one does and does not do, as we understand it.

| Approach | What it does | What it does not do |
| --- | --- | --- |
| **Truncation and preview in the client** | Cuts a large output or saves it to a file and shows a preview. | Output under the cut line enters whole and stays for the session. What was cut is not in the conversation, and the preview does not say which lines matter. |
| **Summarising old turns** | Replaces a long conversation with a written summary to free room. | The summary is lossy: exact output, ids and numbers can go. The next request writes the new start to cache again. |
| **RAG and indexing** | Stores documents and returns the passages that match a query. | It does not shrink tool output that is already in the conversation. The model still needs the right query, and a passage is not a computed answer. |
| **Output filters on your machine** | Shell wrappers or hooks shorten command output before the agent sees it. | They run per machine and per client. Unless they keep a copy, what they cut is gone. They cannot move cache marks or fit requests to the window. |
| **Provider prompt caching alone** | Reads a repeated prompt start at a lower price. | It does not make the prompt smaller. It only pays when the cached text stays the same, so any edit of earlier text is a new cache write. |
| **Context Mode** | Acts on the request itself: first-sight folding with a full archive, code runs that return only the answer, cache-mark placement, and window fitting. | It does not edit your files or your agent's settings. It rewrites cached text only at fixed steps on very long threads, one request per step. |

## Evaluation

### Method

- **Same task, two arms.** Each pair ran one task with Claude Code direct to the Anthropic API and through Context Mode, back to back, with the same binary, model, prompt and files. The arm order alternates.
- **The real client.** Claude Code 2.1.331 in both arms.
- **One key.** One Anthropic API key paid both arms of every pair: the same account and the same rate limits.
- **No cache carry-over.** Each pair has its own run id in the project's CLAUDE.md, the same in both arms and new for every pair.
- **The gateway.** The live gateway. The evidence names the gateway commit of each pair.
- **When.** 2026-12-12 to 2026-12-14.
- **The check.** Each task has a success check. A pair counts only when both arms passed. Sessions in the 5% holdout (no Context Mode change) are listed and left out.

### Results by task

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

These are the tasks where Claude Code cost less through Context Mode in at least 4 of every 5 counted pairs, and in total. The pairs behind each row: [the evidence](https://contextmode.ai/evidence/claude-code-2026-12-13).

### Cost basis: the client's own result direct, the gateway's ledger through Context Mode

Both arms are priced at API list price on one Anthropic API key.

- **Direct arm.** Claude Code's own cost result, the largest value per session, summed over the arm's sessions.
- **Context Mode arm.** The gateway's ledger for the arm's sessions, with the model calls the gateway made itself.

Through a gateway, Claude Code's own figure does not see the calls the gateway makes when it answers run-code or a fetch on its side, so we do not use it for the Context Mode arm. The ledger holds them.

Every pair in the evidence carries both dollar figures, so each sum can be recomputed.

## Safety and limits

### What it keeps

- **A full archive.** Text is archived before it is shortened, and read back by id. Secrets and e-mail addresses are masked before storage.
- **User text.** Compaction, the caps and the first level of long-session archiving never shorten or rewrite what you typed. When a thread passes the model's window, or about 800,000 tokens, whole old messages, older user turns included, move to the archive with a pointer, and your first turn stays in place.
- **Signed thinking.** A message that carries signed model thinking is never changed.
- **The cache.** Every change is made at first sight or at a fixed step, and it produces the same bytes on every later request.
- **Failures.** Test and build filters keep failing tests, error lines and summary lines as printed. The JSON filter and the run-local print budget cut by position, whatever the lines hold, and stack traces lose library frames; the archive keeps all of it. Error results are never capped.

### When the saving is small

- A short question with few tool calls and little output leaves little to save.
- A model that already filters its own data saves less from Code Mode.

### What it does not do

- It does not restore images. On threads past about 750,000 tokens, an old image is replaced by a note that it was removed.
- It does not edit your files or your agent's settings, and it does not resell tokens. Your provider bills you directly.
- We publish paired cost runs of Claude Code ([Benchmarks](https://contextmode.ai/docs/benchmarks)), on an Anthropic API key.
- The published results include every feature the benchmark build had on. Without them, the saving can differ.
- Some results depend on how a client builds its requests. A new client release can change them, so each evidence file names its client version.

## Reproduce the numbers

Every result on this page comes from the evidence on this site: [the Claude Code evidence](https://contextmode.ai/evidence/claude-code-2026-12-13) and [every pair as JSON Lines](https://contextmode.ai/evidence/claude-code-2026-12-13/pairs.jsonl). Each line is one pair with both arms' dollars, the check and the task. This script recomputes a row from the file:

```
import json, sys
rows = [json.loads(l) for l in open(sys.argv[1])]   # pairs.jsonl
c = [r for r in rows if r["task"] == sys.argv[2] and r["model"] == sys.argv[3] and r["counted"]]
D = sum(r["direct_usd"] for r in c)
G = sum(r["context_mode_usd"] for r in c)
print(sys.argv[2], len(c), "pairs:", round(100 * (D - G) / D, 1), "% lower,",
      sum(r["cheaper"] for r in c), "of", len(c), "cheaper")
```

Run on `pairs.jsonl P-W3 claude-haiku-5-5`, it prints 22.7% lower over 15 pairs. Your own saving depends on your mix of work; the [console](https://console.contextmode.ai) measures it from your traffic.

Compared with other tools: see the [landscape](https://contextmode.ai/docs/landscape#optimizers).

[Benchmarks →](https://contextmode.ai/docs/benchmarks) [Code Mode](https://contextmode.ai/code-mode) [Context Saving](https://contextmode.ai/context-saving)
