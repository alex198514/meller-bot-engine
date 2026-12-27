"""strategies_lab/carry_v2.py: can the live carry rule be improved? Research only, never touches the bot, the site,
the pushes or the live carry check (decision 11.01.2027 stays on the current rule). User, 27.12.2026: "давай делай все".

Base = carry_pit's rule on the point-in-time universe (all listed and delisted USDT-M perpetuals): every Monday rank
the top N coins by 30-day volume by their mean funding over D=7 days, short the most expensive fraction, long the
cheapest fraction, inverse-volatility weights, 0.5x per side, real funding, 0.08% per side costs.
Grid (written 27.12.2026, before the run): N in (50, 80, 120) x fraction in (1/3, 1/5) = 6 sets, D=7 fixed.
Train / test = lab.TRAIN / lab.TEST (same split as carry_lab and carry_pit). Pick = best train Sharpe.
PASS RULE for "v2 is better" on the test year: Sharpe > 0.5, return > 0, still positive at 2x costs, AND test Sharpe
above the current rule (N50, thirds) on the same test year. Otherwise the live rule stays as is.

usage: python3 strategies_lab/carry_v2.py download ; python3 strategies_lab/carry_v2.py run
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE]
import numpy as np
import lab
import carry_pit as CP

SETS = [(n, f) for n in (50, 80, 120) for f in (3, 5)]


def backtest(days, C, V, F, N, frac, cost=1.0):
    n, k = C.shape
    alive = ~np.isnan(C)
    R = np.zeros((n, k)); both = alive[1:] & alive[:-1]
    R[1:][both] = C[1:][both] / C[:-1][both] - 1
    w = np.zeros(k); pnl = np.zeros(n); age = np.cumsum(alive, 0)
    for i in range(1, n):
        dead = (w != 0) & ~alive[i]
        pnl[i] = (w * R[i]).sum() - (w * F[i]).sum()
        if dead.any():
            pnl[i] -= np.abs(w[dead]).sum() * (CP.FEE + CP.SLIP) * cost; w[dead] = 0
        if (days[i] + 3) % 7 == 0 and i >= 60:
            ok = alive[i] & (age[i] >= 60)
            vol30 = V[i - 29:i + 1].sum(0)
            cand = np.nonzero(ok)[0]
            cand = cand[np.argsort(-vol30[cand])][:N]
            sd = R[i - 59:i + 1, cand].std(0)
            cand = cand[sd > 0]; sd = sd[sd > 0]
            score = F[i - CP.D + 1:i + 1, cand].mean(0)
            o = np.argsort(score); m = len(cand) // frac
            new = np.zeros(k)
            if m >= 2:
                lo, hi = o[:m], o[-m:]; iv = 1 / sd
                new[cand[lo]] = iv[lo] / iv[lo].sum() * 0.5
                new[cand[hi]] = -iv[hi] / iv[hi].sum() * 0.5
            pnl[i] -= np.abs(new - w).sum() * (CP.FEE + CP.SLIP) * cost; w = new
    return pnl


def run():
    days, syms, C, V, F = CP.build()
    tab = {}
    for N, fr in SETS:
        p = backtest(days, C, V, F, N, fr)
        tab[(N, fr)] = {"train": CP.stats(p, days, *lab.TRAIN), "test": CP.stats(p, days, *lab.TEST)}
    best = max(SETS, key=lambda s: tab[s]["train"].get("sharpe", -9))
    x2 = CP.stats(backtest(days, C, V, F, best[0], best[1], 2.0), days, *lab.TEST)
    base = tab[(50, 3)]["test"]
    t = tab[best]["test"]
    checks = {"test Sharpe > 0.5": t.get("sharpe", -9) > 0.5, "test return > 0": t.get("return_pct", -1) > 0,
              "positive at 2x costs": x2.get("return_pct", -1) > 0,
              f"test Sharpe above the current rule ({base.get('sharpe')})": t.get("sharpe", -9) > base.get("sharpe", 9)}
    ok = all(checks.values())
    fmt = lambda s: f"{s.get('return_pct')} | {s.get('sharpe')} | {s.get('max_dd_pct')}"
    md = ["# carry v2: bigger universe / narrower legs vs the current rule", "",
          f"Point-in-time universe, {len(syms)} USDT-M perpetuals. D=7. Rules and pass rule in strategies_lab/carry_v2.py (written 27.12.2026, before the run).", "",
          "| N coins | legs | train return % | train Sharpe | train max DD % | test return % | test Sharpe | test max DD % |", "|---|---|---|---|---|---|---|---|"]
    for (N, fr), v in tab.items():
        md.append(f"| {N} | 1/{fr} | {fmt(v['train'])} | {fmt(v['test'])} |")
    md += ["", f"Current rule = N50, legs 1/3. Picked on train: N{best[0]}, legs 1/{best[1]}. At 2x costs: {x2}", ""]
    md += [f"- {k}: {'YES' if v else 'NO'}" for k, v in checks.items()]
    md += ["", f"**VERDICT: {'PASS -> v2 can replace the rule after the live check, with the user yes' if ok else 'FAIL -> the current carry rule stays'}**"]
    open(os.path.join(HERE, "carry_v2_report.md"), "w").write("\n".join(md) + "\n")
    json.dump({"picked": best, "pass": ok, "checks": checks, "x2": x2, "sets": {f"N{a}_1/{b}": v for (a, b), v in tab.items()}},
              open(os.path.join(HERE, "carry_v2_results.json"), "w"), indent=1)
    print("\n".join(md))


if __name__ == "__main__":
    {"download": CP.download, "run": run}[sys.argv[1]]()
