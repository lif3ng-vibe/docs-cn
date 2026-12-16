Solution

# Agent spend grows every month and you cannot see why. *See it. Cut it. One bill.*

Every request passes Context Mode, so the console shows each one's tokens, cost and saving.

[See Standard](https://contextmode.ai/pricing) [Get started free](https://console.contextmode.ai/login)

Your question

What does it cost? Can we spend less? What do we pay?

Which agent request cost what?

Today

- One total on the model bill
- No view of each request
- No saving to measure

Through Context Mode

- Live: each request as it happens
- Tokens, cost and saving for each request
- Analytics: cost and saving over time

The console shows this for the requests on your account. On Codex, part of the saving is not counted yet.

Which kinds of work cost less through Context Mode?

[Look up a fact in a long web page · Claude Code, Claude Haiku 5.5 *79.3% lower* cheaper in 8 of 10 paired runs, 2026-12-12 to 2026-12-14](https://contextmode.ai/evidence/claude-code-2026-12-13/look-up-a-fact-in-a-long-web-page-haiku) [Facts from three spec pages · Claude Code, Claude Haiku 5.5 *77.5% lower* 6 paired runs, 2026-12-13 to 2026-12-14](https://contextmode.ai/evidence/claude-code-2026-12-13/facts-from-three-spec-pages-haiku) [Fix a red test in a Ruby project · Claude Code, Claude Opus 5.5 *32.2% lower* 2 paired runs, 2026-12-13](https://contextmode.ai/evidence/claude-code-2026-12-13/fix-a-red-test-in-a-ruby-project-opus) [Facts from big public documents · Claude Code, Claude Haiku 5.5 *22.7% lower* 15 paired runs, 2026-12-12 to 2026-12-14](https://contextmode.ai/evidence/claude-code-2026-12-13/facts-from-big-public-documents-haiku) [Questions about a week of server logs · Claude Code, Claude Haiku 5.5 *21.9% lower* cheaper in 8 of 9 paired runs, 2026-12-13 to 2026-12-14](https://contextmode.ai/evidence/claude-code-2026-12-13/questions-about-a-week-of-server-logs-haiku) [Questions about a payments export · Claude Code, Claude Haiku 5.5 *12.8% lower* 2 paired runs, 2026-12-13](https://contextmode.ai/evidence/claude-code-2026-12-13/questions-about-a-payments-export-haiku) [Fix five failing areas of one repo · Claude Code, Claude Haiku 5.5 *10.3% lower* cheaper in 8 of 9 paired runs, 2026-12-12 to 2026-12-14](https://contextmode.ai/evidence/claude-code-2026-12-13/fix-five-failing-areas-of-one-repo-haiku) [Change a config file safely · Claude Code, Claude Haiku 5.5 *6.1% lower* cheaper in 9 of 10 paired runs, 2026-12-12 to 2026-12-14](https://contextmode.ai/evidence/claude-code-2026-12-13/change-a-config-file-safely-haiku)

Measured in paired runs of Claude Code, at list price. Each row links its pairs. The console measures your own work.

On Standard: the pool runs out. What happens?

```
Standard
Pool: 10,000,000 requests a month, whole team
Extra requests: off until the admin sets a budget

At the limit: requests stop for the team until the billing month resets

With extra requests on: priced per 1,000,
within a monthly budget the admin sets
```

The budget sets what you pay us, not the model bill. Your own Anthropic or OpenAI account pays the model. We add no fee on tokens.

The problem

## The bill goes up. *No one can say why.*

**No view**

Each engineer's agent talks to the model alone. The bill shows a total, not what each request cost.

**No single bill**

Plans are bought one person at a time, each with its own bill and its own limit.

**No shared rules**

Agent permissions live in each client, on each laptop. A new hire starts with none.

How it works

## Every request passes one place. *You see and cut it there.*

1. 01 **Roll it out** Send each engineer one command: `npx @context-mode/cli`. From then on, their requests show in the console.
2. 02 **See and cut** The console shows each request's tokens, cost and saving. Context Saving folds long tool output before the model reads it.
3. 03 **One pool, one bill** On Standard, every member shares one pool of 10,000,000 requests a month and one bill. The admin can turn on extra requests within a monthly budget, and team Protect rules cover every member.

Every request passes Context Mode once. It records what the request cost, cuts what the model does not need, and counts it in one team pool. Your own Anthropic or OpenAI account pays the model. We add no fee on tokens.

Proof

## Lower spend, the same work. *Measured in paired runs.*

**22.7% lower** Facts from big public documents: [Claude Code, Claude Haiku 5.5, 15 paired runs, 2026-12-12 to 2026-12-14](https://contextmode.ai/evidence/claude-code-2026-12-13/facts-from-big-public-documents-haiku)

**21.9% lower** Questions about a week of server logs: [Claude Code, Claude Haiku 5.5, cheaper in 8 of 9 paired runs, 2026-12-13 to 2026-12-14](https://contextmode.ai/evidence/claude-code-2026-12-13/questions-about-a-week-of-server-logs-haiku)

Paired runs of Claude Code direct and through Context Mode, cost at API list price. Each figure links its pairs. Every task we measured: [Benchmarks →](https://contextmode.ai/docs/benchmarks)

What you control

## One plan per engineer, or one Standard plan. *Same features.*

|  | Standard | Free, one per engineer |
| --- | --- | --- |
| Requests | 10,000,000 a month, one pool for the team | 10,000 a month for each person |
| Extra requests | Off until the admin sets a monthly budget | None. Requests stop at the limit |
| Bill | One bill to the admin. Card, or invoice with 30 days to pay | No bill |
| Protect | Team rules for every member, even when a member turns Protect off | Each person's own rules |
| At the limit | Requests stop for the team until the billing month resets | Requests stop until the 1st of next month |
| Model cost | Your own Anthropic or OpenAI account. We add no fee on tokens. | The same |

From [Pricing](https://contextmode.ai/pricing) and [Plans and limits](https://contextmode.ai/docs/plans-and-limits). Extra requests are priced per 1,000, in steps of 1,000, within the monthly budget the admin sets. At the budget, requests stop until the billing month resets. The budget sets what you pay us, not the model bill.

Products used

## What this *uses.*

**[Context Saving](https://contextmode.ai/context-saving)**

Folds test, build and log output before the model reads it. Errors stay in full.

**[Console](https://contextmode.ai/docs/quick-start)**

Live and Analytics: tokens, cost and saving for each request.

**[Protect](https://contextmode.ai/protect)**

Checks every tool call before your terminal runs it. Team rules for every member.

**[Standard](https://contextmode.ai/pricing)**

One pool of 10,000,000 requests a month for every member, and one budget the admin sets.

Related: [Plans and limits](https://contextmode.ai/docs/plans-and-limits), [Benchmarks](https://contextmode.ai/docs/benchmarks), [Cut agent spend](https://contextmode.ai/solutions/cut-agent-spend), [For startups](https://contextmode.ai/solutions/startups), [Team standards](https://contextmode.ai/solutions/team-standards).

## See what agents cost, and cut it. *Put the team on one plan.*

*npx @context-mode/cli* connects your agents. 10,000 requests free every month, no card. For a team, see Standard on Pricing.

[See Standard →](https://contextmode.ai/pricing) [Get started free →](https://console.contextmode.ai/login)
