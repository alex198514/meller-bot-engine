"""Observation only: trend4h (paper, no pushes, no money, never touches the bot or the app).

Rules were fixed BEFORE the forward test (backtest 2018-2026 on Binance spot 4h, 10 coins; last 12 months:
210 trades, avg +0.53R after costs, every quarter positive, +0.51R without the 3 best coins):
  entry     a 4h candle CLOSES above the highest high of the previous 20 candles (long) or below the
            lowest low (short); that candle's volume >= 2x the average volume of the last 20 candles;
            long only while BTC closes above its 1200-candle (~200-day) SMA, short only while below.
            Entry at the next candle's open.
  stop      entry -/+ 1.5 x ATR(14). 1R = that distance.
  trailing  at every 4h close: close - 3 x ATR (long) / close + 3 x ATR (short), only moves in favour;
            used from the next candle. If a candle touches the stop: exit at the stop (or the open if it
            gapped through). No targets, no time limit. One position per coin.
  costs     0.16% of notional per round trip (taker 0.03% x2 + slippage 0.05% x2), as in the backtest.
Stateless: every run re-downloads the candles and replays the rules, so a missed run loses nothing.
Forward test = trades with entry from FORWARD_START. Pass rule (CLAUDE.md): >= 20 closed trades,
avg R > +0.10, then the user decides. Writes data/trend4h_live.json and data/trend4h_live.md.
"""

import json
import os
import time
import urllib.request
from datetime import datetime, timezone

SYMBOLS = ["BTCUSDT", "ETHUSDT", "BNBUSDT", "SOLUSDT", "XRPUSDT",
           "ADAUSDT", "DOGEUSDT", "AVAXUSDT", "LINKUSDT", "DOTUSDT"]
ENTRY_N, STOP_ATR, TRAIL_ATR, VOL_MULT, ATR_N, BTC_SMA = 20, 1.5, 3.0, 2.0, 14, 1200
COST = 0.0016
FORWARD_START = "2026-12-28"
BARS = 2000
H4 = 4 * 3600 * 1000
OUT_JSON = os.path.join("data", "trend4h_live.json")
OUT_MD = os.path.join("data", "trend4h_live.md")


def fetch(sym):
    out, end = [], None
    while len(out) < BARS:
        url = f"https://data-api.binance.vision/api/v3/klines?symbol={sym}&interval=4h&limit=1000"
        if end:
            url += f"&endTime={end}"
        for attempt in range(4):
            try:
                rows = json.loads(urllib.request.urlopen(url, timeout=30).read())
                break
            except Exception:
                if attempt == 3:
                    raise
                time.sleep(5)
        if not rows:
            break
        out = [[r[0], float(r[1]), float(r[2]), float(r[3]), float(r[4]), float(r[5])] for r in rows] + out
        end = rows[0][0] - 1
        if len(rows) < 1000:
            break
    now = int(time.time() * 1000)
    return [c for c in out if c[0] + H4 <= now][-BARS:]


def atr_series(c):
    out, v, k = [None] * len(c), None, 2 / (ATR_N + 1)
    for i in range(1, len(c)):
        h, l, pc = c[i][2], c[i][3], c[i - 1][4]
        tr = max(h - l, abs(h - pc), abs(l - pc))
        if i < ATR_N:
            v = tr if v is None else v + tr
            if i == ATR_N - 1:
                v /= ATR_N
            continue
        v += k * (tr - v)
        out[i] = v
    return out


def btc_regime(btc):
    reg, s = {}, 0.0
    for i, c in enumerate(btc):
        s += c[4]
        if i >= BTC_SMA:
            s -= btc[i - BTC_SMA][4]
        if i >= BTC_SMA - 1:
            m = s / BTC_SMA
            reg[c[0]] = (c[4] > m) - (c[4] < m)
    return reg


def replay(sym, c, reg):
    """Returns (closed trades, open position or None)."""
    A = atr_series(c)
    closed, pos = [], None
    for i in range(ENTRY_N + 2, len(c)):
        o, h, l, cl, v = c[i][1:6]
        if pos and pos.get("pending"):
            e = o
            pos = {"side": pos["side"], "entry": e, "r1": pos["r1"], "opened": c[i][0],
                   "stop": e - pos["r1"] if pos["side"] == "long" else e + pos["r1"]}
        if pos:
            sd = pos["side"]
            if (sd == "long" and l <= pos["stop"]) or (sd == "short" and h >= pos["stop"]):
                px = min(o, pos["stop"]) if sd == "long" else max(o, pos["stop"])
                sgn = 1 if sd == "long" else -1
                r = sgn * (px - pos["entry"]) / pos["r1"] - COST * pos["entry"] / pos["r1"]
                closed.append({"symbol": sym, "side": sd, "opened": pos["opened"], "closed": c[i][0],
                               "entry": pos["entry"], "exit": px, "r": round(r, 3)})
                pos = None
                continue
            if A[i]:
                if sd == "long":
                    pos["stop"] = max(pos["stop"], cl - TRAIL_ATR * A[i])
                else:
                    pos["stop"] = min(pos["stop"], cl + TRAIL_ATR * A[i])
            continue
        if A[i] is None:
            continue
        prev = c[i - ENTRY_N:i]
        hi, lo = max(x[2] for x in prev), min(x[3] for x in prev)
        vavg = sum(x[5] for x in c[i - 19:i + 1]) / 20
        sd = "long" if cl > hi else ("short" if cl < lo else None)
        if not sd or v < VOL_MULT * vavg:
            continue
        rg = reg.get(c[i][0], 0)
        if (sd == "long" and rg <= 0) or (sd == "short" and rg >= 0):
            continue
        pos = {"pending": True, "side": sd, "r1": STOP_ATR * A[i], "signal": c[i][0]}
    if pos and not pos.get("pending"):
        last = c[-1][4]
        sgn = 1 if pos["side"] == "long" else -1
        pos["unrealized_r"] = round(sgn * (last - pos["entry"]) / pos["r1"] - COST * pos["entry"] / pos["r1"], 3)
        pos["symbol"], pos["last"] = sym, last
    elif pos:
        pos["symbol"] = sym
    return closed, pos


def ts(ms):
    return datetime.fromtimestamp(ms / 1000, timezone.utc).strftime("%Y-%m-%d %H:%M")


def summary(tr):
    if not tr:
        return {"closed": 0, "wins": 0, "win_rate": None, "avg_r": None, "total_r": 0}
    rs = [t["r"] for t in tr]
    return {"closed": len(rs), "wins": sum(r > 0 for r in rs), "win_rate": round(100 * sum(r > 0 for r in rs) / len(rs), 1),
            "avg_r": round(sum(rs) / len(rs), 3), "total_r": round(sum(rs), 2)}


def main():
    start = int(datetime.fromisoformat(FORWARD_START).replace(tzinfo=timezone.utc).timestamp() * 1000)
    ref = int(datetime(2026, 11, 15, tzinfo=timezone.utc).timestamp() * 1000)
    btc = fetch("BTCUSDT")
    reg = btc_regime(btc)
    closed, open_pos = [], []
    for sym in SYMBOLS:
        c = btc if sym == "BTCUSDT" else fetch(sym)
        cl, pos = replay(sym, c, reg)
        closed += cl
        if pos:
            open_pos.append(pos)
    closed.sort(key=lambda t: t["closed"])
    fwd = [t for t in closed if t["opened"] >= start]
    since_bot = [t for t in closed if t["opened"] >= ref]
    data = {
        "updated": ts(int(time.time() * 1000)),
        "last_candle": ts(btc[-1][0]),
        "btc_regime": "up" if reg.get(btc[-1][0], 0) > 0 else "down",
        "forward_start": FORWARD_START,
        "forward": summary(fwd),
        "forward_trades": fwd,
        "replay_since_2026_11_15": summary(since_bot),
        "open": [p for p in open_pos if p.get("opened", 0) >= start or p.get("pending")],
        "open_older": [p for p in open_pos if not p.get("pending") and p.get("opened", 0) < start],
        "rules": {"entry_n": ENTRY_N, "stop_atr": STOP_ATR, "trail_atr": TRAIL_ATR, "vol_mult": VOL_MULT,
                  "btc_sma": BTC_SMA, "cost_rt": COST, "symbols": SYMBOLS},
    }
    os.makedirs("data", exist_ok=True)
    json.dump(data, open(OUT_JSON, "w"), indent=1)
    f = data["forward"]
    lines = [
        "# trend4h - observation only (paper, no pushes, not a recommendation)",
        "",
        f"Updated {data['updated']} UTC, last closed 4h candle {data['last_candle']}, BTC regime: {data['btc_regime']}.",
        "",
        f"## Forward test (entries from {FORWARD_START})",
        f"Closed {f['closed']}, wins {f['wins']}, win rate {f['win_rate']}%, avg R {f['avg_r']}, total R {f['total_r']}.",
        "Pass rule: at least 20 closed trades and avg R > +0.10, then the user decides.",
        "",
        "| opened | closed | coin | side | R |",
        "|---|---|---|---|---|",
    ]
    for t in fwd:
        lines.append(f"| {ts(t['opened'])} | {ts(t['closed'])} | {t['symbol']} | {t['side']} | {t['r']:+.2f} |")
    lines += ["", "## Open now", "", "| coin | side | since | entry | stop | unrealized R |", "|---|---|---|---|---|---|"]
    for p in data["open"]:
        if p.get("pending"):
            lines.append(f"| {p['symbol']} | {p['side']} | next candle | | | |")
        else:
            lines.append(f"| {p['symbol']} | {p['side']} | {ts(p['opened'])} | {p['entry']:.6g} | {p['stop']:.6g} | {p['unrealized_r']:+.2f} |")
    s = data["replay_since_2026_11_15"]
    lines += ["", f"Replay for comparison (rules applied to 15.11-today, not a forward test): closed {s['closed']}, "
                  f"avg R {s['avg_r']}, total R {s['total_r']}."]
    open(OUT_MD, "w").write("\n".join(lines) + "\n")
    print("\n".join(lines))


if __name__ == "__main__":
    main()
