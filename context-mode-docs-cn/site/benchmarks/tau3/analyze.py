#!/usr/bin/env python3
"""Paired direct-vs-gateway analysis for tau3 banking_knowledge.
usage: analyze.py --direct a.json [b.json ...] --gateway c.json [d.json ...]
A task counts once per arm: the last non-infrastructure_error simulation found across the files (in order).
Only tasks finished in BOTH arms enter the paired table. Cost from per-call usage (summarize.py prices).
`same_run` repeats the table on tasks whose two arms came from the same run index (same file position in both lists),
so a task done in f1 by one arm and in f1b (other tenant, 180 s timeout, 429 storm) by the other is not compared."""
import json, sys, math, random
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from summarize import msg_cost, wilson

def load(files):
    by = {}
    for fi, f in enumerate(files):
        for s in json.load(open(f))['simulations']:
            if s.get('termination_reason') == 'infrastructure_error': continue
            acc = dict(i=0, cw=0, cr=0, o=0, usd=0.0, calls=0, long=0, uusd=0.0)
            for m in s.get('messages') or []:
                u = (m.get('raw_data') or {}).get('usage')
                if not u: continue
                c = msg_cost(u)
                if m.get('role') == 'assistant':
                    for k in ('i', 'cw', 'cr', 'o', 'usd', 'long'): acc[k] += c[k]
                    acc['calls'] += 1
                elif m.get('role') == 'user':
                    acc['uusd'] += c['usd']
            acc['pass'] = int(((s.get('reward_info') or {}).get('reward') or 0) >= 1 - 1e-9)
            acc['term'] = s.get('termination_reason'); acc['run'] = fi
            by[s['task_id']] = acc
    return by

def boot_ratio(a, b, n=10000, seed=1):
    r = random.Random(seed); k = len(a); out = []
    for _ in range(n):
        ix = [r.randrange(k) for _ in range(k)]
        out.append(sum(b[i] for i in ix) / sum(a[i] for i in ix) - 1)
    out.sort(); return out[int(0.025 * n)], out[int(0.975 * n)]

def table(D, G, both):
    res = {}
    for name, X in (('direct', D), ('gateway', G)):
        k = sum(X[t]['pass'] for t in both); n = len(both)
        res[name] = dict(passed=k, pass_rate=round(k / n, 4), ci95=[round(x, 4) for x in wilson(k, n)],
                         agent_usd=round(sum(X[t]['usd'] for t in both), 4), user_usd=round(sum(X[t]['uusd'] for t in both), 4),
                         usd_per_task=round(sum(X[t]['usd'] for t in both) / n, 5),
                         tokens={c: sum(X[t][c] for t in both) for c in ('i', 'cw', 'cr', 'o')},
                         calls=sum(X[t]['calls'] for t in both), long_calls=sum(X[t]['long'] for t in both))
    a = [D[t]['usd'] for t in both]; b = [G[t]['usd'] for t in both]
    res['agent_cost_change'] = round(sum(b) / sum(a) - 1, 4); res['agent_cost_change_ci95'] = [round(x, 4) for x in boot_ratio(a, b)]
    ai = [D[t]['i'] for t in both]; bi = [G[t]['i'] for t in both]
    res['input_tokens_change'] = round(sum(bi) / sum(ai) - 1, 4); res['input_tokens_change_ci95'] = [round(x, 4) for x in boot_ratio(ai, bi)]
    res['discordant'] = dict(direct_only=sum(1 for t in both if D[t]['pass'] and not G[t]['pass']),
                             gateway_only=sum(1 for t in both if G[t]['pass'] and not D[t]['pass']))
    res['mcnemar_exact_p'] = round(mcnemar(res['discordant']['direct_only'], res['discordant']['gateway_only']), 4)
    for c in ('cw', 'cr', 'o'):
        ac = [D[t][c] for t in both]; bc = [G[t][c] for t in both]
        res[c + '_tokens_change'] = round(sum(bc) / sum(ac) - 1, 4) if sum(ac) else None
    return res

def mcnemar(b, c):
    # two-sided exact binomial test on the discordant pairs
    n = b + c
    if n == 0: return 1.0
    k = min(b, c)
    p = sum(math.comb(n, i) for i in range(k + 1)) / 2 ** n
    return min(1.0, 2 * p)

def main():
    argv = [a for a in sys.argv[1:] if a != '--tasks']; i = argv.index('--gateway')
    D, G = load(argv[1:i]), load(argv[i + 1:])
    both = sorted(set(D) & set(G))
    res = dict(tasks_direct=len(D), tasks_gateway=len(G), paired=len(both))
    res.update(table(D, G, both))
    same = [t for t in both if D[t]['run'] == G[t]['run']]
    res['same_run'] = dict(paired=len(same), mixed_run_tasks=[t for t in both if t not in same], **table(D, G, same))
    if '--tasks' in sys.argv: res['rows'] = [dict(task=t, d_pass=D[t]['pass'], g_pass=G[t]['pass'], d_usd=round(D[t]['usd'], 5), g_usd=round(G[t]['usd'], 5), d_calls=D[t]['calls'], g_calls=G[t]['calls'], d_in=D[t]['i'], g_in=G[t]['i']) for t in both]
    print(json.dumps(res, indent=1))

main()
