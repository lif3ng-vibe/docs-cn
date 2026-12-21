# Headless CI on the live gateway, 2026-12-04: results

Claude Code headless, direct against Context Mode, deployment 44da8c02 (main 5e4c649b8, merge b58ccd6f8). Method, bar and limits: [METHOD.md](METHOD.md).

| Job | Model | Saved | 95% range | Pairs | Cheaper | Direct per run | Context Mode per run | Quality |
|---|---|---|---|---|---|---|---|---|
| CI failure fix | Sonnet 5.5 | 36.7% | 28.9 to 43.8% | 32 | 31 of 32 | $0.0512 | $0.0349 | Tests pass 28 of 32 direct, 28 of 32 with Context Mode (McNemar p = 1) |
| @claude fix (issue to PR) | Sonnet 5.5 | 48.2% | 43.1 to 52.9% | 31 | 31 of 31 | $0.1029 | $0.0547 | Tests pass 29 of 31 direct, 29 of 31 with Context Mode (McNemar p = 1) |
| Issue triage and labels | Sonnet 5.5 | 37% | 28.1 to 44.7% | 32 | 30 of 32 | $0.0308 | $0.0194 | Label F1 0.483 direct, 0.537 with Context Mode, inside the 0.05 margin |
| CI failure fix | Opus 5.5 | 46.6% | 40.9 to 51.9% | 32 | 32 of 32 | $0.1216 | $0.0677 | Tests pass 28 of 32 direct, 28 of 32 with Context Mode (McNemar p = 1) |

Saved: 1 minus the geometric mean of (Context Mode cost over direct cost) across pairs. Every pair is in the row's evidence file under `/benchmarks/ci/evidence/`. Only rows that pass the bar are published.

`MANIFEST.sha256` lists the sha256 of each published file.
