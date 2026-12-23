"""Liquidation-magnet check: does price really reach the cluster the app points to?

Every watch run (hourly) this script:
1. For each coin in COINS, rebuilds the same liquidation estimate as the app's "Liquidations" tab (24h window of
   15m candles, the volume of each candle opened with x10/x25/x50/x100, levels price already crossed removed) and
   finds the nearest big cluster above and below (at least half of that side's peak). The side whose cluster pulls
   harder (size / distance, 1.3x more than the other side) is the call; "balanced" makes no call.
2. Logs at most one call per coin per hour to paper/magnet_log.json, together with the cluster on the other side.
3. Resolves calls older than 24h with 1h candles: hit = price touched the called cluster within 24h. As a baseline
   it also checks whether the cluster on the other side was touched in the same 24h.
4. Writes site/magnet.json (published with the app) with the hit rate, the baseline and the latest calls.

5. Info push (ntfy): when BTC is within 0.5% of a big cluster, one push per cluster per 12h (paper/magnet_push.json).
   Labelled "info, not a trade signal".

It changes no strategy and places no orders. Usage: python3 -u magnet.py
"""

import calendar
import json
import os
import time

from fetch_history import fetch_json

COINS = ["BTCUSDT", "ETHUSDT", "SOLUSDT", "XRPUSDT", "BNBUSDT", "DOGEUSDT"]
LEV = [(10, 0.3), (25, 0.3), (50, 0.25), (100, 0.15)]   # same leverage mix as the app (app.js LQ_LEV)
NB = 90                                                 # price bins, as in the app
HOUR = 3600 * 1000
HORIZON = 24 * HOUR
LOG = "paper/magnet_log.json"
DAILY = "paper/daily_call.json"     # "call of the day": BTC, made at the first run after 07:00 UTC, judged at 19:00 UTC
DAY_OPEN_H, DAY_CLOSE_H = 7, 19
OUT = "site/magnet.json"
PUSH = "paper/magnet_push.json"
NEAR = 0.005                        # info push when BTC is this close to a big cluster
START = "2026-12-21"


def klines(sym, interval, limit, start=None):
    q = f"/api/v3/klines?symbol={sym}&interval={interval}&limit={limit}" + (f"&startTime={start}" if start else "")
    return [{"t": k[0], "h": float(k[2]), "l": float(k[3]), "c": float(k[4]), "v": float(k[7])} for k in fetch_json(q)]


def clusters(rows):
    """Nearest big liquidation cluster above and below: (last, up, dn), each (price, distance, size) or None."""
    last = rows[-1]["c"]
    pmin, pmax = min(r["l"] for r in rows), max(r["h"] for r in rows)
    lo, hi = min(pmin, last * 0.955) * 0.995, max(pmax, last * 1.045) * 1.005
    bw = (hi - lo) / NB
    up, dn = [0.0] * NB, [0.0] * NB
    n = len(rows)
    suf_hi, suf_lo = [0.0] * n, [0.0] * n
    mh, ml = float("-inf"), float("inf")
    for i in range(n - 1, -1, -1):
        suf_hi[i], suf_lo[i] = mh, ml
        mh, ml = max(mh, rows[i]["h"]), min(ml, rows[i]["l"])
    lh, ll = rows[-1]["h"], rows[-1]["l"]
    for i, r in enumerate(rows):
        p = (r["h"] + r["l"] + r["c"]) / 3
        for lev, w in LEV:
            ls, ss, v = p * (1 - 1 / lev + 0.004), p * (1 + 1 / lev - 0.004), r["v"] * w / 2
            if ls < suf_lo[i] or i == n - 1:
                b = int((ls - lo) // bw)
                if 0 <= b < NB and ls < ll:
                    dn[b] += v
            if ss > suf_hi[i] or i == n - 1:
                b = int((ss - lo) // bw)
                if 0 <= b < NB and ss > lh:
                    up[b] += v

    def near(arr, above):
        pk = max(arr)
        if not pk:
            return None
        best = None
        for i, v in enumerate(arr):
            if v < pk * 0.5:
                continue
            p = lo + (i + 0.5) * bw
            d = abs(p / last - 1)
            if (p > last if above else p < last) and (best is None or d < best[1]):
                best = (p, d, v)
        return best

    return last, near(up, True), near(dn, False)


def call(rows):
    """The app's magnet call on these candles: (dir, price, target, other) or None when balanced / no clusters."""
    last, nu, nd = clusters(rows)
    pull = lambda x: x[2] / max(x[1], 0.002) if x else 0.0
    pu, pd = pull(nu), pull(nd)
    if pu > pd * 1.3:
        return "up", last, nu[0], nd[0] if nd else None
    if pd > pu * 1.3:
        return "dn", last, nd[0], nu[0] if nu else None
    return None


def touched(rows, price, up):
    return any((r["h"] >= price) if up else (r["l"] <= price) for r in rows)


def main():
    now = int(time.time() * 1000)
    log = []
    if os.path.exists(LOG):
        with open(LOG) as f:
            log = json.load(f)

    # 1-2. new calls (one per coin per hour)
    for sym in COINS:
        try:
            rows = klines(sym, "15m", 97)[:-1]          # closed candles only
            if len(rows) < 50:
                continue
            last_t = max((c["t"] for c in log if c["sym"] == sym), default=0)
            if now - last_t < 55 * 60 * 1000:
                continue
            c = call(rows)
            if not c:
                continue
            d, price, target, other = c
            log.append({"sym": sym, "t": now, "dir": d, "price": round(price, 8), "target": round(target, 8),
                        "other": round(other, 8) if other else None, "status": "open"})
            print(f"{sym}: call {d} {price} -> {target}")
        except Exception as e:
            print(f"{sym}: skipped ({e})")

    # 1b. info push: BTC close to a big cluster
    try:
        rows = klines("BTCUSDT", "15m", 97)[:-1]
        last, nu, nd = clusters(rows)
        sent = {}
        if os.path.exists(PUSH):
            with open(PUSH) as f:
                sent = json.load(f)
        sent = {k: v for k, v in sent.items() if now - v < 48 * HOUR}
        for side, c in (("up", nu), ("dn", nd)):
            if not c or c[1] > NEAR:
                continue
            key = f"{side}:{round(c[0], -2):.0f}"
            if now - sent.get(key, 0) < 12 * HOUR:
                continue
            who = "шортов" if side == "up" else "лонгов"
            where = "выше" if side == "up" else "ниже"
            m = lambda v: f"{v:,.0f}".replace(",", " ")
            text = (f"BTC ${m(last)}. Крупное скопление ликвидаций {who} на ${m(c[0])} "
                    f"({c[1] * 100:.2f}% {where}). Если цену туда дотянет, ликвидации могут ускорить движение.\n"
                    f"Инфо, не сигнал на сделку. Карта: https://alex198514.github.io/meller-bot/#liq")
            try:
                from paper import ntfy
                err = ntfy("🧲 BTC у скопления ликвидаций", text)
            except Exception as e:
                err = str(e)
            print(f"cluster push {key}: {err or 'sent'}")
            if not err:
                sent[key] = now
        with open(PUSH, "w") as f:
            json.dump(sent, f)
    except Exception as e:
        print(f"cluster push skipped ({e})")

    # 3. resolve calls whose 24h window has closed
    for c in log:
        if c["status"] != "open" or now - c["t"] < HORIZON + HOUR:
            continue
        try:
            rows = [r for r in klines(c["sym"], "1h", 26, start=c["t"] - HOUR) if c["t"] - HOUR <= r["t"] < c["t"] + HORIZON]
            if len(rows) < 24:
                continue
            up = c["dir"] == "up"
            c["status"] = "hit" if touched(rows, c["target"], up) else "miss"
            if c.get("other"):
                c["other_hit"] = touched(rows, c["other"], not up)
        except Exception as e:
            print(f"{c['sym']}: not resolved yet ({e})")

    log = log[-3000:]
    os.makedirs(os.path.dirname(LOG), exist_ok=True)
    with open(LOG, "w") as f:
        json.dump(log, f, separators=(",", ":"))

    # 3b. call of the day (BTC): one call each morning, judged the same evening
    daily = []
    if os.path.exists(DAILY):
        with open(DAILY) as f:
            daily = json.load(f)
    today = time.strftime("%Y-%m-%d", time.gmtime(now / 1000))
    hour = time.gmtime(now / 1000).tm_hour
    if DAY_OPEN_H <= hour < DAY_OPEN_H + 4 and not any(d["date"] == today for d in daily):
        try:
            rows = klines("BTCUSDT", "15m", 97)[:-1]
            c = call(rows)
            if c:
                daily.append({"date": today, "t": now, "dir": c[0], "price": round(c[1], 2), "target": round(c[2], 2), "status": "open"})
            else:
                daily.append({"date": today, "t": now, "dir": "eq", "price": round(rows[-1]["c"], 2), "status": "none"})
            print(f"call of the day: {daily[-1]}")
        except Exception as e:
            print(f"call of the day skipped ({e})")
    for d in daily:
        if d["status"] != "open":
            continue
        close_ms = calendar.timegm(time.strptime(d["date"] + " %02d" % DAY_CLOSE_H, "%Y-%m-%d %H")) * 1000
        if now < close_ms:
            continue
        try:
            rows = [r for r in klines("BTCUSDT", "1h", 24, start=d["t"] - HOUR) if d["t"] - HOUR <= r["t"] < close_ms]
            if d["t"] >= close_ms:
                d["status"] = "none"
            elif rows:
                d["status"] = "hit" if touched(rows, d["target"], d["dir"] == "up") else "miss"
                d["close"] = round(rows[-1]["c"], 2)
        except Exception as e:
            print(f"call of the day not judged yet ({e})")
    daily = sorted(daily, key=lambda d: d["date"])[-400:]
    with open(DAILY, "w") as f:
        json.dump(daily, f, separators=(",", ":"))

    # 4. stats for the app
    done = [c for c in log if c["status"] in ("hit", "miss")]
    hits = sum(c["status"] == "hit" for c in done)
    base = [c for c in done if "other_hit" in c]
    by = {}
    for c in done:
        s = by.setdefault(c["sym"].replace("USDT", ""), [0, 0])
        s[0] += c["status"] == "hit"
        s[1] += 1
    out = {
        "since": START, "updated": time.strftime("%Y-%m-%dT%H:%MZ", time.gmtime()),
        "resolved": len(done), "hits": hits, "open": sum(c["status"] == "open" for c in log),
        "base_n": len(base), "base_hits": sum(bool(c["other_hit"]) for c in base),
        "coins": {k: {"hits": v[0], "n": v[1]} for k, v in sorted(by.items())},
        "daily": daily[-14:][::-1],
        "daily_hits": sum(d["status"] == "hit" for d in daily), "daily_n": sum(d["status"] in ("hit", "miss") for d in daily),
        "last": [{k: c.get(k) for k in ("sym", "t", "dir", "price", "target", "status")} for c in done[-12:]][::-1],
    }
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w") as f:
        json.dump(out, f, separators=(",", ":"))
    print(f"magnet: {len(done)} resolved, {hits} hits, {out['open']} open")


if __name__ == "__main__":
    main()
