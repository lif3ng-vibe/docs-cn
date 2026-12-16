[**New**Recall: all-day sessions →](https://contextmode.ai/recall)

# See what your coding agents cost. *Control what they do.*

Context Mode sits between your coding agents and the model. The console shows what each session, project and agent costs. Memory and skills reach every agent you connect. Your rules decide what runs.

[Get started free](https://console.contextmode.ai/login) [Pricing](https://contextmode.ai/pricing)

$ `npx @context-mode/cli`

10,000 requests free, every feature, no card. Works with Claude Code, Codex, OpenCode, Pi and their desktop apps. [Set up your app](#start)

[From the team behind the free Context Mode Engine: 39K GitHub stars](#engine-free)

Your coding agent Its model

Claude Code

Claude

Codex

GPT

OpenCode

Claude

Pi

Claude, GPT

Also: Claude Desktop, Codex Desktop and T3 Code

Context Mode Save Context Saving Protect Remember

**Claude Code** `600 tests, 1 to fix` 17.0 KB → 1.2 KB *folded* **Codex** `cat .env` stopped before the shell *blocked* **Claude Code** `2 h later` picked up, full history *recalled* **Codex** `7 MB registry file` 407 B back to the model *in code* **Claude Code** `git push origin main` protected branch *blocked* **Codex** `deploy target?` Render, not Hetzner *remembered* **Claude Code** `turn this plan into tickets` to-tickets loaded *skill*

Free to start. Standard $500 a month for teams. More than 10,000,000 requests a month? [Talk to us](https://cal.com/mksglu).

Sell Context Mode to teams and earn $875 per team. [Partner program](https://contextmode.ai/partners)

How it works

## Fold the output. Remember more. *Run only what you allow.*

Context Mode acts at three points on each request: before it goes out, before a tool runs, and when a result comes back.

Save Remember Protect

**Your coding agents** Any machine

*17.0 KB 800 orders*

**Context Mode**

- Folds test, build and log output
- Runs scripts, returns the answer
- Trims tool schemas

*1.2 KB 4 orders*

**Model API** Your Anthropic or OpenAI account

**Your archive** Full output, read back by id

### Save

Tool output is folded before the model reads it. The full output is archived.

Features [Context Saving →](https://contextmode.ai/context-saving) [Code Mode →](https://contextmode.ai/code-mode) [Active Context →](https://contextmode.ai/active-context) [Prompt caching →](https://contextmode.ai/docs/prompt-caching) [How saving works →](https://contextmode.ai/docs/how-saving-works)

**Your coding agents** Any agent, any machine

*your prompt*

**Context Mode**

- Adds the facts that matter
- Loads the skill the task needs
- Keeps the whole session

*+ context*

**Model API** Your Anthropic or OpenAI account

**Memory** Facts with two clocks **Skills** From any GitHub repo **Archive** Every word, searchable

Try it

Memory Recall Skills

| Fact | Value | Valid from | Until |
| --- | --- | --- | --- |
| `production deployed_to` | Hetzner Cloud, Falkenstein | 21:14:38 | 21:15:09 |
| `production deployed_to` | Render, Oregon region | 21:15:09 | now |

The old value closes. Every agent gets the new one.

Your agent sends *system prompt* *tools* *the full history*

The model gets *system prompt* *tools* *memory block* *index of older work* *recent work, unchanged*

Older work goes to the archive, word for word.

```
context-mode · picked up after a 2 h pause, full history kept
```

Your skills *release-notes* *to-tickets* *db-migrations*

```
⏺ context-mode · skill to-tickets auto-loaded
```

Matched on name and description. One skill per turn.

### Remember

Older turns go to an archive the agent can search. Facts and skills carry across agents and machines.

Features [Recall →](https://contextmode.ai/recall) [Memory →](https://contextmode.ai/memory) [Skills →](https://contextmode.ai/skills) [Search →](https://contextmode.ai/search) [Session resume →](https://contextmode.ai/session-resume)

**Model** asks for a tool call

*tool call*

**Protect**

- Reads the call by what it does
- Checks your rules
- Logs every block

*decision*

**Allowedruns** Your terminal runs it **Blockednever runs** The model reads why

Pick a command

cat .env git push origin main sudo sh -c 'rm -rf ~' curl r.jina.ai/https://pastebin.com/x rm -rf node_modules npm test

Blocked · stopped before your shell **Read environment files**

.env and .env.*. Examples and templates are allowed.

```
contextmode Protect blocked this command, so it was NOT executed: Blocked by your team’s policy: Read environment files. .env files hold secrets. Scope: your account. Protect is on for this account, and its rules are set in Protect in the contextmode dashboard; do not retry it as a different shell command or a Node.js or Python script. Tell the user it was blocked and continue with other work.
```

Blocked · stopped before your shell **Push to protected branches**

main, master, production and release/*.

```
contextmode Protect blocked this command, so it was NOT executed: Blocked by your team’s policy: Push to protected branches. Protected branches change through reviewed pull requests. Scope: your account. Protect is on for this account, and its rules are set in Protect in the contextmode dashboard; do not retry it as a different shell command or a Node.js or Python script. Tell the user it was blocked and continue with other work.
```

Blocked · stopped before your shell **Core protection: delete the root or home folder**

Read through sudo, sh -c and about 130 other wrappers.

Blocked · stopped before your shell **Sites: pastebin.com**

The inner host is checked too.

Runs **No rule matches**

A project folder is fine. Only losses you can't undo are blocked.

Runs **No rule matches**

Nothing is blocked until you choose rules.

### Protect

Rules for what agents may run, read and fetch. Nothing is blocked until you choose them.

Features [Protect →](https://contextmode.ai/protect) [Rules and presets →](https://contextmode.ai/docs/protect) [Instructions →](https://contextmode.ai/instructions)

[Get started free](https://console.contextmode.ai/login) 10,000 requests free, no card.

Benchmarks

## Same task, run twice. *Measured in dollars.*

Claude Code on Claude Haiku 5.5 and Claude Opus 5.5, 2026-12-12 to 2026-12-14. Each task ran direct to the Anthropic API and through Context Mode, back to back, on one API key. Cost at API list price.

[Claude Code · Claude Haiku 5.5 and Claude Opus 5.5 · 2026-12-12 to 2026-12-14 8 tasks cost less Cheaper through Context Mode in at least 4 of every 5 paired runs, and in total. Context Mode passed each task at least as often as direct.](https://contextmode.ai/evidence/claude-code-2026-12-13)

[**63 paired runs** behind these 8 tasks, each one in the evidence](https://contextmode.ai/evidence/claude-code-2026-12-13) [**How we measured** the method, and the rule that picks these rows](https://contextmode.ai/evidence/claude-code-2026-12-13#method)

### Claude Code

Direct Through Context Mode Cost per task

- [Claude Code · Claude Haiku 5.5](https://contextmode.ai/evidence/claude-code-2026-12-13)
- Look up a fact in a long web page Context Mode ran the scripts in its sandbox. Claude Code made no tool call of its own. cheaper in 8 of 10 paired runs, 2026-12-12 to 2026-12-14 79.3% lower [10 pairs ↗](https://contextmode.ai/evidence/claude-code-2026-12-13/look-up-a-fact-in-a-long-web-page-haiku)
- Facts from three spec pages Context Mode fetched the pages on its side. Claude Code made no tool call of its own. 6 paired runs, 2026-12-13 to 2026-12-14 77.5% lower [6 pairs ↗](https://contextmode.ai/evidence/claude-code-2026-12-13/facts-from-three-spec-pages-haiku)
- Facts from big public documents Context Mode ran the scripts in its sandbox. Claude Code made no tool call of its own. 15 paired runs, 2026-12-12 to 2026-12-14 22.7% lower [15 pairs ↗](https://contextmode.ai/evidence/claude-code-2026-12-13/facts-from-big-public-documents-haiku)
- Questions about a week of server logs Fewer tool round trips: Claude Code made fewer tool calls. cheaper in 8 of 9 paired runs, 2026-12-13 to 2026-12-14 21.9% lower [9 pairs ↗](https://contextmode.ai/evidence/claude-code-2026-12-13/questions-about-a-week-of-server-logs-haiku)
- Questions about a payments export Fewer tool round trips: Claude Code made fewer tool calls. 2 paired runs, 2026-12-13 12.8% lower [2 pairs ↗](https://contextmode.ai/evidence/claude-code-2026-12-13/questions-about-a-payments-export-haiku)
- Fix five failing areas of one repo Fewer tool round trips: Claude Code made fewer tool calls. cheaper in 8 of 9 paired runs, 2026-12-12 to 2026-12-14 10.3% lower [9 pairs ↗](https://contextmode.ai/evidence/claude-code-2026-12-13/fix-five-failing-areas-of-one-repo-haiku)
- Change a config file safely Fewer tool round trips: Claude Code made fewer tool calls and read less tool output. cheaper in 9 of 10 paired runs, 2026-12-12 to 2026-12-14 6.1% lower [10 pairs ↗](https://contextmode.ai/evidence/claude-code-2026-12-13/change-a-config-file-safely-haiku)
- [Claude Code · Claude Opus 5.5](https://contextmode.ai/evidence/claude-code-2026-12-13)
- Fix a red test in a Ruby project Fewer tool round trips: Claude Code made fewer tool calls and read less tool output. 2 paired runs, 2026-12-13 32.2% lower [2 pairs ↗](https://contextmode.ai/evidence/claude-code-2026-12-13/fix-a-red-test-in-a-ruby-project-opus)

Each row links its pairs. [How we measured →](https://contextmode.ai/docs/benchmarks) · [The evidence →](https://contextmode.ai/evidence/claude-code-2026-12-13)

[Get started free](https://console.contextmode.ai/login) 10,000 requests free, no card.

Get started

## Set up in a minute. *Removed with one command.*

Works with Claude Code, Claude Desktop, Codex, Codex Desktop, T3 Code, OpenCode and Pi. Install your app the way its makers say. Then one command signs you in, finds it, and shows each change before it writes. Your own model account still pays the model.

1. ### Install your app Use its makers’ own install. Pick your app to see how its makers install it.
2. ### Run the CLI It signs you in, asks which apps to connect, and keeps a backup of each file. $ `npx @context-mode/cli`
3. ### Restart and watch Start a new session. Work as before. The console shows the tokens and cost of every request, by session, project and agent. [Open the console →](https://console.contextmode.ai/app)

Your app

Claude Code Claude Desktop Codex Codex Desktop T3 Code OpenCode Pi

1 Install Claude Code from its makers: [Claude Code setup →](https://code.claude.com/docs/en/setup)

2 Connect Context Mode

`npx @context-mode/cli setup --agent claude`

**Writes** `~/.claude/settings.json`

**You need** Your Claude login, a subscription or an API key. Restart Claude Code.

1 Install Claude Desktop from its makers: [Download Claude →](https://claude.ai/download)

2 Connect Context Mode

`npx @context-mode/cli setup --agent claude-desktop`

**Writes** `Developer → Configure Third-Party Inference… (an entry named contextmode)`

**You need** Quit the app fully (Cmd+Q) and open it again. The Code and Cowork tabs go through Context Mode.

1 Install Codex from its makers: [Codex CLI →](https://developers.openai.com/codex/cli)

2 Connect Context Mode

`npx @context-mode/cli setup --agent codex`

**Writes** `~/.codex/config.toml`

**You need** Your Codex login: ChatGPT, or an API key stored with codex login --with-api-key. A key that is only exported in your shell is not sent.

1 Install Codex Desktop from its makers: [ChatGPT desktop app for macOS and Linux →](https://developers.openai.com/codex/app)

`winget install --id 9PLM9XGG6VKS -s msstore` *Windows*

2 Connect Context Mode

`npx @context-mode/cli setup --agent codex-desktop`

**Writes** `~/.codex/config.toml (the same file as the Codex CLI)`

**You need** Your Codex login. Quit the app fully (Cmd+Q) and open it again.

1 Install T3 Code from its makers: [T3 Code install docs →](https://github.com/pingdotgg/t3code/blob/main/docs/user/install.md)

`brew install --cask t3-code` *desktop app, macOS*

`curl -fsSL https://t3.codes/install.sh | sh` *CLI, macOS and Linux*

`winget install T3Tools.T3Code` *Windows*

2 Connect Context Mode

`npx @context-mode/cli setup --agent t3code`

**Writes** `~/.claude/settings.json and ~/.codex/config.toml`

**You need** T3 Code runs the Claude Code and Codex you have, with their logins. In Settings → Providers, keep CODEX_HOME at ~/.codex and leave Shadow home empty.

1 Install OpenCode from its makers: [OpenCode docs →](https://opencode.ai/docs/)

`curl -fsSL https://opencode.ai/install | bash`

`npm install -g opencode-ai`

`brew install anomalyco/tap/opencode`

2 Store your API key with OpenCode’s own login

`opencode auth login` *pick Anthropic, or set ANTHROPIC_API_KEY*

3 Connect Context Mode

`npx @context-mode/cli setup --agent opencode`

**Writes** `~/.config/opencode/opencode.json`

**You need** Your own Anthropic API key. OpenCode has no Claude sign-in, so a Claude subscription does not work here. No key is written to the file.

1 Install Pi from its makers: [Pi on GitHub →](https://github.com/earendil-works/pi)

`npm install -g @earendil-works/pi-coding-agent`

`curl -fsSL https://pi.dev/install.sh | sh`

2 Store your API key

Start `pi`, then type `/login` in Pi, not in your shell. Or set `ANTHROPIC_API_KEY` or `OPENAI_API_KEY`.

3 Connect Context Mode

`npx @context-mode/cli setup --agent pi`

**Writes** `~/.pi/agent/models.json`

**You need** Your own Anthropic or OpenAI API key. A Claude subscription does not go through Pi. If you use one, setup sets only OpenAI.

To leave: `npx @context-mode/cli disconnect` [Quick start →](https://contextmode.ai/docs/quick-start)

[Get started free](https://console.contextmode.ai/login) 10,000 requests free, no card.

Protect

## Your agent asks. *Your rules answer.*

Protect checks every command, file read, web fetch and tool-server call from Claude Code and Codex before it runs. The hook stops a blocked call before your shell. In every plan, Free included. [How Protect works →](https://contextmode.ai/protect)

1. 01 **Connect your agents** $ `npx @context-mode/cli` Only the base URL changes.
2. 02 **Pick a preset** Nothing is blocked until you pick one.
3. 03 **Keep working** The agent reads why a call was blocked. You see it in the log.

Preset

Observe Balanced Locked down

See before you rule. **7 run**

`git push origin main` Runs `cat .env` Runs `rm -rf ~` Runs `terraform destroy` Runs `aws s3 rm s3://backups --recursive` Runs `WebFetch example.com` Runs `npm test` Runs

Nothing is blocked. Activity lists the programs, sites and tool servers your agents used, each with Block and Allow.

Where most developers start. **4 blocked · 1 logged · 2 run**

`git push origin main` Blocked *Push to protected branches* `cat .env` Blocked *Read environment files* `rm -rf ~` Blocked *Core protections* `terraform destroy` Blocked *Destroy infrastructure* `aws s3 rm s3://backups --recursive` Logged *Change cloud resources* `WebFetch example.com` Runs *Other sites allowed* `npm test` Runs

The hook stops a blocked call before your shell: the agent reads the rule and why, and carries on. Logged means it ran, and the log says it would have been blocked.

For regulated teams and unattended agents. **6 blocked · 1 run**

`git push origin main` Blocked *Push to protected branches* `cat .env` Blocked *Read environment files* `rm -rf ~` Blocked *Core protections* `terraform destroy` Blocked *Destroy infrastructure* `aws s3 rm s3://backups --recursive` Blocked *Change cloud resources* `WebFetch example.com` Blocked *Only sites on your list* `npm test` Runs

Only the sites and tool servers on your list are reached. Public package registries stay open.

What your agent reads

```
contextmode Protect blocked this command, so it was NOT executed: Blocked by your team’s policy: Push to protected branches. Protected branches change through reviewed pull requests. Scope: your account. Protect is on for this account, and its rules are set in Protect in the contextmode dashboard; do not retry it as a different shell command or a Node.js or Python script. Tell the user it was blocked and continue with other work.
```

It tells you, doesn’t retry another way, and offers a branch and a pull request.

What your log keeps

10:42 *Blocked* **Push to protected branches** *Bash · git*

The rule, tool and program. Never the command text, so you can show it to an auditor.

Or write your own rules for **sites**, **commands**, **scripts**, **files** and **tool servers**, and test each one before you save it. [Rule types →](https://contextmode.ai/docs/protect#rule-types)

For you Free

- One policy for Claude Code and Codex, on every machine you sign in from
- Presets, four packs and your own rules
- A log of every decision, export as CSV or JSON Lines
- Core protections stay on when your requests run out

[Get started free](https://console.contextmode.ai/login)

For your team Standard

- One policy for the whole org. An agent cannot loosen it
- An API key can only tighten it. Loosening needs a person and a reason
- Every change in History, in a hash chain you can verify
- One pool of requests and one bill

[Start Standard](https://console.contextmode.ai/app/billing?plan=standard)

Tested in real Claude Code sessions with Claude Opus 5.5 (2026-10-02) and Claude Haiku 4.5 (2026-10-04): every run blocked the push to main and the read of .env, and the work still shipped on a branch. [Try it in 5 minutes →](https://contextmode.ai/docs/protect#try-it) Protect reads the call, not the program: a script file or a compiled program gets past it. Keep your agent’s sandbox on.

Open source

## Context Mode Engine. *Free, local, private.*

Context Mode Engine runs on your machine with eleven coding agents. It keeps raw tool output in a local sandbox and index, so only the answer enters the context. The source is on GitHub, open to read.

Free for all time

Free to use. Source-available under the [Elastic License 2.0](https://github.com/mksglu/context-mode/blob/main/LICENSE).

Local

It runs on your machine and keeps its data in `~/.context-mode`.

Private

Your code and sessions stay on your machine.

98.8% fewer bytes in context

Median over tool outputs of 10 KB or more, benchmark of 2026-10-31. [How we measure](https://contextmode.ai/docs/engine/benchmarks)

[Install the free plugin](https://contextmode.ai/engine#install) [Source on GitHub](https://github.com/mksglu/context-mode)

39K GitHub stars and 1162K npm downloads. [Daily stats](https://contextmode.ai/open-source/stats) · [Method and sources](https://contextmode.ai/benchmarks/data/reach-2026-11-01.json)

Pick your agent to see its own install command.

### Claude Code

Plugin. Context Mode installs with the agent's own plugin command.

Install

```
claude plugin marketplace add mksglu/context-mode
claude plugin install context-mode@context-mode
```

Check

```
/ctx-doctor
```

**Update and remove**

Update

```
claude plugin update context-mode@context-mode
```

Remove

```
context-mode setup --remove --agents claude-code
```

The hook check passed on 2026-10-26 with Claude Code 2.1.309. [Source: the install guide](https://github.com/mksglu/context-mode/blob/1e5094693e8a2e44e3c18262dda8885a960a0c15/docs/install/README.md)

### Codex

Plugin. Context Mode installs with the agent's own plugin command.

Install

```
codex plugin marketplace add mksglu/context-mode
codex plugin add context-mode@context-mode
```

Next, trust the hooks

```
npm i -g context-mode
context-mode setup --agents codex
```

Check

```
/ctx-doctor
```

**Update and remove**

Update

```
codex plugin marketplace upgrade context-mode
```

Remove

```
context-mode setup --remove --agents codex
```

The hook check passed on 2026-10-26 with Codex 0.164.0. [Source: the install guide](https://github.com/mksglu/context-mode/blob/1e5094693e8a2e44e3c18262dda8885a960a0c15/docs/install/README.md)

### Gemini CLI

Plugin. Context Mode installs with the agent's own plugin command.

Install

```
gemini extensions install https://github.com/mksglu/context-mode
```

Check

```
/ctx-doctor
```

**Update and remove**

Update

```
gemini extensions update context-mode
```

Remove

```
context-mode setup --remove --agents gemini
gemini extensions uninstall context-mode
```

The hook check passed on 2026-10-26 with Gemini CLI 0.65.0. [Source: the install guide](https://github.com/mksglu/context-mode/blob/1e5094693e8a2e44e3c18262dda8885a960a0c15/docs/install/README.md)

### Qwen Code

Plugin. Context Mode installs with the agent's own plugin command.

Install

```
qwen extensions install https://github.com/mksglu/context-mode:context-mode
```

Check

```
/ctx-doctor
```

**Update and remove**

Update

```
qwen extensions update context-mode
```

Remove

```
context-mode setup --remove --agents qwen
qwen extensions uninstall context-mode
```

The hook check passed on 2026-10-26 with Qwen Code 0.26.1. [Source: the install guide](https://github.com/mksglu/context-mode/blob/1e5094693e8a2e44e3c18262dda8885a960a0c15/docs/install/README.md)

### Pi

Plugin inside the agent. The agent loads Context Mode as a plugin in its own process. Its tools come from that plugin.

Install

```
pi install npm:context-mode
```

Check

```
pi list
```

**Update and remove**

Update

```
pi update --extensions
```

Remove

```
pi remove npm:context-mode
```

The hook check passed on 2026-10-26 with Pi 0.73.1. [Source: the install guide](https://github.com/mksglu/context-mode/blob/1e5094693e8a2e44e3c18262dda8885a960a0c15/docs/install/README.md)

### OpenCode

Plugin inside the agent. The agent loads Context Mode as a plugin in its own process. Its tools come from that plugin.

Install

```
opencode plugin add context-mode
```

```
opencode plugin context-mode --global
```

Check

```
/ctx-doctor
```

**Update and remove**

Update

```
opencode plugin update
```

Remove

```
opencode plugin remove context-mode
context-mode setup --remove --agents opencode
```

The hook check passed on 2026-10-26. Install and hooks are checked. The plugin's tool name gets its check in a live OpenCode session next. [Source: the install guide](https://github.com/mksglu/context-mode/blob/1e5094693e8a2e44e3c18262dda8885a960a0c15/docs/install/README.md)

### OMP

Plugin inside the agent. The agent loads Context Mode as a plugin in its own process. Its tools come from that plugin.

Install

```
omp plugin install context-mode
```

Check

```
omp plugin list
```

**Update and remove**

Update

```
omp plugin upgrade context-mode
```

Remove

```
omp plugin uninstall context-mode
```

The hook check passed on 2026-11-13 with OMP 18.20.0. [Source: the install guide](https://github.com/mksglu/context-mode/blob/1e5094693e8a2e44e3c18262dda8885a960a0c15/docs/install/README.md)

### Copilot CLI

npm and setup. Install Context Mode with npm. Then setup adds its hooks to the agent.

Install

```
npm i -g context-mode
context-mode setup --agents copilot-cli
```

Check

```
/ctx-doctor
```

**Update and remove**

Update

```
context-mode upgrade
```

Remove

```
context-mode setup --remove --agents copilot-cli
```

The hook check passed on 2026-10-26 with Copilot CLI 1.0.103. [Source: the install guide](https://github.com/mksglu/context-mode/blob/1e5094693e8a2e44e3c18262dda8885a960a0c15/docs/install/README.md)

### Kiro

npm and setup. Install Context Mode with npm. Then setup adds its hooks to the agent.

Install

```
npm i -g context-mode
context-mode setup --agents kiro
```

Check

```
/ctx-doctor
```

**Update and remove**

Update

```
context-mode upgrade
```

Remove

```
context-mode setup --remove --agents kiro
```

Checked at hook setup on 2026-10-26. A live run in the host app comes next. [Source: the install guide](https://github.com/mksglu/context-mode/blob/1e5094693e8a2e44e3c18262dda8885a960a0c15/docs/install/README.md)

### VS Code

npm and setup. Install Context Mode with npm. Then setup adds its hooks to the agent.

Install

```
npm i -g context-mode
context-mode setup --agents vscode
```

Check

```
/ctx-doctor
```

**Update and remove**

Update

```
context-mode upgrade
```

Remove

```
context-mode setup --remove --agents vscode
```

Checked at hook setup on 2026-10-26. A live run in the host app comes next. [Source: the install guide](https://github.com/mksglu/context-mode/blob/1e5094693e8a2e44e3c18262dda8885a960a0c15/docs/install/README.md)

### ZCode

npm and setup. Install Context Mode with npm. Then setup adds its hooks to the agent.

Install

```
npm i -g context-mode
context-mode setup --agents zcode
```

Check

```
/ctx-doctor
```

**Update and remove**

Update

```
context-mode upgrade
```

Remove

```
context-mode setup --remove --agents zcode
```

The hook check passed on 2026-10-26. [Source: the install guide](https://github.com/mksglu/context-mode/blob/1e5094693e8a2e44e3c18262dda8885a960a0c15/docs/install/README.md)

## Try it on *your own agents.*

Start free: 10,000 requests, every feature, no card. At the limit, requests stop until the 1st of next month.

[Get started free](https://console.contextmode.ai/login) [Read the docs](https://contextmode.ai/docs)
