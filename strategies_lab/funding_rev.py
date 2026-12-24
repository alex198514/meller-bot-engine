"""Extreme funding reversal test, Binance USDT-M futures, 1h candles + funding history, 24 months.
Research only: nothing here imports or touches the live bot, the site or the pushes (user, 24.12.2026).

Idea: when the crowd pays a very high funding rate to stay long, the move is crowded and often fades; when shorts pay
a very high rate, a squeeze up is likely. Short after extreme positive funding, long after extreme negative funding.
Both sides are one strategy (no side picked after the test).

Rules:
  at each funding settlement of a coin (data.binance.vision fundingRate files), with rate f:
    extreme high = f >= THR and f >= the 95th percentile of the coin's previous 90 days of settlements -> short
    extreme low  = f <= -THR and f <= the 5th percentile of the previous 90 days                       -> long
  entry  = open of the 1h candle that starts at the settlement time (the rate is known at that moment).
  stop   = entry -/+ A * ATR(14) of the previous 14 closed 1h candles; R = |entry - stop|.
  target = entry +/- T * R. Time exit at the close of candle H after entry.
  Exits checked from the entry candle; stop first if both are touched in one candle. One position per coin.
Costs: 0.08% per side, charged in R; also 2x costs.
Period: 24 full months 2024-12 .. 2026-11; train = first 12 months (parameter set picked here only: highest avg R
with >= 100 trades), test = last 12 months, run once with the train winner.
Parameter sets (16): THR in (0.03%, 0.05%) x A in (2, 3) x T in (1, 2) x H in (24, 72).
Universe: 30 liquid coins with the full 24 months (missing coins dropped, survivorship bias stated).
PASS RULE (written 24.12.2026, before the test; CLAUDE.md rule 2), on the test year after costs:
  >= 100 trades; avg R > +0.10; avg R > 0 in each of the 4 quarters; sum R > 0 without the 3 best coins;
  still positive (sum R > 0) at 2x costs.

usage: python3 strategies_lab/funding_rev.py download ; python3 strategies_lab/funding_rev.py run
"""
import io, json, os, sys, time, urllib.request, urllib.error, zipfile
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "funding_data")
MONTHS = [f"{y}-{m:02d}" for y in range(2024, 2027) for m in range(1, 13)]
HIST_MONTHS = [m for m in MONTHS if "2024-09" <= m <= "2026-11"]      # 3 extra months of funding for the 90-day window
MONTHS = [m for m in MONTHS if "2024-12" <= m <= "2026-11"]
ms = lambda d: int(datetime.strptime(d, "%Y-%m-%d").replace(tzinfo=timezone.utc).timestamp() * 1000)
TRAIN = (ms("2024-12-01"), ms("2025-12-01"))
TEST = (ms("2025-12-01"), ms("2026-12-01"))
COST = 0.0008
HOUR = 3600 * 1000
SETS = [(thr, a, tt, h) for thr in (0.0003, 0.0005) for a in (2, 3) for tt in (1, 2) for h in (24, 72)]
CANDIDATES = """BTCUSDT ETHUSDT SOLUSDT XRPUSDT DOGEUSDT BNBUSDT ADAUSDT AVAXUSDT LINKUSDT LTCUSDT DOTUSDT TRXUSDT
BCHUSDT ETCUSDT NEARUSDT APTUSDT ARBUSDT OPUSDT FILUSDT ATOMUSDT SUIUSDT INJUSDT WLDUSDT 1000PEPEUSDT
1000SHIBUSDT AAVEUSDT UNIUSDT FETUSDT LDOUSDT HBARUSDT ICPUSDT XLMUSDT TIAUSDT ENAUSDT ORDIUSDT""".split()
N = 30
KL = "https://data.binance.vision/data/futures/um/monthly/klines"
FR = "https://data.binance.vision/data/futures/um/monthly/fundingRate"


def get(url):
    for a in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=60) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return None
            time.sleep(2 * (a + 1))
        except Exception:
            time.sleep(2 * (a + 1))
    return None


def lines(b):
    z = zipfile.ZipFile(io.BytesIO(b))
    return z.read(z.namelist()[0]).decode().splitlines()


def dl(sym):
    path = os.path.join(DATA, sym + ".json")
    if os.path.exists(path):
        return sym, True
    kl, fr, miss = [], [], 0
    for m in MONTHS:
        b = get(f"{KL}/{sym}/1h/{sym}-1h-{m}.zip")
        if b is None:
            miss += 1
            continue
        for ln in lines(b):
            p = ln.split(",")
            if not p[0][:1].isdigit():
                continue
            t = int(p[0])
            if t > 10**14:
                t //= 1000
            kl.append([t, float(p[1]), float(p[2]), float(p[3]), float(p[4])])
    for m in HIST_MONTHS:
        b = get(f"{FR}/{sym}/{sym}-fundingRate-{m}.zip")
        if b is None:
            if m >= "2024-12":
                miss += 1
            continue
        for ln in lines(b):
            p = ln.split(",")
            if not p[0][:1].isdigit():
                continue
            t = int(p[0])
            if t > 10**14:
                t //= 1000
            fr.append([t, float(p[-1])])
    if miss:
        return sym, False
    os.makedirs(DATA, exist_ok=True)
    kl.sort(); fr.sort()
    json.dump({"kl": kl, "fr": fr}, open(path, "w"))
    return sym, True


def download():
    with ThreadPoolExecutor(6) as ex:
        res = list(ex.map(dl, CANDIDATES))
    ok = [s for s, g in res if g][:N]
    json.dump(ok, open(os.path.join(DATA, "universe.json"), "w"))
    print("universe:", len(ok), " ".join(ok), "| dropped:", " ".join(s for s, g in res if not g), flush=True)


def trades(d, thr, a, tt, h):
    kl, fr = d["kl"], d["fr"]
    idx = {k[0]: i for i, k in enumerate(kl)}
    if "sig" not in d:                      # percentiles of the previous 90 days, computed once per coin
        sig, lo = [], 0
        for k, (t, f) in enumerate(fr):
            while fr[lo][0] < t - 90 * 24 * HOUR:
                lo += 1
            past = fr[lo:k]
            if len(past) >= 60:
                vals = sorted(x[1] for x in past)
                sig.append((t, f, vals[int(0.95 * (len(vals) - 1))], vals[int(0.05 * (len(vals) - 1))]))
        d["sig"] = sig
    out, busy = [], -1
    for t, f, p95, p05 in d["sig"]:
        side = -1 if (f >= thr and f >= p95) else 1 if (f <= -thr and f <= p05) else 0
        tc = t - t % HOUR
        i = idx.get(tc)
        if not side or i is None or i < 15 or i <= busy:
            continue
        atr = sum(max(kl[j][2] - kl[j][3], abs(kl[j][2] - kl[j - 1][4]), abs(kl[j][3] - kl[j - 1][4])) for j in range(i - 14, i)) / 14
        entry = kl[i][1]
        risk = a * atr
        if risk <= 0:
            continue
        stop, tgt = entry - side * risk, entry + side * tt * risk
        ex, j = None, i
        for j in range(i, min(len(kl), i + h)):
            _, _, hi, lo, c = kl[j]
            if (lo <= stop) if side == 1 else (hi >= stop):
                ex = stop; break
            if (hi >= tgt) if side == 1 else (lo <= tgt):
                ex = tgt; break
        if ex is None:
            ex = kl[j][4]
        busy = j
        out.append({"t": tc, "side": side, "r": side * (ex - entry) / risk, "cost": COST * (entry + ex) / risk})
    return out


def stats(tr, mult=1.0):
    rs = [x["r"] - mult * x["cost"] for x in tr]
    n = len(rs)
    pos, neg = sum(r for r in rs if r > 0), -sum(r for r in rs if r < 0)
    return {"n": n, "win": round(100 * sum(r > 0 for r in rs) / n, 1) if n else 0, "sum": round(sum(rs), 1),
            "avg": round(sum(rs) / n, 3) if n else 0, "pf": round(pos / neg, 2) if neg else None}


per = lambda tr, p: [x for x in tr if p[0] <= x["t"] < p[1]]


def run():
    coins = json.load(open(os.path.join(DATA, "universe.json")))
    data = {s: json.load(open(os.path.join(DATA, s + ".json"))) for s in coins}
    table = []
    for st in SETS:
        allt = {s: trades(data[s], *st) for s in coins}
        table.append({"set": list(st), "train": stats([x for s in coins for x in per(allt[s], TRAIN)]), "all": allt})
    cand = [x for x in table if x["train"]["n"] >= 100]
    best = max(cand, key=lambda x: x["train"]["avg"]) if cand else max(table, key=lambda x: x["train"]["n"])
    tb = {s: per(best["all"][s], TEST) for s in coins}
    test = [x for s in coins for x in tb[s]]
    st = stats(test)
    q = (TEST[1] - TEST[0]) / 4
    quarters = [stats([x for x in test if TEST[0] + i * q <= x["t"] < TEST[0] + (i + 1) * q])["avg"] for i in range(4)]
    by = {s: stats(tb[s])["sum"] for s in coins}
    top3 = sorted(by, key=by.get, reverse=True)[:3]
    wo = stats([x for s in coins if s not in top3 for x in tb[s]])["sum"]
    x2 = stats(test, 2.0)["sum"]
    sides = {n: stats([x for x in test if x["side"] == v]) for n, v in (("long", 1), ("short", -1))}
    checks = {"trades >= 100": st["n"] >= 100, "avg R > +0.10": st["avg"] > 0.10, "every quarter > 0": all(v > 0 for v in quarters),
              "positive without 3 best coins": wo > 0, "positive at 2x costs": x2 > 0}
    ok = all(checks.values())
    thr, a, tt, h = best["set"]
    L = ["# Extreme funding reversal (1h) - backtest", "", "Rules and the pass rule are in the header of strategies_lab/funding_rev.py (pass rule written 24.12.2026, before the test).",
         f"Universe ({len(coins)}): {', '.join(c.replace('USDT', '') for c in coins)}. Train 2024-12..2025-11, test 2025-12..2026-11. Costs 0.08% per side.", "",
         "## Train, all 16 parameter sets", "", "| funding thr | stop ATR | target R | max hours | trades | win % | sum R | avg R | PF |", "|---|---|---|---|---|---|---|---|---|"]
    for x in table:
        a1, b1, c1, d1 = x["set"]; s2 = x["train"]
        L.append(f"| {a1*100:.2f}% | {b1} | {c1} | {d1} | {s2['n']} | {s2['win']} | {s2['sum']} | {s2['avg']} | {s2['pf']} |")
    L += ["", f"Picked on train: funding >= {thr*100:.2f}%, stop {a} ATR, target {tt}R, max {h} hours.", "", "## Test year with the picked set", "",
          "| | trades | win % | sum R | avg R | PF |", "|---|---|---|---|---|---|", f"| all | {st['n']} | {st['win']} | {st['sum']} | {st['avg']} | {st['pf']} |"]
    for n2, s3 in sides.items():
        L.append(f"| {n2} | {s3['n']} | {s3['win']} | {s3['sum']} | {s3['avg']} | {s3['pf']} |")
    L += ["", f"Quarters (avg R): {', '.join(str(v) for v in quarters)}", f"Without 3 best coins ({', '.join(top3)}): sum R {wo}", f"At 2x costs: sum R {x2}",
          "", "## Pass rule", ""] + [f"- {k}: {'YES' if v else 'NO'}" for k, v in checks.items()]
    L += ["", f"**VERDICT: {'PASS -> observation 4-6 weeks, no pushes' if ok else 'FAIL -> not added to the bot'}**", "", "## Test year by coin (sum R)", ""]
    L += [f"- {s.replace('USDT', '')}: {by[s]}" for s in coins]
    open(os.path.join(HERE, "funding_rev_report.md"), "w").write("\n".join(L) + "\n")
    json.dump({"picked": best["set"], "train": best["train"], "test": st, "quarters": quarters, "without_top3": wo, "x2": x2, "sides": sides,
               "by_coin": by, "checks": checks, "pass": ok, "table": [{"set": x["set"], "train": x["train"]} for x in table]},
              open(os.path.join(HERE, "funding_rev_results.json"), "w"), indent=1)
    print("\n".join(L))


if __name__ == "__main__":
    {"download": download, "run": run}[sys.argv[1]]()
