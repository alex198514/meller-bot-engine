"""12-month backtest of the intraday scanner (breakout + wave 3, 1h and 4h) on forex, metals, energy and stock
indices. Research only: paper.py is imported, nothing in the bot is changed (user, 28.11.2026: "test all of them").

Data: Yahoo Finance hourly candles (the crypto test uses Binance 5m; Yahoo keeps 5m only 60 days), 4h built from the
hourly ones (UTC 4h buckets). HashHedge lists gold, silver, Brent, WTI and S&P 500 (SPY) futures: GC=F, SI=F, BZ=F,
CL=F and ^GSPC are their proxies here; forex pairs and the other indices are not on HashHedge.

Rules (scanner_12m_test.py, unchanged where the data allows):
- each closed 1h / 4h candle is scanned with the 999 closed candles up to it: setup_at() (breakout) and wave_at();
- outcomes by track_setup() on HOURLY candles from the close (stop first when both are touched, so more conservative
  than 5m), 24-hour exit; an open signal blocks a new one of the same symbol / tf / type until it exits;
- forex has no volume on Yahoo: there the breakout's volume filter is off (every bar volume 1, SETUP_VOL_X 0), so
  forex breakouts are a looser version of the live rule; waves never use volume;
- market = the instrument's own price vs the SMA200 of its daily closes, band MARKET_BAND %;
- costs: the live fee SETUP_FEE_RT (0.06% round trip) plus slippage per side, two levels: 0.02% (liquid markets)
  and 0.05% (the crypto test's level).
Variants: A all signals; B with the market only. Pass: avg R > +0.10, total R > 0 in each of the four quarters,
total R > 0 without the 3 best instruments, at least 100 signals.

usage: python3 tradfi_12m_test.py scan K/N   (shard K of N; per-instrument results in CACHE)
       python3 tradfi_12m_test.py report     (tables + data/tradfi_12m.json)
"""
import bisect, json, os, sys, time, urllib.parse, urllib.request
from datetime import datetime, timezone

import paper as P

START, END = "2025-11-16", "2026-11-16"
QUARTERS = ["2025-11-16", "2026-02-16", "2026-05-16", "2026-08-16", "2026-11-16"]
SLIPS = {"low": 0.0002, "high": 0.0005}
WIN = P.SETUP_SCAN_BARS - 1
H = 3_600_000
CACHE = os.environ.get("TRADFI_CACHE", os.path.join("data", "tradfi_cache"))
OUT = os.path.join("data", "tradfi_12m.json")
ms = lambda d: int(datetime.strptime(d, "%Y-%m-%d").replace(tzinfo=timezone.utc).timestamp() * 1000)
T0, T1 = ms(START), ms(END)

INSTRUMENTS = {
    "forex": ["EURUSD=X", "GBPUSD=X", "USDJPY=X", "AUDUSD=X", "USDCAD=X", "USDCHF=X", "NZDUSD=X", "EURJPY=X",
              "GBPJPY=X", "EURGBP=X"],
    "metals": ["GC=F", "SI=F", "HG=F", "PL=F", "PA=F"],
    "energy": ["CL=F", "BZ=F", "NG=F"],
    "indices": ["^GSPC", "^NDX", "^DJI", "^RUT", "^GDAXI", "^FTSE", "^FCHI", "^STOXX50E", "^N225", "^HSI"],
}
CLASS = {s: c for c, ss in INSTRUMENTS.items() for s in ss}
ALL = [s for ss in INSTRUMENTS.values() for s in ss]
ON_HASHHEDGE = {"GC=F": "XAU", "SI=F": "XAG", "BZ=F": "BRENT", "CL=F": "WTI", "^GSPC": "SPY"}


def yahoo(sym, interval, a, b):
    """[(t ms, o, h, l, c, v)] from Yahoo's chart API, None rows dropped."""
    url = (f"https://query1.finance.yahoo.com/v8/finance/chart/{urllib.parse.quote(sym)}?interval={interval}"
           f"&period1={a // 1000}&period2={b // 1000}&includePrePost=false")
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=30) as r:
                res = json.load(r)["chart"]["result"][0]
            break
        except Exception as e:
            if attempt == 3:
                raise
            time.sleep(3 * (attempt + 1))
    q = res["indicators"]["quote"][0]
    rows = []
    for i, t in enumerate(res.get("timestamp") or []):
        o, h, l, c, v = (q[k][i] for k in ("open", "high", "low", "close", "volume"))
        if None not in (o, h, l, c):
            rows.append((t * 1000, o, h, l, c, v or 0))
    return rows


def hourly(sym):
    now = int(time.time() * 1000)
    rows = yahoo(sym, "60m", T0 - (WIN + 10) * 4 * H, min(T1 + 2 * P.DAY_MS, now))
    novol = sum(r[5] for r in rows) == 0
    bars = [{"t": t, "ct": t + H - 1, "open": o, "high": h, "low": l, "close": c, "volume": 1.0 if novol else float(v)}
            for t, o, h, l, c, v in rows if t + H <= now]
    return bars, novol


def four_hour(h1):
    out = []
    for b in h1:
        k = b["t"] // (4 * H) * (4 * H)
        if out and out[-1]["t"] == k:
            x = out[-1]
            x.update(high=max(x["high"], b["high"]), low=min(x["low"], b["low"]), close=b["close"],
                     volume=x["volume"] + b["volume"])
        else:
            out.append({"t": k, "ct": k + 4 * H - 1, "open": b["open"], "high": b["high"], "low": b["low"],
                        "close": b["close"], "volume": b["volume"]})
    return out


def market_fn(sym, h1):
    daily = yahoo(sym, "1d", T0 - 400 * P.DAY_MS, T1)
    d_t, d_c = [r[0] for r in daily], [r[4] for r in daily]
    h_t = [b["ct"] + 1 for b in h1]

    def state(t):
        k = bisect.bisect_left(d_t, t - P.DAY_MS + 1)   # daily candles that opened a full day before t
        closes = d_c[:k][-200:]
        j = bisect.bisect_right(h_t, t) - 1
        if len(closes) < 200 or j < 0:
            return None
        pct = 100 * (h1[j]["close"] / (sum(closes) / 200) - 1)
        return "bull" if pct > P.MARKET_BAND else "bear" if pct < -P.MARKET_BAND else "side"
    return state


def scan_symbol(sym):
    h1, novol = hourly(sym)
    state = market_fn(sym, h1)
    h_t = [b["t"] for b in h1]
    out = []
    vol_x = P.SETUP_VOL_X
    P.SETUP_VOL_X = 0 if novol else vol_x
    try:
        for tf, bs in (("1h", h1), ("4h", four_hour(h1))):
            for i in range(len(bs)):
                close_ms = bs[i]["ct"] + 1
                if close_ms <= T0 or close_ms > T1:
                    continue
                win = bs[max(0, i - WIN + 1):i + 1]
                for kind, hit in (("breakout", P.setup_at(win, len(win) - 1)), ("wave", P.wave_at(win))):
                    if not hit or (kind == "wave" and hit["rr"] <= 0):
                        continue
                    rec = P.new_setup("BTCUSDT", tf, hit)         # symbol only names the record
                    if hit.get("same_bar_stop"):
                        rec.update(status="stop", exit=rec["stop"])
                        rec["r"], exit_ms = P.setup_r(rec), close_ms
                    else:
                        a = bisect.bisect_left(h_t, close_ms)
                        b = bisect.bisect_left(h_t, close_ms + P.SETUP_EXIT_MS)
                        P.track_setup(rec, h1[a:b])
                        if rec["status"] == "open":
                            last = h1[b - 1] if b > a else None
                            if not last:
                                continue
                            rec.update(status="time", exit=last["close"])
                        rec["r"] = P.setup_r(rec, rec["exit"])
                        exit_ms = rec.get("checked_ms", close_ms)
                    risk = abs(rec["entry"] - rec["stop"])
                    if risk <= 0:
                        continue
                    slip = (rec["entry"] + rec["exit"]) / risk
                    out.append({"sym": sym, "cls": CLASS[sym], "tf": tf, "type": kind, "side": rec["side"], "t": close_ms,
                                "exit_ms": exit_ms, "status": rec["status"], "r0": round(rec["r"], 4),
                                "slip_r": round(slip, 4), "risk_pct": round(100 * risk / rec["entry"], 3),
                                "market": state(close_ms), "novol": novol})
    finally:
        P.SETUP_VOL_X = vol_x
    return out


def scan(k, n):
    os.makedirs(CACHE, exist_ok=True)
    syms = ALL[k::n]
    for j, s in enumerate(syms, 1):
        path = os.path.join(CACHE, s.replace("^", "_").replace("=", "_") + ".json")
        if os.path.exists(path):
            continue
        t = time.time()
        try:
            rows = scan_symbol(s)
        except Exception as e:
            print(f"{s}: failed ({type(e).__name__}: {e})", flush=True)
            continue
        json.dump(rows, open(path, "w"))
        print(f"[{k}/{n}] {j}/{len(syms)} {s}: {len(rows)} candidates, {time.time() - t:.0f}s", flush=True)


def take(cands, keep):
    busy, out = {}, []
    for x in sorted((c for c in cands if keep(c)), key=lambda c: c["t"]):
        key = (x["sym"], x["tf"], x["type"])
        if x["t"] + 35 * 60_000 < busy.get(key, 0):
            continue
        busy[key] = x["exit_ms"]
        out.append(x)
    return out


def stats(rows, slip):
    rs = [x["r0"] - slip * x["slip_r"] for x in rows]
    if not rs:
        return {"n": 0, "win": None, "avg_r": None, "total_r": 0.0}
    return {"n": len(rs), "win": round(100 * sum(r > 0 for r in rs) / len(rs), 1),
            "avg_r": round(sum(rs) / len(rs), 3), "total_r": round(sum(rs), 1)}


def judge(rows, slip):
    st = stats(rows, slip)
    qs = [stats([x for x in rows if ms(QUARTERS[i]) < x["t"] <= ms(QUARTERS[i + 1])], slip) for i in range(4)]
    by = {}
    for x in rows:
        by[x["sym"]] = by.get(x["sym"], 0) + x["r0"] - slip * x["slip_r"]
    top3 = sorted(by, key=lambda s: -by[s])[:3]
    ex = stats([x for x in rows if x["sym"] not in top3], slip)
    checks = {"n_ge_100": st["n"] >= 100, "avg_r_gt_0.10": st["avg_r"] is not None and st["avg_r"] > 0.10,
              "every_quarter_plus": all(q["total_r"] > 0 for q in qs), "plus_without_top3": ex["total_r"] > 0}
    return {**st, "quarters": [q["total_r"] for q in qs], "top3": top3, "without_top3": ex["total_r"],
            "checks": checks, "pass": all(checks.values())}


WITH = lambda x: (x["market"] == "bear" and x["side"] == "short") or (x["market"] == "bull" and x["side"] == "long")


def report():
    cands, missing = [], []
    for s in ALL:
        path = os.path.join(CACHE, s.replace("^", "_").replace("=", "_") + ".json")
        if os.path.exists(path):
            cands += json.load(open(path))
        else:
            missing.append(s)
    groups = {"all": lambda x: True, **{c: (lambda c: lambda x: x["cls"] == c)(c) for c in INSTRUMENTS},
              "hashhedge": lambda x: x["sym"] in ON_HASHHEDGE}
    kinds = {"all": lambda x: True, "breakout": lambda x: x["type"] == "breakout", "wave": lambda x: x["type"] == "wave"}
    res = {"period": [START, END], "missing": missing, "slippage": SLIPS, "fee_rt": P.SETUP_FEE_RT,
           "tracking": "Yahoo hourly candles, stop first when both touched", "on_hashhedge": ON_HASHHEDGE,
           "results": {}, "per_symbol": {}}
    print(f"12 months {START} .. {END}; {len(ALL) - len(missing)} of {len(ALL)} instruments"
          + (f"; no data: {', '.join(missing)}" if missing else ""))
    print(f"\n{'group':<10}{'kind':<9}{'var':<4}{'slip':<5}{'n':>6}{'win':>7}{'avg R':>8}{'total':>8}   quarters            -top3  pass")
    for g, gf in groups.items():
        for k, kf in kinds.items():
            for v, vf in (("A", lambda x: True), ("B", WITH)):
                rows = take(cands, lambda x: gf(x) and kf(x) and vf(x))
                for sl, slip in SLIPS.items():
                    d = judge(rows, slip)
                    res["results"][f"{g}|{k}|{v}|{sl}"] = d
                    print(f"{g:<10}{k:<9}{v:<4}{sl:<5}{d['n']:>6}{(d['win'] or 0):>6.1f}%{(d['avg_r'] or 0):>+8.3f}"
                          f"{d['total_r']:>+8.1f}   " + " ".join(f"{q:+.0f}" for q in d["quarters"]) +
                          f"   {d['without_top3']:+.0f}  {'YES' if d['pass'] else 'no'}")
    print("\nper instrument (A, all kinds, low slippage):")
    for s in ALL:
        rows = take(cands, lambda x: x["sym"] == s)
        d = judge(rows, SLIPS["low"])
        res["per_symbol"][s] = {k: d[k] for k in ("n", "win", "avg_r", "total_r", "quarters")}
        print(f"  {s:<10}{CLASS[s]:<8}{d['n']:>5}{(d['win'] or 0):>6.1f}%{(d['avg_r'] or 0):>+8.3f}{d['total_r']:>+8.1f}"
              + ("  (HashHedge " + ON_HASHHEDGE[s] + ")" if s in ON_HASHHEDGE else ""))
    passed = [k for k, d in res["results"].items() if d["pass"]]
    res["passed"] = passed
    print("\npassed: " + (", ".join(passed) if passed else "none"))
    os.makedirs("data", exist_ok=True)
    json.dump(res, open(OUT, "w"), indent=1)
    print(f"saved {OUT}")


if __name__ == "__main__":
    if sys.argv[1:2] == ["scan"]:
        k, n = map(int, (sys.argv[2] if len(sys.argv) > 2 else "0/1").split("/"))
        scan(k, n)
    else:
        report()
