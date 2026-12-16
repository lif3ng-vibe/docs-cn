Recall

# All-day sessions. *No compaction.*

The model gets your recent work and an index of the rest. Older details are looked up word for word, not summarized away.

[Get started free](https://console.contextmode.ai/login) [Read the docs](https://contextmode.ai/docs/recall)

Try it

What the model gets After a pause Looking back

Your agent sends *system prompt* *tools* *the full history*

The model gets *system prompt* *tools* *memory block* *index of older work* *recent work, unchanged*

Older work goes to the archive, word for word.

```
context-mode · picked up after a 2 h pause, full history kept
```

After a long pause, the prompt is rebuilt shorter.

```
context-mode · recalled 2 items from 2 days ago (a decision, src/billing/quota.ts)
```

The agent reads older work back when it needs it.

How it works

## Nothing summarized. *Nothing lost.*

1. 01 **Your agent sends everything** As usual. Your client keeps its full history.
2. 02 **Older work is archived** Word for word, found by id, words or time.
3. 03 **The model looks it up** When it needs an early detail.

Proof

## One long session, *run twice.*

Cost per session, 200K window

Direct Context Mode

37.6% lower

Cost per session, 1M window

Direct Context Mode

59.0% lower

Early details answered exactly

Direct **4 of 10** Context Mode **9 of 10**

5 more

Compactions

Direct **3** Context Mode **0**

none

Pre-registered paired runs, Claude Opus 5.5, 2026-10-03 and 2026-10-04. Data: [200K window](https://contextmode.ai/benchmarks/recall/200k-r2/ab.json), [1M window](https://contextmode.ai/benchmarks/long-session/amendment-4/ab.json). [Method and sources →](https://contextmode.ai/docs/recall#evaluation)

Features

## Made for long sessions.

**Kept 90 days**

By default. Forget a project to delete it.

**Lookups you can see**

The console lists each read.

**Sub-agents too**

A line a sub-agent read can be found later.

Use cases: [All-day session](https://contextmode.ai/use-cases/all-day-session) · [Search past sessions](https://contextmode.ai/use-cases/search-past-sessions)

## One session, *all day.*

*npx @context-mode/cli* connects your agents. 10,000 requests free, no card.

[Get started free →](https://console.contextmode.ai/login) [Read the docs →](https://contextmode.ai/docs/recall)
