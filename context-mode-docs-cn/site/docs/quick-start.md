# Quick start: connect your coding agent

Install your app the way its makers say, then connect it in one command. It works with Claude Code, Claude Desktop, Codex, Codex Desktop, T3 Code, OpenCode and Pi. You keep your agent, your model and your provider account.

## Key facts

What it is

One command, `npx @context-mode/cli`, that signs you in and writes one config change per agent.

Who it is for

Anyone connecting Claude Code, Codex, OpenCode, Pi and their desktop apps to Context Mode.

Clients

Claude Code, Claude Desktop, Codex, Codex Desktop, T3 Code, OpenCode and Pi. Each app and the file it writes are in [Your app](#apps).

Measured result

For the gateway as a whole, see [Benchmarks](https://contextmode.ai/benchmarks/platforms).

Limits

Needs Node 20.12 or later. Codex sends a credential only from its own login, so an `OPENAI_API_KEY` that is only exported in your shell is not sent. Codex cost is measured per request; no Codex A/B yet. OpenCode and Pi need your own API key.

```
npx @context-mode/cli
```

It does five things:

1. Signs you in, in the browser, if this terminal is not signed in yet.
2. Finds the apps on this machine.
3. Asks which of them to connect.
4. Writes each one's config and keeps a backup of the old file.
5. Sends one test request per agent, prints one line for each, then prints the console address.

Start free: 10,000 requests, every feature, no card. When the free requests run out, requests stop until the 1st of next month: see [Plans and limits](https://contextmode.ai/docs/plans-and-limits). Your own Claude or OpenAI account still pays the model.

Restart your app, or start a new session. Quit a desktop app fully (Cmd+Q) and open it again. Then open [the console](https://console.contextmode.ai) to watch each request's tokens, cost and saving.

## Your app

Install the app first, with its makers’ own install. Then run its Context Mode command. `--agent all` connects Claude Code and Codex only. Pick Claude Desktop, Codex Desktop, T3 Code, OpenCode or Pi in the CLI’s list, or name it with `--agent`.

Pick your app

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

The gateway does not turn features on or off by app. Context Saving, Code Mode, Active Context, Recall, Memory, Skills, Instructions and Search reach every request from every app. We read that in the gateway code; our live tests ran on Claude Code and Codex. Protect blocks calls in Claude Code and Codex. In Pi it only records them. Session resume works in Claude Code and Codex. Our benchmarks ran on Claude Code, so their numbers are for Claude Code only.

## What it writes

Claude Code, in `~/.claude/settings.json` under `env`:

```
"ANTHROPIC_BASE_URL": "https://gateway.context-mode.com",
"ANTHROPIC_CUSTOM_HEADERS": "x-cm-device-key: cmdk_…",
"ENABLE_TOOL_SEARCH": "true"
```

Claude Code turns tool search off for any base URL that is not Anthropic's and then sends every tool in full. `ENABLE_TOOL_SEARCH` turns it back on.

Codex, in `~/.codex/config.toml`:

```
model_provider = "context-mode"

[model_providers.context-mode]
name = "context-mode"
base_url = "https://gateway.context-mode.com"
wire_api = "responses"
requires_openai_auth = true
http_headers = { "x-cm-device-key" = "cmdk_…" }
```

Codex sends a credential only from its own login. A ChatGPT login and an API key both work. An `OPENAI_API_KEY` that is only exported in your shell is not sent, so the CLI tells you to run `codex login --with-api-key`.

Codex Desktop reads the same `~/.codex/config.toml`, so one write covers both. T3 Code gets the Claude Code file and the Codex file above. Claude Desktop, OpenCode and Pi each get their own entry: see [What setup writes](https://contextmode.ai/docs/cli#what-setup-writes) in the CLI reference.

## Codex

Codex gets the same gateway as Claude Code: [Context Saving](https://contextmode.ai/context-saving), [Protect](https://contextmode.ai/protect), [Memory](https://contextmode.ai/memory), [Skills](https://contextmode.ai/skills), [Search](https://contextmode.ai/search), [Session resume](https://contextmode.ai/session-resume) and [Active Context](https://contextmode.ai/docs/active-context). Both clients share one store per account, so a fact you state in one is there in the other, and `codex resume` can open a session that started in Claude Code.

**Protect and the Codex sandbox.** OpenAI's Codex docs say sandboxing and approvals are different controls that work together: the sandbox defines technical boundaries, and the approval policy decides when the agent must stop and ask before crossing them ([Codex sandboxing](https://developers.openai.com/codex/concepts/sandboxing.md), read 2026-10-01). Protect is a third check, on the gateway. It checks each call Codex makes, including `exec_command`, `apply_patch`, tool-server calls and the tool-server resource calls `read_mcp_resource`, `list_mcp_resources` and `list_mcp_resource_templates`, alone or inside one exec call, before Codex runs it. Protect reads the call, not the program, so keep the sandbox on, for example in workspace-write. See [Protect docs](https://contextmode.ai/docs/protect).

**Codex cost.** The gateway reads the token counts OpenAI returns at the end of each Codex response: input, cached input, output and reasoning. It prices them at OpenAI's list price ([OpenAI pricing](https://developers.openai.com/api/docs/pricing), read 2026-10-09). With a ChatGPT login you pay for a plan, not per token, so the console shows this as equivalent API cost. A model with no listed price shows no dollar amount.

**Codex saving.** The console counts the tokens the gateway kept out of a Codex request when it can count them on both sides, for example a large tool output, and prices them at the model's input price, or at its cached-input price when Codex's own cache would have held them. It does not count the tools and instructions the gateway adds, because OpenAI does not publish how it counts them. So the Codex saving shown is a lower bound.

**Codex A/B.** We have not run a paired Codex A/B, so we quote no Codex saving percentage.

## The device key

Sign-in gives this terminal a device key. It is stored in `~/.context-mode/credentials.json` and never printed. If you switch Claude or OpenAI accounts, the key stays, so your data stays in one workspace. The gateway removes the header before a request goes to Anthropic or OpenAI.

## What the CLI promises

- It shows the change and asks before it writes.
- It copies the old file to `<file>.cm-setup-bak-<timestamp>` first.
- It never replaces a different base URL or Codex provider unless you say so.
- Run it again with nothing to change, and it writes nothing.

## Try it

After you connect, give your agent these three requests, in order. Each shows one part of Context Mode Gateway: [Memory](https://contextmode.ai/docs/memory), [Recall](https://contextmode.ai/docs/recall) and [Search](https://contextmode.ai/docs/search).

A long job

```
Move this project from Jest to Vitest. Convert every test file, fix the config, run the suite after each batch, and tell me what is left.
```

A long job. Memory keeps the plan and the file list across many steps.

Pick up yesterday

```
Pick up where we stopped yesterday on the Jest to Vitest move. What is done, what is left, and which test was failing?
```

A fresh session. Recall brings back yesterday's work, so you skip the re-explaining.

Earlier in the week

```
Which date library did we choose on Tuesday, and why did we reject the other two?
```

Search reads your past sessions and answers from them.

## Commands

| Command | What it does |
| --- | --- |
| npx @context-mode/cli | Sign in and connect agents |
| login | Sign in this terminal |
| setup --agent claude\|codex\|all | Write agent config again. Also `claude-desktop` , `codex-desktop` , `t3code` , `opencode` and `pi` . `--dry-run` shows the change, `--check` only reports. |
| status | Who this terminal is signed in as, and each agent's setup |
| doctor | Check config, the gateway and the device key |
| logout | Sign this terminal out and revoke its device key |
| disconnect | Take Context Mode out of each connected app |

Each command runs as `npx @context-mode/cli <command>`. It needs Node 20.12 or later. Every option, exit code and file change is in the [CLI reference](https://contextmode.ai/docs/cli).

[Open the console](https://console.contextmode.ai) [What it is](https://contextmode.ai/docs)
