"""strategies_lab/tsmom_lab.py: time-series momentum (trend) on daily candles, the effect with the strongest
published evidence in this market (Liu & Tsyvinski, RFS 2021; Han, Kang & Ryu: strong for time-series, weak for
cross-sectional once costs are counted). Research only, never touches the bot, the site or the pushes.

Data: the lab's 1h candles + funding (strategies_lab/data, lab.py download), turned into UTC daily closes.
Rules (fixed before the run):
  every Monday 00:00 UTC, for each coin: signal = sign of its return over the last L days;
  mode "ls" = long if > 0, short if < 0;  mode "lo" = long if > 0, else flat;
  size = inverse volatility (60-day daily vol), each coin targets the same risk, the book is scaled to 1x gross;
  hold one week, then rebalance.
Costs: fee 0.03% + slippage 0.05% per side on every change of position (= lab's 0.06% round trip + 0.05%/side),
  plus real funding: a long pays, a short receives every settled rate while held.
Grid on train only: L in 7, 14, 28, 56, 112 days x mode ls/lo (10 sets). Pick = best train Sharpe.
Test = 2025-11-01..2026-10-31, run once.  Pass: test Sharpe > 0.5 and test return > 0.
Baseline shown: equal-weight buy & hold of the same coins, and BTC buy & hold.

usage: python3 strategies_lab/tsmom_lab.py   (after lab.py download; writes strategies_lab/report_tsmom.md, results_tsmom.json)
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE]
import numpy as np
import lab

DAY = 86_400_000
FEE, SLIP = 0.0003, 0.0005
LS = (7, 14, 28, 56, 112)
TRAIN, TEST = lab.TRAIN, lab.TEST


def daily(x):
    d = (x["t"] // DAY).astype(np.int64)
    days, last = np.unique(d, return_index=False), None
    idx = np.r_[np.nonzero(np.diff(d))[0], len(d) - 1]      # last hour of each day
    close = x["c"][idx]
    fund = np.zeros(len(idx))
    if len(x["ft"]):
        fd = x["ft"] // DAY
        pos = np.searchsorted(d[idx], fd)
        ok = (pos < len(idx)) & (d[idx][np.clip(pos, 0, len(idx) - 1)] == fd)
        np.add.at(fund, pos[ok], x["fr"][ok])
    return d[idx], close, fund


def build(syms):
    data = {s: daily(lab.load(s)) for s in syms}
    allday = np.unique(np.concatenate([v[0] for v in data.values()]))
    n, k = len(allday), len(syms)
    C = np.full((n, k), np.nan); F = np.zeros((n, k))
    for j, s in enumerate(syms):
        d, c, f = data[s]
        p = np.searchsorted(allday, d)
        C[p, j] = c; F[p, j] = f
    for j in range(k):                                   # forward-fill gaps
        for i in range(1, n):
            if np.isnan(C[i, j]): C[i, j] = C[i - 1, j]
    return allday, C, F


def backtest(day, C, F, L, mode):
    n, k = C.shape
    R = np.zeros_like(C); R[1:] = C[1:] / C[:-1] - 1
    R = np.nan_to_num(R)
    vol = np.full_like(C, np.nan)
    for i in range(60, n):
        vol[i] = R[i - 59:i + 1].std(0)
    w = np.zeros(k); pnl = np.zeros(n); turn = np.zeros(n)
    for i in range(1, n):
        g = (w * R[i]).sum() - (w * F[i]).sum()          # price move + funding (long pays positive funding)
        pnl[i] = g
        # weights drift is ignored (weekly rebalance, small); rebalance on Monday close (1970-01-01 was Thursday)
        if (day[i] + 3) % 7 == 0 and i >= max(L, 60):
            sig = np.sign(C[i] / C[i - L] - 1)
            if mode == "lo": sig = np.maximum(sig, 0)
            iv = np.where(vol[i] > 0, 1 / vol[i], 0)
            raw = sig * iv
            new = raw / np.abs(raw).sum() if np.abs(raw).sum() > 0 else np.zeros(k)
            tc = np.abs(new - w).sum() * (FEE + SLIP)
            pnl[i] -= tc; turn[i] = np.abs(new - w).sum(); w = new
    return pnl, turn


def stats(pnl, day, a, b):
    sel = (day * DAY >= a) & (day * DAY < b)
    p = pnl[sel]
    if len(p) < 30: return {"days": int(len(p))}
    eq = np.cumprod(1 + p)
    dd = float((eq / np.maximum.accumulate(eq) - 1).min())
    sh = float(p.mean() / p.std() * np.sqrt(365)) if p.std() > 0 else 0.0
    return {"days": int(len(p)), "return_pct": round(100 * (eq[-1] - 1), 1), "sharpe": round(sh, 2),
            "max_dd_pct": round(100 * dd, 1)}


def main():
    syms, _ = lab.universe()
    day, C, F = build(syms)
    res, rows = {}, []
    for L in LS:
        for mode in ("ls", "lo"):
            pnl, turn = backtest(day, C, F, L, mode)
            tr, te = stats(pnl, day, *TRAIN), stats(pnl, day, *TEST)
            res[f"L{L}_{mode}"] = {"train": tr, "test": te, "turnover_per_week": round(float(turn[turn > 0].mean()), 2) if (turn > 0).any() else 0}
    pick = max(res, key=lambda k: res[k]["train"].get("sharpe", -9))
    t = res[pick]["test"]
    ok = t.get("sharpe", -9) > 0.5 and t.get("return_pct", -1) > 0
    R = np.zeros_like(C); R[1:] = np.nan_to_num(C[1:] / C[:-1] - 1)
    ew = R.mean(1); btc = R[:, syms.index("BTCUSDT")]
    base = {"equal-weight hold": {"train": stats(ew, day, *TRAIN), "test": stats(ew, day, *TEST)},
            "BTC hold": {"train": stats(btc, day, *TRAIN), "test": stats(btc, day, *TEST)}}
    fmt = lambda s: f"{s.get('return_pct')} | {s.get('sharpe')} | {s.get('max_dd_pct')}"
    md = ["# time-series momentum (daily, weekly rebalance) on 3 years", "",
          f"{len(syms)} coins, Binance USDT-M, 2023-11..2026-10, costs per side {100*(FEE+SLIP):.2f}% + real funding. "
          "Parameters picked on the train 2 years only, test year run once.", "",
          f"**Picked on train: {pick}. Test year: {'PASS' if ok else 'FAIL'}** (need Sharpe > 0.5 and return > 0)", "",
          "| set | train return % | train Sharpe | train max DD % | test return % | test Sharpe | test max DD % |",
          "|---|---|---|---|---|---|---|"]
    for kk, v in list(res.items()) + list(base.items()):
        md.append(f"| {kk}{' (picked)' if kk == pick else ''} | {fmt(v['train'])} | {fmt(v['test'])} |")
    md.append("")
    open(os.path.join(HERE, "report_tsmom.md"), "w").write("\n".join(md))
    json.dump({"pick": pick, "pass": ok, "sets": res, "baseline": base}, open(os.path.join(HERE, "results_tsmom.json"), "w"), indent=1)
    print("\n".join(md))


if __name__ == "__main__":
    main()
