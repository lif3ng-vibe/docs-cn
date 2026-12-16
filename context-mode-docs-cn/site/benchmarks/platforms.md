# Claude Code benchmarks

The tasks where Claude Code cost less through Context Mode in at least 4 of every 5 paired runs, and in total, 2026-12-12 to 2026-12-14. Each pair ran the same task twice with Claude Code 2.1.331: direct to the Anthropic API, and through Context Mode, on one API key. Each row links its evidence: the pairs, the dollars and the method.

## Claude Code Claude Haiku 5.5 and Claude Opus 5.5

Direct Through Context Mode Cost per task

- Claude Code · Claude Haiku 5.5
- Look up a fact in a long web page Context Mode ran the scripts in its sandbox. Claude Code made no tool call of its own. cheaper in 8 of 10 paired runs, 2026-12-12 to 2026-12-14 79.3% lower [10 pairs ↗](https://contextmode.ai/evidence/claude-code-2026-12-13/look-up-a-fact-in-a-long-web-page-haiku)
- Facts from three spec pages Context Mode fetched the pages on its side. Claude Code made no tool call of its own. 6 paired runs, 2026-12-13 to 2026-12-14 77.5% lower [6 pairs ↗](https://contextmode.ai/evidence/claude-code-2026-12-13/facts-from-three-spec-pages-haiku)
- Facts from big public documents Context Mode ran the scripts in its sandbox. Claude Code made no tool call of its own. 15 paired runs, 2026-12-12 to 2026-12-14 22.7% lower [15 pairs ↗](https://contextmode.ai/evidence/claude-code-2026-12-13/facts-from-big-public-documents-haiku)
- Questions about a week of server logs Fewer tool round trips: Claude Code made fewer tool calls. cheaper in 8 of 9 paired runs, 2026-12-13 to 2026-12-14 21.9% lower [9 pairs ↗](https://contextmode.ai/evidence/claude-code-2026-12-13/questions-about-a-week-of-server-logs-haiku)
- Questions about a payments export Fewer tool round trips: Claude Code made fewer tool calls. 2 paired runs, 2026-12-13 12.8% lower [2 pairs ↗](https://contextmode.ai/evidence/claude-code-2026-12-13/questions-about-a-payments-export-haiku)
- Fix five failing areas of one repo Fewer tool round trips: Claude Code made fewer tool calls. cheaper in 8 of 9 paired runs, 2026-12-12 to 2026-12-14 10.3% lower [9 pairs ↗](https://contextmode.ai/evidence/claude-code-2026-12-13/fix-five-failing-areas-of-one-repo-haiku)
- Change a config file safely Fewer tool round trips: Claude Code made fewer tool calls and read less tool output. cheaper in 9 of 10 paired runs, 2026-12-12 to 2026-12-14 6.1% lower [10 pairs ↗](https://contextmode.ai/evidence/claude-code-2026-12-13/change-a-config-file-safely-haiku)
- Claude Code · Claude Opus 5.5
- Fix a red test in a Ruby project Fewer tool round trips: Claude Code made fewer tool calls and read less tool output. 2 paired runs, 2026-12-13 32.2% lower [2 pairs ↗](https://contextmode.ai/evidence/claude-code-2026-12-13/fix-a-red-test-in-a-ruby-project-opus)

How we picked these rows, and every task we ran, cheaper or not: [the evidence →](https://contextmode.ai/evidence/claude-code-2026-12-13)
