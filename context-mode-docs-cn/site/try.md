# Try the *saving* with your key

Pick a CI job. See the measured saving. Then run the same job with your own key in about a minute.

CI job CI failure fix @mention fix Issue triage

Direct Context Mode

less per run, measured

· [proof](https://contextmode.ai/benchmarks/ci/live-1204/RESULTS.md)

Your Anthropic API key

The key stays in this tab. It goes to Anthropic and to the gateway as the `x-api-key` header, like any client. The gateway never stores or logs it.

No key to paste? [Run it in your own repo](https://github.com/contextmode/ci-agent-bench/generate). Your key stays with you.

| Step | Direct | Context Mode |
| --- | --- | --- |

Published Yours

Each route ran three different tasks back to back. The saving is on tasks B and C, which read the prefix task A wrote. Cost is the usage Anthropic returned, at list price. The recorded output tokens are priced the same on both routes.

Runs per day:

### Next

```
npx @context-mode/cli login
npx @context-mode/cli ci init
```

[Sign up free](https://console.contextmode.ai/login) [Plans](https://contextmode.ai/pricing)

**What runs**

Recorded headless CI runs on public repositories. The page sends each recorded request to Anthropic directly and to the gateway, with a one token answer, so you pay only for input tokens. Nothing is installed and nothing is sent to GitHub. The files are public at a pinned commit; the page checks every sha256 before it runs.

[Published results](https://contextmode.ai/benchmarks/ci/live-1204/RESULTS.md) · [Reproduce it](https://github.com/contextmode/ci-agent-bench/blob/main/reproduce/README.md)
