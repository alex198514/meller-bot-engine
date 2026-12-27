"""Short-term cross-sectional REVERSAL test, Binance USDT-M futures, daily candles + funding, 24 months.
Research only: nothing here imports or touches the live bot, the site or the pushes (user, 27.12.2026).

Idea: over a few days the coins that fell most bounce back relative to the ones that rose most (short-term reversal,
the opposite horizon of the momentum test that failed). Market-neutral: long the weakest, short the strongest.

Rules:
  every L days at 00:00 UTC, rank the universe by the return over the previous L days (closed daily candles only).
  long the bottom N (biggest losers), short the top N (biggest winners), each leg 50%, equal weight; hold L days.
  daily P&L from close-to-close returns; funding paid/received from the fundingRate files (long pays positive rate,
  short receives it); costs 0.08% per side on the traded weight at each rebalance (turnover-based). Also 2x costs.
Period: 24 full months 2024-12 .. 2026-11; train = first 12 months (set picked here only: highest Sharpe),
test = last 12 months, run once with the train winner.
Sets (6): L in (1, 3, 5) days x N in (5, 10).
Universe: the same 30 liquid coins as funding_rev.py (full 24 months; survivorship bias stated).
PASS RULE (written 27.12.2026, before the test), on the test year after costs and funding:
  total return > 0; annualised Sharpe > 1.0; at least 3 of 4 quarters positive; max drawdown better than -20%;
  still positive at 2x costs.

usage: python3 strategies_lab/xs_reversal.py download ; python3 strategies_lab/xs_reversal.py run
"""
import io, json, math, os, sys, time, urllib.request, urllib.error, zipfile
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "xsrev_data")
ALLM = [f"{y}-{m:02d}" for y in range(2024, 2027) for m in range(1, 13)]
MONTHS = [m for m in ALLM if "2024-10" <= m <= "2026-11"]          # 2 warm-up months for the 28-day lookback
ms = lambda d: int(datetime.strptime(d, "%Y-%m-%d").replace(tzinfo=timezone.utc).timestamp() * 1000)
TRAIN = (ms("2024-12-01"), ms("2025-12-01"))
TEST = (ms("2025-12-01"), ms("2026-12-01"))
COST = 0.0008
DAY = 86400000
SETS = [(l, n) for l in (1, 3, 5) for n in (5, 10)]
COINS = """BTCUSDT ETHUSDT SOLUSDT XRPUSDT DOGEUSDT BNBUSDT ADAUSDT AVAXUSDT LINKUSDT LTCUSDT DOTUSDT TRXUSDT
BCHUSDT ETCUSDT NEARUSDT APTUSDT ARBUSDT OPUSDT FILUSDT ATOMUSDT SUIUSDT INJUSDT WLDUSDT 1000PEPEUSDT
1000SHIBUSDT AAVEUSDT UNIUSDT FETUSDT LDOUSDT HBARUSDT""".split()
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
    close, fund, miss = {}, {}, 0
    for m in MONTHS:
        b = get(f"{KL}/{sym}/1d/{sym}-1d-{m}.zip")
        if b is None:
            miss += 1; continue
        for ln in lines(b):
            p = ln.split(",")
            if not p[0][:1].isdigit():
                continue
            t = int(p[0]); t = t // 1000 if t > 10**14 else t
            close[t - t % DAY] = float(p[4])
        b = get(f"{FR}/{sym}/{sym}-fundingRate-{m}.zip")
        if b is None:
            miss += 1; continue
        for ln in lines(b):
            p = ln.split(",")
            if not p[0][:1].isdigit():
                continue
            t = int(p[0]); t = t // 1000 if t > 10**14 else t
            d = t - t % DAY
            fund[d] = fund.get(d, 0.0) + float(p[-1])
    if miss:
        return sym, False
    os.makedirs(DATA, exist_ok=True)
    json.dump({"close": close, "fund": fund}, open(path, "w"))
    return sym, True


def download():
    with ThreadPoolExecutor(6) as ex:
        res = list(ex.map(dl, COINS))
    ok = [s for s, g in res if g]
    json.dump(ok, open(os.path.join(DATA, "universe.json"), "w"))
    print("universe", len(ok), "dropped", [s for s, g in res if not g], flush=True)


def backtest(data, coins, L, N, mult=1.0):
    days = sorted(set.intersection(*[set(data[s]["close"]) for s in coins]))
    w, out = {}, []                                   # current weights; daily (t, ret)
    for k in range(L + 1, len(days)):
        t, tp = days[k], days[k - 1]
        # P&L of the day (positions held from tp close to t close) + funding settled during day t
        r = 0.0
        for s, x in w.items():
            c = data[s]["close"]
            r += x * (c[t] / c[tp] - 1) - x * data[s]["fund"].get(t, 0.0)
        # rebalance at Monday 00:00 = after Sunday's close: t is the open time of the candle that just closed
        if ((t + DAY) // DAY) % L == 0:
            mom = {s: data[s]["close"][t] / data[s]["close"][days[k - L]] - 1 for s in coins}
            rk = sorted(coins, key=lambda s: mom[s])
            new = {s: 0.5 / N for s in rk[:N]}          # long the losers
            new.update({s: -0.5 / N for s in rk[-N:]})  # short the winners
            turn = sum(abs(new.get(s, 0) - w.get(s, 0)) for s in set(new) | set(w))
            r -= mult * COST * turn
            w = new
        out.append((t + DAY, r))
    return out


def metrics(rs):
    if not rs:
        return {"ret": 0, "sharpe": 0, "dd": 0, "n": 0}
    eq, peak, dd = 1.0, 1.0, 0.0
    for _, r in rs:
        eq *= 1 + r; peak = max(peak, eq); dd = min(dd, eq / peak - 1)
    v = [r for _, r in rs]; m = sum(v) / len(v); sd = math.sqrt(sum((x - m) ** 2 for x in v) / len(v)) or 1e-12
    return {"ret": round(100 * (eq - 1), 2), "sharpe": round(m / sd * math.sqrt(365), 2), "dd": round(100 * dd, 2), "n": len(v)}


per = lambda rs, p: [x for x in rs if p[0] <= x[0] < p[1]]


def run():
    coins = json.load(open(os.path.join(DATA, "universe.json")))
    data = {}
    for s in coins:
        d = json.load(open(os.path.join(DATA, s + ".json")))
        data[s] = {"close": {int(k): v for k, v in d["close"].items()}, "fund": {int(k): v for k, v in d["fund"].items()}}
    table = []
    for L, N in SETS:
        rs = backtest(data, coins, L, N)
        table.append({"set": [L, N], "train": metrics(per(rs, TRAIN)), "test_all": rs})
    best = max(table, key=lambda x: x["train"]["sharpe"])
    L, N = best["set"]
    test = per(best["test_all"], TEST)
    st = metrics(test)
    q = (TEST[1] - TEST[0]) / 4
    quarters = [metrics([x for x in test if TEST[0] + k * q <= x[0] < TEST[0] + (k + 1) * q])["ret"] for k in range(4)]
    x2 = metrics(per(backtest(data, coins, L, N, 2.0), TEST))["ret"]
    checks = {"return > 0": st["ret"] > 0, "Sharpe > 1.0": st["sharpe"] > 1.0, ">= 3 quarters positive": sum(v > 0 for v in quarters) >= 3,
              "max drawdown better than -20%": st["dd"] > -20, "positive at 2x costs": x2 > 0}
    ok = all(checks.values())
    Lr = ["# Short-term cross-sectional reversal - backtest", "", "Rules and the pass rule are in the header of strategies_lab/xs_reversal.py (written 27.12.2026, before the test).",
          f"Universe ({len(coins)}): {', '.join(c.replace('USDT', '') for c in coins)}. Train 2024-12..2025-11, test 2025-12..2026-11. Costs 0.08% per side, funding included.", "",
          "## Train", "", "| lookback = hold days | coins per side | return % | Sharpe | max DD % |", "|---|---|---|---|---|"]
    for x in table:
        a, b = x["set"]; m = x["train"]
        Lr.append(f"| {a} | {b} | {m['ret']} | {m['sharpe']} | {m['dd']} |")
    Lr += ["", f"Picked on train: lookback/hold {L} days, {N} coins per side.", "", "## Test year", "",
           f"Return {st['ret']}%, Sharpe {st['sharpe']}, max drawdown {st['dd']}%, days {st['n']}.",
           f"Quarters (return %): {', '.join(str(v) for v in quarters)}", f"At 2x costs: return {x2}%", "", "## Pass rule", ""]
    Lr += [f"- {k}: {'YES' if v else 'NO'}" for k, v in checks.items()]
    Lr += ["", f"**VERDICT: {'PASS -> observation 4-6 weeks, no pushes' if ok else 'FAIL -> not added to the bot'}**"]
    open(os.path.join(HERE, "xs_reversal_report.md"), "w").write("\n".join(Lr) + "\n")
    json.dump({"picked": best["set"], "train": best["train"], "test": st, "quarters": quarters, "x2": x2, "checks": checks, "pass": ok,
               "table": [{"set": x["set"], "train": x["train"]} for x in table]}, open(os.path.join(HERE, "xs_reversal_results.json"), "w"), indent=1)
    print("\n".join(Lr))


if __name__ == "__main__":
    {"download": download, "run": run}[sys.argv[1]]()
