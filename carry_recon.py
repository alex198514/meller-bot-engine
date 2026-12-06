"""carry_recon.py: paper vs backtest reconciliation for funding carry. Accounting only: it never changes the
strategy, carry_live's weights, its equity or the bot. Runs right after carry_live.py in the same workflow.

On every rebalance (Monday run, a new entry in carry_live.json "weeks") it closes last week's positions and opens the
new ones, and for every closed position writes one row to data/carry_recon.csv with three versions side by side:
  paper : what carry_live counts (spot daily closes, 0.08% per side, funding in the Monday 00:00 window)
  bt    : how strategies_lab/carry_pit.py would count it (futures daily close at the rebalance candle,
          0.08% per side, funding paid in [Monday 00:00 UTC, next Monday 00:00 UTC))
  real  : what the market really offered at the moment of the run: Binance futures bid/ask (buy at the ask, sell at
          the bid, only on the part of the position that actually trades), taker fee 0.05% (regular user), funding
          really charged between the real entry and the real exit.
Every number in % of the portfolio (weight x move). Diff = real - bt, split into entry price, exit price, fees and
funding. Then one push with the week's summary. Daily runs without a rebalance do nothing.

usage: python3 carry_recon.py <carry_live.json as it was BEFORE today's carry_live run>
"""
import csv, io, json, os, sys, urllib.request, urllib.error, zipfile
from datetime import datetime, timedelta, timezone
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import carry_live
from fetch_history import fetch_json

DAY = 86_400_000
BT_FEE = 0.0008           # carry_pit / carry_live: 0.03% fee + 0.05% slippage per side
REAL_FEE = 0.0005         # Binance USD-M futures, regular user, taker (market order)
FAPI = ["https://fapi.binance.com", "https://www.binance.com"]
VISION = "https://data.binance.vision/data/futures/um/daily/klines/{f}/{i}/{f}-{i}-{d}.zip"
STATE = os.path.join(HERE, "data", "carry_recon.json")
CSV = os.path.join(HERE, "data", "carry_recon.csv")
MD = os.path.join(HERE, "data", "carry_recon.md")
FIRST_RUN_UTC = "06:41"   # carry_live.yml cron: used only for the first week, whose real entry was not recorded
COLS = ["week_from", "week_to", "symbol", "futures", "side", "weight_pct",
        "paper_entry", "paper_exit", "paper_total_pct",
        "bt_entry_time", "bt_entry", "bt_exit_time", "bt_exit", "bt_price_pct", "bt_fee_pct", "bt_funding_pct", "bt_total_pct",
        "real_entry_time", "real_entry_mid", "real_entry_spread_bps", "real_entry", "real_exit_time", "real_exit_mid",
        "real_exit_spread_bps", "real_exit", "real_price_pct", "real_fee_pct", "real_funding_pct", "real_total_pct",
        "diff_entry_pct", "diff_exit_pct", "diff_fee_pct", "diff_funding_pct", "diff_total_pct", "diff_on_trade_pct",
        "funding_fixings", "notes"]
_dead = []


def iso(ms): return datetime.fromtimestamp(ms / 1000, tz=timezone.utc).strftime("%Y-%m-%d %H:%M")
def day_ms(d): return int(datetime.fromisoformat(d).replace(tzinfo=timezone.utc).timestamp() * 1000)


def fapi(path):
    for h in FAPI:
        if h in _dead: continue
        try:
            with urllib.request.urlopen(h + path, timeout=20) as r: return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code in (403, 418, 451): _dead.append(h)
            elif e.code == 400: return None
        except Exception:
            _dead.append(h)
    return None


def vision_kline(fut, interval, ts):
    """[open, close] of the futures candle that starts at ts, from data.binance.vision daily files (fallback)."""
    d = datetime.fromtimestamp(ts / 1000, tz=timezone.utc).date().isoformat()
    try:
        with urllib.request.urlopen(VISION.format(f=fut, i=interval, d=d), timeout=30) as r:
            z = zipfile.ZipFile(io.BytesIO(r.read()))
    except Exception:
        return None
    for line in z.read(z.namelist()[0]).decode().splitlines():
        p = line.split(",")
        if p and p[0][:1].isdigit():
            t = int(p[0]); t = t // 1000 if t > 10**14 else t
            if t == ts: return float(p[1]), float(p[4])
    return None


def fut_kline(fut, interval, ts):
    k = fapi(f"/fapi/v1/klines?symbol={fut}&interval={interval}&startTime={ts}&limit=1")
    if k and int(k[0][0]) == ts: return float(k[0][1]), float(k[0][4])
    return vision_kline(fut, interval, ts)


def spot_close(sym, ts):
    try:
        k = fetch_json(f"/api/v3/klines?symbol={sym}&interval=1d&startTime={ts}&limit=1")
        if k and int(k[0][0]) == ts: return float(k[0][4])
    except Exception:
        pass
    return None


def funding_rows(fut, a, b):
    """Funding fixings with a <= time < b (limit 1000: coins with 1h funding have 168 fixings a week)."""
    rows, start = [], a
    while start < b:
        r = fapi(f"/fapi/v1/fundingRate?symbol={fut}&startTime={start}&endTime={b - 1}&limit=1000")
        if not r: break
        rows += [(int(x["fundingTime"]), float(x["fundingRate"])) for x in r]
        if len(r) < 1000: break
        start = int(r[-1]["fundingTime"]) + 1
    return sorted({t: f for t, f in rows if a <= t < b}.items())


def book():
    """{futures symbol: (bid, ask)} at this moment, or {} if the futures API is not reachable."""
    r = fapi("/fapi/v1/ticker/bookTicker") or []
    return {x["symbol"]: (float(x["bidPrice"]), float(x["askPrice"])) for x in r if float(x["bidPrice"]) > 0}


def fut_of(sym, bk):
    names = carry_live.fut_names(sym)
    for n in names:
        if n in bk: return n
    return names[0]


def traded(w_from, w_to):
    """Part of |w_from| that really trades when the weight moves from w_from to w_to."""
    if w_from == 0: return 0.0
    if w_to == 0 or (w_to > 0) != (w_from > 0): return abs(w_from)
    return max(0.0, abs(w_from) - abs(w_to))


def main():
    before = json.load(open(sys.argv[1])) if len(sys.argv) > 1 and os.path.exists(sys.argv[1]) else {"weeks": [], "w": {}}
    after = json.load(open(carry_live.STATE))
    try: st = json.load(open(STATE))
    except Exception: st = {"open": {}, "weeks": [], "started": None}
    if len(after["weeks"]) <= len(before["weeks"]):
        print("carry_recon: no rebalance today, nothing to do"); return
    now = int(datetime.now(timezone.utc).timestamp() * 1000)
    reb_day = after["weeks"][-1]["from"]                     # last closed day = Sunday
    reb_ms = day_ms(reb_day)                                 # its daily candle opens Sunday 00:00
    bt_time = reb_ms + DAY                                   # and closes Monday 00:00 UTC: the backtest's fill
    bk = book()
    notes_all = [] if bk else ["futures bid/ask unreachable: real price = futures 1m candle, spread 0"]
    old_w, new_w = before.get("w", {}), after["w"]

    def real_quote(sym, fut):
        if fut in bk:
            bid, ask = bk[fut]; mid = (bid + ask) / 2; return mid, (ask - bid) / 2 / mid, ""
        k = fut_kline(fut, "1m", now // 60_000 * 60_000)
        return (k[0] if k else None), 0.0, "no bid/ask"

    # first run: last week's book was opened before this file existed; rebuild its entry from candles (marked est)
    if not st["open"] and before.get("weeks") and old_w:
        wf = before["weeks"][-1]["from"]; t0 = day_ms(wf) + DAY
        hh, mm = map(int, FIRST_RUN_UTC.split(":")); t_real = t0 + (hh * 60 + mm) * 60_000
        prev = before["weeks"][-2]["longs"] + before["weeks"][-2]["shorts"] if len(before["weeks"]) > 1 else []
        for s, w in old_w.items():
            fut = fut_of(s, bk); bt = fut_kline(fut, "1d", day_ms(wf)); k = fut_kline(fut, "1m", t_real)
            half = ((bk[fut][1] - bk[fut][0]) / 2 / ((bk[fut][0] + bk[fut][1]) / 2)) if fut in bk else 0.0
            ob = abs(w) if s not in prev else 0.0
            st["open"][s] = {"w": w, "fut": fut, "week_from": wf, "bt_time": t0, "bt_px": bt[1] if bt else None,
                             "paper_px": spot_close(s, day_ms(wf)), "real_time": t_real, "real_mid": k[0] if k else None,
                             "real_half": half, "open_base": ob, "notes": "entry est (first week: candle at cron time, today's spread)"}

    rows, wk = [], {"n": 0, "paper": 0.0, "bt": 0.0, "real": 0.0, "entry": 0.0, "exit": 0.0, "fee": 0.0, "funding": 0.0}
    paper_px_exit = {}
    for s, o in st["open"].items():
        w = o["w"]; side = 1 if w > 0 else -1; fut = o["fut"]
        cb = traded(w, new_w.get(s, 0.0)); fc = cb / abs(w)
        bt_x = fut_kline(fut, "1d", reb_ms); bt_exit = bt_x[1] if bt_x else None
        mid_x, half_x, n1 = real_quote(s, fut)
        p_x = spot_close(s, reb_ms); paper_px_exit[s] = p_x
        notes = [x for x in (o.get("notes", ""), n1) if x]
        if not all([o["bt_px"], bt_exit, o["real_mid"], mid_x]):
            notes.append("price missing, row skipped from totals")
        fo = o["open_base"] / abs(w)
        r_in = o["real_mid"] * (1 + side * o["real_half"] * fo) if o["real_mid"] else None
        r_out = mid_x * (1 - side * half_x * fc) if mid_x else None
        f_bt = funding_rows(fut, o["bt_time"], bt_time); f_re = funding_rows(fut, o["real_time"], now)
        bt_fund = -w * sum(f for _, f in f_bt); re_fund = -w * sum(f for _, f in f_re)
        bt_fee = -BT_FEE * (o["open_base"] + cb); re_fee = -REAL_FEE * (o["open_base"] + cb)
        ok = all([o["bt_px"], bt_exit, r_in, r_out])
        bt_price = w * (bt_exit / o["bt_px"] - 1) if ok else 0.0
        re_price = w * (r_out / r_in - 1) if ok else 0.0
        d_entry = w * (bt_exit / r_in - bt_exit / o["bt_px"]) if ok else 0.0
        d_exit = w * (r_out - bt_exit) / r_in if ok else 0.0
        pp = w * (p_x / o["paper_px"] - 1) + bt_fund + bt_fee if (p_x and o.get("paper_px")) else None
        bt_tot, re_tot = bt_price + bt_fee + bt_fund, re_price + re_fee + re_fund
        pct = lambda v: round(100 * v, 4)
        rows.append({"week_from": o["week_from"], "week_to": reb_day, "symbol": s, "futures": fut,
                     "side": "LONG" if w > 0 else "SHORT", "weight_pct": pct(w),
                     "paper_entry": o.get("paper_px"), "paper_exit": p_x, "paper_total_pct": pct(pp) if pp is not None else "",
                     "bt_entry_time": iso(o["bt_time"]), "bt_entry": o["bt_px"], "bt_exit_time": iso(bt_time), "bt_exit": bt_exit,
                     "bt_price_pct": pct(bt_price), "bt_fee_pct": pct(bt_fee), "bt_funding_pct": pct(bt_fund), "bt_total_pct": pct(bt_tot),
                     "real_entry_time": iso(o["real_time"]), "real_entry_mid": o["real_mid"], "real_entry_spread_bps": round(2e4 * o["real_half"], 2),
                     "real_entry": round(r_in, 8) if r_in else "", "real_exit_time": iso(now), "real_exit_mid": mid_x,
                     "real_exit_spread_bps": round(2e4 * half_x, 2), "real_exit": round(r_out, 8) if r_out else "",
                     "real_price_pct": pct(re_price), "real_fee_pct": pct(re_fee), "real_funding_pct": pct(re_fund), "real_total_pct": pct(re_tot),
                     "diff_entry_pct": pct(d_entry), "diff_exit_pct": pct(d_exit), "diff_fee_pct": pct(re_fee - bt_fee),
                     "diff_funding_pct": pct(re_fund - bt_fund), "diff_total_pct": pct(re_tot - bt_tot),
                     "diff_on_trade_pct": pct((re_tot - bt_tot) / abs(w)), "funding_fixings": f"{len(f_bt)}/{len(f_re)}",
                     "notes": "; ".join(notes + notes_all)})
        if ok:
            wk["n"] += 1; wk["bt"] += bt_tot; wk["real"] += re_tot; wk["entry"] += d_entry; wk["exit"] += d_exit
            wk["fee"] += re_fee - bt_fee; wk["funding"] += re_fund - bt_fund

    # open the new book at this moment
    st["open"] = {}
    for s, w in new_w.items():
        fut = fut_of(s, bk); bt = fut_kline(fut, "1d", reb_ms); mid, half, n1 = real_quote(s, fut)
        st["open"][s] = {"w": w, "fut": fut, "week_from": reb_day, "bt_time": bt_time, "bt_px": bt[1] if bt else None,
                         "paper_px": paper_px_exit.get(s) or spot_close(s, reb_ms), "real_time": now, "real_mid": mid,
                         "real_half": half, "open_base": traded(w, old_w.get(s, 0.0)) if s in old_w else abs(w), "notes": n1}
    if not st["started"]: st["started"] = reb_day

    if rows:
        new_file = not os.path.exists(CSV)
        with open(CSV, "a", newline="") as f:
            wr = csv.DictWriter(f, fieldnames=COLS)
            if new_file: wr.writeheader()
            wr.writerows(rows)
        paper_ret = (after["weeks"][-2].get("ret_pct") if len(after["weeks"]) > 1 else None)
        parts = {"цена входа": wk["entry"], "цена выхода": wk["exit"], "комиссии": wk["fee"], "funding": wk["funding"]}
        big = max(parts, key=lambda k: abs(parts[k]))
        summ = {"week_from": rows[0]["week_from"], "week_to": reb_day, "trades": wk["n"], "paper_pct": paper_ret,
                "bt_pct": round(100 * wk["bt"], 2), "real_pct": round(100 * wk["real"], 2),
                "diff_pct": round(100 * (wk["real"] - wk["bt"]), 2), **{k: round(100 * v, 2) for k, v in parts.items()},
                "biggest": big, "est": any("est" in r["notes"] for r in rows)}
        st["weeks"].append(summ)
        sg = lambda v: f"{v:+.2f}%"
        txt = (f"Неделя {summ['week_from'][8:]}.{summ['week_from'][5:7]} → {reb_day[8:]}.{reb_day[5:7]}, сделок: {wk['n']}\n"
               f"Бумага (carry_live): {('%+.2f%%' % paper_ret) if paper_ret is not None else 'н/д'}\n"
               f"Бэктест (те же позиции): {sg(100 * wk['bt'])}\n"
               f"Реальное исполнение: {sg(100 * wk['real'])}\n"
               f"Разница реал − бэктест: {sg(100 * (wk['real'] - wk['bt']))}\n"
               + "\n".join(f"· {k}: {sg(100 * v)}" for k, v in parts.items()) +
               f"\nГде разница больше всего: {big} ({sg(100 * parts[big])})" + ("\n(вход первой недели оценён по свечам)" if summ["est"] else ""))
        try:
            import paper
            paper.ntfy("Carry: сверка недели", txt)
        except Exception as e:
            print(f"carry_recon: push failed ({type(e).__name__})")
        print(txt)
    json.dump(st, open(STATE, "w"), indent=1)
    md = ["# funding carry: paper vs backtest vs real execution", "",
          f"Reconciliation since {st['started']}. Per trade: data/carry_recon.csv. Real = Binance futures bid/ask at the run, "
          "taker 0.05%, funding actually charged. Backtest = futures daily close at Monday 00:00 UTC, 0.08% per side.", "",
          "| week | trades | paper % | backtest % | real % | real − bt % | entry | exit | fees | funding | biggest |",
          "|---|---|---|---|---|---|---|---|---|---|---|"]
    for w in st["weeks"][::-1]:
        md.append(f"| {w['week_from']} → {w['week_to']}{' (est)' if w.get('est') else ''} | {w['trades']} | {w['paper_pct']} | "
                  f"{w['bt_pct']} | {w['real_pct']} | {w['diff_pct']} | {w['цена входа']} | {w['цена выхода']} | "
                  f"{w['комиссии']} | {w['funding']} | {w['biggest']} |")
    open(MD, "w").write("\n".join(md) + "\n")


if __name__ == "__main__":
    main()
