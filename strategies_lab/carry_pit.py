"""strategies_lab/carry_pit.py: carry_lab's rule (D7, thirds, weekly) on a POINT-IN-TIME universe, to remove the
survivorship bias of the fixed 33-coin list. Research only, never touches the bot, the site or the pushes.

Universe: every USDT-M perpetual in data.binance.vision (listed AND delisted), daily candles + funding.
At each Monday close: coins with >= 60 days of history and a candle that day, ranked by their own trailing 30-day
quote volume; the top N are tradable (N = 30 and 50 are both reported, fixed before the run).
A coin that stops trading while held (delisting) is closed at its last close.
Costs as tsmom_lab (0.08% per side + real funding). Same train / test split; the rule is not re-tuned (D7 from
carry_lab's train pick). Pass: test Sharpe > 0.5 and return > 0, for N = 30 and N = 50.

usage: python3 strategies_lab/carry_pit.py download ; python3 strategies_lab/carry_pit.py run
"""
import io, json, os, re, sys, time, urllib.request, zipfile
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE]
import numpy as np
import lab

DAY = 86_400_000
FEE, SLIP = 0.0003, 0.0005
D = 7
DATA = os.path.join(HERE, "data_pit")
LIST = "https://s3-ap-northeast-1.amazonaws.com/data.binance.vision?delimiter=/&prefix=data/futures/um/monthly/klines/"
BASE = lab.BASE


def symbols():
    out, marker = [], ""
    while True:
        b = lab.get(LIST + (f"&marker={marker}" if marker else ""))
        if b is None: break
        t = b.decode()
        out += re.findall(r"<Prefix>data/futures/um/monthly/klines/([A-Z0-9]+)/</Prefix>", t)
        if "<IsTruncated>true</IsTruncated>" not in t: break
        nm = re.findall(r"<NextMarker>([^<]+)</NextMarker>", t)
        marker = nm[0] if nm else "data/futures/um/monthly/klines/" + out[-1] + "/"
    return sorted({s for s in out if s.endswith("USDT")})


def dl(sym):
    path = os.path.join(DATA, sym + ".npz")
    if os.path.exists(path): return sym, "cached"
    k, f = [], []
    for m in lab.MONTHS:
        b = lab.get(f"{BASE}/klines/{sym}/1d/{sym}-1d-{m}.zip")
        if b is not None:
            for p in lab.rows_of(b):
                t = int(p[0]); t = t // 1000 if t > 10**14 else t
                k.append((t, float(p[4]), float(p[7])))
        fb = lab.get(f"{BASE}/fundingRate/{sym}/{sym}-fundingRate-{m}.zip")
        if fb is not None:
            for p in lab.rows_of(fb):
                t = int(p[0]); t = t // 1000 if t > 10**14 else t
                f.append((t, float(p[2])))
    if not k: return sym, "no candles in the period"
    np.savez_compressed(path, k=np.array(sorted(set(k))), f=np.array(sorted(set(f))) if f else np.zeros((0, 2)))
    return sym, f"{len(k)} days"


def download():
    os.makedirs(DATA, exist_ok=True)
    syms = symbols(); print(len(syms), "symbols", flush=True)
    with ThreadPoolExecutor(16) as ex:
        for s, msg in ex.map(dl, syms): print(s, msg, flush=True)


def build():
    files = sorted(f for f in os.listdir(DATA) if f.endswith(".npz"))
    syms = [f[:-4] for f in files]
    d0, d1 = lab.ms("2023-11-01") // DAY - 70, lab.ms("2026-11-01") // DAY
    days = np.arange(d0, d1); n, k = len(days), len(syms)
    C = np.full((n, k), np.nan); V = np.zeros((n, k)); F = np.zeros((n, k))
    for j, s in enumerate(syms):
        z = np.load(os.path.join(DATA, s + ".npz")); kk, ff = z["k"], z["f"]
        if len(kk):
            p = (kk[:, 0] // DAY).astype(int) - d0; ok = (p >= 0) & (p < n)
            C[p[ok], j] = kk[ok, 1]; V[p[ok], j] = kk[ok, 2]
        if len(ff):
            p = (ff[:, 0] // DAY).astype(int) - d0; ok = (p >= 0) & (p < n)
            np.add.at(F[:, j], p[ok], ff[ok, 1])
    return days, syms, C, V, F


def backtest(days, C, V, F, N, cost=1.0):
    n, k = C.shape
    alive = ~np.isnan(C)
    R = np.zeros((n, k))
    both = alive[1:] & alive[:-1]
    R[1:][both] = C[1:][both] / C[:-1][both] - 1
    w = np.zeros(k); pnl = np.zeros(n)
    age = np.cumsum(alive, 0)
    for i in range(1, n):
        dead = (w != 0) & ~alive[i]                       # stopped trading: closed at the last close (R = 0 today)
        pnl[i] = (w * R[i]).sum() - (w * F[i]).sum()
        if dead.any():
            pnl[i] -= np.abs(w[dead]).sum() * (FEE + SLIP) * cost; w[dead] = 0
        if (days[i] + 3) % 7 == 0 and i >= 60:
            ok = alive[i] & (age[i] >= 60)
            vol30 = V[i - 29:i + 1].sum(0)
            cand = np.nonzero(ok)[0]
            cand = cand[np.argsort(-vol30[cand])][:N]
            sd = R[i - 59:i + 1, cand].std(0)
            cand = cand[sd > 0]; sd = sd[sd > 0]
            score = F[i - D + 1:i + 1, cand].mean(0)
            o = np.argsort(score); m = len(cand) // 3
            new = np.zeros(k)
            if m >= 2:
                lo, hi = o[:m], o[-m:]
                iv = 1 / sd
                new[cand[lo]] = iv[lo] / iv[lo].sum() * 0.5
                new[cand[hi]] = -iv[hi] / iv[hi].sum() * 0.5
            pnl[i] -= np.abs(new - w).sum() * (FEE + SLIP) * cost; w = new
    return pnl


def stats(p, days, a, b):
    sel = (days * DAY >= a) & (days * DAY < b); p = p[sel]
    if len(p) < 30: return {"days": int(len(p))}
    eq = np.cumprod(1 + p)
    return {"days": int(len(p)), "return_pct": round(float(100 * (eq[-1] - 1)), 1),
            "sharpe": round(float(p.mean() / p.std() * np.sqrt(365)) if p.std() > 0 else 0.0, 2),
            "max_dd_pct": round(float(100 * (eq / np.maximum.accumulate(eq) - 1).min()), 1)}


def run():
    days, syms, C, V, F = build()
    res, rows = {}, []
    for N in (30, 50):
        for cost in (1, 2):
            p = backtest(days, C, V, F, N, cost)
            res[f"N{N}_cost{cost}"] = {"train": stats(p, days, *lab.TRAIN), "test": stats(p, days, *lab.TEST)}
    ok = all(res[f"N{N}_cost1"]["test"].get("sharpe", -9) > 0.5 and res[f"N{N}_cost1"]["test"].get("return_pct", -1) > 0 for N in (30, 50))
    dead = int(sum(1 for j in range(len(syms)) if not np.isnan(C[:, j]).all() and np.isnan(C[-1, j])))
    fmt = lambda s: f"{s.get('return_pct')} | {s.get('sharpe')} | {s.get('max_dd_pct')}"
    md = ["# funding carry on a point-in-time universe (no survivorship bias)", "",
          f"{len(syms)} USDT-M perpetuals from data.binance.vision, {dead} of them stopped trading before 2026-11 (delisted / renamed). "
          "Universe each Monday: top N by trailing 30-day volume among coins with 60+ days of history. Rule D7 unchanged.", "",
          f"**Test year, N=30 and N=50 at normal costs: {'PASS' if ok else 'FAIL'}** (need Sharpe > 0.5 and return > 0 for both)", "",
          "| set | train return % | train Sharpe | train max DD % | test return % | test Sharpe | test max DD % |", "|---|---|---|---|---|---|---|"]
    for kk, v in res.items(): md.append(f"| {kk} | {fmt(v['train'])} | {fmt(v['test'])} |")
    md.append("")
    open(os.path.join(HERE, "report_carry_pit.md"), "w").write("\n".join(md))
    json.dump({"pass": bool(ok), "sets": res, "symbols": len(syms), "dead": dead}, open(os.path.join(HERE, "results_carry_pit.json"), "w"), indent=1)
    print("\n".join(md))


if __name__ == "__main__":
    {"download": download, "run": run}[sys.argv[1]]()
