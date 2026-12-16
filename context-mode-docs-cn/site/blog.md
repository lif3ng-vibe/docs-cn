# Blog

How Context Mode is built, what changed, and what we measured. Also as an [Atom feed](https://contextmode.ai/blog/feed.xml).

December 12, 2026 Engineering 10 min read

## [workerd vs OpenOrange + Rivet, rerun on dedicated VMs](https://contextmode.ai/blog/workerd-vs-openorange-rivet-on-dedicated-vms)

workerd 1.20261210.1 against OpenOrange 1.0.9 with Rivet Engine 3.1.3 on dedicated Celesto xl VMs. The slow disk we hit, the RAM disk we gave both runtimes, and side-by-side latency, throughput, 1,000-tenant scale, kill -9 and rolling restart results.

December 4, 2026 Engineering 28 min read

## [Self-hosting Durable Objects: celld, workerd, Rivet, Cloudflare](https://contextmode.ai/blog/four-ways-to-self-host-durable-objects)

We ran one gateway on four platforms and measured quality, latency, throughput, scale, crashes, restarts, memory and air gap on a shared test machine. Updated December 8 with a rerun on the newest versions: the workerd #8275 fix and the Rivet restart fixes, measured. Tables with sample sizes and 95% ranges, the machine specs, the limits of the study, and a question for the celld, workerd and Rivet teams.

December 3, 2026 Security 5 min read

## [Your Mac can skip post-quantum SSH. Check it in one command.](https://contextmode.ai/blog/post-quantum-ssh-on-your-mac)

The 2 December post-quantum guidance, why macOS 26 skips post-quantum SSH key exchange, the check and the one-line fix in ~/.ssh/config, and our test that shows the line fails on OpenSSH older than 9.9.

November 2, 2026 Release 8 min read

## [Context Mode 2.0: what we rebuilt and what we learned](https://contextmode.ai/blog/context-mode-2-0)

Context Mode 2.0 is a free plugin that runs on your machine in 10 coding agents. What changed from the 1.x line and why, the numbers with their sources, eight lessons, and how to install it with your agent's own command.

October 28, 2026 Launch 7 min read

## [One gateway for 7 coding agents: Pi, OpenCode, T3 Code](https://contextmode.ai/blog/seven-coding-agents-one-gateway)

Context Mode now connects 7 apps: Claude Code, Claude Desktop, Codex, Codex Desktop, T3 Code, OpenCode and Pi. Install each app its makers' way, then run npx @context-mode/cli. One console, one memory store, plain per-app limits.

October 28, 2026 Launch 6 min read

## [Claude Desktop with Context Mode: memory, skills, saving](https://contextmode.ai/blog/claude-desktop-context-mode)

Claude Desktop has a third-party inference mode. Turn it on, run npx @context-mode/cli setup --agent claude-desktop, quit with Cmd+Q, and every request gets Saving, Memory, Skills, Instructions and Recall. What works and how to undo it.

October 28, 2026 Agents 7 min read

## [Codex Desktop (ChatGPT app) now runs with Context Mode](https://contextmode.ai/blog/codex-desktop-context-mode)

Codex Desktop, the Codex inside the ChatGPT app, reads ~/.codex/config.toml. One command writes it once for the app and the CLI, with a backup first and only its own lines changed. What you get and how to undo it.

October 28, 2026 Agents 8 min read

## [Pi coding agent with Context Mode: memory, skills, saving](https://contextmode.ai/blog/pi-coding-agent-context-mode)

Install Pi its own way, run one command, and every Pi request gets Saving, Memory, Skills, Instructions and Recall. What setup writes in models.json and which logins work.

October 29, 2026 Agents 6 min read

## [Connect OpenCode to Context Mode in one command](https://contextmode.ai/blog/opencode-context-mode)

OpenCode now runs through Context Mode. Install OpenCode its own way, add your Anthropic API key, run npx @context-mode/cli setup --agent opencode. What it changes, what you get, and the limits.

October 28, 2026 Launch 6 min read

## [T3 Code now runs through Context Mode](https://contextmode.ai/blog/t3-code-context-mode)

How to connect T3 Code to Context Mode. T3 Code runs the Claude Code and Codex you already have. Install T3 Code its own way, then run npx @context-mode/cli setup --agent t3code: both configs are set once each. What you get and what setup changes.

November 2, 2026 CI 5 min read

## [How Context Mode cuts the cost of AI agents in CI](https://contextmode.ai/blog/how-context-mode-cuts-ci-agent-cost)

A CI agent repeats the same job and re-sends the same prompt. The five levers that cut that cost, what no proxy can change, and the paired results with their 95% ranges.

November 2, 2026 CI 5 min read

## [Where the money goes in a CI agent run](https://contextmode.ai/blog/where-the-money-goes-in-a-ci-agent-run)

A direct CI run split by cause, the list prices behind it, and the cache write and read rule that decides whether removing tokens saves money.

November 2, 2026 CI 6 min read

## [What we learned measuring AI agents in CI](https://contextmode.ai/blog/what-we-learned-measuring-ai-agents-in-ci)

How we measure CI agent cost, what went wrong, and the rules we run by now. Each rule links the file that shows it.

November 2, 2026 CI 5 min read

## [tau3-banking: -39% agent cost, measured in the open](https://contextmode.ai/blog/tau3-banking-39-percent-agent-cost)

The tau3-banking result, how it was run, what is public, and how to rerun the analysis. Side by side with Induction's published numbers.

November 1, 2026 CI 8 min read

## [Headless CI: what we learned about cost per run](https://contextmode.ai/blog/coding-agent-in-ci-context-mode)

A coding agent in CI sends the same long prompt on every pull request. What we measured through the gateway, what we learned about CI cost, how it saves, and the two commands that turn it on, with the proof and a way to repeat it.

October 23, 2026 Engineering 8 min read

## [Worker exceeded memory limit: 18 days on Cloudflare Workers](https://contextmode.ai/blog/workers-memory-limit)

Your coding agent showed "API Error" because a Cloudflare Worker isolate ran out of memory. The causes (a 64-character slice that kept 25 MB alive, an unbounded queue, garbage made faster than GC frees it), the move to Rust and Wasm, our mistakes, and a checklist.

October 10, 2026 Engineering 7 min read

## [One night with Cloudflare's on-demand Workers profiling](https://contextmode.ai/blog/cloudflare-on-demand-profiling)

Logs could not explain why our busiest Durable Object queued for seconds. Cloudflare's on-demand profiling could. What the profiles showed, what we fixed in one night, the pitfalls, our mistakes, and our wish list.

October 9, 2026 Engineering 6 min read

## [Wrong skills, noisy memory, false resumes: the fixes behind them](https://contextmode.ai/blog/why-we-moved-decisions-to-clef)

Your agent loaded the wrong skill, got facts it did not need, or replayed yesterday's session after a "hi". We moved those choices to Cloudflare's Clef decision models, measured each move, and shipped three of four.

October 9, 2026 Skills 6 min read

## [The right skill on the right turn, or none at all](https://contextmode.ai/blog/the-right-skill-at-the-right-time)

Skills only help if the right one loads on the right turn and stays out when you are chatting. How Context Mode now makes that choice and what improved (4 of 10 to 10 of 10 on a small sample, p95 from 4,728 ms to 612 ms).

October 9, 2026 Memory 6 min read

## [Agent memory that knows when a fact changed](https://contextmode.ai/blog/memory-with-two-clocks)

Your agent forgets what you said yesterday, or remembers the old answer. Context Mode memory closes facts that changed, keeps them in the right worktree, and sends back fewer, more relevant facts: 41 tokens instead of 262 in an offline eval.

October 9, 2026 Recall 6 min read

## [All-day agent sessions without compaction: how Recall works](https://contextmode.ai/blog/recall-all-day-sessions-without-compaction)

A long agent session either compacts and forgets your morning, or resends the whole history on every request. Recall keeps every word in an exact archive: in a pre-registered A/B it never compacted and answered 9 of 10 early-detail questions against 4 of 10.

October 9, 2026 Saving 6 min read

## [Your agent pays for the same test log on every call](https://contextmode.ai/blog/where-your-agent-tokens-go)

A test log your agent read once is paid for again on every later call. Context Mode folds it on first sight and keeps every byte in your archive. Measured Claude Code figures are on Benchmarks, each with its pairs.

October 9, 2026 Saving 6 min read

## [Why 39% fewer tokens cost us 149.6% more, and what we changed](https://contextmode.ai/blog/token-optimization-beyond-caching)

Cutting tokens can raise your agent bill when it breaks the prompt cache. Here is how Context Mode trims tool schemas, holds the cached prefix still, and counts price tiers and Codex cost, with the numbers.

October 9, 2026 Protect 6 min read

## [Rules your coding agent cannot rename its way around](https://contextmode.ai/blog/protect-rules-for-coding-agents)

Guarding a coding agent by tool name misses argv shells, hidden substitutions and new agents' tools. Protect now reads a shell by the shape of its input, and an API key can no longer loosen your rules: 126 of 126 production checks pass.

October 9, 2026 Engineering 6 min read

## [How we prove Context Mode does not break your coding agent](https://contextmode.ai/blog/how-we-test-a-gateway-for-two-coding-agents)

Anything between your agent and the model must not break a turn or turn off a feature you pay for. Here is how we test Context Mode with both real clients, every account state, and every new model.

October 9, 2026 Plans 6 min read

## [What happens when your plan runs out: your agent keeps working](https://contextmode.ai/blog/what-happens-when-your-plan-runs-out)

A quota should never break your agent in the middle of a task. When Context Mode pauses, your agent runs as plain Claude Code or Codex, with a heads-up first and a one-click way back.

October 8, 2026 Engineering 7 min read

## [Durable Objects in production: 14 lessons from Slipstream](https://contextmode.ai/blog/durable-objects-in-production)

Measured lessons from rebuilding our request path on Cloudflare Workers and Durable Objects: placement, location hints, wake time and script size, the six-call limit, an RPC trap that cost us 2.5 hours, and partial indexes.

October 8, 2026 Engineering 5 min read

## [Slipstream: a shorter path from your agent to the model](https://contextmode.ai/blog/slipstream)

The memory stores moved to their own Worker, a request makes at most two store calls before the model call, and memory and skills are picked by newer models. What we measured, and what went wrong during the rollout.
