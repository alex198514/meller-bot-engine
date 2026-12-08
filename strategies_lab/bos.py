"""Break of structure (BOS) test, Binance USDT-M futures, 4h candles, 3 years. Research only:
nothing here imports or touches the live bot, the site or the pushes (user, 07.12.2026).

Idea (video trading.volium, 07.12.2026): after a long move up, a 4h candle closes below the last swing low ->
short at that close, stop beyond the extreme of the move, target 1:1. Mirrored for longs after a long move down.
No indicators.

Rules here:
  swing low at j (width k): low[j] is the lowest low of candles j-k..j+k; known only at candle j+k (no look-ahead).
  "long move up" = the last N+1 known swing lows rise one after another (N higher lows).
  short: in such an uptrend, the first close below the last known swing low -> enter at that close;
         stop = highest high from that swing low to the entry candle; target = entry - (stop - entry).
  long: mirrored with swing highs.
  Exits checked from the next candle: stop first if both are touched in one candle. One position per coin.
Costs: 0.08% per side (fee + slippage), charged in R: cost_R = 0.0008 * (entry + exit) / risk. Also 2x costs.
Period: 36 full months 2023-12 .. 2026-11.
  train = 2023-12-01 .. 2025-11-30: the parameter set is picked here only (best BTC profit factor, >= 20 trades)
  test  = 2025-12-01 .. 2026-11-30: run once with the train winner.
Parameter sets (3): (k=2, N=2), (k=3, N=2), (k=5, N=2).
PASS RULE (written 07.12.2026, before the test), on the test year after costs:
  BTC: >= 30 trades and profit factor >= 1.2; BTC still positive at 2x costs;
  BTC + top 30 coins together: positive sum of R.
Universe: BTC + the top 30 others by quote volume in the last 3 months, among candidates with the full 36 months
(coins listed later or delisted are missing: survivorship bias, stated in the report).

usage: python3 strategies_lab/bos.py download ; python3 strategies_lab/bos.py run
"""
import io, json, os, sys, time, urllib.request, urllib.error, zipfile
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "bos_data")
MONTHS = [f"{y}-{m:02d}" for y in range(2023, 2027) for m in range(1, 13)]
MONTHS = [m for m in MONTHS if "2023-12" <= m <= "2026-11"]
ms = lambda d: int(datetime.strptime(d, "%Y-%m-%d").replace(tzinfo=timezone.utc).timestamp() * 1000)
TRAIN = (ms("2023-12-01"), ms("2025-12-01"))
TEST = (ms("2025-12-01"), ms("2026-12-01"))
COST = 0.0008
SETS = [(2, 2), (3, 2), (5, 2)]
CANDIDATES = """BTCUSDT ETHUSDT SOLUSDT XRPUSDT DOGEUSDT BNBUSDT ADAUSDT AVAXUSDT LINKUSDT LTCUSDT DOTUSDT TRXUSDT
BCHUSDT ETCUSDT NEARUSDT APTUSDT ARBUSDT OPUSDT FILUSDT ATOMUSDT SUIUSDT SEIUSDT INJUSDT WLDUSDT 1000PEPEUSDT
1000SHIBUSDT ORDIUSDT AAVEUSDT UNIUSDT FETUSDT STXUSDT IMXUSDT GALAUSDT SANDUSDT CRVUSDT LDOUSDT HBARUSDT ICPUSDT
XLMUSDT ALGOUSDT EGLDUSDT TIAUSDT TRBUSDT DYDXUSDT ENSUSDT JASMYUSDT""".split()
N_OTHERS = 30
BASE = "https://data.binance.vision/data/futures/um/monthly/klines"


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


def dl(sym):
    path = os.path.join(DATA, sym + ".json")
    if os.path.exists(path):
        return sym, "cached"
    rows, missing = {}, 0
    for m in MONTHS:
        b = get(f"{BASE}/{sym}/4h/{sym}-4h-{m}.zip")
        if b is None:
            missing += 1
            continue
        z = zipfile.ZipFile(io.BytesIO(b))
        for line in z.read(z.namelist()[0]).decode().splitlines():
            p = line.split(",")
            if not p[0][:1].isdigit():
                continue
            t = int(p[0])
            if t > 10**14:
                t //= 1000
            rows[t] = [t, float(p[1]), float(p[2]), float(p[3]), float(p[4]), float(p[7])]
    if missing or not rows:
        return sym, f"skip ({missing} months missing)"
    with open(path, "w") as f:
        json.dump([rows[t] for t in sorted(rows)], f)
    return sym, f"{len(rows)} candles"


def download():
    os.makedirs(DATA, exist_ok=True)
    with ThreadPoolExecutor(8) as ex:
        for sym, msg in ex.map(dl, CANDIDATES):
            print(f"{sym}: {msg}", flush=True)


def load(sym):
    with open(os.path.join(DATA, sym + ".json")) as f:
        return json.load(f)


def trades(k_rows, k, n):
    t = [r[0] for r in k_rows]; h = [r[2] for r in k_rows]; l = [r[3] for r in k_rows]; c = [r[4] for r in k_rows]
    pl, ph = [], []                                  # known swing lows / highs: (index, price)
    used_l, used_h = -1, -1
    pos, out = None, []
    for i in range(len(c)):
        j = i - k                                    # candidate swing confirmed at candle i
        if j - k >= 0:
            if l[j] == min(l[j - k:j + k + 1]):
                pl.append((j, l[j]))
            if h[j] == max(h[j - k:j + k + 1]):
                ph.append((j, h[j]))
        if pos is not None:
            side, e, s, tg, et = pos
            res = None
            if side == "S":
                if h[i] >= s: res = (-1.0, s)
                elif l[i] <= tg: res = (1.0, tg)
            else:
                if l[i] <= s: res = (-1.0, s)
                elif h[i] >= tg: res = (1.0, tg)
            if res:
                risk = abs(s - e)
                out.append({"t": et, "side": side, "r": res[0], "cost": COST * (e + res[1]) / risk})
                pos = None
            continue
        if i == 0:
            continue
        # short after a long move up
        if len(pl) >= n + 1 and all(pl[-m][1] > pl[-m - 1][1] for m in range(1, n + 1)):
            li, lp = pl[-1]
            if li != used_l and c[i] < lp <= c[i - 1]:
                stop = max(h[li:i + 1]); risk = stop - c[i]
                used_l = li
                if risk > c[i] * 0.001:
                    pos = ("S", c[i], stop, c[i] - risk, t[i]); continue
        if len(ph) >= n + 1 and all(ph[-m][1] < ph[-m - 1][1] for m in range(1, n + 1)):
            hi, hp = ph[-1]
            if hi != used_h and c[i] > hp >= c[i - 1]:
                stop = min(l[hi:i + 1]); risk = c[i] - stop
                used_h = hi
                if risk > c[i] * 0.001:
                    pos = ("L", c[i], stop, c[i] + risk, t[i])
    return out


def stats(tr, mult=1.0):
    net = [x["r"] - mult * x["cost"] for x in tr]
    win = sum(v for v in net if v > 0); loss = -sum(v for v in net if v < 0)
    return {"n": len(net), "win%": round(100 * sum(1 for x in tr if x["r"] > 0) / len(net), 1) if net else 0,
            "sumR": round(sum(net), 1), "avgR": round(sum(net) / len(net), 3) if net else 0,
            "PF": round(win / loss, 2) if loss else (99 if win else 0)}


def period(tr, p):
    return [x for x in tr if p[0] <= x["t"] < p[1]]


def run():
    have = [s for s in CANDIDATES if os.path.exists(os.path.join(DATA, s + ".json"))]
    data = {s: load(s) for s in have}
    vol = {s: sum(r[5] for r in data[s] if r[0] >= ms("2026-09-01")) for s in have}
    uni = ["BTCUSDT"] + sorted((s for s in have if s != "BTCUSDT"), key=lambda s: -vol[s])[:N_OTHERS]
    L = ["# Break of structure (4h) - backtest", "",
         "Rules and the pass rule are in the header of strategies_lab/bos.py (pass rule written 07.12.2026, before the test).",
         f"Universe: {len(uni)} coins: {', '.join(s.replace('USDT', '') for s in uni)}. "
         "Coins without the full 36 months are not in it (survivorship bias).", "",
         "## Train (2023-12 .. 2025-11), BTC, choosing the parameter set", "",
         "| set (k, N) | trades | win % | sum R | avg R | PF |", "|---|---|---|---|---|---|"]
    best, res = None, {}
    for k, n in SETS:
        tr = trades(data["BTCUSDT"], k, n)
        s = stats(period(tr, TRAIN))
        res[f"{k},{n}"] = s
        L.append(f"| {k}, {n} | {s['n']} | {s['win%']} | {s['sumR']} | {s['avgR']} | {s['PF']} |")
        if s["n"] >= 20 and (best is None or s["PF"] > best[1]["PF"]):
            best = ((k, n), s)
    if best is None:
        best = ((3, 2), res["3,2"])
    k, n = best[0]
    L += ["", f"Picked on train: k={k}, N={n}.", ""]
    btc = trades(data["BTCUSDT"], k, n)
    allt = {s: trades(data[s], k, n) for s in uni}
    bt_test, bt_test2 = stats(period(btc, TEST)), stats(period(btc, TEST), 2)
    bt_train = stats(period(btc, TRAIN))
    pool_test = [x for s in uni for x in period(allt[s], TEST)]
    pool_train = [x for s in uni for x in period(allt[s], TRAIN)]
    pt, ptr = stats(pool_test), stats(pool_train)
    c0 = next(r[4] for r in data["BTCUSDT"] if r[0] >= TEST[0]); c1 = [r[4] for r in data["BTCUSDT"] if r[0] < TEST[1]][-1]
    bh = round(100 * (c1 / c0 - 1), 1)
    L += ["## Result with the picked set", "",
          "| | trades | win % | sum R | avg R | PF |", "|---|---|---|---|---|---|"]
    for name, s in [("BTC train", bt_train), ("BTC test", bt_test), ("BTC test, 2x costs", bt_test2),
                    ("all coins train", ptr), ("all coins test", pt)]:
        L.append(f"| {name} | {s['n']} | {s['win%']} | {s['sumR']} | {s['avgR']} | {s['PF']} |")
    sides = {sd: stats([x for x in period(btc, TEST) if x["side"] == sd]) for sd in ("L", "S")}
    L += ["", f"BTC test by side: longs {sides['L']['n']} trades, {sides['L']['sumR']}R; shorts {sides['S']['n']} trades, {sides['S']['sumR']}R.",
          f"BTC buy & hold over the test year: {bh}%.", ""]
    checks = [("BTC test >= 30 trades", bt_test["n"] >= 30), ("BTC test PF >= 1.2", bt_test["PF"] >= 1.2),
              ("BTC test positive at 2x costs", bt_test2["sumR"] > 0), ("all coins test sum R > 0", pt["sumR"] > 0)]
    ok = all(v for _, v in checks)
    L += ["## Pass rule", ""] + [f"- {name}: {'yes' if v else 'NO'}" for name, v in checks]
    L += ["", f"**VERDICT: {'PASS -> paper trading first' if ok else 'FAIL -> not added to the bot'}**", ""]
    per = sorted(((s, stats(period(allt[s], TEST))) for s in uni), key=lambda x: -x[1]["sumR"])
    L += ["## Test year by coin", "", "| coin | trades | sum R | PF |", "|---|---|---|---|"]
    L += [f"| {s.replace('USDT', '')} | {v['n']} | {v['sumR']} | {v['PF']} |" for s, v in per]
    with open(os.path.join(HERE, "bos_report.md"), "w") as f:
        f.write("\n".join(L) + "\n")
    with open(os.path.join(HERE, "bos_results.json"), "w") as f:
        json.dump({"picked": [k, n], "train_sets": res, "btc_train": bt_train, "btc_test": bt_test,
                   "btc_test_2x": bt_test2, "all_train": ptr, "all_test": pt, "btc_bh_test_pct": bh,
                   "pass": ok}, f, indent=1)
    print("\n".join(L))


if __name__ == "__main__":
    {"download": download, "run": run}[sys.argv[1]]()
