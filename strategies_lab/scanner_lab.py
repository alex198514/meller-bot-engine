"""Scanner lab: 4 ideas to improve the live intraday scanner (breakout + wave 3), 24 months, train / test.
Research only: paper.py is imported for its signal functions (setup_at, wave_at, new_setup, track_setup), nothing in
the bot, the site or the pushes is changed (user, 27.12.2026: "давай делай все").

Signals: the live scanner rules, unchanged, on every closed 1h / 4h candle of the 126 SCANNER_SYMBOLS (Binance USDT-M
futures candles from data.binance.vision; coins listed later enter when their data starts; survivorship bias stated).
Outcome of the live rule: P.track_setup on 5m candles (stop first when both are touched), live fee 0.06% round trip
plus 0.05% slippage per side. Busy rule as live: one open signal per symbol / tf / type.

Period: train 2024-12-01 .. 2025-12-01 (a setting is picked here only), test 2025-12-01 .. 2026-12-01 (run once).

Hypotheses and their settings (all written 27.12.2026, before the run):
  H1 flow confirmation: keep a signal only if aggressive volume agrees: taker-buy share of the signal candle >= q for a
     long, <= 1-q for a short, q in (0.50 base, 0.53, 0.56, 0.60), and volume >= v x the 20-candle average,
     v in (1.5 base, 2, 3). (Open interest history would need ~23k daily files; taker flow is the proxy we can test.)
  H2 exits: on the same signals, exit rule in (live: half 1.5R + breakeven + half 3R, 24h; X1: all at 1R, 24h;
     X2: all at 2R, 24h; X3: half 1R + breakeven + half 3R, 24h; X4: live targets, 12h; X5: live targets, 48h).
  H3 time of day (UTC hour of the signal close): sessions Asia 00-08, Europe 08-13, US 13-21, late 21-24; setting =
     one session or a pair of sessions.
  H4 calendar: skip signals within h hours of a FOMC decision, h in (0 base, 6, 24); and/or within m minutes of a
     funding settlement (00/08/16 UTC), m in (0 base, 30, 60).
  H5 = the train winners of H1..H4 combined (one setting each), checked on the test year.
For each H the setting with the highest train avg R among those with at least 300 train signals is picked.
PASS RULE (CLAUDE.md rule 2) on the test year: avg R > +0.10, total R > 0 in each test quarter, total R > 0 without
the 3 best coins, at least 100 signals. Subsets found after the test do not count.

usage: python3 strategies_lab/scanner_lab.py scan K/N ; python3 strategies_lab/scanner_lab.py report
"""
import bisect, io, json, os, sys, time, urllib.error, urllib.request, zipfile
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, ROOT)
import paper as P  # noqa: E402

CACHE = os.path.join(HERE, "scanner_lab_cache")
ms = lambda d: int(datetime.strptime(d, "%Y-%m-%d").replace(tzinfo=timezone.utc).timestamp() * 1000)
T0, TM, T1 = ms("2024-12-01"), ms("2025-12-01"), ms("2026-12-01")
TEST_Q = [TM + k * (T1 - TM) // 4 for k in range(5)]
SLIP = 0.0005
FEE = P.SETUP_FEE_RT
WIN = P.SETUP_SCAN_BARS - 1
RUN_LAG = 35 * 60_000
URL = "https://data.binance.vision/data/futures/um/monthly/klines/{s}/{tf}/{s}-{tf}-{m}.zip"
MONTHS = lambda a, b: [f"{y}-{m:02d}" for y in range(2024, 2027) for m in range(1, 13) if a <= f"{y}-{m:02d}" <= b]
TF_MS = {"1h": 3_600_000, "4h": 14_400_000, "5m": 300_000}
TF_FROM = {"1h": "2024-10", "4h": "2024-06", "5m": "2024-12"}
FOMC = ["2024-12-18", "2025-01-29", "2025-03-19", "2025-05-07", "2025-06-18", "2025-07-30", "2025-09-17", "2025-10-29",
        "2025-12-10", "2026-01-28", "2026-03-18", "2026-04-29", "2026-06-17", "2026-07-29", "2026-09-16", "2026-10-28"]
NY = ZoneInfo("America/New_York")
FOMC_MS = [int(datetime.strptime(d + " 14:00", "%Y-%m-%d %H:%M").replace(tzinfo=NY).timestamp() * 1000) for d in FOMC]
EXITS = {"live": ((1.5, 3.0), 24), "X1": ((1.0,), 24), "X2": ((2.0,), 24), "X3": ((1.0, 3.0), 24),
         "X4": ((1.5, 3.0), 12), "X5": ((1.5, 3.0), 48)}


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


def candles(fut, tf):
    """Closed candles as paper.py dicts, plus 'tb' = taker-buy base volume."""
    out = {}
    def one(m):
        b = get(URL.format(s=fut, tf=tf, m=m))
        if not b:
            return []
        z = zipfile.ZipFile(io.BytesIO(b))
        rows = []
        for ln in z.read(z.namelist()[0]).decode().splitlines():
            p = ln.split(",")
            if not p[0][:1].isdigit():
                continue
            t = int(p[0]); t = t // 1000 if t > 10**14 else t
            rows.append((t, float(p[1]), float(p[2]), float(p[3]), float(p[4]), float(p[5]), float(p[9])))
        return rows
    with ThreadPoolExecutor(8) as ex:
        for rows in ex.map(one, MONTHS(TF_FROM[tf], "2026-11")):
            for r in rows:
                out[r[0]] = r
    step = TF_MS[tf]
    return [{"t": t, "ct": t + step - 1, "open": o, "high": h, "low": l, "close": c, "volume": v, "tb": tb}
            for t, o, h, l, c, v, tb in (out[k] for k in sorted(out))]


def fut_name(sym):
    if sym in P.FUTURES:
        return [P.FUTURES[sym][0]]
    return [sym, "1000" + sym]


def exit_r(side, entry, stop, five, a, close_ms, tps, hours):
    """R after costs of one exit rule: tps = (single target,) or (TP1 half -> breakeven, TP2 half)."""
    sgn, risk = (1 if side == "long" else -1), abs(entry - stop)
    if risk <= 0:
        return None
    mv = lambda p: sgn * (p - entry) / risk
    exp = close_ms + hours * 3_600_000
    up = lambda p, c: c["high"] >= p if sgn > 0 else c["low"] <= p
    dn = lambda p, c: c["low"] <= p if sgn > 0 else c["high"] >= p
    tgt = [entry + sgn * m * risk for m in tps]
    half, r, last = False, None, None
    for c in five[a:]:
        if c["t"] >= exp:
            break
        last = c
        if len(tgt) == 1:
            if dn(stop, c): r = -1.0; break
            if up(tgt[0], c): r = tps[0]; break
        elif not half:
            if dn(stop, c): r = -1.0; break
            if up(tgt[1], c): r = 0.5 * tps[0] + 0.5 * tps[1]; break
            if up(tgt[0], c):
                half = True
                if dn(entry, c): r = 0.5 * tps[0]; break
        else:
            if dn(entry, c): r = 0.5 * tps[0]; break
            if up(tgt[1], c): r = 0.5 * tps[0] + 0.5 * tps[1]; break
    if r is None:
        if last is None or last["ct"] + 1 < exp - 300_000:
            return None                                  # not enough candles (end of data)
        r = (0.5 * tps[0] + 0.5 * mv(last["close"])) if half else mv(last["close"])
        ex = last["close"]
    else:
        ex = entry + sgn * r * risk if r != -1.0 else stop
    return round(r - FEE * entry / risk - SLIP * (entry + abs(ex)) / risk, 4)


def scan_symbol(sym, state):
    for fut in fut_name(sym):
        five = candles(fut, "5m")
        if five:
            break
    if not five:
        return None
    f_t = [c["t"] for c in five]
    out = []
    for tf in ("1h", "4h"):
        bs = candles(fut, tf)
        step = TF_MS[tf]
        for i in range(len(bs)):
            cm = bs[i]["ct"] + 1
            if cm <= T0 or cm > T1:
                continue
            win = bs[max(0, i - WIN + 1):i + 1]
            if len(win) < 60:
                continue
            for kind, hit in (("breakout", P.setup_at(win, len(win) - 1)), ("wave", P.wave_at(win))):
                if not hit or (kind == "wave" and hit["rr"] <= 0):
                    continue
                rec = P.new_setup(sym, tf, hit)
                a = bisect.bisect_left(f_t, cm)
                if hit.get("same_bar_stop"):
                    rec.update(status="stop", exit=rec["stop"]); rec["r"] = P.setup_r(rec); exit_ms = cm
                else:
                    b = bisect.bisect_left(f_t, cm + P.SETUP_EXIT_MS)
                    P.track_setup(rec, five[a:b])
                    if rec["status"] == "open":
                        continue
                    rec["r"] = P.setup_r(rec, rec["exit"]); exit_ms = rec["checked_ms"]
                risk = abs(rec["entry"] - rec["stop"])
                if risk <= 0:
                    continue
                r_live = rec["r"] - SLIP * (rec["entry"] + rec["exit"]) / risk
                bar = bs[i]
                prev = bs[i - 20:i]
                avgv = sum(x["volume"] for x in prev) / len(prev) if prev else 0
                ex = {}
                for k, (tps, hrs) in EXITS.items():
                    if hit.get("same_bar_stop"):
                        ex[k] = round(-1.0 - FEE * rec["entry"] / risk - SLIP * (rec["entry"] + rec["stop"]) / risk, 4)
                    else:
                        ex[k] = exit_r(rec["side"], rec["entry"], rec["stop"], five, a, cm, tps, hrs)
                hr = datetime.fromtimestamp(cm / 1000, tz=timezone.utc).hour
                to_fund = min(abs(cm - (cm - cm % (8 * 3_600_000))), abs((cm - cm % (8 * 3_600_000)) + 8 * 3_600_000 - cm)) / 60_000
                fomc_h = min(abs(cm - f) for f in FOMC_MS) / 3_600_000
                out.append({"sym": sym, "tf": tf, "type": kind, "side": rec["side"], "t": cm, "exit_ms": exit_ms,
                            "r": round(r_live, 4), "ex": ex, "hour": hr, "tbr": round(bar["tb"] / bar["volume"], 4) if bar["volume"] else 0.5,
                            "volx": round(bar["volume"] / avgv, 2) if avgv else 0, "fund_min": round(to_fund),
                            "fomc_h": round(fomc_h, 1), "market": state(cm)})
    return out


def market_fn():
    daily = candles("BTCUSDT", "1h")
    closes_by_day = {}
    for c in daily:
        closes_by_day[c["t"] - c["t"] % P.DAY_MS] = c["close"]          # last 1h close of each day = daily close
    days = sorted(closes_by_day)
    dc = [closes_by_day[d] for d in days]
    d_end = [d + P.DAY_MS for d in days]
    h_t = [c["ct"] + 1 for c in daily]
    def state(t):
        k = bisect.bisect_right(d_end, t)
        cl = dc[:k][-200:]
        j = bisect.bisect_right(h_t, t) - 1
        if len(cl) < 200 or j < 0:
            return None
        pct = 100 * (daily[j]["close"] / (sum(cl) / 200) - 1)
        return "bull" if pct > P.MARKET_BAND else "bear" if pct < -P.MARKET_BAND else "side"
    return state


def scan(k, n):
    os.makedirs(CACHE, exist_ok=True)
    state = market_fn()
    syms = list(P.SCANNER_SYMBOLS)[k::n]
    for j, s in enumerate(syms, 1):
        path = os.path.join(CACHE, s + ".json")
        if os.path.exists(path):
            continue
        t = time.time()
        try:
            rows = scan_symbol(s, state)
        except Exception as e:
            print(f"{s}: failed ({type(e).__name__}: {e})", flush=True); continue
        json.dump(rows if rows is not None else [], open(path, "w"))
        print(f"[{k}/{n}] {j}/{len(syms)} {s}: {len(rows or [])} signals, {time.time() - t:.0f}s", flush=True)


# ---------------- report
def take(cands, keep):
    busy, out = {}, []
    for x in sorted((c for c in cands if keep(c)), key=lambda c: c["t"]):
        key = (x["sym"], x["tf"], x["type"])
        if x["t"] + RUN_LAG < busy.get(key, 0):
            continue
        busy[key] = x["exit_ms"]
        out.append(x)
    return out


def st(rows, rk="live"):
    rs = [x["r"] if rk == "live" else x["ex"].get(rk) for x in rows]
    rs = [r for r in rs if r is not None]
    if not rs:
        return {"n": 0, "win": None, "avg_r": None, "total_r": 0.0}
    return {"n": len(rs), "win": round(100 * sum(r > 0 for r in rs) / len(rs), 1), "avg_r": round(sum(rs) / len(rs), 3),
            "total_r": round(sum(rs), 1)}


SESS = {"asia": range(0, 8), "europe": range(8, 13), "us": range(13, 21), "late": range(21, 24)}
H1 = [(q, v) for q in (0.50, 0.53, 0.56, 0.60) for v in (1.5, 2.0, 3.0)]
H2 = list(EXITS)
H3 = [(a,) for a in SESS] + [(a, b) for i, a in enumerate(SESS) for b in list(SESS)[i + 1:]]
H4 = [(h, m) for h in (0, 6, 24) for m in (0, 30, 60)]


def f1(s):
    q, v = s
    return lambda x: x["volx"] >= v and (x["tbr"] >= q if x["side"] == "long" else x["tbr"] <= 1 - q)


def f3(s):
    return lambda x: any(x["hour"] in SESS[a] for a in s)


def f4(s):
    h, m = s
    return lambda x: x["fomc_h"] >= h and x["fund_min"] >= m


def evaluate(cands, keep, rk, period):
    rows = [x for x in take(cands, keep) if period[0] < x["t"] <= period[1]]
    return rows, st(rows, rk)


def test_block(cands, keep, rk):
    rows, s = evaluate(cands, keep, rk, (TM, T1))
    qs = [st([x for x in rows if TEST_Q[i] < x["t"] <= TEST_Q[i + 1]], rk) for i in range(4)]
    by = {}
    for x in rows:
        r = x["r"] if rk == "live" else x["ex"].get(rk)
        if r is not None:
            by[x["sym"]] = by.get(x["sym"], 0) + r
    top3 = sorted(by, key=lambda k: -by[k])[:3]
    ex = st([x for x in rows if x["sym"] not in top3], rk)
    checks = {"avg R > +0.10": s["avg_r"] is not None and s["avg_r"] > 0.10, "every test quarter > 0": all(q["total_r"] > 0 for q in qs),
              "> 0 without top-3 coins": ex["total_r"] > 0, "100+ signals": s["n"] >= 100}
    return {"test": s, "quarters": [q["total_r"] for q in qs], "top3": top3, "without_top3": ex, "checks": checks, "pass": all(checks.values())}


def pick(cands, sets, mk, rk_of=lambda s: "live"):
    tab = []
    for s in sets:
        _, tr = evaluate(cands, mk(s), rk_of(s), (T0, TM))
        tab.append({"set": s, "train": tr})
    ok = [x for x in tab if x["train"]["n"] >= 300 and x["train"]["avg_r"] is not None]
    best = max(ok, key=lambda x: x["train"]["avg_r"]) if ok else None
    return tab, best


def report():
    cands, have = [], 0
    for s in P.SCANNER_SYMBOLS:
        p = os.path.join(CACHE, s + ".json")
        if os.path.exists(p):
            rows = json.load(open(p)); have += 1 if rows else 0; cands += rows
    allk = lambda x: True
    res = {"coins_with_data": have, "base": {"train": evaluate(cands, allk, "live", (T0, TM))[1], **test_block(cands, allk, "live")}, "H": {}}
    L = ["# Scanner lab: 4 ideas to improve the live scanner", "",
         "Rules, settings and the pass rule are in the header of strategies_lab/scanner_lab.py (written 27.12.2026, before the run).",
         f"{have} coins with data, train 2024-12..2025-11, test 2025-12..2026-11, fee 0.06% RT + slippage 0.05% per side.", "",
         "## Baseline (live rules, all signals)", "", f"Train: {res['base']['train']}", f"Test: {res['base']['test']}, quarters {res['base']['quarters']}", ""]
    specs = [("H1 flow confirmation (taker share q, volume x)", H1, f1, lambda s: "live"),
             ("H2 exit rule", H2, lambda s: allk, lambda s: s),
             ("H3 time of day (UTC sessions)", H3, f3, lambda s: "live"),
             ("H4 calendar (hours from FOMC, minutes from funding)", H4, f4, lambda s: "live")]
    winners = {}
    for name, sets, mk, rk_of in specs:
        tab, best = pick(cands, sets, mk, rk_of)
        L += [f"## {name}", "", "| setting | train signals | train win % | train avg R |", "|---|---|---|---|"]
        for x in tab:
            L.append(f"| {x['set']} | {x['train']['n']} | {x['train']['win']} | {x['train']['avg_r']} |")
        if not best:
            L += ["", "No setting with 300+ train signals.", ""]; continue
        tb = test_block(cands, mk(best["set"]), rk_of(best["set"]))
        winners[name[:2]] = best["set"]
        res["H"][name[:2]] = {"picked": best["set"], "train": best["train"], **tb}
        L += ["", f"Picked on train: {best['set']}", f"Test year: {tb['test']}", f"Quarters total R: {tb['quarters']}",
              f"Without top-3 ({', '.join(tb['top3'])}): {tb['without_top3']}", ""]
        L += [f"- {k}: {'YES' if v else 'NO'}" for k, v in tb["checks"].items()]
        L += ["", f"**{name[:2]}: {'PASS' if tb['pass'] else 'FAIL'}**", ""]
    if len(winners) == 4:
        keep = lambda x: f1(winners["H1"])(x) and f3(winners["H3"])(x) and f4(winners["H4"])(x)
        rk = winners["H2"]
        _, tr = evaluate(cands, keep, rk, (T0, TM))
        tb = test_block(cands, keep, rk)
        res["H"]["H5"] = {"picked": winners, "train": tr, **tb}
        L += ["## H5 all train winners combined", "", f"Train: {tr}", f"Test: {tb['test']}, quarters {tb['quarters']}",
              f"Without top-3: {tb['without_top3']}", ""] + [f"- {k}: {'YES' if v else 'NO'}" for k, v in tb["checks"].items()]
        L += ["", f"**H5: {'PASS' if tb['pass'] else 'FAIL'}**", ""]
    verdict = [k for k, v in res["H"].items() if v["pass"]]
    L += ["## Verdict", "", (f"PASS: {', '.join(verdict)} -> 4-6 weeks observation, nothing changes in the bot without the user's yes"
                            if verdict else "No idea passed. Nothing is added to the bot.")]
    open(os.path.join(HERE, "scanner_lab_report.md"), "w").write("\n".join(L) + "\n")
    json.dump(res, open(os.path.join(HERE, "scanner_lab_results.json"), "w"), indent=1, default=str)
    print("\n".join(L))


if __name__ == "__main__":
    if sys.argv[1] == "scan":
        k, n = map(int, (sys.argv[2] if len(sys.argv) > 2 else "0/1").split("/"))
        scan(k, n)
    else:
        report()
