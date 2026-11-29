"""strategies_lab/carry_lab.py: cross-sectional funding carry, market-neutral. Research only, never touches the bot,
the site or the pushes. Idea from the literature: the funding LEVEL trade has decayed, but ranking coins by funding
(short the most expensive to hold long, long the cheapest) is reported as a modest edge that survives costs.

Rules (fixed before the run), every Monday 00:00 UTC:
  score = mean settled funding rate of each coin over the last D days;
  short the top third (crowded longs pay), long the bottom third; inverse-volatility weights (60-day daily vol),
  each side 0.5x, gross 1x; hold one week.
Costs as tsmom_lab: 0.08% per side on every change, plus the real funding paid / received.
Grid on train only: D in 3, 7, 14 days (3 sets). Pick = best train Sharpe. Test year run once.
Pass: test Sharpe > 0.5 and test return > 0.

usage: python3 strategies_lab/carry_lab.py   (after lab.py download; writes strategies_lab/report_carry.md, results_carry.json)
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE]
import numpy as np
import lab
from tsmom_lab import build, stats, FEE, SLIP, DAY

DS = (3, 7, 14)


def backtest(day, C, F, D):
    n, k = C.shape
    R = np.zeros_like(C); R[1:] = np.nan_to_num(C[1:] / C[:-1] - 1)
    w = np.zeros(k); pnl = np.zeros(n); fpart = np.zeros(n)
    for i in range(1, n):
        pnl[i] = (w * R[i]).sum() - (w * F[i]).sum(); fpart[i] = -(w * F[i]).sum()
        if (day[i] + 3) % 7 == 0 and i >= 60:
            score = F[i - D + 1:i + 1].mean(0)
            vol = R[i - 59:i + 1].std(0)
            ok = vol > 0
            order = np.argsort(score)
            order = order[ok[order]]
            m = len(order) // 3
            new = np.zeros(k)
            if m >= 2:
                lo, hi = order[:m], order[-m:]
                iv = np.where(ok, 1 / np.where(ok, vol, 1), 0)
                new[lo] = iv[lo] / iv[lo].sum() * 0.5
                new[hi] = -iv[hi] / iv[hi].sum() * 0.5
            pnl[i] -= np.abs(new - w).sum() * (FEE + SLIP); w = new
    return pnl, fpart


def main():
    syms, _ = lab.universe()
    day, C, F = build(syms)
    res = {}
    for D in DS:
        pnl, fp = backtest(day, C, F, D)
        res[f"D{D}"] = {"train": stats(pnl, day, *lab.TRAIN), "test": stats(pnl, day, *lab.TEST),
                        "funding_part_test_pct": round(100 * float(fp[(day * DAY >= lab.TEST[0]) & (day * DAY < lab.TEST[1])].sum()), 1)}
    pick = max(res, key=lambda k: res[k]["train"].get("sharpe", -9))
    t = res[pick]["test"]; ok = bool(t.get("sharpe", -9) > 0.5 and t.get("return_pct", -1) > 0)
    fmt = lambda s: f"{s.get('return_pct')} | {s.get('sharpe')} | {s.get('max_dd_pct')}"
    md = ["# cross-sectional funding carry (market-neutral, weekly) on 3 years", "",
          f"{len(syms)} coins, Binance USDT-M, 2023-11..2026-10, costs per side {100*(FEE+SLIP):.2f}% + real funding.", "",
          f"**Picked on train: {pick}. Test year: {'PASS' if ok else 'FAIL'}** (need Sharpe > 0.5 and return > 0)", "",
          "| set | train return % | train Sharpe | train max DD % | test return % | test Sharpe | test max DD % | test funding part % |",
          "|---|---|---|---|---|---|---|---|"]
    for kk, v in res.items():
        md.append(f"| {kk}{' (picked)' if kk == pick else ''} | {fmt(v['train'])} | {fmt(v['test'])} | {v['funding_part_test_pct']} |")
    md.append("")
    open(os.path.join(HERE, "report_carry.md"), "w").write("\n".join(md))
    json.dump({"pick": pick, "pass": ok, "sets": res}, open(os.path.join(HERE, "results_carry.json"), "w"), indent=1)
    print("\n".join(md))


if __name__ == "__main__":
    main()
