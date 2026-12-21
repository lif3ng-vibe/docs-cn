Context Saving

# Pay for the failing test, *not the 599 that passed.*

Context Saving folds long tool output before the model reads it. Errors stay in full. The rest is archived, one lookup away.

[Get started free](https://console.contextmode.ai/login) [Read the docs](https://contextmode.ai/docs/how-saving-works)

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

How it works

## 17 KB printed. *1.2 KB read.*

1. 01 **Your agent runs a command** Tests, builds, logs, big JSON.
2. 02 **Context Mode folds the output** Errors and summaries stay as printed.
3. 03 **The model reads less** And can read the full output back by id.

Proof

## The same task, run twice. *Cost per task.*

Fix a red test in a Ruby project

Direct Context Mode

[32.2% lower](https://contextmode.ai/evidence/claude-code-2026-12-13/fix-a-red-test-in-a-ruby-project-opus)

Questions about a week of server logs

Direct Context Mode

[21.9% lower](https://contextmode.ai/evidence/claude-code-2026-12-13/questions-about-a-week-of-server-logs-haiku)

Fix five failing areas of one repo

Direct Context Mode

[10.3% lower](https://contextmode.ai/evidence/claude-code-2026-12-13/fix-five-failing-areas-of-one-repo-haiku)

Paired runs of Claude Code at API list price, on 2026-12-12 to 2026-12-14: Claude Opus 5.5, 2 paired runs for the Ruby test; Claude Haiku 5.5, cheaper in 8 of 9 paired runs and cheaper in 8 of 9 paired runs for the others. Each figure links its pairs. [What each task is →](https://contextmode.ai/benchmarks/platforms)

Features

## Folded the first time the model sees it.

**15 test runners**

Failures stay, passing tests become one line.

**JSON**

Every key stays. Long arrays keep 3 items and the last.

**Builds and logs**

Your stack frames stay; library frames fold.

**Cache-safe**

A result changes once, so later requests reuse the cache.

Use cases: [Failing test output](https://contextmode.ai/use-cases/failing-test-output) · [Keep the prompt cache warm](https://contextmode.ai/use-cases/prompt-cache)

## Try it on your *next test run.*

*npx @context-mode/cli* connects your agents. 10,000 requests free, no card.

[Get started free →](https://console.contextmode.ai/login) [Read the docs →](https://contextmode.ai/docs/how-saving-works)
