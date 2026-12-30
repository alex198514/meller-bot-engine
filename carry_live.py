"""carry_live.py: funding carry in OBSERVATION mode (paper, no pushes, no money). Separate from paper.py:
it never changes the bot's trades, pushes or site. Rule = strategies_lab/carry_lab.py D7, the only rule that passed
the 3-year test incl. the point-in-time check (strategies_lab/report_carry_pit.md):
  every Monday: rank the 50 coins with the biggest 30-day volume (from the bot's 126 coins) by mean funding of the
  last 7 days; long the bottom third, short the top third, inverse 60-day volatility weights, each side 0.5x;
  hold to next Monday. Costs 0.08% per side on every change + funding paid / received.
Prices: daily spot closes (the bot's hosts). Funding: Binance futures API if reachable, else rebuilt from
data.binance.vision daily 1h premium-index candles (rate = premium + clamp(0.01% - premium, +-0.05%) per 8h).
Pass rule, written before the start (CLAUDE.md rule 3): after 6 weeks the paper equity is up after costs and no week
is worse than -5%. Writes data/carry_live.json and data/carry_live.md.
usage: python3 carry_live.py
"""
import io, json, math, os, sys, urllib.request, urllib.error, zipfile
from datetime import datetime, timedelta, timezone
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import paper
from fetch_history import fetch_json

DAY = 86_400_000
COST = 0.0008
N, D, VOLN = int(os.environ.get("CARRY_N", "50")), 7, 60
# shadow track (30.12.2026): CARRY_N=120 CARRY_TAG=n120 runs the carry_v2 train pick next to the live rule,
# observation only, separate files; the default run (N=50) and its pass rule are unchanged.
TAG = os.environ.get("CARRY_TAG", "")
STATE = os.path.join(HERE, "data", f"carry_live{'_' + TAG if TAG else ''}.json")
MD = os.path.join(HERE, "data", f"carry_live{'_' + TAG if TAG else ''}.md")
FAPI = ["https://fapi.binance.com/fapi/v1/fundingRate", "https://www.binance.com/fapi/v1/fundingRate"]
PREM = "https://data.binance.vision/data/futures/um/daily/premiumIndexKlines/{f}/1h/{f}-1h-{d}.zip"
_blocked = []


def daily(sym):
    raw = fetch_json(f"/api/v3/klines?symbol={sym}&interval=1d&limit=70")
    now = datetime.now(timezone.utc).timestamp() * 1000
    return [(int(k[0]), float(k[4]), float(k[7])) for k in raw if k[6] < now]       # closed days: (open ms, close, quote vol)


def fut_names(sym):
    if sym in paper.FUTURES: return [paper.FUTURES[sym][0]]
    return [sym, "1000" + sym]


def funding_api(fut, start):
    for u in FAPI:
        if u in _blocked: continue
        try:
            with urllib.request.urlopen(f"{u}?symbol={fut}&startTime={start}&limit=100", timeout=15) as r:
                return [(int(x["fundingTime"]), float(x["fundingRate"])) for x in json.load(r)], "api"
        except urllib.error.HTTPError as e:
            if e.code in (451, 403, 418): _blocked.append(u)
            elif e.code == 400: return None, None
        except Exception:
            _blocked.append(u)
    return None, None


def funding_premium(fut, days):
    hours = []
    for d in days:
        try:
            with urllib.request.urlopen(PREM.format(f=fut, d=d), timeout=30) as r:
                z = zipfile.ZipFile(io.BytesIO(r.read()))
        except Exception:
            continue
        for line in z.read(z.namelist()[0]).decode().splitlines():
            p = line.split(",")
            if p and p[0][:1].isdigit(): hours.append((int(p[0]), float(p[4])))
    out = {}
    for t, p in hours:
        w = (t // (8 * 3_600_000)) * 8 * 3_600_000
        out.setdefault(w, []).append(p)
    return [(w + 8 * 3_600_000, (sum(v) / len(v)) + max(-0.0005, min(0.0005, 0.0001 - sum(v) / len(v))))
            for w, v in sorted(out.items()) if len(v) >= 6], "premium"


def funding(sym, start_ms):
    today = datetime.now(timezone.utc).date()
    days = [(today - timedelta(days=i)).isoformat() for i in range(1, (int((datetime.now(timezone.utc).timestamp() * 1000 - start_ms) // DAY)) + 2)]
    for f in fut_names(sym):
        rows, src = funding_api(f, start_ms)
        if rows: return rows, src
        rows, src = funding_premium(f, days)
        if rows: return rows, src
    return [], None


def load():
    try: return json.load(open(STATE))
    except Exception: return {"start": None, "w": {}, "eq": [], "weeks": [], "last_day": None, "sources": {}}


def rebalance(st, closes, vols):
    cand = [s for s in closes if len(closes[s]) >= VOLN + 1]
    cand = sorted(cand, key=lambda s: -sum(vols[s][-30:]))[:N]
    now = datetime.now(timezone.utc).timestamp() * 1000
    score, sd, src = {}, {}, {}
    for s in cand:
        rows, sc = funding(s, int(now - D * DAY))
        rows = [r for r in rows if r[0] >= now - D * DAY]
        if len(rows) < 6: continue
        c = closes[s][-(VOLN + 1):]
        rets = [c[i] / c[i - 1] - 1 for i in range(1, len(c))]
        m = sum(rets) / len(rets); v = math.sqrt(sum((x - m) ** 2 for x in rets) / len(rets))
        if v <= 0: continue
        score[s] = sum(r[1] for r in rows) / len(rows); sd[s] = v; src[sc] = src.get(sc, 0) + 1
    order = sorted(score, key=lambda s: score[s]); m = len(order) // 3
    new = {}
    if m >= 2:
        lo, hi = order[:m], order[-m:]
        il = sum(1 / sd[s] for s in lo); ih = sum(1 / sd[s] for s in hi)
        for s in lo: new[s] = round(0.5 / sd[s] / il, 5)
        for s in hi: new[s] = round(-0.5 / sd[s] / ih, 5)
    turn = sum(abs(new.get(s, 0) - st["w"].get(s, 0)) for s in set(new) | set(st["w"]))
    return new, turn, src, {s: round(score[s] * 100, 4) for s in order}


def main():
    st = load()
    closes, vols, days = {}, {}, {}
    for s in paper.SCANNER_SYMBOLS:
        try:
            k = daily(s)
        except Exception as e:
            print(f"{s}: daily candles failed ({type(e).__name__})"); continue
        closes[s] = [x[1] for x in k]; vols[s] = [x[2] for x in k]; days[s] = [x[0] for x in k]
    last = max(max(v) for v in days.values())
    dlast = datetime.fromtimestamp(last / 1000, tz=timezone.utc).date().isoformat()
    eq = st["eq"][-1]["eq"] if st["eq"] else 1.0
    if st["last_day"] and st["w"]:
        # mark every held coin from last_day close to dlast close (spot), minus funding accrued in between
        a = int(datetime.fromisoformat(st["last_day"]).replace(tzinfo=timezone.utc).timestamp() * 1000)
        pnl = 0.0
        for s, w in st["w"].items():
            if s not in days: continue
            try:
                i0 = days[s].index(a); c0, c1 = closes[s][i0], closes[s][-1]
            except ValueError:
                continue
            rows, _ = funding(s, a + DAY)
            f = sum(r[1] for r in rows if a + DAY <= r[0] < last + DAY)
            pnl += w * (c1 / c0 - 1) - w * f
        eq *= 1 + pnl
    monday = datetime.fromisoformat(dlast).weekday() == 6        # the last closed day is Sunday -> Monday rebalance
    # catch-up (fix 16.12): if the Monday run was skipped, rebalance at the next run instead of never
    due = bool(st["weeks"]) and (datetime.fromisoformat(dlast) - datetime.fromisoformat(st["weeks"][-1]["from"])).days >= 7
    if not st["w"] or (monday and (not st["weeks"] or st["weeks"][-1]["from"] != dlast)) or due:
        new, turn, src, ranks = rebalance(st, closes, vols)
        eq *= 1 - turn * COST
        if st["eq"]:
            wk0 = st["weeks"][-1]["eq_start"] if st["weeks"] else 1.0
            if st["weeks"]: st["weeks"][-1].update(eq_end=round(eq, 5), ret_pct=round(100 * (eq / wk0 - 1), 2))
        st["weeks"].append({"from": dlast, "eq_start": round(eq, 5), "longs": sorted(s for s in new if new[s] > 0),
                            "shorts": sorted(s for s in new if new[s] < 0), "turnover": round(turn, 3), "funding_source": src,
                            "late_days": (datetime.fromisoformat(dlast).weekday() + 1) % 7})
        st["w"] = new; st["ranks"] = ranks
        if not st["start"]: st["start"] = dlast
    st["last_day"] = dlast
    if not st["eq"] or st["eq"][-1]["d"] != dlast: st["eq"].append({"d": dlast, "eq": round(eq, 5)})
    else: st["eq"][-1]["eq"] = round(eq, 5)
    json.dump(st, open(STATE, "w"), indent=1)
    wk = st["weeks"]
    lines = [f"# funding carry{(' shadow ' + TAG + ' (N=' + str(N) + ')') if TAG else ''}: observation (paper, no money, no pushes)", "",
             f"Start {st['start']}, last day {dlast}. Equity {100 * (eq - 1):+.2f}% after costs and funding.", "",
             "Pass after 6 weeks: equity up and no week worse than -5%.", "",
             "| week from | return % | longs | shorts | funding source |", "|---|---|---|---|---|"]
    for w in wk[::-1]:
        lines.append(f"| {w['from']} | {w.get('ret_pct', 'open')} | {', '.join(x[:-4] for x in w['longs'])} | "
                     f"{', '.join(x[:-4] for x in w['shorts'])} | {w['funding_source']} |")
    open(MD, "w").write("\n".join(lines) + "\n")
    print("\n".join(lines))


if __name__ == "__main__":
    main()
