# Context Mode adoption: accounts, stars, downloads and growth

Context Mode: 699 gateway accounts, 216 active in the last 30 days. The free plugin: 1162K npm downloads, 44K unique GitHub cloners in 14 days, 38K GitHub stars.

## Gateway accounts

- Signed up all time **699**
- Connected an agent all time **332**
- Sent a request all time **240**
- Active, 30 days sent a request **216**
- Active, 7 days sent a request **114**

Active accounts by app: Claude Code 143 · Codex 105 · Codex Desktop 61 · Claude Desktop 12 · T3 Code 4 · Pi 1

Accounts on the hosted gateway, 30 days to 10 Nov 2026: 919,408 requests. The founder's account is left out. An account can use more than one app. Source: gateway ledger, gateway-2026-11-10.json.

[7d](?range=7d) [30d](?range=30d) [60d](?range=60d) [90d](?range=90d) [180d](?range=180d) [All](?range=all) ending 14 Nov to 13 Dec 2026 Data as of 14 Dec 2026

npm downloads, 30 days **291,933** +48.7% vs 30 days before

14 Nov to 13 Dec 2026 · 30 days before: 30 of 30 with data · all time to 13 Dec 2026: 1,162,565

GitHub unique cloners, 14 days **44,769** 14-day count

14 days ending 13 Dec 2026

GitHub stars added, 30 days **4,012** -20.4% vs 30 days before

total on 13 Dec 2026: 38,012

GitHub clones, 30 days **846,916** 28 of 30 days with clone data

14 Nov to 11 Dec 2026

## Where each agent installs from

| Agent and its install command | GitHub | npm |
| --- | --- | --- |
| Claude Code `claude plugin marketplace add mksglu/context-mode` | Yes | No |
| Codex `codex plugin marketplace add mksglu/context-mode` | Yes | Yes setup step |
| Gemini CLI `gemini extensions install https://github.com/mksglu/context-mode` | Yes | No |
| Qwen Code `qwen extensions install https://github.com/mksglu/context-mode:context-mode` | Yes | No |
| Pi `pi install npm:context-mode` | No | Yes |
| OpenCode `opencode plugin add context-mode` | No | Yes |
| OMP `omp plugin install context-mode` | No | Yes |
| Copilot CLI `npm i -g context-mode` | No | Yes |
| Kiro `npm i -g context-mode` | No | Yes |
| VS Code `npm i -g context-mode` | No | Yes |
| ZCode `npm i -g context-mode` | No | Yes |
| Total, 30 days | [**846,916**](#cloners) clones, 14 Nov to 11 Dec 2026 44,769 unique cloners, 14 days ending 13 Dec 2026 | [**291,933**](#daily) downloads, 14 Nov to 13 Dec 2026 |

Each agent installs with its own command. The totals row: each channel's numbers for the window. Source: agents.mjs install commands, GitHub REST API traffic/clones, npm downloads API.

## Attention, downloads and clones

Attention

- Repository visitors unique visitors, 14 days ending 13 Dec 2026 **22,887**
- Stars added new stars, 14 Nov to 13 Dec 2026 **4,012**

Downloads and clones

- GitHub unique cloners unique cloners, 14 days ending 13 Dec 2026 **44,769**
- npm downloads downloads, 14 Nov to 13 Dec 2026 · 30 of 30 days with npm data **291,933**

Source: GitHub REST API traffic/views and traffic/clones, GitHub stars, npm downloads API.

## Growth by month

| Month | npm per day | Change | New stars | Stars total | GitHub unique cloners, 14 days to month end |
| --- | --- | --- | --- | --- | --- |
| Jul 2026 | 2,787 | – | 1,190 | 19,229 | 29,100 |
| Aug 2026 | 2,702 | -3.0% | 833 | 20,062 | 29,700 |
| Sep 2026 | 3,407 | +26.1% | 4,242 | 24,304 | 41,400 |
| Oct 2026 | 4,336 | +27.3% | 8,718 | 33,022 | 64,100 |
| Nov 2026 | 8,839 | +103.8% | 1,585 | 34,607 | 63,300 |
| Dec 2026 13 days | 11,415 | +29.1% | 3,405 | 38,012 | 63,300 |
| Compound monthly growth, Jul to Nov | +33.5% |  |  | +15.8% | +21.4% |

slower to faster growth

Shade: change against the month before. Source: npm downloads API, GitHub stars, GitHub traffic/clones.

## Growth together

npm downloads per week **342** GitHub unique cloners, 14 days **115** GitHub stars **124**

Weeks of 12 Oct to 7 Dec 2026: the window is under 9 weeks, so the chart shows the 9 weeks to its end day.

Each line starts at 100 in its first full week. Source: npm downloads API, GitHub traffic/clones, GitHub stars; milestones: the README, the [Hacker News thread](https://news.ycombinator.com/item?id=47193064).

## Channels and discovery

1.x **29,459** 33.5% 2.0 pre-releases **244** 0.3% other **58,129** 66.2%

npm downloads by version, 7 days to 14 Dec 2026. Source: npm downloads API, per-version counts.

- github.com **6,539**
- Google **4,899**
- t.co **730**
- Bing **327**
- chatgpt.com **200**
- search.brave.com **177**
- teams.public.onecdn.static.microsoft **129**
- youtube.com **123**

Repository visitors by source, unique visitors, 14 days to 14 Dec 2026. Source: GitHub REST API traffic/popular/referrers.

- X 14 days to 13 Dec 2026 **730**
- YouTube 14 days to 13 Dec 2026 **123**
- LinkedIn 14 days to 26 Nov 2026 **111**
- Reddit 14 days to 7 Dec 2026 **88**

Unique visitors from community sites, each from its latest 14-day reading. Source: GitHub REST API traffic/popular/referrers.

## How the numbers move together

|  | npm downloads | GitHub unique cloners | New stars |
| --- | --- | --- | --- |
| npm downloads | 1.00 | 0.32 | −0.04 |
| GitHub unique cloners | 0.32 | 1.00 | −0.72 |
| New stars | −0.04 | −0.72 | 1.00 |

**npm downloads and GitHub unique cloners: r 0.32.** n = 9 weeks, 12 Oct 2026 to 13 Dec 2026. On week-to-week changes r -0.24.

Pearson r of weekly values. Source: npm downloads API, GitHub traffic/clones, GitHub stars.

## Data room

Data as of 14 Dec 2026

[**Daily dataset** CSV · npm, gap flag, stars, GitHub clones, unique cloners · 19 Nov 2026](https://contextmode.ai/benchmarks/data/adoption-daily-latest.csv) [**Monthly and weekly table** CSV · the growth table and the weekly series · 19 Nov 2026](https://contextmode.ai/benchmarks/data/adoption-latest.csv) [**adoption-latest.json** JSON · npm and stars by day · 19 Nov 2026](https://contextmode.ai/benchmarks/data/adoption-latest.json) [**adoption-history-latest.json** JSON · GitHub traffic by day · 19 Nov 2026](https://contextmode.ai/benchmarks/data/adoption-history-latest.json) [**gateway-latest.json** JSON · gateway account totals · 10 Nov 2026](https://contextmode.ai/benchmarks/data/gateway-latest.json) [**adoption-history.json** JSON · the live daily file on GitHub](https://github.com/mksglu/context-mode/blob/main/docs/assets/readme/data/adoption-history.json)

## Day by day

## GitHub stars, total by day

Source: GitHub GraphQL API, then the daily read of the GitHub REST API. 14 Nov 2026 to 13 Dec 2026.

| Week | GitHub stars at the end of the week |
| --- | --- |
| 14 Nov to 15 Nov 2026 | 34,104 |
| 16 Nov to 22 Nov 2026 | 34,370 |
| 23 Nov to 29 Nov 2026 | 34,567 |
| 30 Nov to 6 Dec 2026 | 34,871 |
| 7 Dec to 13 Dec 2026 | 38,012 |

## GitHub clones and unique cloners, per day

Source: GitHub REST API traffic/clones, saved each day to [adoption-history.json](https://github.com/mksglu/context-mode/blob/main/docs/assets/readme/data/adoption-history.json). Bars: clones. Line: unique cloners. 14 Nov 2026 to 11 Dec 2026.

| Day | Clones | Unique cloners |
| --- | --- | --- |
| 2026-11-14 | 45,705 | 7,995 |
| 2026-11-15 | 31,480 | 6,553 |
| 2026-11-16 | 36,503 | 8,043 |
| 2026-11-17 | 40,579 | 7,491 |
| 2026-11-18 | 40,351 | 7,776 |
| 2026-11-19 | 27,962 | 6,730 |
| 2026-11-20 | 25,933 | 5,990 |
| 2026-11-21 | 17,495 | 4,074 |
| 2026-11-22 | 18,944 | 4,283 |
| 2026-11-23 | 23,155 | 6,338 |
| 2026-11-24 | 40,346 | 6,761 |
| 2026-11-25 | 38,351 | 7,105 |
| 2026-11-26 | 27,148 | 6,099 |
| 2026-11-27 | 20,274 | 5,849 |
| 2026-11-28 | 16,216 | 4,254 |
| 2026-11-29 | 15,232 | 4,071 |
| 2026-11-30 | 24,428 | 5,891 |
| 2026-12-01 | 28,101 | 5,994 |
| 2026-12-02 | 26,983 | 5,732 |
| 2026-12-03 | 42,509 | 6,554 |
| 2026-12-04 | 32,496 | 6,401 |
| 2026-12-05 | 20,657 | 4,244 |
| 2026-12-06 | 17,211 | 4,034 |
| 2026-12-07 | 33,959 | 6,785 |
| 2026-12-08 | 39,666 | 7,574 |
| 2026-12-09 | 32,880 | 7,051 |
| 2026-12-10 | 37,940 | 7,609 |
| 2026-12-11 | 44,412 | 8,101 |

## npm downloads per day

Source: npm downloads API, package context-mode. 14 Nov 2026 to 13 Dec 2026.

| Day | npm downloads | GitHub stars, total |
| --- | --- | --- |
| 2026-11-14 | 5,202 | 34,059 |
| 2026-11-15 | 6,237 | 34,104 |
| 2026-11-16 | 8,105 | 34,152 |
| 2026-11-17 | 7,837 | 34,190 |
| 2026-11-18 | 13,251 | 34,244 |
| 2026-11-19 | 9,105 | 34,281 |
| 2026-11-20 | 8,797 | 34,315 |
| 2026-11-21 | 3,675 | 34,343 |
| 2026-11-22 | 5,294 | 34,370 |
| 2026-11-23 | 10,621 | 34,403 |
| 2026-11-24 | 9,902 | 34,425 |
| 2026-11-25 | 11,489 | 34,452 |
| 2026-11-26 | 9,876 | 34,495 |
| 2026-11-27 | 12,416 | 34,528 |
| 2026-11-28 | 8,712 | 34,550 |
| 2026-11-29 | 4,953 | 34,567 |
| 2026-11-30 | 8,067 | 34,607 |
| 2026-12-01 | 8,906 | 34,640 |
| 2026-12-02 | 7,062 | 34,663 |
| 2026-12-03 | 9,269 | 34,703 |
| 2026-12-04 | 10,144 | 34,734 |
| 2026-12-05 | 5,449 | 34,814 |
| 2026-12-06 | 4,867 | 34,871 |
| 2026-12-07 | 8,154 | 34,937 |
| 2026-12-08 | 11,876 | 35,047 |
| 2026-12-09 | 14,154 | 35,166 |
| 2026-12-10 | 13,378 | 35,458 |
| 2026-12-11 | 16,106 | 35,920 |
| 2026-12-12 | 19,297 | 36,938 |
| 2026-12-13 | 19,732 | 38,012 |

## npm downloads per week

Source: npm downloads API, package context-mode. 14 Nov 2026 to 13 Dec 2026.

| Week | npm downloads |
| --- | --- |
| 14 Nov to 15 Nov 2026 | 11,439 |
| 16 Nov to 22 Nov 2026 | 56,064 |
| 23 Nov to 29 Nov 2026 | 67,969 |
| 30 Nov to 6 Dec 2026 | 53,764 |
| 7 Dec to 13 Dec 2026 | 102,697 |

## npm downloads per month

Source: npm downloads API, package context-mode. 14 Nov 2026 to 13 Dec 2026.

| Month | npm downloads |
| --- | --- |
| Nov 2026 (14 Nov to 30 Nov) | 143,539 |
| Dec 2026 (1 Dec to 13 Dec) | 148,394 |

## npm downloads per year

Source: npm downloads API, package context-mode. 14 Nov 2026 to 13 Dec 2026.

| Year | npm downloads |
| --- | --- |
| 2026 (14 Nov to 13 Dec) | 291,933 |

## Where the numbers come from

- npm downloads: the [npm downloads API](https://github.com/npm/registry/blob/main/docs/download-counts.md), package `context-mode`.
- GitHub stars: the GitHub GraphQL API, repository [mksglu/context-mode](https://github.com/mksglu/context-mode?utm_source=contextmode&utm_medium=site&utm_content=stats).
- GitHub clones, unique cloners and visitors: the GitHub REST API [traffic](https://docs.github.com/en/rest/metrics/traffic), read once a day into [adoption-history.json](https://github.com/mksglu/context-mode/blob/main/docs/assets/readme/data/adoption-history.json). Month-end values before November 2026 come from the repository's stats.json history.
- Gateway accounts: the gateway ledger, read once a day into [gateway-latest.json](https://contextmode.ai/benchmarks/data/gateway-latest.json).

Install the plugin and read the guides: [the free plugin](https://contextmode.ai/engine) and [every free plugin resource](https://contextmode.ai/open-source/resources). Investors and partners: [talk to the founder](https://contextmode.ai/contact).
