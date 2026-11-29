"""strategies_lab/carry_check.py: robustness checks of carry_lab's picked set (D7), fixed before looking:
 1 every quarter of the 3 years (CLAUDE.md rule: plus in every quarter of the test year)
 2 long leg and short leg separately (is it one side only?)
 3 costs x2 and x3
 4 without the 3 coins that contributed most in the test year
 5 rebalance on each weekday (is Monday lucky?)
 6 daily correlation / beta to BTC (is it hidden market exposure?)
 7 worst day, worst week, skew (carry is known for crash risk)
Research only, never touches the bot.  usage: python3 strategies_lab/carry_check.py  (writes report_carry_check.md)
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE]
import numpy as np
import lab
from tsmom_lab import build, stats, FEE, SLIP, DAY

D = 7


def run(day, C, F, cost=1.0, weekday=0, drop=(), leg="both"):
    n, k = C.shape
    R = np.zeros_like(C); R[1:] = np.nan_to_num(C[1:] / C[:-1] - 1)
    w = np.zeros(k); pnl = np.zeros(n); contrib = np.zeros((n, k))
    keep = np.array([j not in drop for j in range(k)])
    for i in range(1, n):
        c = w * R[i] - w * F[i]; contrib[i] = c; pnl[i] = c.sum()
        if (day[i] + 3 - weekday) % 7 == 0 and i >= 60:
            score = F[i - D + 1:i + 1].mean(0)
            vol = R[i - 59:i + 1].std(0)
            ok = (vol > 0) & keep
            order = np.argsort(score); order = order[ok[order]]
            m = len(order) // 3
            new = np.zeros(k)
            if m >= 2:
                lo, hi = order[:m], order[-m:]
                iv = np.where(ok, 1 / np.where(vol > 0, vol, 1), 0)
                if leg in ("both", "long"): new[lo] = iv[lo] / iv[lo].sum() * 0.5
                if leg in ("both", "short"): new[hi] = -iv[hi] / iv[hi].sum() * 0.5
            pnl[i] -= np.abs(new - w).sum() * (FEE + SLIP) * cost; w = new
    return pnl, contrib, R


def main():
    syms, _ = lab.universe()
    day, C, F = build(syms)
    md = ["# carry_lab robustness checks (D7)", ""]
    base, contrib, R = run(day, C, F)
    te = (day * DAY >= lab.TEST[0]) & (day * DAY < lab.TEST[1])
    # 1 quarters
    md += ["## 1. Quarters", "", "| quarter | return % | Sharpe |", "|---|---|---|"]
    qs = [("2023-11-01", "2024-02-01"), ("2024-02-01", "2024-05-01"), ("2024-05-01", "2024-08-01"), ("2024-08-01", "2024-11-01"),
          ("2024-11-01", "2025-02-01"), ("2025-02-01", "2025-05-01"), ("2025-05-01", "2025-08-01"), ("2025-08-01", "2025-11-01"),
          ("2025-11-01", "2026-02-01"), ("2026-02-01", "2026-05-01"), ("2026-05-01", "2026-08-01"), ("2026-08-01", "2026-11-01")]
    neg = 0
    for a, b in qs:
        s = stats(base, day, lab.ms(a), lab.ms(b)); md.append(f"| {a[:7]} | {s.get('return_pct')} | {s.get('sharpe')} |")
        neg += (s.get("return_pct") or 0) <= 0
    md += ["", f"Quarters with a loss: {neg} of {len(qs)}", ""]
    # 2 legs
    md += ["## 2. Legs (test year / train)", "", "| leg | test return % | test Sharpe | train return % | train Sharpe |", "|---|---|---|---|---|"]
    for leg in ("long", "short"):
        p, _, _ = run(day, C, F, leg=leg)
        a, b = stats(p, day, *lab.TEST), stats(p, day, *lab.TRAIN)
        md.append(f"| {leg} only | {a.get('return_pct')} | {a.get('sharpe')} | {b.get('return_pct')} | {b.get('sharpe')} |")
    # 3 costs
    md += ["", "## 3. Costs", "", "| costs | test return % | test Sharpe |", "|---|---|---|"]
    for cst in (1, 2, 3):
        p, _, _ = run(day, C, F, cost=cst); a = stats(p, day, *lab.TEST)
        md.append(f"| x{cst} | {a.get('return_pct')} | {a.get('sharpe')} |")
    # 4 drop top 3
    tot = contrib[te].sum(0); top = list(np.argsort(-tot)[:3])
    p, _, _ = run(day, C, F, drop=top); a = stats(p, day, *lab.TEST)
    md += ["", "## 4. Without the 3 best coins of the test year", "",
           "Dropped: " + ", ".join(f"{syms[j]} ({100*tot[j]:+.1f}%)" for j in top) + f" -> test return {a.get('return_pct')} %, Sharpe {a.get('sharpe')}", ""]
    # 5 weekday
    md += ["## 5. Rebalance weekday", "", "| weekday | test return % | test Sharpe | train Sharpe |", "|---|---|---|---|"]
    for wd, nm in enumerate(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]):
        p, _, _ = run(day, C, F, weekday=wd); a, b = stats(p, day, *lab.TEST), stats(p, day, *lab.TRAIN)
        md.append(f"| {nm} | {a.get('return_pct')} | {a.get('sharpe')} | {b.get('sharpe')} |")
    # 6 beta
    btc = R[:, syms.index("BTCUSDT")]
    sel = te & (np.arange(len(day)) > 60)
    cor = float(np.corrcoef(base[sel], btc[sel])[0, 1]); beta = float(np.cov(base[sel], btc[sel])[0, 1] / btc[sel].var())
    # 7 tails
    p = base[sel]; wk = np.add.reduceat(p, np.arange(0, len(p), 7))
    sk = float(((p - p.mean()) ** 3).mean() / p.std() ** 3)
    md += ["", "## 6-7. Market exposure and tails (test year)", "",
           f"Correlation to BTC {cor:+.2f}, beta {beta:+.2f}. Worst day {100*p.min():.2f} %, worst week {100*wk.min():.2f} %, skew {sk:+.2f}.", ""]
    open(os.path.join(HERE, "report_carry_check.md"), "w").write("\n".join(md))
    print("\n".join(md))


if __name__ == "__main__":
    main()
