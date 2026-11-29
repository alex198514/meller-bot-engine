# funding carry on a point-in-time universe (no survivorship bias)

906 USDT-M perpetuals from data.binance.vision, 19 of them stopped trading before 2026-11 (delisted / renamed). Universe each Monday: top N by trailing 30-day volume among coins with 60+ days of history. Rule D7 unchanged.

**Test year, N=30 and N=50 at normal costs: PASS** (need Sharpe > 0.5 and return > 0 for both)

| set | train return % | train Sharpe | train max DD % | test return % | test Sharpe | test max DD % |
|---|---|---|---|---|---|---|
| N30_cost1 | 95.6 | 1.77 | -20.7 | 15.5 | 0.79 | -15.2 |
| N30_cost2 | 81.4 | 1.58 | -21.9 | 10.9 | 0.6 | -16.0 |
| N50_cost1 | 55.4 | 1.33 | -19.2 | 32.5 | 1.58 | -9.9 |
| N50_cost2 | 44.4 | 1.12 | -20.5 | 27.1 | 1.36 | -10.5 |
