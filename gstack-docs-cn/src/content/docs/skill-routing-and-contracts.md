---
title: "技能路由与技能契约"
---

三个 Claude Code 钩子，帮模型真正跑起 gstack 的技能（GST-1088、GST-3110）；三者也都运行在 Codex 上（[Codex](#codex)）。破坏性命令检查默认开启；技能路由与技能契约默认关闭（在 Claude Code 上用 `./setup --skill-contracts` 或 `./setup --skill-routing` 选择加入，在 Codex 上用 `./setup --host codex --skill-contracts` / `--skill-routing`；见[开启或关闭](#turn-them-on-or-off)）。每个开关只有一个默认值，即 `lib/skill-route.ts` 里的 `SWITCH_DEFAULT`；`gstack-config defaults` 会打印它。三者全关时什么都不变。那些在运行中途守住单条技能规则的选择加入门禁（/plan-ceo-review 与 /autoplan 门禁）在 [skill-gates.md](https://github.com/garrytan/gstack/blob/main/docs/skill-gates.md) 里。

- **技能路由**（`skill_routing`，一个 UserPromptSubmit 钩子，默认关闭）。启用后，当一条提示词匹配上某个已安装技能的 `triggers:`，钩子会加一行点名该技能的上下文，例如 "this request fits /build-check. Run /build-check with the Skill tool before you start"。
- **技能契约**（`skill_contracts`，一个 Stop 钩子，默认关闭）。一个技能可以声明它完成之前必须存在的产出。启用后，当模型试图在没有这些产出的情况下收工，钩子会拦一次并点名缺了什么。离线验证（`gstack-skill-contract check|report`）无论 Stop 钩子注册与否都能工作。
- **破坏性命令检查**（`destructive_guard`，一个挂在 Bash 与 PowerShell 上的 PreToolUse 钩子，默认开启）。即 /careful 的检查，在每个会话里运行，不需要模型加载 /careful：见[下文](#destructive-command-check)。

## 开启或关闭

每个开关按此顺序解析，先设置的那个胜出：

1. `./setup` 旗标：`--skill-routing` / `--no-skill-routing`、`--skill-contracts` / `--no-skill-contracts` 与 `--destructive-guard` / `--no-destructive-guard`（也支持 `--skill-routing=on|off`）。旗标会存进配置，升级后仍然保留。
2. 环境变量：`GSTACK_SKILL_ROUTING`、`GSTACK_SKILL_CONTRACTS` 与 `GSTACK_DESTRUCTIVE_GUARD`（`on` 或 `off`）。不保存。
3. 配置：`gstack-config set skill_routing on|off`、`gstack-config set skill_contracts on|off` 与 `gstack-config set destructive_guard on|off`。
4. 默认值：`lib/skill-route.ts` 里的 `SWITCH_DEFAULT`，唯一写下它的地方。setup、各钩子、`gstack-config get|list|defaults` 和 `gstack-skill-route --default <switch>` 读的都是它。

`on` 也接受 yes、true 和 1；`off` 接受 no、false 和 0。遇到其他值，setup 会告警、该次运行使用默认值且不保存；钩子遇到这类值同样使用默认值。一份存在却读不了的配置文件会让 setup 与钩子把三个钩子全部关掉，无论默认值是什么，因为它可能存着你设过的 `off`。

只有开关为 on 时 setup 才注册钩子，首次注册时打印一行说明，开关为 off（或带 `--no-team`）时移除注册。

- **关闭一个已注册的钩子**对下一条提示词即生效，无需重跑 setup，因为每个已注册的钩子都在运行时读取自己的开关：

      gstack-config set skill_contracts off
      gstack-config set destructive_guard off
      gstack-config set skill_routing off

- **从默认安装把一个默认关闭的钩子（`skill_contracts` 或 `skill_routing`）打开**需要两步——设置配置并经 setup 注册钩子（只有配置或环境变量值时，还没有已注册的钩子去读它；Stop 钩子未注册时 `gstack-config set skill_contracts on` 会提醒你）：
  - **Claude Code：** `./setup --skill-contracts`（或 `gstack-config set skill_contracts on && ./setup`），`./setup --skill-routing` 同理。
  - **Codex：** `./setup --host codex --skill-contracts`（或 `--skill-routing`），然后在 Codex 的 `/hooks` 提示里信任这些钩子。
  - **只改环境变量**、不写入配置：运行 setup 时和宿主会话的环境里都传 `GSTACK_SKILL_CONTRACTS=on`（或 `GSTACK_SKILL_ROUTING=on`）。

**升级。** 每个开关的默认值只在你从未在配置里设置过它时生效。运行 `./setup`（或 `/gstack-upgrade`）会注册 `destructive_guard`，除非你把它关掉；并移除此前默认安装的 `skill_contracts` 或 `skill_routing` 钩子，除非你明确选择加入过（默认安装的 `skill_contracts` 钩子第一次被移除时打印一次性通知）。你此前经旗标、`gstack-config` 或环境变量保存过的任何显式 `skill_contracts: on`，都会先于默认值被读取并保留。

关闭开关是给人看的。Stop 钩子给模型看的文字从不提它。

## 宿主支持

| 宿主 | 路由钩子 | 契约 Stop 钩子 | 破坏性命令检查 | 说明 |
|---|---|---|---|---|
| Claude Code | 是 | 是 | 是 | 由 `./setup` 注册进 `~/.claude/settings.json` |
| Codex | 是 | 是，但没有 /review 的专科评审者一项 | 是，在 Claude Code 会询问的地方直接拒绝 | 由 `./setup --host codex` 注册进 `${CODEX_HOME:-~/.codex}/hooks.json`（Codex 0.170 或更新）。Codex 只在你信任之后才运行它们：见 [Codex](#codex) |
| OpenCode、Cursor 及其他宿主 | 否 | 否 | 否 | gstack 不在这些宿主上注册钩子。`gstack-skill-contract check` 仍可用于 Claude Code 转录或 Codex rollout |

## 路由

钩子把提示词对照每个已安装 `SKILL.md`（`~/.claude/skills/*/SKILL.md`，或 `$CLAUDE_CONFIG_DIR/skills`）的 `triggers:` 列表打分。它不做模型调用、不发网络请求，同一提示词永远得到同一答案。

- 当触发词的整个短语出现在提示词的同一句话里时得 1 分。否则它按其内容词（去掉常见词、做轻度词干归并，所以 "failing" 匹配 "fails"）在同一子句内 8 个词的窗口里共同出现的比例打分（不被句读标点、换行或子句断点隔开，比如 ", then"、", while"、", because"）。打分时 "pull request"、"pull requests" 及其连字形态都算作 "PR"。内容词塌缩成一个词的触发词（"make it green"、"is it green"）只按整个短语计（#4971）。
- 一份 bug 报告满是日常词（find、test、run、site）和缺陷词，它们自己加起来永远不构成一次请求。只部分出现的触发词，需要在它共享的词里有它自己一个五字母以上的词（缺陷词除外）："pip cannot find the package and the install fails" 不再匹配 "find bugs on site"。缺陷类触发词在 bug 报告上仍然跨句匹配；其他所有非短语匹配都要求它的词出现在同一子句的 8 个词之内，所以零散的 "run ... check" 或 "call site ... regression tests" 提示词不再被路由（GST-3123、#4971）。
- 在 gstack 自有技能里，只有 /review、/qa、/build-check 和选择加入的 /digital-twin（装了的话）会被路由（/investigate 在被删之前也可以，GST-1717）。在 d7 检查（PR #3912）里，对全部 gstack 技能的触发词打分，会把 32 条不合身的 Terminal-Bench 提示词中的 17 条送到某个技能，阈值 0.66；只路由当时那四个可路由技能则只送出 4 条。其余 gstack 技能等着自己的触发词评审。
- 任何其他已安装技能，只要在自己的 SKILL.md 里列出 `triggers:`，也会被路由（GST-3123）。除 gstack 外没有宿主读这个字段，所以写上它就是技能请求 gstack 路由它的方式。一个技能属于 gstack 自有，当它的目录里有 `.gstack-owned`、它的 SKILL.md 链接进 gstack 的检出，或它的名字是 gstack 生成或作为别名安装的名字之一。用 gstack 风格模板构建、带同一份生成文件横幅的技能，不算 gstack 自有。
- 一个已安装技能的触发词只有在以下条件满足时才被使用：名字只含字母、数字、`_`、`:` 和 `-`；列出的触发词至多 12 条、每条至多 200 字符；且每条触发词只含字母、数字、空格和 `. , ' ? ! / -`。否则整个技能被跳过，并在 `gstack-skill-route --explain` 和路由日志里点名，这样触发词文本无法逃出它的引号、也无法往钩子的那行里加标记或 shell 字符。引号里的触发词仍是技能作者自己的措辞，所以只安装你信任的技能。
- 其他已安装技能的触发词至少要含两个内容词；一个缺陷词无论怎么拼都只算一个词，所以 "error"、"the crash" 和 "error exception" 各算一个。更短的触发词被同样方式跳过并点名，技能保留它的其他触发词（GST-3142）：否则一个孤零零的缺陷词就会认领大多数 bug 报告。
- 达到阈值 0.66（两词触发词的两词齐全，或三词中的两词）的技能按分数排序；同分时 gstack 自有技能在前，只读评审技能排在 /build-check 这类会改动的技能之前，再看匹配词更多的触发词，最后看名字。注入行点名得分最高的技能，或前两名不同的技能："this request fits /build-check or /notes. Run the one that fits better ..."。
- 没有哪个已安装技能仅因为 bug 报告提到修 bug 就被点名：其他已安装技能里，只点名缺陷及其修法、再无其他的触发词（"fix this bug"、"reproduce the bug in a test"）什么也不路由，而点名自己目标的触发词（"fix lint errors"、"fix postgres bugs"）仍路由那一类修复。这类触发词被悄悄丢弃：`gstack-skill-route --explain` 和路由日志都不把它列为问题，技能保留其他触发词。在 gstack-evals#426 之前，钩子会在每份 bug 报告上单独点名这类修 bug 技能（prove-it 之类）（GST-3237），且当它与某个 gstack 技能同时过线时排第一。在那次对 Opus 5.5、GPT-6.2 Sol 和 particle-1 上 183 个真实 Python bug 的预注册测试里，修 bug 技能的步骤在 80% 的会话里被照做，而无技能时只有 3%，但修好的 bug 并没有更多（-1.5 个百分点，95% 区间 -3.8 到 +0.9），于是 gstack 删掉了这条规则。装上 prove-it 之后，路由器 fixtures 里的每条提示词的路由结果都与不装它时一致。
- 一份缺陷报告仍然按触发词路由，但绝不路由到 /review 或 /qa，除非它以相同顺序保留其触发词的词、用其他小词替换触发词里的其余部分、且不要求修复（"review my PR, the login page is broken" 保住 /review，"find bugs on my site" 保住 /qa；"the site crashes during the smoke test" 和 "a PR review page throws TypeError" 两者都不点名）：三份说 "we test the site" 或 "find"、"broken" 的长篇初稿报告被送去了 /qa（GSTA-759）。"Test the site and fix what you find" 不报告缺陷，保住 /qa。
- 一条提示词凭一个强信号读作 bug 报告：一个说哪里出错的词（bug、crash、hang、stuck、leak、wrong、incorrect、unexpected、regression 之类），一个异常名如 `ValueError`，动词 fix，issue 模板的预期或实际小标题（"expected behavior"、"steps to reproduce"、"correct output"），一个失败动词（"fails"、"failed to"、"doesn't work"），一处 "should X, not Y" 或 "should X, but Y" 的纠正，一次回归（"started with 0.19"、"used to work"、"no longer"），一个安全漏洞或丢失的数据。功能请求把 error、exception 和 failure 当名词用（"add error handling"、"a custom exception class"），所以这些词、被否定的动词或 "never"、"should" 或 "must"、"instead of" 加一个说不想要的结果的词（lost、ignored、dropped、twice）都是弱信号，而且需要两个不同的弱信号。一个请求，若其标题（它的第一行，或当该标签之外没有点名缺陷时、其第一个标签如 `<task>` 内的第一行，单独成立）以一个索取新东西的词开头（"[Feature]"、"feat:"、"Enhancement"、"Add"、"Support"、"Allow"、"Implement"、"Introduce"、"Provide"、"Expose"、"New"），就不是 bug 报告，无论正文提到什么错误，除非标题自己点名了一个缺陷（任何强或弱信号、动词 fix，或一种错误状态如 "returns 404"），或正文要求修复，或正文遵循 issue 模板（steps to reproduce、expected 或 actual behavior）。功能词领头一个名词短语、后接一个说发生了什么的动词的标题（"Support page shows a blank screen"、"New users see a blank dashboard"、"New tab is empty"）说的是症状，所以不是功能标题。gstack-evals 就是这样抽取它的不合身任务的（GEVA-558）。在 `test/fixtures/skill-route-feature-title-probes.json` 的 34 个探针上（该规则写下之前已修好），18 份 bug 报告全部读作 bug 报告，16 条功能请求里 15 条不读作；那条漏判——一个说 "no longer" 的功能标题——已列在测试里。`test/fixtures/skill-route-plain-prompts.txt` 的 60 条朴素提示词没有一条读作 bug 报告。在 60 条初稿合成提示词上（`test/fixtures/skill-route-synthetic-first-draft.json`，内留：上述规则是在读完它们之后写的），46 份 bug 报告里 42 份读作 bug 报告，14 条功能请求里 1 条读作。把提示词读作 bug 报告本身不点名任何技能：它让报告避开 /review 与 /qa（见上），并决定缺陷词是否算日常词。
- bug 报告用来称呼缺陷的词（error、exception、traceback、crash、fails、failure、broken、regression、incorrect、wrong、defect，以及 `ValueError` 这类异常名）按 "bug" 计分，所以 "parse_one raises ValueError, please fix" 匹配上 "fix this bug" 触发词。路径与标识符保持完整（`site-packages`、`src/review.ts`、`max_retries`），所以 traceback 里的路径永远匹配不上触发词的词。
- 触发词打分与显式修复请求的检查用的是用户的请求正文。路由之前，钩子剥掉宿主注入的系统包裹（`<system_instruction>`、`<system-instruction>`、`<system-reminder>`、`<system_reminder>`、`<side-sessions-event>`、`<side_sessions_event>`），同时保留它们之外的全部用户文本（#4971、#4990）。它还跳过可识别的 PR 标题与描述、diff、提交日志和引用块，这样 PR 正文里 "make the tests pass" 这类短语不会被当成指令。后续要求修 bug 或跑检查的请求仍然算数。Markdown 代码（反引号行内代码与 CommonMark 认定的围栏代码块）同样不参与打分（#4564）："Run `gh pr review 123`" 匹配不上 "review this pr"，但 "run the checks, then `git push`" 仍可匹配 "run the checks"。请求代码里的异常名（`KeyError`、`NullPointerException`）仍可算缺陷信号。
- 同一技能的两个触发词在分数和词数上打平时，整短语匹配者胜。
- 路由器剥掉系统包裹、代码和可识别的粘贴内容之后，当请求正文超过 5,000 字符时，只对开头 4,000 与结尾 1,000 字符打分。在 GST-3110 之前，长提示词（超过 8,000 字符）从不被路由。
- 以 `/` 开头的提示词（你已经选好了技能）从不被路由。
- 没有真人输入的消息从不被路由：Claude Code 还会在来自另一会话的消息（`<cross-session-message …>`）、后台 agent 或命令的回交（`<task-notification>`）以及子代理的回交（`Another Claude session sent a message:` 一行和一个 `<agent-message …>` 块）上运行钩子，否则一份满是 "tests" 和 "review" 的同级报告就会被路由到 /build-check 或 /review（#4423、#4801）。消息负载里没有标记这类轮次的字段，所以钩子读取文本开头的包裹并记 `reason=agent-message`。
- 以过去时提到或汇报触发词不算请求它（#4802、#4971、#4990）。只含名词短语的触发词（"code review"、"pre-landing review"）、词序错乱的触发词（"pr review"、"the checks already run"）、领头的祈使词是停用词且无活短语的非 bug 触发词（"make the tests pass"）、动作动词只以过去时或屈折形式出现的非 bug 匹配（"load test (65 of 65) passed"、"I reviewed my changes"、"CI runs a check"），或正文超过 4,000 字符的提示词里的任何非 bug 匹配，只有当持有活的（非过去时）匹配的子句在请求这份工作时才路由：同一段里说了 please、"can you"、"let's" 或 "I need"，或以请求动词开头（"do a code review"、"run a code review on my branch"），或以触发词本身作为命令开头（"fix lint errors in src"、"run the checks"），或用了光杆名词短语简写（"code review"、"pr review?"）。被动使役请求（"Can you get this PR reviewed?"）仍然路由，而过去时的结果汇报与解释性从句（"Please explain why a helper's load test (65 of 65) passed against the wrong list"）哪里都不路由并记 `reason=mention`。短的祈使提示词（"review my changes"、"look over my diff"、"make the tests pass"）照旧路由。如果路由还是碍你的事，`gstack-config set skill_routing off` 可以关掉它。
- 注入的那一行点名它的来源与关闭开关，并请模型用一句话告诉你 gstack 路由了这条请求。

钩子取代的是 gstack 曾经提供给你项目 CLAUDE.md 的 `## Skill routing` 章节。在 Claude Opus 5.5 上的一次预注册测试（gstack-evals#415）里，仅凭钩子就有 60 场中的 45 场和 60 场中的 48 场无人值守会话加载了修 bug 技能，超过 CLAUDE.md 章节做到的 60 场中的 39 场，于是 gstack 停止提供该章节。旧版 gstack 加的章节继续有效；gstack 从不编辑它，你可以删掉。

### 演练

`gstack-skill-route --explain` 展示钩子会做什么，开关开或关都行。它从不注入任何东西。

    $ gstack-skill-route --explain "run the checks and make it green"
    switch: skill_routing off (default)
    threshold: 0.66
    skills: 63 scanned in /home/you/.claude/skills
    candidates:
      1.00  /build-check  "run the checks" (2 words, gstack)
      0.50  /review  "review my changes" (1 words, gstack)
    route: /build-check
    hint: gstack skill routing (UserPromptSubmit hook; ...

加 `--json` 得到机器可读的答案，或加 `--threshold <n>` 看另一个阈值。`GSTACK_SKILL_ROUTE_HINT=name|step|contract` 选择 d6 试点对比的提示措辞：只给技能名（默认），或加技能的第一步，或加它的契约。step 与 contract 风格只引用 gstack 自有技能，它们的文本随 gstack 检出发布；对其他任何技能，注入行都是默认那一条，这样已安装技能的正文或契约文本不会未经检查就到达模型（GST-3142）。

### 路由日志

每个决定在 `$GSTACK_STATE_ROOT/hooks/skill-route.log` 里是一行：会话、事件（`routed`、带原因的 `no-route`，或错误）；路由时是技能、分数、匹配上的 `trigger`（技能自己的短语，绝不是你的原话）及其 `source`（`gstack`，或已安装 SKILL.md 的路径），第二个技能时附 `also=`；路由或 `no-route` 时是提示词长度（`chars=`）及其 `kind`（`typed`，或 agent 消息进来的包裹形态：`agent-message`、`cross-session-message` 或 `task-notification`）；错误时是该会话的 `failures=<n>`。日志从不存提示词文本（#4805）。出错时钩子什么都不打印、以 0 退出；它从不拦下提示词。

<a id="destructive-command-check"></a>
## 破坏性命令检查

`./setup` 把 `hosts/claude/hooks/destructive-guard-hook` 注册为挂在 `Bash|PowerShell` 上的 PreToolUse 钩子。它运行 `careful/bin/check-careful.sh`，与 /careful 和 /guard 加载的是同一份检查，所以模型从未加载 /careful 它也会触发。它的裁决就是检查自己的裁决：破坏性命令族（`rm -rf`、`DROP TABLE`、`TRUNCATE`、force-push、`git reset --hard`、`kubectl delete` 及 /careful 表里的其余命令）之前 `ask`，你随时可以批准；三种灾难形态无论命令怎么包装都 `deny`（对 `/`、你的家目录或系统或个人文件夹的递归删除；对 `main`、`master` 或默认分支的强推；对整块磁盘的裸写或抹除）。ask 的理由是给你读的，会附上 `(gstack's destructive-command check, on in every session; off: gstack-config set destructive_guard off)`；deny 的理由是给模型读的，从不提关闭开关。在没人盯着的会话里（`claude -p`，Claude Code 标记为 `CLAUDE_CODE_ENTRYPOINT=sdk-cli`；Agent SDK 程序，标记为 `sdk-py` 或 `sdk-ts`；或 `gstack-session-kind` 报告为无头的会话），ask 会等一个永远不来的回答，所以钩子把同样的理由当作警告打印并放行命令——这与检查关闭时的行为一致；deny 仍是 deny。每次 Bash 调用约花十分之一秒，对 `git status` 或 `ls -la` 这类平实只读命令不到一半：当命令没有引号、管道、变量或其他 shell 语法，以列明的只读程序开头，不含检查要找的词，且不存在 `careful-patterns.txt` 时，钩子自己回答 "nothing to check" 而不启动检查（`lib/careful-prefilter.ts`）。钩子从不自己询问或拒绝，而当 `check-careful.sh` 与那些规则核对时所用的版本不一致时，它什么都不放行。

在 Agent SDK 程序里，没有权限回调的 ask 会被直接拒绝（用一次真实 SDK 运行核对过），这正是 SDK 会话会拿到警告的原因。一个有人通过权限回调回答 ask 的 SDK 宿主，应设 `GSTACK_SESSION_KIND=interactive` 来保留它们，即便设了 `CI=1` 它也胜出；Conductor 自身会被识别。用其他方式驱动 Claude Code 且无人应答的宿主（一个 CI 作业、一个评测运行器）应设 `GSTACK_SESSION_KIND=unattended`，钩子就会以同样方式把 ask 变成警告。

钩子每次运行都读取 `destructive_guard`，所以 `gstack-config set destructive_guard off` 对下一条命令即生效。它关闭时，/careful 与 /guard 仍加载它们自己的会话钩子。

<a id="codex"></a>
## Codex

`./setup --host codex`（或当 `codex` 在你的 PATH 上时的 `./setup --host auto`）默认在 `${CODEX_HOME:-~/.codex}/hooks.json` 里注册两个钩子，各在自己的 matcher 组里：挂在 `Bash` 的 `PreToolUse` 上、10 秒超时的破坏性命令检查，和挂在 `apply_patch` 的 `PreToolUse` 上、10 秒超时的 `/freeze` 编辑边界钩子；打开 `skill_contracts` 会再加挂 `Stop` 上、10 秒超时的契约钩子（与 Claude Code 一样），打开 `skill_routing` 会再加 `UserPromptSubmit` 上、5 秒超时的路由。同样三个开关、同样顺序，在两个宿主上开关路由、契约与破坏性命令检查；`/freeze` 钩子在你用 `/freeze` 设边界之前是空操作（你一跑 `/unfreeze` 它就停）。Codex 另有自己的两个控制项：`/hooks` 里每个钩子的开关，以及 `config.toml` 里一次性管住所有钩子的 `[features] hooks = false`。在原生 Windows 上，Codex 经会话 PowerShell（`pwsh.exe` 或 `powershell.exe -NoProfile -Command`）运行 `commandWindows` 覆盖项，所以 setup 写下的是一条平实可读的、对 Git Bash 的 PowerShell 调用（`& '<git-bash>' --noprofile --norc -- '<hook>'`，把 Bun 目录与所需 shell bin 目录前置进 `$env:PATH`，用单引号字面量、不带编码载荷），拷贝的 Windows 运行时根目录跟随 `.source-path`，路由与契约钩子由此找到 gstack 的技能元数据。重跑 setup 会就地更新旧的裸脚本注册；在依赖它们之前，先在 Codex 的启动提示或 `/hooks` 里审阅并信任更新后的钩子。

**你只信任一次。** Codex 只在你信任之后才运行钩子，未信任的钩子会被静默跳过。这份信任 setup 从不代写。它打印一行，点名新增未信任钩子的数量（例如默认时是 "gstack added 2 Codex hook(s); trust them at Codex's startup prompt or in /hooks"，开了 `skill_contracts` 或 `skill_routing` 之一时是 3，两个都开时是 4），下次启动 Codex 时它会显示 "Hooks need review"：选 "Trust all and continue"，或在 `/hooks` 里逐个审阅。`gstack-doctor` 有一行 `codex hooks`，说明 `config.toml` 是否为 gstack 的每个钩子持有信任条目。它只检查条目存在；从不计算 Codex 的哈希。钩子的命令或超时变化时 Codex 会重新询问，所以命令指向稳定的运行时根目录（`${CODEX_HOME:-~/.codex}/skills/gstack/hosts/codex/hooks/`），只改背后脚本的升级不会再问。Codex 还按组在文件中的位置记录信任，所以 setup 把 gstack 的组加在你的组之后、绝不重排。跑 `codex exec` 的评测与 CI 传 `--dangerously-bypass-hook-trust`。

**你自己的钩子原样不动。** Codex 0.170 在 `hooks.json` 含有它不认识的键时会跳过整个文件，你自己的钩子也在内。所以 gstack 不加任何标记键（它靠命令路径认出自己的组），把新文件对照 Codex 的 schema 检查后才移入位置，并保留 `settings.json` 有的那套：锁、`hooks.json.bak.<ts>` 备份和 `gstack-settings-hook rollback`（`GSTACK_HOOKS_FORMAT=codex gstack-settings-hook rollback`）。文件解析不了或已不符合 Codex schema、`config.toml` 解析不了，或 `config.toml` 已在 `[hooks]` 下声明了 gstack 的某个钩子（Codex 会把它跑两次）时，setup 不动文件、打印原因并继续。`codex` 缺失或低于 0.170 时，它同样跳过这些钩子并说明原因。`./setup --host codex --no-team`（不带 host 的 `./setup --no-team` 只为 Claude Code 安装，不碰 Codex 钩子；`codex` 在 PATH 上时的 `--host auto` 也会够到它们）与 `gstack-uninstall` 只移除 gstack 的组，别的一概不动。Codex 按位置记信任，移除一个你的组排在它后面的组会让你的组位移、Codex 随即不再信任它们（`codex exec` 不加询问地跳过未信任钩子）。所以 gstack 在自己原来的位置留下一个空组 `{ "hooks": [] }`，你的钩子保持原位；事件末尾的空组会被丢弃。若你自己的 handler 在同一组里排在 gstack 的 handler 之后，gstack 保持文件原样并点名让你手动删除的那个 gstack handler；然后在 `/hooks` 里重新信任你的钩子。

**Codex 上的路由**扫描 `${CODEX_HOME:-~/.codex}/skills`，按已安装 `SKILL.md` 里的 `name:` 点名每个 gstack 技能——那正是 Codex 列出、你用 `$` 提及的名字（`gstack-review` 文件夹里是 `name: review`，所以是 `$review`），触发词则取自 gstack 检出里的同一技能，因为 Codex 的副本只留名字和描述。`name:` 缺失或读不了的技能按文件夹名点名。注入行写作 "this request fits the review skill. Read and follow the review skill before you start"。以 `$`（Codex 技能提及）或 `/` 开头的提示词从不被路由。

**Codex 上的破坏性命令检查**运行同一份 `check-careful.sh`，但 Codex 没有 "ask"：它的钩子解析器拒绝 `permissionDecision: "ask"` 并放行命令。所以在交互式 Codex 会话里，检查本要询问的每条命令都改为拦下，理由让模型停下来问你。你想要它的话，在 Codex 里输入 `!` 加命令自己跑（Codex 跑 `!` 命令不过钩子），或把检查关掉。在 `codex exec` 与任何被 `gstack-session-kind` 报告为无头或无人值守的会话里，它是一条警告（`systemMessage`）且命令照跑，与 Claude Code 一样。灾难性的 deny 形态在各处都保持拦下。Codex 本身在任何钩子运行之前就已拒绝某些 `rm -rf` 命令。

**Codex 上的 `/freeze`** 把 `hosts/codex/hooks/codex-freeze-hook` 注册为挂在 `apply_patch` 上的 `PreToolUse` 钩子（Codex 0.170+ 支持）。`$GSTACK_STATE_ROOT` 里没有 `freeze-dir.txt` 时，它无输出退出、放行每个补丁。`/freeze` 或 `/guard` 一旦设了边界，钩子解析补丁里的每个目标路径（`Add File`、`Update File`、`Move to` 与 `Delete File`），按负载的 `cwd` 解析相对路径，并在 Codex 10 秒钩子超时之内、以共享的 7 秒预算在进程内逐路径检查，规则与 `freeze/bin/check-freeze.sh` 相同的失败即关闭的符号链接、词法/物理 `..`、波浪号与 Windows 规范化规则（另加一个不跟随叶子的检查，用于 unlink `Delete File` 与 `Move to` 的源路径）。冻结期间任何越界文件、任何解析不了或过大的补丁，都返回 `permissionDecision: "deny"`，在文件变更之前拦下 `apply_patch`。与 Claude Code 一样，`/freeze` 只检查文件编辑工具（`apply_patch`），不管任意 `Bash` shell 命令。

**Codex 上的契约**用同一个 Stop 钩子，每次技能运行同样至多拦一次，记录与失败即放行规则也相同；Codex 发给它同样的 `stop_hook_active` 与 `last_assistant_message` 键，接受同样的拦下应答。转录是 Codex 的 rollout 文件（`~/.codex/sessions/<yyyy>/<mm>/<dd>/rollout-*.jsonl`），检查器靠文件内容（rollout 以一条 `session_meta` 记录开头）区分它与 Claude Code 转录，从不靠路径。在 Codex 上：

- 一次**加载**是 Codex 以 `<skill>` 消息的形式把一个 `gstack-*` 技能注入对话（app server 的技能输入就是这样做的），或模型用 `cat ~/.codex/skills/gstack-review/SKILL.md` 这类 shell 命令读它。`codex exec '$review ...'` 也会把技能作为 `<skill>` 消息注入（codex-cli 0.170）；提及文件夹名而非列出的名字只是纯文本，此时技能只在模型读它时才加载。
- 一次**派遣**是对 Codex 自有 `spawn_agent` 的一次启动了 agent 的调用：其结果点名一个 `agent_id`（`multi_agent_v1` 工具），或当 Codex 在其 `collaboration` 命名空间里提供该工具时（gpt-6.1-sol 就是如此）一个 `task_name`。失败的派遣（结果两者都没点名）或其他命名空间里的同名工具不算数。对 OpenAI 模型，Codex 会加密 `collaboration` 派遣的消息（openai/codex#26210），所以简报文本不在任何 rollout 里；带 `task_name` 的一项此时认的是一次已启动、消息是密文且 agent 名字相符的 spawn（/review 的边界情况审计 pass 是 `edge-case-audit`；旧式 `adversarial` 因历史 rollout 继续接受）。明文消息仍然按 `match` 核对。
- **契约**来自 gstack 自己的那份技能副本（`<gstack>/review/SKILL.md`），因为 Codex 安装的 `SKILL.md` 只留名字和描述。
- **/review 的 `specialists-dispatched` 一项被跳过**，因为 Codex 还不跑 /review 的专科评审者。边界情况审计 pass（`edge-case-audit`）与报告的检查与 Claude Code 上相同，拦下文本在 Claude Code 点名 Agent 派遣的地方点名 `spawn_agent` 与 `wait_agent`。
- **子代理自己的 rollout 从不被检查**：它的第一条记录点名父线程。

**推理力度。** gstack 的工作流在高推理力度下表现最好。setup 不动你的 `config.toml`，只打印一条提醒；跑它们时用 `codex -c model_reasoning_effort=high` 启动 Codex。

## 契约

### Schema（版本 1）

技能在自己的 `SKILL.md` frontmatter 里声明契约：

    contract: { version: 1, items: [ { id, kind, ... } ] }

每一项都有一个 `id`（小写字母、数字、`.`、`_`、`-`）和一个 `kind`，外加可选的 `fix`（拦下文本点名的行动）与 `summary`（路由提示 contract 变体用的短语）。至多 20 项。

| kind | 字段 | 何时算满足 |
|---|---|---|
| `report_labels` | `heading`、`labels[]`、可选 `precision_gate`（布尔值） | 最后一条含该标题的助手消息，对每个 label 都有一行 `Label: value`，且没有值为空或占位符（`[...]`、`<...>`、TBD、TODO、`...`，或 `DONE \| BLOCKED` 这类模板）。对 /review（`review-report`），当没有发出 `Pre-Landing Review` 正文标题时（例如在 /learn 之后或一次后续任务答复里），一条无条件执行、非报错的 `gstack-review-log` 完成记录（`"skill":"review"`，`status`、`critical` 与 `completed` 缺席或为 `true`）同样满足该项，条件是以下全部成立：转录证明 logger 以 0 退出（它是该调用的最后一条命令，或在 `set -e` 下运行；或在一条直线命令里，紧随其后的语句是一条未重定向的 `echo` 打印 `$?` 且输出行显示 0；或它的 `2>&1` 输出经一个裸的 `tail -N`、`head -N`（`N` 至少为 2，成功收尾会全部打印）或 `cat` 管道，且该调用除 logger 自己的成功提示外什么都不打印，任何其他输出行都会拦下；跟在 `&&` 或 `||` 之后的 logger 永远不能这样证明）；若跑了 `--start review`，它取代任何更早的日志，并要求一个匹配、未被消费、非占位符的 `--finish <token>`；finish 之后仓库里什么都没变（见[记录在案的评审之后又有改动](#changes-after-a-logged-review)）；以及当 `gstack-gate-diff` 跑过时，它既不是 `UNAVAILABLE` 也不是 partial（`unread > 0`，两者都要求正文里有 `Pre-Landing Review` 的 `Gate edits:` 行），且每处受检的门禁编辑都有一条记录在案的 `gate`/`gate_id`/`action` 处置。当 `precision_gate: true` 且正文报告或 review-log 记录发出任何 `CRITICAL` 发现（`CRITICAL >= 1`）时，仍要求一次打印其 `Pre-Landing Review:` 或 JSON 门禁输出的非报错 `gstack-review-precision gate` 运行（`CRITICAL == 0` 时不要求） |
| `selected_specialists_dispatched` | 可选 `marker`、`empty_marker` | 选择行打印在一条助手消息或一个 Bash 结果里（绝不是抓取来的页面或文件），它点名的名字是朴实的（字母、数字、空格、`_`、`.`、`-`，至多 40 字符），且它点名的每个专科评审者都有一次提及它的 Agent 派遣。marker 是字面文本，其中的整词 N 代表一个数字；默认是 `Dispatching N specialists:`（也接受单数/变体的选择措辞、直接的专科 Agent 派遣、50 行以下的按 diff 大小跳过，以及等价的跳过措辞，这样宣告的措辞/顺序永远不会造成误拦）。N = 0（`Dispatching 0 specialists: (small diff)`）或一行 "specialists skipped" 意味着选了零个专科评审者，这算通过。括号里的文本不算名字（`Dispatching 1 specialists: State Machines (small diff)` 选的是 State Machines）。可选 `large_diff: { marker, over, names[] }`：当 Bash 结果打印 `marker`（整词 N 代表数字）且 N 超过 `over` 时，`names` 里的每个名字也都需要一次 Agent 派遣，无论那一行有没有点名；/review 在超过 200 行的 diff（`DIFF_LINES: N`）上把它用于 `red-team`。当 /review 的 stop 拦下触发时，拦下消息还会指示 agent 保留并重新发出完整的最终评审摘要与任何被要求的结构化 findings/JSON 块 |
| `agent_dispatch` | `match`（正则表达式，不区分大小写）、可选 `task_name`、可选 `inline_under: { marker, under, total_marker?, total_under? }` | 一次 Agent 派遣的描述或提示词匹配上 `match`。仅限 Codex：一次已启动且消息被 Codex 加密的 `spawn_agent`，当其 agent 名为 `task_name`（小写字母、数字、`_`、`-`）时算数。设了 `inline_under` 时，一个小而低风险的 diff，若其非 diff 的 Bash 输出打印 `marker` 且 N `< under`（可选 `total_marker` 且 N `< total_under`，shell 标记缺席时回退到来自仓库支持的 `gstack-review-precision select --diff-base <rev>` JSON 输出里经验证的 `prodDiffLines` / `totalDiffLines`，`marker` 缺席且 total `< under` 时回退到总行数），具有正向的路径/仓库支持选择风险验证（跑过 `select` 时 `smallLowRisk: true` 且 `edgeCaseAuditMode: "inline"`；手动 `--diff-lines`/`--paths` 运行仍执行更严的否决，但需独立的 shell 标记才能合格），零个高风险触发器（auth/security/secret/money/gate/migration/API/state-machine/concurrency/perf 热路径），且没有显式的 deep/override 旗标，也可以由一次内联 pass 满足（`EDGE-CASE AUDIT (inline):` 或 `gstack-review-log` 的 `source: "in-host"`）。在检查器能把 `marker` 绑定到它点名的派遣之前，`marker` 会被拒绝（GST-1242） |
| `outside_voice` | `pass`（小写名字） | Codex 第二模型评审跑了或被正当跳过，且只从工具自身的输出读取：一次运行 `gstack-outside-voice --pass <pass>` 的 Bash 调用打印了 `OUTSIDE_STATUS: <status> ... pass=<pass>`（任何状态都算：completed、unavailable、timeout 及其余全是记录），或最近一次运行 `gstack-codex-probe` 的 Bash 调用打印了 `ready` 或 `unverified` 之外的模式（`CODEX_MODE: not_installed`、`CODEX_MODE: offline`，可选后跟一个用小写字母和 `_` 组成的括注理由，`CODEX_MODE: <mode> (<reason>)`）。当该项仍未满足时，若加载技能的那条提示词在命令选项位置传了 `--no-voice` 或 `CODEX_MODE=disabled`，若其环境里 `GSTACK_NO_VOICE` 为 `1` 或 `true` 或 `CODEX_MODE` 为 `disabled`，或存储的 `codex_reviews` 为 `disabled`，Stop 钩子会自行豁免它（理由记入契约检查结果）。助手文本永远不算数，命令自己拼写出来的无条件行（`echo 'OUTSIDE_STATUS: ...'` 或裸 `echo 'CODEX_MODE: ...'`）也不算；`gstack-codex-probe preflight` 在探测之前会理会 `GSTACK_OFFLINE`、`GSTACK_NO_VOICE`、`CODEX_MODE=disabled` 与存储的 `codex_reviews`（`gstack-config` 失败或返回无法识别的值时失败即关闭为 `disabled`）并直接打印 `CODEX_MODE: <mode>`；真正以匹配的 `gstack-codex-probe` 检查为条件、门住 `echo "CODEX_MODE: <mode>"` 的条件探测分支（比如 `if ! "$P" check-auth; then echo "CODEX_MODE: not_authed"; fi`、`$?` / `case` 直接绑定到紧邻其前未取反的探测、`GSTACK_NO_VOICE` 严格为 `1`/`true`，或 `case` 通配 `*` 覆盖 `enabled` 与 `unset`/`""` 两者）会被接受，而裸的、带默认值、取反、极性错误、heredoc 注入或陈旧 `$?` 的 echo 会被拒绝。这道检查拦得住诚实的模型想跳过这一 pass；它防不住一个存心伪造那一行的模型。Codex 宿主上的运行会跳过它，因为它的外部声音是 Claude Code |

没有哪一项对应"上次编辑之后跑一个测试"。/build-check 在自己的文本里要求这件事，而 Opus 5.5 与 GPT-6.1 Sol 已经分别在 96% 和 89% 的运行里这么做了；为它设一个 Stop 钩子条目没有可测的增益（gstack-evals#356），所以它被移除了。仍列出 `check_after_last_edit` 的契约保留其余条目。检查器跳过那一项，且每次读契约时（Stop 钩子与 `check`）都在 stderr 打印 `SKILL_CONTRACT_SKIPPED <SKILL.md>: <item id>: ...`。只用这一 kind 的契约无效。

技能提前结束的运行也算满足：一条最终的 `STATUS: BLOCKED`（或技能报告里的 `Status: BLOCKED`），或一条含以 "Nothing to review" 开头那一行的最终消息（/review 的提前退出）。

检查器的默认标记字符串集中在一张表里，即 `lib/skill-contract.ts` 的 `DEFAULT_MATCHERS`；技能自己的 `marker`、`empty_marker` 或 `match` 覆盖它们。

各项对照技能的一次运行检查：从它最近一次加载到会话结束，或当 `report` 重查一次更早的运行时到它的下一次加载。加载是一次 Skill 工具调用、一次输入的 `/name` 命令，或一次对 `skills/` 目录下它 `SKILL.md` 的 Read（读 gstack 检出里的源文件不算加载）。记录为 `met`、`met_waived` 或 `met_after_block` 的运行保持不变，所以同一会话里后来的无关轮次绝不会因此被拦。

### 记录在案的评审之后又有改动

一条记录在案的 /review 只有在仓库仍保有该评审所记录的内容时，才能顶替打印出来的报告。有两种判断方式。

**从磁盘（Stop 钩子）。** `gstack-review-log --finish <token>` 给检出取指纹，把结果以 `finish_wtree` 存进该行，并存在状态根目录的 `review-finishes/<token>.json` 下。它只对消费了自己 `--start` 的 finish 这么做，指纹由它自己算出，调用方发来的任何 `finish_wtree` 都被丢弃。Stop 时钩子对同一检出再取一次指纹：

- 相等：什么都没变，该项满足，无论 finish 之后跑了什么命令（草稿文件夹、agent 记忆、对某路径的 `git add -N` 与 `git reset`、后台作业）。
- 不同：有东西变了，该项缺失，无论命令看起来是什么样（`python3 -c`、`node -e`、一次重命名、经符号链接的一次写入、一次提交）。
- 记录损坏，或检出再也无法取指纹：缺失。
- 本次运行的 `--start review` 打印的 token 没有记录、检出已不在，或会话并非在其中启动：由下文的转录判读决定。

指纹（`lib/worktree-fingerprint.ts`）覆盖 HEAD 与它指向的分支；每个在 HEAD、在 index、或未跟踪且未被忽略的路径的字节、类型与可执行位，从磁盘读取；嵌套仓库；与 HEAD 和磁盘文件都不匹配的暂存内容；遗留在进行中的 merge、cherry-pick、revert 或 rebase；以及本地忽略文件。它不覆盖 git 忽略的文件、确定性的未跟踪工具/操作系统缓存（根目录 `.bun/`、`__pycache__/`、`.pytest_cache/`、`.mypy_cache/`、`.ruff_cache/`、`.DS_Store`、`Thumbs.db`），以及只镜像磁盘的暂存。`--start` 与 `--finish` 之间做的修复属于 finish 记录的内容，只要记录报告了 issue；改了文件却什么都没报告的 pass 不记指纹，由下文的转录判读决定。钩子读的是 finish 读过的同一份全局忽略文件，所以钩子以不同 `HOME` 或 `XDG_CONFIG_HOME` 运行的会话仍得到同样答案。记录会超过一秒、检出超过 50,000 个路径或 512 MiB、或状态根目录未被忽略地位于检出之内时跳过记录；此时适用转录判读。

**从转录（`check`、`report`，以及没有记录时的钩子）。** 检查器逐条读取其后的命令，找仓库编辑：agent 状态文件夹之外的文件编辑工具、有变更效果的 `git` 命令，以及 temp 与状态路径之外的常见 shell 写、移、拷与删。它看不见任意脚本或格式化工具，也分不清 `/tmp` 下的一张草稿文件和 `/tmp` 下的一个检出。三条规则防止它误伤无害命令：

- 当记录列出一条发现，或在 `issues_found`、`auto_fixed`、`fixed`、`informational` 或 `critical` 里报告了 1 或更大的有限计数时，`--start review` 与其 `--finish` 之间的编辑属于这次 pass。finish 之后的编辑、以及什么都没报告的 pass 里的编辑，仍然算数。
- `git reset` 只在可能移动 HEAD 或重写文件时才算数。光杆形式、`HEAD`、`--` 之后的路径，以及本次运行传给 `git add -N` 的路径都不算。
- `sed -i` 算数，除非它点名的每个文件都是草稿或状态文件，且每段脚本都是一次朴素替换、除 `-i`、`-e`、`-E`、`-r`、`-n` 外不带选项。

`check` 与 `report` 在磁盘已经前进之后再回放转录，所以它们从不用指纹，也可能对钩子放行过的会话报 `review-report` 缺失。

### 完整示例

    contract:
      version: 1
      items:
        - id: debug-report
          kind: report_labels
          heading: DEBUG REPORT
          labels: [Symptom, Root cause, Fix, Evidence]

你写的技能 `bugfix` 声明了那份契约。一个会话加载它、编辑 `src/auth.ts`，然后答了 "Fixed: the null check was missing." 却没有报告。Stop 钩子拦一次，内容如下：

    SKILL_CONTRACT_UNMET bugfix (contract v1): missing debug-report. Fix: debug-report: print the DEBUG REPORT with real values for Symptom, Root cause, Fix, Evidence. If an item truly does not apply, run '<gstack>/bin/gstack-skill-contract' waive <item> --reason "<why>" (this session only; counted as a miss for follow). This blocks once.

模型打印 DEBUG REPORT 然后收工。记录写作 `met_after_block`。

### Stop 钩子何时检查

钩子检查最近加载的声明了契约的技能，且只在当前轮是收尾轮时检查：

- 最后一条助手消息带 STATUS 行（`STATUS: DONE`、`Status: DONE_WITH_CONCERNS`、`**Status:** BLOCKED` 之类），或
- 会话是无头的或无人值守的（`gstack-session-kind`），或
- 这一轮不以向用户提问收尾（最后一段以 "?" 结尾、一次 AskUserQuestion 调用，或 `NEEDS_CONTEXT`）。

所以停下来问问题的交互式会话从不被拦。Claude Code 表示 Stop 钩子已经继续过这一轮时（`stop_hook_active`），钩子绝不拦：在自己的拦下之后它记录结果（`met_after_block` 或 `miss`）。收尾轮上，Agent 派遣仍在跑时（还没有结果，或在后台启动且没有点名该 agent 的完成通知）它也放行收工，因为它们的输出可能还会到，并把该运行记为 `deferred`。同一批 agent 自第一次看见它们的那次 stop 起已经跑了 10 分钟，就算停滞，契约改在下一次 stop 检查。无头或无人值守的会话里（没人应答，结束轮次即结束会话，agent 的结果永远到不了），钩子改为拦下那次收工，以 `SKILL_CONTRACT_AGENTS_RUNNING` 点名在跑的 agent，每次 stop 都拦，直到它们回报或停滞。Claude Code 可能在本轮最后几行写进转录文件之前就触发 Stop（冒烟运行里约晚 200 ms），所以钩子重读文件，直到它包含负载的 `last_assistant_message`，至多 2 秒（`lib/skill-gates.ts` 的 `readSettledTranscript`，技能门禁共享的那个循环）。消息一直不出现时，它把那条消息当作本轮的最终文本。只读一次可能漏掉最终报告而拦下一个已完成的运行，或漏掉技能加载而放行一个未完成的。

每次技能运行至多拦一次。模型在契约仍未满足时再次收工，收工被放行，运行记为一次 miss。

### 记录

每个会话有一条记录，`$GSTACK_STATE_ROOT/skill-contracts/<session id>.json`，在任何拦下之前原子写入（mode 0600）。其中的每次技能运行都有一个结果：`met`、`met_waived`、`blocked`、`met_after_block`、`miss` 或 `deferred`（agent 还在跑时收工，尚未检查；`report` 会对照转录重查）。钩子的裁决也写入 `$GSTACK_STATE_ROOT/hooks/skill-contract.log`。

## 命令

### check

    gstack-skill-contract check --transcript <path> --skill <name> [--skill-file <SKILL.md>] [--json]

一个纯函数，输入是 Claude Code 转录或 Codex rollout（钩子负载的 `transcript_path` 点名的 JSONL，位于 `~/.claude/projects/` 或 `~/.codex/sessions/` 下）。契约来自已安装技能的 frontmatter（Codex 上是 gstack 自己的技能副本），或来自 `--skill-file`。它把每一项打印为 met、missing 或 waived。模型自己从不记录任何东西，所以评测可以在自己的转录上跑同一道检查。

### report

    gstack-skill-contract report [--json] [--session <id>]

按技能和条目列出 miss，再列每次 miss 的运行。miss 是一次被拦下且从未修复、再次未满足地收工、或仅靠豁免才满足的运行。仍标着 `blocked` 的运行，在文件还在时会对照其转录重查，所以拦下之后修复了的运行写作 `fixed_after_block`，不算 miss。

### waive

    gstack-skill-contract waive <item> --reason "<why>" [--skill <name>]

给确实不适用的条目留的逃生通道（纯文档改动没有可测的东西）。它无状态：检查参数、打印一条确认。`check` 靠在转录里读到这条 Bash 调用找到豁免，仅限本会话，且被豁免的条目在跟进统计里仍算一次 miss。失败的 waive 调用、没有理由的、或点名了其他技能的都不算。

## 退出码与错误

`gstack-skill-contract` 的退出码是稳定的。

<a id="exit-0-met"></a>
### 0：met（SKILL_CONTRACT_MET）

`check`：每一项都满足或被豁免。`report` 与 `waive`：完成。

<a id="exit-1-unmet"></a>
### 1：unmet（SKILL_CONTRACT_UNMET）

至少一项缺失。文本输出以 Stop 钩子拦下时的同一行开头。照每项 Fix 说的做，或豁免不适用的项。

<a id="exit-2-usage"></a>
### 2：usage（SKILL_CONTRACT_USAGE）

参数缺失或畸形：`check` 缺 `--transcript` 与 `--skill`、`waive` 缺条目 id 或 `--reason`，或点名了指定技能契约里没有的条目。`gstack-skill-route` 同样以 2 表示这种情况（SKILL_ROUTE_USAGE）。

<a id="state-error"></a>
<a id="exit-3-state-error"></a>
### 3：state error（SKILL_CONTRACT_STATE_ERROR）

某个文件读不了或写不了：转录缺失或超过 32 MiB、会话记录损坏，或状态根目录不可写。Stop 钩子在这些情况下失败即放行，并在 stderr 打印一行：

    gstack-skill-contract: SKILL_CONTRACT_STATE_ERROR <path>: <cause>; stop allowed, miss not recorded (see docs/skill-routing-and-contracts.md#state-error)

收工照常进行，什么都不记录。修好被点名的路径：让 `$GSTACK_STATE_ROOT` 可写，或删除损坏的 `skill-contracts/<session>.json`（它只存本会话的结果）。技能 frontmatter 里无效的契约块以同样方式报告，点名那个 `SKILL.md`。超过 5 秒期限的钩子也在这里失败即放行。

<a id="exit-4-unknown-shape"></a>
### 4：未知转录形态（SKILL_CONTRACT_UNKNOWN_SHAPE）

文件不是这道检查器认识的转录：一份没有用户或助手记录的 Claude Code 转录，或既非文本也非块列表的消息内容，或一份没有消息记录、或记录形态读取器不认识的 Codex rollout。这通常意味着 Claude Code 或 Codex 改了自己的格式。Stop 钩子以一行 state error 失败即放行，并给 `$GSTACK_STATE_ROOT/hooks/skill-contract.canary.json` 加一。金丝雀计数上升意味着解析器需要更新。

<a id="exit-5-no-contract"></a>
### 5：无契约（SKILL_CONTRACT_NO_CONTRACT）

没有叫那个名字的已安装技能，或其 `SKILL.md` 没声明契约，或契约块无效（消息点名问题，例如不支持的版本或未知的 kind）。

<a id="exit-6-not-loaded"></a>
### 6：未加载（SKILL_CONTRACT_NOT_LOADED）

转录从未加载该技能，没有可检查的东西。
