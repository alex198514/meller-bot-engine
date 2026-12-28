# funding carry: paper vs backtest vs real execution

Reconciliation since 2026-12-06. Per trade: data/carry_recon.csv. Real = Binance futures bid/ask at the run, taker 0.05%, funding actually charged. Backtest = futures daily close at Monday 00:00 UTC, 0.08% per side.

| week | trades | paper % | backtest % | real % | real − bt % | entry | exit | fees | funding | biggest |
|---|---|---|---|---|---|---|---|---|---|---|
| 2026-12-20 → 2026-12-27 | 32 | -1.66 | -1.75 | -1.69 | 0.06 | 0.6 | -0.55 | 0.02 | -0.02 | цена входа |
| 2026-12-15 → 2026-12-20 | 32 | 0.71 | 0.7 | -0.34 | -1.05 | -0.49 | -0.61 | 0.02 | 0.04 | цена выхода |
| 2026-12-06 → 2026-12-15 | 32 | 0.09 | 0.23 | -0.68 | -0.9 | -0.96 | 0.12 | 0.02 | -0.09 | цена входа |
| 2026-11-29 → 2026-12-06 (est) | 32 | -0.36 | -0.46 | 0.63 | 1.09 | 0.38 | 0.66 | 0.04 | 0.01 | цена выхода |
