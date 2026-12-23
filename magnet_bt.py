"""Backtest of the liquidation magnet (12 months, 6 coins, 15m candles). Changes nothing live.

Question: when the app says "price is pulled to the cluster above/below", does price reach THAT cluster before the
cluster on the other side more often than chance?

Metric (first touch): every hour, on the last 96 closed 15m candles, build the same clusters as the app (magnet.py).
Follow the next H hours candle by candle; record which cluster is touched first (a candle touching both = skipped,
none touched = skipped). Chance level is measured, not assumed: from ALL hours, how often a level at the same relative
distance r = d_called / (d_called + d_other) is touched first (20 bins of r, per H, both sides pooled, so the nearer
level's head start is in the chance level). edge = called-first rate - chance level, in percentage points.

Configs: side choice pull (size/distance, current app), size (bigger cluster), near (nearer cluster); each also
contra (the opposite side); H = 4, 8, 12, 24 h. 24 configs.

PASS RULE (written before the run):
  1. The config is chosen ONLY on months 1-6 (highest edge, n >= 300).
  2. On months 7-12 that config must have: n >= 300, edge >= +5 pp, edge > 0 in each of the 4 quarters of the
     whole year, and edge > 0 with the 2 best coins removed, and edge > 0 for up calls and for down calls separately.
  PASS -> the app and the call of the day switch to that config. FAIL -> the app shows the magnet as
  "not better than chance" and the call of the day is labelled an experiment.
"""
import json, os, time
from fetch_history import fetch_json
import magnet as M

COINS = M.COINS
Q = 15 * 60 * 1000
DAYS = 365
HS = [4, 8, 12, 24]


def history(sym, start, end):
    rows, t = [], start
    while t < end:
        k = fetch_json(f"/api/v3/klines?symbol={sym}&interval=15m&limit=1000&startTime={t}")
        if not k:
            break
        rows += [{"t": x[0], "h": float(x[2]), "l": float(x[3]), "c": float(x[4]), "v": float(x[7])} for x in k]
        t = k[-1][0] + Q
        time.sleep(0.15)
    return [r for r in rows if r["t"] < end]


def main():
    end = (int(time.time() * 1000) // Q) * Q
    start = end - DAYS * 86400000
    mid = start + (end - start) // 2
    recs = []   # one record per (coin, hour): sides + first-touch outcome per H
    for sym in COINS:
        rows = history(sym, start - 96 * Q, end)
        print(sym, len(rows), flush=True)
        for i in range(96, len(rows) - 1, 4):            # hourly
            if rows[i]["t"] < start:
                continue
            win = rows[i - 96:i]
            cl = M.clusters(win)
            if not cl:
                continue
            last, nu, nd = cl
            if not nu or not nd:
                continue
            out = {}
            for H in HS:
                fut = rows[i:i + H * 4]
                first = None
                for r in fut:
                    a, b = r["h"] >= nu[0], r["l"] <= nd[0]
                    if a and b:
                        first = "x"; break
                    if a or b:
                        first = "up" if a else "dn"; break
                out[H] = first
            recs.append({"sym": sym, "t": rows[i]["t"], "du": nu[1], "dd": nd[1], "vu": nu[2], "vd": nd[2], "o": out})
    print("records", len(recs), flush=True)

    NBIN = 20
    curve = {}
    for H in HS:
        cnt = [[0, 0] for _ in range(NBIN)]
        for r in recs:
            f = r["o"][H]
            if f in (None, "x"):
                continue
            ru = r["du"] / (r["du"] + r["dd"])
            for rat, won in ((ru, f == "up"), (1 - ru, f == "dn")):
                b = min(NBIN - 1, int(rat * NBIN))
                cnt[b][0] += won; cnt[b][1] += 1
        curve[H] = [c[0] / c[1] if c[1] else 0.5 for c in cnt]

    def side(r, mode):
        pu, pd = r["vu"] / max(r["du"], .002), r["vd"] / max(r["dd"], .002)
        if mode == "pull":
            return "up" if pu > pd * 1.3 else "dn" if pd > pu * 1.3 else None
        if mode == "size":
            return "up" if r["vu"] > r["vd"] * 1.3 else "dn" if r["vd"] > r["vu"] * 1.3 else None
        return "up" if r["du"] < r["dd"] else "dn"

    def stats(rs, mode, contra, H, only=None):
        n = w = 0; imp = 0.0
        for r in rs:
            s = side(r, mode)
            f = r["o"][H]
            if not s or f in (None, "x"):
                continue
            if contra:
                s = "dn" if s == "up" else "up"
            if only and s != only:
                continue
            dc, do = (r["du"], r["dd"]) if s == "up" else (r["dd"], r["du"])
            n += 1; w += f == s; imp += curve[H][min(NBIN - 1, int(dc / (dc + do) * NBIN))]
        return {"n": n, "rate": w / n if n else 0, "chance": imp / n if n else 0,
                "edge": (w - imp) / n * 100 if n else 0}

    cfgs = [(m, c, H) for m in ("pull", "size", "near") for c in (False, True) for H in HS]
    first = [r for r in recs if r["t"] < mid]
    second = [r for r in recs if r["t"] >= mid]
    table = []
    for cfg in cfgs:
        a, b, al = stats(first, *cfg), stats(second, *cfg), stats(recs, *cfg)
        table.append({"mode": cfg[0], "contra": cfg[1], "H": cfg[2], "is": a, "oos": b, "all": al})
    cand = [t for t in table if t["is"]["n"] >= 300]
    best = max(cand, key=lambda t: t["is"]["edge"])
    cfg = (best["mode"], best["contra"], best["H"])
    qlen = (end - start) / 4
    quarters = [stats([r for r in recs if start + k * qlen <= r["t"] < start + (k + 1) * qlen], *cfg)["edge"] for k in range(4)]
    per = {s: stats([r for r in second if r["sym"] == s], *cfg)["edge"] for s in COINS}
    top2 = sorted(per, key=per.get, reverse=True)[:2]
    wo = stats([r for r in second if r["sym"] not in top2], *cfg)["edge"]
    o = best["oos"]
    ud = {d: stats(second, *cfg, only=d)["edge"] for d in ("up", "dn")}
    checks = {"oos_n>=300": o["n"] >= 300, "oos_edge>=5": o["edge"] >= 5,
              "all_quarters>0": all(q > 0 for q in quarters), "without_top2>0": wo > 0,
              "up_and_down>0": ud["up"] > 0 and ud["dn"] > 0}
    res = {"updated": time.strftime("%Y-%m-%dT%H:%MZ", time.gmtime()), "days": DAYS, "records": len(recs),
           "chosen": {"mode": cfg[0], "contra": cfg[1], "H": cfg[2]}, "is": best["is"], "oos": o,
           "quarters": quarters, "per_coin_oos": per, "without_top2": wo, "up_down_oos": ud, "checks": checks,
           "pass": all(checks.values()), "table": table}
    os.makedirs("paper", exist_ok=True)
    json.dump(res, open("paper/magnet_bt.json", "w"), indent=1)
    os.makedirs("site", exist_ok=True)
    json.dump({k: res[k] for k in res if k != "table"}, open("site/magnet_bt.json", "w"))
    print(json.dumps({k: res[k] for k in res if k != "table"}, indent=1))
    for t in table:
        print(t["mode"], "contra" if t["contra"] else "     ", t["H"], "IS %+.1f n%d" % (t["is"]["edge"], t["is"]["n"]),
              "OOS %+.1f n%d" % (t["oos"]["edge"], t["oos"]["n"]))


if __name__ == "__main__":
    main()
