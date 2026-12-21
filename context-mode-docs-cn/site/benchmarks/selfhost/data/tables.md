### T1. Calm-box latency, C=2, raw samples (ms)

| System | Scenario | n | errors | mean ± sd | p50 [95% CI] | p95 [95% CI] | p99 [95% CI] | rps per rep (mean ± sd, n=3) | load1 |
|---|---|---|---|---|---|---|---|---|---|
| celld | version | 3000 | 0 | 1.21 ± 0.45 | 1.11 [1.1, 1.1] | 1.71 [1.7, 1.8] | 2.61 [2.4, 2.9] | 1651 ± 82 | 1.3–1.9 |
| celld | do_read | 3000 | 0 | 2.52 ± 2.71 | 2.15 [2.1, 2.2] | 3.59 [3.4, 3.8] | 9.40 [6.9, 12.1] | 815 ± 170 | 1.5–2.0 |
| celld | do_write | 3000 | 0 | 6.19 ± 5.11 | 5.59 [5.5, 5.7] | 11.62 [10.8, 12.6] | 23.89 [22.0, 27.9] | 328 ± 50 | 1.6–2.0 |
| workerd cluster | version | 3000 | 0 | 0.69 ± 0.74 | 0.51 [0.5, 0.5] | 1.71 [1.6, 1.8] | 2.95 [2.6, 3.5] | 3088 ± 907 | 1.8–2.1 |
| workerd cluster | do_read | 3000 | 0 | 1.78 ± 2.28 | 1.55 [1.5, 1.6] | 2.26 [2.2, 2.4] | 6.54 [3.9, 9.4] | 1120 ± 19 | 1.8–2.1 |
| workerd cluster | do_write | 3000 | 0 | 10.32 ± 25.25 | 9.54 [9.4, 9.7] | 17.53 [16.9, 18.4] | 50.61 [31.0, 87.6] | 194 ± 14 | 2.0–2.1 |
| Rivet/OpenOrange | version | 3000 | 0 | 0.91 ± 1.13 | 0.70 [0.7, 0.7] | 1.51 [1.4, 1.6] | 3.00 [2.8, 3.3] | 2237 ± 316 | 1.6–3.5 |
| Rivet/OpenOrange | do_read | 3000 | 0 | 7.70 ± 2.59 | 7.15 [7.1, 7.2] | 10.09 [9.8, 10.8] | 22.24 [20.3, 23.8] | 259 ± 11 | 2.4–3.5 |
| Rivet/OpenOrange | do_write | 3000 | 0 | 21.28 ± 11.53 | 18.57 [18.5, 18.7] | 39.87 [38.7, 41.8] | 54.69 [49.7, 58.4] | 94 ± 6 | 2.9–4.0 |

### T2. Loaded latency from the P5 runs (percentiles as recorded by the harness; raw samples not kept)

| System | Scenario | n | conc | p50 | p95 | p99 | rps | errors | box load1 at start |
|---|---|---|---|---|---|---|---|---|---|
| celld | version | 2000 | 10 | 2.3 | 4.8 | 7.2 | 3828 | 0 | 2.44 |
| celld | auth401 | 2000 | 10 | 1.6 | 4.2 | 6.2 | 5076 | 0 | 2.44 |
| celld | do_read | 2000 | 20 | 7.3 | 15.7 | 20.1 | 2449 | 0 | 2.44 |
| celld | do_write | 2000 | 20 | 13.3 | 22.7 | 37.5 | 1447 | 0 | 2.44 |
| workerd cluster | version | 2000 | 10 | 1.8 | 4.2 | 6.4 | 4628 | 0 | 1.59 |
| workerd cluster | auth401 | 2000 | 10 | 1.6 | 4.7 | 9.2 | 4845 | 0 | 1.59 |
| workerd cluster | do_read | 2000 | 20 | 9.5 | 19.5 | 31.7 | 1855 | 0 | 1.59 |
| workerd cluster | do_write | 2000 | 20 | 53 | 143.6 | 531 | 314 | 0 | 1.59 |
| Rivet/OpenOrange | version | 2000 | 10 | 3 | 7.6 | 13.6 | 2636 | 0 | 4.45 |
| Rivet/OpenOrange | auth401 | 2000 | 10 | 2.1 | 6 | 15.5 | 3792 | 0 | 4.45 |
| Rivet/OpenOrange | do_read | 2000 | 20 | 36 | 56.1 | 62.4 | 545 | 0 | 4.45 |
| Rivet/OpenOrange | do_write | 2000 | 20 | 128.3 | 204.3 | 248 | 151 | 0 | 4.45 |
| Cloudflare (live) | version | 200 | 2 | 112.7 | 146.8 | 207.3 | 17 | 0 | n/a |
| Cloudflare (live) | auth401 | 200 | 2 | 112.3 | 143.8 | 837.5 | 15.7 | 0 | n/a |
| Cloudflare (live) | do_read | 200 | 2 | 137.4 | 545.3 | 722.5 | 10.8 | 0 | n/a |
| Cloudflare (live) | do_write | 200 | 2 | 200.1 | 671.5 | 903.9 | 7.6 | 0 | n/a |

### T3. Cloudflare: client-observed vs server-side (`x-cm-timing`) latency, ms (n=200 per scenario, C=2)

| Scenario | client p50 / p95 / p99 | server p50 / p95 / p99 (n) | client − server at p50 |
|---|---|---|---|
| version | 112.7 / 146.8 / 207.3 | not reported by this route (0) | — |
| auth401 | 112.3 / 143.8 / 837.5 | not reported by this route (0) | — |
| do_read | 137.4 / 545.3 / 722.5 | 23 / 413 / 559 (200) | 114.4 |
| do_write | 200.1 / 671.5 / 903.9 | 81 / 533 / 581 (200) | 119.1 |

### T4. Throughput, closed loop, c=10, 30 s, DO read/write mix (one run per system)

| System | requests | rps | errors | p50 | p95 | p99 | max | LB retries |
|---|---|---|---|---|---|---|---|---|
| celld | 65906 | 2197 | 0 | 3.8 | 9.3 | 13.8 | 542 | 0 |
| workerd cluster | 43748 | 1458 | 0 | 4.3 | 15.5 | 34.2 | 391 | 0 |
| Rivet/OpenOrange | 13845 | 462 | 0 | 16.1 | 52.6 | 74.7 | 282 | 0 |

### T5. Scale: N fresh tenants created at C=16 (success %, Wilson 95% CI)

| System | run | N | ok | success % [95% CI] | seconds | box load1 | dominant error |
|---|---|---|---|---|---|---|---|
| celld | 1 | 200 | 101 | 50.5 [43.6, 57.4] | 35.1 | 6.58 | net TypeError: fetch failed |
| celld | 1 | 400 | 0 | 0.0 [0.0, 1.0] | 0.3 | 71.23 | net TypeError: fetch failed |
| celld | 1 | 1000 | 0 | 0.0 [0.0, 0.4] | 0.4 | 71.23 | net TypeError: fetch failed |
| celld | 2 | 200 | 200 | 100.0 [98.1, 100.0] | 5.8 | 10.92 | — |
| celld | 2 | 400 | 186 | 46.5 [41.7, 51.4] | 236.3 | 11.08 | net TypeError: fetch failed |
| celld | 2 | 1000 | 0 | 0.0 [0.0, 0.4] | 0.5 | 70.21 | net TypeError: fetch failed |
| celld | 3 | 400 | 317 | 79.2 [75.0, 82.9] | 146.5 | 8.84 | net TypeError: fetch failed |
| workerd cluster | 1 | 200 | 153 | 76.5 [70.2, 81.8] | 6.1 | 3.97 | 500 Internal Server Error |
| workerd cluster | 1 | 400 | 201 | 50.2 [45.4, 55.1] | 12.0 | 3.49 | 500 Internal Server Error |
| workerd cluster | 1 | 1000 | 485 | 48.5 [45.4, 51.6] | 35.4 | 7.45 | 500 Internal Server Error |
| Rivet/OpenOrange | 1 | 200 | 151 | 75.5 [69.1, 80.9] | 61.3 | 5.87 | 500 Internal Server Error |
| Rivet/OpenOrange | 1 | 400 | 0 | 0.0 [0.0, 1.0] | 1.1 | 11.16 | 500 Internal Server Error |
| Rivet/OpenOrange | 1 | 1000 | 0 | 0.0 [0.0, 0.4] | 2.3 | 11.16 | 500 Internal Server Error |
| Rivet/OpenOrange | 2 | 200 | 200 | 100.0 [98.1, 100.0] | 13.8 | 4.06 | — |
| Rivet/OpenOrange | 2 | 400 | 383 | 95.8 [93.3, 97.3] | 226.3 | 3.97 | 502 {"code":"request_outcome_unknown","group":"guard","messa |
| Rivet/OpenOrange | 2 | 1000 | 969 | 96.9 [95.6, 97.8] | 392.0 | 11.95 | 502 {"code":"request_outcome_unknown","group":"guard","messa |

### T6. Resilience (one trial each; error rates with Wilson 95% CI)

| System | test | attempted / requests | acked | acked lost | errors | error % [95% CI] | outage s | notes |
|---|---|---|---|---|---|---|---|---|
| celld | kill -9 one of 2 nodes, 60 s writer | 574 | 552 | 0 | 22 | 3.8 [2.5, 5.7] | 74.3 | — |
| celld | rolling restart under c=10 load | 155463 | — | — | 0 | 0.00 [0.0, 0.0] | — | LB retries 17; n1 restarted and healthy in 17.9s; n2 restarted and healthy in 21.6s |
| workerd cluster | kill -9 one of 2 nodes, 60 s writer | 91 | 15 | 0 | 76 | 83.5 [74.6, 89.7] | 62.9 | 1 write first read back as lost (transient 500) was present on re-read 3 min later |
| workerd cluster | rolling restart under c=10 load | 92546 | — | — | 0 | 0.00 [0.0, 0.0] | — | LB retries 0; node 1 restarted and healthy in 7.4s; node 2 restarted and healthy in 7.2s |
| Rivet/OpenOrange | kill -9 one of 2 nodes, 60 s writer | 337 | 267 | 0 | 70 | 20.8 [16.8, 25.4] | 34.9 | — |
| Rivet/OpenOrange | rolling restart under c=10 load | 283726 | — | — | 40494 | 14.27 [14.1, 14.4] | — | LB retries 13141; n1 307.1s (graceful TERM drain), n2 43.1s |

### T7. Resident memory and CPU during the P5 load runs (2 s samples; summed over all processes of a role)

| System | process group | samples n | RSS median (MB) | RSS mean ± sd | RSS p95 | RSS max | CPU mean % ± sd | CPU p95 % |
|---|---|---|---|---|---|---|---|---|
| celld | bin/celld | 426 | 1194 | 1226 ± 930 | 2770 | 2845 | 79 ± 137 | 369 |
| celld | rustfs server | 426 | 210 | 199 ± 36 | 235 | 278 | 43 ± 88 | 159 |
| workerd cluster | rustfs server | 774 | 359 | 360 ± 20 | 409 | 449 | 11 ± 23 | 64 |
| workerd cluster | workerd serve (contaminated: also matched an unrelated workerd) | 774 | 1533 | 1488 ± 340 | 1998 | 2297 | 19 ± 35 | 106 |
| Rivet/OpenOrange | engine-cli-linux-x64-musl/rivet-engine | 532 | 1254 | 1087 ± 692 | 2154 | 2381 | 141 ± 129 | 345 |
| Rivet/OpenOrange | oo-cli/node_modules | 532 | 2442 | 2422 ± 414 | 3060 | 3250 | 81 ± 93 | 213 |
| Rivet/OpenOrange | rustfs server | 532 | 732 | 779 ± 185 | 1124 | 1155 | 50 ± 60 | 166 |

### T8. Quality and token-cost saving (G = through the gateway, D = direct to the model API)

| Suite | System | G sessions n | G pass | G voids | saving % vs D | 95% bootstrap CI | D reference | Claude: saving vs historical pooled D |
|---|---|---|---|---|---|---|---|---|
| codex | celld | 14 | 14/14 | 0 | 66.0 | [62.5, 69.2] | direct run, n=14 (2/task) | — |
| codex | workerd cluster | 14 | 14/14 | 0 | 61.7 | [57.8, 65.3] | direct run, n=14 (2/task) | — |
| codex | Rivet/OpenOrange | 14 | 14/14 | 0 | 62.5 | [58.3, 66.3] | direct run, n=14 (2/task) | — |
| codex | Cloudflare (live) | 14 | 14/14 | 0 | 58.3 | [54.1, 62.2] | direct run, n=14 (2/task) | — |
| claude | celld | 14 | 13/13 | 1 | 71.2 | [67.9, 74.2] | P5 in-run D pooled over 4 runs, n=52 | 75.6 |
| claude | workerd cluster | 14 | 13/13 | 1 | 71.8 | [67.6, 75.6] | P5 in-run D pooled over 4 runs, n=52 | 76.2 |
| claude | Rivet/OpenOrange | 14 | 13/14 | 0 | 70.3 | [60.9, 79.4] | P5 in-run D pooled over 4 runs, n=52 | 74.9 |
| claude | Cloudflare (live) | 14 | 14/14 | 0 | 69.0 | [61.1, 76.4] | P5 in-run D pooled over 4 runs, n=52 | 73.8 |

### T9. Dec 8 rerun: calm-box latency, C=2, raw samples (ms), new versions

| System | version | Scenario | n | errors | p50 [95% CI] | p95 [95% CI] | p99 | Dec 4 p50 → Dec 8 p50 | load1 |
|---|---|---|---|---|---|---|---|---|---|
| celld | celld 0.6.3 (no newer release) | version | 3000 | 0 | 1.16 [1.2, 1.2] | 1.62 [1.6, 1.7] | 2.10 | 1.11 → 1.16 | 1.5–2.1 |
| celld | celld 0.6.3 (no newer release) | do_read | 3000 | 0 | 1.92 [1.9, 1.9] | 2.72 [2.7, 2.8] | 3.82 | 2.15 → 1.92 | 1.8–2.1 |
| celld | celld 0.6.3 (no newer release) | do_write | 3000 | 0 | 5.21 [5.1, 5.3] | 9.08 [8.9, 9.2] | 11.05 | 5.59 → 5.21 | 1.8–2.1 |
| workerd cluster | workerd 1.20261207.1 | version | 3000 | 0 | 0.32 [0.3, 0.3] | 1.06 [1.0, 1.1] | 1.83 | 0.51 → 0.32 | 3.7–4.5 |
| workerd cluster | workerd 1.20261207.1 | do_read | 3000 | 0 | 1.47 [1.5, 1.5] | 2.43 [2.2, 2.7] | 3.40 | 1.55 → 1.47 | 3.7–4.4 |
| workerd cluster | workerd 1.20261207.1 | do_write | 3000 | 0 | 8.86 [8.7, 9.1] | 16.43 [15.8, 17.1] | 42.94 | 9.54 → 8.86 | 3.7–4.8 |
| Rivet/OpenOrange | OpenOrange 1.0.9-rc.2 + Rivet Engine 3.1.3-rc.1 | version | 3000 | 0 | 0.47 [0.5, 0.5] | 1.33 [1.2, 1.5] | 2.60 | 0.70 → 0.47 | 3.1–4.2 |
| Rivet/OpenOrange | OpenOrange 1.0.9-rc.2 + Rivet Engine 3.1.3-rc.1 | do_read | 3000 | 0 | 6.25 [6.2, 6.3] | 10.09 [9.4, 10.7] | 16.21 | 7.15 → 6.25 | 3.0–3.9 |
| Rivet/OpenOrange | OpenOrange 1.0.9-rc.2 + Rivet Engine 3.1.3-rc.1 | do_write | 3000 | 0 | 12.50 [12.4, 12.6] | 21.06 [19.9, 21.7] | 27.74 | 18.57 → 12.50 | 3.3–3.6 |

### T10. Dec 8 rerun: loaded latency (N=2000, C=20) and throughput (c=10, 30 s); one row per trial, Dec 4 values first

| System | trial | DO read p50 / p95 | DO write p50 / p95 | throughput rps | throughput errors | box load1 at bench / throughput |
|---|---|---|---|---|---|---|
| celld | Dec 4 | 7.3 / 15.7 | 13.3 / 22.7 | 2197 | 0 | see T2 |
| celld | Dec 8 #1 | 6.6 / 12.5 | 34.9 / 196.3 | 253 | 0 | 8.9 / 9.07 |
| celld | Dec 8 #2 | 7.5 / 15.7 | 17.7 / 27 | 170 | 5 | 4.5 / 4.29 |
| celld | Dec 8 #3 | not run | not run | 1728 | 0 | None / 3.97 |
| workerd cluster | Dec 4 | 9.5 / 19.5 | 53 / 143.6 | 1458 | 0 | see T2 |
| workerd cluster | Dec 8 #1 | 9.3 / 18.6 | 56.6 / 130.7 | 1525 | 0 | 5.82 / 5.19 |
| Rivet/OpenOrange | Dec 4 | 36 / 56.1 | 128.3 / 204.3 | 462 | 0 | see T2 |
| Rivet/OpenOrange | Dec 8 #1 | 36.8 / 60.6 | 93.4 / 138 | 510 | 0 | 9.64 / 8.46 |

### T11. Dec 8 rerun: scale, N fresh tenants at C=16 (success %, Wilson 95% CI); every attempt listed

| System | attempt | N | ok | success % [95% CI] | seconds | box load1 at start | dominant error |
|---|---|---|---|---|---|---|---|
| celld | 1 | 200 | 143 | 71.5 [64.9, 77.3] | 33.4 | 11.67 | net TypeError: fetch failed |
| celld | 1 | 400 | 0 | 0.0 [0.0, 1.0] | 182.7 | 12.15 | net TypeError: fetch failed |
| celld | 2 | 200 | 200 | 100.0 [98.1, 100.0] | 5.5 | 7.74 | none |
| celld | 2 | 400 | 61 | 15.2 [12.1, 19.1] | 63.4 | 6.11 | net TypeError: fetch failed |
| celld | 2 | 1000 | 690 | 69.0 [66.1, 71.8] | 129.7 | 8.17 | net TypeError: fetch failed |
| celld | 3 | 200 | 200 | 100.0 [98.1, 100.0] | 5.9 | 9.44 | none |
| celld | 3 | 400 | 338 | 84.5 [80.6, 87.7] | 103.8 | 7.46 | net TypeError: fetch failed |
| celld | 3 | 1000 | 0 | 0.0 [0.0, 0.4] | 25.1 | 11.08 | net TypeError: fetch failed |
| workerd cluster | 1 | 200 | 200 | 100.0 [98.1, 100.0] | 3.8 | 4.39 | none |
| workerd cluster | 1 | 400 | 400 | 100.0 [99.0, 100.0] | 7.4 | 3.58 | none |
| workerd cluster | 1 | 1000 | 332 | 33.2 [30.4, 36.2] | 41.5 | 4.08 | net TypeError: fetch failed |
| workerd cluster | 2 | 200 | 200 | 100.0 [98.1, 100.0] | 4.6 | 3.92 | none |
| workerd cluster | 2 | 400 | 400 | 100.0 [99.0, 100.0] | 7.1 | 4.14 | none |
| workerd cluster | 2 | 1000 | 1000 | 100.0 [99.6, 100.0] | 26.5 | 3.9 | none |
| Rivet/OpenOrange | 1 | 200 | 200 | 100.0 [98.1, 100.0] | 7.7 | 8.91 | none |
| Rivet/OpenOrange | 1 | 400 | 346 | 86.5 [82.8, 89.5] | 54.8 | 7.72 | 500 Internal Server Error |
| Rivet/OpenOrange | 1 | 1000 | 54 | 5.4 [4.2, 7.0] | 84.4 | 8.42 | 500 Internal Server Error |
| Rivet/OpenOrange | 2 | 200 | 200 | 100.0 [98.1, 100.0] | 7.8 | 6.56 | none |
| Rivet/OpenOrange | 2 | 400 | 400 | 100.0 [99.0, 100.0] | 15.7 | 5.56 | none |
| Rivet/OpenOrange | 2 | 1000 | 133 | 13.3 [11.3, 15.5] | 91.6 | 6.24 | 500 Internal Server Error |

### T12. Dec 8 rerun: kill -9 and rolling restart (Dec 4 → Dec 8)

| System | test | Dec 4 | Dec 8 | Dec 8 error % [95% CI] | notes |
|---|---|---|---|---|---|
| celld | kill -9 one of 2 nodes, 60 s writer | 552 acked, 0 lost, 22 errors, outage 74.3 s | 325 acked, 0 lost, 49 errors, outage 63.6 s | 13.1 [10.1, 16.9] | the 3 acked_lost tenants read back correctly on both nodes ~5 min later (the readback ran while the killed node was still recovering: n1 ready after 596.6 s incl. one self-fence rc=3); acked_lost=0 |
| celld | rolling restart under c=10 load, trial 1 | 0 errors / 155463 requests | 23 errors / 7098 requests | 0.32 [0.2, 0.5] | [03:20:43] node 1 restarted and healthy in 211.0s; [03:20:51] node 2 restarted and healthy in 7.9s |
| celld | rolling restart under c=10 load, trial 2 |  | 389 errors / 248261 requests | 0.16 [0.1, 0.2] | [03:35:53] node 1 restarted and healthy in 30.7s; [03:37:01] node 2 restarted and healthy in 67.9s |
| workerd cluster | kill -9 one of 2 nodes, 60 s writer | 15 acked, 0 lost, 76 errors, outage 62.9 s | 240 acked, 0 lost, 9 errors, outage 1.1 s | 3.6 [1.9, 6.7] |  |
| workerd cluster | rolling restart under c=10 load, trial 1 | 0 errors / 92546 requests | 0 errors / 240870 requests | 0.00 [0.0, 0.0] | [03:49:56] node 1 restarted and healthy in 6.6s; [03:50:03] node 2 restarted and healthy in 6.6s |
| Rivet/OpenOrange | kill -9 one of 2 nodes, 60 s writer | 267 acked, 0 lost, 70 errors, outage 34.9 s | 511 acked, 0 lost, 73 errors, outage 34.2 s | 12.5 [10.1, 15.4] | the 2 acked_lost tenants read back with the acknowledged values ~10 min later (one of 6 reads still answered 'recall store unavailable' on node 1 under engine fencing); acked_lost=0 |
| Rivet/OpenOrange | rolling restart under c=10 load, trial 1 | 40494 errors / 283726 requests | 143 errors / 55071 requests | 0.26 [0.2, 0.3] | [05:17:42] node 1 restarted and healthy in 111.1s; [05:18:41] node 2 restarted and healthy in 59.0s |

### T13. Dec 8 rerun: quality (G = through the gateway)

| Suite | System | Dec 4 G pass | Dec 8 G pass | Dec 8 voids | Dec 8 saving % vs D [95% CI] |
|---|---|---|---|---|---|
| codex | celld | 14/14 | 14/14 | 0 | 60.8 [55.0, 66.1] |
| codex | workerd cluster | 14/14 | 14/14 | 0 | 61.1 [57.5, 64.5] |
| codex | Rivet/OpenOrange | 14/14 | 14/14 | 0 | 61.6 [57.0, 65.8] |
| claude | celld | 13/13 | 13/14 | 0 | 76.7 [68.9, 83.8] |
| claude | workerd cluster | 13/13 | 13/14 | 0 | 80.3 [76.6, 83.7] |
| claude | Rivet/OpenOrange | 13/14 | 14/14 | 0 | 75.2 [68.2, 81.3] |

### T14. Dec 8 rerun: resident memory and CPU during the loaded runs (2 s samples, summed per process group)

| System | process group | samples n | RSS median (MB) | RSS p95 | RSS max | CPU mean % | CPU p95 % |
|---|---|---|---|---|---|---|---|
| celld | celld (2 nodes) | 667 | 1112 | 3006 | 3301 | 77 | 292 |
| celld | RustFS store | 667 | 238 | 849 | 878 | 60 | 204 |
| workerd cluster | workerd (2 nodes) | 167 | 1001 | 2243 | 2798 | 44 | 142 |
| workerd cluster | RustFS store | 167 | 457 | 508 | 521 | 24 | 124 |
| Rivet/OpenOrange | Rivet engines (3) | 421 | 951 | 2154 | 2705 | 109 | 306 |
| Rivet/OpenOrange | OpenOrange nodes (2) | 421 | 2150 | 2860 | 3424 | 56 | 169 |
| Rivet/OpenOrange | RustFS store | 421 | 806 | 1030 | 1098 | 39 | 149 |

### T15. workerd#8275 repro (issue steps: 5,120 x 8 KB rows in one transaction, two small inserts, the big transaction again; plus 3 x 2 MB), one cluster node on RustFS

| Step | workerd 1.20261202.1 (Dec 4) | workerd 1.20261207.1 (Dec 8) |
|---|---|---|
| 1. 40 MB in one transaction | OK | OK |
| 2. two single-row inserts | OK | OK |
| 3. 40 MB in one transaction again | error: internal error | OK |
| 4. 40 MB a third time | error: internal error | OK |
| 2 MB in one request (256 rows), object b, call 1 | OK | OK |
| 2 MB in one request (256 rows), object b, call 2 | OK | OK |
| 2 MB in one request (256 rows), object b, call 3 | OK | OK |
