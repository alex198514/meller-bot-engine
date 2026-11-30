"""strategies_lab/carry_curve.py: daily equity of carry_pit's rule (D7) on the point-in-time universe for the test
year, N=30 and N=50, plus BTC buy & hold, for a chart. Research only. Run after `carry_pit.py download`.
Writes strategies_lab/carry_curve.json."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE]
import numpy as np
import lab, carry_pit as cp

days, syms, C, V, F = cp.build()
sel = (days * cp.DAY >= lab.TEST[0]) & (days * cp.DAY < lab.TEST[1])
out = {"dates": [str(np.datetime64(int(d), "D")) for d in days[sel]]}
for N in (30, 50):
    p = cp.backtest(days, C, V, F, N, 1.0)[sel]
    out[f"carry_N{N}"] = [round(float(x), 5) for x in np.cumprod(1 + p)]
b = C[:, syms.index("BTCUSDT")]; b = b[sel]
out["btc"] = [round(float(x / b[0]), 5) for x in b]
json.dump(out, open(os.path.join(HERE, "carry_curve.json"), "w"))
print({k: (v[0], v[-1]) for k, v in out.items() if k != "dates"}, out["dates"][0], out["dates"][-1])
