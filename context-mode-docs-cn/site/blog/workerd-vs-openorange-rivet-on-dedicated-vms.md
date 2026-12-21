# workerd vs OpenOrange + Rivet, rerun on dedicated VMs

December 12, 2026 Engineering 10 min read

[Plans changed on 2026-11-24. See current plans at /pricing.](https://contextmode.ai/pricing)

On 10 December 2026 the celld source was removed from its repository, and the README now points to workerd. Self-hosted Durable Objects is now a two-way choice: workerd, or OpenOrange with the Rivet Engine. We ran both again on dedicated cloud VMs, with the same gateway, the same storage and the same test scripts. On a RAM disk, workerd 1.20261210.1 was faster on every latency, throughput, scale and recovery measure we took: read median 1.27 ms against 8.64 ms, write median 6.68 ms against 17.75 ms, 1,356 requests a second against 462.5. It created 1,000 tenants in 16.1 s, and OpenOrange 1.0.9 took 173.2 s and 180.6 s. A `kill -9` cost workerd 0.007 s of outage and OpenOrange 31.4 s. Neither lost a write it had acknowledged. We still ship workerd. OpenOrange improved a lot once we fixed our storage, and this post says how much.

## The short version

- **Why a new post:** celld is discontinued, two runtimes shipped new releases, and we moved from a shared test box to dedicated VMs. This post is separate from the [4 December post](https://contextmode.ai/blog/four-ways-to-self-host-durable-objects) and its 8 December update.
- **Storage problem:** the VM root disk takes 10 to 22 ms per synced write. Our local box takes about 0.14 ms. On that disk both runtimes broke. We moved both onto an identical 20 GB RAM disk (`tmpfs`) for the numbers below.
- **OpenOrange gained the most from the fix:** RustFS `503` lock timeouts went from 8,688 to 0, engine exits from 21 to 0, rolling restart errors from 14.98% to 0.002%, and 1,000-tenant scale from 929 and 905 of 1,000 to 1,000 of 1,000 twice.
- **Speed:** workerd is ahead on every speed and recovery row of the side-by-side table.
- **Safety:** no acknowledged write was lost in the `kill -9` test on either runtime.
- **Open problem:** with the Rivet team's reference config, OpenOrange still created only 299, 27 and 861 of 1,000 new tenants. The nodes missed the 1 s readiness check under the burst.

## What changed since 8 December

**celld is discontinued.** On 10 December the [celld repository](https://github.com/denoland/celld/commit/b94635d4aaef98a1f12ccf403229bff8eb71936c) got a commit titled "Remove celld source; point to workerd". It deletes the Rust source and the examples and rewrites the README. We tested celld 0.6.3 on 4 and 8 December. There is nothing newer to test, so it is out of this comparison.

**New releases.** We tested the newest stable version of each runtime:

- workerd 1.20261210.1 (it reports "workerd 2026-12-10", V8 16.0.141.12).
- OpenOrange 1.0.9. The package still bundles `rivetkit` 3.1.3-rc.1.
- Rivet Engine 3.1.3.

On 8 December we ran OpenOrange 1.0.9-rc.2 with Engine 3.1.3-rc.1, and workerd 1.20261207.1.

**Dedicated VMs.** The 8 December runs shared a busy box with other jobs. This time each run got its own Celesto `xl` VM.

**Table 1.** The test VMs.

| Item | Value |
| --- | --- |
| CPU | AMD EPYC-Milan, 8 vCPU, 1 thread per core, KVM |
| Memory | about 29 GiB |
| OS | Ubuntu 24.04, kernel 7.3.0 |
| Software | Node.js 24.16.0, RustFS 1.0.7 (the S3-compatible store), HAProxy 3.0.32 for OpenOrange |
| Gateway | the same release and the same air-gapped network layout as 8 December |
| Date | 12 December 2026 |

The 8 December box was an 8 vCPU Intel machine. The two machines are not the same, so do not compare absolute numbers across the two days.

## How we measured, and what went wrong first

We copied the 8 December harness without changes: the same scripts for raw latency, throughput, tenant scale, `kill -9` and rolling restart. OpenOrange ran with 3 engines and 2 nodes. workerd ran as a 2-node cluster. Both used one RustFS store.

**The root disk is slow.** Our first runs put everything on the VM root disk. A `dd` test with synced writes gave 180 to 380 kB/s, which is 10 to 22 ms per synced write. Our local box takes about 0.14 ms. RustFS answered with `503 namespace_lock_timeout` on both runtimes.

- **workerd on the root disk:** nodes left the cluster because their lease could not be renewed in time. 1,435 of 2,000 writes returned an error in the loaded write test. Scale reached 14 of 1,000.
- **OpenOrange on the root disk:** RustFS logged 8,688 of those `503` responses. The Rivet engines lost their lease and exited 21 times in total (8, 6 and 7 on the three engines). A rolling restart had 14.98% errors.

We do not count the root disk runs as a comparison. A production host with a real disk would not have this problem, and we should not blame either runtime for a slow VM disk.

**Open files.** The VM default limit is 1,024. OpenOrange did not start with it, and workerd stopped with "Too many open files" and `SQLITE_CANTOPEN`. Our local box uses 524,288, so both final runs use `ulimit -n 524288`.

**The fix we used for both.** We mounted a 20 GB RAM disk at `/mnt/cmram` (`tmpfs`) and put the RustFS volume and the runtime state on it. The workerd node state and the Rivet engine log directories moved there too, and so did the OpenOrange node release directories. Logs stayed on the root disk. We used the same mount and the same limit for both runtimes. This matches the fast storage of the 8 December box.

A RAM disk is not durable. It makes the test fair, but it is not how you would deploy. The `kill -9` check still means something, because RustFS keeps running when we kill the runtime. The OpenOrange run used at most 6,981 MB of the 20 GB.

## What the RAM disk did for OpenOrange

OpenOrange gets full credit here. Once storage stopped being the bottleneck, every sign of the lock problem went away.

**Table 2.** OpenOrange 1.0.9 + Rivet Engine 3.1.3, same VM type, root disk against RAM disk.

| Measure | Root disk | RAM disk |
| --- | --- | --- |
| RustFS 503 namespace_lock_timeout | 8,688 | 0 |
| Engine exits (3 engines, our config) | 21 | 0 |
| Engine lease expired or fenced lines | 62 | 0 |
| DO write, raw, c=2, p50 / p95 / p99 (ms) | 25.64 / 168.16 / 2,807.03 | 17.75 / 34.08 / 44.87 |
| DO read, raw, c=2, p50 / p99 (ms) | 9.77 / 24.39 | 8.64 / 23.54 |
| Throughput, c=10, 30 s (requests per second) | 421.2 | 462.5 |
| 1,000 new tenants, our config | 929 of 1,000 in 265.5 s, rerun 905 of 1,000 in 310.6 s | 1,000 of 1,000 in 173.2 s, rerun 1,000 of 1,000 in 180.6 s |
| Rolling restart errors | 17,929 of 119,684 (14.98%) | 2 of 124,870 (0.002%) |
| kill -9 outage | 30.0 s | 31.4 s |

On 8 December the same scale test created 133 of 1,000. The rolling restart fix from 8 December (the readiness route) holds up: the two errors we saw were both 502 responses. The write p99 fell from 2.8 s to 45 ms.

Two things got worse on the RAM disk. Idle node memory was 1,700 and 1,744 MB, against 987 and 842 MB on the root disk. We do not know why: RSS does not normally count `tmpfs` pages. Cold start was slower too: 63.5 s until the first DO read, against 53.1 s on the root disk (all nodes ready after 63.5 s against 36.5 s). The two cold-start measurements ran at different load (7.2 and 16.9), so treat them as rough.

## Side by side: same storage, same limits

This is the comparison that matters. Both runtimes ran on a 20 GB RAM disk with `ulimit -n 524288`, each on its own VM of the same type.

**Table 3.** workerd 1.20261210.1 against OpenOrange 1.0.9 + Rivet Engine 3.1.3, Celesto `xl`, RAM disk.

| Measure | workerd 1.20261210.1 | OpenOrange 1.0.9 + Rivet 3.1.3 |
| --- | --- | --- |
| DO read, raw, c=2, n=3,000: p50 / p95 / p99 / mean (ms) | **1.27 / 1.76 / 5.30 / 1.42** | 8.64 / 11.89 / 23.54 / 9.36 |
| DO write, raw, c=2, n=3,000: p50 / p95 / p99 / mean (ms) | **6.68 / 11.77 / 17.71 / 6.64** | 17.75 / 34.08 / 44.87 / 19.18 |
| Throughput, c=10, 30 s | **1,356 req/s** (40,689 requests, 0 errors) | 462.5 req/s (13,875 requests, 0 errors) |
| Loaded, c=20: DO read p50 / DO write p50 (ms) | **13.4 / 46.0** | 36.0 / 90.6 |
| 200 new tenants | 200 of 200 in 2.7 s | 200 of 200 in 9.0 s (second try 9.5 s) |
| 400 new tenants | 400 of 400 in 5.1 s | 400 of 400 in 20.3 s (second try 18.9 s) |
| 1,000 new tenants, our config | **1,000 of 1,000 in 16.1 s** | 1,000 of 1,000 in 173.2 s, rerun 1,000 of 1,000 in 180.6 s |
| 1,000 new tenants, Rivet team reference config | not run | 299, 27 and 861 of 1,000 (three attempts) |
| kill -9 outage | **0.007 s** (7 errors) | 31.4 s (28 errors) |
| Acknowledged writes lost after kill -9 | 0 (1,083 acknowledged) | 0 (96 acknowledged) |
| Rolling restart errors | **0 of 206,636 (0%)** | 2 of 124,870 (0.002%) |
| Rolling restart, time to healthy | **node 1: 8.0 s, node 2: 7.3 s** | node 1: 47.0 s, node 2: 89.6 s |
| workerd issue 8275 repro | 7 of 7 steps pass, 0 "capture lost" lines | not applicable |

In round numbers: workerd's read median is about 7 times lower, its write median about 2.7 times lower, and its throughput about 2.9 times higher. It creates 1,000 tenants about 11 times faster.

**The Rivet team's reference config.** We also ran their setup (HAProxy with a 1 s check on `/cdn-cgi/orange/ready`, engine disk caps removed). It is still bad at 1,000 tenants, and worse on the RAM disk than on the root disk (823, 814 and 603 of 1,000 there). Nearly all failures are HAProxy `503` "No server is available". The log shows both nodes failing the 1 s readiness check again and again ("Layer7 timeout") while 1,000 new tenants arrive at once. This is not a storage problem: there were 0 RustFS `503` responses and 0 engine lease losses in this run. The node logs also hold about 55,000 SQLite error lines per node (duplicate column, no such table). We have not found out why. Scale at 200 and 400 tenants was fine in this config (200 of 200, and 400 of 400 in 20.3 s).

**kill -9.** On workerd only 7 requests got an error, and the first error came 163 ms after the kill. OpenOrange takes about 31 s to recover. The writer made 124 attempts, 96 were acknowledged, 28 got an error, and all 96 were found after the restart. The workerd writer made 1,090 attempts, 1,083 were acknowledged, and all were found.

**Memory.** OpenOrange peaked at 4,778 MB for the engines, 3,778 MB for the nodes and 908 MB for RustFS. We leave memory out of the side-by-side table, because the two runs did not sample it the same way.

## Which one we ship

We still ship workerd for the self-hosted Private AI Gateway.

- **Speed and recovery.** With the same storage, workerd is faster on every latency, throughput, scale and recovery measure we took. After a crash or a restart it is back in seconds, not in 30 to 90 s.
- **Fewer moving parts.** workerd ran as 2 nodes and one store. OpenOrange needed 3 engines, 2 nodes, a store and a load balancer, and its reference config still fails readiness checks under a burst of new tenants.
- **No open correctness issue in our tests.** The issue 8275 repro passes 7 of 7.

OpenOrange and Rivet got a lot better in a week. Their rolling restart is clean on good storage, and 1,000-tenant scale now works in our config. If your team already runs Rivet, this is a workable path now, as long as you give the engines fast storage and test the readiness check at your own burst size.

Two warnings for either choice. First, both runtimes broke on a slow disk. workerd lost nodes and returned errors on 1,435 of 2,000 writes on the VM root disk. Buy storage with fast synced writes. Second, we measured workerd's cluster mode on one build. It is still experimental. [Issue 8275](https://github.com/cloudflare/workerd/issues/8275), the large transaction bug from our first post, is now closed on GitHub, and it passes in our repro.

## Limits of this study

- **RAM disk.** Latency, scale and restart numbers are not disk-bound. A real disk will be slower. We have not measured either runtime on a fast production disk.
- **Two VMs, not one.** workerd and OpenOrange ran on different VMs of the same type. We did not swap them.
- **Single passes.** The workerd run is one pass. OpenOrange scale has two or three attempts, and every attempt is listed. The `kill -9` and rolling restart rows are single trials.
- **Different load balancers.** The workerd run uses our client-side balancer. The OpenOrange run uses HAProxy for the engines and a client-side balancer for nodes, as on 8 December.
- **Different hardware than 8 December.** AMD on dedicated VMs against Intel on a shared box. Do not compare absolute latency across the two days.
- **Our own harness.** We publish the data and the scripts so others can find mistakes.

**What we did not measure.** OpenOrange rolling restart and `kill -9` on a real disk after the fix. Cold start for workerd. Several machines with a replicated store.

## Reproduce it

The files behind every table are in the same folder as the earlier self-hosting data:

- workerd on the RAM disk: [raw latency samples](https://contextmode.ai/benchmarks/selfhost/data/workerd-raw-dec12.jsonl.gz), [loaded runs, scale, kill and rolling restart](https://contextmode.ai/benchmarks/selfhost/data/workerd-results-dec12.jsonl), [process samples](https://contextmode.ai/benchmarks/selfhost/data/workerd-resources-dec12.jsonl) and the [issue 8275 repro](https://contextmode.ai/benchmarks/selfhost/data/workerd-8275-repro-dec12.jsonl).
- workerd on the root disk: [results](https://contextmode.ai/benchmarks/selfhost/data/workerd-rootdisk-results-dec12.jsonl).
- OpenOrange on the RAM disk: [raw latency samples](https://contextmode.ai/benchmarks/selfhost/data/orange-raw-dec12.jsonl.gz), [loaded runs, scale, kill, rolling restart and cold start](https://contextmode.ai/benchmarks/selfhost/data/orange-results-dec12.jsonl), [reference config scale](https://contextmode.ai/benchmarks/selfhost/data/orange-reference-setup-scale-dec12.jsonl) and [memory samples](https://contextmode.ai/benchmarks/selfhost/data/orange-resources-dec12.jsonl).
- OpenOrange on the root disk: [raw latency samples](https://contextmode.ai/benchmarks/selfhost/data/orange-rootdisk-raw-dec12.jsonl.gz), [results](https://contextmode.ai/benchmarks/selfhost/data/orange-rootdisk-results-dec12.jsonl), [reference config scale](https://contextmode.ai/benchmarks/selfhost/data/orange-rootdisk-reference-setup-scale-dec12.jsonl) and [memory samples](https://contextmode.ai/benchmarks/selfhost/data/orange-rootdisk-resources-dec12.jsonl).
- The VM: [machine.txt](https://contextmode.ai/benchmarks/selfhost/data/machine-dec12.txt). The OpenOrange VM scripts: [setup](https://contextmode.ai/benchmarks/selfhost/data/p7-setup.sh.txt) (RAM disk mount, open file limit, fresh random keys), [the full run](https://contextmode.ai/benchmarks/selfhost/data/p7-go.sh.txt), [cold start](https://contextmode.ai/benchmarks/selfhost/data/p7-startup.sh.txt) and [stop](https://contextmode.ai/benchmarks/selfhost/data/p7-stop.sh.txt).

Thank you to the workerd and Rivet teams. If you see something wrong in our setup or our numbers, tell us and we will fix the post and credit you.

[Get started free](https://console.contextmode.ai/login) [All posts](https://contextmode.ai/blog)
