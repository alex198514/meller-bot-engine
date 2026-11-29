# carry_lab robustness checks (D7)

## 1. Quarters

| quarter | return % | Sharpe |
|---|---|---|
| 2023-11 | -0.6 | -0.22 |
| 2024-02 | -7.9 | -1.2 |
| 2024-05 | 14.2 | 4.83 |
| 2024-08 | 5.3 | 1.86 |
| 2024-11 | 26.9 | 4.2 |
| 2025-02 | 12.9 | 3.97 |
| 2025-05 | -1.6 | -0.57 |
| 2025-08 | 4.8 | 1.57 |
| 2025-11 | 13.9 | 4.74 |
| 2026-02 | 12.7 | 4.62 |
| 2026-05 | 11.2 | 3.87 |
| 2026-08 | 2.9 | 0.82 |

Quarters with a loss: 3 of 12

## 2. Legs (test year / train)

| leg | test return % | test Sharpe | train return % | train Sharpe |
|---|---|---|---|---|
| long only | 10.4 | 0.48 | 47.8 | 0.76 |
| short only | 22.4 | 0.81 | -11.3 | 0.02 |

## 3. Costs

| costs | test return % | test Sharpe |
|---|---|---|
| x1 | 46.8 | 3.2 |
| x2 | 41.7 | 2.9 |
| x3 | 36.8 | 2.6 |

## 4. Without the 3 best coins of the test year

Dropped: ARBUSDT (+6.9%), ICPUSDT (+5.6%), WLDUSDT (+5.2%) -> test return 32.9 %, Sharpe 2.27

## 5. Rebalance weekday

| weekday | test return % | test Sharpe | train Sharpe |
|---|---|---|---|
| Mon | 46.8 | 3.2 | 1.64 |
| Tue | 33.2 | 2.28 | 1.65 |
| Wed | 33.6 | 2.33 | 1.49 |
| Thu | 18.0 | 1.34 | 1.12 |
| Fri | 21.3 | 1.48 | 1.5 |
| Sat | 23.4 | 1.7 | 1.07 |
| Sun | 26.3 | 1.85 | 1.05 |

## 6-7. Market exposure and tails (test year)

Correlation to BTC -0.22, beta -0.06. Worst day -2.00 %, worst week -2.80 %, skew +0.24.
