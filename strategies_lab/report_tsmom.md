# time-series momentum (daily, weekly rebalance) on 3 years

33 coins, Binance USDT-M, 2023-11..2026-10, costs per side 0.08% + real funding. Parameters picked on the train 2 years only, test year run once.

**Picked on train: L14_lo. Test year: FAIL** (need Sharpe > 0.5 and return > 0)

| set | train return % | train Sharpe | train max DD % | test return % | test Sharpe | test max DD % |
|---|---|---|---|---|---|---|
| L7_ls | -71.0 | -0.9 | -78.7 | -66.1 | -2.04 | -69.2 |
| L7_lo | 19.6 | 0.47 | -64.7 | 43.3 | 0.84 | -65.5 |
| L14_ls | 19.4 | 0.43 | -45.2 | 11.1 | 0.46 | -37.0 |
| L14_lo (picked) | 44.0 | 0.61 | -57.2 | -40.6 | -0.65 | -61.7 |
| L28_ls | 33.6 | 0.54 | -42.1 | -1.3 | 0.21 | -35.6 |
| L28_lo | 17.6 | 0.44 | -57.1 | -64.7 | -1.74 | -71.9 |
| L56_ls | -18.0 | 0.05 | -45.4 | 6.6 | 0.37 | -28.7 |
| L56_lo | 27.2 | 0.5 | -46.6 | -50.1 | -1.13 | -62.4 |
| L112_ls | -41.4 | -0.3 | -58.4 | -14.0 | -0.06 | -43.1 |
| L112_lo | 20.8 | 0.46 | -54.3 | -13.9 | -0.09 | -32.6 |
| equal-weight hold | 100.2 | 0.84 | -63.2 | -37.1 | -0.39 | -59.2 |
| BTC hold | 209.2 | 1.42 | -28.1 | -29.2 | -0.57 | -47.0 |
