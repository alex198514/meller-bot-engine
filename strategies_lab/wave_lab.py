"""strategies_lab/wave_lab.py: the live bot's wave-3 signal on 3 years of Binance futures 1h candles.
Research only: imports wave_test (the exact rules the live bot uses via paper.wave_at) and the lab's data;
never touches the bot, the site or the pushes.

Rules are NOT tuned here: wave_test.run as live (ZigZag 3 ATR on closes, wave 2 retrace 38.2-78.6%, stop order at
the top of wave 1, stop = wave 2 extreme, target = 1.618 x wave 1), time exit 24 candles as in the live bot.
Costs as the lab: fee 0.06% round trip + slippage 0.05% per side.
Splits: year 1 / year 2 (= "train" years of the lab) / year 3 (test), long / short, and BTC regime
(BTC close above / below its 200-day average at entry), so we see if the live short edge is just a falling market.
Pass (same bar as the lab): last year >= 100 trades and avg R > +0.10, for the side we push (short).

usage: python3 strategies_lab/wave_lab.py   (after lab.py download; writes strategies_lab/report_waves.md, results_waves.json)
"""
import json, os, sys
from datetime import datetime, timezone
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.dirname(HERE)]
import numpy as np
import lab
import wave_test as W

W.FEE_RT, W.SLIP, W.MAX_HOLD = 0.0006, 0.0005, 24
iso = lambda t: datetime.fromtimestamp(int(t) / 1000, tz=timezone.utc).strftime("%Y-%m-%d %H:%M")
YEARS = [("y1 23/11-24/10", "2023-11-01", "2024-11-01"), ("y2 24/11-25/10", "2024-11-01", "2025-11-01"),
         ("y3 25/11-26/10 (test)", "2025-11-01", "2026-11-01")]


def stats(tr):
    if not tr: return {"n": 0, "win": None, "avg_r": None, "total_r": 0.0, "max_dd": 0.0}
    r = np.array([x["r"] for x in sorted(tr, key=lambda x: x["t"])])
    eq = np.cumsum(r)
    dd = float((eq - np.maximum.accumulate(np.concatenate([[0], eq]))[1:]).min())
    return {"n": len(r), "win": round(100 * float((r > 0).mean()), 1), "avg_r": round(float(r.mean()), 3),
            "total_r": round(float(r.sum()), 1), "max_dd": round(dd, 1)}


def main():
    syms, _ = lab.universe()
    btc = lab.load("BTCUSDT")
    sma = np.convolve(btc["c"], np.ones(4800) / 4800, "full")[:len(btc["c"])]
    sma[:4799] = np.nan
    bull = {int(t): bool(c > s) if not np.isnan(s) else None for t, c, s in zip(btc["t"], btc["c"], sma)}
    tr = []
    for s in syms:
        x = lab.load(s)
        b = [{"t": iso(t), "o": float(o), "h": float(h), "l": float(l), "c": float(c), "ms": int(t)}
             for t, o, h, l, c in zip(x["t"], x["o"], x["h"], x["l"], x["c"])]
        ms_of = {y["t"]: y["ms"] for y in b}
        for t in W.run(b, s):
            t["reg"] = bull.get(ms_of[t["t"]])
            tr.append(t)
        print(s, len(tr), flush=True)
    rows, res = [], {}
    def add(name, sel):
        st = stats(sel); res[name] = st
        rows.append(f"| {name} | {st['n']} | {st['win']} | {st['avg_r']} | {st['total_r']} | {st['max_dd']} |")
    for yn, a, b_ in YEARS:
        y = [t for t in tr if a <= t["t"][:10] < b_]
        add(f"{yn} both", y); add(f"{yn} long", [t for t in y if t["side"] == 1]); add(f"{yn} short", [t for t in y if t["side"] == -1])
    for side, nm in ((1, "long"), (-1, "short")):
        for reg, rn in ((True, "BTC above 200d"), (False, "BTC below 200d")):
            add(f"3y {nm}, {rn}", [t for t in tr if t["side"] == side and t["reg"] is reg])
    test_short = res["y3 25/11-26/10 (test) short"]
    ok = test_short["n"] >= 100 and (test_short["avg_r"] or -9) > 0.10
    by = {}
    for t in tr:
        if t["t"] >= "2025-11-01" and t["side"] == -1: by[t["sym"]] = by.get(t["sym"], 0) + t["r"]
    top = sorted(by, key=lambda k: -by[k])
    md = ["# wave-3 (live bot rules) on 3 years", "",
          f"{len(syms)} coins, Binance USDT-M 1h, 2023-11..2026-10. Rules unchanged from the live bot, time exit 24 candles, "
          "fee 0.06% round trip + slippage 0.05% per side. Same universe and survivorship note as report.md.", "",
          f"**Shorts on the test year: {'PASS' if ok else 'FAIL'}** (need 100+ trades and avg R > +0.10)", "",
          "| slice | trades | win % | avg R | total R | max DD R |", "|---|---|---|---|---|---|"] + rows + ["",
          "Test-year shorts by coin: best " + ", ".join(f"{k} {by[k]:+.1f}" for k in top[:3]) +
          "; worst " + ", ".join(f"{k} {by[k]:+.1f}" for k in top[-3:]), ""]
    open(os.path.join(HERE, "report_waves.md"), "w").write("\n".join(md))
    json.dump({"pass_short_test": ok, "slices": res}, open(os.path.join(HERE, "results_waves.json"), "w"), indent=1)
    print("\n".join(md))


if __name__ == "__main__":
    main()
