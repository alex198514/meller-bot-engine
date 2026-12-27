# Weekly cross-sectional momentum - backtest

Rules and the pass rule are in the header of strategies_lab/xs_momentum.py (written 27.12.2026, before the test).
Universe (30): BTC, ETH, SOL, XRP, DOGE, BNB, ADA, AVAX, LINK, LTC, DOT, TRX, BCH, ETC, NEAR, APT, ARB, OP, FIL, ATOM, SUI, INJ, WLD, 1000PEPE, 1000SHIB, AAVE, UNI, FET, LDO, HBAR. Train 2024-12..2025-11, test 2025-12..2026-11. Costs 0.08% per side, funding included.

## Train

| lookback days | coins per side | return % | Sharpe | max DD % |
|---|---|---|---|---|
| 7 | 5 | -8.51 | -0.17 | -36.04 |
| 7 | 10 | 1.89 | 0.19 | -23.83 |
| 14 | 5 | 5.74 | 0.34 | -19.95 |
| 14 | 10 | 27.17 | 1.35 | -10.18 |
| 28 | 5 | -7.3 | -0.11 | -19.46 |
| 28 | 10 | 9.88 | 0.56 | -11.97 |

Picked on train: lookback 14 days, 10 coins per side.

## Test year

Return 10.74%, Sharpe 0.74, max drawdown -13.43%, days 365.
Quarters (return %): 5.15, 3.93, -2.33, 3.76
At 2x costs: return 6.77%

## Pass rule

- return > 0: YES
- Sharpe > 1.0: NO
- >= 3 quarters positive: YES
- max drawdown better than -20%: YES
- positive at 2x costs: YES

**VERDICT: FAIL -> not added to the bot**
