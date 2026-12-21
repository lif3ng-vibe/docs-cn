Solution · For large teams

# Your legal and security teams need a contract. *Start on Standard, then sign for the volume you need.*

Standard gives a team 10,000,000 requests a month, with team Protect rules for every member. For more volume, an SLA or SSO, we write a contract.

[Talk to us](https://cal.com/mksglu) [Get started free](https://console.contextmode.ai/login)

Your requirement

Standard Contract Your own cloud Agent reads secrets API key Audit log

We want to start now, with a card or an invoice.

Standard

- One price for the team
- 10,000,000 requests a month, whole team
- Card, or invoice with 30 days to pay

What you get

- Team Protect rules
- Any number of members
- Every feature

Your own Anthropic or OpenAI account pays the model. We add no fee on tokens.

We need more volume, an SLA or SSO.

Standard

- 10,000,000 requests a month, whole team
- Best effort
- Google or GitHub sign-in

Contract

- The volume you need
- SLA in the contract
- SSO

Priced by volume. Yearly contract. We answer your security questionnaire.

Our data must stay in our own cloud account.

```
Tell us on the call.
We are building it with a few design partners first.
```

There is no on-premises build. The gateway runs on Cloudflare, in our account.

An engineer's agent tries to read .env.

Blocked · stopped before your shell **Read environment files**

Set once by the admin. A member cannot loosen it.

```
contextmode Protect blocked this command, so it was NOT executed:
Blocked by your team's rule: Read environment files. .env files hold secrets. Set by Dana.
Every member's agents follow it, on every machine.
```

Protect checks each tool call before your client runs it.

A script with an API key tries to turn Protect off.

```
API key: turn Protect off
403
A change that loosens the policy needs a person
signed in to the console, and a reason.
```

An API key can only tighten the policy. Every change goes into a hash-chained history.

The auditor asks what the agents tried.

A decision log row holds

- Time and decision
- Rule, tool and program
- Host, project, session
- Policy version

It never holds

- Command text
- Flag values
- Environment values
- File contents

Export as CSV or JSON Lines. Keep rows for 1 to 365 days.

The problem

## Every agent has its own rules. *No one place to set them.*

**Rules on each laptop**

Each client has its own rules, set on each machine.

**No record for the auditor**

When security asks what the agents tried, there is no single log to show.

**Terms you must set**

Legal and security want an SLA, SSO and answers to their security questionnaire.

Standard and contract

## Start on Standard. *Sign a contract when you outgrow it.*

|  | Standard | Contract |
| --- | --- | --- |
| Requests | 10,000,000 a month, whole team | The volume you need |
| Uptime | Best effort | SLA in the contract |
| Sign-in | Google or GitHub | SSO |
| Billing | Card or invoice, monthly | Yearly contract, invoice |
| Security review | Public docs | We answer your questionnaire |
| Protect | Team rules for every member | Team rules for every member |

From [Pricing](https://contextmode.ai/pricing) and [Plans and limits](https://contextmode.ai/docs/plans-and-limits). A contract is priced by volume, for a year. Each member's memory stays their own. Need it inside your own cloud account? Tell us on the call. We are building it with a few design partners first.

Proof

## Tested on production. *Read the run.*

**126 of 126** Protect API checks pass on production **403** for an API key that tried to turn Protect off **40-entry history** of policy changes checked out after the run

The run used single accounts. It did not test team Protect rules.

Throwaway accounts in production, no customer traffic. [Read the run →](https://contextmode.ai/blog/protect-rules-for-coding-agents)

How it works

## One hop for every request. *One policy on that hop.*

1. 01 **Connect each machine** Each engineer runs `npx @context-mode/cli`. It connects the apps they pick (Claude Code, Claude Desktop, Codex, Codex Desktop, T3 Code, OpenCode and Pi) and keeps a backup of the old config. Each app is installed its own way first; see the [quick start](https://contextmode.ai/docs/quick-start).
2. 02 **Start on Standard** The admin starts Standard and sets the team Protect rules. They apply to every member. For more volume, an SLA or SSO, the contract sets the terms.
3. 03 **Read the log** Every block goes into a decision log with its rule, tool and host. Export it as CSV or JSON Lines.

Your own Anthropic or OpenAI account pays the model. We add no fee on tokens.

Not built yet

## What we do not ship today. *So you can plan.*

**No SCIM or team roles**

No SCIM or team roles yet. SSO comes with a contract.

**No on-premises build**

The gateway runs on Cloudflare, in our account. Need it inside your own cloud account? Tell us on the call. We are building it with a few design partners first.

**Two clients enforced**

Protect is enforced on Claude Code and Codex. On Pi it records each call and blocks nothing. On Claude Desktop, Codex Desktop, T3 Code and OpenCode, nobody has verified it yet.

**Only what passes the gateway**

Protect checks only requests that go through it. Codex cannot be pinned to it today. See [Keep the gateway on](https://contextmode.ai/docs/protect#pin).

**Reads the call, not the program**

A script file, a compiled program or a payload decoded at run time gets past Protect. Keep your agent's sandbox on.

**No automatic expiry**

Stored prompts have no automatic expiry yet, and the console has no delete or export button. Ask us and we delete your account's data.

Products used

## What this *uses.*

**[Protect](https://contextmode.ai/protect)**

Checks every tool call before your client runs it. Team rules for every member.

**[Standard and contract](https://contextmode.ai/pricing)**

Standard gives team Protect rules and one bill. A contract adds an SLA, SSO and a security review.

**[Plans and limits](https://contextmode.ai/docs/plans-and-limits)**

The Free lock, the Standard stop and extra requests.

Related: [Secure coding agents](https://contextmode.ai/solutions/secure-coding-agents), [For platform teams](https://contextmode.ai/solutions/platform-teams), [For startups](https://contextmode.ai/solutions/startups).

## One policy for every agent. *Talk to us about a contract.*

Book a call about a contract. To try it first, *npx @context-mode/cli* connects your agents. 10,000 requests free every month, no card.

[Talk to us →](https://cal.com/mksglu) [Get started free →](https://console.contextmode.ai/login)
