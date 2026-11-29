"""strategies_lab: three intraday strategies on Binance USDT-M futures, 1h candles, 3 years.
Research only. Nothing here imports or touches the live bot, the site or the pushes (user, 29.11.2026).

Data: data.binance.vision monthly archives (futures/um/monthly/klines/<SYM>/1h and .../fundingRate/<SYM>),
because fapi.binance.com answers 451 from GitHub's US runners. Period: 36 full months 2023-11 .. 2026-10.
  train = 2023-11-01 .. 2025-10-31 (parameters are picked here only)
  test  = 2025-11-01 .. 2026-10-31 (run once with the train winner, no re-tuning)
Universe: BTC, ETH, SOL + the top 30 others by quote volume in the last 3 months of the data, among
candidates that have all 36 months (a coin listed later or renamed, e.g. MATIC->POL, cannot be tested on 3 years;
this survivorship bias is stated in the report).

Costs: fee 0.06% of notional round trip + slippage 0.05% per side (entry and exit), charged in R:
  cost_R = (0.0006 * entry + 0.0005 * (entry + exit)) / risk.
Fills: entry at the signal candle's close; stop / target checked on the following candles' high/low,
stop first when both are touched in one candle; time exit at the close of the last allowed candle.
One position per symbol per strategy at a time.

Strategies (both directions, each separately):
 1 failed breakout: a candle closes beyond the prior 20-candle high (low); within K candles a candle closes
   back inside -> enter the opposite way at that close; stop beyond the breakout extreme (highest high / lowest
   low since the breakout); target T x risk; time exit H hours. Grid: K in 1..3, T, H.
 2 mean reversion: |close - EMA50| > M x ATR14 and RSI14 < L (long) / > 100-L (short) -> enter toward the EMA;
   exit when price touches the current EMA50 (target); stop S x ATR14; time exit H. Grid: M, L, S, H.
 3 funding extreme: the last settled funding rate is in the top (bottom) P% of that symbol's own funding history
   up to that moment (expanding window, at least 90 settlements) -> within W hours wait for a 1h reversal candle
   (bearish: close < open and close < previous low; bullish mirrored) -> short (long) at its close, against the
   crowd; stop beyond the high (low) of the last 3 candles; target T x risk; time exit H. Grid: P, W, T, H.
Pick rule on train: highest avg R among parameter sets with at least 200 train trades (avg R is after costs).
Pass: last year >= 100 trades and avg R > +0.10.

usage: python3 strategies_lab/lab.py download   (fills strategies_lab/data/)
       python3 strategies_lab/lab.py run        (writes strategies_lab/report.md and results.json)
"""
import io, itertools, json, os, sys, time, urllib.request, zipfile
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "data")
MONTHS = [f"{y}-{m:02d}" for y in range(2023, 2027) for m in range(1, 13)]
MONTHS = [m for m in MONTHS if "2023-11" <= m <= "2026-10"]
ms = lambda d: int(datetime.strptime(d, "%Y-%m-%d").replace(tzinfo=timezone.utc).timestamp() * 1000)
TRAIN = (ms("2023-11-01"), ms("2025-11-01"))
TEST = (ms("2025-11-01"), ms("2026-11-01"))
FEE_RT, SLIP = 0.0006, 0.0005
H1 = 3_600_000
MUST = ["BTCUSDT", "ETHUSDT", "SOLUSDT"]
CANDIDATES = MUST + """XRPUSDT DOGEUSDT BNBUSDT ADAUSDT AVAXUSDT LINKUSDT LTCUSDT DOTUSDT TRXUSDT BCHUSDT ETCUSDT
NEARUSDT APTUSDT ARBUSDT OPUSDT FILUSDT ATOMUSDT SUIUSDT SEIUSDT INJUSDT WLDUSDT 1000PEPEUSDT 1000SHIBUSDT
ORDIUSDT RUNEUSDT AAVEUSDT UNIUSDT FETUSDT STXUSDT IMXUSDT GALAUSDT SANDUSDT CRVUSDT LDOUSDT HBARUSDT ICPUSDT
XLMUSDT ALGOUSDT EGLDUSDT TIAUSDT TRBUSDT DYDXUSDT GMXUSDT MKRUSDT COMPUSDT JASMYUSDT ENSUSDT""".split()
N_OTHERS = 30
BASE = "https://data.binance.vision/data/futures/um/monthly"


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


def rows_of(zbytes):
    z = zipfile.ZipFile(io.BytesIO(zbytes))
    txt = z.read(z.namelist()[0]).decode()
    out = []
    for line in txt.splitlines():
        p = line.split(",")
        if not p or not p[0][:1].isdigit():
            continue                                  # header line in newer files
        out.append(p)
    return out


def dl_symbol(sym):
    path = os.path.join(DATA, sym + ".npz")
    if os.path.exists(path):
        return sym, "cached"
    k, f, missing = [], [], 0
    for m in MONTHS:
        b = get(f"{BASE}/klines/{sym}/1h/{sym}-1h-{m}.zip")
        if b is None:
            missing += 1
        else:
            for p in rows_of(b):
                t = int(p[0])
                if t > 10**14:
                    t //= 1000                         # some archives use microseconds
                k.append((t, float(p[1]), float(p[2]), float(p[3]), float(p[4]), float(p[7])))
        fb = get(f"{BASE}/fundingRate/{sym}/{sym}-fundingRate-{m}.zip")
        if fb is not None:
            for p in rows_of(fb):
                t = int(p[0])
                if t > 10**14:
                    t //= 1000
                f.append((t, float(p[2])))
    if missing > 2 or not k:
        return sym, f"skip ({missing} months missing)"
    k = np.array(sorted(set(k)), dtype=float)
    f = np.array(sorted(set(f)), dtype=float) if f else np.zeros((0, 2))
    np.savez_compressed(path, k=k, f=f, missing=missing)
    return sym, f"{len(k)} candles, {len(f)} funding, {missing} months missing"


def download():
    os.makedirs(DATA, exist_ok=True)
    with ThreadPoolExecutor(8) as ex:
        for sym, msg in ex.map(dl_symbol, CANDIDATES):
            print(f"{sym}: {msg}", flush=True)


def load(sym):
    d = np.load(os.path.join(DATA, sym + ".npz"))
    k = d["k"]
    return {"t": k[:, 0].astype(np.int64), "o": k[:, 1], "h": k[:, 2], "l": k[:, 3], "c": k[:, 4], "qv": k[:, 5],
            "ft": d["f"][:, 0].astype(np.int64) if len(d["f"]) else np.zeros(0, np.int64),
            "fr": d["f"][:, 1] if len(d["f"]) else np.zeros(0)}


def universe():
    have = [s for s in CANDIDATES if os.path.exists(os.path.join(DATA, s + ".npz"))]
    vol = {}
    for s in have:
        x = load(s)
        sel = x["t"] >= ms("2026-08-01")
        vol[s] = float(x["qv"][sel].sum())
    others = sorted((s for s in have if s not in MUST), key=lambda s: -vol[s])[:N_OTHERS]
    return [s for s in MUST if s in have] + others, vol


# ---------- indicators ----------
def ema(x, n):
    a, out = 2 / (n + 1), np.empty_like(x)
    out[0] = x[0]
    for i in range(1, len(x)):
        out[i] = a * x[i] + (1 - a) * out[i - 1]
    return out


def atr(h, l, c, n=14):
    pc = np.concatenate([[c[0]], c[:-1]])
    tr = np.maximum(h - l, np.maximum(abs(h - pc), abs(l - pc)))
    out, a = np.empty_like(tr), 1 / n
    out[0] = tr[0]
    for i in range(1, len(tr)):
        out[i] = a * tr[i] + (1 - a) * out[i - 1]
    return out


def rsi(c, n=14):
    d = np.diff(c, prepend=c[0])
    up, dn = np.maximum(d, 0), np.maximum(-d, 0)
    au, ad, a = np.empty_like(c), np.empty_like(c), 1 / n
    au[0], ad[0] = up[0], dn[0]
    for i in range(1, len(c)):
        au[i] = a * up[i] + (1 - a) * au[i - 1]
        ad[i] = a * dn[i] + (1 - a) * ad[i - 1]
    rs = np.divide(au, ad, out=np.full_like(au, np.inf), where=ad > 0)
    return 100 - 100 / (1 + rs)


def rolling_max(x, n):
    out = np.full_like(x, np.nan)
    from numpy.lib.stride_tricks import sliding_window_view
    w = sliding_window_view(x, n).max(axis=1)
    out[n:] = w[:-1]                                   # max of the n candles BEFORE i
    return out


def rolling_min(x, n):
    out = np.full_like(x, np.nan)
    from numpy.lib.stride_tricks import sliding_window_view
    w = sliding_window_view(x, n).min(axis=1)
    out[n:] = w[:-1]
    return out


def prep(x):
    if "ema50" not in x:
        x["ema50"], x["atr14"], x["rsi14"] = ema(x["c"], 50), atr(x["h"], x["l"], x["c"]), rsi(x["c"])
        x["hh20"], x["ll20"] = rolling_max(x["h"], 20), rolling_min(x["l"], 20)
        x["chh20"], x["cll20"] = rolling_max(x["c"], 20), rolling_min(x["c"], 20)
    return x


# ---------- trade simulation ----------
def simulate(x, i, side, entry, stop, target, hold, ema_target=False):
    """walks candles i+1 .. i+hold; returns (exit index, exit price, status)"""
    h, l, c, e = x["h"], x["l"], x["c"], x["ema50"]
    n = len(c)
    last = min(i + hold, n - 1)
    for j in range(i + 1, last + 1):
        tgt = e[j - 1] if ema_target else target       # the EMA known at the previous close
        if side > 0:
            if l[j] <= stop:
                return j, stop, "stop"
            if h[j] >= tgt:
                return j, max(tgt, x["o"][j]) if ema_target else tgt, "target"
        else:
            if h[j] >= stop:
                return j, stop, "stop"
            if l[j] <= tgt:
                return j, min(tgt, x["o"][j]) if ema_target else tgt, "target"
    return last, c[last], "time"


def r_of(side, entry, stop, exitp):
    risk = abs(entry - stop)
    gross = side * (exitp - entry) / risk
    cost = (FEE_RT * entry + SLIP * (entry + exitp)) / risk
    return gross - cost


def trades_failed_breakout(x, K, T, H):
    x = prep(x)
    c, h, l, hh, ll = x["c"], x["h"], x["l"], x["chh20"], x["cll20"]
    hi20, lo20 = x["hh20"], x["ll20"]
    out, busy = [], -1
    n = len(c)
    cand = np.nonzero((c > np.nan_to_num(hi20, nan=np.inf)) | (c < np.nan_to_num(lo20, nan=-np.inf)))[0]
    for i in cand:
        if i < 21 or i >= n - 1 or i <= busy:
            continue
        for side_break in (1, -1):                       # 1 = upside breakout -> we go short
            level = hi20[i] if side_break > 0 else lo20[i]
            if np.isnan(level):
                continue
            broke = c[i] > level if side_break > 0 else c[i] < level
            if not broke:
                continue
            ext = h[i] if side_break > 0 else l[i]
            for j in range(i + 1, min(i + K, n - 2) + 1):
                ext = max(ext, h[j]) if side_break > 0 else min(ext, l[j])
                back = c[j] < level if side_break > 0 else c[j] > level
                if back:
                    side = -side_break
                    entry, stop = c[j], ext
                    risk = abs(entry - stop)
                    if risk <= entry * 0.0005:
                        break
                    tgt = entry + side * T * risk
                    k, px, st = simulate(x, j, side, entry, stop, tgt, H)
                    out.append((x["t"][j], x["t"][k], side, r_of(side, entry, stop, px), st))
                    busy = k
                    break
            if busy >= i:
                break
    return out


def trades_mean_reversion(x, M, L, S, H):
    x = prep(x)
    c, e, a, r = x["c"], x["ema50"], x["atr14"], x["rsi14"]
    out, busy = [], -1
    d_all = (c - e) / a
    cand = np.nonzero((d_all < -M) & (r < L) | (d_all > M) & (r > 100 - L))[0]
    for i in cand:
        if i < 60 or i >= len(c) - 1 or i <= busy:
            continue
        dist = d_all[i]
        side = 1 if (dist < -M and r[i] < L) else -1 if (dist > M and r[i] > 100 - L) else 0
        if not side:
            continue
        entry, stop = c[i], c[i] - side * S * a[i]
        k, px, st = simulate(x, i, side, entry, stop, None, H, ema_target=True)
        out.append((x["t"][i], x["t"][k], side, r_of(side, entry, stop, px), st))
        busy = k
    return out


def funding_flags(x, P):
    """per funding settlement: +1 if in the top P% of history so far (crowd long), -1 bottom P%, 0 otherwise"""
    fr, ft = x["fr"], x["ft"]
    flags = np.zeros(len(fr), dtype=int)
    for i in range(90, len(fr)):
        hist = fr[:i]                                    # settlements before this one
        hi, lo = np.quantile(hist, 1 - P / 100), np.quantile(hist, P / 100)
        if fr[i] >= hi and fr[i] > 0:
            flags[i] = 1
        elif fr[i] <= lo and fr[i] < 0:
            flags[i] = -1
    return flags


def trades_funding(x, P, W, T, H, flags_cache):
    x = prep(x)
    key = (id(x), P)
    if key not in flags_cache:
        flags_cache[key] = funding_flags(x, P)
    flags = flags_cache[key]
    t, o, h, l, c = x["t"], x["o"], x["h"], x["l"], x["c"]
    out, busy = [], -1
    for fi in np.nonzero(flags)[0]:
        crowd = flags[fi]                                # +1 crowd long -> we short
        start = np.searchsorted(t, x["ft"][fi])          # first candle opening at/after the settlement
        for j in range(max(start, 3), min(start + W, len(c) - 1)):
            if j <= busy:
                continue
            rev = (c[j] < o[j] and c[j] < l[j - 1]) if crowd > 0 else (c[j] > o[j] and c[j] > h[j - 1])
            if not rev:
                continue
            side = -crowd
            entry = c[j]
            stop = h[j - 2:j + 1].max() if side < 0 else l[j - 2:j + 1].min()
            risk = abs(entry - stop)
            if risk <= entry * 0.0005:
                break
            k, px, st = simulate(x, j, side, entry, stop, entry + side * T * risk, H)
            out.append((t[j], t[k], side, r_of(side, entry, stop, px), st))
            busy = k
            break
    return out


# ---------- stats ----------
def stats(tr):
    if not tr:
        return {"n": 0, "win": None, "avg_r": None, "total_r": 0.0, "max_dd_r": 0.0}
    tr = sorted(tr, key=lambda z: z[1])
    rs = np.array([z[3] for z in tr])
    eq = np.cumsum(rs)
    dd = float((eq - np.maximum.accumulate(np.maximum(eq, 0))).min())
    return {"n": int(len(rs)), "win": round(100 * float((rs > 0).mean()), 1), "avg_r": round(float(rs.mean()), 3),
            "total_r": round(float(rs.sum()), 1), "max_dd_r": round(dd, 1)}


def split(tr, side=None):
    sel = [z for z in tr if side is None or z[2] == side]
    return ([z for z in sel if TRAIN[0] <= z[0] < TRAIN[1]], [z for z in sel if TEST[0] <= z[0] < TEST[1]])


GRIDS = {
    "failed_breakout": (trades_failed_breakout, {"K": [1, 2, 3], "T": [1.0, 1.5, 2.0, 3.0], "H": [12, 24, 48]}),
    "mean_reversion": (trades_mean_reversion, {"M": [2.0, 2.5, 3.0], "L": [20, 25, 30], "S": [1.0, 1.5], "H": [12, 24, 48]}),
    "funding_extreme": (trades_funding, {"P": [2.5, 5.0, 10.0], "W": [8, 24], "T": [1.0, 1.5, 2.0, 3.0], "H": [12, 24, 48]}),
}
SPEC_DEFAULT = {"failed_breakout": {"K": 3, "T": 2.0, "H": 24},
                "mean_reversion": {"M": 2.5, "L": 25, "S": 1.0, "H": 24},
                "funding_extreme": {"P": 5.0, "W": 24, "T": 2.0, "H": 24}}
MIN_TRAIN = 200


def run():
    syms, vol = universe()
    data = {s: prep(load(s)) for s in syms}
    print("universe:", " ".join(syms), flush=True)
    res = {"universe": syms, "period": {"train": "2023-11-01..2025-10-31", "test": "2025-11-01..2026-10-31"},
           "costs": {"fee_rt": FEE_RT, "slippage_per_side": SLIP}, "strategies": {}}
    for name, (fn, grid) in GRIDS.items():
        cache, rows = {}, []
        keys = list(grid)
        for combo in itertools.product(*grid.values()):
            p = dict(zip(keys, combo))
            tr = []
            for s in syms:
                args = (data[s], *combo, cache) if name == "funding_extreme" else (data[s], *combo)
                tr += [(a, b, sd, r, st, s) for a, b, sd, r, st in fn(*args)]
            rows.append((p, tr))
            tr_train, _ = split(tr)
            st = stats(tr_train)
            print(f"{name} {p}: train n={st['n']} avg={st['avg_r']}", flush=True)
        ok = [(p, tr) for p, tr in rows if stats(split(tr)[0])["n"] >= MIN_TRAIN]
        best_p, best_tr = max(ok or rows, key=lambda z: stats(split(z[1])[0])["avg_r"] or -9)
        spec_tr = next(tr for p, tr in rows if p == SPEC_DEFAULT[name])
        out = {"picked_on_train": best_p, "grid_size": len(rows), "spec_params": SPEC_DEFAULT[name]}
        for label, tr in (("picked", best_tr), ("spec", spec_tr)):
            for side_name, side in (("both", None), ("long", 1), ("short", -1)):
                a, b = split(tr, side)
                out[f"{label}|{side_name}"] = {"train": stats(a), "test": stats(b)}
        t = out["picked|both"]["test"]
        out["pass"] = bool(t["n"] >= 100 and (t["avg_r"] or -9) > 0.10)
        top = {}
        for z in split(best_tr)[1]:
            top[z[5]] = top.get(z[5], 0) + z[3]
        out["test_by_symbol"] = {k: round(v, 1) for k, v in sorted(top.items(), key=lambda kv: -kv[1])}
        res["strategies"][name] = out
    json.dump(res, open(os.path.join(HERE, "results.json"), "w"), indent=1)
    write_report(res, vol)


def write_report(res, vol):
    L = ["# strategies_lab report", "",
         f"Binance USDT-M futures, 1h candles, {len(res['universe'])} symbols: {', '.join(s.replace('USDT', '') for s in res['universe'])}.",
         "Universe: BTC, ETH, SOL + top 30 others by quote volume (Aug-Oct 2026) among coins with full 3-year history. "
         "Coins listed or renamed after Nov 2023 are missing (survivorship bias).",
         f"Train (parameters picked here): {res['period']['train']}. Test (one run, no re-tuning): {res['period']['test']}.",
         "Costs: fee 0.06% round trip + slippage 0.05% per side, inside every R. Entry at signal close, stop first if stop and target hit in one candle.",
         "Pick rule: highest train avg R among parameter sets with 200+ train trades. Pass: test 100+ trades and avg R > +0.10.", ""]
    for name, o in res["strategies"].items():
        L += [f"## {name}  {'PASS' if o['pass'] else 'FAIL'}", "",
              f"Picked on train: {o['picked_on_train']} (from {o['grid_size']} sets). Your spec values: {o['spec_params']}.", "",
              "| params | side | period | trades | win % | avg R | total R | max DD R |", "|---|---|---|---|---|---|---|---|"]
        for label in ("picked", "spec"):
            for side in ("both", "long", "short"):
                for per in ("train", "test"):
                    s = o[f"{label}|{side}"][per]
                    L.append(f"| {label} | {side} | {per} | {s['n']} | {s['win'] if s['win'] is not None else '-'} | "
                             f"{s['avg_r'] if s['avg_r'] is not None else '-'} | {s['total_r']} | {s['max_dd_r']} |")
        best = list(o["test_by_symbol"].items())
        L += ["", "Test year by symbol (picked params): best " + ", ".join(f"{k.replace('USDT','')} {v:+}" for k, v in best[:3])
              + "; worst " + ", ".join(f"{k.replace('USDT','')} {v:+}" for k, v in best[-3:]), ""]
    open(os.path.join(HERE, "report.md"), "w").write("\n".join(L) + "\n")
    print("\n".join(L))


if __name__ == "__main__":
    {"download": download, "run": run}[sys.argv[1] if len(sys.argv) > 1 else "run"]()
