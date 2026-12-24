"""Liquidation cascade rebound test, Binance USDT-M futures, 5m candles + 5m open interest, 24 months.
Research only: nothing here imports or touches the live bot, the site or the pushes (user, 24.12.2026).

Idea: when a cascade of forced liquidations hits (a violent 5m candle while open interest drops: positions are being
closed by force), price often overshoots and then snaps back. Long after a long cascade (big red candle + OI drop),
short after a short cascade (big green candle + OI drop). Both sides are one strategy (no side picked after the test).

Rules:
  sigma  = 1.4826 * median |close/open - 1| of the previous 288 candles (24h), known before the candle.
  event  = closed 5m candle with |ret| >= K * sigma AND open interest (contracts, data.binance.vision metrics)
           at the candle's close <= (1 - D) * open interest at its open.
  entry  = that candle's close. Long if ret < 0, short if ret > 0.
  stop   = beyond the event candle's extreme by 25% of its range (long: low - 0.25*range). risk R = |entry - stop|;
           skipped if R < 0.1% of the price.
  target = entry + T * R (long), mirrored for shorts. Time exit at the close of candle H after entry.
  Exits checked from the next candle; stop first if stop and target are touched in one candle. One position per coin.
Costs: 0.08% per side (taker 0.03% + slippage 0.05%), charged in R: cost_R = 0.0008 * (entry + exit) / R. Also 2x.
Period: 24 full months 2024-12 .. 2026-11.
  train = 2024-12-01 .. 2025-11-30: the parameter set is picked here only (highest avg R with >= 100 trades)
  test  = 2025-12-01 .. 2026-11-30: run once with the train winner.
Parameter sets (24): K in (4, 6) x D in (0.5%, 1%, 2%) x T in (1, 2) x H in (12, 48).
Universe: BTC ETH SOL XRP DOGE BNB ADA AVAX LINK LTC (all listed for the full 24 months).
PASS RULE (written 24.12.2026, before the test; CLAUDE.md rule 2), on the test year after costs:
  >= 100 trades; avg R > +0.10; avg R > 0 in each of the 4 quarters; sum R > 0 without the 3 best coins;
  still positive (sum R > 0) at 2x costs.

usage: python3 strategies_lab/cascade.py download ; python3 strategies_lab/cascade.py run
"""
import io, json, os, sys, time, urllib.request, urllib.error, zipfile
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "cascade_data")
MONTHS = [f"{y}-{m:02d}" for y in range(2024, 2027) for m in range(1, 13)]
MONTHS = [m for m in MONTHS if "2024-12" <= m <= "2026-11"]
ms = lambda d: int(datetime.strptime(d, "%Y-%m-%d").replace(tzinfo=timezone.utc).timestamp() * 1000)
TRAIN = (ms("2024-12-01"), ms("2025-12-01"))
TEST = (ms("2025-12-01"), ms("2026-12-01"))
COST = 0.0008
SETS = [(k, d, tt, h) for k in (4, 6) for d in (0.005, 0.01, 0.02) for tt in (1, 2) for h in (12, 48)]
COINS = "BTCUSDT ETHUSDT SOLUSDT XRPUSDT DOGEUSDT BNBUSDT ADAUSDT AVAXUSDT LINKUSDT LTCUSDT".split()
KL = "https://data.binance.vision/data/futures/um/monthly/klines"
MET = "https://data.binance.vision/data/futures/um/daily/metrics"
STEP = 5 * 60 * 1000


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


def unzip_lines(b):
    z = zipfile.ZipFile(io.BytesIO(b))
    return z.read(z.namelist()[0]).decode().splitlines()


def days():
    d, end = datetime(2024, 12, 1), datetime(2026, 12, 1)
    while d < end:
        yield d.strftime("%Y-%m-%d")
        d += timedelta(days=1)


def dl(sym):
    path = os.path.join(DATA, sym + ".json")
    if os.path.exists(path):
        return sym, "cached"
    kl = {}
    for m in MONTHS:
        b = get(f"{KL}/{sym}/5m/{sym}-5m-{m}.zip")
        if b is None:
            continue
        for line in unzip_lines(b):
            p = line.split(",")
            if not p[0][:1].isdigit():
                continue
            t = int(p[0])
            if t > 10**14:
                t //= 1000
            kl[t] = (float(p[1]), float(p[2]), float(p[3]), float(p[4]))
    oi = {}
    def one(day):
        b = get(f"{MET}/{sym}/{sym}-metrics-{day}.zip")
        out = []
        if b is None:
            return out
        for line in unzip_lines(b):
            p = line.split(",")
            if not p[0][:1].isdigit():
                continue
            try:
                t = int(datetime.strptime(p[0], "%Y-%m-%d %H:%M:%S").replace(tzinfo=timezone.utc).timestamp() * 1000)
                out.append((t - t % STEP, float(p[2])))
            except ValueError:
                pass
        return out
    with ThreadPoolExecutor(12) as ex:
        for rows in ex.map(one, list(days())):
            for t, v in rows:
                oi[t] = v
    ts = sorted(kl)
    rows = [[t, *kl[t], oi.get(t)] for t in ts]
    os.makedirs(DATA, exist_ok=True)
    json.dump(rows, open(path, "w"))
    return sym, f"{len(rows)} candles, {sum(1 for r in rows if r[5] is not None)} with OI"


def download():
    for s, info in map(dl, COINS):
        print(s, info, flush=True)


def load(sym):
    return json.load(open(os.path.join(DATA, sym + ".json")))


def events(rows, k):
    """(i, side) for candles that move >= k sigma, with the OI change over the candle (open -> close)."""
    out, win = [], []
    import bisect
    for i, (t, o, h, l, c, oi) in enumerate(rows):
        r = c / o - 1
        if len(win) >= 288:
            s = sorted(win[-288:])
            sig = 1.4826 * s[144]
            nxt = rows[i + 1][5] if i + 1 < len(rows) else None
            if sig > 0 and abs(r) >= k * sig and oi and nxt and rows[i + 1][0] == t + STEP:
                out.append((i, -1 if r > 0 else 1, nxt / oi - 1))
        win.append(abs(r))
        if len(win) > 600:
            win = win[-288:]
    return out


def trades(rows, evs, d, tt, h):
    res, busy = [], -1
    for i, side, doi in evs:
        if doi > -d or i <= busy:
            continue
        t, o, hi, lo, c, _ = rows[i]
        rng = hi - lo
        entry = c
        stop = lo - 0.25 * rng if side == 1 else hi + 0.25 * rng
        risk = abs(entry - stop)
        if risk < 0.001 * entry:
            continue
        tgt = entry + side * tt * risk
        exit_p, j = None, i
        for j in range(i + 1, min(len(rows), i + 1 + h)):
            _, _, h2, l2, c2, _ = rows[j]
            hit_s = l2 <= stop if side == 1 else h2 >= stop
            hit_t = h2 >= tgt if side == 1 else l2 <= tgt
            if hit_s:
                exit_p = stop; break
            if hit_t:
                exit_p = tgt; break
        if exit_p is None:
            exit_p = rows[j][4]
        busy = j
        gross = side * (exit_p - entry) / risk
        res.append({"t": t, "side": side, "r": gross, "cost": COST * (entry + exit_p) / risk})
    return res


def stats(tr, mult=1.0):
    rs = [x["r"] - mult * x["cost"] for x in tr]
    n = len(rs)
    w = sum(1 for r in rs if r > 0)
    pos, neg = sum(r for r in rs if r > 0), -sum(r for r in rs if r < 0)
    return {"n": n, "win": round(100 * w / n, 1) if n else 0, "sum": round(sum(rs), 1), "avg": round(sum(rs) / n, 3) if n else 0,
            "pf": round(pos / neg, 2) if neg else None}


def period(tr, p):
    return [x for x in tr if p[0] <= x["t"] < p[1]]


def run():
    data = {s: load(s) for s in COINS}
    evc = {}
    for s in COINS:
        for k in (4, 6):
            evc[(s, k)] = events(data[s], k)
        print(s, len(data[s]), "candles,", len(evc[(s, 4)]), "4-sigma moves", flush=True)
    table = []
    for k, d, tt, h in SETS:
        allt = {s: trades(data[s], evc[(s, k)], d, tt, h) for s in COINS}
        tr_train = [x for s in COINS for x in period(allt[s], TRAIN)]
        table.append({"set": [k, d, tt, h], "train": stats(tr_train), "all": allt})
    cand = [x for x in table if x["train"]["n"] >= 100]
    best = max(cand, key=lambda x: x["train"]["avg"]) if cand else max(table, key=lambda x: x["train"]["n"])
    allt = best["all"]
    test_by = {s: period(allt[s], TEST) for s in COINS}
    test = [x for s in COINS for x in test_by[s]]
    st = stats(test)
    q = (TEST[1] - TEST[0]) / 4
    quarters = [stats([x for x in test if TEST[0] + i * q <= x["t"] < TEST[0] + (i + 1) * q])["avg"] for i in range(4)]
    by = {s: stats(test_by[s])["sum"] for s in COINS}
    top3 = sorted(by, key=by.get, reverse=True)[:3]
    wo = stats([x for s in COINS if s not in top3 for x in test_by[s]])["sum"]
    x2 = stats(test, 2.0)["sum"]
    sides = {n: stats([x for x in test if x["side"] == v]) for n, v in (("long", 1), ("short", -1))}
    checks = {"trades >= 100": st["n"] >= 100, "avg R > +0.10": st["avg"] > 0.10, "every quarter > 0": all(v > 0 for v in quarters),
              "positive without 3 best coins": wo > 0, "positive at 2x costs": x2 > 0}
    verdict = all(checks.values())
    k, d, tt, h = best["set"]
    L = ["# Liquidation cascade rebound (5m) - backtest", "",
         "Rules and the pass rule are in the header of strategies_lab/cascade.py (pass rule written 24.12.2026, before the test).",
         f"Universe: {', '.join(c.replace('USDT', '') for c in COINS)}. Train 2024-12..2025-11, test 2025-12..2026-11. Costs 0.08% per side.", "",
         "## Train, all 24 parameter sets", "", "| K sigma | OI drop | target R | max candles | trades | win % | sum R | avg R | PF |", "|---|---|---|---|---|---|---|---|---|"]
    for x in table:
        a, b, c2, e = x["set"]; s2 = x["train"]
        L.append(f"| {a} | {b*100:.1f}% | {c2} | {e} | {s2['n']} | {s2['win']} | {s2['sum']} | {s2['avg']} | {s2['pf']} |")
    L += ["", f"Picked on train: K={k}, OI drop {d*100:.1f}%, target {tt}R, max {h} candles.", "",
          "## Test year with the picked set", "", "| | trades | win % | sum R | avg R | PF |", "|---|---|---|---|---|---|",
          f"| all | {st['n']} | {st['win']} | {st['sum']} | {st['avg']} | {st['pf']} |"]
    for n2, s3 in sides.items():
        L.append(f"| {n2} | {s3['n']} | {s3['win']} | {s3['sum']} | {s3['avg']} | {s3['pf']} |")
    L += ["", f"Quarters (avg R): {', '.join(str(v) for v in quarters)}", f"Without 3 best coins ({', '.join(top3)}): sum R {wo}",
          f"At 2x costs: sum R {x2}", "", "## Pass rule", ""] + [f"- {n3}: {'YES' if v else 'NO'}" for n3, v in checks.items()]
    L += ["", f"**VERDICT: {'PASS -> observation 4-6 weeks, no pushes' if verdict else 'FAIL -> not added to the bot'}**", "",
          "## Test year by coin (sum R)", ""] + [f"- {s.replace('USDT', '')}: {by[s]}" for s in COINS]
    open(os.path.join(HERE, "cascade_report.md"), "w").write("\n".join(L) + "\n")
    json.dump({"picked": best["set"], "train": best["train"], "test": st, "quarters": quarters, "without_top3": wo, "x2": x2,
               "sides": sides, "by_coin": by, "checks": checks, "pass": verdict,
               "table": [{"set": x["set"], "train": x["train"]} for x in table]}, open(os.path.join(HERE, "cascade_results.json"), "w"), indent=1)
    print("\n".join(L))


if __name__ == "__main__":
    {"download": download, "run": run}[sys.argv[1]]()
