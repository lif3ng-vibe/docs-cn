Use case · Code Mode

# My agent opened a 7 MB JSON file and ran out of room. *Now a script reads it. The model reads the answer.*

With Code Mode, your agent writes a short script, the script reads the whole file, and only what it prints or returns reaches the model. One question about a 7 MB JSON file came back as 407 bytes.

[Get started free](https://console.contextmode.ai/login) [Read the docs](https://contextmode.ai/docs/how-saving-works#code-mode)

How many versions of react are on npm?

Fetch tool Shell script Code Mode The bill

Fetch tool: a helper model reads the start of the file.

The file **7,011,585 B** A helper model sees **100,000 chars**

A helper model reads

- The first 1.4% of the file

Never read

- The other 98.6%

The answer needs the whole file. The agent sees the start.

Shell script: the agent downloads the file and runs its own script.

```
// the agent writes its own download and script
$ curl -s https://registry.npmjs.org/react -o react.json
$ node count.js
// each command and its output stay in the thread
```

Every later call sends them again.

Code Mode: Context Mode runs the script and keeps only its answer.

The script reads **7,011,585 B** The model reads **407 B**

Sent to the model

- The version count (2,959), the first and latest stable release, and their dates

Never sent

- The 7 MB file itself

[Facts from big public documents · Claude Code, Claude Haiku 5.5 *22.7% lower* 15 paired runs, 2026-12-12 to 2026-12-14](https://contextmode.ai/evidence/claude-code-2026-12-13/facts-from-big-public-documents-haiku)

The bill: data analysis, cost per task.

Claude Haiku 5.5, direct **100%** Claude Haiku 5.5, Context Mode **22.7% lower**

[Facts from big public documents · Claude Code, Claude Haiku 5.5 *22.7% lower* 15 paired runs, 2026-12-12 to 2026-12-14](https://contextmode.ai/evidence/claude-code-2026-12-13/facts-from-big-public-documents-haiku)

Drawn to scale. Claude Code, 15 paired runs, 2026-12-12 to 2026-12-14.

The problem

## The answer is in the file. *The file does not fit.*

**The fetch tool sees the start**

It hands the first 100,000 characters to a helper model: about 1.4% of the 7,011,585-byte `react` registry document.

**A shell script fills the thread**

If the agent writes its own download and script, every command and its output stay in the conversation.

**You pay again on each turn**

Text in the conversation goes back to the model on every later call of the session.

How it works

## The script reads the file. *The model reads the answer.*

1. 01 **The agent writes a script** For example: count the versions in the `react` registry document.
2. 02 **Context Mode runs it** Public pages and APIs run in a sandbox. Files on your machine run as your agent's own shell call.
3. 03 **Only the result comes back** The script read 7,011,585 bytes. The model read 407: the version count (2,959), the first and latest stable release, and their dates.

**1 · Your agent**

asks about a 7 MB file and writes a short script.

**2 · Context Mode**

runs the script, which reads all 7,011,585 bytes. It keeps only what the script prints or returns, and checks hosts if Protect is on.

**3 · The model**

reads the 407-byte answer.

The file never enters the conversation. The model reads only what the script prints or returns.

Proof

## Data analysis, run twice. *Lower cost, same answers.*

**22.7% lower** Facts from big public documents: [Claude Code, Claude Haiku 5.5, 15 paired runs, 2026-12-12 to 2026-12-14](https://contextmode.ai/evidence/claude-code-2026-12-13/facts-from-big-public-documents-haiku)

**407 bytes** reached the model from a 7,011,585-byte file: one measured query, not a benchmark figure

| Long-Context Data Analysis | Lower with Context Mode, correct answers |
| --- | --- |
| Claude Code, Claude Haiku 5.5 | [22.7%](https://contextmode.ai/evidence/claude-code-2026-12-13/facts-from-big-public-documents-haiku) · 15 paired runs, 2026-12-12 to 2026-12-14, all passed |

Paired runs of Claude Code on 2026-12-12 to 2026-12-14: questions about big public documents. Every pair is in the [evidence](https://contextmode.ai/evidence/claude-code-2026-12-13/facts-from-big-public-documents-haiku). [Method and sources →](https://contextmode.ai/docs/benchmarks)

Products used

## What this *uses.*

**[Code Mode](https://contextmode.ai/code-mode)**

The agent writes a script; only its result enters the conversation.

**[How saving works](https://contextmode.ai/docs/how-saving-works)**

The two tools, the before and after, and why it is safe.

**[Benchmarks](https://contextmode.ai/docs/benchmarks)**

The paired runs, with their data and pre-registration.

**Related**

[Context Saving](https://contextmode.ai/context-saving) · [Cut agent spend](https://contextmode.ai/solutions/cut-agent-spend) · [For developers](https://contextmode.ai/solutions/developers)

## Ask about the whole file. *Send the model only the answer.*

*npx @context-mode/cli* connects your agents. 10,000 requests free, no card.

[Get started free →](https://console.contextmode.ai/login) [Read the docs →](https://contextmode.ai/docs/how-saving-works#code-mode)
