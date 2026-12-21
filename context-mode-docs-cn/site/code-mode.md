Code Mode

# Analyze a 7 MB file. *Pay for 407 bytes.*

Your agent writes a short script. Context Mode runs it, and only what it prints reaches the model.

[Get started free](https://console.contextmode.ai/login) [Read the docs](https://contextmode.ai/docs/how-saving-works#code-mode)

Try it

Direct Context Mode

Question: how many versions of react are on npm?

The file **7,011,585 B** The model sees **100,000 chars**

Sent to the model

- The first 1.4% of the file

Never read

- The other 98.6%

[Facts from big public documents · Claude Code, Claude Haiku 5.5 *22.7% lower* 15 paired runs, 2026-12-12 to 2026-12-14](https://contextmode.ai/evidence/claude-code-2026-12-13/facts-from-big-public-documents-haiku)

Question: how many versions of react are on npm?

The script reads **7,011,585 B** The model reads **407 B**

Sent to the model

- The answer: 2,959 versions, the latest stable one, and their dates

Never sent

- The 7 MB file itself

[Facts from big public documents · Claude Code, Claude Haiku 5.5 *22.7% lower* 15 paired runs, 2026-12-12 to 2026-12-14](https://contextmode.ai/evidence/claude-code-2026-12-13/facts-from-big-public-documents-haiku)

How it works

## The script reads. *The model reads the answer.*

1. 01 **The agent writes a script** For example, count versions in a registry document.
2. 02 **Context Mode runs it** Public data in a sandbox, local files on your machine.
3. 03 **Only the result comes back** The script read 7,011,585 bytes. The model read 407.

Proof

## Data analysis, run twice. *Cost per task.*

Facts from big public documents

Direct Context Mode

[22.7% lower](https://contextmode.ai/evidence/claude-code-2026-12-13/facts-from-big-public-documents-haiku)

Paired runs of Claude Code at API list price: Claude Code, Claude Haiku 5.5, 15 paired runs, 2026-12-12 to 2026-12-14. Context Mode ran the scripts in its sandbox. Claude Code made no tool call of its own. [Evidence →](https://contextmode.ai/evidence/claude-code-2026-12-13/facts-from-big-public-documents-haiku)

Features

## Two places to run.

**Public data**

Web pages and APIs, read in a sandbox that reaches only the sites you allow.

**Your files**

Files on your machine, read by your agent with its own permissions.

**Checked by Protect**

Every host a script calls meets your rules.

Use cases: [Analyze large files](https://contextmode.ai/use-cases/analyze-large-files)

## Keep raw data *out of the prompt.*

*npx @context-mode/cli* connects your agents. 10,000 requests free, no card.

[Get started free →](https://console.contextmode.ai/login) [Read the docs →](https://contextmode.ai/docs/how-saving-works#code-mode)
