---
title: "Armin Ronacher and Mario Zechner on Coding With Agents"
slug: "armin-ronacher-and-mario-zechner-on-coding-with-agents~fn8vd"
type: "post"
description: "Armin Ronacher (Flask) and Mario Zechner (Pi) on where agents fall short, why verification is overrated, how much code they still read, and dark factories."
updatedAt: "2026-11-24T08:52:26.632Z"
---

I sat down with Armin Ronacher, creator of Flask, and Mario Zechner, creator of Pi, to talk about how they actually code with [agents](https://www.aihero.dev/ai-coding-dictionary/agent). Both have been in open source for around 20 years, and the vibe I got from them was "bearded skepticism": they use agents every day, and they still think something is missing.

## What's changed, and what hasn't

Armin thinks something shifted with Opus 5.5. You can now, "for a certain type of task, let it run much more unsupervised for longer". It works best when there's a clear target to grind towards, like a reference test suite.

Mario hasn't seen the same jump in his day job: "They still suck at system design and architecture and API design. Where they have become significantly better is orchestrating [sub-agents](https://www.aihero.dev/ai-coding-dictionary/subagent) and anything that is verifiable through tests or some other oracle."

His rule of thumb: "Anything that's ambiguous, where there is no right solution, where you need to bring in some kind of either experience, domain knowledge, or just a gut feeling, anything like that, they really suck at."

Domain knowledge changes what comes out, too. If you don't use a domain's terms, Mario says, "it will just not have access to that part of its weights that give it that domain knowledge".

## Quality when code is cheap

Armin: "I think the default behavior of software is towards entropy, towards having everything." He wants people to build ambitious software, "but not in terms of features, but in terms of quality bar".

Mario agrees: "now is the best time to actually care for quality". The trouble is that "we still haven't figured out what the engineering process with agents should look like to create quality software."

## Trust, and how much code they still read

Pi gets 40 to 50 new issues a day, and a triage bot tries to reproduce each one and propose a fix. Mario: "if that issue was also reproduced, has a test that fails with the current code and a fix that makes the test pass, I have high trust that this is good."

He still reads the diffs that touch Pi's core: "my superpower is that I know the code base of Pi. And I still know the code base of Pi after 12 months of agents fixing issues because I actually also look at the fixes." For less critical code, like Pi's HTML export, "I don't care what the code looks like if the end result is correct."

Armin comes at trust from a different angle. Software is "here for humans", so the question he cares about is: "how do I make the human in this loop work the best?"

## Is verification overrated?

Mario's claim from before we went live. A pile of agent-written lint rules and tests doesn't make a system good, because agents "will measure the wrong thing. Or they will measure not enough things." The same goes for proofs: "You just shouldn't have a sense of security just because there's a bunch of lean code on your disk which doesn't even prove what you think it proves."

Armin tried a Lean proof on parts of Pi. His finding: verified code "ends up being another artifact for the agent to look at", not something that "fundamentally constrains the agent".

What Mario does use is adversarial review across [model](https://www.aihero.dev/ai-coding-dictionary/model) families, which he calls "insurance against my laziness": "you take different model families and have them each review the same thing with the same inputs and you will get super different answers". The catch is that reviewers get "overzealous", so you still have to filter what they find with your own judgment.

Armin adds that models lean towards defensive code everywhere, when "simpler systems tend to be easier to understand over time".

## Running away from understanding

Mario: "what the industry is trying to do here at the moment is running away from understanding. And I don't get that." Or, put more bluntly: "if you do not have to understand anything anymore, what use are you for?"

Armin's years running SaaS taught him what matters when things break: "Ideally, the software was written in a way where not doing anything doesn't make it worse."

## Juniors, jobs and dark factories

For juniors, Mario says "learning fundamentals and talking to your peers will actually give you that kind of experience you need to be effective at directing your agents", and "Discipline is probably the one thing you need the most if you want to succeed."

On jobs, he doesn't soften it: "I think for a lot of tasks in software, you don't need humans anymore." His way to stay valuable is people: "Historically, we neckbeards try to avoid talking to other humans. And I think that's the one thing that will actually up your value in the market." Armin's view: if you feel you "have to justify what you're doing, vibes are off, really".

On [dark factories](https://www.aihero.dev/ai-coding-dictionary/dark-factory), Mario: "If somebody can make that work and it has economic value, then it would exist. I have not seen it existing yet."

## How they're holding up

Armin: "I definitely don't sleep enough." Mario is calmer: "I'm not sleepless because of AI anymore." He also doesn't think anyone has cracked it yet: "I don't see anyone succeeding yet, not in a way where I say this is the new pattern and you should follow it."

## Chapters

- 0:00 Introductions
- 2:10 The Post-Opus 5.5 Era
- 6:29 Where Agents Fall Short
- 10:39 Advice for Juniors
- 11:49 Quantity vs Quality
- 14:50 Trusting Agents
- 19:48 How Much Code They Still Read
- 22:04 Is Verification Overrated?
- 26:55 Adversarial AI Review
- 30:42 System Design by Feel
- 34:32 Running Away From Understanding
- 36:51 Justifying Your Job
- 40:52 Dark Factories
- 43:36 How Tired Are You?
- 46:20 Wrap-Up

