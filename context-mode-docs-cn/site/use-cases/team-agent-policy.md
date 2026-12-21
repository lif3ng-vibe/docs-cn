Use case · Protect

# Nobody knows what our agents may do. *Now one policy says.*

On Standard, the team admin sets one set of Protect rules that covers every member, and an agent cannot loosen it. One screen shows every rule; History shows who changed each one and why. It blocks Claude Code and Codex calls through the gateway, on every machine. Pi calls are [recorded, not blocked](https://contextmode.ai/docs/protect#enforcement).

[See Standard](https://contextmode.ai/pricing) [Get started free](https://console.contextmode.ai/login)

Your team

Every laptop Pick a preset Monitor first A member's agent Loosen a rule

Each engineer set their own agent rules. Nobody can say what is allowed.

Built-in permissions

- Managed settings in Claude Code
- requirements.toml in Codex
- One file per tool

One Protect policy

- One policy for Claude Code and Codex
- One log, one history
- Agents cannot loosen it

Nothing on each laptop but a base URL.

You do not start from a blank page.

Observe **no rules, blocks nothing** Balanced **25 rules, 4 in Monitor** Locked down **29 rules, 2 in Monitor**

A switch shows a dry run first: rules added, changed and removed, and why a change loosens the policy.

Balanced starts 4 rules in Monitor. Set any other rule there first.

Runs **Change cloud resources · Monitor**

The call runs, and the log records "would block".

Overview shows the blocked and would-block counts for 7 days. Activity lists what no rule covers yet.

A teammate's agent tries to read .env on their laptop.

Blocked · stopped before your shell **Read environment files**

.env and .env.*. Examples and templates are allowed.

```
context-mode Protect blocked this command, so it was NOT executed:
Blocked by your team’s policy: Read environment files. .env files hold secrets.
… Tell the user it was blocked and continue with other work.
```

On Standard, every member's Claude Code and Codex calls follow the team rules. Pi calls are recorded, not blocked.

Someone wants a rule gone.

An API key can

- Make the policy stricter

Needs a person signed in, and a reason

- Delete a block
- Switch a rule off
- Turn Protect off
- Widen the site list

```
API key: turn Protect off → 403
History: 40 entries, record check passed
```

From the latest production run. History marks every loosening change.

The problem

## Every laptop has its own rules. *Nobody can read them all.*

**One file per tool**

Claude Code has permissions and managed settings. Codex has approvals and requirements.toml. Each tool keeps its own.

**No one view**

A security lead cannot say what any agent on the team may run, read or fetch.

**A risky rollout**

A new block rule can stop real work on day one, for the whole team.

How it works

## Watch first. *Then block, for everyone.*

1. 01 **Start from a preset** Pick Balanced for the org in the console. Each laptop needs only the base URL that `npx @context-mode/cli` writes.
2. 02 **Pick a preset, watch new rules** In Balanced, 4 of its 25 rules start in Monitor; the rest block at once. Set any other rule to Monitor before you switch to it. A rule in Monitor lets the call run and logs "would block". The switch shows a dry run first.
3. 03 **Block, and lock it** Switch the rules you trust from Monitor to block. Agents cannot loosen them, and a script with an API key gets a 403 if it tries.

**Every member's agent**Asks to run `cat .env` on any laptop.

→

**Context Mode · Protect**Checks the call against the one org policy.

- Read environment files: blocked
- Push to protected branches: blocked
- Change cloud resources: Monitor

→

**The model**Reads the refusal as the tool result and goes on with other work.

Each agent's call goes through the gateway. Protect, in blue, applies the same rules to every member's Claude Code and Codex calls before the shell runs anything.

Proof

## A key tried to turn Protect off. *It got a 403.*

**403** for an API key that tried to turn Protect off **126 of 126** Protect API checks pass on production **40 entries** of history, and the record check passed in the latest run

|  | Protect | Built-in permissions |
| --- | --- | --- |
| Covers | Every agent and machine on the account | One client, one machine |
| Policy | One policy for Claude Code and Codex, one log, one history | Managed settings in Claude Code, requirements.toml in Codex: one file per tool |
| Decides by | What a call does, even inside sudo or sh -c | Rules per client |
| Set up | One command | Per client |

Of the 126 checks, 103 are matrix cases; the rest cover the on/off switch, presets, custom rules, history and speed. Blocking is verified on Claude Code and Codex. Pi calls are recorded, not blocked. [How enforcement works](https://contextmode.ai/docs/protect#enforcement). [How we tested Protect →](https://contextmode.ai/blog/protect-rules-for-coding-agents) The compare table: [method and sources](https://contextmode.ai/docs/landscape).

For the audit

## Every change has a name. *Every block has a row.*

**Loosening needs a person**

An API key can only make the policy stricter. Deleting a block, switching a rule off or widening the site list needs a person signed in to the console, plus a reason. History marks it.

*Read environment files* *Block · locked* *Push to protected branches* *Block · locked* *Change cloud resources* *Monitor*

**One log**

What agents tried and which rule answered. Export as CSV or JSON Lines. No command text or file contents.

**Policy as a file**

Export one `policy.json`. Exporting twice gives the same bytes, so a git diff shows only real changes.

Products used

## What this *uses.*

**[Protect](https://contextmode.ai/protect)**

Checks every tool call before your terminal runs it. In every plan, off until you turn it on.

**[Presets and Monitor](https://contextmode.ai/docs/protect#presets)**

Observe, Balanced and Locked down, the packs, and how a rule runs in Monitor or enforce.

**[Standard plan](https://contextmode.ai/docs/plans-and-limits)**

Team Protect rules that agents cannot loosen, for any number of members. One bill.

**[Protect docs](https://contextmode.ai/docs/protect)**

Every rule type, the Protect screen, History, import and export.

Related: [For security teams](https://contextmode.ai/solutions/security-teams) · [Keep .env secrets out](https://contextmode.ai/use-cases/block-env-secrets) · [Protect main](https://contextmode.ai/use-cases/protect-main-branch) · [Plans](https://contextmode.ai/pricing)

## Write the rules once. *Every member's Claude Code and Codex calls follow them.*

Team Protect rules are part of Standard. To try Protect alone first, *npx @context-mode/cli* connects your agents: 10,000 requests free, no card.

[See Standard →](https://contextmode.ai/pricing) [Try Protect alone first, free →](https://console.contextmode.ai/login)
