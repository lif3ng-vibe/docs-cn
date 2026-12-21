# Plans and limits

Every plan of contextmode has every feature. Two plans are on sale. Free gives 10,000 requests a month, with every feature and no card. Standard is $500 a month for a whole team: 10,000,000 requests a month in one pool, any number of members, and team Protect rules.

## Key facts

What it is

What each plan includes, what counts as a request, and what happens at the limit.

Who it is for

Anyone who connects a coding agent to the gateway, alone or as a team.

Clients

Claude Code, Claude Desktop, Codex, Codex Desktop, T3 Code, OpenCode and Pi, on every plan. Your own Claude or OpenAI account pays the model, and we add no fee on tokens.

Measured result

This page states plan terms. For cost, see [Benchmarks](https://contextmode.ai/benchmarks/platforms).

Limits

Free counts the UTC calendar month. Standard counts its billing month. At the limit, requests stop until the count starts again. Prices are on [Pricing](https://contextmode.ai/pricing).

## The plans

| Plan | Price | Requests a month | People | At the limit |
| --- | --- | --- | --- | --- |
| [Free](#free) | $0 | 10,000 | 1 | Requests stop until the 1st of next month |
| [Standard](#team) | $500 a month | 10,000,000, one pool for the team | Any number of members | Requests stop until your billing month resets, or [extra requests](#overage) if the admin turned them on |
| [Legacy](#legacy) (not sold) | The price you pay today | 10,000,000 | 1 | As today: requests stop, or extra requests if turned on |

Every plan has every feature: Context Saving, Code Mode, Protect, Memory, Skills, Search, Session resume, Active Context, Instructions, Live and Analytics. Most work in every connected app; Session resume and Protect blocking are for Claude Code and Codex. The archive is kept 7 days on Free and 30 days on Standard and Legacy.

## Free

- 10,000 requests every UTC calendar month. The count starts again on the 1st. There is no daily cap.
- Every account has the same limit, old and new.
- Every feature. One person. No card.
- At 10,000, requests stop until the 1st of next month. Your agent gets HTTP 402 (HTTP 400 for Codex) and a short message with the date they come back.

To start, run `npx @context-mode/cli`, or [sign in to the console](https://console.contextmode.ai/app). See the [quick start](https://contextmode.ai/docs/quick-start).

## Standard

Standard is $500 a month. One team shares 10,000,000 requests a month, counted per billing month. There is no trial.

- Any number of members. The admin who pays invites them by email.
- Team Protect rules, set by the admin, apply to every member.
- Pay by card, or by invoice with 30 days to pay. The owner approves an invoice request within one working day.
- A 99.9% monthly uptime SLA, with [service credits](#sla).

### Members and what is personal

A member joins from an invite. The invite is for one email, lasts 7 days and works once. A team has at most 50 open invites, and one open invite for each email.

A member keeps their own memory, recall, sessions and skills. Only three things are shared: the request pool, the bill and the team Protect rules. A member also keeps their own Protect rules, and they apply with the team rules.

- **Shared:** the 10,000,000 requests, the bill, the team Protect rules.
- **Personal:** memory, recall, sessions, skills and your own Protect rules.
- **Leave:** a member can leave in Billing. They go back to their own plan, with their data as it is.
- **Remove:** the admin can remove a member. Their requests stop counting on the plan within 5 minutes, and their data stays with them.
- **Own paid plan:** end it in Billing before you join a team.

### Team Protect rules

The admin sets team rules on the Protect page. They apply to every member, even when the member has Protect off. Members see the rules read-only. A blocked command shows who set the rule: "Blocked by your team's rule: {name}. Set by {admin}." See [Protect](https://contextmode.ai/docs/protect).

### Extra requests

Extra requests are off by default. The admin can turn them on in Billing and set a monthly budget.

- Past 10,000,000 requests, each 1,000 more costs $0.75. It is charged in steps of 1,000, rounded up.
- The budget is from $50 to $5,000. The default is $100.
- At the budget, requests stop until your billing month resets.
- With extra requests off, requests stop at 10,000,000 until your billing month resets.

Prices exclude tax. Stripe shows tax at checkout.

### Uptime SLA

Standard has a 99.9% monthly uptime SLA. It covers the gateway request path, the service that each request from your agent passes through. When a month is below 99.9%, your team gets a service credit.

| Uptime in the month | Service credit |
| --- | --- |
| Below 99.9% | 10% of that month's fee |
| Below 99.0% | 25% of that month's fee |
| Below 95.0% | 50% of that month's fee |

- To claim a credit, the admin sends us an email within 30 days. The address is on the [Contact](https://contextmode.ai/contact) page.
- The [status page](https://status.contextmode.ai) shows live uptime for the gateway.
- The SLA is part of Standard. A [contract](#contract) sets a custom SLA.

### More than Standard

Need more than 10,000,000 requests a month, a custom SLA or SSO? [Talk to us](https://cal.com/mksglu). Volume, a custom SLA, SSO and invoice terms are set by contract.

## Legacy

If you had a paid subscription on 2026-11-24, you are on Legacy. Legacy is not sold again.

- Your price stays the same while your subscription is active.
- 10,000,000 requests a month, for one person. There are no members.
- Extra requests keep the price and rate you have today.
- To add members, move to Standard in Billing.

## When requests stop

At the limit, the gateway stops answering your requests until the count starts again. Your agent shows a short message with the date. Here is what happens on each plan.

1. **Free:** at 10,000 requests in the UTC month, requests stop until the 1st of next month. The message offers Standard for your team.
2. **Standard:** at 10,000,000 requests in the billing month, requests stop until the month resets. The admin can turn on extra requests, within the budget.
3. **Legacy:** at 10,000,000 requests, requests stop, or extra requests start if you turned them on.
4. **An unpaid invoice:** 14 days after the due date, the pool stops. A card that fails has 24 hours of grace.

Your stored memory, skills, Protect rules and archive stay in place. To remove contextmode, run `npx @context-mode/cli disconnect`.

## How you are told

- **In your terminal:** one line at 80% of the month's requests, and one line when requests stop.
- **In the console:** a usage meter on Overview and Billing. The Billing page shows your plan, what you used, and the next step.
- **On Standard:** the admin sees the pool and each member's requests.

## Billing promise

We never charge you for usage you did not make. Extra requests stay off until the admin sets a budget. You see the price before you pay, and you cancel in Billing.

[Get started free](https://console.contextmode.ai/login)
